---
title: 119 - HFT Research and Performance Evidence
tags: [hft/research, systems/measurement]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L1, L2, L3, L4]
---

# Nghiên cứu HFT và bằng chứng hiệu năng

## Mục tiêu và nguồn

Tiên quyết [[118 - Capital Markets and HFT Mechanics]], [[111 - Money Accounting and Financial Mathematics]]. Nguồn [S19], [S24], [S32] cho statistical pitfalls; [S09], [S33] cho clocks/timestamps. Thiết kế thí nghiệm là tổng hợp engineering, không có số đo performance thực tế của repo trong bài này. Tra [[140 - Verified Source Register]].

## 1. Bốn tầng bằng chứng không thay nhau

| Tầng | Đã biết | Chưa biết |
|---|---|---|
| Unit/property test | Inputs đã thử giữ các invariants được assert | Tất cả input/production failure modes |
| Historical replay | Logic tái chạy trên recorded event stream | Counterfactual fills nếu ta thật sự tham gia |
| Backtest/simulation | Kết quả theo mô hình execution/cost đã chọn | Lợi nhuận live, capacity hay venue acceptance |
| Paper/testnet | Một số integration/runtime behavior đã chạy | Real-money liquidity, incentives và slippage |

Một dataset thật + fills giả lập vẫn là simulation. Một strategy chưa mất tiền trên paper không đủ chứng minh được triển khai với tiền thật.

## 2. Point-in-time correctness

Mỗi feature cần biết event time và thời điểm hệ thống có thể nhận được thông tin đó. Dữ liệu revised/backfilled không được nhìn thấy sớm trong quá khứ. Corporate actions, delisted symbols, symbol remaps và timezone là part of dataset contract.

Train/validation/test theo thời gian không tự loại leakage nếu labels dùng cửa sổ tương lai chồng lấn hoặc preprocessing fit trên toàn bộ data. Tách fitting/transforms theo đúng information set; chốt cách xử lý overlap và giữ final holdout không dùng để chọn model.

Survivorship bias xảy ra khi sample chỉ giữ instruments/systems còn tồn tại. Nó không được sửa bằng cách thêm nhiều rows từ survivors.

## 3. Execution model

Simulator phải khai báo: order arrival delay, marketability, queue allocation, partial fills, cancellation delay, rejects, fees/rebates, tick/lot/multiplier, funding/borrow, inventory limits và timestamps.

Touching price không bảo đảm fill. L2 replay không quan sát đầy đủ queue/hidden liquidity. Các assumptions không biết cần sensitivity analysis, không điền một tham số tối ưu rồi quên uncertainty.

Chốt cách xử lý gaps: có thể loại interval theo policy hoặc đánh unknown, nhưng không im lặng forward-fill để chiến lược được giao dịch trên trạng thái tin cậy giả.

## 4. PnL và returns

PnL phải có units, cash-flow treatment, realized/unrealized, costs và mark convention. Return có denominator vốn/exposure được định nghĩa; không so hai Sharpe mà một bên dùng returns trên equity, bên kia dùng PnL tiền.

Ví dụ tự tạo: +10% rồi −10% tạo cumulative return −1%, không phải zero, do compounding. Không dùng ví dụ để dự báo performance.

Sharpe estimator cơ bản = mean excess return / sample standard deviation trên một horizon đã chốt. Risk-free convention và cash-flow handling phải công bố. Zero variance không có nghĩa Sharpe bằng zero; thông thường ratio không xác định.

Annualization sqrt(N) cần assumptions về returns, dependence và calendar. Andrew Lo chỉ ra serial correlation làm cách nhân cơ học theo tần suất sai. Đổi 252 thành số phút/năm không tự sửa vấn đề. Nhiều intraday events cũng không đồng nghĩa nhiều independent return observations. [S24]

Không annualize tùy ý return từ vài phút thành “lợi suất năm kỳ vọng”. CAGR toán học của một đoạn ngắn không phải dự báo có evidence; thiếu dữ liệu thì báo thiếu, không tạo con số ấn tượng.

## 5. Multiple testing và model selection

Nếu thử nhiều configurations rồi chọn tốt nhất, reported performance chịu selection bias. Lưu cả trials thất bại, parameter ranges và decision history. “Chỉ công bố một model” không có nghĩa chỉ thử một lần. [S19][S32]

PBO/CSCV và Deflated Sharpe Ratio là các phương pháp nghiên cứu kiểm tra overfitting/selection trong assumptions của chúng. Không biến chúng thành chứng nhận alpha hay thay test thực tế của fill model. Số trials độc lập hiệu dụng không mặc nhiên bằng số runs có tương quan. [S19][S32]

Out-of-sample có nghĩa procedure chưa dùng phần đó để điều chỉnh quyết định; nếu nhìn test rồi đổi strategy nhiều lần, nó đã thành selection data.

## 6. Benchmark phải bắt đầu bằng boundary

