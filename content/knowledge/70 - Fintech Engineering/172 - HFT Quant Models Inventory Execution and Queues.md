---
title: 172 - HFT Quant Models Inventory Execution and Queues
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# HFT quant: inventory, execution và queue models

## Tiên quyết, level và nguồn

Đọc [[118 - Capital Markets and HFT Mechanics]], [[119 - HFT Research and Performance Evidence]], [[107 - Probability Statistics and Evidence Foundations]]. [S96] Avellaneda–Stoikov, [S97] Almgren–Chriss, [S98] queue-reactive model. Đây là models với assumptions, không alpha đã kiểm chứng trong repo. Nguồn/versions [[140 - Verified Source Register]].

## 1. Ba câu hỏi không đồng nhất

Market making chọn quotes để trade-off spread/inventory/execution risk. Optimal execution chia một parent order để trade-off impact và waiting risk. Queue model mô phỏng event arrivals/book evolution và fill conditions. Một model tốt cho câu hỏi này không tự trả lời câu kia.

Inventory filled khác outstanding exposure của pending orders. Research state có thể chỉ q, nhưng execution system phải reserve worst-case fills across venues và handle unknown/cancel races.

## 2. Avellaneda–Stoikov

Bản đọc dùng Brownian mid-price, constant volatility, exponential utility và Poisson arrivals phụ thuộc distance quote; cho sửa limit orders không cost. Đó là simplifications quan trọng: queue rank, fees, latency và adverse selection không được mô tả đầy đủ. [S96]

Approximation (3.17)–(3.18): reservation r=s−qγσ²τ; total spread≈γσ²τ+(2/γ)ln(1+γ/k), τ=T−t. q là inventory units theo model; γ risk aversion, σ volatility của arithmetic price, k intensity-decay parameter; units phải coherent. Không nhầm σ này với percentage volatility BSM.

Ví dụ synthetic s = 100; q = 3; γ = 0,1; σ = 2; τ = 0,5; k = 1,5: reservation = 99,4; total spread ≈ 1,490770. Đây là output model, không tick-rounded executable quote hay khuyến nghị trading. Tick size, inventory/risk bounds và admissible prices là operational layer riêng.

q positive làm reservation giảm trong convention này vì muốn giảm long inventory. Nhưng model không bảo đảm fill khi quote tới market và không chứng minh strategy profitable sau fees/hedge costs.

## 3. Almgren–Chriss

Parent quantity phải executed trong horizon; path x_k là inventory còn lại. Objective E[cost]+λVar(cost) cân expected shortfall với uncertainty; permanent impact thay price trajectory, temporary impact ảnh hưởng execution price trong interval. [S97]

Cost units là currency, variance là currency², nên λ có inverse-currency units trong objective này. Đổi shares/currency scale mà giữ coefficients nguyên làm strategy đổi vì units sai.

Static path trong basic model dựa independent increments và symmetric penalty. Signal, stochastic liquidity, nonlinear impact hoặc execution constraints có thể cần extension. Không dùng fitted impact trên chính trades đã chọn để suy causal impact không bias.

Implementation shortfall benchmark cần arrival/decision price, executed costs, fees và unexecuted opportunity component theo definition. VWAP closeness không đồng nghĩa thấp implementation shortfall hoặc tốt cho risk objective.

## 4. Queue-reactive models

Book state quyết định intensities của limit/market/cancel events; holding times và jumps tạo Markov model trên intervals reference price ổn định. State dependence khác independent constant-rate Poisson toy. [S98]

Calibration denominator phải là time exposed in state, không chỉ số rows snapshots. Timestamp resolution/coalescing có thể làm event ordering ambiguous. Missing order IDs khiến cancellation rank và queue position không observable đầy đủ.

FIFO queue fill không thể suy chỉ từ best-price size giảm: giảm có thể cancel hoặc trade, ahead/behind khác nhau. Hidden liquidity, replenishment, matching rules và feed loss là uncertainty sources. Kết quả simulated execution probability cần disclose assumptions, không precision giả.

## 5. Research design

Define hypothesis, data provenance/license, event schema, train/calibration/holdout periods, costs, risk bounds và baseline trước experiment. Separate model calibration, strategy selection và final evaluation. Preserve failed configs; selection trên nhiều variants gây bias ngay cả khi mỗi backtest deterministic.

Stress regimes: trend/volatility change, thin book, burst arrivals, stale feed, reject, delayed cancel, partial fill và risk-stop. Đạt khi implementation matches declared model và limitations, không khi PnL dương.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp mất cân bằng sổ lệnh L2 và định giá vi mô ngắn hạn.*

```mermaid
flowchart LR
    LOB["L2/L3 Queue State"] --> Q["Fill Probability & Queue Pos"]
    Q --> Inv["Inventory Penalty (Risk)"]
    Inv --> Quote["Bid/Ask Quote Skew"]
    Quote --> Net["Net PnL After Adverse Selection"]
```

![Hình tổng hợp mất cân bằng sổ lệnh L2 và định giá vi mô ngắn hạn.](../assets/figures/04_orderbook_imbalance_microprice.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`orderbook-amm`)](../docs/visual-lab/index.html#sim=orderbook-amm)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Integration/business

Signal→quote/child-order intent→pre-trade risk→gateway→fills/reconciliation. Quant output không bypass mandatory risk. Faster decision có thể vẫn worse net economics do adverse selection, fees, inventory funding hoặc lower reliability.

L0: phân model goals. L1: trace inventory/cash under synthetic fills. L2: calibrate/replay giữ holdout. L3: challenge identification, queue ambiguity và numerical/model assumptions. L4: chọn deployment scope/budget và independent challenge, không gọi model paper production proof.

Keywords: “Avellaneda Stoikov reservation price approximation”, “Almgren Chriss implementation shortfall permanent temporary impact”, “queue reactive model state dependent intensity”, “FIFO queue position cancellation uncertainty”, “calibration identification backtest selection bias”.

Đề tại [[108 - Industry Coverage Matrix]], học tiếp [[173 - HFT Hardware FPGA and Memory Correctness]].
