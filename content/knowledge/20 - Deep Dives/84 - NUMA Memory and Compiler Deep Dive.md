---
title: NUMA, Memory, and Compiler Deep Dive
tags: [numa, memory, compiler, optimization, deep-dive]
---

# NUMA, Memory, and Compiler Deep Dive

Once the algorithm is right, the latency budget is spent in three places: where memory physically sits (NUMA), how data is laid out (cache behavior), and what the compiler is allowed to do about it. These three are one subject — the CPU's memory hierarchy — viewed from setup, design, and build respectively.

## NUMA: where memory lives

A two-socket server has two memory controllers. Accessing memory attached to the *other* socket costs measurably more (remote-cache-line traffic over the interconnect, typically adding a meaningful fraction of a microsecond for locked/coherent operations and tens of nanoseconds for plain loads). The operating rules:

- **Locality first**: the process — and the NIC's interrupts and queues — belong on the socket the memory is attached to. For the trading engine this means: NIC local to socket, engine core pinned on that socket, its slab memory allocated on that node ([[68 - Kernel Bypass and CPU Isolation]]).
- **First-touch policy**: Linux allocates a page on the node of the thread that first touches it. A pool allocated by a setup thread on the wrong socket stays remote forever — so the setup must run pinned, or memory must be explicitly bound (`numactl --membind`, `mbind`).
- **Interleave only knowingly**: interleaving hides NUMA at the cost of giving up locality — right for read-mostly shared tables, wrong for the hot engine state.

## Memory layout: how data is touched

The hierarchy is fixed (L1 ~1ns, L2 ~4ns, L3 ~20-40ns, DRAM ~100ns, plus TLB costs); the design levers:

- **Cache lines (64B on x86-64; 128B on Apple Silicon / some ARM64 & POWER) and spatial prefetching**: pack fields so one line serves one purpose; for hot cross-thread shared structures, pad to **128 bytes** (`#[repr(align(128))]` or `crossbeam_utils::CachePadded`) rather than only 64B, both to cover 128B-line architectures and to defeat Intel's x86-64 L2 adjacent-line (128B) spatial prefetcher ([[70 - Cross Margin and Shadow Risk Engine]]).
- **Contiguity and predictability**: slab arrays over pointer graphs ([[37 - Order Book Data Structures Deep Dive]]); iterate in memory order; make the next access predictable enough that hardware prefetchers can win.
- **Hugepages (2MB/1GB)**: fewer TLB entries covering the working set; for a multi-GB resident state the TLB-miss difference is a first-order latency item (and DPDK requires them for its mempools).
- **Pre-allocation**: no allocator on the hot path; arenas and pools sized at startup; allocation latency variance is tail-latency poison ([[20 - Deep Dives/21 - Rust for HFT Deep Dive|21 - Rust for HFT Deep Dive]]).
- **Read mostly, write one place**: single-writer structures ([[39 - LMAX Disruptor Deep Dive]]) because cross-core coherence traffic, not bandwidth, is what degrades latency.

## Compiler: what the machine is actually told

- **`target-cpu=native`** (or the deployment CPU): without it the compiler emits conservative instruction sets — no AVX-512/FMA on a machine that has them. Auto-vectorization of the risk-grid math ([[71 - Portfolio Margin SPAN and VaR]]) depends on this flag.
- **PGO/LTO**: profile-guided optimization and link-time optimization inline hot paths across crates; measured gains are routinely double-digit percentages for hot-loop code.
- **Inlining discipline**: `#[inline(always)]` reserved for genuinely tiny hot functions; the rest measured, since inline bloat evicts cache.
- **Branches**: predictable branches are nearly free; data-dependent ones are not. Eliminate branches where the predicate is effectively random (the branchless funding-settlement trick in [[69 - Funding Rates Deep Dive]]), and let the compiler see it (C++20 `likely`/`unlikely` attributes or `__builtin_expect`; in stable Rust, use `#[cold]` on cold helpers or PGO, since `std::intrinsics::likely`/`unlikely` is nightly-only).
- **Verify, never assume**: `cargo asm`/godbolt to confirm the vectorization happened; `perf stat` counters to confirm the miss rates improved. Optimization stories without counter evidence are folklore ([[83 - eBPF and Performance Engineering Deep Dive]]).

The unifying principle is mechanical sympathy: the fastest code is the code shaped like the machine that runs it — local in memory, single-writer in state, and compiled for the silicon actually deployed.

Related:

- [[68 - Kernel Bypass and CPU Isolation]]
- [[20 - Deep Dives/21 - Rust for HFT Deep Dive|21 - Rust for HFT Deep Dive]]
- [[37 - Order Book Data Structures Deep Dive]]
- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
