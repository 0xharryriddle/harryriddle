---
title: Glossary
tags: [glossary, reference]
---

# Glossary

## Adverse selection

The risk that you provide liquidity just before the market moves against you.

## Basis

The difference between derivative price and spot price.

## Funding rate

A periodic payment mechanism used to keep perpetual futures near spot.

## Contango

A regime where the perpetual contract trades above spot; funding is often positive.

## Backwardation

A regime where the perpetual contract trades below spot; funding is often negative.

## Liquidation

Forced position closure when margin becomes insufficient.

## Mark price

The exchange-defined fair price used for margin and liquidation calculations.

## Microprice

A term used for order-book-based price estimates. Distinguish the simple size-weighted midpoint heuristic from Stoikov's conditional-expectation micro-price model; the definition and assumptions must be explicit. See [[118 - Capital Markets and HFT Mechanics]] and S31 in [[140 - Verified Source Register]].

## Open interest

The total outstanding number of derivative contracts.

## Queue position

Your relative place among resting orders at the same price level.

## Ring buffer

A fixed-capacity circular buffer often used to implement fast FIFO queues.

## SPSC queue

A single-producer, single-consumer queue often used for low-latency handoff between two threads.

## Seqlock

A versioned synchronization primitive where readers retry if a writer updated the data during the read.

## Kernel bypass

Networking designs (DPDK, OpenOnload) that remove the Linux kernel from the packet path to reduce latency and jitter.

## CPU pinning / core isolation

Binding a thread to a specific core (and removing that core from the scheduler via `isolcpus`/`nohz_full`) to stabilize latency.

## NUMA

Non-Uniform Memory Access: memory attached to one CPU socket is slower to reach from another socket; locality matters for latency.

## LMAX Disruptor

An exchange-originated concurrency pattern: a pre-allocated ring buffer with sequence numbers replacing lock-based bounded queues between threads.

## SBE

Simple Binary Encoding: the FIX standard zero-copy binary encoding used by, among others, CME's MDP 3.0 market data feed.

## Funding index

A cumulative (signed, non-monotonic) per-market accumulator tracking funding per unit of contract size (typically summing `funding_rate × mark_price` across intervals, rising on positive funding and falling on negative funding) used to settle funding lazily: a signed position `size` (`+` for long, `−` for short) pays `size × (index_now − index_entry)` in quote currency at interaction time (negative value = receives funding).

## Maintenance margin

The minimum margin an account must hold to keep positions open; falling below triggers liquidation.

## Portfolio margin

Margin computed from portfolio-wide simulated worst-case loss (SPAN scenario arrays or VaR) instead of per-position sums.

## SPAN

CME's Standard Portfolio Analysis of Risk: portfolio margin computed by summing position P&L across a fixed grid of price/volatility scenarios (typically 16 risk-array scenarios per combined commodity) to find the portfolio's worst scanning loss, adjusted for intra-commodity spread charges, inter-commodity spread credits, delivery charges, and short-option minimums (increasingly succeeded by VaR-based SPAN 2).

## Dutch auction liquidation

A liquidation design where the offered execution price moves progressively over time toward (and potentially past) the bankruptcy price — decaying downward for liquidated longs and rising upward for liquidated shorts — offering an increasing incentive to liquidators instead of dumping market orders into the book.

## ADL

Auto-deleveraging: force-closing profitable counterparty positions against underwater ones when the insurance fund cannot absorb losses.

## Insurance fund

Venue capital that absorbs liquidation shortfalls before counterparties are tapped.

## State root

A cryptographic hash (Merkle root) committing to the full state, published by consensus so execution can be verified.

## WAL

Write-ahead log: an append-only journal of ordered events written before execution, from which state can be replayed.

## MEV

Maximal extractable value: profit from reordering, inserting, or censoring transactions; relevant to liquidation fairness.

## Rollup

A settlement design posting compressed transactions and a state root to an L1: optimistic (fraud proofs, challenge window) or ZK (validity proofs).

## App-chain

A purpose-built blockchain (like Hyperliquid's L1) running its own consensus and execution instead of renting an L2's settlement.

## Spread

The difference between best ask and best bid.

## Taker

An order that immediately removes liquidity from the book.

## Maker

An order that adds liquidity by resting on the book.

Related:

- [[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]]
- [[10 - Foundations/04 - Market Microstructure|04 - Market Microstructure]]
