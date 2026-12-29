---
title: Learn HFT with Rust
tags: [index, hft, rust, perpetuals]
---

# Learn HFT with Rust

## Điểm vào hiện tại: Fintech + HFT theo level

Đọc [[100 - Fintech and HFT Learning Path]] trước. Kiến thức L0–L4 viết bằng tiếng Việt; mỗi bài có keywords và nguồn với phạm vi kiểm chứng. Bài tập, project và interview mới chỉ ra đề, không lời giải.

- [[projects/practice/README|Practice project catalog]]
- [[109 - Rust Foundations to Systems Learning Path]]
- [[110 - Fintech Engineering Hub]]
- [[108 - Industry Coverage Matrix]]
- [[120 - Fintech Business Hub]]
- [[130 - Practice and Projects Hub]]
- [[149 - Interview Track Hub]]
- [[140 - Verified Source Register]]
- [[141 - Coverage Gaps and Knowledge Corrections]]
- [[142 - my-os Knowledge Integration]] — full upstream HFT/econometrics/code reference, tách khỏi curriculum/source verification.

Phần bên dưới là bản đồ HFT/Rust cũ; answer banks/implementation blueprints không phải yêu cầu mở trước khi tự làm đề mới.

This vault is a starter knowledge graph for learning:

- High-frequency trading (HFT)
- Rust for low-latency systems
- Perpetual futures market structure
- Exchange connectivity, risk, and strategy design

Start here:

- [[00 - Start/00 - Roadmap|00 - Roadmap]]
- [[00 - Start/01 - HFT Map|01 - HFT Map]]
- [[10 - Foundations/02 - Rust for HFT|02 - Rust for HFT]]
- [[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]]
- [[10 - Foundations/04 - Market Microstructure|04 - Market Microstructure]]
- [[10 - Foundations/05 - Exchange Architecture|05 - Exchange Architecture]]
- [[10 - Foundations/06 - Strategy Research|06 - Strategy Research]]
- [[10 - Foundations/07 - Risk Management|07 - Risk Management]]
- [[00 - Start/08 - Build Projects|08 - Build Projects]]
- [[10 - Ring Buffers in Rust]]
- [[11 - Seqlocks]]
- [[12 - Low-Latency Logging and Telemetry]]
- [[10 - Foundations/14 - Low-Latency Systems Foundations|14 - Low-Latency Systems Foundations]]
- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
- [[10 - Foundations/16 - Language Roles in an HFT Stack|16 - Language Roles in an HFT Stack]]
- [[10 - Foundations/17 - Crypto Exchange Reality|17 - Crypto Exchange Reality]]
- [[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]]
- [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics|19 - Matching Engines, Queue Priority, and Order Amend Semantics]]
- [[00 - Start/13 - System Design Map|13 - System Design Map]]
- [[20 - Deep Dives/20 - Detailed Guides|20 - Detailed Guides]]
- [[20 - Deep Dives/27 - Exchange Protocols and Connectivity|27 - Exchange Protocols and Connectivity]]
- [[20 - Deep Dives/28 - Market Making Deep Dive|28 - Market Making Deep Dive]]
- [[20 - Deep Dives/29 - Arbitrage and Lead-Lag Deep Dive|29 - Arbitrage and Lead-Lag Deep Dive]]
- [[30 - Data and Research/46 - Order Flow and Event-Driven Trading|46 - Order Flow and Event-Driven Trading]]
- [[20 - Deep Dives/30 - Backend Systems Hub|30 - Backend Systems Hub]]
- [[30 - Data and Research/40 - Data Systems Hub|40 - Data Systems Hub]]
- [[40 - Ops and Frontend/50 - Frontend and Operator Systems Hub|50 - Frontend and Operator Systems Hub]]
- [[20 - Deep Dives/90 - Source Notes|90 - Source Notes]]
- [[20 - Deep Dives/92 - Developing High-Frequency Trading Systems (Full Research)|92 - Developing High-Frequency Trading Systems (Full Research)]]
- [[10 - Foundations/99 - Glossary|99 - Glossary]]

Implementation + interview branch:

- [[50 - Interview Prep/55 - Rust HFT Interview Implementation Plan|55 - Rust HFT Interview Implementation Plan]]
- [[50 - Interview Prep/56 - Rust HFT 16-Week Implementation Path|56 - Rust HFT 16-Week Implementation Path]]
- [[50 - Interview Prep/57 - Matching Engine Component Plan|57 - Matching Engine Component Plan]]
- [[50 - Interview Prep/58 - Order Book and Market Data Component Plan|58 - Order Book and Market Data Component Plan]]
- [[50 - Interview Prep/59 - Distributed Topology and Reliability Component Plan|59 - Distributed Topology and Reliability Component Plan]]
- [[50 - Interview Prep/60 - TigerBeetle Integration Component Plan|60 - TigerBeetle Integration Component Plan]]
- [[50 - Interview Prep/61 - HFT Interview Drills and Portfolio Packaging|61 - HFT Interview Drills and Portfolio Packaging]]
- [[62 - Ultra-Low-Latency Matching Engine Design]]
- [[50 - Interview Prep/63 - Rust Matching Engine Implementation Blueprint|63 - Rust Matching Engine Implementation Blueprint]]
- [[50 - Interview Prep/64 - Matching Engine Benchmark and Profiling Plan|64 - Matching Engine Benchmark and Profiling Plan]]
- [[50 - Interview Prep/65 - HFT Rust System Design Master Note|65 - HFT Rust System Design Master Note]]
- [[50 - Interview Prep/66 - HFT Rust 30-Minute Interview Cheat Sheet|66 - HFT Rust 30-Minute Interview Cheat Sheet]]
- [[50 - Interview Prep/67 - 100 HFT and Rust Interview Questions with Detailed Answers|67 - 100 HFT and Rust Interview Questions with Detailed Answers]]

Suggested learning path:

1. Read [[00 - Start/00 - Roadmap|00 - Roadmap]]
2. Build intuition from [[00 - Start/01 - HFT Map|01 - HFT Map]] and [[10 - Foundations/03 - Perpetuals Trading|03 - Perpetuals Trading]]
3. Study implementation constraints in [[10 - Foundations/02 - Rust for HFT|02 - Rust for HFT]], [[10 - Foundations/05 - Exchange Architecture|05 - Exchange Architecture]], and [[10 - Foundations/14 - Low-Latency Systems Foundations|14 - Low-Latency Systems Foundations]]
4. Add measurement and architecture discipline with [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]] and [[10 - Foundations/16 - Language Roles in an HFT Stack|16 - Language Roles in an HFT Stack]]
5. Use [[20 - Deep Dives/20 - Detailed Guides|20 - Detailed Guides]] for guide-level explanations
6. Use [[00 - Start/08 - Build Projects|08 - Build Projects]] to turn concepts into code
