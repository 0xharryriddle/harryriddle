---
title: 107 - Probability Statistics and Evidence Foundations
tags: [foundations/probability, research/statistics]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3]
---

# Xác suất, thống kê và bằng chứng cho fintech engineer

## Tiên quyết và phạm vi

Đọc [[111 - Money Accounting and Financial Mathematics]]. Mục tiêu không phải học hết statistics, mà tránh kết luận sai từ fraud alerts, loan cohorts, trading PnL và latency samples. Nguồn [S41]–[S43] NIST, [S24] Lo, [S19]/[S32] về selection. Công thức định nghĩa và số minh họa tự tạo được nêu assumptions; URL tại [[140 - Verified Source Register]].

## 1. Population, sample và đơn vị quan sát

Population là tập bạn muốn kết luận; sample là tập đã quan sát. Một row có thể là event, payment attempt, customer intent, loan hoặc ngày giao dịch. Số rows không tự là sample size độc lập.

Ví dụ một customer retry nhiều lần tạo nhiều attempts liên quan nhau. Nếu outcome mỗi attempt đều do cùng outage, coi các rows là IID sẽ phóng đại evidence. Chốt unit và grouping trước khi tính confidence intervals.

Trong market data, hàng triệu updates trong một session không có nghĩa hàng triệu ngày độc lập để annualize returns. Trong tín dụng, loans cùng vintage/region có thể cùng chịu macro shock.

## 2. Xác suất có điều kiện và base rate

P(A|B) = P(A∩B)/P(B), với P(B)>0. P(fraud|alert) khác P(alert|fraud). Bayes cho P(A|B)=P(B|A)P(A)/P(B) khi các mẫu số hợp lệ.

Fraud hiếm có thể làm một detector có recall tốt vẫn tạo nhiều false alerts. Điều này không được giải quyết chỉ bằng tăng accuracy tổng; phải nhìn base rate, threshold và loss/cost. Ví dụ số ở [[116 - Security Fraud and Financial Data]] tách precision, recall và false-positive rate.

“90% alert là fraud” chỉ có nghĩa theo sample/label window/definition đã dùng. Nếu bỏ các alerts chưa review, denominator bị selection và con số có thể không đại diện.

## 3. Expected value và tail loss

Với kết quả rời rạc x_i và xác suất p_i có tổng bằng 1, E[X]=Σp_i x_i. Expected value không phải outcome chắc chắn trong một lần chạy.

Ví dụ tự tạo: 90% nhận 1.000 VND, 10% mất 15.000 VND; expected payoff là −600 VND. Win rate cao chưa nói expected PnL dương. Các probabilities giả định, không là dữ liệu thị trường.

Hai strategies có cùng expectation có thể có tail risk và liquidity need rất khác nhau. Expected loss không thay stress scenario; tail events hiếm khiến sample thông thường khó đo chính xác.

## 4. Variance, standard deviation và covariance

Var(X)=E[(X−E[X])²]. Standard deviation là căn variance, có cùng đơn vị X; variance có đơn vị bình phương. Sample variance thường dùng Σ(x_i−x̄)²/(n−1) cho n>1 trong estimator thông dụng; không nhầm population vs sample divisor.

Var(X+Y)=Var(X)+Var(Y)+2Cov(X,Y). Vì vậy cộng volatilities hay risk budgets ngây thơ có thể sai. Ví dụ tự tạo Var(X)=Var(Y)=4 và Cov=1 thì variance tổng là 10, không phải 8.

Correlation là covariance chuẩn hóa khi variances dương. Nó không chứng minh causal effect và không mô tả mọi dependence, nhất là tails/nonlinear relations. Low historical correlation không bảo đảm diversification trong stress.

## 5. Distribution và binomial assumptions

Bernoulli mô hình outcome hai khả năng; tổng n independent trials với cùng probability p có binomial distribution. Mean=np, variance=np(1−p). NIST nêu fixed p và hai mutually exclusive outcomes trong mô hình. [S43]

Với failures bị cluster do outage hoặc fraud campaign, không tự gán binomial IID. “Không thấy lỗi trong sample” không chứng minh probability lỗi bằng zero; một rate estimate thiếu uncertainty dễ thành claim sai.

Normal distribution là mô hình, không mặc định của returns, order sizes hay latency. Không dùng mean±standard deviation như confidence interval mà không nêu estimator và assumptions.

