---
title: Portfolio Margin — SPAN and VaR
tags: [risk, margin, span, var, portfolio, on-chain]
---

# Portfolio Margin — SPAN and VaR

Additive margin treats each position as its own risk and sums the charges. That is simple, conservative, and wildly capital-inefficient for hedged portfolios: a long BTC / short ETH dollar-neutral / pair book gets charged roughly twice for risk that partially cancels. Portfolio margin replaces the sum with a *simulated worst case* over joint market moves. The venue charges the maximum loss the portfolio could plausibly take — not the sum of what each leg could.

## SPAN: the scenario-grid model

CME's SPAN (Standard Portfolio Analysis of Risk) is the classic implementation, and its mechanism is instructive because it is engineered for computation: for each instrument, a **risk array** of (typically) **16 scenarios** — combinations of price up/down over a set of scan ranges, volatility up/down for options, plus spread credits, delivery-month charges, and a short-option minimum. Portfolio margin is the **worst-case loss across the scenarios** (the "scan risk"), netted with inter-instrument credits. All of it runs from a daily risk-parameter file; there is no Monte Carlo and no matrix inversion in the hot path. CME is phasing in SPAN 2, which replaces the 16-scenario grid with **filtered historical simulation / Historical VaR (HVaR)** over ≥10 years of volatility- and correlation-scaled historical scenarios plus Stress VaR, Liquidity, and Concentration charges — a reminder that even the fixed 16-scenario grid is considered dated at institutional scale, while also proving it ran the world's largest derivatives clearinghouse for decades precisely because it was cheap to evaluate.

The grid formulation is what makes SPAN attractive for a real-time engine: evaluating an account is a few vector multiply-accumulates over a small fixed matrix, then a max-reduction — microseconds per account even without SIMD, tens of nanoseconds per scenario batch with it. The risk-parameter file is refreshed on a slow path; the fast path never re-estimates anything.

## VaR: the statistical model

Value-at-Risk takes the same "worst plausible loss" idea statistically: for a portfolio with exposures `w` and a covariance matrix `Σ`, parametric VaR at confidence `α` is driven by `z_α × √(w'Σw)` — a closed form that assumes **linear payoffs and zero-mean normal returns** (breaking down under options convexity and fat tails); historical simulation recomputes the portfolio against past return windows instead of assuming a distribution. Expected Shortfall (average loss beyond the VaR threshold — FRTB's 97.5% ES) fixes VaR's blindness to tail shape. The computational profile is the mirror image of SPAN: the *fast path* is still a quadratic form, but the slow path now owns covariance estimation, which in crypto is the hard part — correlations are unstable, regime-dependent, and notoriously converge toward 1 in exactly the crashes where diversification matters most.

## Correlation breakdown and stress overlays

Every portfolio-margin system inherits the same tail failure: the model was estimated in calm regimes, and in a crash (a) correlations go to 1, (b) liquidity vanishes, (c) the worst historical move understates the worst future move. The standard defenses, which a crypto venue should treat as mandatory rather than advanced:

- **Stress scenarios inside the grid**: append explicit jump scenarios (single-asset −30…−50% with majors flat; decoupling shocks) to the worst-case set.
- **Concentration penalties**: reduce or zero correlation offsets for concentrated accounts — the account with one asset and two hedges does not get diversification credit at the margin.
- **Margin floors and rate buffers**: per-asset minimum maintenance rates that the scenario engine cannot undercut.
- **Circuit-breaker coupling**: when volatility triggers feed-level breaks ([[72 - Mark Price Oracle Deep Dive]]), re-margin at stressed parameters rather than the last calm file.

## Systems shape

In the vault's architecture this whole model lives in the slow/fast split of [[70 - Cross Margin and Shadow Risk Engine]]: a **global risk coordinator** re-estimates the parameter grid (correlations, vol ranges, stress overlays) on a minutes-scale cadence and publishes it; the **shadow risk engine** evaluates accounts against the grid continuously and publishes `O(1)` health numbers to the engine. The one non-negotiable on a consensus path: parameter files, scenario definitions, and the evaluation order must be deterministic — same inputs, same margin, on every node ([[74 - Consensus and Execution Separation]]). **Floating-point SIMD must never feed or gate consensus state transitions** (tiny rounding differences across CPUs or vectorization widths can flip a threshold check and fork consensus): consensus-enforced margin checks must run end-to-end in deterministic integer/fixed-point arithmetic (including integer SIMD if vectorized), reserving floating-point SIMD strictly for off-consensus advisory estimation and analytics.

Related:

- [[70 - Cross Margin and Shadow Risk Engine]]
- [[10 - Foundations/07 - Risk Management|07 - Risk Management]]
- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[73 - Liquidation Engine Deep Dive]]
