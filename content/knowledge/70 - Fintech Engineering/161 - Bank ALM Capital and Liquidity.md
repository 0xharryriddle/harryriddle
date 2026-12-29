---
title: 161 - Bank ALM Capital and Liquidity
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# ALM, vốn và thanh khoản ngân hàng

## Tiên quyết và mục tiêu

Đọc [[160 - Core Banking Deposits and Product Engines]], [[115 - Reconciliation Settlement and Treasury]], [[107 - Probability Statistics and Evidence Foundations]]. Nguồn [S45] IRRBB, [S65] LCR, [S66] NSFR, [S21]/[S30] credit/ECL; nguồn [[140 - Verified Source Register]]. Định nghĩa chuẩn được học cùng scope; không đồng nghĩa đã triển khai báo cáo pháp định Việt Nam.

## 1. ALM nhìn cả hai phía balance sheet

Asset–liability management quản lý cách tài sản, liabilities và off-balance-sheet exposures phản ứng với rates, cash-flow timing, funding và behavior. Loan dài hạn fixed-rate được tài trợ bằng deposits rút nhanh tạo maturity/repricing/liquidity mismatch, dù balance sheet vẫn cân.

Maturity là thời điểm cash flow/contract kết thúc; repricing là lúc rate thay đổi. Loan còn nhiều năm nhưng reset lãi sớm khác fixed-rate loan cùng maturity. Non-maturity deposits không có ngày đáo hạn cứng nhưng vẫn có hành vi run-off/rate sensitivity cần ước lượng.

## 2. NII và EVE không cùng metric

Net interest income là interest income trừ interest expense trong horizon kế toán đã chốt. Economic value of equity dùng economic present value của assets trừ liabilities theo assumptions và shocks. Một biến động EVE không tự bằng accounting loss kỳ hiện tại. IRRBB phải nhìn cả earnings và economic value. [S45]

Ví dụ tự tạo, đơn vị tỷ VND/năm, bỏ credit losses và fees: assets cho vay 80 ở 7%; deposits 90 ở 3% cho NII 2,90. Nếu deposits repriced lên 5% mà loan vẫn 7%, NII còn 1,10. Đây là static simplified scenario, không forecast ngân hàng nào.

Số dư/rates không đủ để định giá EVE: cần schedules, behavioral assumptions, discount curves, optionality và off-balance-sheet items. Không gọi “NII giảm” và “EVE giảm” thay nhau.

## 3. Các nguồn IRRBB

| Loại | Cơ chế | Dữ liệu cần |
|---|---|---|
| Gap/repricing risk | Assets và liabilities reset ở thời điểm khác | Reset schedules, maturities, rate indices |
| Basis risk | Các rates/index không di chuyển cùng nhau | Index definitions, spreads, correlation/stress |
| Option risk | Khách/bank có thể thay amount hoặc timing cash flows | Prepayment, withdrawal, caps/floors, contractual/behavioral options |

Các nhóm từ IRRBB [S45]. Deposit beta, decay, prepayment và non-maturity deposit (NMD) effective-maturity assumptions không phải hằng số tự nhiên: cần calibration, backtesting, governance và stress. Không suy behavior từ một kỳ bình thường rồi áp crisis.

## 4. Liquidity ladder

Liquidity report theo currency/entity/account/tenor. Phân biệt available, encumbered, restricted funds và collateral đã cam kết. Một tổng cash lớn ở entity khác/currency khác không chắc giải quyết obligation hôm nay.

Cash-flow ladder cần opening positions, contractual inflows/outflows, behavioral scenarios, contingent draws, collateral/margin calls và settlement calendars. Netting chỉ hợp lệ trong legal/operational scope đã xác định, không đơn giản cộng dấu âm dương toàn group.

Intraday liquidity và longer-horizon funding là hai bài toán khác nhau. Một ratio regulatory tốt vẫn có thể không có funds tại đúng tài khoản đúng phút nếu operational flows sai.

## 5. LCR và NSFR: học semantics trước calculator

LCR = stock of eligible HQLA / total net cash outflows theo stress rules. Mô hình Basel hướng short-term stress 30 calendar days; eligible assets, haircuts, inflow caps, run-off assumptions và scope phải theo framework hiện hành/local implementation. Summary không đủ code báo cáo. [S65]

