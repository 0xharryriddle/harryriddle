---
title: Production Construction and Technology Priority Map
tags: [production, architecture, priorities, checklist, deep-dive]
---

# Production Construction and Technology Priority Map

The vault contains many individual techniques. This note is about *sequencing* them: what to build first, which optimization to buy when, and how the hardware stack relates to the software stack. The organizing principle is a simple economic one — every layer of acceleration costs more than the one below it, and the cheaper layer must be exhausted before the next one is justified.

## The priority ladder for speed

Ordered by return on effort for a system that is already correct:

1. **Algorithmic structure**: remove work, don't speed it up. One-writer state, `O(1)` cancel via handles, no allocation on the hot path ([[37 - Order Book Data Structures Deep Dive]], [[39 - LMAX Disruptor Deep Dive]]). This tier is free to unlimited budget and pays the most.
2. **Memory behavior**: cache locality, NUMA placement, hugepages, pre-allocation ([[84 - NUMA Memory and Compiler Deep Dive]]). Cost: engineering discipline and measurement.
3. **Compiler and CPU**: `target-cpu=native`, PGO/LTO, vectorization verified in the disassembly ([[84 - NUMA Memory and Compiler Deep Dive]]). Cost: build configuration.
4. **OS and scheduling**: core isolation, tickless cores, real-time scheduling, IRQ steering ([[68 - Kernel Bypass and CPU Isolation]]). Cost: operational rigidity.
5. **Kernel bypass networking**: DPDK/Onload/AF_XDP ([[68 - Kernel Bypass and CPU Isolation]], [[83 - eBPF and Performance Engineering Deep Dive]]). Cost: operational complexity, custom stacks.
6. **Specialized hardware**: SmartNIC offloads, RDMA fabrics, FPGA feed handlers ([[82 - SmartNIC DPU and Network Offload Deep Dive]], [[80 - RDMA InfiniBand and RoCE Deep Dive]], [[81 - FPGA Acceleration and Feed Handlers Deep Dive]]). Cost: months of specialized development, recurring hardware rent ([[85 - Colocation and Deployment Topologies Deep Dive]]).

Two corollaries worth internalizing. *A faster layer cannot fix a slower design*: an FPGA doing work that a hash-map lookup made unnecessary is pure waste. And *each tier is only justified by measurement*: the tail-latency budget per hop ([[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]) tells you which tier is currently binding.

## A worked budget decomposition

Making the ladder concrete — suppose a synthetic replay of a cloud-deployed crypto system measures **1,500µs mean** and **~5,200µs end-to-end p99.9 tick-to-ack** (note: **tick-to-trade** stops at local order emit, whereas **tick-to-ack** includes the full venue round trip; means sum linearly across hops, while **standalone per-hop p99.9 quantiles are NOT additive** unless every hop spikes simultaneously):

| Hop | Mean | Standalone hop p99.9 | Binding constraint |
| --- | --- | --- | --- |
| Venue → collector (one-way network) | 400µs | 2,500µs | Physics + venue; nothing locally purchasable |
| Feed parse + book update | 30µs | 300µs | Allocations, hash misses → tiers 1–2 |
| Signal + risk pre-check | 15µs | 100µs | Branchy code, cache layout → tiers 1–3 |
| Order encode → local emit | 5µs | 50µs | Serialization, socket write → tiers 2–4 |
| Order emit → venue ack (network RTT + venue matching) | 1,050µs | 3,800µs | ≥2× one-way network + exchange matching, no bypass |
| Local OS jitter (overlapping local hops) | — | +100–900µs | Migrations, page faults, ticks → tier 4 |

Reading it like an engineer: means sum cleanly (`400 + 30 + 15 + 5 + 1,050 = 1,500µs`), whereas end-to-end p99.9 (~5,200µs) must be measured directly on the end-to-end distribution rather than summing per-hop p99.9s. Tiers 1–3 attack the 300µs book-update tail (and will succeed); tier 4 attacks the local OS jitter; **no local purchase touches the 2,500µs / 3,800µs network tails** — only deployment topology does ([[85 - Colocation and Deployment Topologies Deep Dive]]). And note what the table hides: if the strategy's edge decays in 200µs, the *network* rows dominate everything and tiers 1–5 are nearly irrelevant — which is exactly why the budget decomposition comes before any optimization work.

## Construction order for the system

The build sequence that survives contact with production, refined from the vault's project track ([[00 - Start/08 - Build Projects|08 - Build Projects]], [[50 - Interview Prep/56 - Rust HFT 16-Week Implementation Path|56 - Rust HFT 16-Week Implementation Path]]):

1. **Deterministic core first**: book builder + matching logic replayable bit-for-bit from recorded data ([[77 - Deterministic Replay and Test Harness]]). Everything later depends on this harness existing.
2. **Risk and state discipline second**: margin/funding/liquidation models with fixed-point settlement ([[69 - Funding Rates Deep Dive]], [[70 - Cross Margin and Shadow Risk Engine]]) — correctness under stress matters before speed does.
3. **Then the fast path**: pin, isolate, bypass — in that order, each gated on measured need.
4. **Operations throughout**: telemetry, runbooks, failover drills, and monitoring as first-class deliverables ([[12 - Low-Latency Logging and Telemetry]], [[40 - Ops and Frontend/52 - Monitoring, Alerting, and Incident Response|52 - Monitoring, Alerting, and Incident Response]], [[20 - Deep Dives/36 - Reliability, Failure Modes, and Recovery|36 - Reliability, Failure Modes, and Recovery]]); a system that cannot be restarted safely ([[75 - State Management and Snapshotting]]) is not production regardless of its latency.

## The capability map at a glance

| Capability | Software tier | Hardware tier |
| --- | --- | --- |
| Feed parsing / book build | cores + bypass NIC | FPGA feed handler |
| Strategy signal | pinned CPU cores | simple triggers in FPGA |
| Risk / margin | shadow engine cores | — (stays software) |
| Order gateway | bypass / user TCP | FPGA order framing |
| Replication / state | ring buffers in-process | RDMA across hosts |
| Time | PTP software + NIC timestamping | PTP hardware / transparent clocks |
| Telemetry / defense | eBPF, off-CPU analysis | inline SmartNIC counters |

The rows are independent enough to upgrade one at a time — which is exactly how mature systems grow: the map is a menu, the priority ladder is the ordering, and the harness keeps both honest.

Related:

- [[142 - my-os Knowledge Integration]] — upstream DPDK, ef_vi, RDMA/RoCE, FPGA and PTP deep-reading routes.

- [[00 - Start/08 - Build Projects|08 - Build Projects]]
- [[50 - Interview Prep/56 - Rust HFT 16-Week Implementation Path|56 - Rust HFT 16-Week Implementation Path]]
- [[77 - Deterministic Replay and Test Harness]]
- [[50 - Interview Prep/65 - HFT Rust System Design Master Note|65 - HFT Rust System Design Master Note]]
