---
title: Cross Margin and Shadow Risk Engine
tags: [risk, margin, concurrency, seqlock, on-chain]
---

# Cross Margin and Shadow Risk Engine

Cross-margining is where the venue's risk function collides with its latency budget. A cross-margined account's health depends on every position, every resting order, and every oracle price tick. Recomputing that inside the matching engine means every price update triggers an `O(positions + orders)` pass — and the engine that was doing 100k orders/sec is now doing a portfolio calculation per tick. The way out is not a faster loop; it is *separating the domains*.

## Domain separation: the matching engine never computes margin

The core principle: the matching engine does exactly one risk thing — an `O(1)` pre-trade check — and everything else happens elsewhere. The engine maintains a small, fixed set of per-account numbers (available buying power, health factor) that someone else computed, and gates order acceptance against them. That "someone else" is the **shadow risk engine (SRE)**: a separate thread or process, pinned to its own core, that consumes oracle ticks and order-lifecycle events and continuously re-derives per-account margin state, publishing results back to the engine through shared memory.

## The margin computation itself

For pre-trade gating, net each asset's open position against pending resting order volume to compute worst-case directional exposure and charge initial margin (`IMR_total`); maintenance margin (`MMR_total`, governing liquidation health) is computed over open positions only:

```
Exposure_max(i) = max(|position_i + buy_volume_i|, |position_i − sell_volume_i|)
IMR_total       = Σ Exposure_max(i) × price_i × imr_rate_i
MMR_total       = Σ |position_i| × price_i × mmr_rate_i
```

Netting by asset before the sum reduces the work from `O(orders)` to `O(assets)` per account — a fixed small loop for realistic accounts, suitable for SIMD evaluation (the portfolio-margin note, [[71 - Portfolio Margin SPAN and VaR]], generalizes this to scenario grids). The worst-case framing is the conservative core: a limit buy that *reduces* exposure (closing a short) must not be charged as if it increased it, and vice versa — but the *worst* of the two outcomes is what the venue survives on.

## Publishing state without locks

The SRE→engine channel is latest-value, not queue: the engine always wants the freshest margin numbers and never wants to wait. Mutexes and `RwLock`s are disqualified (priority inversion, unbounded worst-case latency). The tools, from simplest up:

```rust
#[repr(C, align(64))] // or align(128) / crossbeam_utils::CachePadded against adjacent-line prefetch
pub struct AccountRisk {
    pub buying_power_fp: AtomicI64,     // fixed-point quote units (e.g., 1e-6); never f64
    pub health_bps: AtomicI64,          // fixed-point health ratio / bps
    pub last_update_ns: AtomicU64,
}

impl AccountRisk {
    // SRE thread: independent Release stores guarantee per-field atomicity ONLY —
    // NOT an atomic cross-field snapshot across buying_power_fp, health_bps, and last_update_ns.
    #[inline(always)]
    pub fn publish(&self, bp_fp: i64, health_bps: i64, ts: u64) {
        self.buying_power_fp.store(bp_fp, Ordering::Release);
        self.health_bps.store(health_bps, Ordering::Release);
        self.last_update_ns.store(ts, Ordering::Release);
    }

    // Matching engine: O(1) single-field pre-trade check in fixed point
    #[inline(always)]
    pub fn can_accept(&self, required_im_fp: i64) -> bool {
        self.buying_power_fp.load(Ordering::Acquire) >= required_im_fp
    }
}
```

Independent atomic fields suffice only when the reader depends on a single word. When the state spans multiple words and a torn read is unacceptable — e.g., `(authoritative_bp, applied_seq)` or equity + margin + several sub-balances — upgrade to a **seqlock**: a sequence counter the writer increments before and after (odd = write in progress), while readers snapshot the counter, copy the fields, and retry if the counter changed or was odd ([[11 - Seqlocks]], [[20 - Deep Dives/23 - Seqlocks Deep Dive|23 - Seqlocks Deep Dive]]). In Rust, seqlock payload reads and writes **must use atomics** (e.g., `Relaxed` atomic loads/stores bounded by acquire/release on the sequence counter) — plain non-atomic reads concurrent with a writer are data-race undefined behavior (UB) even if the reader discards torn copies. For cache locality, distinguish **true sharing** from **false sharing**: when the engine reads and the SRE writes the *same* account, cache-line invalidation on refresh is inherent true sharing; cache-line alignment (`align(64)`, or `align(128)` / `crossbeam_utils::CachePadded` to defeat 128-byte spatial-prefetcher adjacent-line pairing) prevents **false sharing** between *adjacent accounts* or unrelated hot fields so updating one account does not invalidate another's line.

## The ghost-risk race

Asynchronous separation opens a window: the engine's copy of buying power is always slightly stale. A user can submit two orders back-to-back, each individually inside the last published limit, jointly exceeding it — because the SRE has not yet processed the first order. Naive `fetch_sub` against a shared slot overwritten on SRE refresh loses in-flight deductions (and breaks outright on bit-packed `f64`). The sound fix is **sequence-tagged watermark accounting**: every accepted order receives a monotonic `order_seq`; the SRE publishes `(authoritative_bp, applied_seq)` atomically as a versioned snapshot (via a seqlock); meanwhile the engine tracks engine-owned pending IM reservations `(order_seq, im_fp)` for orders with `order_seq > applied_seq`, deducting `Σ pending_im` from `authoritative_bp` on every pre-trade check and retiring entries only once `applied_seq` advances past their `order_seq`. That closes sequential order-stacking ghost risk; the residual exposure (price moves during the SRE refresh interval) is bounded and priced deliberately with margin buffers, per-account order rate limits, and liquidation machinery ([[73 - Liquidation Engine Deep Dive]]) as the backstop.

## What the separation buys

The matching engine's pre-trade check becomes a snapshot read, a local pending-reservation subtract, and a fixed-point compare — nanoseconds, no branching beyond accept/reject. The SRE can run heavier models (portfolio margin, stress scenarios), be restarted, and be upgraded without touching the hot path. And because the SRE's inputs are the oracle feed and the order event stream, the whole risk layer is reproducible offline: replay the same streams, get the same margin history ([[77 - Deterministic Replay and Test Harness]]).

Related:

- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[10 - Foundations/07 - Risk Management|07 - Risk Management]]
- [[71 - Portfolio Margin SPAN and VaR]]
- [[69 - Funding Rates Deep Dive]]
- [[73 - Liquidation Engine Deep Dive]]