NSFR = available stable funding / required stable funding, dựa categories và supervisory factors cho funding/assets/off-balance exposures; nhằm hạn chế funding structure quá không ổn định. [S66]

Ví dụ thuần số học: đã tính đúng eligible HQLA=120 và net outflows=100 thì ratio 120%; ASF=150 và RSF=140 thì NSFR khoảng 107,14%. Các đầu vào là giả lập; chúng không chứng minh portfolio tuân thủ vì phép phân loại/eligibility mới là phần khó.

Không “sửa” ratio bằng thay classifications để đẹp. Mỗi reported cell cần lineage về exposures, rules version, adjustments và approval. Phải giải thích changes giữa report dates.

## 6. Capital, provisions và cash khác nhau

Equity/accounting capital, regulatory capital, risk-weighted assets, ECL allowance và liquidity buffer phục vụ mục tiêu khác nhau. Provision ghi nhận expected credit loss không tự tạo tiền mặt; capital ratio không thay cash-flow planning.

Regulatory capital calculation phụ thuộc jurisdiction, exposure class, eligible instruments, deductions và frameworks; không áp một tỷ lệ đơn giản cho mọi fintech. Bài này dạy information model và phân biệt, không cung cấp một calculator Basel đầy đủ.

Risk limits cần owner và basis: legal entity, counterparty, sector, collateral, maturity, concentration. “Diversified” theo số khách hàng không chắc diversified theo common risk factors.

## 7. Funds transfer pricing và business unit PnL

FTP là phân bổ chi phí/lợi ích funding nội bộ cho products/business units theo methodology của tổ chức. Loan margin so với deposit coupon trung bình toàn bank có thể che tenor/liquidity/option costs. Một lending team không nên được ghi toàn gross yield như economic profit.

FTP curve, liquidity premium, optionality charge và attribution là choices cần governance, không market truth duy nhất. Định nghĩa fixed vs variable charges và tránh double-count funding cost ở unit economics.

## 8. Stress, recovery và model controls

Dùng rate parallel/nonparallel shocks, deposit outflows, collateral calls, reduced market liquidity và coupled incidents theo scenario đã công bố. Không gán probability không có evidence. Reverse stress hỏi “điều gì làm critical obligation không thực hiện được?”, rồi xác định controls/early warnings.

Có model validation độc lập, input reconciliation, sensitivity và documentation thay assumptions. ALM model có thể “chạy được” nhưng dữ liệu repricing sai; test compiler/SQL green không chứng minh economic model đúng.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đường cong lợi suất và độ nhạy giá trái phiếu trong ALM.*

```mermaid
flowchart LR
    Bal["Assets & Liabilities"] --> Rep["Repricing Ladder (NII/EVE)"]
    Bal --> Liq["Liquidity Ladder (LCR/NSFR)"]
    Rep --> Stress["Rate & Behavioral Stress"]
    Liq --> Stress
    Stress --> Buffer["Capital & HQLA Buffers"]
```

![Hình tổng hợp đường cong lợi suất và độ nhạy giá trái phiếu trong ALM.](../assets/figures/05_bond_duration_convexity.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Năng lực theo level

L0 đọc balance sheet và phân biệt solvency/liquidity. L1 lập cash-flow/repricing ladder giả lập. L2 nối loan/deposit/treasury feeds và kiểm lineage. L3 xây stress/sensitivity và validate behavior assumptions. L4 chọn risk appetite, funding structure và owner giữa treasury/risk/finance/engineering.

Các failure đáng kiểm: deposits treated fixed-maturity sai; rút funds bị restriction nhưng vẫn counted available; assets/liabilities khác entities được net không có căn cứ; ECL coi là cash reserve; ratio tính đúng nhưng denominator bỏ off-balance commitments.

Keywords: “ALM repricing gap maturity transformation”, “IRRBB NII EVE basis option risk”, “LCR HQLA net cash outflows eligibility”, “NSFR ASF RSF”, “funds transfer pricing liquidity premium”, “deposit beta prepayment behavioural model”, “regulatory capital accounting equity ECL distinction”.

Bài và interview tại [[108 - Industry Coverage Matrix]]. Liên hệ [[117 - Lending Credit and Model Risk]], [[122 - Unit Economics Pricing and Financial Risk]].