Microbenchmark parser đo khác tick-to-trade. Một end-to-end latency cần xác định event nhận tại NIC/kernel/userspace, điểm strategy decision, risk completion, order send, exchange ACK hay fill. Thay boundary giữa hai runs làm comparison mất ý nghĩa.

Linux có clocks khác nhau: realtime có thể bị bước nhảy; monotonic tránh discontinuous jumps nhưng có thể chịu frequency adjustment; RAW/BOOTTIME có semantics khác. Timestamp có field nanoseconds không bảo đảm accuracy/resolution nanoseconds. [S33]

Kernel timestamping phân biệt TX scheduling/software/hardware/completion/ACK; completion report không phải actual TX time. TCP ACK không phải exchange order ACK. PHC của NIC không tự nằm cùng clock domain với system time/máy khác. [S09]

## 7. Load và coordinated omission

Một closed-loop client chờ response rồi mới gửi tiếp sẽ giảm offered load khi server chậm. Nếu mục tiêu là đo latency dưới arrival process độc lập, test này bỏ sót thời gian requests lẽ ra đã đến và chờ — một nguồn coordinated omission.

Mô hình thí nghiệm nên khai báo scheduled arrival, actual send, completion, queue time và drops. Open-loop cũng có lỗi nếu load generator không theo kịp hoặc chỉ thống kê requests thành công.

Đây là lý luận về measurement design; không áp một percentile target cho mọi HFT system. Chốt workload, hardware, load envelope và objective trước đo.

## 8. Đọc percentiles đúng

Báo sample count, warmup, run duration, error/drop counts và uncertainty. p99 không phải worst-case bound. Một percentile rất cao dựa trên quá ít samples không mang độ tin cậy mà nhiều chữ số thập phân gợi ra.

Không cộng p99 các stages rồi gọi là end-to-end p99: quantiles không cộng theo cách đó nói chung; correlation và request pairing quan trọng. Đo end-to-end trên cùng requests, giữ per-stage timing để chẩn đoán.

Qua nhiều runs, giữ per-run distribution và aggregation policy. Trộn samples của runs dài/ngắn có thể khiến run dài chi phối; mean của p99 không phải p99 chung.

## 9. Quy trình tối ưu

1. Xác nhận invariants và semantic equivalence ở baseline.
2. Ghi machine, compiler/build settings, workload, affinity, telemetry và durability boundary.
3. Đo bottleneck dưới load phù hợp; đừng tối ưu phần nhỏ chỉ vì dễ.
4. Thay một giả thuyết có thể phân biệt; chạy lại correctness và performance.
5. Thử burst/degraded/cold state cần thiết; report regressions cùng improvements.
6. Giữ hoặc bỏ thay đổi dựa trên mục tiêu, không dựa screenshot số đẹp.

Không cần kernel bypass trước khi biết network stack là bottleneck. Lock-free không mặc nhiên wait-free hay nhanh hơn mutex; benchmark cần topology thật. Hardware-level claims cần hardware-level evidence.

## 10. Checklist review

- Nguồn dữ liệu, license/permission, schema và thời điểm truy xuất rõ.
- Observed data tách khỏi synthetic/assumed execution.
- Trial history, train/test boundaries và leakage policy có thể kiểm tra.
- Metrics có definitions, units, calendar, zero-denominator/missing behavior.
- Benchmark boundary và clock domain rõ; không fabrication.
- Comparison có baseline/costs phù hợp, không cherry-pick.
- Unknowns không biến thành số zero; performance result không gọi là production guarantee.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp bất đối xứng lợi suất cộng/trừ cùng kiểm định multiple testing.*

```mermaid
flowchart LR
    Raw["Raw Ticks & Timestamps"] --> Split["Out-of-Sample Split"]
    Split --> Cost["Fees + Spread + Slippage"]
    Cost --> Stat["CI + Multiple-Testing Adj"]
    Stat --> Gate{"Evidence Survives?"}
    Gate -->|Yes| Paper["Shadow / Paper Test"]
    Gate -->|No| Reject["Reject Hypothesis"]
```

![Hình tổng hợp bất đối xứng lợi suất cộng/trừ cùng kiểm định multiple testing.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords

“point in time data look ahead survivorship bias”, “queue position fill probability adverse selection”, “probability backtest overfitting CSCV”, “deflated Sharpe ratio selection bias”, “Lo statistics Sharpe serial correlation”, “coordinated omission open loop load generator”, “SO_TIMESTAMPING PHC CLOCK_MONOTONIC_RAW”.

Làm PR-L2-02, PR-L3-01, PR-L3-05; project PJ-L2-02 / PJ-L3-02 trong [[131 - Practice Problems by Level]] và [[132 - Project Briefs by Level]]. Đào sâu [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]], [[10 - Foundations/18 - Time and Timestamp Semantics|18 - Time and Timestamp Semantics]], [[30 - Data and Research/42 - Research and Backtesting Systems|42 - Research and Backtesting Systems]].
