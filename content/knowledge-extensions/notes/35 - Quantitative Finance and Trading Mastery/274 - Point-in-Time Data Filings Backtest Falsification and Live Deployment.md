---
title: 274 - Point-in-Time Data Filings Backtest Falsification and Live Deployment
tags: [quant/backtesting, point-in-time, sec-edgar, dsr, pbo, mintrl, market-impact, vietquant]
aliases: ["Point-in-Time Data", "Deflated Sharpe Ratio", "Backtest Falsification"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Dữ liệu Point-in-Time, báo cáo tài chính SEC, kiểm định bác bỏ và triển khai thực tế

## 1. Tiên quyết, phạm vi và vì sao phần lớn backtest đều nói dối

Bài học này nối liền [[42 - Research and Backtesting Systems|42]], [[44 - Data Quality and Lineage|44]], [[119 - HFT Research and Performance Evidence|119]], [[204 - Applied Statistics Multiple Testing and ML Theory|204]] và quy trình kiểm toán 15 bẫy thực nghiệm của [`VietQuant`](https://github.com/0xharryriddle/VietQuant), kết hợp danh mục nguồn dữ liệu mở và hồ sơ báo cáo công khai tại [`quantleak.zip/datasets`](https://quantleak.zip/datasets) và [`quantleak.zip/insider`](https://quantleak.zip/insider).

> Nguyên tắc cốt lõi: **Backtest không phải công cụ để chứng minh chiến lược có lãi — nó là công cụ để tìm cách bác bỏ chiến lược nhanh nhất có thể.**

---

## 2. Kiến trúc dữ liệu Bi-Temporal Point-in-Time (PIT)

### 2.1. Hai trục thời gian bắt buộc trong mọi kho dữ liệu quant

Mọi bản ghi cơ bản (*fundamentals*), chỉ số vĩ mô hay thay đổi thành phần rổ chỉ số phải lưu ít nhất hai mốc thời gian:

- **`effective_time` (Period End):** Ngày kết thúc kỳ kế toán (ví dụ: Quý 4 kết thúc `2026-12-31`).
- **`as_of_time` (Availability / Knowledge Time):** Thời điểm thị trường thực sự nhìn thấy con số đó (ví dụ: nộp `10-K` lúc `2027-02-24 16:45 EST`).

```text
  Truy vấn SAI (Lookahead):
    SELECT revenue FROM financials WHERE effective_date <= '2027-01-15'
    → Đọc nhầm doanh thu Q4 chưa được công bố!

  Truy vấn ĐÚNG (Point-in-Time):
    SELECT revenue FROM financials
    WHERE effective_date <= '2027-01-15'
      AND as_of_timestamp <= '2027-01-15 09:30:00-05'
    ORDER BY effective_date DESC, as_of_timestamp DESC LIMIT 1
```

Các **bẫy âm thầm phá hủy backtest** nếu thiếu dữ liệu PIT:
1. **Restatements (Điều chỉnh hồi tố):** Dữ liệu báo cáo bị sửa lại sau 6 tháng nếu ghi đè (*overwrite*) sẽ xóa dấu vết thông tin sai mà trader từng giao dịch.
2. **Survivorship Bias & Delisting Returns:** Loại bỏ các công ty phá sản/hủy niêm yết tạo ảo giác lợi suất dương; khi có mã hủy niêm yết vì phá sản, lợi suất cuối thường âm sâu (`-30%` đến `-100%`).
3. **Split/Dividend Total-Return Trap:** Dùng giá đã điều chỉnh cổ tức cho cả *tín hiệu giá tương lai* lẫn *kích thước lot/giới hạn giá danh nghĩa (tick size, rule-date)*. Tín hiệu tỷ suất nên dùng total-return adjusted, còn **khớp lệnh & tick/limit** bắt buộc dùng giá gốc chưa điều chỉnh tại ngày giao dịch.
4. **Rule-Date Bias:** Áp đặt luật giao dịch hiện đại (biên độ trần/sàn, chu kỳ thanh toán T+1/T+2, cấm short) ngược về dữ liệu quá khứ khi luật đó chưa tồn tại.

### 2.2. Độ trễ công bố các báo cáo SEC EDGAR (và dữ liệu Insider/Alternative)

| Loại báo cáo | Nội dung chính | Độ trễ công bố luật định | Lưu ý chống rò rỉ |
|---|---|---|---|
| **10-Q / 10-K** | Báo cáo tài chính quý / năm & thuyết minh (*footnotes*) | `40–45` ngày (10-Q), `60–90` ngày (10-K) | Kiểm tra cả `revenue recognition` & `restatement` trong thuyết minh |
| **8-K** | Sự kiện trọng yếu, kết quả sơ bộ, thay đổi lãnh đạo | `4` ngày làm việc | Dùng timestamp nộp EDGAR chính xác tới giây |
| **13F-HR** | Danh mục cổ phiếu long của quỹ > `` `$100M` `` | Tối đa `45` ngày sau cuối quý | **Không phản ánh vị thế short/options đầy đủ**; lag rất lớn |
| **Form 4** | Giao dịch nội bộ (CEO/CFO/giám đốc) | `2` ngày làm việc | Ưu tiên *cluster open-market buys* (loại bỏ *10b5-1* bán tự động) |
| **13D / 13G** | Sở hữu > `5%` cổ phần (chủ động / thụ động) | Ngắn ngày theo ngưỡng quy định | Kiểm tra ngày sự kiện vs ngày nộp thực tế |

---

## 3. Kiểm định thống kê bác bỏ (Statistical Falsification)

### 3.1. Sai số chuẩn của Sharpe phi chuẩn (Mertens / Lo) và MinTRL

Giả định lợi suất theo phân phối chuẩn $\mathcal{N}(\mu, \sigma^2)$ làm **đánh giá thấp sai số của Sharpe** khi chuỗi có đuôi béo (*kurtosis* $\gamma_4 > 3$) hoặc lệch âm ($\gamma_3 < 0$). Chiều dài lịch sử tối thiểu (**MinTRL**) để chứng minh Sharpe thực $> 0$ ở mức tin cậy $1 - \alpha$ là:

$$\text{MinTRL} = 1 + \left(1 - \hat{\gamma}_3 \widehat{\text{SR}}_d + \frac{\hat{\gamma}_4 - 1}{4}\widehat{\text{SR}}_d^2\right) \left(\frac{z_{1-\alpha}}{\widehat{\text{SR}}_d}\right)^2$$

Với đơn vị ngày ($\widehat{\text{SR}}_d = \widehat{\text{SR}}_{\text{ann}} / \sqrt{252}$, $\gamma_3 = -0.3, \gamma_4 = 4.5$, $z_{0.95} = 1.6449$), kết quả kiểm chứng (*synthetic worked-theory, Python-verified*):
- $\widehat{\text{SR}} = 1.0$: cần **`2.77` năm** (so với `2.71` năm nếu giả định i.i.d. chuẩn).
- $\widehat{\text{SR}} = 1.5$: cần **`1.25` năm** (so với `1.21` năm chuẩn).
- $\widehat{\text{SR}} = 2.0$: cần **`0.72` năm** (so với `0.68` năm chuẩn).

### 3.2. Deflated Sharpe Ratio (DSR — Bailey & López de Prado, 2014)

Nếu bạn thử $N$ biến thể chiến lược độc lập (có độ lệch chuẩn Sharpe giữa các lần thử $\sigma_{\text{SR}}$) và chỉ báo cáo biến thể cao nhất, **kỳ vọng Sharpe cực đại chỉ do may mắn** là:

$$\widehat{\text{SR}}_0(N) \approx \sigma_{\text{SR}}\left[(1 - \gamma)\Phi^{-1}\!\left(1 - \frac{1}{N}\right) + \gamma\Phi^{-1}\!\left(1 - \frac{1}{Ne}\right)\right]$$

với hằng số Euler–Mascheroni $\gamma \approx 0.5772$. Khi đó **DSR** kiểm định xác suất Sharpe thực sự vượt qua ngưỡng nhiễu $\widehat{\text{SR}}_0(N)$:

$$\text{DSR} = \Phi\!\left(\frac{(\widehat{\text{SR}}_d - \widehat{\text{SR}}_{0,d})\sqrt{T - 1}}{\sqrt{1 - \hat{\gamma}_3 \widehat{\text{SR}}_d + \frac{\hat{\gamma}_4 - 1}{4}\widehat{\text{SR}}_d^2}}\right)$$

Bảng số liệu Python-verified khớp Hình `26` (panel 2 — $T = 1{,}260$ ngày = `5` năm, $\gamma_3 = -0.3, \gamma_4 = 4.5, \sigma_{\text{SR,ann}} = 0.50$):

| Sharpe quan sát $\widehat{\text{SR}}$ | $N = 1$ ($\text{SR}_0 = 0.00$) | $N = 10$ ($\text{SR}_0 = 0.79$) | $N = 40$ ($\text{SR}_0 = 1.09$) | $N = 100$ ($\text{SR}_0 = 1.27$) | $N = 500$ ($\text{SR}_0 = 1.53$) |
|---:|---:|---:|---:|---:|---:|
| **1.0** | **98.6%** | 68.1% | 41.7% | 27.9% | 12.2% |
| **1.5** | **100.0%** | 94.1% | 81.3% | 69.7% | 47.7% |
| **2.0** | **100.0%** | **99.6%** | **97.6%** | 94.5% | 84.9% |

> Nhìn bảng trên: một chiến lược có **Sharpe `1.5` trên 5 năm dữ liệu**, nghe có vẻ rất xuất sắc — nhưng nếu bạn đạt nó sau khi thử **`40` cấu hình**, DSR tụt xuống **`81.3%` (THẤT BẠI cổng `95%`)**; sau **`500` cấu hình**, DSR chỉ còn **`47.7%` (không khác tung đồng xu)**. Ngưỡng phổ quát Harvey–Liu–Zhu cũng yêu cầu **`t-stat > 3.0`** cho mọi nhân tố cổ phiếu mới.

### 3.3. Probability of Backtest Overfitting (PBO / CSCV)

Phương pháp *Combinatorially Symmetric Cross-Validation* chia chuỗi lợi suất thành $S$ khối chẵn (ví dụ $S = 16$), thử mọi tổ hợp $\binom{S}{S/2}$ chia tập huấn luyện/kiểm định, chọn mô hình tốt nhất trong mẫu (IS) rồi đo thứ hạng ngoài mẫu (OOS). Nếu trung vị OOS rơi xuống nửa dưới ($\text{rank} < 0.5$), thì $\text{PBO} \ge 50\%$ → mô hình hầu như chỉ học thuộc nhiễu.

---

## 4. Mô hình thực thi thực tế và Square-Root Market Impact

Một backtest bỏ qua *market impact* luôn phóng đại công suất (*capacity*) của chiến lược. Quy luật thực nghiệm phổ quát nhất trên nhiều lớp tài sản là **Square-Root Impact Law**:

$$\frac{\Delta P}{P} \approx Y \cdot \sigma_{\text{daily}} \cdot \sqrt{\frac{Q}{V_{\text{daily}}}}$$

Với hệ số $Y = 0.6$, biến động ngày $\sigma_{\text{daily}} = 2\%$ (*synthetic worked-theory, Python-verified*):

| Tỷ trọng tham gia $Q / V_{\text{daily}}$ | Tác động giá ước tính (bps) |
|---:|---:|
| **1%** | 12.0 bps |
| **5%** | 26.8 bps |
| **10%** | 37.9 bps |
| **25%** | **60.0 bps** |

Kết hợp với phí maker/taker, spread thực tế, chi phí vay mượn (*borrow fee / short-locate*), và tính tất định cho phép **lệch trễ tối thiểu 1 bar (*lagged-signal invariant*)**.

---

## 5. Cổng triển khai thực tế (Live Deployment Gate & Liên kết VietQuant)

Một chiến lược chỉ được đi từ *notebook* → *paper trading* → *small live* khi vượt qua toàn bộ cổng kiểm toán (tương đương kiến trúc oracle 15 bẫy của [`VietQuant`](https://github.com/0xharryriddle/VietQuant)):

1. **Bằng chứng tái lập:** 1 lệnh CLI tái chạy ra chính xác cùng equity curve, drawdown và hash giao dịch.
2. **Kiểm toán 0 rò rỉ:** Bi-temporal PIT, test *permutation / shifted-future-label* trả Sharpe $\approx 0$ (nếu vẫn dương → chắc chắn có rò rỉ dữ liệu!).
3. **DSR $\ge 95\%$ & PBO $< 30\%$** sau khi ghi nhận trung thực **mọi** lần thử trên sổ nhật ký nghiên cứu.
4. **Stress Test 2× chi phí + 1 bar delay:** Lợi suất ròng vẫn dương.
5. **Kill Criteria ký trước:** Ngưỡng drawdown tối đa, ngưỡng lệch fill giữa paper và backtest, và điều kiện tự động ngắt (*circuit breaker*) khi lỗi dữ liệu hoặc mất kết nối sàn.

---

## 6. Minh họa trực quan và Mô phỏng tương tác

- ![Grinold-Kahn, DSR & Kelly](../assets/figures/26_quant_factor_ir_and_dsr_pbo.svg)
- [Visual Lab — Fundamental Law, DSR & Binary Kelly](../docs/visual-lab/index.html#sim=quant-factor-dsr-kelly)

---

## 7. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Nếu bạn hoán vị ngẫu nhiên (*shuffle*) tín hiệu hoặc dịch chuyển ngược tương lai nhưng backtest vẫn cho Sharpe `1.2`, lỗi nằm ở đâu trong pipeline?
2. Giải thích vì sao một quỹ chỉ thử `10` cấu hình nhưng dùng dữ liệu `10` năm lại có sức thuyết phục lớn hơn nhiều so với chiến lược Sharpe `2.0` tìm ra sau `500` lần tinh chỉnh trên `2` năm dữ liệu.
3. Vì sao dữ liệu `13F-HR` không thể dùng để tái lập đầy đủ vị thế của một quỹ long/short equity?
