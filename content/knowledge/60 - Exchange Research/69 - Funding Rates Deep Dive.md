---
title: Funding Rates Deep Dive
tags: [perpetuals, funding, risk, on-chain, deep-dive]
---

# Funding Rates Deep Dive

Funding is the mechanism that pins a perpetual to its index price, and it is also a systems problem: the venue must recompute rates continuously and apply them to every position — without scanning every account on every tick. This note covers the mainstream formula family, the actual venue implementations, and the O(1) settlement pattern that makes continuous funding computationally sane.

## The formula family

Nearly every major venue derives an 8-hour funding rate from a premium index:

```
F = P + clamp(I − P, −0.05%, +0.05%)
```

where `P` is the average premium index and `I` is a fixed interest component. The premium index compares an *impact price* — the average fill price of a reference-sized market order against real book depth, not the top of book — with the index/oracle price:

```
P = (max(0, P_impact_bid − P_index) − max(0, P_index − P_impact_ask)) / P_index
```

Using impact prices rather than last-trade or mid prices is an anti-manipulation choice: a small player cannot move funding by printing trades or touching a thin book ([[72 - Mark Price Oracle Deep Dive]] extends this theme).

**Binance** (USDT-M futures) is the canonical CEX implementation: premium index from impact prices, `I = 0.01%` per 8-hour window, settlement every 8 hours (4h or 1h on some pairs), per-asset caps on the final rate.

**Hyperliquid** (per its official docs) uses the same formula with documented specifics: the interest component is fixed at 0.01% per 8 hours (0.00125% per hour, 10.95% simple APR / ~11.6% compounded APY, paid peer-to-peer between longs and shorts with zero protocol fee); the premium index is sampled every 5 seconds; one-minute rates are computed from those samples and averaged into the hourly rate; the 8-hour rate is applied **hourly at one-eighth**, with a cap of 4% per hour. Impact notionals are of the order of 20,000 USDC for BTC/ETH and 6,000 USDC for other assets (per third-party analyses of the mechanism).

**dYdX** documents the same structure with an hourly cadence: funding is calculated at the end of each hour from premiums sampled over the prior 60 minutes (per-minute samples), with the classic formula dividing the 8-hour premium component by 8 and adding an interest component (0.00125%/hour, i.e., 0.01% per 8 hours, in the legacy v3 docs). In v4 the parameters live on-chain in the perpetuals module — per-market premium sampling, payment cadence, and a clamp factor enforced in parts-per-million — so funding math is consensus-visible rather than operator-configured.

Sign convention is uniform: positive rate → longs pay shorts; negative → shorts pay longs; the payment is `size × price × rate`.

## The O(1) settlement pattern

The naive implementation recomputes every account each funding period: `O(N)` work on the consensus or matching path, which is exactly what a venue at scale cannot afford. The standard solution is a **global funding index** per market with lazy per-position settlement:

- The market maintains a signed cumulative index `S`. Each period (or continuously), `S += rate × price` for that interval (`S` increases when funding is positive and decreases when funding is negative).
- Every position stores `S_entry` — the index value at its last touch (open, increase, decrease, or forced settlement).
- When the position is touched, the accrued funding is settled in one multiplication:

```
payment = size × (S_now − S_entry)      // size > 0 = long
margin  -= payment                       // long pays when S rose
S_entry = S_now
```

This converts per-period updates from `O(N)` to `O(1)` on the global index plus `O(1)` amortized per position at interaction time. It is the same lazy-evaluation shape as interest-bearing indices in TradFi systems, and it composes cleanly with a risk engine that needs *approximate* equity: a shadow risk engine can estimate unsettled funding as `size × (S_now − S_entry)` without touching the position ([[70 - Cross Margin and Shadow Risk Engine]]).

## A worked example

Make the index concrete with numbers. Suppose BTC-perp is in a mild premium regime:

- Period 1: premium index P₁ = +0.010%, index price = $100,000. The 8h formula gives F₁ ≈ 0.010% + clamp(0.010% − 0.010%) = 0.010%. Index increment: `ΔS = 0.0001 × 100,000 = $10` per 1 BTC of position. S: 0 → 10.
- Period 2: premium P₂ = −0.005% → F₂ = −0.005% + clamp(0.010% − (−0.005%), −0.05%, +0.05%) = −0.005% + 0.015% = **+0.010%** (because `I − P₂ = +0.015%` lies inside `[−0.05%, +0.05%]`, the clamp is inactive and `P₂` cancels out, pinning `F₂` to the baseline interest `I = +0.010%`). Price fell to $98,000, so `ΔS = 0.0001 × 98,000 = $9.80`. S: 10 → 19.80.

A trader long 2 BTC who entered at S=0 and trades at S=19.80 owes `2 × (19.80 − 0) = $39.60` of accrued funding — computed at touch time in one multiply, whether the periods were seconds or hours apart. Note what the example exposes: the index accumulates `rate × price`, so funding settlements are denominated in quote currency and scale with price level — and `|S|` can drift to large magnitudes over long horizons, which brings the failure modes.

## The two failure modes

**Precision drift and non-determinism.** Because `|S|` can grow large relative to per-tick increments, floating-point `f64` loses low-order precision and breaks exact accounting. For example, under continuous per-second accrual, tiny `~10⁻¹⁰` increments summed over millions of ticks suffer cumulative rounding drift (and vanish outright once `|S| ≥ 2 × 10⁶`, where half-ULP exceeds `10⁻¹⁰`), breaking zero-sum long/short conservation; likewise, swallowing a `10⁻⁴` delta in `f64` occurs once `|S| > 1.1 × 10¹²` (`2⁴⁰`, where `ULP ≈ 2.44 × 10⁻⁴`). Even before increments vanish, floating-point rounding breaks cross-node consensus determinism. The fixes are structural: keep `S` in fixed point (an `i128` scaled integer, which also guarantees deterministic consensus across validators — [[74 - Consensus and Execution Separation]]), or periodically rebase/renormalize the index per epoch across touched positions.

**Hidden insolvency.** Lazy settlement means a position can bleed to bankruptcy purely from funding while the risk engine's cached equity looks fine. The margin computation must therefore *include projected unsettled funding* (`size × (S_now − S_entry)`), and the liquidation path must force-settle funding before splitting the position ([[73 - Liquidation Engine Deep Dive]]).

Related:

- [[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]]
- [[20 - Deep Dives/22 - Perpetuals Deep Dive|22 - Perpetuals Deep Dive]]
- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[70 - Cross Margin and Shadow Risk Engine]]
