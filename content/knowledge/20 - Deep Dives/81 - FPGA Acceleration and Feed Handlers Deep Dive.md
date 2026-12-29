---
title: FPGA Acceleration and Feed Handlers Deep Dive
tags: [fpga, hardware, feed-handler, market-data, deep-dive]
---

# FPGA Acceleration and Feed Handlers Deep Dive

An FPGA implements reconfigurable hardware state machines and datapaths. It can process streaming data without a CPU instruction loop, but whether it acts before a full packet arrives and whether latency is fixed depend on protocol, pipeline, buffering and validation requirements. No universal CPU-versus-FPGA speed claim is established here.

> Evidence correction: numerical latency, frequency, cost and development-time examples inherited below are not measurements of this repository or universal targets. Use [[173 - HFT Hardware FPGA and Memory Correctness]] for clock, backpressure, CDC/reset and measurement contracts; [S101][S104] in [[140 - Verified Source Register]] scope AMD IP behavior.

## What hardware buys and why

Three properties, in order of importance:

1. **Conditional timing predictability**: a fixed-path pipeline can have fixed cycle latency under its no-stall/clock assumptions. Backpressure, FIFOs, arbitration and asynchronous clock crossings can make latency vary. FPGA end-to-end tail latency is not universally equal to its mean.
2. **Pipelining at line rate**: parsing, book update, signal evaluation, and order construction happen as stages of a pipeline, clocked per stage. Each packet moves through all stages continuously — throughput and latency are decoupled in a way CPU pipelines cannot match.
3. **Physical-layer timing**: the FPGA can timestamp and react at the MAC, before any software entity is aware a packet exists.

The canonical deployment is **ticks-to-trade in hardware** at liquid futures/equities venues: decode the feed (ITCH-class binary protocols), maintain the L2/L3 book in hardware, run a simple trigger (a threshold, a spread condition, an imbalance gate), and emit the order bytes — all in the FPGA, commonly with wire-to-wire tick-to-trade latency measured in hundreds of nanoseconds to a few microseconds. This is standard practice at venues that offer the right access, most prominently CME.

## The split: what stays on the CPU

Hardware acceleration is an allocation, not a replacement. The classic partition:

- **FPGA**: feed parsing, book maintenance, pre-filters, hard latency-critical triggers, hardware timestamping, order framing. The set of behaviors must be small, frozen, and testable — hardware changes are releases measured in weeks, not hotfixes.
- **CPU**: everything adaptive — strategy logic beyond simple triggers, risk, order management, kill switches, and the decision *whether* the hardware trigger should be armed at all.

The discipline this forces is valuable in itself: the hot path must be reduced to a spec simple enough to implement in gates, which is also the spec a deterministic replay harness ([[77 - Deterministic Replay and Test Harness]]) wants.

## Anatomy of a hardware feed pipeline

To see where the nanoseconds go, walk the stages of a ticks-to-trade design. Each stage is a pipeline register clocked at the FPGA fabric clock — typically 156.25 MHz (10G networking) up to 322/402 MHz — so *every stage costs roughly 2.5–6.4 ns*:

```
MAC/IP/UDP header strip (preamble/SFD)   1–2 cycles  (trailing 4B FCS/CRC-32 verified at end-of-frame)
Protocol decode (ITCH/MDP3.0)            1–3 cycles  (fixed-offset binary/SBE fields)
Sequence + gap check                     1 cycle
Book update (price lookup)               2–6 cycles  (hash/branch into level storage)
Signal / trigger evaluation              2–4 cycles
Order build + TX queue                   2–3 cycles
```

Note on Ethernet CRC: because the 4-byte FCS/CRC-32 trails at the end of the Ethernet frame, a **store-and-forward** pipeline buffers the entire frame before decode (paying full frame serialization delay), whereas a **cut-through** pipeline decodes speculatively and checks FCS at end-of-frame, poisoning/aborting the TX frame or rolling back book state if the CRC fails.

