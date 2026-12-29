---
title: 170 - Digital Assets Custody and Tokenization
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Tài sản số, custody và tokenization

## Tiên quyết và cách dùng nguồn

Đọc [[113 - Ledger Design and Invariants]], [[116 - Security Fraud and Financial Data]], [[118 - Capital Markets and HFT Mechanics]]. [S91] Ethereum PoS; [S63] ERC20; [S95] NIST key management; [S111] thí điểm Việt Nam. Nguồn mô tả protocol/chuẩn/actor cụ thể, không chứng nhận token bất kỳ an toàn/hợp pháp. Register [[140 - Verified Source Register]]. Không cần tiền thật, seed phrase, signing key hay tài khoản riêng để học.

## 1. Các lớp quyền khác nhau

Native coin là unit của chain; token là state/interface trong contract; tokenized claim là quyền kinh tế/pháp lý cần issuer, agreement và registry/custodian tương ứng. ERC20 định nghĩa balances/transfers/allowance; không định nghĩa quyền chuộc tài sản, bankruptcy priority hay quality of reserves. [S63]

Stablecoin peg là mục tiêu, không physical law. Redemption eligibility, reserve liquidity/custody, insolvency, blacklist/admin permissions và market liquidity là rủi ro tách biệt. Proof-of-reserves snapshot không chứng minh toàn liabilities, encumbrances hay quyền đòi của holder.

RWA tokenization cần xác định asset/claim, legal owner, beneficial rights, transfer restrictions, servicing/corporate actions và reconciliation offchain/onchain. Metadata hash không tự chuyển title tài sản ngoài chain.

## 2. Inclusion, canonicality và finality

RPC báo transaction đã included không đồng nghĩa finalized. Ethereum fork choice và checkpoint finality là các cơ chế khác nhau; unfinalized heads có thể reorg, và finality có thể ngừng tiến triển. [S91] Không lấy một số confirmations cố định làm universal guarantee giữa chains.

Indexer giữ chain ID, block height/hash, parent hash, transaction identity và log index; state derived phải có rollback/replay policy cho reorg. Deposit recognition cần finality policy riêng so với UI thấy incoming transaction.

Consensus finality không chứng minh smart-contract semantics đúng hoặc legal settlement finality. Một finalized transaction gửi nhầm địa chỉ vẫn sai business intent.

## 3. Transaction lifecycle

Intent → policy/authorization → construct/sign → broadcast → pending → included → policy-final/failed/replaced là model tổng hợp. Broadcast timeout tạo unknown outcome; không lập transfer mới chỉ vì chưa thấy response. Nonce/replacement semantics khác theo chain/account model.

Fee estimation, gas/execution failure và amount transfer tách nhau: transaction failed có thể vẫn tốn fee. Token transfer success phải đọc execution result và contract behavior, không chỉ HTTP200. ERC20 caller phải xử lý false; decimals optional trong chuẩn, nên missing metadata không được đoán scale. [S63]

## 4. Custody là authority system

Hot/warm/cold phân mô hình connectivity/operation chứ không tự chứng minh security. Key generation, storage, use, rotation, backup/recovery, compromise và destruction là lifecycle. NIST yêu cầu access control, inventory, audit cả successful/failed key access; inventory nên giữ references, không dump secret vào logs. [S95]

Multisig, threshold/MPC và split knowledge khác protocol/assumption. Có nhiều approvers nhưng cùng compromised UI hoặc same backup account vẫn shared failure. HSM bảo vệ key boundary không tự biết đúng beneficiary/amount hoặc consent.

Một signing policy cần network/asset/recipient/amount/fee bounds, expiry, idempotency, approver separation và audit preimage. Simulation là evidence hữu ích, không bảo đảm state không đổi trước inclusion. Model/LLM không được tự cấp quyền ký.

## 5. Customer ledger và chain reconciliation

Customer entitlement ≠ tổng wallet balance. Wallet có thể gom omnibus assets, fees, pending outgoing, locked collateral và assets thuộc entity khác. Reconcile theo chain/contract/native units, customer liabilities, pending and confirmed movements; không net hai tokens trùng symbol.

Deposit address attribution cần activation/version và chain context. Address hợp lệ trên một chain không chứng minh intended network. Sweep/internal transfer không phải external customer inflow mới.

Recovery drill cần chứng minh access còn dùng được theo policy nhưng không expose real keys trong giáo trình. Token admin, upgrade, pause và allowance revocation là các control surfaces độc lập.

## 6. Bridge và tokenized settlement

Bridge lock/mint hoặc burn/release dựa một verification/custody mechanism; không mặc định cùng security với source chain. Finality assumptions, message replay protection, validators/admin keys và recovery policy tạo attack surface. Không có bridge implementation trong bài học này; phải pin specific protocol trước nhận xét security của sản phẩm.

DvP onchain chỉ atomic trong execution scope đã thiết kế; offchain cash/title leg không tự được atomically settled. Technical token transfer và legal finality phải được nối bởi enforceable agreement, không bằng slogan “blockchain trustless”.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo cơ chế trạng thái on-chain trong lưu ký tài sản số.*

```mermaid
flowchart LR
    Intent["Approved Tx Intent"] --> Policy["MPC / HSM Sign Policy"]
    Policy --> Chain["Broadcast & Canonical Chain"]
    Chain --> Fin["Finality / Reorg Monitor"]
    Fin --> Rec["Legal Title & Custody Recon"]
```

![Hình tham khảo cơ chế trạng thái on-chain trong lưu ký tài sản số.](../assets/figures/07_amm_constant_product_slippage.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`orderbook-amm`)](../docs/visual-lab/index.html#sim=orderbook-amm)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Business/level checks

L0 phân coin/token/claim. L1 trace failed/included/final transaction. L2 indexer/reconciliation và custody policy. L3 reorg/replacement/compromise drills, shared failure. L4 legal/technical ownership, reserve/liquidity economics và exit plan.

Keywords: “Ethereum fork choice checkpoint finality reorg”, “ERC20 optional decimals false transfer allowance”, “custody key lifecycle HSM MPC multisig”, “tokenization legal claim redemption insolvency”, “omnibus wallet liabilities reconciliation”, “bridge trust assumptions replay protection”.

Học tiếp [[171 - DeFi AMMs Lending Oracles and MEV]]; đề tại [[108 - Industry Coverage Matrix]].
