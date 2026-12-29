---
title: Exchange Research Hub
tags: [exchange, venue, hub, on-chain]
---

# Exchange Research Hub

The rest of the vault studies how to *trade on* venues. This branch studies how to *be* one: the machinery a perpetuals exchange (hybrid CEX/DEX, in the mold of Hyperliquid or a LMAX-style engine with on-chain settlement) must contain. The perspective shift is deliberate. Most of the hard problems — funding, margining, liquidation, state replication — look different, and mostly clearer, from the venue side, and a trader who understands them misprices fewer risks.

The research thread was organized around sixteen questions, from market microstructure through on-chain settlement; the trading-side answers live in the foundations and deep-dive notes, and the venue-side answers live here. The synthesized architecture is in [[78 - Hybrid Exchange Master Blueprint]].

The venue-side notes, in roughly dependency order:

- [[69 - Funding Rates Deep Dive]] — the math, venue formulas, and O(1) settlement
- [[70 - Cross Margin and Shadow Risk Engine]] — real-time margin without stalling the matching engine
- [[71 - Portfolio Margin SPAN and VaR]] — scenario grids, correlation, stress
- [[72 - Mark Price Oracle Deep Dive]] — anti-manipulation price aggregation
- [[73 - Liquidation Engine Deep Dive]] — partial liquidation, Dutch auctions, bad debt
- [[74 - Consensus and Execution Separation]] — BFT ordering and deterministic execution
- [[75 - State Management and Snapshotting]] — RAM state, WAL, merkleization, snapshots
- [[76 - Settlement Layer Tradeoffs]] — ZK vs optimistic vs sovereign app-chain
- [[77 - Deterministic Replay and Test Harness]] — how you prove any of the above works

A caveat that applies to every note in this branch: these systems are full of numbers (caps, thresholds, cadences) that venues change by governance or engineering decision. Formulas and mechanisms are stable; parameters are not. Treat specific parameter values here as examples with sources, not as constants.

Related:

- [[78 - Hybrid Exchange Master Blueprint]]
- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[20 - Deep Dives/22 - Perpetuals Deep Dive|22 - Perpetuals Deep Dive]]
- [[10 - Foundations/17 - Crypto Exchange Reality|17 - Crypto Exchange Reality]]