Total **in-fabric** pipeline time: roughly 9–19 clock cycles ≈ **25–120 ns** (depending on fabric frequency from 156.25 MHz to 402 MHz), *excluding* RX + TX PHY/SerDes/MAC latency (often ~100–200+ ns combined) and any NIC-to-FPGA hop if the MAC sits on a separate card. Compare the CPU: even when a tuned CPU keeps its hot order book in L1/L2/L3 caches (~1–40 ns), the CPU path still pays PCIe/DMA ingress and egress (~0.5–1+ µs each way), cache coherence / occasional cache misses, and instruction/branch pipeline overhead. The FPGA keeps the book in on-chip **BRAM/URAM** (~1–2 ns access) directly adjacent to the MAC streaming bus, bypassing PCIe/host memory altogether.

**Hardware book structure.** A price level needs: price, total size, order count, and (for L3) queue head/tail. The standard layout is a *price-indexed array in BRAM*: an incoming price maps to an index either by direct hash into a fixed table (fastest, collisions chained) or by a sorted structure with binary search (predictable, ~log2(depth) cycles). Synchronous BRAM read-modify-write updates take multi-cycle latency (typically 2–4 cycles with output registers for high-frequency timing closure), while pipelining with Read-After-Write (RAW) forwarding/bypass registers sustains an initiation interval of 1 update per clock cycle (`II = 1`). For L3, order metadata (size, queue position) sits in a parallel slab addressed by order ID — the generational-index idea from [[37 - Order Book Data Structures Deep Dive]] transposed into hardware.

**Decoders.** Exchange protocols map naturally to hardware: ITCH's fixed-width messages (Add Order, Order Executed, Order Cancel, Trade, Broken Trade) are `case` statements over message type with fixed-offset field extraction; CME MDP 3.0's SBE templates decode by template-ID lookup with block-length-bounded reads. No pointer chasing anywhere — hardware loves exactly these formats ([[38 - Serialization Deep Dive SBE FlatBuffers Protobuf]]).

## Trigger engines and the FPGA/CPU boundary

The hardware "strategy" is deliberately primitive — state machines over book conditions, with parameters in software-writable registers:

- **Threshold triggers**: quote when spread < X and depth imbalance > Y; pull when inventory > Z.
- **Sweep detectors**: fire when the top N levels vanish within a window.
- **Cross-venue gates** (with a second feed): fire when venue A's price crosses venue B's book by a delta.

Because the parameters live in registers, the CPU side can re-arm thresholds in microseconds without re-synthesis. The design rule: **hardware owns reactions, software owns decisions** — the CPU monitors PnL, risk, and regime and decides *whether* triggers are armed; it never sits between packet and order.

## Building and verifying hardware

The workflow is the real cost driver:

1. **RTL (Verilog/VHDL)**: full control over cycles and timing closure; slowest to write, easiest to hit 300 MHz.
2. **HLS (C/C++ → RTL)**: faster iteration; the tool pipelines loops automatically; often 10–30% off peak clock but far cheaper to maintain — adequate for most feed/book designs.
3. **Simulation**: Verilator/cocotb testbenches replay recorded captures cycle-accurately before hardware exists (the same event logs [[77 - Deterministic Replay and Test Harness]] uses).
4. **Hardware-in-the-loop**: the card replays yesterday's session against the real fabric clock; timing closure is signed off per design.

Practical economics: production-class cards (AMD/Xilinx Alveo, Napatech line) run roughly $5k–$20k; a competent feed-handler design is person-months for an experienced team and person-years from scratch — and hardware changes are releases measured in weeks, not hotfixes. This is why the technique concentrates where the matching engine itself runs at that scale (CME-class futures, top equity venues); the marginal-value reasoning belongs to [[87 - Production Construction and Technology Priority Map]].

## Crypto caveat

Crypto venues are mostly absent from this story, and the reason is architectural: WebSocket/JSON feeds, fat TPS budgets, and rate-limit regimes mean the bottleneck is protocol and rate limiting, not wire decoding. Sub-microsecond reaction would be wasted when the venue's matching engine itself operates at microsecond-to-millisecond scales and access is TCP/REST-governed. The FPGA gap is therefore also a *market-structure signal*: where hardware speed matters to the venue, hardware speed matters to the participant. If a crypto venue ever ships binary multicast feeds with FPGA-friendly access, this note's economics flip overnight.

Related:

- [[68 - Kernel Bypass and CPU Isolation]]
- [[37 - Order Book Data Structures Deep Dive]]
- [[82 - SmartNIC DPU and Network Offload Deep Dive]]
- [[85 - Colocation and Deployment Topologies Deep Dive]]
