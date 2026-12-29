---
title: Venue Architecture and Hardware Interview Questions
tags: [interview, questions, venue, hardware, on-chain]
---

# Venue Architecture and Hardware Interview Questions

> Legacy answer bank: not the problem-only track at [[149 - Interview Track Hub]]. This note is not fully re-verified. In particular, absolute claims about margin separation, auction safety/MEV and FPGA tail latency require further evidence before use; see [[141 - Coverage Gaps and Knowledge Corrections]].

The bank of one hundred questions in [[50 - Interview Prep/67 - 100 HFT and Rust Interview Questions with Detailed Answers|67 - 100 HFT and Rust Interview Questions with Detailed Answers]] covers the classic core: Rust, order books, matching, risk, queues. This note extends the bank over the material the vault added later — venue-side architecture ([[60 - Exchange Research Hub]]) and the hardware/production stack ([[87 - Production Construction and Technology Priority Map]]) — in the same format: the question, the strong answer, and where to go deeper. These are the questions that separate "has read about HFT" from "understands the machine end to end".

## Funding and margin

**Q1. How do you apply funding to millions of accounts every funding period without an O(N) loop?**
Maintain a per-market *global funding index* `S`, updated once per period. For **linear (quote-margined) contracts**, `S += rate × price` and settled funding at any interaction is `size × (S_now − S_entry)` under an explicit sign convention (e.g., positive `size` for longs pays when `rate > 0` and receives when `rate < 0`); for **inverse (coin-margined) contracts**, payoffs scale by `1 / price`, so the index accumulates `rate / price`. Both the per-period market update and each position settlement are **worst-case O(1)** (not merely amortized). Follow-ups worth expecting: the catastrophic-cancellation problem as `S` grows (fixed point or per-epoch rebase), and hidden insolvency (unsettled funding must appear in projected equity). → [[69 - Funding Rates Deep Dive]]

**Q2. Why does the matching engine never compute margin, and what race does that create?**
In **asynchronous shadow-risk architectures** (a design trade-off rather than a universal rule — some venues compute synchronous inline margin inside the same single-threaded state machine), domain separation lets the matching engine run one O(1) pre-trade check against limits published by a shadow risk engine via atomics or a sound seqlock on cache-line-aligned state (in Rust, seqlock payloads must use atomic word loads/stores with `Acquire`/`Release` fences — never non-atomic reads racing with writes, which is data-race UB). The race: published buying power lags recent order accepts, so back-to-back orders can jointly exceed the limit — and a naive reset-on-refresh is broken because an arriving snapshot may not yet include orders accepted while the refresh was in flight. Close this with **sequence/watermark reconciliation**: tag local reservations with a monotonic `seq` and each published snapshot with its `acked_seq`, evaluating `effective_bp = published_bp - unacked_reservations(seq > acked_seq)`, while pricing any residual cross-market mark-move window deliberately. → [[70 - Cross Margin and Shadow Risk Engine]]

