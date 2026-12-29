---
title: Alternative Bars — Tick, Volume, Dollar, Imbalance
tags: [data, bars, microstructure, research, ml]
---

# Alternative Bars — Tick, Volume, Dollar, Imbalance

Time bars are the default because exchanges produce them, not because they are good. Chapter 2 of Marcos López de Prado's *Advances in Financial Machine Learning* (2018) makes the case that sampling the market by the clock is structurally wrong: market activity — and therefore information arrival — is violently uneven over time. Time bars oversample quiet periods (many bars carrying almost no information) and undersample active ones (a single 1-minute bar may span a flash crash), producing return series with strong serial correlation, heteroscedasticity, and heavy non-normal tails. Since most downstream statistical machinery assumes closer-to-IID inputs, the fix is to sample by *activity*, not by time.

## The activity-sampled family

**Tick bars**: emit a bar every *N* trades. Sampling now tracks the number of events, which tracks activity. The practical flaw is that a "trade" is not a stable unit: odd-lot trades, order-splitting, and venue-specific execution conventions distort the count.

**Volume bars**: emit a bar whenever *N* units have traded. More stable than tick counts because splitting no longer inflates the sample rate — a large parent order split into clips still sums to the same volume.

**Dollar bars**: emit a bar whenever *N* dollars of notional have traded. This is the version the book argues for as the most stable across changing price levels: if price doubles, a fixed-share threshold doubles the dollar content of a bar, while a fixed-dollar threshold keeps the bars economically comparable over years of price movement. The book's E-mini S&P 500 analysis shows dollar-bar return series closer to normality and with lower serial correlation than time bars.

## Information-driven bars

Volume and dollar bars still sample on *quantity*, which can be dominated by one patient execution algorithm. Imbalance bars sample on the *direction* of order flow instead: track the dimensionally consistent cumulative signed flow `θ_T` (in ticks, volume, or dollar notional, classified with aggressor-side flags, the tick rule, or L1 quote-based rules) and emit a bar when `|θ_T|` crosses the expected imbalance threshold:

```
// Signed tick direction b_t ∈ {-1, +1}; per-tick quantity v_t (volume) and price p_t
// E[T] ← rolling EMA of ticks-per-bar, clipped to explicit [T_min, T_max] bounds
// Rolling per-tick expectation EMAs are likewise floored/capped to prevent collapse or runaway

Tick Imbalance Bar (TIB):   θ_T = Σ b_t             ;  threshold = E[T] · |E[b_t]|
Volume Imbalance Bar (VIB): θ_T = Σ b_t · v_t       ;  threshold = E[T] · |E[b_t · v_t]|
Dollar Imbalance Bar (DIB): θ_T = Σ b_t · v_t · p_t ;  threshold = E[T] · |E[b_t · v_t · p_t]|

emit a bar when |θ_T| ≥ threshold   (both sides must share the same units)
```

Notice the dimensional discipline: comparing cumulative signed volume `Σ b_t·v_t` against a dimensionless tick threshold `E[T]·|E[b_t]|` mixes units, and a hard `max(1, ...)` floor is scale-blind across ticks, shares, and millions of dollars of notional — use explicit per-variant floor/cap bounds on `E[T]` and the rolling expectation EMA instead.

After each bar closes, both rolling EMAs update and the threshold re-arms. The intuition: a bar closes as soon as directional pressure exceeds the prior expectation, so **high-consensus (informed, one-sided) stretches hit the threshold rapidly and produce many short (frequent) bars**, whereas **choppy, balanced stretches cancel out and produce few, long bars** (until the rolling threshold decays). **Run bars** (AFML Ch. 2.3.2.3) instead track the dominant one-sided flow inside the bar — `θ_T = max(Σ buy flow, Σ sell flow)` for tick, volume, or dollar flow — rather than net signed imbalance, triggering when either side's cumulative flow crosses its expected run threshold even when opposing flow also arrives.

## Practical consequences

- **Expected statistics improve, but sampling frequency becomes a variable.** Activity-sampled bars arrive unevenly in time, so any model that assumes a regular grid must either consume inter-bar duration as an explicit feature or work in event time. This is a real cost, not a detail.
- **Thresholds are hyperparameters with drift.** *N* for volume bars and imbalance expectations both need rolling re-estimation as liquidity regimes change; a threshold tuned in one regime silently miscalibrates in another.
- **Aggressor classification is a prerequisite** for imbalance/run bars, though it does *not* strictly require L2/L3 depth: on crypto perps most venues publish explicit trade-side (aggressor) flags directly on the trade stream; where flags are absent, classification falls back to the trades-only tick rule or trades aligned against L1 quotes (Lee–Ready). Signing fidelity still depends on feed quality — connecting this note to [[30 - Data and Research/46 - Order Flow and Event-Driven Trading|46 - Order Flow and Event-Driven Trading]] and [[30 - Data and Research/44 - Data Quality and Lineage|44 - Data Quality and Lineage]].
- For crypto perps specifically, dollar bars (quote-currency notional) are the natural default for research pipelines, with imbalance bars reserved for flow-signal work where explicit trade-aggressor flags (or aligned L1 quote signing) are trustworthy.

The deeper point for this vault: the bar format is the first feature-engineering decision you make, and it silently conditions every statistical result downstream. Choosing it consciously — and storing the raw events so you can re-bar later ([[30 - Data and Research/41 - Data Collection and Storage|41 - Data Collection and Storage]]) — is cheap insurance against an entire class of misleading backtests ([[30 - Data and Research/42 - Research and Backtesting Systems|42 - Research and Backtesting Systems]]).

Related:

- [[30 - Data and Research/43 - Feature Engineering and Labeling|43 - Feature Engineering and Labeling]]
- [[30 - Data and Research/46 - Order Flow and Event-Driven Trading|46 - Order Flow and Event-Driven Trading]]
- [[48 - Columnar Analytics Polars and DuckDB]]
- [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]]
