---
title: Serialization Deep Dive — SBE, FlatBuffers, Protobuf
tags: [serialization, sbe, flatbuffers, protobuf, market-data, deep-dive]
---

# Serialization Deep Dive — SBE, FlatBuffers, Protobuf

Every message entering or leaving the engine is serialized, and the cost of that choice is paid on every single event. The three formats most often compared are Protocol Buffers, FlatBuffers, and FIX Simple Binary Encoding (SBE). They differ less in what they can express than in *where they force the work to happen*: at encode time, at decode time, or at access time.

## The three cost models

**Protocol Buffers** encode fields as tag-length-value streams with varint compression. The wire format is compact, the ecosystem is huge, and schema evolution is mature. But reading a message means *parsing*: walking the byte stream, decoding varints, and typically materializing an object. That parse is fine for a control plane (config, reconciliation, reporting) and wrong for a tick path — you pay allocation and data-dependent branching on every message.

**FlatBuffers** (Google) take the opposite trade: the serialized buffer *is* the in-memory representation. Fields of a FlatBuffers `table` are accessed in place through a vtable indirection — there is no unpacking step and no allocation. Cost shifts to access time (one vtable indirection on *every* `table` field access, not just optional ones; only fixed-layout inline `struct` fields bypass vtables) and to wire size (vtables and padding). Well suited to "serialize once, read many times, zero ceremony" access patterns.

**SBE** (FIX Simple Binary Encoding) is the finance-industry standardization of the same zero-copy idea, optimized for fixed-layout trading messages. Ordering fields largest-first keeps every field naturally aligned on the wire:

```
offset  size  field
0       8     message header: blockLength(u16), templateId(u16),
              schemaId(u16), version(u16)
8       8     exchange timestamp       (u64, naturally 8-byte aligned)
16      8     price ticks              (i64)
24      4     sequence number          (u32)
28      4     quantity                 (u32)
32      1     side                     (u8 enum)
33      7     padding to 8-byte alignment (root blockLength = 32B)
40      ...   repeating group: group header (blockLength, numInGroup/count) then N fixed blocks
```

A generated "flyweight" wraps the raw buffer: "decode" is indexing the slice at `offset` per field — a bounds check followed by an endian-explicit or unaligned read (`from_le_bytes` / `ptr::read_unaligned`), *not* a raw misaligned pointer cast (which is immediate UB in Rust). Repeating groups and variable-length data are supported with inline dimension headers (`blockLength`, `numInGroup`) rather than pointers. SBE was created by the FIX community explicitly as a low-latency successor to tag-value FIX and FAST, and CME Group's MDP 3.0 market data feed is defined in SBE (with a further-compacted "Streamlined SBE" variant for non-actionable data) — the strongest real-world anchor that this design survives institutional scale.

The comparison write-up by Kenton Varda (Cap'n Proto, 2014), which covers Cap'n Proto, FlatBuffers, and SBE, is the canonical deep reference on these trade-offs. The short version: all three eliminate the parse step; FlatBuffers pays with vtable indirection for flexible/optional field access, while SBE's simpler fixed layout makes the common case cheapest but random/optional access less elegant.

## Matching format to path

A trading system has more than one serialization budget, and the mistake to avoid is forcing one format everywhere:

| Path | Message rate | Appropriate encoding |
| --- | --- | --- |
| Tick data / order events | millions/sec | SBE, fixed-width structs, rkyv |
| Internal handoffs (ring buffers) | millions/sec | fixed-size naturally aligned `#[repr(C)]` structs copied by value inline into pre-allocated ring-buffer slots (avoiding `#[repr(C, packed)]` misaligned-reference UB and heap pointer chasing) |
| Control plane (config, risk updates) | low | Protobuf, JSON |
| Ops/monitoring, human interfaces | low | JSON |
| Archival | n/a | append-only binary event logs, Parquet |

Inside one machine, the fastest format is no format: write fixed-size naturally aligned `#[repr(C)]` structs copied by value inline into pre-allocated ring-buffer slots (avoiding both `#[repr(C, packed)]` misaligned-reference UB and heap pointer chasing — see [[10 - Ring Buffers in Rust]] and [[39 - LMAX Disruptor Deep Dive]]). SBE's real value begins at the network boundary, where bytes must be well-defined, versioned, and cheap to interpret on the other side.

## Practical guidance

- Design schemas so that the hottest fields (price, size, sequence) are fixed-width and early in the layout; variable-length data goes last.
- Treat schema evolution as a protocol problem: template IDs and version numbers in the SBE message header exist so old consumers can reject or route unknown messages safely.
- If you stay in-process end-to-end in Rust, consider `rkyv` (zero-copy serde archives) before adopting an external format; adopt SBE when messages cross machines or must interoperate with exchange ecosystems.
- Benchmarks vary enormously by schema shape; measure your *actual* message shapes on your actual CPU rather than trusting generic league tables.

Related:

- [[20 - Deep Dives/27 - Exchange Protocols and Connectivity|27 - Exchange Protocols and Connectivity]]
- [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]]
- [[37 - Order Book Data Structures Deep Dive]]
- [[47 - Alternative Bars Tick Volume Dollar Imbalance]]
