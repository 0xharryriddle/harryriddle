---
title: HFT Rust 30-Minute Interview Cheat Sheet
tags: [hft, rust, interview, cheat-sheet, revision]
---

# HFT Rust 30-Minute Interview Cheat Sheet

Use this note right before interviews for fast recall.

## 1. 60-Second System Pitch

"I design HFT systems around deterministic single-writer partitions per instrument, with strict price-time matching, fast inline risk checks, and asynchronous financial settlement. Hot path is optimized for microsecond-level internal latency and bounded tail behavior. Reliability comes from event logs, snapshots, replay, and idempotent processing."

## 2. Core Architecture (Memorize)

Hot path (distinguish buy-side vs sell-side topologies):

- **Buy-Side HFT Trading System:** `md-gateway` -> local `order book` -> `strategy` -> pre-trade `risk gate` -> OMS / `venue gateway` (any `matching-core` is an offline/local venue simulator, not a live hop)
- **Sell-Side Exchange / Venue:** `order ingress` -> pre-trade `risk/margin` -> authoritative `matching-core` -> market-data publisher + clearing/ledger enqueue

Warm path:

- ledger writer (TigerBeetle)
- telemetry
- reconciliation
- operator control plane

## 3. Must-Say Design Principles

- single writer per partition
- strict ordering per partition
- deterministic event stream
- idempotent command handling
- fail closed on uncertain risk state
- no blocking DB/network in matching loop

## 4. Matching Algorithm (Short Form)

Scope: strict FIFO applies to price-time FIFO venues (other venues/products may use pro-rata or hybrid allocation rules).

1. validate command and dedupe by idempotency key
2. branch by command type:
   - `Cancel`: locate live working order, remove from book, emit `Canceled` (or `Rejected` if unknown/already terminal)
   - `Replace` / `Amend`: validate working order and rulebook priority rules (qty-down keeps priority; price change or qty-up loses priority and re-enters matching)
   - `New`: run pre-match guards before mutating book — reject **Post-Only** if immediately crossing opposite top; for **FOK**, pre-check full executable opposite-side liquidity (accounting for STP) or reject/expire with zero fills
3. cross while marketable against best opposite level in FIFO order (on price-time FIFO venues)
4. emit trade events
5. rest residual quantity if allowed (e.g., GTC/GTD, not IOC/Market)
6. emit final order state

Invariants:

- no overfill
- FIFO at same price (on price-time FIFO venues)
- no invalid-price trade
- deterministic output for same input

## 5. Latency Talking Points

- measure `p50`, `p99`, `p99.9` (not average only)
- track per-stage latency budget
- watch queue delay and command age
- optimize for tail stability under bursts, not just peak throughput

## 6. Common HFT Failure Modes

- feed gap/out-of-order updates
- cancel/fill race
- queue overload and latency spikes
- duplicate delivery in distributed pipeline
- execution and ledger divergence

Mitigations:

- sequence checks + rebuild
- deterministic state machine
- bounded queues + overload policy
- idempotent consumers
- reconciliation jobs + alert thresholds

## 7. TigerBeetle One-Liner

"Execution is operational truth for immediate control; TigerBeetle is financial truth for double-entry correctness. We use stable transfer IDs, dedupe, and reconciliation so retries/restarts do not create financial drift."

## 8. Rust Knowledge Checklist

- ownership/borrowing for safe hot-state mutation
- enums/state machines for order lifecycle
- allocation control in hot loops
- concurrency model (single writer, bounded queues, atomics basics)
- benchmarking/profiling workflow (`cargo`, criterion, perf/flamegraph)

## 9. Interview Answer Structure (Use Every Time)

1. objective + SLO
2. invariants
3. dataflow and ownership boundaries
4. failure handling and recovery
5. tradeoffs and rejected alternatives
6. measurement evidence

## 10. Fast Self-Test (5 Questions)

- can I explain partitioning and ordering in 90 seconds?
- can I write price-time matching pseudocode quickly?
- can I explain idempotency and replay clearly?
- can I describe fail-closed risk behavior?
- can I defend ledger consistency under retries/outages?

Related:

- [[50 - Interview Prep/65 - HFT Rust System Design Master Note|65 - HFT Rust System Design Master Note]]
- [[62 - Ultra-Low-Latency Matching Engine Design]]
