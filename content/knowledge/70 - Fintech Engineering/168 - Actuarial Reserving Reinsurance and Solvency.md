---
title: 168 - Actuarial Reserving Reinsurance and Solvency
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Actuarial cho engineer: uncertainty, reserving và reinsurance

## Tiên quyết và giới hạn nguồn

Đọc [[167 - Insurance Policy Underwriting and Claims]], [[107 - Probability Statistics and Evidence Foundations]], [[161 - Bank ALM Capital and Liquidity]]. Nguồn [S85] Friedland/CAS, đặc biệt Chapters2/3/7/9; [S84] IAIS ICP13/16; [S88] IFRS17 bản Issued2021 ¶32/38/47/53/60–70. Không dùng bản IFRS lịch sử làm khẳng định toàn bộ chuẩn 2026; xem register [[140 - Verified Source Register]].

## 1. Aggregate loss và exposure

Với N claims và severities X_i, aggregate L=Σ từ i=1..N X_i. Khi X_i IID, independent N và moment tồn tại: E[L]=E[N]E[X]; Var(L)=E[N]Var(X)+Var(N)(E[X])². Đây là luật tổng expectation/variance dưới assumptions, không universal insurance model.

Nếu N Poisson(λ), Var(N)=λ; overdispersion, catastrophe clustering hoặc dependence làm Poisson inadequate. Severity heavy tail có thể khiến moment estimation rất không ổn định; không làm Gaussian assumption chỉ vì sample mean có vẻ mượt.

Exposure khác policy count: hợp đồng tồn tại nửa năm không luôn tương đương một full-year risk. Segmentation quá nhỏ làm estimate noisy; pooling quá rộng che risk heterogeneity. Credibility/shrinkage kết hợp experience với prior/group evidence nhưng cần chốt model và validate, không “trung bình có trọng số” tùy ý.

## 2. Survival, life và health

Survival function S(t)=Pr(T>t); death/failure distribution F(t)=1−S(t). Nếu differentiable và S(t)>0, hazard h(t)=f(t)/S(t). Hazard là instantaneous conditional rate, đơn vị nghịch đảo thời gian, không probability không đơn vị. [S113] NIST dùng ký hiệu R cho survival trong reliability; ở đây đổi thành S nhưng giữ cùng định nghĩa.

Life insurance dự báo benefit timing khi death; annuity dự báo payments khi còn sống. Mortality improvement, lapse, expenses và discount rates ảnh hưởng liabilities; health còn morbidity, utilization và inflation. Các definitions trên là mathematical synthesis, không bảng mortality Việt Nam.

Censoring: policy chưa xảy ra event ở cuối observation không có nghĩa sẽ không bao giờ xảy ra. Dữ liệu có observation window, entry/exit dates, event type và censor reason; tránh dùng future survival label khi train underwriting model. [S114] Nguồn NIST giải thích cơ chế censoring trong reliability, không cung cấp mortality table hoặc kết luận causal cho bảo hiểm.

### Expected present value cho life-contingent cash flows

SOA định nghĩa actuarial present value là expectation của present value các khoản chi trả phụ thuộc biến cố. [S115] Để dùng được định nghĩa này, phải pin ai còn sống ở đầu kỳ, xác suất conditional theo tuổi/kỳ, thời điểm benefit/premium và discount curve. Ví dụ một khoản benefit cuối năm k nếu người được bảo hiểm tử vong trong năm đó có expected PV bằng benefit × Pr(sống đến đầu năm k rồi tử vong trong năm k) × discount factor đến cuối năm k. Với annuity cuối năm, event là sống đến cuối năm k. Không dùng cùng xác suất cho hai event khác nhau.

Ví dụ lý thuyết độc lập, người được bảo hiểm sống tại t=0; conditional survival mỗi năm lần lượt 0,97 và 0,96; annual effective discount rate 4%, không lapse/expenses/taxes. Term insurance trả 100.000.000 VND cuối năm xảy ra death trong hai năm; expected PV ≈6.471.893,49 VND. Một hợp đồng khác trả annuity 6.000.000 VND cuối mỗi năm nếu còn sống; expected PV ≈10.761.834,32 VND. Đây là phép tính từ xác suất giả lập, không mortality estimate, premium quote hoặc reserve chuẩn Việt Nam.

Net benefit premium theo equivalence principle cân expected PV premiums với expected PV benefits trong assumptions không expenses. [S115] Gross premium/actual profitability còn expenses, lapse, capital, distribution và reinsurance; một equality của expectations không bảo đảm đủ liquidity hoặc solvency ở mọi scenario. Với competing decrements như death và lapse, phải chốt joint/conditional probabilities; không cộng hai probabilities ước lượng độc lập như thể cùng một cohort khi chưa có model.

## 3. Paid, reported, case outstanding và IBNR

Paid claims đã chi; case outstanding là estimate unpaid trên known reported claims. Ultimate là tổng cost cuối cùng của cohort theo scope. Unpaid estimate = ultimate estimate − paid, không phải ultimate − reported.

CAS dùng broad IBNR bao gồm pure IBNR (incurred chưa reported) và IBNER/development trên known claims. Tổ chức khác có thể dùng narrow definition; bắt buộc data dictionary. [S85] Reported incurred thường là paid+case outstanding trong convention cụ thể; không mặc định dataset đã bao gồm mọi expense/recovery.

