---
title: Order Book Data Structures Deep Dive
tags: [orderbook, rust, data-structures, performance, deep-dive]
---

# Order Book Data Structures Deep Dive

Most discussions of order books start from asymptotic complexity, and most of those discussions are wrong in a subtle but expensive way. An `O(log n)` insertion is not automatically better than an `O(n)` scan when `n` is small and the `O(log n)` structure costs a pointer dereference and a cache miss at every step. In an L3 book that processes hundreds of thousands of cancel, replace, and amend events per second, the binding constraint is usually the memory hierarchy, not comparison count. Every design decision in this note should be read through that lens.

## The dominant cost: pointer chasing and cache misses

A modern CPU can execute hundreds of instructions in the time one trip to DRAM takes. Each random memory access risks an L1/L2/L3 miss, and order-book workloads are full of them: jumping from a price level to its order list, from an order ID to its node, from a node to the next node. The textbook structure — a balanced tree of price levels (`BTreeMap<Price, Level>` in Rust), each level owning a heap-allocated linked list of orders — is the worst case for this workload: every operation touches several unrelated heap allocations.

The standard countermeasures, in rough order of impact:

- **Contiguity**: store levels in a `Vec` (or several flat arrays) so that iteration over nearby levels walks contiguous memory with hardware prefetching.
- **Pool allocation**: allocate orders from a pre-allocated slab or arena, not the global heap. This removes allocator variance from the hot path and turns "free" into index reclamation.
- **Handle-based references**: refer to orders by generational index (the `slab` or `slotmap` pattern) instead of raw pointers. Handles survive across operations, and the generation counter defeats the classic use-after-free/ABA problems of pooled storage.
- **Intrusive lists**: link order nodes through embedded `prev`/`next` indices rather than allocating separate list nodes. One allocation serves both the payload and the list membership.
- **Direct order indexing**: keep a hash map (`FxHashMap`-style, or an open-addressing map sized to the expected live-order count) from `order_id` to slab handle so cancels and modifies are `O(1)` with a single probe and a single cache line walk.

## Choosing the price-level container

There is no single right answer; the choice follows from the price domain:

- **Dense ladder (`Vec<Level>` indexed by tick offset)**: when the instrument has a fixed tick grid and a bounded price band, map `price → index` arithmetically. Update and lookup are `O(1)` with perfect locality. This is the fastest option and the most rigid.
- **`BTreeMap<Price, Level>`**: correct, expressive, and fine for prototypes, research, and low-rate venues. The sorted-order iteration is convenient for building depth views. At high event rates it becomes the bottleneck due to tree-node pointer chasing.
- **Hybrid**: a flat array covering the active band around the touch, with a tree or hash fallback for the rare far-from-touch price. Many production book builders converge on some version of this.

For the orders *within* a level, an intrusive doubly linked list of slab indices preserves FIFO queue order (which matters for queue-position modeling — see [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics|19 - Matching Engines, Queue Priority, and Order Amend Semantics]]) while keeping every node contiguous in the slab. Cancel/replace becomes: hash lookup to handle, list unlink via two index writes, slab free with generation bump.

## Reconstructing an L3 book from a binary event stream

An L3 (order-by-order) feed delivers events of a small closed set: `OrderSubmitted`, `OrderExecuted` (full or partial), `OrderModified`, `OrderCancelled`. The reconstruction algorithm is simple; the engineering around it is not:

1. **Bootstrap from a snapshot**, then apply deltas in order. Never start from deltas alone.
2. **Sequence everything.** Each message carries a monotonically increasing sequence number. On receipt, compare against the expected next sequence.
3. **Treat gaps as hard errors.** If the sequence jumps, the book is invalid. The correct response is not to "guess and continue" but to mark the book `STALE` immediately and drive a recovery: request a new snapshot or a gap fill over a recovery channel, then re-apply.
4. **Handle duplicates and reorderings explicitly** where the transport allows them (multiple A/B feed lines, packet replay): keep a small reorder buffer keyed by sequence, and define idempotence for each event type.
5. **Derive L2 from L3** rather than subscribing to both when possible, so the two views can never disagree.

