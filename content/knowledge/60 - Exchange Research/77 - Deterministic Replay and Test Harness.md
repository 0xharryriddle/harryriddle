---
title: Deterministic Replay and Test Harness
tags: [testing, replay, determinism, simulation, benchmarks]
---

# Deterministic Replay and Test Harness

A 100k-TPS exchange cannot be validated with unit tests and hope. The failure modes that matter — tail latency under load, state divergence, a liquidation cascade interacting with the funding accumulator — are emergent, and the only way to see them is to *run the system against reality at full speed*. The instrument for that is a deterministic replay harness: a test environment that feeds the engine historical event streams, bit-for-bit, at any speed, and can prove the engine's outputs did not change.

## The core requirement: the engine must not know what time it is

Replay determinism starts with an architectural fact the engine already needs for consensus ([[74 - Consensus and Execution Separation]]): **all time is injected**. The engine reads a logical clock from the event stream — never `SystemTime::now()`, never a monotonic tick counter — and every timed behavior (funding accrual, order time-in-force, staleness checks, auction decay) advances on that clock. Given that, replay speed becomes orthogonal to correctness: the harness can push a day of market data through in minutes because nothing in the engine's decision path depends on the wall clock. This is also the property that makes the harness the *same artifact* for research, regression, and benchmarking.

## What the harness feeds and captures

- **Inputs**: recorded raw frames (PCAP captures or binary event logs) with their original ordering and sequence numbers preserved. Reordering and gap injection are first-class knobs — a harness that cannot *make* a packet disappear cannot test gap recovery ([[37 - Order Book Data Structures Deep Dive]]).
- **Randomness**: seeded and logged. Any stochastic component (simulated user flow, load generator) draws from a seed recorded in the run manifest, so a run is fully described by (engine build, input segment, seed).
- **Outputs**: every accepted/rejected order, every state transition, and — the load-bearing one — **state fingerprints**.

## Bit-for-bit verification

At checkpoints (per block, per N events, per funding period) the harness hashes the engine's complete state and compares against the golden hash from a known-good run. This catches divergence that output sampling misses. Two requirements make it truly bit-for-bit:

- **Fixed-point state** — floating-point state that reproduces on one CPU pair may diverge on another ([[74 - Consensus and Execution Separation]]); the hashable state must be integers.
- **Canonical iteration** — no hashing of unordered map contents; everything iterates in a defined order.

When a hash mismatch appears, event sourcing pays its dividend: bisect the input stream, replay to the divergent event, and diff the state deltas around it. Debugging becomes search, not archaeology.

## Load and fault profile

The harness should support three regimes, each answering a different question:

1. **Max-speed replay** — throughput ceiling and functional equivalence ("does the optimized book still produce the same fills?").
2. **Real-time replay** — latency distribution under arrival timing that matches reality; this is where tail latency shows up ([[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]).
3. **Fault injection** — gaps, reorderings, duplicate feeds, oracle staleness, exchange disconnects mid-liquidation, crash-restart into snapshot-plus-WAL-tail ([[75 - State Management and Snapshotting]]).

For load beyond what history contains, a synthetic generator producing statistically faithful order flow (calibrated from recorded data — the activity-sampled regimes of [[47 - Alternative Bars Tick Volume Dollar Imbalance]] are a reasonable calibration frame) extends the testable envelope without pretending to be history.

## Where this sits in the vault

This harness is the convergence point of the vault's build philosophy: the replay-first project sequence ([[00 - Start/08 - Build Projects|08 - Build Projects]]) produces the inputs; the book builder ([[20 - Deep Dives/32 - Order Book Engine Deep Dive|32 - Order Book Engine Deep Dive]]) and engine ([[20 - Deep Dives/26 - Building a Low-Latency Trading Engine|26 - Building a Low-Latency Trading Engine]]) are the system under test; the profiling discipline ([[50 - Interview Prep/64 - Matching Engine Benchmark and Profiling Plan|64 - Matching Engine Benchmark and Profiling Plan]]) reads the outputs. Building it early is not a delay to shipping — it is the difference between numbers you can defend and numbers you repeat.

Related:

- [[74 - Consensus and Execution Separation]]
- [[75 - State Management and Snapshotting]]
- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
- [[00 - Start/08 - Build Projects|08 - Build Projects]]
