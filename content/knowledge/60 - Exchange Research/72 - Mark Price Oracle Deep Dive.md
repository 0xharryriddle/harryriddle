---
title: Mark Price Oracle Deep Dive
tags: [oracle, mark-price, ingestion, manipulation, on-chain]
---

# Mark Price Oracle Deep Dive

> Legacy design discussion, not a verified production oracle specification. The candidate controls below require a threat model, market-data evidence and venue-specific rules. No manipulation-cost bound or liquidation-safety guarantee has been established here. See [[141 - Coverage Gaps and Knowledge Corrections]].

Mark price can affect margin and liquidation, so corrupt or misleading inputs can create financial harm. An oracle design must assess how inputs can be influenced, how uncertainty is exposed and what happens when reliable inputs disappear; a plausible aggregation formula is not itself a safety proof.

## Why not last price, mid, or single-venue data

Last-trade prices and displayed quotes can be influenced, particularly in thin markets. A midpoint omits depth, while a single source concentrates dependency risk. Averaging does not remove bad source semantics. The following are candidate design components, not a verified industry-wide recipe:

**1. Impact prices, not touch prices.** Compute the premium against the average fill price of a reference notional swept through real depth (this is exactly how Hyperliquid's premium index works, and how funding is anchored — [[69 - Funding Rates Deep Dive]]). A manipulator must now move *depth*, not prints, which costs capital per unit of price impact.

**2. Size-weighted midpoint heuristic inside each venue.** Weight the bid and ask by opposite-side displayed size; this is not the full Stoikov micro-price model (S31 in [[140 - Verified Source Register]]):

```
P_weighted = (bid × ask_size + ask × bid_size) / (bid_size + ask_size)
```

With other inputs fixed and positive total size, increasing displayed ask size pulls this estimate toward the bid. That is an algebraic property, not a safety property: a lower mark can harm a long position while favoring a short. Displayed depth may be canceled. This heuristic does not prove resistance to spoofing or conservative liquidation for all accounts.

**3. Cross-venue median.** A median limits the influence of extreme outliers under assumptions about the uncorrupted inputs. It does not require a majority of corrupted feeds for every possible price movement, and it gives no universal attack-cost bound. Venue feeds can be correlated or share upstream dependencies; input selection, quorum loss and the definition of the median for an even sample must be specified.

**4. Liquidity-weighted smoothing.** An EMA over the median (`mark = α·P + (1−α)·mark_prev`) is a candidate filter. Choosing a dynamic α requires an explicit policy and tests: slower response can suppress short-lived noise but can also preserve a stale mark during a real market move. It is not a manipulation-resistance guarantee.

## Circuit breakers at the data layer

Before aggregation, each feed passes admission checks:

- **Staleness**: define freshness using source/local timestamps with known clock semantics, observed arrival delays and a stated policy. No universal hundreds-of-milliseconds threshold is established here.
- **Deviation bands**: a candidate deviation filter may flag an outlier for exclusion or degraded handling; test whether it removes bad data or suppresses a genuine market move. Choose the threshold and reference population explicitly.
- **Hard circuit breakers**: if the final mark would move more than a bps cap per tick/window, throttle or freeze it and alert — a mark that can gap can liquidate in a gap.

The failure policy matters as much as the filters: define explicitly what happens when feeds drop below quorum (widen bands? freeze mark? fall back to a pre-approved subset?), because "the oracle just stops" is a margin-freeze incident and "the oracle keeps going with one feed" is a manipulation incident.

## Ingestion plumbing

Collector placement, transport and parsing affect latency, completeness and correctness. Sequence gaps, stale inputs and clock-domain mistakes can change the oracle's meaning. Optimize only after the source-validation and recovery contracts are explicit ([[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]], [[68 - Kernel Bypass and CPU Isolation]]).

## The on-chain determinism wrinkle

A hybrid venue has an extra constraint: if liquidations are enforced by consensus, every validator must compute the same mark from the same inputs. That means the aggregation is itself part of the deterministic state machine — fixed-point arithmetic, fixed feed ordering, fixed tie-breaking ([[74 - Consensus and Execution Separation]]) — or mark is committed through consensus as data (signed oracle attestations) rather than recomputed. Both designs exist; what does not work is a consensus engine reading a nondeterministic float off a wall clock.

Related:

- [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]]
- [[69 - Funding Rates Deep Dive]]
- [[73 - Liquidation Engine Deep Dive]]
- [[20 - Deep Dives/22 - Perpetuals Deep Dive|22 - Perpetuals Deep Dive]]
