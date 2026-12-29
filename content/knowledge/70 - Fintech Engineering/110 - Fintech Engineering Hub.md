---
title: 110 - Fintech Engineering Hub
tags: [fintech/hub, learning/navigation]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Fintech engineering — bản đồ bài học

Đọc theo thứ tự dưới đây; các notes có mức mở đầu và phần nâng cao. Không cần học hardware HFT trước khi hiểu ledger/payments. Curriculum đầy đủ tại [[100 - Fintech and HFT Learning Path]]; toán nền tại [[107 - Probability Statistics and Evidence Foundations]].

| Note | Phạm vi | Level |
|---|---|---|
| [[111 - Money Accounting and Financial Mathematics]] | Account perspective, money types, rounding, interest/returns/FX | L0–L2 |
| [[112 - Payment Lifecycles and Rails]] | Card/payment states, rails, ISO 20022, payouts | L0–L2 |
| [[113 - Ledger Design and Invariants]] | Journal, reservations, immutable history, authority | L1–L3 |
| [[114 - Reliable Financial APIs and Events]] | Idempotency, webhook, transactions, crash windows | L1–L3 |
| [[115 - Reconciliation Settlement and Treasury]] | Matching/breaks, finality, liquidity and operations | L1–L4 |
| [[116 - Security Fraud and Financial Data]] | Authentication/consent, AML, privacy, fraud/AI controls | L1–L4 |
| [[117 - Lending Credit and Model Risk]] | Origination/servicing, expected loss, data/model governance | L0–L4 |
| [[118 - Capital Markets and HFT Mechanics]] | Instruments, microstructure, FIX, matching, feed/risk | L0–L3 |
| [[119 - HFT Research and Performance Evidence]] | Leakage/selection, fills, clocks, load/latency evidence | L1–L4 |

## Phòng thí nghiệm Trực quan và Hình SVG

Bộ trực quan hóa Fintech/HFT: Order Book & AMM x·y=k, Double-Entry Ledger & BSM Options, Bayes Base-Rate Fraud và Compounding.

![04_orderbook_imbalance_microprice.svg](../assets/figures/04_orderbook_imbalance_microprice.svg)

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`orderbook-amm`)](../docs/visual-lab/index.html#sim=orderbook-amm) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Bao phủ các nhánh nghiệp vụ và chuyên sâu

[[108 - Industry Coverage Matrix]] nối từng outcome với nguồn và assessment; không chỉ là danh sách tên miền.

| Nhánh | Bài đã viết |
|---|---|
| Banking/ALM | [[160 - Core Banking Deposits and Product Engines]], [[161 - Bank ALM Capital and Liquidity]] |
| Rails/SME | [[162 - Payment Rails FX and Cross Border Remittances]], [[163 - SME Cash Management and Trade Finance]] |
| Markets/wealth | [[164 - Fixed Income Curves Duration and Credit]], [[165 - Derivatives Options Greeks and Exotic Payoffs]], [[166 - Wealth Portfolios Funds and Corporate Actions]] |
| Insurance/actuarial | [[167 - Insurance Policy Underwriting and Claims]], [[168 - Actuarial Reserving Reinsurance and Solvency]] |
| Reporting/tax | [[169 - Financial Reporting Audit Tax and E Invoicing]] |
| Digital assets | [[170 - Digital Assets Custody and Tokenization]], [[171 - DeFi AMMs Lending Oracles and MEV]] |
| HFT quant/hardware | [[172 - HFT Quant Models Inventory Execution and Queues]], [[173 - HFT Hardware FPGA and Memory Correctness]] |
| Platform/AI | [[174 - Operational Resilience Platforms and Third Party Risk]], [[175 - AI Data Engineering and Model Governance]] |
| Numerical/consumer | [[176 - Numerical Finance and Stochastic Methods]], [[177 - Consumer Finance PFM BNPL and Financial Health]] |

Nguồn theo từng claim: [[140 - Verified Source Register]]. Kiến thức kinh doanh: [[120 - Fintech Business Hub]]. Thực hành chỉ đề: [[130 - Practice and Projects Hub]]. HFT sâu hơn: [[20 - Deep Dives/20 - Detailed Guides|20 - Detailed Guides]], [[60 - Exchange Research Hub]].
