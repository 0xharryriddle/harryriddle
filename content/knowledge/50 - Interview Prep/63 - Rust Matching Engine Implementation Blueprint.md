---
title: Rust Matching Engine Implementation Blueprint
tags: [rust, matching-engine, implementation, blueprint, interview]
---

# Rust Matching Engine Implementation Blueprint

This note maps the low-latency design into concrete Rust modules and interfaces.

## Project Layout

```text
projects/hft-matching-engine-rs/
  Cargo.toml
  src/
    lib.rs
    types.rs
    command.rs
    event.rs
    orderbook.rs
    matcher.rs
    engine.rs
    ring_buffer.rs
    partition.rs
    replay.rs
    simulation.rs
    gateway.rs        (optional)
    bin/
      sim.rs
  benches/
    matching_latency.rs
```

## Module Responsibilities

- `types.rs`: core IDs and enums (`OrderId`, `Side`, `OrderType`, `TimeInForce`)
- `command.rs`: inbound command model and idempotency key
- `event.rs`: outbound deterministic event model
- `orderbook.rs`: price levels, resting order queues, mutation primitives
- `matcher.rs`: matching loop logic and invariants
- `engine.rs`: single-writer orchestration, command dispatch, event emission
- `ring_buffer.rs`: bounded SPSC ring for producer → matching-thread handoff
- `partition.rs`: shard-local engines with order-id routing for horizontal scaling
- `replay.rs`: deterministic rebuild from an in-memory command log
- `simulation.rs`: synthetic command flow with throughput/drop reporting
- `gateway.rs`: optional transport boundary for kernel sockets, DPDK, or socket acceleration

## Core Traits

> Note: `EventSink` and `Clock` below are conceptual blueprint extensions for decoupling transport and time; they are not present in the legacy `projects/hft-matching-engine-rs/src/` crate.

```rust
pub trait EventSink {
    fn on_event(&mut self, event: ExecutionEvent);
}

pub trait Clock {
    fn now_nanos(&self) -> u64;
}
```

Why:

- `EventSink` decouples hot path from transport choices
- `Clock` enables deterministic tests by swapping time source

## State Model

Engine state:

- `OrderBook` with bid/ask ladders
- `HashMap<OrderId, LiveOrderMeta>`
- `HashSet<IdempotencyKey>` for prototype duplicate command suppression (in production, replace an unbounded `HashSet` with a bounded sliding dedupe window or monotonic per-session sequence tracking to prevent unbounded memory growth)
- `u64 next_event_seq` monotonic event sequence

Single-writer rule:

- only one thread mutates this state for a partition

## Command Handling Pseudocode

```text
on_command(cmd):
  if dedupe_seen(cmd.idempotency_key): return
  if !validate(cmd):
    record_idempotency(cmd.idempotency_key)
    emit(Rejected)
    return
  record_idempotency(cmd.idempotency_key)

  match cmd.kind:
    Cancel(order_id) =>
      if remove_working_order(order_id): emit(Canceled)
      else: emit(Rejected)
    Replace(order_id, new_price, new_qty) =>
      if !can_amend_working(order_id, new_price, new_qty):
        emit(Rejected); return
      apply_amend_or_reenter_matching(order_id, new_price, new_qty)
    New(order) =>
      if order.post_only && crosses_opposite_top(order):
        emit(Rejected); return
      if order.tif == FOK && !has_full_executable_liquidity(order):
        emit(Expired_or_Rejected); return
      emit(Accepted)
      match_against_book(order)
      if residual > 0 && should_rest(order):
        rest_on_book(residual)
      emit(final_order_state)
```

## Invariant Checklist

- no negative quantities
- no over-fill
- FIFO preserved within level
- deterministic output sequence for deterministic input
- cancel/replace only for working orders

## Interview Talking Points

- why single-writer partitioning beats shared-lock models for p99 latency
- how idempotency avoids duplicate side effects during retries/replay
- how event sequence IDs support replay and reconciliation
- why DPDK and FPGA belong at gateway/offload boundaries before they belong in the matching core

Related:

- [[62 - Ultra-Low-Latency Matching Engine Design]]
- [[50 - Interview Prep/57 - Matching Engine Component Plan|57 - Matching Engine Component Plan]]
- [[68 - Kernel Bypass and CPU Isolation]]
- [[87 - Production Construction and Technology Priority Map]]
