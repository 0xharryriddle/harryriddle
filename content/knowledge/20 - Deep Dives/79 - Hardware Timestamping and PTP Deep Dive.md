---
title: Hardware Timestamping and PTP Deep Dive
tags: [time, ptp, timestamping, latency, deep-dive]
---

# Hardware Timestamping and PTP Deep Dive

Latency measurement is only as good as the clock behind it, and cross-venue trading adds a harder requirement: *comparable* clocks. A tick-to-trade budget measured with a clock that drifts tens of microseconds against the exchange's clock is not a measurement; it is a story. This note covers how accurate time is distributed and stamped, and where each level of accuracy is actually required.

## The accuracy hierarchy

- **NTP** (network time protocol): milliseconds of accuracy over the internet, tens of microseconds on clean LANs with local servers. Adequate for logs and dashboards; inadequate for latency attribution.
- **PTP** (Precision Time Protocol, IEEE 1588): sub-microsecond on a properly configured LAN, nanoseconds-class with hardware assistance. This is the exchange-datacenter standard.
- **PTP with hardware timestamping**: the NIC (or switch) stamps packets at the physical layer, removing the dominant error source — the unpredictable delay between kernel timestamping and wire. Hardware stamping gets you from "microseconds of uncertainty" to "tens of nanoseconds".
- **White Rabbit and specialized distributions**: sub-nanosecond over fiber, used in physics and metrology; relevant to trading mostly as the horizon of what's achievable.

## How PTP works, in outline

A PTP network elects a **grandmaster clock** (often fed by GPS); switches run as **transparent clocks** (correcting residence time on the hop) or **boundary clocks** (terminating and re-serving sync per segment); clients run a **best-master-clock** selection and continuously estimate offset and path delay from an exchange that looks like:

```
master → Sync(t1) [+ Follow_Up(t1) for two-step clocks]   → slave stamps t2
slave  → Delay_Req (stamped t3)                           → master stamps t4
master → Delay_Resp(t4)

offset_est = ((t2 − t1) + (t3 − t4)) / 2
path_delay = ((t2 − t1) − (t3 − t4)) / 2
```

The offset estimate disciplines the client clock (a servo steering either software time or the NIC's PHC), continuously. The engineering subtleties that matter operationally: the formula assumes *symmetric* up/down path delay, so asymmetric fiber routes bias the offset; a network element without PTP support silently injects its queuing delay into the estimate; and the *quality* of the local oscillator determines how well the client bridges gaps between sync messages. Exchanges typically run PTP profiles with defined domains so participants can lock to the venue's time.

For timestamping in software: Linux exposes hardware timestamps through the `SO_TIMESTAMPING` socket API (for NIC-stamped packet times) and `clock_gettime` with a PHC-synchronized clock; the `ptp4l`/`phc2sys` daemons (linuxptp) keep system time disciplined to the PTP hardware clock. The measurement stack in [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]] should treat these as its foundation.

## Why trading cares — three distinct uses

1. **Internal attribution**: decomposing tick-to-trade per hop (gateway receive → book update → decision → order emit) requires one clock across processes and NICs with error well below the budget being measured. A 10µs budget is meaningless under 5µs clock uncertainty.
2. **Cross-venue synchronization**: arbitrages whose edge lives in the gap between venues' clocks (or between a venue's clock and yours) need UTC-comparable time to even be *measured* honestly. Regulatory regimes make this explicit — MiFID II's RTS 25 requires HFT firms' business-clock divergence from UTC held within 100µs at 1µs granularity (RTS 25 Table 2), which effectively mandates PTP-grade infrastructure.
3. **Event ordering and forensics**: post-incident, "what arrived before what" across feeds and venues is answered by timestamps. Wrong clocks produce confidently wrong narratives ([[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]] covers the semantics side).

## Design guidance

- Timestamp at the lowest layer available (NIC hardware) for anything on a measured path; keep kernel/user timestamps as fallbacks with their uncertainty stated.
- Monitor clock health (offset, path delay, master changes) as a first-class signal — a PTP holdover or master flapping event correlates suspiciously well with "mysterious" latency spikes and should be visible in the same dashboards as packet loss ([[40 - Ops and Frontend/52 - Monitoring, Alerting, and Incident Response|52 - Monitoring, Alerting, and Incident Response]]).
- When replaying ([[77 - Deterministic Replay and Test Harness]]), recorded hardware timestamps are data: preserve them, and never re-derive them from the test machine's clock.

Related:

- [[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]]
- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
- [[12 - Low-Latency Logging and Telemetry]]
- [[85 - Colocation and Deployment Topologies Deep Dive]]
