---
title: LMAX Disruptor Deep Dive
tags: [concurrency, disruptor, ring-buffer, lmax, deep-dive]
---

# LMAX Disruptor Deep Dive

The Disruptor is the most influential piece of trading-system engineering ever open-sourced, and it is smaller than its reputation: a pre-allocated ring buffer with sequence numbers and careful memory ordering, published by LMAX Exchange in 2011. Its importance comes less from the data structure itself than from the architecture it enables — and from the argument it settled about how an exchange core should be built.

## The LMAX architecture argument

The companion article by Martin Fowler ("The LMAX Architecture") describes the system the Disruptor was built for. LMAX's business logic processor is a single-threaded, entirely in-memory event processor that handled **6 million orders per second on one thread** (benchmarked on a 3GHz Nehalem-class server). All state is derivable from an input event stream — event sourcing — with the input journaled and replicated; recovery is snapshot-plus-replay, and a full restart takes under a minute. Three live replicas process the same ordered stream; only the leader's output is used.

The reasoning behind single-threading is the part worth internalizing: queues were rejected because "queues fail the one-writer principle" — a queue mediating between threads is shared, contended state. Locks cause context switches that flush caches; going to main memory is catastrophically slow relative to caches. The answer is one thread owning the core's memory, with I/O pushed to the edges and connected through — the Disruptor.

## What the Disruptor actually is

From the white paper (Thompson, Farley, Barker, Gee, Stewart, 2011):

- A **pre-allocated ring buffer** of event slots. Ring size is a power of two so that sequence-to-slot mapping is a mask, not a modulo.
- **Sequence numbers** for the ring cursor and for every producer and consumer. Consumers gate producers by publishing the highest sequence they have consumed — this is how the system applies backpressure without locks.
- A **Sequencer** (single-producer and multi-producer variants) that claims slots and publishes them, and **sequence barriers** through which consumers wait for and batch-read available slots.
- **Event processors** wired into dependency graphs (`handleEventsWith(...).then(...)`), so downstream consumers see events only after upstream ones have processed them.

The published LMAX Disruptor 1.0 white paper comparison against `ArrayBlockingQueue`: Table 2 Unicast 1P–1C throughput of **25,998,336 vs 5,339,256 ops/sec** on a 2.8 GHz Core i7-860 (Windows 7 SP1) and **22,381,378 vs 4,057,453 ops/sec** on a 2.2 GHz Core i7-2720QM (Ubuntu 11.04); and Table 4 three-stage pipeline mean per-hop latency of **52 ns vs 32,757 ns** on the 2.2 GHz Core i7-2720QM with Java 1.6.0_25. The exact numbers are dated; the ratios and the reasons are not.

The speed comes from four removals: no locks (no kernel involvement, no context switches), minimal CAS contention (producers coordinate on one sequence, not per-insert), no false sharing (sequences padded to cache lines), and no allocation (slots are pre-allocated and reused, which also keeps the GC out of the hot path). A subtler win is the **batching effect**: a lagging consumer discovers a whole span of available sequences and processes them in one pass, amortizing barrier checks across many events.

## Wait strategies

Consumers must wait somehow, and the Disruptor's `WaitStrategy` menu makes the latency/CPU trade-off explicit:

- **BusySpin**: spin on the sequence. Lowest, most consistent latency; pins a core at 100%.
- **Yielding / Sleeping**: progressively give up the CPU; lower power, higher and less predictable wake-up latency.
- **Blocking**: park on a condition; suitable only when consumers genuinely don't care about latency.

In an HFT deployment the hot-path consumers busy-spin on isolated cores (see [[68 - Kernel Bypass and CPU Isolation]]), and anything that cannot afford a core gets the blocking strategy and a lag-tolerant subscription.

## Head-of-line blocking and slow consumers

The classic failure mode of fan-out market-data distribution is a slow consumer stalling the pipeline. A ring buffer alone does not solve this: when a slow consumer's sequence gates the producer (or wraps the ring), everyone behind it stalls. The production answers are structural:

