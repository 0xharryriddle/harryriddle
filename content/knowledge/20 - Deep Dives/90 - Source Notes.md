---
title: Source Notes
tags: [sources, reading-notes, references]
---

# Source Notes

This page records external readings that shaped the vault.

For the new Vietnamese L0–L4 fintech curriculum, use [[140 - Verified Source Register]]: it distinguishes primary-source content, metadata/announcements, engineering synthesis and unverified limits. This historical reading list is not evidence that every inherited claim was re-verified in the current pass. See [[141 - Coverage Gaps and Knowledge Corrections]].

## Rust for HFT

Source:
https://lucasbardella.com/coding/2025/rust-for-hft

Notes captured:

- Rust is attractive for HFT because it combines low-level performance with memory safety and no garbage collector.
- Memory operations and I/O should be minimized on the critical path.
- Multi-threading is common, but thread communication is not free.
- SPSC queues are a practical pattern for thread-to-thread handoff.
- Ring buffers are a common implementation strategy for those queues.
- CPU pinning can reduce jitter by preserving cache affinity.

## Understanding Perpetual Futures

Source:
https://www.investopedia.com/what-are-perpetual-futures-7494870

Article date:
Updated September 20, 2025

Notes captured:

- Perpetual futures have no expiry and are held indefinitely.
- Funding keeps perpetual prices near spot.
- Positive funding typically means longs pay shorts.
- Negative funding typically means shorts pay longs.
- Many exchanges apply funding every eight hours, but formulas vary by venue.
- Main use cases include leverage, hedging, and arbitrage.

## Rust DSA Ring Buffer

Source:
https://metame.substack.com/p/rust-dsa-ring-buffer

Status:
The page was not directly retrievable in the browser tool during this update.

Conservative note added:

- The vault was updated only with ring-buffer concepts consistent with the page title and with the accessible HFT source above.
- If you want, I can revisit this note later and expand it once we have the full article text.

Related:

- [[10 - Foundations/02 - Rust for HFT|02 - Rust for HFT]]
- [[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]]
- [[10 - Ring Buffers in Rust]]

## Inter Core Communication Pt 1: Seqlock

Source:
https://louisponet.github.io/blog/posts/icc-1-seqlock/

Notes captured:

- Seqlocks favor producers over consumers and let readers retry instead of taking locks.
- Memory barriers are necessary for correctness because compiler and CPU reordering can break the read/write sequence.
- The pattern is useful when readers want a consistent latest snapshot, not a full event history.
- Cache-line alignment and careful measurement matter for low-jitter behavior.

## Inter Core Communication Pt 2: Queues and SeqLock Vectors

Source:
https://louisponet.github.io/blog/posts/icc-2-queues-vectors/

Notes captured:

- Low-latency queues can be built from seqlocked slots arranged as a ring buffer.
- Producer isolation is a major design goal: consumers should not stall or materially affect producers.
- Broadcast-style consumers are easy to attach in this model, but slow consumers can be overtaken and lose messages.
- Shared-memory-backed vectors and queues are useful for modular multi-process or multi-core designs.

## Automatic Message Tracking and Timing

Source:
https://louisponet.github.io/blog/posts/message-tracking/

Notes captured:

- Low-contention queues make it practical to attach telemetry without materially impacting the main system.
- Wrapping messages with timing metadata enables propagation-latency, processing-time, and lineage tracking.
- `rdtscp`-style local timestamps are useful within one machine; cross-machine tracking needs stronger identifiers and timestamps.
- Central message spines and adapters can preserve clean business logic while automatically attaching timing data.

## Fast Logging for HFT In Rust

Source:
https://markrbest.github.io/fast-logging-in-rust/

Notes captured:

- Synchronous logging is too expensive on the hot path because of blocking I/O.
- Even asynchronous logging can remain expensive if the strategy thread still formats strings and allocates.
- A better design is to hand off lightweight work to another thread and keep the strategy thread focused on trading logic.

Related:

- [[11 - Seqlocks]]
- [[12 - Low-Latency Logging and Telemetry]]

## Developing High-Frequency Trading Systems

Source:
Sebastien Donadio, Sourav Ghosh, and Romain Rossier, *Developing High-Frequency Trading Systems*, Packt, 2022.

