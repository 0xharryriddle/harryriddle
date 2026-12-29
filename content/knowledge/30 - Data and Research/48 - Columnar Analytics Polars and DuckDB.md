---
title: Columnar Analytics — Polars and DuckDB for Tick Data
tags: [data, polars, duckdb, parquet, analytics, research]
---

# Columnar Analytics — Polars and DuckDB for Tick Data

L3 order-book archives are not "big" by web standards and not small by any other measure: hundreds of millions of events per day per liquid instrument, billions of rows across a year, each event a handful of small numeric fields. Row-oriented tooling and out-of-core pandas-style processing collapse at this scale. The modern answer is a columnar stack: **Parquet** files on disk, **Apache Arrow** as the in-memory model, and query engines — **Polars** or **DuckDB** — that exploit the columnar layout.

## Why columnar fits event data

Tick and order-event tables are append-only, narrow, and almost always queried by column subsets (price and size, never the venue's 60 remaining JSON fields) and by row ranges (a symbol, a day, a crisis window). Columnar storage maps directly onto this: columns compress independently (dictionary and run-length encoding crush repetitive venue/side/flags columns), row groups carry min/max statistics so engines can skip ranges that cannot match a predicate ("predicate pushdown"), and vectorized execution processes contiguous arrays instead of interpreting row objects one at a time.

## Polars

Polars is a DataFrame library written in Rust on top of Arrow. The design points that matter for research workloads:

- **Lazy evaluation**: you describe a query plan (`scan_parquet(...).filter(...).group_by(...)`), and the optimizer applies predicate and projection pushdown before touching data — often reading a small fraction of the files.
- **Multi-threaded, vectorized execution** over Arrow chunks, using the whole machine without manual parallelism.
- **A streaming engine with an out-of-core design** that executes queries in batches and spills to disk, so datasets larger than RAM are processable (the Polars team reworked this engine specifically because the earlier in-memory design degraded on restricted memory; the user guide is explicit that a few operations remain non-streamable).

Polars is the natural tool when the work is expressible as a dataflow. The shape of a real pipeline — rebuild dollar bars from a partitioned trade archive:

```python
import polars as pl

DOLLAR_THRESHOLD = 5_000_000

bars = (
    pl.scan_parquet("trades/btc_perp/2026-*.parquet")   # lazy plan, nothing read yet
      .filter(pl.col("price") > 0)                       # predicate pushdown
      .select(["timestamp", "price", "size", "notional"])
      .sort("timestamp")                                 # omit only if partitions are guaranteed globally pre-sorted
      .with_columns(
          # Shift by 1 so the trade crossing DOLLAR_THRESHOLD closes the current bar
          # instead of starting the next (vectorized carry-over approximation; excess
          # notional carries into the next bucket rather than resetting to 0 on bar close).
          bar_id=(pl.col("notional").cum_sum().shift(1, fill_value=0) // DOLLAR_THRESHOLD)
      )
      .group_by("bar_id", maintain_order=True)           # preserve chronological bar & open/close ordering
      .agg(
          first_ts=pl.col("timestamp").first(),
          open=pl.col("price").first(),
          high=pl.col("price").max(),
          low=pl.col("price").min(),
          close=pl.col("price").last(),
          volume=pl.col("size").sum(),
          notional=pl.col("notional").sum(),
          n_trades=pl.len(),
      )
      .collect(engine="streaming")                       # out-of-core execution
)
```

Three details to notice: `scan_parquet` builds a *plan* (the optimizer will push the filter and only project four columns into the readers); `collect(engine="streaming")` runs it in bounded-memory batches — the same expression would process 10GB or 1TB (if partitions are already guaranteed globally sorted by timestamp/sequence, dropping `.sort("timestamp")` avoids a blocking sort while `maintain_order=True` keeps bars and `first()`/`last()` open/close prices strictly chronological); and `cum_sum().shift(1, fill_value=0) // DOLLAR_THRESHOLD` fixes the off-by-one bar boundary as a fast vectorized carry-over approximation (whereas exact reset-on-close semantics, which discard threshold overshoot on each bar close, require a sequential pass).

## DuckDB

DuckDB is an in-process OLAP SQL engine — columnar-vectorized, with a streaming execution model that processes small vectors and can work out-of-core, querying Parquet and CSV files directly (`FROM read_parquet('books/2026/*.parquet') WHERE ...`). It exists for the moment when you want to *ask a question* rather than build a pipeline: ad-hoc joins across months of events, window functions over sub-millisecond timestamps, quick cross-venue comparisons. No server, no schema migration; it reads the same Parquet archive Polars writes.

The two are complements, not rivals: benchmarks generally find them comparable, with DuckDB strongest at complex SQL and Polars at dataframe-style pipelines. A pragmatic split is Polars for the daily ingestion/derivation pipeline and DuckDB for interactive research on the artifacts.

## The archival pattern for L3/L4

1. **Immutable raw events first**: append-only event logs (venue, symbol, timestamp, sequence, type, payload) partitioned by symbol and date, compressed Parquet. Raw is sacred — every derived view can be rebuilt ([[30 - Data and Research/44 - Data Quality and Lineage|44 - Data Quality and Lineage]]).
2. **Derived views are reproducible queries**, not new sources of truth: L2 snapshots, bars, features, all recomputable from raw via Polars pipelines.
3. **Partition for the queries you actually run** (symbol/date is nearly universal); over-partitioning hurts as much as under-partitioning.
4. **Validate at ingestion**: sequence-gap detection and sanity checks at write time, so corruption is caught when it happens ([[30 - Data and Research/44 - Data Quality and Lineage|44 - Data Quality and Lineage]] again).

For crypto L3 specifically, commercial archives such as Tardis.dev and public datasets like LOBSTER (equities) demonstrate the pattern at production scale and are useful references for schema design.

The strategic point: this stack is what makes the vault's replay-first philosophy affordable. When re-deriving a year of features is a five-minute lazy query instead of a week of bespoke code, you actually re-run analyses instead of trusting old conclusions ([[30 - Data and Research/42 - Research and Backtesting Systems|42 - Research and Backtesting Systems]]).

Related:

- [[30 - Data and Research/41 - Data Collection and Storage|41 - Data Collection and Storage]]
- [[47 - Alternative Bars Tick Volume Dollar Imbalance]]
- [[30 - Data and Research/43 - Feature Engineering and Labeling|43 - Feature Engineering and Labeling]]
- [[30 - Data and Research/44 - Data Quality and Lineage|44 - Data Quality and Lineage]]