- **Tiered rings**: an ultra-fast core path (engine → sequencer → A/B feed writers) that never waits on slow consumers, and separate rings or lossy multicast channels for slower downstreams.
- **Lossy distribution with ruthless eviction**: slow WebSocket subscribers get dropped, coalesced, or downgraded to snapshots rather than blocking the fast path — the engine's obligation is to fast consumers; slow ones get best-effort views with explicit gap markers.
- **One-writer discipline**: as in the core itself, any shared structure should have exactly one writer; everything else reads published sequences.

## The gating mechanics, concretely

The whole protocol runs on monotonic `long` sequences and ordered reads/writes:

- Before claiming slot `n`, a producer first waits until every consumer's `gatingSequence` has passed `n − bufferSize` (caching the minimum gating sequence locally to avoid unnecessary cross-core loads) — that *is* the backpressure: a producer physically cannot wrap the ring under a slow consumer.
- **`SingleProducerSequencer` vs `MultiProducerSequencer`**: in `SingleProducerSequencer`, claiming needs no CAS and updates only a thread-local `nextValue`; after filling the slot(s), `publish` release-stores `cursor` to the highest *published* sequence. In `MultiProducerSequencer`, claiming CAS-advances `cursor` to the highest *claimed* (not yet published) slot, and `publish` writes the slot's wrap-around generation (`sequence / bufferSize`) into a parallel `availableBuffer` array — *not* a boolean flag, which would go stale across ring wraps unless explicitly cleared; consumers check `availableBuffer` to find the highest contiguous sequence whose generation matches `seq / bufferSize`.
- A consumer's `waitFor(n)` on its barrier either spins (busy-spin strategy), spins with `Thread.yield`/`park` (yielding/sleeping), or parks on a condition (blocking). The return value is the *highest available sequence ≥ n* — so one barrier check licenses a whole batch, which is where the batching effect comes from.
- Every sequence field is padded to its own cache line (the classic left/right value padding in the Java sources) so the producer's writes to the cursor never invalidate a consumer's hot sequence in the same line. While 64 bytes is the x86-64 L1 cache-line size, production Rust should pad contended atomics to **128 bytes** (`crossbeam_utils::CachePadded` or `#[repr(C, align(128))]`) to cover both 128-byte lines on ARM64/Apple Silicon and x86-64 L2 adjacent-line prefetchers.

The memory-ordering contract is worth stating precisely, because it is what a Rust reimplementation must preserve — and it requires **two** symmetric release/acquire edges: (1) **producer → consumer**: producer writes slot payload → release-store of the published sequence (or `availableBuffer` entry); consumer acquire-loads the sequence → reads payload; and (2) **consumer → producer**: after finishing reads of a slot, the consumer release-stores its gating sequence; before overwriting that slot on ring wrap-around, the producer acquire-loads the consumer's gating sequence (without this reverse edge, concurrent overwrite and read is a data race / UB in Rust). Both release/acquire pairs are amortized per batch — which is why the thing is fast.

## Rust mapping

The pattern transfers directly: SPSC rings for thread-to-thread handoff ([[10 - Ring Buffers in Rust]], [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure|24 - Queues, Ring Buffers, and Backpressure]]), seqlock-published state for latest-value reads ([[20 - Deep Dives/23 - Seqlocks Deep Dive|23 - Seqlocks Deep Dive]]), and crate ecosystems (`ringbuf`, `crossbeam`, `disruptor-rs` style libraries) or hand-rolled sequencers when you need the dependency-graph behavior. The white paper is short enough to be worth reading even for a Rust developer — the memory-ordering reasoning maps almost line for line onto `Ordering::Acquire/Release` reasoning.

Related:

- [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure|24 - Queues, Ring Buffers, and Backpressure]]
- [[10 - Ring Buffers in Rust]]
- [[20 - Deep Dives/23 - Seqlocks Deep Dive|23 - Seqlocks Deep Dive]]
- [[20 - Deep Dives/26 - Building a Low-Latency Trading Engine|26 - Building a Low-Latency Trading Engine]]
- [[74 - Consensus and Execution Separation]]