Book structure noted:

- HFT strategy overview and exchange basics
- trading-system architecture and OMS/gateway structure
- exchange matching and order-book dynamics
- hardware, OS, memory, and networking foundations
- optimization topics such as context switches, lock-free structures, pre-allocation, kernel bypass, logging, and measurement
- implementation perspectives in C++, Java, Python, FPGA, and crypto contexts

Notes captured:

- The book reinforces that HFT is a whole-system problem, not just a model or strategy problem.
- It provides a useful critical-path decomposition: gateways, book builder, strategy, order manager/execution, and risk.
- It emphasizes that NUMA layout, NIC locality, memory hierarchy, and OS scheduling all affect latency in ways application developers need to understand.
- It treats networking and time synchronization as first-class design concerns rather than invisible infrastructure.
- It frames logging and live statistics as necessary operational machinery that must be designed to avoid harming the hot path.
- It recommends measurement-led optimization and attention to tail latency, not just average speed.
- It treats Python as primarily a research and analytics tool, with lower-latency production work delegated to compiled components.
- It presents FPGA and specialized transport choices as advanced optimizations, not replacements for basic architectural discipline.

Related:

- [[10 - Foundations/14 - Low-Latency Systems Foundations|14 - Low-Latency Systems Foundations]]
- [[20 - Deep Dives/26 - Building a Low-Latency Trading Engine|26 - Building a Low-Latency Trading Engine]]
- [[20 - Deep Dives/27 - Exchange Protocols and Connectivity|27 - Exchange Protocols and Connectivity]]
- [[91 - Developing High-Frequency Trading Systems (Book Notes)]]
- [[20 - Deep Dives/92 - Developing High-Frequency Trading Systems (Full Research)|92 - Developing High-Frequency Trading Systems (Full Research)]]

## The LMAX Architecture (Martin Fowler)

Source:
https://martinfowler.com/articles/lmax.html

Notes captured:

- The business logic core is single-threaded, in-memory, event-sourced: 6 million orders/sec benchmarked on one thread (3GHz Nehalem-era server).
- Queues were rejected because they violate the one-writer principle; locks and main-memory trips dominate the cost model.
- Ring buffers carry 20M input slots / 4M output slots; power-of-two sizing; lagging consumers batch-read to catch up.
- Three live replicas process the same ordered stream; recovery is nightly snapshot plus replay; restart under a minute.

## LMAX Disruptor white paper

Source:
Thompson, Farley, Barker, Gee, Stewart, "Disruptor: High performance alternative to bounded queues for exchanging data between concurrent threads", 2011.
https://lmax-exchange.github.io/disruptor/disruptor.html

Notes captured:

- Pre-allocated power-of-two ring buffer, sequence numbers, sequencer (single/multi-producer), consumer gating via published sequences.
- Published benchmark (LMAX Disruptor 1.0 white paper): Table 2 unicast 1P–1C throughput 25,998,336 vs 5,339,256 ops/sec on 2.8 GHz Core i7-860 (Windows 7 SP1) and 22,381,378 vs 4,057,453 ops/sec on 2.2 GHz Core i7-2720QM (Ubuntu 11.04) vs ArrayBlockingQueue; Table 4 3-stage pipeline mean per-hop latency 52 ns vs 32,757 ns on 2.2 GHz Core i7-2720QM with Java 1.6.0_25.
- Wait strategies (BusySpin/Yielding/Sleeping/Blocking) make the latency-vs-CPU trade-off explicit.
- Batched consumption amortizes barrier checks across available slots.

Used by: [[39 - LMAX Disruptor Deep Dive]]

## FIX Simple Binary Encoding / CME MDP 3.0

Sources:
https://github.com/FIXTradingCommunity/fix-simple-binary-encoding
https://www.cmegroup.com/market-data/distributor/market-data-platform.html
https://capnproto.org/news/2014-06-17-capnproto-flatbuffers-sbe.html

Notes captured:

- SBE is the FIX community's zero-copy binary encoding: schema-generated flyweights over fixed offsets, repeating groups, template IDs for versioning.
- CME MDP 3.0 replaced FAST with SBE (plus a "Streamlined SBE" variant for non-actionable data).
- Kenton Varda's 2014 comparison of Cap'n Proto / FlatBuffers / SBE is the canonical write-up of the zero-copy format trade-offs.