Packet loss is the normal case, not the edge case. The design goal is that a dropped packet costs you a bounded recovery window, not a silently corrupted view. This is the same snapshot-delta-verify discipline described in [[20 - Deep Dives/32 - Order Book Engine Deep Dive|32 - Order Book Engine Deep Dive]] and [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]].

## The layout in code

A cache-conscious L3 book fits in a few structs. The order slab (generational handles defeat use-after-free):

```rust
#[repr(C)]
pub struct OrderSlot {
    pub order_id: u64,
    pub price_ticks: i64,
    pub size: u64,
    pub prev: u32,          // intrusive doubly-linked list, by slab index
    pub next: u32,
    pub level_idx: u32,     // back-pointer to its price level
    pub generation: u32,    // retained while live, bumped on free to defeat ABA/stale handles
    pub live: bool,
}

pub struct OrderSlab {
    slots: Vec<OrderSlot>,     // pre-allocated, never reallocated
    free_list: Vec<u32>,       // freed indices, LIFO (cache-warm reuse)
}
```

An order handle is `(index: u32, generation: u32)` — cancel looks up `order_by_id: FxHashMap<u64, Handle>`, checks `slot.live && slot.generation == handle.generation`, and unlinks via two index writes. The hot path never allocates: freed slots bump `generation` and go back on the LIFO free list, so the *next* submission reuses a cache-warm line while any stale handle fails validation.

The price-level side, dense-ladder flavor:

```rust
pub struct PriceLadder {
    base_price_ticks: i64,           // lowest representable price, already in integer ticks
    levels: Vec<LevelData>,          // index via usize::try_from(price_ticks - base_price_ticks) + bounds check
    best_idx: u32,                   // cached top-of-book index (u32::MAX if empty)
    occupancy_l0: Vec<u64>,          // 1 bit per non-empty level (64 levels per word)
    occupancy_l1: Vec<u64>,          // 1 bit per non-empty l0 word (O(1) next-best via bit scan)
}

#[repr(C)]
pub struct LevelData {
    pub total_size: u64,
    pub order_count: u32,
    pub head: u32,
    pub tail: u32,                   // into the order slab
}
```

The cache arithmetic makes the design constraints concrete. Under `#[repr(C)]`, `OrderSlot` as written is **48 bytes** (41 bytes of fields + 7 bytes of alignment padding) — fitting **1 complete slot per 64-byte cache line** (or **2 per line** if compacted to ≤32 bytes by narrowing/externalizing cold fields). `LevelData` is **24 bytes** (20 bytes of fields + 4 bytes of alignment padding) — fitting **2 complete levels per 64-byte line** with 16 bytes remaining (or cleanly 2 per line without cross-line straddling if padded to 32 bytes). Notice also why `#[repr(align(64))]` was intentionally omitted from `OrderSlot`: cache-line alignment belongs on **cross-core contended atomics** to prevent false sharing, *not* on single-threaded slab slots where forcing 64-byte alignment wastes cache capacity and degrades spatial locality. With `best_idx` and a hierarchical `Vec<u64>` occupancy bitmap for `O(1)` next-best-level discovery, a top-of-book read touching best bid and ask hits **two cache lines** instead of ~6–10 distinct heap objects (tree node + level struct + list nodes ×2). That is the difference between "book update" being a few ns and a few hundred ns — and it is why `BTreeMap<Price, Vec<Order>>`, correct as it is, loses by roughly two orders of magnitude on the cancel/replace-heavy path.

## What this buys you

With slab storage, intrusive lists, and hash-indexed handles, a cancel/replace touches a handful of contiguous cache lines and performs no system calls, no locks, and no allocation. That is what makes sub-microsecond event processing achievable on ordinary hardware — and it is also what makes the book replayable deterministically, which [[77 - Deterministic Replay and Test Harness]] depends on.

Related:

- [[20 - Deep Dives/32 - Order Book Engine Deep Dive|32 - Order Book Engine Deep Dive]]
- [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics|19 - Matching Engines, Queue Priority, and Order Amend Semantics]]
- [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]]
- [[50 - Interview Prep/57 - Matching Engine Component Plan|57 - Matching Engine Component Plan]]
- [[50 - Interview Prep/58 - Order Book and Market Data Component Plan|58 - Order Book and Market Data Component Plan]]