**Q3. Design margin for a delta-neutral portfolio without charging twice for the hedge.**
Portfolio margin as a worst-case risk simulation: **SPAN-style fixed scenario grids** (16 price/volatility scenarios, with extreme price-move scenarios typically weighted at a fraction such as 35% of the full move, plus a **Short Option Minimum (SOM)** floor for deep-OTM short tail risk) revalue positions across every node so scan risk equals the worst loss. Linear parametric VaR (`z·√(w'Σw)`) fails on a **delta-neutral options portfolio** because net delta `w = 0` yields `z·√(w'Σw) = 0`, completely missing **gamma** and **vega** risk; options therefore require scenario-grid full revaluation or a delta-gamma model. The fast-path **dot-product plus max-reduction** applies to pre-computed scenario-grid risk arrays (not parametric VaR's quadratic form), while the slow path owns parameter/scenario estimation. Must-add for crypto: stress scenarios for correlation-to-1 collapses and concentration penalties. → [[71 - Portfolio Margin SPAN and VaR]]

## Mark price and liquidation

**Q4. How do you make a mark price too expensive to manipulate?**
Treat impact-price estimation, weighted-midpoint heuristics, cross-source aggregation, smoothing and circuit breakers as candidate controls requiring a threat model and failure tests. A spoofed wall is not universally conservative for liquidation, a median does not establish a universal majority-attack or capital-cost bound, and smoothing can preserve a stale mark. No manipulation-cost guarantee is established in this note. → [[72 - Mark Price Oracle Deep Dive]], [[118 - Capital Markets and HFT Mechanics]].

**Q5. Why dump liquidations into a Dutch auction instead of the order book?**
Market-order liquidation in a crash can amplify a death spiral: forced flow moves the book and mark price, triggering the next tranche. A **signed two-sided time-decayed Dutch auction** prices liquidated **longs** at `max(P_oracle − λ·t, P_bk)` (selling down to bankruptcy price `P_bk`) and liquidated **shorts** at `min(P_oracle + λ·t, P_bk)` (buying back up to `P_bk`), lazily evaluated in O(1) at take time and settled as a direct account-to-account transfer. It does **not** eliminate MEV or bad debt: if the market gaps past `P_bk`, the floor causes the **auction to stall** with zero takers (leaving bad debt to hit the insurance fund/ADL); block producers or sequencers can still extract **censorship/delay MEV** by holding bids while `t` decays the price; and liquidators who hedge acquired inventory on the book still exert **hedging market impact**. Escalation ladder: partial → auction/backstop → insurance fund → ADL. → [[73 - Liquidation Engine Deep Dive]]

## Consensus and state

**Q6. What does "deterministic execution" actually forbid?**
Wall clocks (logical block time only), floating point in state transitions (architecture-dependent rounding → forks; use fixed point), unseeded RNG, hash-map iteration order in state-affecting paths, and shared-state multithreading (or restrict to pre-ordered optimistic concurrency, Block-STM style). Consensus orders bytes; execution is a pure function of the ordered log. → [[74 - Consensus and Execution Separation]]

**Q7. How does an in-memory engine survive a crash?**
Three-layer state: flat RAM for execution, background Merkle deltas for the state root, disk for durability. Sequential WAL appends (`io_uring`) before acknowledging execution — noting that true crash durability requires explicit `fdatasync`/group-commit flushes or replicated quorum persistence (unflushed page-cache writes do not survive host/power loss); periodic snapshots via `fork()`-COW (memory cost grows with write traffic during the save, up to ~2× dataset RSS — beware **multi-threaded `fork()`-COW deadlocks** when background threads hold allocator/runtime locks, and **hugepage COW fault tail spikes** on 2MB/1GB pages) or pointer-swapped double buffering; boot = last snapshot + WAL tail. → [[75 - State Management and Snapshotting]]

**Q8. ZK-rollup, optimistic rollup, or app-chain for an exchange — pick one and defend it.**
The trade is prover cost vs withdrawal latency vs trust model: ZK = cryptographic exit, expensive proving (order-book circuits explode); optimistic = native-speed engine, ~7-day (BoLD: ~6.4-day) exit, fast-bridge cost of capital; app-chain (Hyperliquid model) = no prover, sub-second finality, trust shifts to the validator set and its bridge signatures. Tie to the customer: institutions want math, latency strategies want sovereignty. → [[76 - Settlement Layer Tradeoffs]]

**Q9. How do you test a 100k TPS engine end to end?**
Deterministic replay harness: injected logical clock, recorded raw frames with sequence gaps as first-class fault injection, seeded randomness, fixed-point state hashed at checkpoints for bit-for-bit comparison. Max-speed replay for equivalence, real-time replay for tail latency, fault injection for recovery. → [[77 - Deterministic Replay and Test Harness]]

## Hardware and systems

**Q10. Walk through every delay between a packet hitting the NIC and an order leaving.**
IRQ/softirq, kernel stack and locks, copies (ring → sk_buff → user buffer), context switch — then the bypass answer: OpenOnload (`LD_PRELOAD`, user-level TCP, transparent) vs DPDK (PMD busy-poll, hugepages, VFIO, zero-copy, no TCP provided). Then the core-side requirements: `isolcpus`/`nohz_full`/`rcu_nocbs`, IRQ steering, NUMA-local NIC and memory, `SCHED_FIFO`. → [[68 - Kernel Bypass and CPU Isolation]]

**Q11. When does FPGA beat a CPU — and when is it wasted?**
Evaluate fixed-path streaming offload against measured CPU and end-to-end bottlenecks. FPGA cycle latency is conditional on clocks, buffering and no-stall assumptions; tail is not universally the mean. Adaptive logic raises validation/change cost, but protocol or venue labels alone do not prove offload is wasted. Compare net economics and correctness evidence, not unqualified nanosecond figures. → [[173 - HFT Hardware FPGA and Memory Correctness]], [[81 - FPGA Acceleration and Feed Handlers Deep Dive]]

**Q12. Your engine has a 10µs p99.9 tail. Where do you look first?**
Off-CPU analysis before micro-optimization: eBPF schedulers for blocks/page faults/migrations, hardware counters for cache/TLB misses, NUMA placement check (first-touch on the wrong node, remote NIC), false sharing between engine and risk threads. Only then instruction-level work — and every change gated on the measured distribution. → [[83 - eBPF and Performance Engineering Deep Dive]], [[84 - NUMA Memory and Compiler Deep Dive]]

**Q13. Why is the Disruptor faster than a bounded queue — and what's the catch?**
No locks, minimal CAS, no false sharing (padded sequences), pre-allocated slots (no GC/allocation), batching for lagging consumers (52ns vs 32,757ns mean per hop in the 2011 paper). The catch: a slow consumer eventually gates the ring — fan-out needs tiered rings and lossy eviction, not optimism. → [[39 - LMAX Disruptor Deep Dive]]

**Q14. What does RDMA give you that a kernel-bypass NIC does not?**
Kernel bypass removes the kernel from **both packet reception (RX) and transmission (TX)**; one-sided RDMA removes the **remote host CPU** and kernel from *data movement between hosts* — performing direct reads/writes into registered remote memory for memory-shaped replication (follower rings, cross-host risk state) with the one-writer discipline intact, while the **local host CPU** still posts work requests to the send queue and polls completion queues. Cost: pinned/registered memory, QP lifecycle, lossless-network configuration (PFC/ECN on RoCE). → [[80 - RDMA InfiniBand and RoCE Deep Dive]]

**Q15. You have budget for exactly one latency upgrade: faster cores, bypass NIC, or colocation? Defend.**
Reason from the measured budget decomposition ([[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]], [[87 - Production Construction and Technology Priority Map]]): distance dominates everything (colocation is the only tier that changes physics), then kernel path, then compute — but the *cheapest sufficient* tier wins, and an unmeasured purchase at any tier is the wrong answer. This question tests whether the candidate prices latency or collects it.

Related:

- [[50 - Interview Prep/67 - 100 HFT and Rust Interview Questions with Detailed Answers|67 - 100 HFT and Rust Interview Questions with Detailed Answers]]
- [[50 - Interview Prep/61 - HFT Interview Drills and Portfolio Packaging|61 - HFT Interview Drills and Portfolio Packaging]]
- [[60 - Exchange Research Hub]]
- [[87 - Production Construction and Technology Priority Map]]
