---
title: 171 - DeFi AMMs Lending Oracles and MEV
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# DeFi: liquidity, lending và transaction-order risk

## Tiên quyết và nguồn

Đọc [[170 - Digital Assets Custody and Tokenization]], [[164 - Fixed Income Curves Duration and Credit]], [[118 - Capital Markets and HFT Mechanics]]. [S92] Uniswap v2 whitepaper; [S105] Uniswap v3 whitepaper; [S93] Aave user docs. Cơ chế là product/version-scoped; không gán fee tier/close factor trong một tài liệu cho tất cả deployments. Xem [[140 - Verified Source Register]].

## 1. Constant-product AMM

Mô hình lý thuyết không phí có reserves x,y>0, invariant xy=k. Trader đưa Δx, lấy Δy=y−k/(x+Δx); marginal price khác average execution price vì dịch chuyển dọc curve. Đây là model lý tưởng; Uniswap v2 kiểm invariant có fee adjustment. [S92]

Ví dụ synthetic x=y=1.000, không fee; input 100 x đưa reserve x lên 1.100, y còn 909,090909, output 90,909091 y. Không phải real quote. Slippage còn gồm state thay đổi trước inclusion; price impact từ chính trade và slippage tolerance là hai khái niệm khác.

LP nhận exposure trên inventory động. Fees không đảm bảo bù divergence/impermanent loss, gas và adverse selection. Arbitrage làm pool price theo external market nhưng LP có thể trả economic cost cho sự điều chỉnh đó.

## 2. Concentrated liquidity

Uniswap v3 cho LP đặt liquidity trong price range; khi ngoài range, position không cung cấp active liquidity như khi ở trong range và holdings trở nên one-sided theo orientation. Tick spacing, fee tier và liquidity crossing tạo state machine khác v2. [S105]

Capital efficiency cao hơn trong selected range không đồng nghĩa risk thấp hơn. Narrow range cần quản trị rebalance/fees/gas, chịu inventory changes và adverse selection. Đừng dùng v2 LP formula tính mọi v3 position.

Core protocol, pool parameters, routing contract và front-end là các layers; whitepaper đọc được không chứng minh current router an toàn hoặc deployment không upgrade.

## 3. Collateralized lending

Supply/borrow tạo balances accrued theo reserve/model parameters. Collateral valuation, asset eligibility, LTV, liquidation threshold, caps/isolation và oracle là separate controls; max borrow không phải liquidation threshold.

Aave mô tả HF=(collateral value×weighted liquidation threshold)/borrow value. Ví dụ giả lập collateral 150, threshold 80%, debt 100 cho HF = 1,2. Debt=0 cần special semantics, không division-by-zero. HF dưới 1 tạo eligibility; execution/liquidity/incentives quyết định actual liquidation. [S93]

Không có HF universally safe: correlated drawdown, borrow asset appreciation, debt accrual, oracle delay và illiquidity thay risk. Liquidator repayment đổi lấy collateral/bonus; oracle value không bảo đảm selling collateral thu đủ cash.

## 4. Oracles

Spot pool price trong thin market có thể bị thao túng; TWAP tăng cost của manipulation trong assumptions nhưng tạo lag. Uniswap v2 accumulated-price oracle yêu cầu consumer chọn observation window và compute đúng. [S92]

Feed provenance, staleness, deviation, market-hours, decimals và fallback phải explicit. Median nhiều inputs không đảm bảo independence nếu chúng cùng upstream. A stale safe-looking price có thể nguy hiểm hơn missing price.

## 5. MEV và execution context

Transaction ordering có thể làm user execution khác expected state; arbitrage/liquidation/sandwich là các families với intent và harm khác nhau. Đây là risk taxonomy, không hướng dẫn tấn công. Public simulation không khóa state, private relay không bảo đảm absolute confidentiality/fairness.

Min-output/deadline và bounded approvals giới hạn một số losses nhưng không sửa oracle/contract bug. Multi-step workflow atomic trong một transaction có thể revert cùng nhau; workflow qua chains/transactions không có atomicity đó.

Flash swap trong v2 phải hoàn trả/thanh toán theo terms trong cùng transaction, nếu không đủ funds thì revert. [S92] Flash liquidity không tự là exploit; vulnerable protocol thường sai valuation/authorization assumptions khi composition xảy ra.

## 6. Governance và economic risk

Inspect admin/upgrade/pause/oracle/cap authorities riêng; timelock không vô hiệu harmful action, chỉ đổi thời gian phản ứng. Protocol revenue, LP fees, token incentives và investor return khác nhau. APY incentive có thể pha dilution và variable reward prices; không annualize một interval ngắn thành promised yield.

Bad debt, depeg, liquidity cascade, bridge failure và governance capture không được coi independent chỉ vì module khác tên. Stress test joint shocks, exit congestion và unavailable oracle/recovery authority.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đường cong bất biến AMM x·y=k và độ trượt giá theo kích thước lệnh.*

```mermaid
flowchart LR
    User["Swap / Borrow Tx"] --> Mem["Public Mempool (MEV Risk)"]
    Mem --> Pool["AMM Pool / Lending Vault"]
    Or["Price Oracle Feed"] --> Pool
    Pool --> Liq["Collateral Check & Liquidation"]
```

![Hình tổng hợp đường cong bất biến AMM x·y=k và độ trượt giá theo kích thước lệnh.](../assets/figures/07_amm_constant_product_slippage.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`orderbook-amm`)](../docs/visual-lab/index.html#sim=orderbook-amm)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Level checks và keywords

L0 phân pool price, impact, fee. L1 tính một synthetic pool/risk snapshot. L2 build offline index/reconciliation với pinned params. L3 replay oracle/stale/liquidation/concentrated-liquidity states. L4 đánh giá permission/admin/economics và residual-risk boundaries.

Keywords: “constant product AMM price impact slippage”, “Uniswap v3 concentrated liquidity ticks range”, “Aave health factor liquidation threshold LTV”, “TWAP oracle staleness manipulation assumptions”, “MEV transaction ordering user protection”, “DeFi bad debt governance admin risk”.

Đề tại [[108 - Industry Coverage Matrix]], không gửi live transaction; liên hệ [[119 - HFT Research and Performance Evidence]].
