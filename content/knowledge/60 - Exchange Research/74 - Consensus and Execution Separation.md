---
title: Consensus and Execution Separation
tags: [consensus, bft, determinism, smr, on-chain]
---

# Consensus and Execution Separation

A replicated exchange is a **replicated state machine**: every validator must end every block with bit-identical state. The architecture that makes this compatible with high-frequency matching is a strict division of labor — consensus *orders* bytes, execution *interprets* them — connected by an asynchronous pipeline. This is the pattern behind Hyperliquid's HyperBFT engine, Monad's deferred execution, and the LMAX replication design ([[39 - LMAX Disruptor Deep Dive]]) long before either.

## The pipeline

The consensus layer (a BFT protocol — Hyperliquid's HyperBFT is HotStuff-inspired and written in Rust, with documented median latency of ~0.1s and 99th percentile ~0.5s; Monad's MonadBFT is a pipelined two-phase HotStuff with tail-fork resistance) does exactly three things: batches transactions into blocks, reaches agreement on a **total order**, and assigns each block a logical timestamp. It never executes anything.

```
[P2P / mempool]
     │
     ▼
CONSENSUS  — order bytes, stamp logical time
     │  (append block bytes to WAL; publish to ring)
     ▼
EXECUTION  — single-threaded, in-memory, deterministic
     │  (emit state deltas asynchronously)
     ▼
STATE COMMITMENT — background merkleization → root for a later block
```

Execution consumes the ordered stream from a shared ring buffer and applies it as a pure function: `state_n = f(state_{n−1}, block_n)`. Merkleization is pushed off the critical path — deltas flow to a background thread that updates the tree ([[75 - State Management and Snapshotting]]), and the resulting state root is committed into a *later* block header (delayed commitment), so the engine never waits on hashing.

This decoupling is precisely Monad's "deferred execution" thesis: consensus can finalize ordering before execution finishes, absorbing execution jitter without stalling block production, with state roots published asynchronously. Sei v2 similarly separates block production from execution with optimistic parallelized execution; Aptos's Block-STM executes pre-ordered transactions speculatively in parallel with optimistic concurrency control and re-executes on conflict — the standard way to use many cores *without* giving up determinism.

## What "BFT" is doing in there

It is worth naming the protocol mechanics, because the latency numbers come from them. HyperBFT and MonadBFT are HotStuff-family: a leader proposes a block; replicas vote through a small number of phases (prepare/commit, pipelined so block *N*'s commit phase overlaps block *N+1*'s proposal); quorum certificates (**2f+1-of-3f+1** replicas, or `>2/3` stake-weighted voting power) finalize. Pipelining sustains a *throughput* of one committed block per network round trip while each individual block still finalizes over 2–3 phases (round trips). Hyperliquid's documented figures — median latency ~0.1s, p99 ~0.5s — are the observable output of that design at a modest validator count. The takeaway for an exchange architect: consensus latency is a *network* property (round trips between validators), which is why the engine can never wait on it and vice versa.

The delayed state-root commitment fits the same timeline:

```
block N finalized at t
  ├── execution of N starts at t (ring buffer poll)
  ├── deltas of N handed to hasher at t + ε
  ├── root(N) computed by t + a few ms (background)
  └── root(N) committed inside block N+k's header (e.g., k = 1–3)
```

A validator that disagrees with `root(N)` refuses to vote for block `N+k` (the block whose header carries `root(N)`). Removing hashing from the critical path is not free — it introduces two concrete trade-offs: (1) a **`k`-block light-client and bridge finality delay** for external consumers that must wait for a consensus-certified state root rather than merely ordered transactions, and (2) **post-ordering divergence detection**, where a nondeterminism bug or faulty execution is caught `k` blocks after block `N` was already ordered, requiring halt/recovery rather than rejecting block `N` before ordering ([[75 - State Management and Snapshotting]]).

## The determinism contract

Validators replay the same log; the engine must give them the same answer. That contract has teeth:

- **No wall clock.** `SystemTime::now()` and CPU tick counters are banned from the engine. All time is the block's logical timestamp, injected from consensus ([[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]]). Time is frozen between blocks.
- **No floating point in state transitions.** IEEE-754 rounding can differ across CPU architectures and compilers; a margin calculation that rounds differently on two validators forks the chain. Prices, sizes, margins, funding indices live in fixed point (`i128` scaled integers) end to end ([[69 - Funding Rates Deep Dive]]). Floating point is tolerated strictly for off-consensus advisory telemetry, analytics, or monitoring whose outputs **never feed or gate consensus branches** — a float advisory estimate must never gate even a fixed-point decision on the consensus path.
- **No ambient nondeterminism.** No RNG without a seed derived from the log; no `HashMap` iteration order in any state-affecting path (iterate sorted, or use ordered maps); no reading environment, hostname, or thread scheduling.
- **Single-threaded core, or pre-ordered parallelism.** Shared-state multithreading breaks replay (interleaving is scheduler-owned). Either one thread owns execution, or parallelism is conflict-managed over a known order (Block-STM style).

## Why the separation is worth the discipline

The same property serves three masters at once. **Consensus safety**: validators can verify each other because execution is reproducible. **Operations**: the venue can replay production exactly to debug — the event log is the ground truth for the whole downstream system ([[77 - Deterministic Replay and Test Harness]]). **Latency**: the matching engine never waits on the network, and consensus never waits on the engine; each runs flat-out on its own budget, meeting only at the WAL and the ring buffer.

Related:

- [[75 - State Management and Snapshotting]]
- [[39 - LMAX Disruptor Deep Dive]]
- [[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]]
- [[10 - Foundations/05 - Exchange Architecture|05 - Exchange Architecture]]
- [[76 - Settlement Layer Tradeoffs]]