Used by: [[38 - Serialization Deep Dive SBE FlatBuffers Protobuf]]

## Hyperliquid official docs (funding, liquidations, consensus, bridge)

Sources:
https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding
https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations
https://hyperliquid-co.gitbook.io/wiki/architecture/hyperbft

Notes captured:

- Funding: F(8h) = average premium index + clamp(interest − premium, ±0.05%); interest fixed at 0.01%/8h (0.00125%/hr); premium sampled every 5s; paid hourly at 1/8 of the 8h rate; cap 4%/hr; impact notionals ~20k USDC (BTC/ETH) per third-party analyses.
- Liquidation escalation: partial liquidation first; backstop liquidity provider (HLP) vault takes over deteriorating accounts; insurance fund; ADL as last resort (first cross-margin ADL trigger October 2025).
- HyperBFT: HotStuff-inspired, Rust; documented median latency ~0.1s, p99 ~0.5s.
- Bridge: validator-signed withdrawals toward Arbitrum, with migration toward native USDC (CCTP).

Used by: [[69 - Funding Rates Deep Dive]], [[73 - Liquidation Engine Deep Dive]], [[74 - Consensus and Execution Separation]], [[76 - Settlement Layer Tradeoffs]]

## dYdX funding documentation

Sources:
https://docs.dydx.xyz/concepts/trading/funding
https://github.com/dydxprotocol/v4-chain (perpetuals params)

Notes captured:

- Funding calculated at the end of each hour from premiums sampled over the prior 60 minutes; payments hourly.
- Classic formula shape: (premium component / 8) + interest rate component (0.00125%/hour, i.e., 0.01% per 8 hours, in legacy v3 docs).
- v4 makes sampling cadence, clamp factor (ppm), and interest parameters on-chain per-market parameters.

Used by: [[69 - Funding Rates Deep Dive]]

## Kernel bypass and CPU isolation references

Sources:
https://www.dpdk.org/
https://github.com/Xilinx-CNS/onload
https://databento.com/microstructure/kernel-bypass
Linux kernel admin guide: kernel-per-CPU-kthreads (isolcpus, nohz_full, rcu_nocbs)

Notes captured:

- DPDK: poll-mode drivers replace interrupts with busy polling; hugepages for mempools; VFIO/IOMMU for userspace device access; no built-in TCP.
- OpenOnload: LD_PRELOAD user-level TCP/UDP stack on Solarflare/AMD NICs over ef_vi; transparent to unmodified apps.
- isolcpus removes CPUs from scheduler domains; nohz_full suppresses the periodic tick for single-task cores (needs CONFIG_NO_HZ_FULL); rcu_nocbs offloads RCU callbacks; NIC/NUMA locality is first-order.

Used by: [[68 - Kernel Bypass and CPU Isolation]]

## Advances in Financial Machine Learning (bars)

Source:
Marcos López de Prado, *Advances in Financial Machine Learning*, Wiley, 2018, Chapter 2.

Notes captured (secondary summaries via reasonabledeviations.com and hudsonthames.org):

- Time bars oversample quiet periods and undersample active ones; produce serial correlation, heteroscedasticity, non-normality.
- Tick/volume/dollar bars sample by activity; dollar bars most stable across price levels (E-mini analysis: closer to IID).
- Imbalance/run bars sample on signed order-flow imbalance thresholds estimated over rolling windows.

Used by: [[47 - Alternative Bars Tick Volume Dollar Imbalance]]

## Polars / DuckDB / Parquet

Sources:
https://docs.pola.rs/user-guide/concepts/streaming/
https://duckdb.org/why_duckdb.html
https://duckdb.org/2024/07/09/memory-management.html

Notes captured:

- Polars: Rust/Arrow DataFrame engine; lazy plans with predicate/projection pushdown; new streaming engine with out-of-core, disk-spilling execution.
- DuckDB: in-process OLAP, columnar-vectorized, streaming vector execution, out-of-core spilling, direct Parquet/CSV queries.
- Both engines perform comparably in benchmarks; DuckDB for SQL-shaped questions, Polars for dataframe pipelines.

