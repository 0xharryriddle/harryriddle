---
title: 118 - Capital Markets and HFT Mechanics
tags: [hft/microstructure, fintech/capital-markets]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3]
---

# Thị trường vốn và cơ chế HFT: từ tài sản đến vòng đời lệnh

## Tiên quyết và nguồn

Đọc [[111 - Money Accounting and Financial Mathematics]]. Nguồn sơ cấp [S07], [S08], [S16]–[S18], [S23], [S31]. Đây là kiến thức cơ chế; không khuyến nghị mua/bán và không có benchmark hiệu năng của repo. URL tại [[140 - Verified Source Register]].

## 1. Các lớp tài sản cần nhận diện

| Instrument | Quyền/nghĩa vụ nền | Dữ liệu/cơ chế engineer cần biết |
|---|---|---|
| Equity | Quyền lợi vốn chủ theo loại chứng khoán | Corporate actions, symbol/security ID, trading/settlement calendar |
| Bond | Cash flows theo điều kiện nợ | Coupon, maturity, accrued interest, default, day count |
| Fund/ETF | Quyền lợi trong cấu trúc quỹ | NAV, underlying holdings, trading price vs valuation |
| Futures | Nghĩa vụ theo hợp đồng tương lai | Multiplier, expiry, settlement type, margin |
| Option | Quyền của bên mua, nghĩa vụ tương ứng bên bán | Strike, expiry, exercise style, premium, assignment |
| Perpetual derivative | Hợp đồng phái sinh không có expiry định kỳ như dated futures | Funding, index/mark, margin, liquidation theo venue |

Bảng là định nghĩa nhập môn, không mô tả đủ tax/legal/valuation của từng instrument. Không áp linear futures PnL cho inverse contract nếu chưa kiểm tra settlement unit và multiplier. Corporate actions có thể làm chuỗi giá raw bị nhảy; đó không tự là return kinh tế.

Broker thực hiện trung gian; dealer giao dịch cho tài khoản mình; exchange tổ chức thị trường theo rules; CCP có thể trở thành counterparty giữa các bên; CSD/custodian giữ và quản lý quyền/record liên quan. Các vai có thể tồn tại theo cấu trúc khác nhau. [S18][S37]

## 2. Execution khác clearing và settlement

Execution xác định trade. Clearing chuẩn bị/đối chiếu và có thể net nghĩa vụ. Settlement thực hiện chuyển tiền/tài sản theo hệ thống. Khớp trong microseconds không có nghĩa chứng khoán đã được giao cuối cùng trong microseconds. [S18]

Mỹ chuyển chu kỳ chuẩn của phần lớn broker-dealer transactions thuộc phạm vi sang T+1 từ 28/05/2024: một business day, không phải cộng 24 giờ. Không suy rộng sang mọi asset/quốc gia. [S16]

Shorter settlement không loại credit/liquidity risk; nó thay đổi thời gian dành cho funding, matching và sửa lỗi. SSI (standing settlement instructions), corporate actions và holiday calendars là dữ liệu cốt lõi, không chỉ backoffice trivia.

## 3. Order book cơ bản và đơn vị

Best bid b là giá mua cao nhất đang hiển thị trong miền book; best ask a là giá bán thấp nhất. Với a≥b, spread s=a−b, midpoint m=(a+b)/2. Phải ghi rõ venue/session và trạng thái market; crossed/locked book cần giải thích, không âm thầm sửa input.

Ví dụ tự tạo: b=100,00; a=100,02; bid size q_b=300; ask size q_a=100. Spread=0,02 và midpoint=100,01 theo quote currency trên một đơn vị asset.

Một imbalance convention là I=(q_b−q_a)/(q_b+q_a), với tổng size dương; trong ví dụ I=0,5. Convention khác dùng q_b/(q_b+q_a). Tên `imbalance` chưa đủ xác định công thức; phải ghi definition.

Weighted midpoint w=(a×q_b+b×q_a)/(q_b+q_a), cho 100,015 trong ví dụ. Đây là heuristic dựa trên top-of-book. Micro-price theo Stoikov dùng giới hạn của conditional expected future mid-prices trong mô hình và assumptions cụ thể; không đồng nhất mọi cách gọi microprice với weighted midpoint. [S31]

## 4. Maker, taker và adverse selection

Passive liquidity provider có cơ hội được khớp tại quote, nhưng fill là sự kiện có điều kiện trên hành vi đối tác/thị trường. Một quote được khớp ngay trước khi giá di chuyển bất lợi có thể mất nhiều hơn spread kiếm được. Maker không “ăn chắc spread”.

Taker trả giá để được thực thi ngay theo liquidity và rules hiện có; không có bảo đảm toàn bộ size ở best displayed price. Market order không có price cap giống limit order; price protection/reject behavior phải đọc venue.

Post-trade markout cần sign convention và horizon. Ví dụ convention cho người mua: future_mid − fill_price, trước fees, measured tại horizon h. Đối với sell đảo dấu. Nó đo diễn biến sau fill theo benchmark đã chọn, không phải realized round-trip PnL.

Order flow imbalance, depth và lead-lag là features/hypotheses, không tự là edge. Phí, rebates, cancel latency, inventory và fill selection phải được kiểm định.

## 5. Matching không phải luôn FIFO

CME tài liệu hóa FIFO, pro-rata và biến thể TOP/LMM; matching gắn với sản phẩm. Trong mô hình FIFO được mô tả, một số sửa đổi như tăng quantity hoặc đổi giá làm mất priority. Không áp cho mọi amendment trên mọi venue. [S17]

