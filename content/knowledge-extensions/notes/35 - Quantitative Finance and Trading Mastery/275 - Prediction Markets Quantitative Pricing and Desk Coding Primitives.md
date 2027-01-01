---
title: 275 - Prediction Markets Quantitative Pricing and Desk Coding Primitives
tags: [quant/prediction-markets, kelly, brier-score, lmsr, coding-interview, streaming, rust, python]
aliases: ["Prediction Markets Quant", "LMSR and Binary Kelly", "Desk Coding Primitives"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Thị trường dự đoán: định giá định lượng, Binary Kelly và nguyên thủy lập trình Desk

## 1. Tiên quyết, phạm vi và kết nối thực chiến

Bài cuối cùng của chương `35` hợp nhất hai mảng rất thực dụng từ [`quantleak.zip/polymarket`](https://quantleak.zip/polymarket) và [`quantleak.zip/practice`](https://quantleak.zip/practice) cùng kinh nghiệm xây dựng plugin giao dịch thị trường dự đoán [`hermes-pmxt`](https://github.com/0xharryriddle/hermes-pmxt):

1. **Cấu trúc thị trường dự đoán (Prediction Markets):** Định giá LMSR vs CLOB, kinh doanh chênh lệch cấu trúc, bẫy luật phân giải (*resolution rule*), định cỡ **Binary Kelly** và chấm điểm hiệu chuẩn xác suất (**Brier Score / Log Loss**).
2. **Nguyên thủy lập trình Quant Desk (`O(1)` streaming & fixed-point):** Các mẫu bài kiểm tra phỏng vấn QR/QT/QD điển hình bằng Python và Rust không sai số dấu phẩy động.

---

## 2. Cơ chế định giá thị trường dự đoán: LMSR vs CLOB

### 2.1. Logarithmic Market Scoring Rule (LMSR — Robin Hanson)

Trên các nền tảng AMM dự đoán (như Manifold cổ điển), nhà tạo lập thị trường tự động định giá dựa trên hàm chi phí lồi $C(q)$ của vector số cổ phiếu đang lưu hành $q = (q_1, \dots, q_n)$:

$$C(q) = b \ln\!\left(\sum_{i=1}^{n} e^{q_i / b}\right), \qquad p_i(q) = \frac{\partial C}{\partial q_i} = \frac{e^{q_i / b}}{\sum_{j=1}^{n} e^{q_j / b}}$$

Lưu ý vẻ đẹp toán học: $p_i(q)$ chính là hàm **Softmax**, và $C(q)$ chính là **Log-Sum-Exp** (xem [[205 - Information Theory Entropy KL Divergence and Fisher Information|205]])! Để tính an toàn không bị tràn số `exp()`, bắt buộc dùng trick `m = max(q_i / b)`.
- **Khoản trợ cấp lỗ tối đa (*worst-case subsidy*):** $L_{\max} = b \ln(n)$.
- **Ví dụ số học tổng hợp (*synthetic worked-theory, Python-verified*):**
  - Với $n = 2$ kết quả: $b = 100 \implies L_{\max} = 69.31$; $b = 1{,}000 \implies L_{\max} = 693.15$. Với $n = 5, b = 1{,}000 \implies L_{\max} = 1{,}609.44$.
  - Mua `+100` cổ phiếu `YES` từ trạng thái cân bằng $q = [0, 0]$ ($b = 100$): chi phí thực trả $C(100, 0) - C(0, 0) = 62.01$ (giá trung bình `0.6201`), đẩy xác suất tức thời lên $p_{\text{YES}} = 0.7311$.

### 2.2. Hợp nhất sổ lệnh CLOB (`Polymarket` / `Kalshi`)

Thị trường thanh khoản cao sử dụng **Central Limit Order Book (CLOB)** với bất biến cơ bản: **1 YES + 1 NO luôn quy đổi thành đúng `` `$1.00` ``** tại thời điểm phân giải. Do đó:

$$p_{\text{YES}} + p_{\text{NO}} = 1 \quad (\text{lý thuyết}), \qquad \text{Ask}_{\text{YES}} + \text{Ask}_{\text{NO}} < 1 \implies \text{Arbitrage mua cả cặp!}$$

Các ràng buộc logic và **4 bẫy chết người** cần kiểm toán trước khi giao dịch:
1. **Ràng buộc bao hàm (Logical Implication):** Nếu sự kiện $A \subseteq B$ thì $P(A) \le P(B)$; tổng các kết quả loại trừ lẫn nhau đầy đủ (*exhaustive mutual exclusion*) phải bằng `1`.
2. **Bẫy luật phân giải (Resolution Rule Divergence):** Hai sàn (ví dụ Polymarket và Kalshi) có thể cùng niêm yết một câu hỏi nhưng **nguồn xác nhận (oracle), múi giờ hoặc định nghĩa biên khác nhau** — "arbitrage liên sàn" khi đó thực chất là **basis bet vào văn bản luật**.
3. **Chi phí giam vốn (*Locked Collateral Cost*):** Mua cặp `YES + NO` giá `0.985` khóa `` `$0.985` `` trong `6` tháng chỉ cho lợi suất gộp `1.52%`, thấp hơn lợi suất T-bill phi rủi ro `~4–5%/năm`.
4. **Thanh khoản mỏng & Tranh chấp oracle:** Một lệnh market order nhỏ có thể quét sạch cả sổ; rủi ro *UMA/oracle dispute* có thể kéo dài thời gian khóa vốn ngoài dự kiến.

---

## 3. Binary Kelly Sizing và Thước đo hiệu chuẩn xác suất

### 3.1. Công thức Binary Kelly chính xác

Khi mua hợp đồng nhị phân giá $p_{\text{mkt}} \in (0, 1)$ (trả `` `$1` `` nếu thắng với xác suất thực $p_{\text{true}}$, mất tiền cược nếu thua), tỷ trọng vốn tối ưu tối đa hóa tốc độ tăng trưởng log là:

$$f^* = \frac{p_{\text{true}} - p_{\text{mkt}}}{1 - p_{\text{mkt}}}$$

$$g(f) = p_{\text{true}}\ln\!\left(1 + f\frac{1 - p_{\text{mkt}}}{p_{\text{mkt}}}\right) + (1 - p_{\text{true}})\ln(1 - f)$$

Bảng kết quả *synthetic worked-theory, Python-verified*:

| $p_{\text{true}}$ | $p_{\text{mkt}}$ | Full Kelly $f^*$ | Tăng trưởng $g(f^*)$ | Half-Kelly $g(0.5 f^*)$ | Tỷ lệ giữ được $g_{\text{half}} / g^*$ |
|---:|---:|---:|---:|---:|---:|
| **0.58** | 0.50 | 16.0% | 1.286% | 0.962% | **74.8%** |
| **0.65** | 0.50 | 30.0% | 4.570% | 3.396% | **74.3%** |
| **0.80** | 0.70 | 33.3% | 2.573% | 1.873% | **72.8%** |

> Vì $p_{\text{true}}$ thực tế luôn là **ước lượng có sai số**, đặt quá $f^*$ sẽ giảm mạnh tăng trưởng kép và tăng rủi ro phá sản. Thực hành chuẩn là **Quarter- đến Half-Kelly** (giữ `~73–75%` tốc độ tăng trưởng nhưng giảm mạnh phương sai sụt giảm).

### 3.2. Phân rã Brier Score và Log Loss (Proper Scoring Rules)

Một mô hình dự báo xác suất phải được chấm bằng **proper scoring rules** (nơi cách duy nhất tối ưu hóa điểm số là nói đúng xác suất thật $p_{\text{true}}$):
- **Brier Score:** $\text{BS} = \frac{1}{N}\sum (p_i - y_i)^2 = \underbrace{\text{Reliability}}_{\text{sai số hiệu chuẩn}} - \underbrace{\text{Resolution}}_{\text{khả năng phân biệt}} + \underbrace{\text{Uncertainty}}_{\bar{y}(1-\bar{y})}$.
- **Log Loss (Cross-Entropy):** $-\frac{1}{N}\sum [y_i\ln p_i + (1-y_i)\ln(1-p_i)]$ — phạt rất nặng khi mô hình tự tin sai ($p_i = 0.99$ nhưng $y_i = 0$).

---

## 4. Nguyên thủy lập trình Quant Desk (`O(1)` streaming & fixed-point)

Tổng hợp các bài tập nền tảng xuất hiện thường xuyên trên bàn phỏng vấn (đối chiếu với danh mục 60 bài Coding/Prob/Mental-math trên [`quantleak.zip/practice`](https://quantleak.zip/practice)):

| Nhóm bài toán | Nguyên thủy cốt lõi | Độ phức tạp | Bẫy số học / Edge case hay gặp |
|---|---|---|---|
| **PnL & Drawdown** | Single-pass `max_drawdown`, `best_round_trip` (Kadane) | $O(N)$ thời gian, $O(1)$ bộ nhớ | Chuỗi toàn âm, giá đầu tiên bằng `0`, tránh chia cho `0` |
| **Execution Benchmarks** | Streaming `VWAP`, `TWAP` | $O(1)$ mỗi tick | Khối lượng tích lũy bằng `0`; làm tròn dấu phẩy tĩnh cho giá |
| **Rolling Windows** | Sliding-window sum, Welford variance, monotonic deque max | $O(1)$ amortized | **Cấm dùng** $\mathbb{E}[X^2] - (\mathbb{E}[X])^2$ (mất chữ số chính xác do *catastrophic cancellation*!) |
| **Risk Ratios** | `Sharpe` & `Sortino` theo milli-units (`i64` bps) | $O(N)$ | Target `0` trong downside deviation phải chia đủ **$N$**, không chỉ số mẫu âm |
| **Microstructure** | Cont–Kukanov–Stoikov **Order-Flow Imbalance (OFI)**, Lee–Ready tick rule | $O(1)$ mỗi sự kiện L1 | Trùng giá (*zero-tick*) giữ nguyên hướng cũ; không nhầm size khi giá đổi mức |
| **Fixed-Point Sizing** | `move_in_bps`, `kelly_bps`, `inventory_pnl` bằng số nguyên `i128` | $O(1)$ | Dùng số nguyên tránh `0.1 + 0.2 != 0.3`; kiểm tra tràn số khi nhân `price * qty` |
| **Derivatives Numerics** | CRR Binomial Call & Antithetic Monte Carlo Call | $O(S^2)$ / $O(M)$ | Dùng mảng 1D cuốn ngược giảm bộ nhớ; kiểm tra điều kiện ổn định $d < e^{r\Delta t} < u$ |

### Triển khai mẫu bằng Python (Welford streaming variance + Single-pass Drawdown + OFI)

```python
from math import sqrt

class WelfordWindow:
    """Numerically stable streaming mean/variance (avoids E[X^2] - E[X]^2 cancellation)."""
    def __init__(self) -> None:
        self.n = 0
        self.mean = 0.0
        self.m2 = 0.0

    def push(self, x: float) -> None:
        self.n += 1
        delta = x - self.mean
        self.mean += delta / self.n
        self.m2 += delta * (x - self.mean)

    def std(self) -> float:
        return sqrt(self.m2 / (self.n - 1)) if self.n > 1 else 0.0


def max_drawdown(equity: list[float]) -> float:
    """Peak-to-trough drawdown in [0, 1] in a single pass."""
    peak = -float("inf")
    mdd = 0.0
    for v in equity:
        if v > peak:
            peak = v
        if peak > 0.0:
            mdd = max(mdd, (peak - v) / peak)
    return mdd


def ofi_tick(prev_bp: int, prev_bq: int, prev_ap: int, prev_aq: int,
             bp: int, bq: int, ap: int, aq: int) -> int:
    """Level-1 Order-Flow Imbalance in exact integer units."""
    bid_flow = bq if bp > prev_bp else (bq - prev_bq if bp == prev_bp else -prev_bq)
    ask_flow = -prev_aq if ap > prev_ap else (aq - prev_aq if ap == prev_ap else aq)
    return bid_flow - ask_flow
```

### Triển khai mẫu bằng Rust (Integer-safe Max Drawdown & Binary Kelly in bps)

```rust
/// Fixed-point Binary Kelly fraction in basis points [0, 10_000].
/// Inputs p_true_bps and p_mkt_bps are in [0, 10_000].
pub fn kelly_bps(p_true_bps: i64, p_mkt_bps: i64) -> i64 {
    if p_true_bps <= p_mkt_bps || p_mkt_bps >= 10_000 {
        return 0;
    }
    let num = (p_true_bps - p_mkt_bps) as i128 * 10_000;
    let den = (10_000 - p_mkt_bps) as i128;
    (num / den).clamp(0, 10_000) as i64
}
```

---

## 5. Minh họa trực quan và Mô phỏng tương tác

- [Visual Lab — Fundamental Law, DSR & Binary Kelly](../docs/visual-lab/index.html#sim=quant-factor-dsr-kelly)
- [Visual Lab — SVI Vol Smile, Greeks & Gamma Scalping](../docs/visual-lab/index.html#sim=quant-vol-surface-hedging)
- Dự án tích hợp tham khảo: [`hermes-pmxt`](https://github.com/0xharryriddle/hermes-pmxt) (plugin thị trường dự đoán cho Hermes Agent).

---

## 6. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Vì sao trong `ofi_tick`, khi `bp < prev_bp` ta lại ghi đóng góp bid bằng `-prev_bq` thay vì `bq - prev_bq`?
2. Bạn phát hiện trên hai sàn dự đoán cùng hỏi về "Lãi suất Fed tháng tới", sàn A giao dịch `YES = 0.42` còn sàn B giao dịch `NO = 0.55` (tổng `0.97`). Hãy liệt kê **ít nhất 3 kiểm tra bắt buộc** trước khi gọi đây là "arbitrage không rủi ro".
3. Trong hàm `WelfordWindow`, vì sao `self.m2 += delta * (x - self.mean)` lại ổn định hơn hẳn công thức sách giáo khoa $\sum x_i^2 - \frac{(\sum x_i)^2}{n}$ khi $x_i = 10^8 + \epsilon_i$?
