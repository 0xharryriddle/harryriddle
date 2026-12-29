---
title: Seqlocks
tags: [rust, lock-free, synchronization, low-latency]
---

# Seqlocks

A seqlock is a synchronization primitive for publishing shared data with one writer and retrying readers.

## Core idea

- the writer increments a version counter (`seq`) to an odd value before writing and increments it again to an even value after writing (writes must be single-writer or externally serialized)
- an even version means no write is in progress and the payload is stable
- a reader loads `v1 = seq.load(Acquire)` and spins/retries while `v1` is odd (`v1 & 1 != 0`) before reading the payload; after reading the payload and issuing an `Acquire` fence, it loads `v2 = seq.load(Relaxed)` (or `Acquire`) and retries if `v1 != v2`

## Why they fit low-latency systems

- writers are not blocked by readers
- readers do not block each other
- useful for publishing the latest snapshot rather than a full history

## Correctness requirement

Seqlocks depend on both memory ordering and data-race freedom in the language memory model (Rust / C++11):

- **Ordering:** The sequence counter loads/stores and the payload reads/writes cannot be freely reordered, so `Acquire`/`Release` operations and fences are part of the design, not an optimization detail.
- **No non-atomic data races (Rust/C++ soundness):** In Rust and C++, concurrent non-atomic payload reads racing with writer stores are unconditional **undefined behavior (data-race UB)** — even with fences and sequence-retry checks. A sound Rust seqlock must access payload words via atomic operations (e.g., `Relaxed` `AtomicU64`/`AtomicUsize` words paired with `Acquire`/`Release` fences) and reconstruct a `Copy` value only after confirming `v1` is even and `v1 == v2`.
- **Writer serialization:** Writes must come from a single writer or be externally serialized.

## Practical use cases

- latest market snapshot
- shared configuration or risk state
- queue internals built from seqlocked slots

## Limitation

Seqlocks are for "latest value" style sharing. They are not a substitute for ordered message queues when every event matters. Under sustained write storms, readers can suffer starvation or livelock as retries repeatedly observe odd or changing versions.

Related:

- [[10 - Foundations/02 - Rust for HFT|02 - Rust for HFT]]
- [[10 - Foundations/05 - Exchange Architecture|05 - Exchange Architecture]]
- [[10 - Ring Buffers in Rust]]
- [[20 - Deep Dives/23 - Seqlocks Deep Dive|23 - Seqlocks Deep Dive]]
- [[70 - Fintech Engineering/173 - HFT Hardware FPGA and Memory Correctness|173 - HFT Hardware FPGA and Memory Correctness]]
- [[20 - Deep Dives/90 - Source Notes|90 - Source Notes]]