Claims expense, salvage/subrogation, deductibles và reinsurance recoveries có thể gross/net khác nhau. Hai triangles cùng “incurred” mà khác inclusion rules không thể nối thẳng.

## 4. Development triangles

Rows là origin/accident/policy period theo lựa chọn; columns là development age. Calendar diagonals là cùng valuation time. Cumulative khác incremental: cumulative âm hoặc decrease có thể do recovery/correction chứ không tự là invalid; cần policy xác định.

Development approach suy future evolution từ past development patterns. Age-to-age factors/cumulative factors/tail factor cần selection và judgment. CAS nhấn assumptions như ổn định claim handling, mix, limits và reinsurance retention. [S85]

Ví dụ độc lập: cumulative paid 480 triệu; model giả định đã paid 80% ultimate. Ultimate estimate 600 triệu, unpaid 120 triệu. Đây chỉ một development assumption, không chain-ladder kết quả đo; 80% sai thì estimate sai dù arithmetic đúng.

Đổi case reserve philosophy, inflation, court environment, mix, settlement speed hay reinsurance treaty làm historical factors không còn đại diện. Không backtest bằng triangle “hiện tại” đã chứa future developments mà giả làm vintage cũ.

## 5. Alternatives và uncertainty

Expected-claims approach dựa exposure/premium cùng expected loss assumption; Bornhuetter–Ferguson kết hợp observed experience với prior expectation cho phần chưa developed. Nó giảm nhạy với immature experience nhưng tăng phụ thuộc prior. [S85]

Estimate uncertainty gồm process risk, parameter risk và model risk. Bootstrap chỉ có ý nghĩa trong residual/design assumptions của phương pháp; không dùng simulation count lớn che misspecification. Report ranges/scenarios cùng central estimate và sensitivity, không tự coi confidence interval là capital standard.

Reserve adequacy test phải giữ valuation-date snapshots và subsequent emergence, không chỉ compare current fitted triangle residuals. Segment drift và calendar effects cần đánh giá riêng.

## 6. Reinsurance không xóa nghĩa vụ với policyholder

IAIS định nghĩa reinsurance là insurer mua protection từ reinsurer; treaty terms xác định risks transferred. [S84] Ceding insurer thường vẫn chịu obligations trực tiếp theo policy; recoverable từ reinsurer là một exposure khác, không cash đã thu.

Quota share chia tỷ lệ trong covered scope; excess-of-loss trả phần covered loss vượt attachment tới limit; facultative cho individual risk, treaty cho portfolio/defined book. Aggregate limits, exclusions, occurrence definitions, reinstatements và exhaustion phải modeled theo actual agreement.

Ví dụ giả lập gross loss 600 triệu: quota share 30% cho ceded 180 triệu; một hợp đồng XoL khác, attachment 200 triệu và limit 300 triệu, trả 300 triệu. Đây là hai cấu trúc riêng để so sánh, không tự combine chúng thành một program.

Basis risk, counterparty default, currency mismatch, disputes và timing receivables có thể làm net reserve khác net cash liquidity. Tránh netting giữa insurer/reinsurer khi pháp lý/accounting không cho phép.

## 7. Solvency và IFRS17 khác nhau

Reserving đo expected unpaid obligations trong accounting/actuarial scope; regulatory capital nhằm absorb adverse outcomes theo regime. Có positive accounting equity không đồng nghĩa đủ eligible own funds/capital requirement; không lấy bank LCR dùng cho insurer.

IFRS17 general measurement trong bản đã đọc gồm fulfilment cash flows (future cash flows, discount/financial-risk adjustment, non-financial risk adjustment) và contractual service margin. CSM là unearned profit cho future services; onerous groups có loss recognition; premium allocation approach có eligibility conditions. [S88]

Premium cash, insurance revenue, reserve, risk adjustment và capital là những quantities khác nhau. Accounting engine cần contract groups, assumption versions, movements và service-period attribution, không chỉ export claims database.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo tần suất–mức độ tổn thất trong dự phòng định phí bảo hiểm.*

```mermaid
flowchart LR
    Exp["Exposure & Earned Premium"] --> Tri["Loss Development Triangle"]
    Tri --> IBNR["RBNS + IBNR Reserve"]
    IBNR --> RI["Ceded Reinsurance Recoverable"]
    RI --> Solv["Solvency Capital & IFRS 17"]
```

![Hình tham khảo tần suất–mức độ tổn thất trong dự phòng định phí bảo hiểm.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Level checks, business và keywords

L0 phân biệt paid/unpaid/IBNR. L1 tạo exposure/data dictionary. L2 development/reinsurance report với vintage. L3 challenge methods, tail/dependence, uncertainty và IFRS movements. L4 đặt risk appetite, capital/liquidity/distribution trade-offs và independent actuarial review.

Keywords: “compound frequency severity aggregate loss”, “survival hazard censoring mortality lapse”, “paid reported incurred IBNR IBNER”, “chain ladder development triangle calendar effect”, “Bornhuetter Ferguson reserve uncertainty”, “quota share excess of loss attachment reinsurance recoverable”, “IFRS17 fulfilment cash flows contractual service margin”.

Bài tập chỉ đề tại [[108 - Industry Coverage Matrix]]; liên hệ [[169 - Financial Reporting Audit Tax and E Invoicing]].