## 6. Confidence interval nói gì?

CI frequentist mô tả coverage của phương pháp qua repeated sampling dưới assumptions, không gán trực tiếp xác suất parameter cố định nằm trong interval đã quan sát. NIST giải thích rõ khác biệt này. [S41]

Với mean của IID normal observations và variance chưa biết, CI kiểu t dùng x̄ ± t_critical×s/√n. Ngoài assumptions đó cần phương pháp phù hợp; nhiều data hơn không tự chữa sampling bias.

Bootstrap phải tôn trọng sampling unit/dependence; resample từng tick độc lập có thể phá cấu trúc time series. Block/group resampling là hướng cần nghiên cứu theo data, không tự chọn block size sau khi nhìn kết quả để đạt significant.

## 7. Hypothesis test và quyết định

Chốt hypothesis, estimator, sample, comparison, significance policy và practical effect trước khi test. Không reject null không chứng minh hai systems tương đương; có thể đơn giản thiếu power.

Một p-value không là xác suất null đúng hay probability strategy có lợi nhuận tương lai. Business decision cần effect size, uncertainty, costs và downside, không chỉ vượt một threshold.

Nếu thử nhiều configurations rồi chọn tốt nhất, tính uncertainty như chỉ thử một lần là bỏ qua selection. Đọc [[119 - HFT Research and Performance Evidence]] và sources PBO/DSR. [S19][S32]

## 8. Time series và autocorrelation

Autocorrelation so cùng biến ở các lags. NIST nhắc assumption observations equi-spaced trong công thức được trình bày. Event bars/irregular arrivals cần diễn giải lags đúng, không gọi mọi lag 1 là “một phút”. [S42]

Stationarity có nhiều mức định nghĩa; weak stationarity liên quan mean/covariance không thay theo thời điểm theo cách mô hình yêu cầu. Markets/regimes có thể thay đổi; fit một lần không chứng minh assumptions còn đúng.

Serial correlation ảnh hưởng variance tổng và annualization Sharpe; đổi frequency factor không đủ. [S24] Không infer sample độc lập từ việc timestamps khác nhau.

## 9. Data cleaning không được xóa evidence bất lợi

Outlier có thể là lỗi sensor/parser hoặc sự kiện thật cần quản lý. Giữ raw data và reason/filter version, kiểm tra nguồn trước khi xóa. Loại losses/latency spikes chỉ vì “không đại diện” có thể cherry-pick đúng phần hệ thống phải sống sót.

Missing value không tự bằng zero, không biết outcome không tự bằng failure, và chưa có label không tự bằng negative label. Báo missingness/censoring và denominator rõ.

## 10. Lộ trình phân tầng

| Level | Năng lực cần có | Dấu hiệu cần quay lại |
|---|---|---|
| L0 | Units, expectation, base rate, sample/population | Win rate cao bị gọi là có lãi |
| L1 | Định nghĩa metrics và missing/zero-denominator | Chỉ in số, không biết denominator |
| L2 | Point-in-time, cohorts, dependence, leakage | Random split cho workflow temporal mà không biện hộ |
| L3 | Selection, uncertainty, resampling/design phù hợp | Tối ưu p-value hoặc bỏ failed trials |

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp Bayes base-rate và Precision/Recall cho phát hiện gian lận.*

```mermaid
flowchart LR
    P["Prior Base Rate"] --> B["Bayes Update"]
    L["Likelihood (Recall, FPR)"] --> B
    B --> Post["Posterior Precision"]
    Post --> D["Decision and CI Check"]
```

![Hình tổng hợp Bayes base-rate và Precision/Recall cho phát hiện gian lận.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords và thực hành

“conditional probability Bayes base rate”, “expectation variance covariance portfolio”, “binomial assumptions independent identical probability”, “confidence interval coverage interpretation”, “autocorrelation equally spaced time series”, “cluster bootstrap block bootstrap”, “effect size statistical power multiple testing”.

Đọc [[101 - Level 0 Financial and Engineering Foundations]], [[116 - Security Fraud and Financial Data]], [[117 - Lending Credit and Model Risk]], [[119 - HFT Research and Performance Evidence]]. Bài tự làm PR-L2-02 và PR-L3-04 trong [[131 - Practice Problems by Level]].