| Cơ chế | Yếu tố ưu tiên | Bài toán của engineer |
|---|---|---|
| Price/time | Giá và thứ tự theo rulebook | Sequence, cancel/replace, displayed/hidden treatment |
| Pro-rata | Phân bổ theo size và quy tắc làm tròn | Allocation, minimum fill, residual handling |
| Hybrid/TOP/LMM | Kết hợp nhiều bước/quyền ưu tiên | Pin product configuration và thứ tự steps |
| Auction | Thu thập lệnh, tính giá theo phiên | Auction transitions, imbalance, indicative vs executable price |

Bảng khái niệm, không chứa thuật toán auction áp dụng cho một sàn thật. Đối với simulator, người ra đề phải chốt rõ rule set; đối với integration, venue rulebook là authority.

## 6. Cancel/fill races và FIX

`Pending Cancel` chỉ báo yêu cầu đang chờ, không phải đã hủy. `ExecType` giải thích sự kiện đang báo; `OrdStatus` mô tả trạng thái lệnh theo precedence. Một order có thể fill trong khi cancel đang pending. [S07]

Phải tách thời điểm engine khớp, cancel có hiệu lực, report được phát và client nhận. Khi phần dư đã bị hủy thì không còn residual để khớp mới theo rule; nhưng không được bỏ late reports hoặc trade correction/bust chỉ vì local status terminal. FIX có nhóm scenario cho execution corrections/cancellations. [S07]

Risk reservation không nên được giải phóng chỉ vì đã gửi cancel. Cần căn cứ về outcome và cumulative executions. Duplicate execution report không được cộng position hai lần; correction không được xử lý như một fill mới không liên kết.

## 7. Snapshot + incrementals

Binance Spot yêu cầu buffer stream, lấy snapshot, ghép update ranges, áp updates và rebuild khi gap. Quantity trong depth update là lượng mới tại price level; zero xóa level. Snapshot có giới hạn depth nên không cho biết mọi price levels ngoài phạm vi ban đầu. [S08]

Các ký hiệu `U`, `u`, `lastUpdateId` và bridge rules là riêng protocol. Bản docs được đọc có wording ở bước first-buffered-event cần kiểm tra kỹ biên. Không “sửa” rule theo trí nhớ hoặc mang Spot sang Futures. Trong project học tập, chốt contract giả lập tự nhất quán; integration thật phải đối chiếu docs/version và ghi raw fixture biên.

L2 data không cho biết tất cả individual queue positions hay hidden liquidity. Một backtester L2 có thể cần queue assumptions; không tuyên bố biết vị trí hàng đợi thật chỉ vì đã replay book đúng.

## 8. Risk là tiền đang được phép rủi ro

Pre-trade checks có thể bao gồm size/notional, price reasonableness, credit/exposure, instrument permission, account status và stale-data policy. Limits phải tính cả pending operations theo model, không chỉ filled position.

SEC Rule 15c3-5 hướng dẫn market-access controls cho broker-dealers thuộc phạm vi Mỹ, gồm pre-set thresholds, erroneous order prevention và restricted access; có review/oversight chứ không chỉ kill switch. Không gọi đây là luật toàn cầu cho mọi crypto trader. [S23]

Một price feed stale nên tác động tới risk-increasing actions theo policy. Cancel/reduce-only cũng có failure/reject semantics; thiết kế đường giảm rủi ro, không giả định gửi cancel là hết exposure.

## 9. Phân tầng và lỗi thường gặp

L0 hiểu instruments, actors, units; L1 book và vòng đời một lệnh; L2 sequencing/recovery và positions; L3 measurement, risk reservations, venue specifics; L4 đọc economics/liquidity/regulation liên ngành.

Lỗi phổ biến: dùng midpoint như executable price; cộng quantity updates thay vì thay thế; coi all makers có rebates; áp FIFO universal; nhầm cancel requested với effective cancel; giải phóng limit trước khi outcome chắc; lấy data từ một venue làm “giá toàn thị trường”.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp sổ lệnh L2, mất cân bằng top-of-book và weighted midpoint.*

```mermaid
flowchart LR
    Ord["New / Cancel / Amend"] --> ME["Matching Engine"]
    ME --> Book["Price-Time / Pro-Rata Book"]
    Book --> MD["Market Data Feed"]
    Book --> Fill["Execution Reports"]
    MD --> Strat["Quote / Liquidity Logic"]
```

![Hình tổng hợp sổ lệnh L2, mất cân bằng top-of-book và weighted midpoint.](../assets/figures/04_orderbook_imbalance_microprice.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`orderbook-amm`)](../docs/visual-lab/index.html#sim=orderbook-amm)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords và đọc sâu

“execution clearing settlement CCP CSD”, “CME matching algorithm FIFO pro rata LMM”, “FIX ExecType OrdStatus pending cancel trade correction”, “market by price market by order queue position”, “Stoikov micro-price weighted midpoint”, “adverse selection post trade markout”.

Đọc [[10 - Foundations/04 - Market Microstructure|04 - Market Microstructure]], [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics|19 - Matching Engines, Queue Priority, and Order Amend Semantics]], [[20 - Deep Dives/27 - Exchange Protocols and Connectivity|27 - Exchange Protocols and Connectivity]], [[119 - HFT Research and Performance Evidence]]. Làm PR-L1-04, PR-L3-02 tại [[131 - Practice Problems by Level]].
