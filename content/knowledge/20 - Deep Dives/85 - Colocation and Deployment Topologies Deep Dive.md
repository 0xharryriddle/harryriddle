---
title: Colocation and Deployment Topologies Deep Dive
tags: [deployment, colocation, infrastructure, topology, deep-dive]
---

# Colocation and Deployment Topologies Deep Dive

Physics sets the floor on latency, and the floor is set by *distance*. Light in fiber travels ≈200 km per millisecond (refractive index ~1.5 → ~5 µs per km); light in air (microwave/FSO) ≈300 km/ms (~3.3 µs per km). A cross-country round trip costs tens of milliseconds that no software can recover. Every deployment decision in this note is really an answer to one question: where does each component sit relative to the matching engine it talks to?

## The physics table

| Path | Medium | One-way latency | Notes |
| --- | --- | --- | --- |
| Same rack | DAC cable | < 0.5 µs | Same-switch hop |
| Same datacenter | Fiber | 0.5–2 µs | Colocation territory |
| Same campus (e.g., NY4 ↔ NY5) | Fiber | ~5–50 µs | Adjacent buildings in Secaucus (~200 m) |
| Same metro (e.g., NY4 ↔ Mahwah / Carteret) | Fiber | ~0.15–0.3 ms | Cross-metro NJ datacenter fiber (~30–50 km) |
| New Jersey ↔ Chicago | Fiber | ~7 ms | Long-haul route length > straight line |
| New Jersey ↔ Chicago | Microwave + FSO | ~4 ms | The famous latency race; radio spectrum is a moat |
| Transatlantic (NY ↔ London) | Fiber | ~28–35 ms | Hibernia/Grace Hopper routes compete on route shape |
| Tokyo ↔ Chicago | Any | ~60–90 ms | Intercontinental strategies are never latency-edge |

Two details that matter more than they look: fiber routes follow conduits and borders, so *route shape* — not great-circle distance — sets the number, and the microwave gap over fiber (NJ↔Chicago: ~3 ms saved each way) is worth careers at the frontier while being irrelevant everywhere else.

## The colocation ladder

**Same colocation hall / datacenter as the venue's engine** (full colocation): cabinets inside the exchange datacenter, cross-connects to the venue's matching engine and feed handlers. Intra-datacenter RTTs are single microseconds or less; this is where sub-microsecond tick-to-trade is physically possible. The canonical locations: Equinix NY4/NY5 (Secaucus, NJ — US equities/FX), the CME's Aurora campus (futures), Equinix LD4/LD7 (London), FR2 (Frankfurt), TY3 (Tokyo), SG1 (Singapore) — and, on the crypto side, cloud regions: AWS ap-northeast-1 (Tokyo) for the Binance/OKX cluster, us-east-1/us-west-2 for Coinbase-adjacent infrastructure. Costs run in cabinets (~$3–10k/month each), cross-connects (~$300–1k/month each), power, and market-data fees — recurring rent, not capex.

**Same metro / same cloud region**: milliseconds of RTT. Cloud deployments adjacent to the venue's region get you "fast enough for everything except latency-edge strategies" — and for crypto venues, whose matching engines run in cloud regions anyway, regional adjacency is usually the whole game ([[10 - Foundations/17 - Crypto Exchange Reality|17 - Crypto Exchange Reality]]).

**Remote**: the domain of slower strategies; the design problem becomes managing the queue of decisions that arrive faster than physics lets you act.

Between datacenters, latency competition becomes *route* competition: the canonical case is Chicago–New Jersey (futures vs equities), where microwave and free-space-optics links cut one-way latency to ~4 ms versus ~7 ms by long fiber — the reason the fastest firms own radio spectrum, and a reminder that at the frontier, infrastructure *is* the strategy.

## Topology patterns

A production footprint is a deliberate graph, not a single server:

- **Edge collectors per venue**: process(es) as close to each venue as possible, owning feed decoding and venue-local timestamping ([[20 - Deep Dives/31 - Market Data Ingestion Deep Dive|31 - Market Data Ingestion Deep Dive]]); they publish normalized events toward the core.
- **Core engine site**: where the matching/risk engine lives ([[20 - Deep Dives/26 - Building a Low-Latency Trading Engine|26 - Building a Low-Latency Trading Engine]]) — colocated where the dominant strategies demand it, with A/B redundant feeds and failover sites ([[50 - Interview Prep/59 - Distributed Topology and Reliability Component Plan|59 - Distributed Topology and Reliability Component Plan]], [[20 - Deep Dives/36 - Reliability, Failure Modes, and Recovery|36 - Reliability, Failure Modes, and Recovery]]).
- **Deliberate asymmetry**: order paths carry small, urgent messages; data paths carry large, continuous streams; research/simulation taps everything and must never sit in the critical path. Separate them physically — different NICs, different cores, ideally different switches.

## Cloud versus bare metal

Bare metal wins the deterministic-latency fight on every axis that matters (no noisy neighbors, direct NIC access for bypass, NUMA control, hugepages without virtualization surprises). Cloud wins elasticity, geographic reach, and the operational simplicity of standing up collectors near a dozen venues at once. The pragmatic hybrid most crypto-systems converge on: cloud edge collectors per venue, bare-metal (or colocated) core, with the internet/cloud boundary treated as untrusted for both latency and security ([[50 - Interview Prep/59 - Distributed Topology and Reliability Component Plan|59 - Distributed Topology and Reliability Component Plan]]). For institutional-facing venues the calculus inverts toward colocation and owned infrastructure — the deployment topology is a statement about which customers you are serving.

## Cost discipline

Colocation makes latency a rent: cabinets, cross-connects, power, and market-data fees recur monthly, and the temptation is to buy the top of the ladder by default. The right frame is marginal: measure what the last microsecond is worth to the strategy ([[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]), and buy infrastructure that matches — not exceeds — that value. The best-documented failure mode in this domain is not "too slow"; it is "fast enough, then unprofitable after rent".

Related:

- [[68 - Kernel Bypass and CPU Isolation]]
- [[79 - Hardware Timestamping and PTP Deep Dive]]
- [[20 - Deep Dives/35 - Service Boundaries and Process Topology|35 - Service Boundaries and Process Topology]]
- [[10 - Foundations/17 - Crypto Exchange Reality|17 - Crypto Exchange Reality]]
