---
title: Hybrid Exchange Master Blueprint
tags: [architecture, blueprint, synthesis, exchange, on-chain]
---

# Hybrid Exchange Master Blueprint

This note synthesizes the sixteen-question research roadmap — from market microstructure to on-chain settlement — into one architecture. Each pillar links to the deep-dive notes that carry the detail; the trading-side half lives in the foundations and deep-dive branches, the venue-side half in this folder. Read it as a map of *design decisions and their justifications*, not as a spec with fixed parameters.

## The sixteen questions and where their answers live

| # | Question | Answer note |
| --- | --- | --- |
| 1 | Adverse selection, L2→L3/4, liquidity depletion | [[10 - Foundations/04 - Market Microstructure\|04 - Market Microstructure]], [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics\|19 - Matching Engines, Queue Priority, and Order Amend Semantics]], [[20 - Deep Dives/28 - Market Making Deep Dive\|28 - Market Making Deep Dive]] |
| 2 | Why time bars fail; volume/dollar/imbalance bars | [[47 - Alternative Bars Tick Volume Dollar Imbalance]] |
| 3 | Rust data structures for a cache-efficient L3/L4 book | [[37 - Order Book Data Structures Deep Dive]] |
| 4 | L3 reconstruction from binary streams; packet loss | [[37 - Order Book Data Structures Deep Dive]], [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive\|31 - Market Data Ingestion Deep Dive]] |
| 5 | SBE vs FlatBuffers vs Protobuf | [[38 - Serialization Deep Dive SBE FlatBuffers Protobuf]] |
| 6 | Polars/DuckDB for billion-row archives | [[48 - Columnar Analytics Polars and DuckDB]] |
| 7 | LMAX Disruptor; head-of-line blocking | [[39 - LMAX Disruptor Deep Dive]] |
| 8 | Kernel bypass; CPU pinning | [[68 - Kernel Bypass and CPU Isolation]] |
| 9 | Funding math; O(1) continuous settlement | [[69 - Funding Rates Deep Dive]] |
| 10 | Real-time cross-margin; shadow risk engine | [[70 - Cross Margin and Shadow Risk Engine]] |
| 11 | Portfolio margin — SPAN/VaR | [[71 - Portfolio Margin SPAN and VaR]] |
| 12 | Mark price oracle; anti-manipulation | [[72 - Mark Price Oracle Deep Dive]] |
| 13 | Liquidation — partial, Dutch auction, bad debt | [[73 - Liquidation Engine Deep Dive]] |
| 14 | Consensus/execution separation; deterministic replay | [[74 - Consensus and Execution Separation]] |
| 15 | In-memory state, WAL, snapshots | [[75 - State Management and Snapshotting]] |
| 16 | ZK vs optimistic vs sovereign app-chain | [[76 - Settlement Layer Tradeoffs]] |

The follow-up question — how to *prove* the machine works — is [[77 - Deterministic Replay and Test Harness]].

## Pillar 1 — Deterministic execution core

Networking bypasses the kernel (DPDK poll-mode drivers or OpenOnload) into pinned, isolated cores ([[68 - Kernel Bypass and CPU Isolation]]). One single-threaded engine owns execution state in slab-backed, cache-aligned structures ([[37 - Order Book Data Structures Deep Dive]]), fed by a Disruptor-style ring with lossy fan-out for slow consumers ([[39 - LMAX Disruptor Deep Dive]]). Messages cross machine boundaries in SBE-class encodings ([[38 - Serialization Deep Dive SBE FlatBuffers Protobuf]]) and never allocate on the hot path. All time is logical; all state-transition arithmetic is fixed point ([[74 - Consensus and Execution Separation]]).

## Pillar 2 — Capital-efficient risk layer

Risk is a separate compute domain: a shadow risk engine re-derives margin continuously and publishes `O(1)` health numbers to the engine through seqlocks and cache-line-aligned fixed-point atomics, with sequence-tagged local reservations bounding sequential order-stacking ghost risk while margin buffers absorb residual SRE-lag price moves ([[70 - Cross Margin and Shadow Risk Engine]]). Margin models escalate from worst-case directional exposure to portfolio scenario grids — SPAN-style 16-scenario risk arrays, stress overlays for correlation breakdown, and deterministic fixed-point consensus checks with off-consensus SIMD advisory paths ([[71 - Portfolio Margin SPAN and VaR]]). Funding settles through a global accumulator index in `O(1)` amortized ([[69 - Funding Rates Deep Dive]]). Mark price combines candidate layered defenses — impact prices, top-of-book size-weighted midpoint heuristics, cross-venue medians, liquidity-weighted smoothing, and data-layer circuit breakers — all subject to explicit threat-model validation rather than assuming manipulation resistance or Stoikov micro-price equivalence by construction ([[72 - Mark Price Oracle Deep Dive]]). Liquidation escalates partial → backstop/auction → insurance fund → ADL, with time-decayed off-book auctions handing off to the insurance fund / backstop at the bankruptcy boundary ([[73 - Liquidation Engine Deep Dive]]).

## Pillar 3 — Consensus and settlement

BFT consensus orders bytes and stamps logical time; execution consumes the ordered log from a ring buffer as a pure function; state roots are computed in the background and committed with delay ([[74 - Consensus and Execution Separation]]). State lives in three layers — flat RAM, background Merkle trees, disk — with a sequential WAL and COW or double-buffered snapshots ([[75 - State Management and Snapshotting]]). The settlement layer is a deliberate choice among ZK-proof costs, optimistic challenge windows, and app-chain sovereignty, each buying a different trust model ([[76 - Settlement Layer Tradeoffs]]).

## The through-line

Every pillar makes the same trade in the same direction: move work off the hot path, make what remains deterministic, and price the residual risk explicitly instead of pretending it away. The research layer ([[30 - Data and Research/40 - Data Systems Hub|40 - Data Systems Hub]]) and the harness ([[77 - Deterministic Replay and Test Harness]]) are not support functions — they are what makes every other claim in this blueprint falsifiable.

Related:

- [[60 - Exchange Research Hub]]
- [[00 - Start/13 - System Design Map|13 - System Design Map]]
- [[00 - Start/00 - Roadmap|00 - Roadmap]]