Used by: [[48 - Columnar Analytics Polars and DuckDB]]

## CME SPAN methodology

Sources:
https://www.cmegroup.com/clearing/files/span-methodology.pdf
https://www.cmegroup.com/solutions/risk-management/performance-bonds-margins/span-methodology-overview.html

Notes captured:

- Risk arrays: typically 16 scenarios per contract (price scan ranges up/down, volatility up/down for options, spread credits, delivery, short option minimum).
- Portfolio margin = worst-case scenario loss (scan risk), netted with inter-instrument credits; parameter files updated daily.
- SPAN 2 replaces the 16-scenario grid with a Historical VaR (HVaR) + Stress VaR framework (volatility/correlation-scaled multi-year historical scenarios plus liquidity and concentration add-ons, phased rollout).

Used by: [[71 - Portfolio Margin SPAN and VaR]]

## Redis BGSAVE / fork COW

Sources:
https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/

Notes captured:

- BGSAVE forks; child shares pages copy-on-write and serializes the RDB without blocking the parent.
- Extra memory grows with write traffic during the save; heavy write load can approach ~2x dataset RSS; provision headroom and watch fork failures under overcommit restrictions.

Used by: [[75 - State Management and Snapshotting]]

## Parallel-execution and rollup references

Sources:
https://monad.xyz/blog/how-monad-works and https://docs.monad.xyz/monad-arch/consensus/monad-bft
https://blog.sei.io/sei-v2-the-first-parallelized-evm/
https://medium.com/aptoslabs/block-stm-how-we-execute-over-160k-transactions-per-second-on-the-aptos-blockchain-3b003657e4ba
https://docs.arbitrum.io/how-arbitrum-works/bold/gentle-introduction
https://ethereum.org/developers/docs/scaling/validium/
https://blog.celestia.org/ethereum-off-chain-data-availability-landscape/

Notes captured:

- Monad: deferred (asynchronous) execution with optimistic parallel execution; MonadBFT is pipelined two-phase HotStuff with tail-fork resistance.
- Sei v2: optimistic parallelization (parallelized EVM); Aptos: Block-STM optimistic MVCC execution (160k TPS claim).
- Arbitrum BoLD (mainnet Feb 2025): permissionless validation; ~6.4-day normal challenge period with worst-case dispute delay bounded to ~2 challenge periods (~12.8+ days) rather than unbounded delay attacks.
- Validium: validity proofs with off-chain data availability (DAC trust assumption); Celestia/EigenDA frame the DA cost-vs-trust tradeoff.

Used by: [[74 - Consensus and Execution Separation]], [[76 - Settlement Layer Tradeoffs]]

## Reference vault: chungquantin/learn-hft

Source:
https://github.com/chungquantin/learn-hft

Notes captured:

- A sibling/upstream Obsidian HFT vault sharing the same base note structure (00-36, 40-46, 50-67) with an extended hardware/production stack: kernel bypass technologies, DPDK, Solarflare Onload/ef_vi, InfiniBand/RDMA/RoCE, FPGA market data pipelines and feed handlers, PTP and hardware timestamping, SmartNIC/DPU offloads, eBPF performance engineering, NUMA/memory/compiler, colocation and deployment, liquidity programs and CLMM incentives, quant topics, HFT-to-AI transfer, expert curriculum, and a production construction guide.
- Used as the topic map for the vault's hardware-stack notes (79-88); content here was written in this vault's own style and verified independently rather than ported verbatim.

Used by: [[79 - Hardware Timestamping and PTP Deep Dive]], [[80 - RDMA InfiniBand and RoCE Deep Dive]], [[81 - FPGA Acceleration and Feed Handlers Deep Dive]], [[82 - SmartNIC DPU and Network Offload Deep Dive]], [[83 - eBPF and Performance Engineering Deep Dive]], [[84 - NUMA Memory and Compiler Deep Dive]], [[85 - Colocation and Deployment Topologies Deep Dive]], [[86 - Liquidity Programs and CLMM Incentives Deep Dive]], [[87 - Production Construction and Technology Priority Map]], [[88 - HFT to AI Infrastructure Technology Transfer]], [[49 - Quant Topics for HFT Research]]
