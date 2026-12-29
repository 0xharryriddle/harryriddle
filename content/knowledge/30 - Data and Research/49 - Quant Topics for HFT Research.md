---
title: Quant Topics for HFT Research
tags: [quant, research, checklist]
---

# Quant Topics for HFT Research

A checklist of quantitative research areas that matter specifically at high frequency — as a map of what to study, with pointers into the vault where a topic has a home. The unifying filter: at short horizons, everything is about *order flow* and *microstructure state*, not about macro story or long-horizon valuation.

## Microstructure signals

- **Order flow imbalance** and its price-impact relationship — the workhorse short-horizon signal ([[30 - Data and Research/46 - Order Flow and Event-Driven Trading|46 - Order Flow and Event-Driven Trading]]).
- **Queue position and queue dynamics** — what fraction of the front queue fills before adverse moves ([[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics|19 - Matching Engines, Queue Priority, and Order Amend Semantics]]).
- **Liquidity depletion and sweeps** — measuring the rate at which resting depth disappears ([[10 - Foundations/04 - Market Microstructure|04 - Market Microstructure]], [[20 - Deep Dives/28 - Market Making Deep Dive|28 - Market Making Deep Dive]]).
- **VPIN and toxicity proxies** — when flow is informed versus noise, and what that implies for quoting width.
- **Fair-value book estimates (distinct definitions)** — *impact price* (average fill price of a reference-notional book sweep, used in funding and mark anchors), *top-of-book size-weighted midpoint* (the L1 imbalance heuristic in [[72 - Mark Price Oracle Deep Dive]]), and the *Stoikov conditional-expectation micro-price* (expected future mid-price given spread and imbalance, covered in [[70 - Fintech Engineering/118 - Capital Markets and HFT Mechanics|118 - Capital Markets and HFT Mechanics]]).

## Time series and estimation at high frequency

- **Activity-based sampling** — tick/volume/dollar/imbalance bars and their statistical properties ([[47 - Alternative Bars Tick Volume Dollar Imbalance]]).
- **Realized volatility at fine grids** — noise-robust estimators (realized kernels, subsampling), because at tick frequency the measurement noise rivals the signal.
- **Lead-lag and cross-venue correlation** — which venue discovers price, and how quickly information crosses ([[20 - Deep Dives/29 - Arbitrage and Lead-Lag Deep Dive|29 - Arbitrage and Lead-Lag Deep Dive]]).
- **Regime detection** — calm versus stressed flow, because signals calibrated on one regime misfire in the other.

## Execution and cost modeling

- **Market impact models** (square-root law and beyond; execution-cost curves) and optimal scheduling (Almgren–Chriss style) — the boundary between alpha and its own destruction.
- **Fill probability and adverse selection per queue rank** — the market maker's core trade ([[20 - Deep Dives/28 - Market Making Deep Dive|28 - Market Making Deep Dive]]).
- **Fee/rebate and venue microstructure accounting** — maker/taker economics change optimal behavior more than most signals do ([[10 - Foundations/17 - Crypto Exchange Reality|17 - Crypto Exchange Reality]]).

## Carry and structural trades

- **Funding and basis carry** — the economics of holding perp inventory ([[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]], [[69 - Funding Rates Deep Dive]]).
- **Liquidation cascade dynamics** — where forced flow concentrates and how it mean-reverts ([[73 - Liquidation Engine Deep Dive]]).

## Research hygiene

- **Label design without leakage** ([[30 - Data and Research/43 - Feature Engineering and Labeling|43 - Feature Engineering and Labeling]]), **honest backtesting with execution realism** ([[30 - Data and Research/42 - Research and Backtesting Systems|42 - Research and Backtesting Systems]]), and **overfitting control** — multiple-testing awareness and deflated performance statistics, because at thousands of features and short horizons, spurious signals are the default outcome.
- **Portfolio construction at small horizons** — position limits and risk per trade dominated by execution cost, not covariance (the long-horizon machinery of [[71 - Portfolio Margin SPAN and VaR]] applies downstream).

Related:

- [[10 - Foundations/06 - Strategy Research|06 - Strategy Research]]
- [[30 - Data and Research/46 - Order Flow and Event-Driven Trading|46 - Order Flow and Event-Driven Trading]]
- [[30 - Data and Research/43 - Feature Engineering and Labeling|43 - Feature Engineering and Labeling]]
