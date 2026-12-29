---
title: 140 - Verified Source Register
tags: [research/sources, research/verification]
aliases: []
created: 2026-09-15
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Sổ nguồn và phạm vi kiểm chứng

Truy xuất/đối chiếu qua ba đợt tách biệt (UTC+07): đợt nền & mở rộng fintech 14–15/09/2026 (109 nguồn trong `source-checks.json`), đợt Rust foundations-to-systems 17/10/2026 (19 nguồn `S116`–`S134` trong `source-checks-rust-2026-10-17.json`), và đợt mở rộng **Harry Learn Everything** 17/12/2026 (89 nguồn `S135`–`S223` trong `source-checks-master-2026-12-17.json`), tổng **217 nguồn đã đăng ký**. Các entry ghi chính xác nguồn hỗ trợ điều gì, ở mục nào, và điều gì chưa được chứng minh. Đây không phải xác nhận mọi câu trong vault cũ hay mọi luật hiện hành đều đúng.

## Cách hiểu bằng chứng

- Source verified: đã truy xuất nội dung và đối chiếu claim với đoạn cụ thể, không chỉ tìm thấy URL.
- Metadata-only / announcement / publisher preview được ghi riêng; không nâng thành đọc toàn văn.
- Engineering synthesis: thiết kế/invariants/teaching decisions do giáo trình đề xuất, không gán nguyên cho vendor.
- Synthetic/derived: số minh họa hoặc công thức có assumptions; số học được kiểm tra bằng script, không phải dữ liệu thực nghiệm.
- `status: review`: kiến thức đã có nguồn theo phạm vi này nhưng cần tiếp tục cập nhật và review; không phải production-ready certification.

Phần notes mới dùng IDs trong ngoặc vuông, ví dụ [S02]. IDs không liên tục là chủ ý (`S20, S61, S62, S73, S76, S78` bị bỏ qua từ các lượt kiểm lịch sử như landing-page discovery không thêm bằng chứng độc lập, không dùng làm citation). Không suy số lượng từ ID lớn nhất.

Sổ máy đọc được: `sources.json` cùng thư mục. Nó chứa short evidence excerpts, không sao chép toàn bộ papers/docs. Verifier chỉ kiểm tra cấu trúc/ID/link/quote coverage đã ghi, không tự chứng minh chân lý nội dung.

Kết quả truy xuất từng đợt được lưu tách biệt ở ba snapshot: `source-checks.json` (15/09/2026, 109/109 trích đoạn khớp), `source-checks-rust-2026-10-17.json` (17/10/2026, 19/19 trích đoạn khớp) và `source-checks-master-2026-12-17.json` (17/12/2026, 89/89 trích đoạn khớp); mỗi snapshot gắn mã băm tập con `source_rows_sha256` và `snapshot_sha256` trong `curriculum.json` mà không viết lại lịch sử các đợt trước. Đây là kiểm tra sự tồn tại của trích đoạn trong nội dung đã truy xuất, không phải chứng minh mọi claim trong vault hay applicability pháp lý. `bash verify.sh` chỉ kiểm binding/structure của các record, không thực hiện lượt online mới.

Đợt nhập `my-os` ngày 2026-10-17 được ghi riêng tại [[142 - my-os Knowledge Integration]] và `my-os-import.json`: đây là source-tree provenance/hash/navigation, không phải nguồn primary mới hoặc chứng nhận nội dung upstream. Không đổi IDs, `sources.json` hay các snapshot `source-checks*.json` để gộp imported notes vào 217 nguồn này.

## S01 — Principles for financial market infrastructures

Tổ chức/tác giả: CPSS–IOSCO / BIS.

URL: https://www.bis.org/publications/principles-financial-market-infrastructures.pdf

Mục/phiên bản đã đọc: 2012, Principle 8; applicability introduction.

Đoạn bằng chứng ngắn: “An FMI’s rules and procedures should clearly define the point at which settlement is final.”

Hỗ trợ: FMI finality phải được định nghĩa bởi rules/procedures; PFMI có phạm vi các FMI liên quan.

Giới hạn: Không là nghĩa vụ mặc định mọi app; không chứng nhận tuân thủ.

## S02 — Idempotent requests

Tổ chức/tác giả: Stripe.

URL: https://docs.stripe.com/api/idempotent_requests

Mục/phiên bản đã đọc: Idempotent requests: execution, retention, parameters.

Đoạn bằng chứng ngắn: “Subsequent requests with the same key return the same result, including `500` errors.”

Hỗ trợ: Cùng key lưu/trả lại kết quả theo execution boundary; có pruning và payload conflict.

Giới hạn: Vendor/API-specific; chưa chạy integration.

## S03 — Receive Stripe events in your webhook endpoint

Tổ chức/tác giả: Stripe.

URL: https://docs.stripe.com/webhooks

Mục/phiên bản đã đọc: Event ordering; Handle duplicate events; raw body.

Đoạn bằng chứng ngắn: “Stripe doesn’t guarantee the delivery of events in the order that they’re generated.”

Hỗ trợ: Events có thể duplicate/out-of-order; signature cần raw body.

Giới hạn: Không phải exactly-once effect; retry/version theo Stripe.

## S04 — Financial Accounting

Tổ chức/tác giả: TigerBeetle.

URL: https://docs.tigerbeetle.com/coding/financial-accounting/

Mục/phiên bản đã đọc: Account types; debits and credits; double-entry.

Đoạn bằng chứng ngắn: “Assets and expenses are increased with debits, decreased with credits”

Hỗ trợ: Debit/credit tăng giảm tùy account type và perspective.

Giới hạn: Vendor explanation; không thay VAS/IFRS; journal không giới hạn hai lines.

## S05 — Transaction Isolation

Tổ chức/tác giả: PostgreSQL.

URL: https://www.postgresql.org/docs/current/transaction-iso.html

Mục/phiên bản đã đọc: 13.2 Read Committed, Repeatable Read, Serializable.

Đoạn bằng chứng ngắn: “retry the whole transaction from the beginning”

Hỗ trợ: Isolation levels khác nhau; serialization failure cần retry transaction.

Giới hạn: URL current thay đổi; kiểm tra phiên bản dùng thật. Không benchmark.

## S06 — About ISO 20022

Tổ chức/tác giả: ISO 20022 Registration Authority.

URL: https://www.iso20022.org/about-iso-20022

Mục/phiên bản đã đọc: About ISO 20022: methodology, dictionary, syntax.

Đoạn bằng chứng ngắn: “a central dictionary of business items used in financial communications”

Hỗ trợ: Chuẩn message modelling/business semantics, không tự là payment rail.

Giới hạn: Đọc overview, không toàn bộ tiêu chuẩn/usage guidelines.

## S07 — Order State Changes

Tổ chức/tác giả: FIX Trading Community.

URL: https://www.fixtrading.org/online-specification/order-state-changes/

Mục/phiên bản đã đọc: Order State Precedences; cancellations; execution corrections.

Đoạn bằng chứng ngắn: “DOES NOT INDICATE THAT THE ORDER HAS BEEN CANCELED.”

Hỗ trợ: Pending Cancel khác canceled; ExecType/OrdStatus và execution corrections cần tách.

Giới hạn: Đọc HTML và scope scenario; không suy reordered delivery trong cùng session.

## S08 — WebSocket Streams for Binance Spot

Tổ chức/tác giả: Binance.

URL: https://raw.githubusercontent.com/binance/binance-spot-api-docs/master/web-socket-streams.md

Mục/phiên bản đã đọc: How to manage a local order book correctly.

Đoạn bằng chứng ngắn: “Discard your local order book and restart the process from the beginning.”

Hỗ trợ: Buffer/snapshot/update ranges; gap rebuild; absolute quantities, zero delete; limited depth.

Giới hạn: Spot-only; master mutable; wording bridge cần kiểm tra biên, không suy Futures.

## S09 — Timestamping

Tổ chức/tác giả: Linux kernel project.

URL: https://docs.kernel.org/networking/timestamping.html

Mục/phiên bản đã đọc: 1.3; 1.4; 2.1 SCM_TIMESTAMPING.

Đoạn bằng chứng ngắn: “completion timestamps reflect the timing of the report and not actual tx time.”

Hỗ trợ: Timestamp sources/boundaries khác nhau; PHC cần conversion/sync.

Giới hạn: Tài liệu interface không chứng minh accuracy hoặc latency của máy.

## S10 — How Payment Intents and Setup Intents work

Tổ chức/tác giả: Stripe.

URL: https://docs.stripe.com/payments/paymentintents/lifecycle

Mục/phiên bản đã đọc: Lifecycle table.

Đoạn bằng chứng ngắn: “A PaymentIntent with a `succeeded` status means that the corresponding payment flow is complete.”

Hỗ trợ: PaymentIntent flow khác SetupIntent; succeeded nghĩa flow tương ứng complete.

Giới hạn: Không chứng minh bank payout/legal finality.

## S11 — Place a hold on a payment method

Tổ chức/tác giả: Stripe.

URL: https://docs.stripe.com/payments/place-a-hold-on-a-payment-method

Mục/phiên bản đã đọc: Authorization expiry; limitations; partial capture.

Đoạn bằng chứng ngắn: “You need to capture the funds before the authorization expires.”

Hỗ trợ: Separate auth/capture tùy method; expiry/capture capability không universal.

Giới hạn: Không hard-code durations cho mọi card/method; chưa chạy API.

## S12 — Payout reconciliation report

Tổ chức/tác giả: Stripe.

URL: https://docs.stripe.com/reports/payout-reconciliation

Mục/phiên bản đã đọc: Automatic payouts; instant/manual limitation.

Đoạn bằng chứng ngắn: “Reconcile each payout with the batch of transactions it settles.”

Hỗ trợ: Payout có batch transactions; report có giới hạn theo payout mode.

Giới hạn: Không tự mapping instant/manual payout thành constituent transactions.

## S13 — Two-Phase Transfers

Tổ chức/tác giả: TigerBeetle.

URL: https://docs.tigerbeetle.com/coding/two-phase-transfers/

Mục/phiên bản đã đọc: Reserve; resolve; all transfers immutable; client version note.

Đoạn bằng chứng ngắn: “A pending transfer can only be posted or voided once.”

Hỗ trợ: Pending reserve rồi post/void/expire; immutable transfers; chỉ resolve một lần.

Giới hạn: Không phải atomic commit với external bank; API semantics có version split 0.16.0.

## S14 — FAPI 2.0 Security Profile

Tổ chức/tác giả: OpenID Foundation.

URL: https://openid.net/specs/fapi-security-profile-2_0-final.html

Mục/phiên bản đã đọc: Final 2025; Scope; security profile.

Đoạn bằng chứng ngắn: “This document specifies the process for a client to obtain sender-constrained tokens”

Hỗ trợ: High-security OAuth profile, confidential clients và sender-constrained tokens.

Giới hạn: Attacker-model assumptions; có OAuth không bằng certified FAPI.

## S15 — Just Published: PCI DSS v4.0.1

Tổ chức/tác giả: PCI Security Standards Council.

URL: https://blog.pcisecuritystandards.org/just-published-pci-dss-v4-0-1

Mục/phiên bản đã đọc: 11 June 2024; version/retirement FAQ.

Đoạn bằng chứng ngắn: “There are no additional or deleted requirements in this revision.”

Hỗ trợ: Bản sửa giới hạn; không thêm/bớt requirements; mốc 31/03/2025 không lùi.

Giới hạn: Chỉ đọc announcement; standard sau license gate chưa đọc; không compliance claim.

## S16 — SEC Chair Gensler Statement on Upcoming Implementation of T+1 Settlement Cycle

Tổ chức/tác giả: SEC.

URL: https://www.sec.gov/newsroom/press-releases/2024-62

Mục/phiên bản đã đọc: 21 May 2024; transition 28 May 2024.

Đoạn bằng chứng ngắn: “for most broker-dealer transactions”

Hỗ trợ: Most scoped US broker-dealer transactions chuyển T+1 business day.

Giới hạn: Không áp cho tất cả assets hoặc quốc gia; announcement về transition.

## S17 — Supported Matching Algorithms

Tổ chức/tác giả: CME Group.

URL: https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/457218479/Supported+Matching+Algorithms

Mục/phiên bản đã đọc: FIFO; Pro-Rata; TOP/LMM; configurable.

Đoạn bằng chứng ngắn: “The FIFO algorithm uses price and time as the only criteria for filling an order.”

Hỗ trợ: Matching có FIFO, pro-rata và variants; amendment priority theo rules.

Giới hạn: Product-specific; wiki không thay product config/rulebook hiện hành.

## S18 — A glossary of terms used in payments and settlement systems

Tổ chức/tác giả: CPMI / BIS.

URL: https://www.bis.org/cpmi/glossary.pdf

Mục/phiên bản đã đọc: Clearing; final settlement; bank money; liquidity/credit; reconciliation.

Đoạn bằng chứng ngắn: “A procedure to verify that two sets of records issued by two different entities match.”

Hỗ trợ: Định nghĩa infrastructure/actors/risk/settlement để học.

Giới hạn: Glossary không cung cấp applicability luật Việt Nam.

## S19 — The Probability of Backtest Overfitting

Tổ chức/tác giả: Bailey, Borwein, López de Prado, Zhu.

URL: https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf

Mục/phiên bản đã đọc: February 2015; introduction and CSCV.

Đoạn bằng chứng ngắn: “a combinatorially symmetric cross-validation”

Hỗ trợ: PBO/CSCV nghiên cứu overfitting do selection trong investment backtests.

Giới hạn: Không sửa dữ liệu/fill model sai; không tái lập empirical study ở repo.

## S21 — Principles for the management of credit risk

Tổ chức/tác giả: Basel Committee / BIS.

URL: https://www.bis.org/publications/202504-guidelines-principles-management-credit-risk.pdf

Mục/phiên bản đã đọc: April 2025; credit granting, administration/monitoring.

Đoạn bằng chứng ngắn: “Banks must operate within sound, well-defined credit-granting criteria.”

Hỗ trợ: Lending cần criteria, approvals, administration và monitoring, không chỉ scoring.

Giới hạn: Guidance ngân hàng; không thay luật tín dụng/VAS/IFRS.

## S22 — Nghị định 52/2024/NĐ-CP

Tổ chức/tác giả: Chính phủ Việt Nam / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-52-2024-nd-cp-41938.htm

Mục/phiên bản đã đọc: Bản gốc; Điều 6, Điều 22; metadata hiệu lực 01/07/2024.

Đoạn bằng chứng ngắn: “Ví điện tử, thẻ trả trước là phương tiện lưu trữ tiền điện tử.”

Hỗ trợ: Ví điện tử và bảo đảm số dư; dịch vụ/điều kiện trung gian thanh toán.

Giới hạn: Đọc PDF linked trực tiếp, không chỉ landing; chưa toàn chuỗi sửa đổi.

## S23 — Rule 15c3-5 — A Small Entity Compliance Guide

Tổ chức/tác giả: SEC.

URL: https://www.sec.gov/files/rules/final/2010/34-63241-secg.htm

Mục/phiên bản đã đọc: Controls; exclusive control; regular review.

Đoạn bằng chứng ngắn: “prevent the entry of orders that exceed appropriate pre-set credit or capital thresholds”

Hỗ trợ: Market-access risk controls cho broker-dealers thuộc scope Mỹ.

Giới hạn: Guide không áp universal cho crypto/fintech; đọc exceptions.

## S24 — The Statistics of Sharpe Ratios

Tổ chức/tác giả: Andrew W. Lo; Financial Analysts Journal.

URL: https://www.tandfonline.com/doi/abs/10.2469/faj.v58.n4.2453

Mục/phiên bản đã đọc: 2002; abstract and publisher preview.

Đoạn bằng chứng ngắn: “monthly Sharpe ratios cannot be annualized by multiplying by √12 except under very special circumstances”

Hỗ trợ: Serial correlation/statistical assumptions ảnh hưởng annualization và estimation.

Giới hạn: Đọc preview/abstract, không full proofs; không dùng empirical percentage làm correction factor.

## S25 — The FATF Recommendations

Tổ chức/tác giả: FATF.

URL: https://www.fatf-gafi.org/content/dam/fatf-gafi/recommendations/FATF%20Recommendations%202012.pdf.coredownload.inline.pdf

Mục/phiên bản đã đọc: Bản extracted ghi Updated October 2025; R1,10,11,17,20,21.

Đoạn bằng chứng ngắn: “Updated October 2025”

Hỗ trợ: Risk-based AML/CFT, CDD, records, third-party reliance/reporting/confidentiality.

Giới hạn: Không gọi latest: S40 báo update June 2026; chưa áp luật nội địa.

## S26 — Nghị định 94/2025/NĐ-CP

Tổ chức/tác giả: Chính phủ Việt Nam / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-94-2025-nd-cp-44816.htm

Mục/phiên bản đã đọc: Bản gốc; Điều 1,5,6; metadata hiệu lực 01/07/2025.

Đoạn bằng chứng ngắn: “không được thực hiện thử nghiệm xuyên biên giới”

Hỗ trợ: Sandbox scoring/Open API/P2P, không đồng nghĩa điều kiện kinh doanh; phạm vi giới hạn.

Giới hạn: Đọc PDF; thủ tục cần cập nhật S38; không legal authorization.

## S27 — Luật Phòng, chống rửa tiền 14/2022/QH15

Tổ chức/tác giả: Quốc hội Việt Nam / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/luat-so-14-2022-qh15-38303.htm

Mục/phiên bản đã đọc: Bản gốc; Điều 13–15,66.

Đoạn bằng chứng ngắn: “Đối tượng báo cáo phải chịu trách nhiệm về kết quả nhận biết khách hàng của bên thứ ba.”

Hỗ trợ: Reporting entity vẫn chịu trách nhiệm KYC qua bên thứ ba.

Giới hạn: Hiệu lực gốc 01/03/2023 có ngoại lệ Điều66(2); S39 cần theo dõi.

## S28 — Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15

Tổ chức/tác giả: Quốc hội Việt Nam / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/luat-so-91-2025-qh15-45578.htm

Mục/phiên bản đã đọc: Bản gốc; Điều 9,19,39; hiệu lực 01/01/2026.

Đoạn bằng chứng ngắn: “Sự im lặng hoặc không phản hồi không được coi là sự đồng ý.”

Hỗ trợ: Consent không suy từ im lặng; exceptions và transitional provisions tồn tại.

Giới hạn: Không áp một căn cứ consent cho mọi processing; cần applicability review.

## S29 — Nghị định 356/2025/NĐ-CP

Tổ chức/tác giả: Chính phủ Việt Nam / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-356-2025-nd-cp-468371.htm

Mục/phiên bản đã đọc: Điều 4,8,42; hiệu lực gốc 01/01/2026.

Đoạn bằng chứng ngắn: “ghi lại nhật ký toàn bộ hoạt động xử lý dữ liệu cá nhân.”

Hỗ trợ: Dữ liệu tài chính nhạy cảm; yêu cầu xử lý theo scope; NĐ13 hết hiệu lực theo Điều42.

Giới hạn: Đọc bản gốc, cùng chuyển tiếp Luật91; chưa rà toàn chuỗi sửa đổi.

## S30 — Guidance on credit risk and accounting for expected credit losses

Tổ chức/tác giả: Basel Committee / BIS.

URL: https://www.bis.org/publications/201512-guidelines-guidance-credit-risk-and-accounting-expected-credit-losses.pdf

Mục/phiên bản đã đọc: December 2015; Principles 5–7.

Đoạn bằng chứng ngắn: “A bank should have policies and procedures in place to appropriately validate models”

Hỗ trợ: ECL cần validation và reasonable/supportable forward-looking information.

Giới hạn: Không triển khai IFRS9 hoặc capital adequacy chỉ bằng PD×LGD×EAD.

## S31 — The Micro-Price

Tổ chức/tác giả: Sasha Stoikov; author slides hosted at Imperial College.

URL: https://www.ma.imperial.ac.uk/~ajacquie/Gatheral60/Slides/Gatheral60%20-%20Stoikov.pdf

Mục/phiên bản đã đọc: Weighted mid-price; Micro-price definition; Assumptions; Summary.

Đoạn bằng chứng ngắn: “Have defined the micro-price as the expected mid-price in the distant future”

Hỗ trợ: Weighted midpoint heuristic khác conditional-expectation micro-price model.

Giới hạn: Đọc PDF text bằng pdftotext; không nhận toàn bộ numerical examples do extraction có lỗi; không empirical reproduction.

## S32 — The Deflated Sharpe Ratio: Correcting for Selection Bias, Backtest Overfitting and Non-Normality

Tổ chức/tác giả: David H. Bailey, Marcos López de Prado.

URL: https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf

Mục/phiên bản đã đọc: Multiple testing; selection bias; DSR.

Đoạn bằng chứng ngắn: “Not controlling for the number of trials involved in a particular discovery leads to over-optimistic performance expectations.”

Hỗ trợ: Trial count/selection và nonnormality ảnh hưởng reported performance.

Giới hạn: Không alpha certification; correlated trials cần assumptions, không chạy reproduction.

## S33 — clock_getres(2) — Linux manual page

Tổ chức/tác giả: Linux man-pages project.

URL: https://man7.org/linux/man-pages/man2/clock_getres.2.html

Mục/phiên bản đã đọc: CLOCK_REALTIME, MONOTONIC, RAW, BOOTTIME; resolution.

Đoạn bằng chứng ngắn: “The resolution of clocks depends on the implementation”

Hỗ trợ: Clock semantics/resolution khác nhau; ns representation không chứng minh accuracy.

Giới hạn: Linux API reference, không đo clock hay Rust Instant trên máy.

## S34 — Account Information Consent

Tổ chức/tác giả: Open Banking Standards UK.

URL: https://standards.openbanking.org.uk/customer-experience-guidelines/account-information-services/account-information-consent/latest/

Mục/phiên bản đã đọc: Page displays 18 Mar 2026; User Journey and wireframe requirements.

Đoạn bằng chứng ngắn: “only the information required for the provision of their account information service”

Hỗ trợ: Consent purpose/data scope/expiry tách authentication tại ASPSP.

Giới hạn: UK-specific; mutable latest URL, không copy periods sang VN.

## S35 — Numeric Types

Tổ chức/tác giả: PostgreSQL 18.

URL: https://www.postgresql.org/docs/18/datatype-numeric.html

Mục/phiên bản đã đọc: 8.1.2 arbitrary precision; 8.1.3 floating point.

Đoạn bằng chứng ngắn: “It is especially recommended for storing monetary amounts and other quantities where exactness is required.”

Hỗ trợ: numeric cho monetary exactness; declared scale vẫn có rounding.

Giới hạn: Pinned docs 18; không chọn database hoặc benchmark hiệu năng từ documentation.

## S36 — Visa Annual Report 2025

Tổ chức/tác giả: Visa; filed with SEC.

URL: https://www.sec.gov/Archives/edgar/data/1403161/000130817925000637/v014524-ars.pdf

Mục/phiên bản đã đọc: FY2025; Our Core Business, interchange/MDR description.

Đoạn bằng chứng ngắn: “Generally, IRFs are paid by acquirers to issuers.”

Hỗ trợ: Network fees khác interchange; IRFs generally acquirer→issuer; Visa không issuer/lender.

Giới hạn: Company self-disclosure, không mọi networks; không lấy vendor performance claims làm measurement.

## S37 — JPMorgan Chase 2025 Form 10-K

Tổ chức/tác giả: JPMorgan Chase & Co..

URL: https://www.jpmorganchase.com/content/dam/jpmc/jpmorgan-chase-and-co/investor-relations/documents/quarterly-earnings/2025/4th-quarter/corp-10k-2025.pdf

Mục/phiên bản đã đọc: FY2025; Notes 6,7; brokerage commissions and interest.

Đoạn bằng chứng ngắn: “Brokerage commissions are collected and recognized as revenue upon occurrence of the client transaction.”

Hỗ trợ: Brokerage commission khác giá trị giao dịch; interest/noninterest revenue/expense phân biệt.

Giới hạn: Đọc full text direct PDF selected sections; company accounting policy, không chuẩn mọi broker.

## S38 — Thông tư 19/2026/TT-NHNN

Tổ chức/tác giả: Ngân hàng Nhà nước / Công báo.

URL: https://congbao.chinhphu.vn/van-ban/thong-tu-so-19-2026-tt-nhnn-469604.htm

Mục/phiên bản đã đọc: METADATA ONLY; ban hành 19/05/2026, hiệu lực 30/06/2026.

Đoạn bằng chứng ngắn: “Hiệu lực: 30/06/2026”

Hỗ trợ: Có văn bản phân cấp thủ tục theo NĐ94 với các mốc được trang ghi.

Giới hạn: Không dùng để xác nhận chi tiết thẩm quyền; cần đọc PDF trước áp dụng.

## S39 — Công bố Lệnh của Chủ tịch nước về 15 luật

Tổ chức/tác giả: Cổng Thông tin điện tử Chính phủ.

URL: https://xaydungchinhsach.chinhphu.vn/cong-bo-lenh-cua-chu-tich-nuoc-ve-15-luat-119260910164935188.htm

Mục/phiên bản đã đọc: 10 Sep 2026; sửa luật ngân hàng/PCRT/TCTD.

Đoạn bằng chứng ngắn: “có hiệu lực thi hành từ ngày 1/12/2026.”

Hỗ trợ: Bản tin chính thức báo luật sửa đổi có hiệu lực 01/12/2026.

Giới hạn: ANNOUNCEMENT ONLY; chưa xác minh số hiệu/toàn văn sửa đổi, không áp dụng sớm.

## S40 — FATF Recommendations — Updated June 2026

Tổ chức/tác giả: OJK (Indonesia financial regulator).

URL: https://ojk.go.id/apu-ppt/id/berita-dan-kegiatan/publikasi/Pages/FATF-Recommendations---Updated-June-2026.aspx

Mục/phiên bản đã đọc: Juni 2026 update table.

Đoạn bằng chứng ngắn: “Revisi Interpretive Notes pada Rekomendasi 6”

Hỗ trợ: Freshness signal cho Interpretive Note R6, bác nhãn latest của PDF10/2025.

Giới hạn: REGULATOR UPDATE NOTICE; không thay full FATF text hay luật Việt Nam.

## S41 — Confidence Limits for the Mean

Tổ chức/tác giả: NIST/SEMATECH e-Handbook.

URL: https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm

Mục/phiên bản đã đọc: 1.3.5.2; CI interpretation and mean interval.

Đoạn bằng chứng ngắn: “the level of confidence is associated with the method of calculating the interval.”

Hỗ trợ: CI biểu diễn uncertainty qua coverage của phương pháp dưới assumptions; không gán xác suất trực tiếp cho parameter cố định trong interval đã quan sát.

Giới hạn: Không chứng minh financial observations thật có IID/normal assumptions.

## S42 — Autocorrelation

Tổ chức/tác giả: NIST/SEMATECH e-Handbook.

URL: https://www.itl.nist.gov/div898/handbook/eda/section3/eda35c.htm

Mục/phiên bản đã đọc: 1.3.5.12; definition and time-spacing assumption.

Đoạn bằng chứng ngắn: “the assumption is that the observations are equi-spaced.”

Hỗ trợ: Autocorrelation so cùng biến ở lags; định nghĩa được trình bày có assumption về spacing.

Giới hạn: Event arrivals trong thị trường không tự cách đều theo physical time hoặc độc lập.

## S43 — Binomial Distribution

Tổ chức/tác giả: NIST/SEMATECH e-Handbook.

URL: https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm

Mục/phiên bản đã đọc: 1.3.6.6.18; PMF and common statistics.

Đoạn bằng chứng ngắn: “The binomial distribution assumes that p is fixed for all trials.”

Hỗ trợ: Binomial model có fixed probability và model assumptions; mean/variance không được áp vô điều kiện.

Giới hạn: Không chứng minh failures thực tế là independent trials có cùng probability.

## Các đường truy xuất thất bại và cách xử lý

BIS URLs cũ có thể redirect sang landing, nên đã theo PDF mới. Trang văn bản chính phủ có lúc chỉ trả footer, nên đã tải PDF Công báo và đọc text các điều được dẫn. Một số PDFs bị extractor cắt sớm; với claim ngoài cửa sổ đã dùng direct PDF/pdftotext, không lấy việc title khớp làm bằng chứng. Stoikov có lỗi extraction ở số ví dụ: chỉ dùng định nghĩa/model distinction; công thức minh họa mới dùng dữ liệu riêng đã tính lại.

PCI standard sau license gate chưa đọc: chỉ dùng announcement S15, không checklist compliance. Adyen landing page không đủ để kiểm lại claims annual-report trong lượt parent, nên không dùng các claims đặc thù Adyen làm căn cứ giáo trình. FATF chỉ lấy được bản October2025 qua extractor: giữ date và freshness warning S40.

Không truy cập private exchange/account APIs, không giao dịch, không reproduce financial strategy/credit model benchmarks. Subagent findings được dùng như đầu mối; các citations được parent đối chiếu lại nội dung trước đưa vào sổ.

Đọc [[141 - Coverage Gaps and Knowledge Corrections]] để biết scope còn thiếu; [[106 - Learning Loop and Search Keywords]] để tự tra; [[100 - Fintech and HFT Learning Path]] để học theo level.

## Nguồn mở rộng theo miền

Bổ sung nguồn cơ chế và tài liệu lịch sử/cập nhật riêng. IFRS2021 không được gán là consolidated2026; ICC/OCC/FSI overview giữ đúng phạm vi. S106–S108/S110 dùng signed PDF đọc phần hỗ trợ, không metadata-only.

## S44 — Money creation in the modern economy

Tổ chức/tác giả: Bank of England.

URL: https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/2014/money-creation-in-the-modern-economy.pdf

Mục/phiên bản đã đọc: 2014 Q1; Money creation; Limits to broad money creation.

Đoạn bằng chứng ngắn: “the act of lending creates deposits”

Hỗ trợ: Bank lending creates deposits subject to profitability, risk, regulatory and monetary-policy constraints.

Giới hạn: UK explanatory article, not fintech permission to issue deposits.

## S45 — Interest rate risk in the banking book

Tổ chức/tác giả: BCBS / BIS.

URL: https://www.bis.org/bcbs/publ/d368.pdf

Mục/phiên bản đã đọc: April2016; introduction and principles, earnings/economic-value and option risk.

Đoạn bằng chứng ngắn: “Basis risk describes the impact of relative changes in interest rates”

Hỗ trợ: IRRBB includes earnings and economic-value effects with gap, basis and option risk.

Giới hạn: Historical standard integrated into consolidated framework; not current local reporting implementation.

## S46 — About the FedNow Service

Tổ chức/tác giả: Federal Reserve Financial Services.

URL: https://www.frbservices.org/financial-services/fednow/about.html

Mục/phiên bản đã đọc: About page; eligibility and availability.

Đoạn bằng chứng ngắn: “eligible depository institutions”

Hỗ trợ: FedNow infrastructure lets eligible depository institutions offer instant payments.

Giới hạn: Service overview, not operational rulebook or app eligibility certification.

## S47 — Fedwire Funds Service

Tổ chức/tác giả: Federal Reserve Financial Services.

URL: https://www.frbservices.org/financial-services/wires

Mục/phiên bản đã đọc: Processed message IDs; investigations; returns FAQ.

Đoạn bằng chứng ngắn: “All successfully processed messages will contain the Input Message Accountability Data”

Hỗ trợ: Processed messages carry IMAD/OMAD; investigation and return requests have distinct messages.

Giới hạn: Overview/API-scoped; not proof beneficiary credited or return confirmed.

## S48 — Uncovering FX settlement risk: new measures from the 2025 BIS Triennial Survey

Tổ chức/tác giả: BIS.

URL: https://www.bis.org/publ/qtrpdf/r_qt2606c.pdf

Mục/phiên bản đã đọc: Quarterly Review June2026; settlement-risk/PvP mechanism.

Đoạn bằng chứng ngắn: “Foreign exchange settlement risk is the risk that one party to a currency trade fails to deliver the currency owed.”

Hỗ trợ: FX principal settlement risk differs from liquidity/replacement risks; PvP links currency legs.

Giới hạn: Survey scope2025; no survey totals used as current market sizing or measurements here.

## S49 — International Standard Banking Practice - ISBP

Tổ chức/tác giả: ICC Academy.

URL: https://academy.iccwbo.org/trade-finance/e-books/international-standard-banking-practice-isbp/

Mục/phiên bản đã đọc: eBook Summary, scope with UCP600.

Đoạn bằng chứng ngắn: “documentary credits that are subject to UCP 600”

Hỗ trợ: ISBP supports document preparation/examination for credits subject to UCP600.

Giới hạn: Read overview content, not purchased full ISBP/UCP rulebook.

## S50 — Fixed-Income Bond Valuation: Prices and Yields

Tổ chức/tác giả: CFA Institute.

URL: https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/fixed-income-bond-valuation-prices-and-yields

Mục/phiên bản đã đọc: 2026 L1; Overview, YTM assumptions, clean/dirty.

Đoạn bằng chứng ngắn: “The YTM is the single interest rate that equates the present value of future cash flows to the price of the bond.”

Hỗ trợ: Bond valuation uses cash flows/discounting; YTM realized return has reinvestment/payment/holding assumptions.

Giới hạn: Educational reading, not executable quotes or default model.

## S51 — Principles of Asset Allocation

Tổ chức/tác giả: CFA Institute.

URL: https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/principles-asset-allocation

Mục/phiên bản đã đọc: 2026 L3; asset-only/liability-relative/goals-based allocation; limitations.

Đoạn bằng chứng ngắn: “The first step is the asset allocation decision”

Hỗ trợ: Asset allocation turns objectives/constraints into portfolios; optimization is sensitive to estimates.

Giới hạn: No suitability certification or portfolio recommendation.

## S52 — Options Disclosure Document

Tổ chức/tác giả: OCC.

URL: https://www.theocc.com/company-information/documents-and-archives/options-disclosure-document

Mục/phiên bản đã đọc: ODD introduction.

Đoạn bằng chứng ngắn: “It explains the characteristics and risks of exchange traded options.”

Hỗ trợ: Options require understanding characteristics/risks and contract-specific disclosures.

Giới hạn: Overview only; not full ODD/assignment rulebook verification.

## S53 — IFRS9 Financial Instruments — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/

Mục/phiên bản đã đọc: History;2014 impairment and2024 amendments.

Đoạn bằng chứng ngắn: “the assessment of the contractual cash flow characteristics of financial assets”

Hỗ trợ: IFRS9 history includes ECL and later classification/measurement amendments.

Giới hạn: Metadata/history only; detailed rules sourced separately to Issued2021 PDF S86.

## S54 — IFRS15 Revenue from Contracts with Customers — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/

Mục/phiên bản đã đọc: History and2016 clarifications.

Đoạn bằng chứng ngắn: “IFRS 15 provides a comprehensive framework for recognising revenue from contracts with customers.”

Hỗ trợ: IFRS15 replaced previous revenue standards and received clarifications.

Giới hạn: History, not full text; S87 supplies historical detailed sections.

## S55 — IFRS17 Insurance Contracts — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ifrs-17-insurance-contracts/

Mục/phiên bản đã đọc: History;2017 issue/2020 amendments.

Đoạn bằng chứng ngắn: “IFRS 17 replaces IFRS 4”

Hỗ trợ: IFRS17 replaced IFRS4 with recognition/measurement/presentation/disclosure principles.

Giới hạn: History only; S88 is detailed Issued2021 reading, not consolidated2026.

## S56 — IAS21 The Effects of Changes in Foreign Exchange Rates — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ias-21-the-effects-of-changes-in-foreign-exchange-rates/

Mục/phiên bản đã đọc: History;2023 Lack of Exchangeability amendment.

Đoạn bằng chứng ngắn: “Lack of Exchangeability”

Hỗ trợ: Currency exchangeability amendment changes applicable analysis.

Giới hạn: History not full amended text; historical monetary-item rules in S89.

## S57 — IAS7 Statement of Cash Flows — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ias-7-statement-of-cash-flows/

Mục/phiên bản đã đọc: History;2023 supplier finance and2024 IFRS18 consequential changes.

Đoạn bằng chứng ngắn: “additional disclosures about its supplier finance arrangements”

Hỗ trợ: IAS7 history includes reporting/presentation changes needing adoption-period review.

Giới hạn: History not complete current standard.

## S58 — Principles for Operational Resilience

Tổ chức/tác giả: BCBS / BIS.

URL: https://www.bis.org/bcbs/publ/d516.pdf

Mục/phiên bản đã đọc: March2021; definition and Principles3–7.

Đoạn bằng chứng ngắn: “ability of a bank to deliver critical operations through disruption”

Hỗ trợ: Critical-operations delivery through disruption requires dependency mapping/tests/recovery.

Giới hạn: Banking guidance; not fintech legal certification or executed recovery.

## S59 — Regulation E §1005.30 Remittance transfer definitions

Tổ chức/tác giả: CFPB.

URL: https://www.consumerfinance.gov/rules-policy/regulations/1005/30/

Mục/phiên bản đã đọc: US Regulation E subpart B; definitions/exclusions.

Đoạn bằng chứng ngắn: “primarily for personal, family, or household purposes”

Hỗ trợ: Remittance obligations depend sender/provider/transfer definitions.

Giới hạn: US actor/activity scope, not Vietnamese law.

## S60 — Corporate Actions Processing

Tổ chức/tác giả: DTCC.

URL: https://www.dtcc.com/settlement-and-asset-services/corporate-actions-processing

Mục/phiên bản đã đọc: DTC service description.

Đoạn bằng chứng ngắn: “including distributions, redemptions, and reorganizations”

Hỗ trợ: Corporate action processing includes entitlements, instructions and allocation/reporting.

Giới hạn: Short overview, not all event/date rules.

## S63 — ERC-20: Token Standard

Tổ chức/tác giả: Ethereum EIP authors.

URL: https://eips.ethereum.org/EIPS/eip-20

Mục/phiên bản đã đọc: Specification methods and events.

Đoạn bằng chứng ngắn: “A standard interface for tokens.”

Hỗ trợ: Token standard defines transfer/balance/allowance; decimals optional and false must be handled.

Giới hạn: Interface standard not legal asset rights or audited implementation.

## S64 — Black-Scholes Formula

Tổ chức/tác giả: MIT OpenCourseWare / Brandon Lee.

URL: https://ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/1d01e61c8c6e2a275a1c8c3c68879db9_MIT15_450F10_rec02.pdf

Mục/phiên bản đã đọc: 15.450 Recitation2; change of measure and lognormal expectations.

Đoạn bằng chứng ngắn: “Change of Measure”

Hỗ trợ: BSM pricing uses distribution and risk-neutral measure assumptions.

Giới hạn: Lecture PDF text extraction loses some math; cross-checked S71, no empirical validation.

## S65 — Liquidity Coverage Ratio (LCR) - Executive Summary

Tổ chức/tác giả: BIS FSI.

URL: https://www.bis.org/fsi/fsisummaries/lcr.htm

Mục/phiên bản đã đọc: Summary;HQLA/net outflows and stress.

Đoạn bằng chứng ngắn: “significant liquidity stress lasting 30 calendar days”

Hỗ trợ: LCR uses eligible HQLA against stressed net outflows on30-day horizon.

Giới hạn: Executive summary not full/local Basel calculator.

## S66 — Net Stable Funding Ratio (NSFR) - Executive Summary

Tổ chức/tác giả: BIS FSI.

URL: https://www.bis.org/fsi/fsisummaries/nsfr.htm

Mục/phiên bản đã đọc: Summary;ASF/RSF.

Đoạn bằng chứng ngắn: “available stable funding to its required stable funding”

Hỗ trợ: NSFR relates stable funding to required funding with supervisory factors.

Giới hạn: Summary only, not local regulatory reporting proof.

## S67 — Regulation E §1005.31 Disclosures

Tổ chức/tác giả: CFPB.

URL: https://www.consumerfinance.gov/rules-policy/regulations/1005/31/

Mục/phiên bản đã đọc: General form and payment/receipt disclosures.

Đoạn bằng chứng ngắn: “Clear and conspicuous”

Hỗ trợ: Remittance contract includes fees/rates/availability information within US scope.

Giới hạn: Not universal disclosure template; exceptions/product scope apply.

## S68 — Regulation E §1005.33 Procedures for resolving errors

Tổ chức/tác giả: CFPB.

URL: https://www.consumerfinance.gov/rules-policy/regulations/1005/33/

Mục/phiên bản đã đọc: Error definition and investigation procedures.

Đoạn bằng chứng ngắn: “An incorrect amount paid by a sender in connection with a remittance transfer”

Hỗ trợ: Incorrect payment/delivery amounts and error-resolution handling have distinct scope.

Giới hạn: US remittance rules, not generic payment refund guarantee.

## S69 — Regulation E §1005.34 Procedures for cancellation and refund of remittance transfers

Tổ chức/tác giả: CFPB.

URL: https://www.consumerfinance.gov/rules-policy/regulations/1005/34/

Mục/phiên bản đã đọc: Sender cancellation conditions and refunds.

Đoạn bằng chứng ngắn: “The transferred funds have not been picked up by the designated recipient”

Hỗ trợ: Cancellation/refund obligations conditional on timing, identification and recipient pickup/deposit.

Giới hạn: US scope/exceptions only; no deadline transplanted into VN practice.

## S70 — Yield-Based Bond Duration Measures and Properties

Tổ chức/tác giả: CFA Institute.

URL: https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/yield-based-bond-duration-measures-and-properties

Mục/phiên bản đã đọc: 2026 L1;modified/money duration/PVBP.

Đoạn bằng chứng ngắn: “Duration can be used to estimate the change in the price of a bond in response to a change in yield”

Hỗ trợ: Duration/PVBP are local sensitivities and linear approximation has limits.

Giới hạn: Definitions operationalized with normalized derivatives in lesson; no empirical hedging proof.

## S71 — Valuation of Contingent Claims

Tổ chức/tác giả: CFA Institute.

URL: https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/valuation-contingent-claims

Mục/phiên bản đã đọc: 2026 L2;no-arbitrage/binomial/BSM/Greeks/surface.

Đoạn bằng chứng ngắn: “Gamma captures the non-linearity risk”

Hỗ trợ: Options value under model assumptions; Greeks local, early exercise/path properties matter.

Giới hạn: Educational reading, not trading advice; model fair value not guaranteed market price.

## S72 — Open account trade finance products | Part 2

Tổ chức/tác giả: ICC Academy / Sharad Sinha.

URL: https://academy.iccwbo.org/trade-finance/article/open-account-trade-finance-products

Mục/phiên bản đã đọc: March2026;factoring/forfaiting/distributor finance.

Đoạn bằng chứng ngắn: “Open account trade finance products”

Hỗ trợ: Finance products differ by receivables, recourse and actor obligations.

Giới hạn: Guest education; not ICC binding rules/policy or enforceability opinion.

## S74 — Monetary Policy: What Are Its Goals? How Does It Work?

Tổ chức/tác giả: Federal Reserve Board.

URL: https://www.federalreserve.gov/monetarypolicy/monetary-policy-what-are-its-goals-how-does-it-work.htm

Mục/phiên bản đã đọc: Goals and transmission mechanism.

Đoạn bằng chứng ngắn: “The FOMC can help stabilize the economy”

Hỗ trợ: US policy rates influence financial conditions and demand through transmission.

Giới hạn: US mandate; no claim identical NHNN rules or deterministic asset returns.

## S75 — Finance Theory I — Capital Budgeting

Tổ chức/tác giả: MIT / Andrew W. Lo.

URL: https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/06b2ce70ad26ae3d3be8d94145495be6_MIT15_401F08_lec18.pdf

Mục/phiên bản đã đọc: Lectures18–20,2008;slides5,10,20–26.

Đoạn bằng chứng ngắn: “Use cash flows, not accounting earnings”

Hỗ trợ: Use incremental after-tax cash flows and risk-appropriate discount rates; IRR/payback limits.

Giới hạn: Historical educational model; example assumptions not startup forecast.

## S77 — Artificial Intelligence Risk Management Framework (AI RMF1.0)

Tổ chức/tác giả: NIST.

URL: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf

Mục/phiên bản đã đọc: January2023;§§5.1–5.4 and fairness.

Đoạn bằng chứng ngắn: “Test sets, metrics, and details about the tools used”

Hỗ trợ: Govern/map/measure/manage require context, test documentation and post-deployment response.

Giới hạn: Voluntary guidance, not AI or financial compliance certificate.

## S79 — The Buy Now, Pay Later Market — Data Spotlight

Tổ chức/tác giả: CFPB.

URL: https://files.consumerfinance.gov/f/documents/cfpb_bnpl-market-report_2025-12.pdf

Mục/phiên bản đã đọc: December2025;introduction and data collection scope.

Đoạn bằng chứng ngắn: “Our data does not include these other forms of short-term financing”

Hỗ trợ: Report studies pay-in-four BNPL, distinguishing other POS financing.

Giới hạn: Six US firms,data2022–2023, not current VN market totals or universal BNPL terms.

## S80 — IFRS18 Presentation and Disclosure in Financial Statements — standard history

Tổ chức/tác giả: IFRS Foundation.

URL: https://www.ifrs.org/issued-standards/list-of-standards/ifrs-18-presentation-and-disclosure-in-financial-statements/

Mục/phiên bản đã đọc: April2024 issuance and IAS1/IAS7 relationship.

Đoạn bằng chứng ngắn: “the IASB issued IFRS 18”

Hỗ trợ: Presentation rules and linked IAS7 changes require period/adoption awareness.

Giới hạn: History only, no full consolidated IFRS18 claim.

## S81 — Lecture18: Itō calculus

Tổ chức/tác giả: MIT OpenCourseWare.

URL: https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/ef2c66c8079ba656210ad1fd4a5e2fa8_MIT18_S096F13_lecnote18.pdf

Mục/phiên bản đã đọc: 2013;Itō lemma proof and examples.

Đoạn bằng chứng ngắn: “Theorem 1.1. (Ito’s lemma)”

Hỗ trợ: Quadratic variation requires second derivative term in stochastic chain rule.

Giới hạn: Extracted theorem text omits sigma versus extracted proof; formula cross-checked with substitution and S83. Printed-page typo not adjudicated.

## S82 — Lecture2: Linear Algebra

Tổ chức/tác giả: MIT OpenCourseWare.

URL: https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/bf77e900565f6487e3f46ba38dcc6dd6_MIT18_S096F13_lecnote2.pdf

Mục/phiên bản đã đọc: 2013;matrices/eigenvalues/symmetric matrices/SVD.

Đoạn bằng chứng ngắn: “Let A be a real symmetric matrix.”

Hỗ trợ: Eigenstructure/SVD inform covariance and numerical conditioning.

Giới hạn: Mathematical teaching not estimator reliability or portfolio advice.

## S83 — Lecture21: Stochastic Differential Equations

Tổ chức/tác giả: MIT OpenCourseWare.

URL: https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/a671d0d2abe626c371fd5850ad670397_MIT18_S096F13_lecnote21.pdf

Mục/phiên bản đã đọc: 2013;GBM/OU and numerical methods.

Đoạn bằng chứng ngắn: “Most PDE and SDE do not have closed form solutions.”

Hỗ trợ: SDE models have parameter assumptions and numerical approximations.

Giới hạn: Teaching examples not empirical fit of prices; no full PDE course certification.

## S84 — Insurance Core Principles and ComFrame

Tổ chức/tác giả: IAIS.

URL: https://www.iais.org/uploads/2025/06/IAIS-ICPs-and-ComFrame-December-2024.pdf

Mục/phiên bản đã đọc: December2024;ICP13,16,19.9–19.10.

Đoạn bằng chứng ngắn: “The supervisor requires insurers to handle claims in a timely, fair and transparent manner.”

Hỗ trợ: Insurer risk/reinsurance/ALM and fair transparent claims-handling responsibilities.

Giới hạn: International supervisory principles; not local license or universal contract wording.

## S85 — Estimating Unpaid Claims Using Basic Techniques

Tổ chức/tác giả: CAS / Jacqueline Friedland.

URL: https://casact.org/sites/default/files/database/studynotes_friedland_estimating.pdf

Mục/phiên bản đã đọc: 2010;Ch2/3/7/9/11/14.

Đoạn bằng chứng ngắn: “we use the broad definition of IBNR”

Hỗ trợ: Claims data definitions, development assumptions, expected/BF approaches and recoveries.

Giới hạn: P&C educational techniques; no local mortality/pricing tables, no reserve certification.

## S86 — IFRS9 Financial Instruments — Issued2021 Part A

Tổ chức/tác giả: IFRS Foundation.

URL: https://ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ifrs-9-financial-instruments.pdf

Mục/phiên bản đã đọc: ¶4.1.1–4.1.4;B5.5.43–44.

Đoạn bằng chứng ngắn: “12-month expected credit losses are a portion of the lifetime expected credit losses”

Hỗ trợ: Classification requires business model/cashflow characteristics;12-month ECL not12-month cash shortfalls.

Giới hạn: Historical full-text sections; amendments after2021 require separate application review.

## S87 — IFRS15 Revenue from Contracts with Customers — Issued2021 Part A

Tổ chức/tác giả: IFRS Foundation.

URL: https://ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ifrs-15-revenue-from-contracts-with-customers.pdf

Mục/phiên bản đã đọc: ¶22–35;five-step framework.

Đoạn bằng chứng ngắn: “An entity shall recognise revenue when (or as) the entity satisfies a performance obligation”

Hỗ trợ: Revenue follows satisfying performance obligations not simple cash receipt.

Giới hạn: Historical standard text, not consolidated2026 or all industries application opinion.

## S88 — IFRS17 Insurance Contracts — Issued2021 Part A

Tổ chức/tác giả: IFRS Foundation.

URL: https://ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ifrs-17-insurance-contracts.pdf

Mục/phiên bản đã đọc: ¶32–38/47/53/60–70.

Đoạn bằng chứng ngắn: “represents the unearned profit the entity will recognise”

Hỗ trợ: Fulfilment cash flows/CSM, onerous groups, conditional PAA and reinsurance held.

Giới hạn: Historical issued edition; no consolidated2026 adoption or insurer implementation certificate.

## S89 — IAS21 The Effects of Changes in Foreign Exchange Rates — Issued2021 Part A

Tổ chức/tác giả: IFRS Foundation.

URL: https://ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ias-21-the-effects-of-changes-in-foreign-exchange-rates.pdf

Mục/phiên bản đã đọc: ¶8–11/21–25/39–41.

Đoạn bằng chứng ngắn: “foreign currency monetary items shall be translated using the closing rate”

Hỗ trợ: Functional/presentation currencies and monetary/nonmonetary translations differ.

Giới hạn: Historical text; exchangeability amendments later than edition not fully reviewed.

## S90 — IAS7 Statement of Cash Flows — Issued2021 Part A

Tổ chức/tác giả: IFRS Foundation.

URL: https://ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ias-7-statement-of-cash-flows.pdf

Mục/phiên bản đã đọc: ¶10 and classification/direct-indirect presentation.

Đoạn bằng chứng ngắn: “classified by operating, investing and financing activities”

Hỗ trợ: Cash flows classified operating/investing/financing, separate noncash.

Giới hạn: Historical text; IFRS18 consequential amendments/period selection needed.

## S91 — Proof-of-stake (PoS)

Tổ chức/tác giả: Ethereum.org.

URL: https://ethereum.org/developers/docs/consensus-mechanisms/pos

Mục/phiên bản đã đọc: Finality;fork choice;security.

Đoạn bằng chứng ngắn: “identifying the fork that has the greatest weight of attestations in its history”

Hỗ trợ: Fork choice/inclusion and economic checkpoint finality differ; reorg and finality stall risks.

Giới hạn: Educational current page; not absolute irreversibility or chain-wide SLA.

## S92 — Uniswap v2 Core

Tổ chức/tác giả: Uniswap / Adams,Zinsmeister,Robinson.

URL: https://app.uniswap.org/whitepaper.pdf

Mục/phiên bản đã đọc: March2020;§§1/2.1–2.3/3.

Đoạn bằng chứng ngắn: “If the contract does not have sufficient funds, it reverts the entire transaction.”

Hỗ trợ: Constant-product fee-adjusted pools, oracle and atomic flash swaps.

Giới hạn: v2 only; no live deployment params/contract audit/reproduction.

## S93 — Health Factor & Liquidations

Tổ chức/tác giả: Aave.

URL: https://aave.com/help/borrowing/liquidations

Mục/phiên bản đã đọc: Health Factor;Managing;Liquidation Process.

Đoạn bằng chứng ngắn: “There is no universally "safe" health factor”

Hỗ trợ: HF links collateral, weighted threshold and debt; eligibility not automatic execution guarantee.

Giới hạn: Page not pinned deployment; no close-factor/minimums hard-coded from it.

## S94 — Clearing and Settlement

Tổ chức/tác giả: VSDC.

URL: https://vsd.vn/en/sd/XAz40d2Q-9j569TvBgLQaQ

Mục/phiên bản đã đọc: Cash market sections1–3 and derivatives.

Đoạn bằng chứng ngắn: “the transfer of securities at VSDC takes place only when payment is made at the clearing bank”

Hỗ trợ: Settlement cycles differ by asset class; DvP links securities/cash legs.

Giới hạn: Service overview, not entire rulebook/fails/corporate-action rules; browser TLS independent channel failed.

## S95 — Recommendation for Key Management: Part1 — General, Rev5

Tổ chức/tác giả: NIST / Elaine Barker.

URL: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf

Mục/phiên bản đã đọc: May2020;§§6.2.2,8.2.2.1,9.1–9.2,9.5.4.

Đoạn bằng chứng ngắn: “All access to keys should be recorded in audit logs”

Hỗ trợ: Key lifecycle/inventory/authorization/audit/recovery require explicit controls.

Giới hạn: Generic key management, not MPC/HSM product or custody certification.

## S96 — High-frequency trading in a limit order book

Tổ chức/tác giả: Marco Avellaneda / Sasha Stoikov.

URL: https://people.orie.cornell.edu/sfs33/LimitOrderBook.pdf

Mục/phiên bản đã đọc: Author2006;§§2–3,eq3.17–3.18.

Đoạn bằng chứng ngắn: “This approximate solution also simplifies the simulations”

Hỗ trợ: Inventory shifts reservation price in a specified model; quoted formulas approximations.

Giới hạn: No full queue/latency/adverse selection; costless quote updates and terminal marking assumptions.

## S97 — Optimal Execution of Portfolio Transactions

Tổ chức/tác giả: Robert Almgren / Neil Chriss.

URL: https://smallake.kr/wp-content/uploads/2016/03/optliq.pdf

Mục/phiên bản đã đọc: December2000;§§1.1–1.5/2.1–2.2.

Đoạn bằng chứng ngắn: “The units of E are dollars; the units of V are dollars squared.”

Hỗ trợ: Expected shortfall/variance objective and permanent/temporary impact differ.

Giới hạn: Original paper mirror after author-host failure; static assumptions, not alpha model.

## S98 — Simulating and analyzing order book data: The queue-reactive model

Tổ chức/tác giả: Huang / Lehalle / Rosenbaum.

URL: https://arxiv.org/pdf/1312.0563

Mục/phiên bản đã đọc: arXiv1312.0563;§§1/2.1/2.2/2.5/3.1.

Đoạn bằng chứng ngắn: “periods of constant reference price”

Hỗ trợ: State-dependent queues and constant-reference-price periods; cancellation/fill assumptions matter.

Giới hạn: Model not real queue rank measurement or universal execution-probability guarantee.

## S99 — UnsafeCell in std::cell

Tổ chức/tác giả: Rust standard library documentation.

URL: https://doc.rust-lang.org/std/cell/struct.UnsafeCell.html

Mục/phiên bản đã đọc: Description;Aliasing rules.

Đoạn bằng chứng ngắn: “they are still undefined behavior”

Hỗ trợ: Interior mutability does not remove data race obligations.

Giới hạn: Live documentation, not proof of any seqlock implementation soundness.

## S100 — Writing Efficient Code — DPDK25.11.2

Tổ chức/tác giả: DPDK.

URL: https://doc.dpdk.org/guides-25.11/prog_guide/writing_efficient_code.html

Mục/phiên bản đã đọc: Guide25.11;§§2.1–2.4.

Đoạn bằng chứng ngắn: “Traditionally, there is a trade-off between throughput and latency.”

Hỗ trợ: Locality/cache/bursts create throughput-latency trade-offs.

Giới hạn: Guidance, not benchmark; no batch wait or performance promise.

## S101 — PG085 AXI4-Stream Infrastructure v3.0 — Performance

Tổ chức/tác giả: AMD.

URL: https://docs.amd.com/r/en-US/pg085-axi4stream-infrastructure/Performance

Mục/phiên bản đã đọc: August2025;Latency/table.

Đoạn bằng chứng ngắn: “The latency specifications assume that the master interface”

Hỗ trợ: Latency depends on TREADY, clock converter and FIFO conditions.

Giới hạn: IP interface latency, not universal FPGA end-to-end tail or exchange RTT.

## S102 — Principles for the sound management of third-party risk

Tổ chức/tác giả: BCBS / BIS.

URL: https://www.bis.org/bcbs/publ/d605.pdf

Mục/phiên bản đã đọc: December2025;¶¶16–26/41–46.

Đoạn bằng chứng ngắn: “Banks should maintain complete and up-to-date registers”

Hỗ trợ: Provider/nth-party registers, lifecycle/concentration/exit responsibilities.

Giới hạn: Banking supervisory scope, not all fintech local law or vendor certification.

## S103 — Sequence counters and sequential locks

Tổ chức/tác giả: Linux kernel documentation.

URL: https://docs.kernel.org/locking/seqlock.html

Mục/phiên bản đã đọc: Introduction and seqcount_t.

Đoạn bằng chứng ngắn: “Write side critical sections must thus be serialized by an external lock.”

Hỗ trợ: Writers require serialization; preemption/retry/pointer lifetime hazards.

Giới hạn: Kernel idiom not direct proof of Rust userspace soundness.

## S104 — PG085 v3.0 — Slave Interface Signals

Tổ chức/tác giả: AMD.

URL: https://docs.amd.com/r/en-US/pg085-axi4stream-infrastructure/Slave-Interface-Signals

Mục/phiên bản đã đọc: Signal table;clock/reset/TVALID/TREADY.

Đoạn bằng chứng ngắn: “A transfer takes place when both TVALID and TREADY are asserted.”

Hỗ trợ: Transfer handshake and reset semantics differ by core.

Giới hạn: No full CDC/metastability proof or hardware measurement.

## S105 — Uniswap v3 Core

Tổ chức/tác giả: Uniswap / Adams et al..

URL: https://app.uniswap.org/whitepaper-v3.pdf

Mục/phiên bản đã đọc: March2021;§2 concentrated liquidity and§6 implementation.

Đoạn bằng chứng ngắn: “liquidity bounded within some price range”

Hỗ trợ: LP liquidity bounded by price ranges differs from v2 full-range pools.

Giới hạn: v3 whitepaper only, no current router/deployment guarantees.

## S106 — Nghị định254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử

Tổ chức/tác giả: Chính phủ / Công báo.

URL: https://congbaocdn.chinhphu.vn/180507251028987904/2026/7/16/469957-1784171406_v1_1784174327_signed.pdf

Mục/phiên bản đã đọc: Signed PDF;Điều1–6/9–14/43–44.

Đoạn bằng chứng ngắn: “Nghị định này có hiệu lực thi hành từ ngày 01 tháng 7 năm 2026.”

Hỗ trợ: New e-invoice framework;effective01/07/2026;replaces123/2020 and70/2025 with transitions.

Giới hạn: Read named clauses, not all tax/circular/provider technical schemas; no compliance certificate.

## S107 — Luật108/2025/QH15 — Luật Quản lý thuế

Tổ chức/tác giả: Quốc hội / Công báo.

URL: https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/24/108signed-17692413914281416017170.pdf

Mục/phiên bản đã đọc: Signed PDF;Điều26/52–53.

Đoạn bằng chứng ngắn: “Quy định tại Điều 13”

Hỗ trợ: E-invoices and split effective dates plus transition rules.

Giới hạn: Not full consolidated tax-rate/per-actor applicability audit.

## S108 — Nghị định284/2026/NĐ-CP về xử phạt tài sản mã hóa

Tổ chức/tác giả: Chính phủ / Công báo.

URL: https://congbaocdn.chinhphu.vn/180507251028987904/2026/7/28/470114-1785229027_v1_1785230359_signed.pdf

Mục/phiên bản đã đọc: Signed PDF;Điều1–2/21–22.

Đoạn bằng chứng ngắn: “Nghị định này có hiệu lực thi hành từ ngày 01 tháng 9 năm 2026”

Hỗ trợ: Sanctions layer tied to pilot effectiveness and transition.

Giới hạn: Not license determination; no fine amounts or actual providers verified.

## S109 — AS1105: Audit Evidence

Tổ chức/tác giả: PCAOB.

URL: https://pcaobus.org/oversight/standards/auditing-standards/details/AS1105

Mục/phiên bản đã đọc: ¶04–10 sufficiency/appropriateness/reliability.

Đoạn bằng chứng ngắn: “Appropriateness is the measure of the quality of audit evidence”

Hỗ trợ: More low-quality evidence does not substitute relevance/reliability.

Giới hạn: US auditing standard, not assurance opinion on repository/financial statements.

## S110 — Luật19/2023/QH15 — Bảo vệ quyền lợi người tiêu dùng

Tổ chức/tác giả: Quốc hội / Công báo.

URL: https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2023/6/39843/45917-1-2023865-86619-2023-qh15.pdf

Mục/phiên bản đã đọc: Signed PDF;Điều3/31/54/57/79–80.

Đoạn bằng chứng ngắn: “Người tiêu dùng có quyền yêu cầu tổ chức, cá nhân kinh doanh thương lượng.”

Hỗ trợ: Acknowledgement and negotiation obligations distinct;exceptions/transition matter.

Giới hạn: Original law reading; not full amendments/applicability or guaranteed refund deadline.

## S111 — Nghị quyết05/2025/NQ-CP — Thí điểm thị trường tài sản mã hóa

Tổ chức/tác giả: Chính phủ / Cổng Chính phủ.

URL: https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-5-2025-nq-cp-ve-trien-khai-thi-diem-thi-truong-tai-san-ma-hoa-tai-viet-nam-119250909184045221.htm

Mục/phiên bản đã đọc: Full-text article;Điều4–7/13–15/18.

Đoạn bằng chứng ngắn: “Việc chào bán, phát hành, giao dịch, thanh toán tài sản mã hóa phải được thực hiện bằng Đồng Việt Nam.”

Hỗ trợ: Pilot scope, VND settlement, segregation and event-triggered transition.

Giới hạn: Not current license roster/first-license event verification or general crypto-payment permission.

## S112 — Cost of Capital

Tổ chức/tác giả: MIT OpenCourseWare / Katharina Lewellen.

URL: https://ocw.mit.edu/courses/15-402-finance-theory-ii-spring-2003/e443d44f154134f976fda9c95889f6b6_lec14bcostcapital.pdf

Mục/phiên bản đã đọc: Finance Theory II, April9 2003; slides2–3,8–13,25–26.

Đoạn bằng chứng ngắn: “Discount the FCF using the weighted average of after-tax debt costs and equity costs”

Hỗ trợ: WACC discounts all-capital FCF and depends on project risk, target market-value leverage and tax-shield assumptions.

Giới hạn: Historical lecture; no current startup cost-of-capital estimates. Examples in lecture not reused as benchmarks.

## S113 — Failure (or hazard) rate

Tổ chức/tác giả: NIST/SEMATECH e-Handbook.

URL: https://itl.nist.gov/div898/handbook/apr/section1/apr123.htm

Mục/phiên bản đã đọc: §8.1.2.3; definition h=f/(1-F), survivor conditioning.

Đoạn bằng chứng ngắn: “It is a rate per unit of time”

Hỗ trợ: Hazard is an instantaneous conditional rate per time, not a dimensionless probability.

Giới hạn: Reliability setting; no insurance mortality table. Extracted cumulative-hazard line has sign inconsistency; not relied on.

## S114 — Censoring

Tổ chức/tác giả: NIST/SEMATECH e-Handbook.

URL: https://itl.nist.gov/div898/handbook/apr/section1/apr131.htm

Mục/phiên bản đã đọc: §8.1.3.1; TypeI/II, right censoring and interval observations.

Đoạn bằng chứng ngắn: “the times of failure to the right”

Hỗ trợ: Observation ending without failure is censored, not evidence of no future event.

Giới hạn: Reliability setting; not a mortality estimate or causal-model certification.

## S115 — Notation and Terminology used on Exam MLC

Tổ chức/tác giả: Society of Actuaries.

URL: https://soa.org/globalassets/assets/files/edu/edu-2013-spring-mlc-notat.pdf

Mục/phiên bản đã đọc: January15 2013; survival/lifetime notation, actuarial present value, benefit premium.

Đoạn bằng chứng ngắn: “Benefit premium is the premium determined by the equivalence principle and assuming no expenses.”

Hỗ trợ: Actuarial present value is expectation of contingent-payment PV; net benefit premiums use equivalence without expenses.

Giới hạn: Historical exam conventions, not universal product terms, local reserve rules or mortality tables.

## Rust source-reading extension — 2026-10-17

S116–S134 đối chiếu các sections tài liệu Rust/Tokio thật sự đã truy xuất cho track mới. Đây là scoped documentation evidence, không phải chạy bài làm, proof unsafe soundness hoặc tuyên bố mọi API/version đều giống nhau. Snapshot cũ109 nguồn giữ nguyên bytes; record mới gắn subset rows riêng.

## S116 — The Rust Programming Language — What Is Ownership?

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html#variables-and-data-interacting-with-move

Mục/phiên bản đã đọc: **Ownership Rules**; **Variables and Data Interacting with Move**, including the `String` assignment, invalidated `s1`, double-free explanation, and move diagram; adjacent **Variables and Data Interacting with Clone** and **Stack-Only Data: Copy** were also read.

Đoạn bằng chứng ngắn: “To ensure memory safety, after the line let s2 = s1;, Rust considers s1 as no longer valid.”

Hỗ trợ: In the demonstrated `String` assignment, ownership moves to the destination and the original binding cannot subsequently be used as that value; this is not an implicit deep copy.

Giới hạn: Scope is a non-`Copy` `String` assignment. Do not teach that every assignment moves: the same page explicitly contrasts `Copy` values and explicit `clone()`. The introductory one-owner model does not by itself explain `Rc`/`Arc` shared ownership. Do not turn the chapter's stack/heap pedagogical model into an ABI guarantee or a universal performance claim. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S117 — The Rust Programming Language — References and Borrowing

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html#references-and-borrowing

Mục/phiên bản đã đọc: opening **References and Borrowing** section through its immutable-reference mutation failure; additionally read the opening **Mutable References** examples and overlapping-mutable-borrow diagnosis.

Đoạn bằng chứng ngắn: “We call the action of creating a reference borrowing.”

Hỗ trợ: Borrowing creates a reference that permits access without transferring ownership of the referenced value to the borrowing function.

Giới hạn: The surrounding `calculate_length(&s1)` / `&String` example establishes the ownership relationship; the quoted sentence alone names the operation. This is not permission for arbitrary aliasing or mutation. Mutable-reference examples reject overlapping live borrows; avoid saying every borrow must last until the closing brace or that interior-mutability APIs are impossible. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S118 — The Rust Programming Language — Validating References with Lifetimes

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html#lifetime-annotation-syntax

Mục/phiên bản đã đọc: opening explanation of inferred reference lifetimes; **Dangling References**; **The Borrow Checker**; **Generic Lifetimes in Functions** through the ambiguous return example; complete **Lifetime Annotation Syntax** subsection.

Đoạn bằng chứng ngắn: “Lifetime annotations don’t change how long any of the references live.”

Hỗ trợ: Lifetime annotations describe relationships among reference lifetimes; adding an annotation does not extend how long a referenced value or reference lives.

Giới hạn: This is a relationship/validity explanation, not a complete lifetime-elision or variance specification. An annotation cannot rescue a reference to a dropped local. The early nested-scope diagrams are introductory examples, not a claim that all borrow lifetimes equal lexical block scope. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S119 — std::string::String — UTF-8

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/std/string/struct.String.html#utf-8

Mục/phiên bản đã đọc: `String` opening description and entire **UTF-8** subsection, including `usize` indexing rejection, range slicing, `is_char_boundary`, `get`, and byte/codepoint iterators; adjoining **Deref** explanation was also read.

Đoạn bằng chứng ngắn: “Note this will panic if the byte indices provided are not character boundaries”

Hỗ trợ: String range slicing uses byte offsets to produce `&str`; offsets that split a UTF-8 codepoint cause the indexing operation to panic.

Giới hạn: The source links to `get` for non-panicking slicing. Boundary validity is not the only slicing requirement: ranges must also be ordered and in bounds. Do not equate bytes, Unicode scalar values (`char`/codepoints), and user-perceived grapheme clusters. `String` is owned and UTF-8; `&str` is borrowed. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S120 — The Rust Reference — Traits / Dyn compatibility

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility

Mục/phiên bản đã đọc: trait introduction and associated-item categories, **Trait bounds**, **Generic traits**, and entire **Dyn compatibility** rule list and examples, ending before **Supertraits**.

Đoạn bằng chứng ngắn: “A dyn-compatible trait can be the base trait of a trait object.”

Hỗ trợ: A trait can serve as the base of a trait object only when it is dyn compatible, which is determined by the section’s explicit restrictions.

Giới hạn: Do not equate “has a trait” with “can be written as `dyn Trait`.” The read rules require compatible supertraits, no `Self: Sized` supertrait, no associated constants, and no generic associated types; dispatchable methods have additional receiver, generic-parameter, `Self`, and return-type constraints. Methods with `where Self: Sized` may remain on a dyn-compatible trait but cannot be called through its trait object. The source notes the former term **object safety**. It does **not** ban all ordinary associated types. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S121 — The Rust Programming Language — Advanced Traits / Defining Traits with Associated Types

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/book/ch20-02-advanced-traits.html#defining-traits-with-associated-types

Mục/phiên bản đã đọc: complete **Defining Traits with Associated Types** subsection, including `Iterator::Item`, concrete `Counter` implementation, and hypothetical generic `Iterator<T>` comparison; stop before default generic parameters.

Đoạn bằng chứng ngắn: “we can choose what the type of Item will be only once because there can be only one impl Iterator for Counter.”

Hỗ trợ: For the illustrated non-generic `Iterator` trait, `Item` is chosen by its implementation for `Counter`; using a trait type parameter instead would permit different trait instantiations for the same implementor.

Giới hạn: The exact passage is specific to `Iterator` without trait type parameters. Do not generalize it into “a type can implement any trait only once” irrespective of trait arguments: `Trait<A>` and `Trait<B>` are distinct instantiations, subject to coherence. This is not a full account of generic associated types, overlapping implementations, or the orphan rules. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S122 — std::result — opening error-handling explanation

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/std/result/index.html

Mục/phiên bản đã đọc: substantive introductory explanation, actual `enum Result<T, E> { Ok(T), Err(E) }` declaration, `parse_version`/`match` example, and initial method examples; additionally read **Results must be used** and **The question mark operator, `?`**.

Đoạn bằng chứng ngắn: “Functions return Result whenever errors are expected and recoverable.”

Hỗ trợ: `Result<T, E>` represents recoverable success/error outcomes as an enum with payload-bearing `Ok(T)` and `Err(E)` variants.

Giới hạn: This module page is substantive API documentation, not a weak landing page: it includes the enum declaration, pattern matching, ignored-result warning, and propagation examples. The excerpt describes the standard error-handling model, not a compiler rule that all fallible functions must use `Result`. `Result` does not itself recover an error; callers must handle or propagate it. `unwrap`/`expect` can panic. Do not infer general enum ABI/layout guarantees from this example. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S123 — The Rust Programming Language — Packages and Crates

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/book/ch07-01-packages-and-crates.html#packages-and-crates

Mục/phiên bản đã đọc: complete **Packages and Crates** section, covering compiler unit, contained modules, crate root, package definition, binary/library distinction, and `src/main.rs` / `src/lib.rs` / `src/bin` conventions.

Đoạn bằng chứng ngắn: “Crates can contain modules, and the modules may be defined in other files that get compiled with the crate”

Hỗ trợ: A module is organizational structure inside a crate, not a separate crate merely because its definition lives in another file.

Giới hạn: The passage continues “as we’ll see in the coming sections”; the excerpt stops before that forward reference. A crate is the compiler’s unit; a Cargo package can contain multiple crates. `main.rs`/`lib.rs` are Cargo defaults, not a claim that every `.rs` file is a crate or every module must have its own file. This Book overview is not an exhaustive specification of all Cargo target kinds. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S124 — The Rust Reference — Visibility and privacy

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/reference/visibility-and-privacy.html#pubin-path-pubcrate-pubsuper-and-pubself

Mục/phiên bản đã đọc: default-privacy exceptions, public/private access rules, complete **`pub(in path)`, `pub(crate)`, `pub(super)`, and `pub(self)`** subsection including ancestor-access caveat, and **Re-exporting and visibility** example.

Đoạn bằng chứng ngắn: “pub(crate) makes an item visible within the current crate.”

Hỗ trợ: `pub(crate)` restricts an item’s visibility to the current crate; it does not make it public to downstream crates.

Giới hạn: The source immediately warns that a visibility restriction does not bypass the visibility of parent items. Unqualified `pub` alone does not guarantee an externally usable path through private ancestor modules; public re-exports can provide another path. Private items are accessible in their defining module and descendants. Associated items in a public trait and variants of a public enum are explicit default-privacy exceptions. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S125 — Partial input/output and EOF

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/std/io/trait.Read.html#method.read

Mục/phiên bản đã đọc: [std Read::read](https://doc.rust-lang.org/std/io/trait.Read.html#method.read), contract through Errors; [Read::read_exact](https://doc.rust-lang.org/std/io/trait.Read.html#method.read_exact), description and Errors. [std Write::write](https://doc.rust-lang.org/std/io/trait.Write.html#tymethod.write), contract and Errors; [Write::write_all](https://doc.rust-lang.org/std/io/trait.Write.html#method.write_all), description and Errors.

Đoạn bằng chứng ngắn: “It is not an error if the returned value n is smaller than the buffer size,”

Hỗ trợ: A successful read or write may handle only a prefix. For reads, `Ok(0)` can mean EOF or an empty supplied buffer; EOF does not universally mean the reader can never produce more bytes. `Interrupted` is retryable. `read_exact` fills the buffer or errors; premature EOF yields `UnexpectedEof`. `write_all` repeats writes until completion or a non-`Interrupted` error.

Giới hạn: A short read is not EOF. Neither trait provides a universal blocking guarantee. `read_exact` error leaves buffer contents and bytes consumed unspecified; it is not transactional. `write_all` does not promise rollback or persistence. Do not teach every zero read as permanent EOF. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S126 — Drop, scope, and resource lifetime

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/reference/destructors.html#destructors

Mục/phiên bản đã đọc: [Reference: Destructors](https://doc.rust-lang.org/reference/destructors.html#destructors), introductory rule and destructor operation; [Drop scopes](https://doc.rust-lang.org/reference/destructors.html#drop-scopes), intro/nesting and local-variable scope; [Not running destructors](https://doc.rust-lang.org/reference/destructors.html#not-running-destructors), manual suppression and process termination.

Đoạn bằng chứng ngắn: “Each variable or temporary is associated to a drop scope.”

Hỗ trợ: Leaving a drop scope drops associated initialized variables in reverse declaration order and temporaries in reverse creation order. A type destructor invokes `Drop::drop`, if implemented, then recursively drops fields. Struct fields drop in declaration order, distinct from local-variable order. This supports scoped resource wrappers, with explicit exceptions.

Giới hạn: `mem::forget` and `ManuallyDrop` can suppress destruction safely; `exit`, `abort`, and aborting panic paths do not guarantee cleanup. Do not promise RAII cleanup on every process exit or confuse a borrow's last use with the owner's drop scope. Temporary lifetime rules have additional details beyond this row. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S127 — Future polling and waking

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/std/future/trait.Future.html#tymethod.poll

Mục/phiên bản đã đọc: [std Future::poll](https://doc.rust-lang.org/std/future/trait.Future.html#tymethod.poll), Return value, Runtime characteristics, and Panics; [The poll method](https://doc.rust-lang.org/std/future/trait.Future.html#the-poll-method).

Đoạn bằng chứng ngắn: “Futures alone are inert; they must be actively polled for the underlying computation to make progress,”

Hỗ trợ: `poll` returns `Pending` or `Ready`; a pending implementation arranges wakeup when progress is possible. Only the latest supplied context's waker should receive wakeup. Executors should not busy-poll pending futures. Poll implementations should return quickly and avoid blocking; long work should be offloaded.

Giới hạn: A wakeup is not a promise the next poll returns `Ready`. The page explicitly notes futures can act as conduits to independently running spawned tasks: inertness does not mean dropping a handle halts external computation. Polling after completion has unspecified effects but still cannot cause UB through this safe method. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S128 — Pin and Unpin

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/std/pin/index.html#what-is-pinning

Mục/phiên bản đã đọc: [std pin: What is pinning?](https://doc.rust-lang.org/std/pin/index.html#what-is-pinning), address-sensitive lifecycle and Using Pin; [Pinning as a library contract](https://doc.rust-lang.org/std/pin/index.html#pinning-as-a-library-contract); [Unpin](https://doc.rust-lang.org/std/pin/index.html#unpin), complete subsection.

Đoạn bằng chứng ngắn: “The vast majority of Rust types have no address-sensitive states.”

Hỗ trợ: Pinning expresses a shared contract for address-sensitive values. `Pin<Ptr>` pins the pointee, not the pointer value itself. Correct unsafe code must uphold that contract. `Unpin` on the pointee cancels Pin's restrictive effects; `Ptr: Unpin` alone does not determine pointee restrictions. Some futures need pinning, not all futures.

Giới hạn: Pin is not compiler magic that repairs invalid unsafe code, and is not synonymous with heap allocation. This row does not establish that every future is self-referential or `!Unpin`; safe interfaces may accept both. Structural pin projection requires further rules beyond this scope. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S129 — Tokio cancellation, abortion, and blocking work

Tổ chức/tác giả: Tokio project.

URL: https://docs.rs/tokio/latest/tokio/task/index.html#cancellation

Mục/phiên bản đã đọc: [Tokio task: Cancellation](https://docs.rs/tokio/latest/tokio/task/index.html#cancellation), entire subsection; [Blocking and Yielding](https://docs.rs/tokio/latest/tokio/task/index.html#blocking-and-yielding), introductory rules and spawn_blocking/block_in_place descriptions. [spawn_blocking](https://docs.rs/tokio/latest/tokio/task/fn.spawn_blocking.html), prose before Examples including shutdown and dedicated-thread guidance.

Đoạn bằng chứng ngắn: “All local variables are destroyed by running their destructor.”

Hỗ trợ: `abort` schedules async-task cancellation; it is not a synchronous completion barrier. A task can finish normally before cancellation takes effect. Shutdown destroys local variables of cancelled async tasks; await its `JoinHandle` to observe completed cancellation. Blocking work can occupy executor threads; use blocking facilities appropriately. Started `spawn_blocking` work cannot be aborted; queued work may be prevented from starting. Bound CPU-heavy parallel work because the blocking pool's default upper limit is large.

Giới hạn: An `.await` is not necessarily a yield. Async cancellation does not roll back external side effects. Blocking destructors remain blocking even in async code. Runtime shutdown may wait indefinitely for started blocking jobs; `shutdown_timeout` stops waiting, not execution. The `block_in_place` discussion is multi-thread-runtime scoped, not a universal substitute. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S130 — FFI unwinding and ownership

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/nomicon/ffi.html#destructors

Mục/phiên bản đã đọc: [Rustonomicon FFI: Destructors](https://doc.rust-lang.org/nomicon/ffi.html#destructors), full prose; [FFI and unwinding](https://doc.rust-lang.org/nomicon/ffi.html#ffi-and-unwinding), introductory rules and Rust panic with C-unwind discussion. [std CString::from_raw](https://doc.rust-lang.org/std/ffi/struct.CString.html#method.from_raw), description and Safety; [CString::into_raw](https://doc.rust-lang.org/std/ffi/struct.CString.html#method.into_raw), contract before Examples.

Đoạn bằng chứng ngắn: “A foreign exception entering Rust will cause undefined behavior.”

Hỗ trợ: A boundary expected to carry unwinding must use an appropriate unwind-permitting ABI. A Rust panic encountering a non-unwind boundary safely aborts; a foreign exception entering Rust through one is UB. `panic=abort` still aborts. Foreign-owned resources need appropriate release logic. Specifically, a `CString::into_raw` pointer must be returned to Rust and reclaimed with `CString::from_raw`, not C `free`.

Giới hạn: The first quote is conditional on the preceding **non-unwind-permitting boundary** rule, not a blanket ban on foreign unwinding. The Nomicon says `catch_unwind`/foreign-exception interaction is undefined. `CString::from_raw` is not for arbitrary foreign allocations: origin, exclusive access, liveness, and unchanged string length matter; duplicate reclamation can double-free. Destructors are not guaranteed on abort. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S131 — Unsafe validity and data races

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/reference/behavior-considered-undefined.html

Mục/phiên bản đã đọc: [Reference: Behavior considered undefined](https://doc.rust-lang.org/reference/behavior-considered-undefined.html), introduction, soundness warning and listed UB behaviors; [Invalid values](https://doc.rust-lang.org/reference/behavior-considered-undefined.html#invalid-values), complete type-specific list. Data-race rule: [undefined.race](https://doc.rust-lang.org/reference/behavior-considered-undefined.html#r-undefined.race).

Đoạn bằng chứng ngắn: “The Rust compiler assumes that all values produced during program execution are “valid”

Hỗ trợ: Unsafe code remains subject to UB rules. A sound unsafe abstraction must prevent safe clients from triggering those behaviors. Data races, dangling/misaligned loads or stores, and producing invalid typed values are among the listed UB cases. Validity is type-specific; for example bool must be 0 or 1, and scalar/raw-pointer values must be initialized.

Giới hạn: The UB list is explicitly nonexhaustive, with no complete formal semantics; exact aliasing and some validity questions remain unsettled. Do not present this as a complete proof method, equate every race condition with a data race, or assume a raw pointer obeys all reference-validity requirements merely by existing. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S132 — Procedural macro diagnostics and hygiene

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/reference/procedural-macros.html

Mục/phiên bản đã đọc: [Reference: Procedural macros](https://doc.rust-lang.org/reference/procedural-macros.html), definition/result/error paragraphs; [The proc_macro crate](https://doc.rust-lang.org/reference/procedural-macros.html#the-proc_macro-crate), token streams and spans; [Procedural macro hygiene](https://doc.rust-lang.org/reference/procedural-macros.html#procedural-macro-hygiene), full subsection.

Đoạn bằng chứng ngắn: “Procedural macros are unhygienic.”

Hỗ trợ: Procedural macros report errors by panicking or emitting `compile_error!`; the compiler catches macro panics as errors, but not endless loops. Their actual interface operates on token streams, not typed ASTs. Tokens carry spans used principally for error reporting. Output is unhygienic; absolute library paths and collision-resistant generated names help avoid invocation-context conflicts.

Giới hạn: These passages do not promise a stable rich-diagnostic API, exact diagnostic wording, or universally conflict-free generated names. Do not infer hygiene from declarative macro rules. Proc macros run with compiler-like resource access and are not a sandbox. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S133 — Cargo workspace membership and selection

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/cargo/reference/workspaces.html#the-members-and-exclude-fields

Mục/phiên bản đã đọc: [Cargo Workspaces: members and exclude](https://doc.rust-lang.org/cargo/reference/workspaces.html#the-members-and-exclude-fields), entire section including Package selection; [default-members](https://doc.rust-lang.org/cargo/reference/workspaces.html#the-default-members-field); [Virtual workspace](https://doc.rust-lang.org/cargo/reference/workspaces.html#virtual-workspace).

Đoạn bằng chứng ngắn: “All path dependencies residing in the workspace directory automatically become members.”

Hỗ trợ: Path dependencies residing inside the workspace directory become members automatically; `members` can add packages and globs, while `exclude` prevents inclusion. Cargo discovers an enclosing workspace by walking parent directories unless overridden using `package.workspace`. Membership is distinct from command package selection: flags/current directory/default-members affect selection. A virtual workspace without default-members selects all members by default.

Giới hạn: Do not claim every subdirectory is a member, or that every workspace invocation automatically builds all members. These are membership/selection rules, not proof that a particular repository's manifest is configured correctly. Virtual-workspace resolver configuration is a separate concern. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## S134 — Public API evolution / SemVer

Tổ chức/tác giả: The Rust Project.

URL: https://doc.rust-lang.org/cargo/reference/semver.html#semver-compatibility

Mục/phiên bản đã đọc: [Cargo SemVer Compatibility](https://doc.rust-lang.org/cargo/reference/semver.html#semver-compatibility), introduction; [Change categories](https://doc.rust-lang.org/cargo/reference/semver.html#change-categories); [Removing public items](https://doc.rust-lang.org/cargo/reference/semver.html#item-remove), prose and mitigation guidance; [Adding public items](https://doc.rust-lang.org/cargo/reference/semver.html#item-new), complete discussion including glob-import caveat.

Đoạn bằng chứng ngắn: “The absence of a publicly exposed item will cause any uses of that item to fail to compile.”

Hỗ trợ: Removing, moving, or renaming public items is conventionally major because existing uses stop compiling. Adding public items is conventionally minor but can break consumers through ambiguity from glob imports. The guide distinguishes major/minor/possibly-breaking changes and explains the pre-1.0 convention: changes to the leftmost nonzero component are incompatible for Cargo; `0.0.z` releases are always major changes.

Giới hạn: Guidelines, not universal hard rules or a compatibility checker. Most guidance concerns compile-time compatibility; runtime behavior can still regress without signature changes. Do not teach that every additive change is risk-free, or that every project follows identical patch/minor conventions. Rolling documentation; retrieval date is not publication date or curriculum-wide MSRV.

Ngày truy xuất: 2026-10-17.

## Bản dịch và bằng chứng nguồn

Cặp VI/EN dùng cùng128 source rows và cùng IDs. `translations.json` ghi review bản dịch theo source revision; không là lần truy xuất primary source mới. Trích đoạn nguồn/URLs và machine snapshots giữ nguyên. Evidence xuất bản mới nằm riêng trong `bilingual-verification-2026-10-18.json`; không sửa ngày/binding lịch sử để gọi bản dịch là nguồn mới.

## Đợt mở rộng Harry Learn Everything — 2026-12-17 (S135–S223)

Bổ sung 89 nguồn gốc kiểm chứng HTTPS ngày 2026-12-17 cho 4 nhánh mới: Toán/Quant/RL (`S135`–`S167`), Distributed Systems & Engines (`S168`–`S187`), AI Inference & Post-Training Engines (`S188`–`S208`), và AI-Era Mastery & Verification (`S209`–`S223`). Snapshot tách riêng tại `95 - Research and Sources/source-checks-master-2026-12-17.json`, giữ nguyên toàn bộ 128 nguồn lịch sử và 2 snapshot trước.

## S135 — The Matrix Calculus You Need For Deep Learning

- Nhà xuất bản / Tổ chức: arXiv (Terence Parr, Jeremy Howard)
- URL: https://arxiv.org/abs/1802.01528
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Tài liệu trình bày có hệ thống phần giải tích ma trận cần thiết để hiểu quá trình huấn luyện mạng nơ-ron sâu, chỉ giả định nền tảng giải tích 1 và nhắm tới người học đã nắm cơ bản về mạng nơ-ron.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv (chưa kiểm toán từng đạo hàm hay bài tập trong bản PDF đầy đủ).
- Đoạn bằng chứng ngắn: "explain all the matrix calculus you need in order to understand the training of deep neural networks."

## S136 — 18.06 Linear Algebra (Spring 2010)

- Nhà xuất bản / Tổ chức: MIT OpenCourseWare (Prof. Gilbert Strang)
- URL: https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Course Description
- Khẳng định được nâng đỡ: Khóa học MIT 18.06 bao phủ đại số tuyến tính và lý thuyết ma trận ứng dụng liên ngành, nhấn mạnh hệ phương trình, không gian vector, định thức, trị riêng, phép đồng dạng và ma trận xác định dương.
- Giới hạn phạm vi: Chỉ đọc trang tổng quan khóa học MIT OCW Spring 2010 (Course Description và metadata); chưa kiểm toán từng bài giảng video hay lời giải bài tập.
- Đoạn bằng chứng ngắn: "This is a basic subject on matrix theory and linear algebra."

## S137 — Introduction to Probability (Harvard Stat 110 / HarvardX)

- Nhà xuất bản / Tổ chức: Harvard University — Professional and Lifelong Learning (Joseph Blitzstein)
- URL: https://pll.harvard.edu/course/introduction-probability
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: What you'll learn & Course description
- Khẳng định được nâng đỡ: Khóa học xác suất của GS. Joseph Blitzstein tại Harvard xây dựng nền tảng tư duy về ngẫu nhiên, bất định, biến ngẫu nhiên theo cách tiếp cận trực giác (story approach), các phân phối phổ biến, kỳ vọng và xác suất có điều kiện ứng dụng cho dữ liệu, kinh tế và tài chính.
- Giới hạn phạm vi: Trang giới thiệu khóa học chính thức Harvard PLL (thay cho projects.iq.harvard.edu/stat110/home trả 403 và probabilitybook.net chuyển hướng Google Drive); không phải toàn văn sách giáo khoa Blitzstein & Hwang.
- Đoạn bằng chứng ngắn: "Probability and statistics help to bring logic to a world replete with randomness and uncertainty."

## S138 — The Elements of Statistical Learning: Data Mining, Inference, and Prediction (Second Edition)

- Nhà xuất bản / Tổ chức: Springer (Trevor Hastie, Robert Tibshirani, Jerome Friedman)
- URL: https://link.springer.com/book/10.1007/978-0-387-84858-7
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Overview / About this book
- Khẳng định được nâng đỡ: Ấn bản thứ hai của ESL trình bày khung thống nhất cho học có giám sát và không giám sát, bao phủ mạng nơ-ron, SVM, cây phân loại, boosting, random forests, graphical models, LARS/lasso và phân tích ma trận không âm.
- Giới hạn phạm vi: Trang xuất bản chính thức Springer (thay cho hastie.su.domains/ElemStatLearn/ bị timeout khi truy vấn); chỉ xác minh phần mô tả tổng quan sách, không phải toàn văn từng chương.
- Đoạn bằng chứng ngắn: "The book's coverage is broad, from supervised learning (prediction) to unsupervised learning."

## S139 — Statistical significance for genomewide studies

- Nhà xuất bản / Tổ chức: PNAS / NIH PubMed Central (John D. Storey, Robert Tibshirani, 2003)
- URL: https://pmc.ncbi.nlm.nih.gov/articles/PMC170937/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Introduction
- Khẳng định được nâng đỡ: Storey & Tibshirani đề xuất đo mức ý nghĩa thống kê trong kiểm định bội quy mô lớn dựa trên False Discovery Rate (FDR) thông qua q-value, giúp cân bằng tự động giữa phát hiện đúng và dương tính giả mà không quá bảo thủ như kiểm soát FWER.
- Giới hạn phạm vi: Bài báo gốc PNAS 2003 đặt trong bối cảnh dữ liệu hệ gen (genomewide studies); việc áp dụng cho kiểm định nhiều chiến lược quant cần chú ý thêm tính phụ thuộc chuỗi thời gian.
- Đoạn bằng chứng ngắn: "Our approach avoids a flood of false positive results"

## S140 — Elementary proofs of several results on false discovery rate

- Nhà xuất bản / Tổ chức: arXiv (Ruodu Wang, 2022)
- URL: https://arxiv.org/abs/2201.09350
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Bài báo cung cấp các chứng minh sơ cấp tự chứa cho bốn kết quả cốt lõi về kiểm soát FDR: thủ tục Benjamini-Hochberg (BH) dưới p-value độc lập hoặc phụ thuộc PRDS, hiệu chỉnh Benjamini-Yekutieli (BY) cho phụ thuộc tùy ý, và thủ tục e-BH cho e-value phụ thuộc tùy ý.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; các điều kiện giả định chi tiết và chứng minh đầy đủ nằm trong bản PDF.
- Đoạn bằng chứng ngắn: "self-contained elementary proofs of four results in the literature on the false discovery rate of the Benjamini-Hochberg (BH) procedure"

## S141 — Understanding Deep Learning (Official Repository & Python Notebooks)

- Nhà xuất bản / Tổ chức: GitHub / The MIT Press (Simon J.D. Prince)
- URL: https://github.com/udlbook/udlbook
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Repository Overview (HTML)
- Khẳng định được nâng đỡ: Kho mã nguồn chính thức của giáo trình Understanding Deep Learning (Simon J.D. Prince, MIT Press) lưu trữ bộ notebook thực hành Python, hình vẽ PDF và slide bài giảng đồng hành cùng toàn bộ sách.
- Giới hạn phạm vi: Trang udlbook.github.io/udlbook/ là ứng dụng React SPA chỉ trả shell HTML 851 byte không có nội dung tĩnh; do đó xác minh qua kho GitHub chính thức chứa tài nguyên sách, chưa đọc toàn văn bản PDF.
- Đoạn bằng chứng ngắn: "Understanding Deep Learning - Simon J.D. Prince"

## S142 — Information Theory, Inference, and Learning Algorithms

- Nhà xuất bản / Tổ chức: Cambridge University Press / University of Cambridge (David J.C. MacKay, 2003)
- URL: https://www.inference.org.uk/mackay/itila/p0.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: The Back Cover (Single-Document Overview)
- Khẳng định được nâng đỡ: Giáo trình của David MacKay thống nhất lý thuyết thông tin và suy luận thống kê trong một khung duy nhất, kết hợp mã hóa nén dữ liệu, message-passing, Monte Carlo, xấp xỉ biến phân, mạng nơ-ron và mã sửa lỗi LDPC/turbo.
- Giới hạn phạm vi: Chỉ xác minh trang tổng quan chính thức một tài liệu (Back Cover & mục lục) của tác giả tại inference.org.uk; chưa kiểm toán toàn văn 640 trang sách.
- Đoạn bằng chứng ngắn: "Information theory and inference, often taught separately, are here united"

## S143 — Convex Optimization

- Nhà xuất bản / Tổ chức: Stanford University / Cambridge University Press (Stephen Boyd, Lieven Vandenberghe)
- URL: https://web.stanford.edu/~boyd/cvxbook/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Official Textbook Webpage
- Khẳng định được nâng đỡ: Trang sách chính thức của Boyd & Vandenberghe cung cấp quyền truy cập mở bản sách Convex Optimization, slide giảng dạy cập nhật, bài tập bổ sung và mã nguồn ví dụ bằng CVX, CVXOPT và CVXPY (gắn với khóa EE364A Stanford và EE236B UCLA).
- Giới hạn phạm vi: Chỉ xác minh trang chủ giáo trình HTML tại Stanford; các định lý đối ngẫu KKT và thuật toán interior-point nằm trong bản PDF sách và slide liên kết.
- Đoạn bằng chứng ngắn: "Copyright in this book is held by Cambridge University Press"

## S144 — Decoupled Weight Decay Regularization

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2019 (Ilya Loshchilov, Frank Hutter)
- URL: https://arxiv.org/abs/1711.05101
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Loshchilov & Hutter chứng minh L2 regularization không tương đương với weight decay đối với các bộ tối ưu gradient thích nghi như Adam, và đề xuất tách rời (decouple) weight decay khỏi bước cập nhật gradient (AdamW) giúp cải thiện khả năng tổng quát hóa và tách việc chọn weight decay khỏi learning rate.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; bằng chứng thực nghiệm nêu trong abstract tập trung vào phân loại ảnh so sánh AdamW với SGD+momentum.
- Đoạn bằng chứng ngắn: "L$_2$ regularization and weight decay regularization are equivalent for standard stochastic gradient descent (when rescaled by the learning rate)"

## S145 — Muon: An optimizer for hidden layers in neural networks

- Nhà xuất bản / Tổ chức: Keller Jordan Technical Blog (2024)
- URL: https://kellerjordan.github.io/posts/muon/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Definition & Orthogonalization Mechanism
- Khẳng định được nâng đỡ: Muon là bộ tối ưu dành cho tham số ma trận 2D của các tầng ẩn mạng nơ-ron, dùng vòng lặp ma trận Newton-Schulz (5 bước) để xấp xỉ trực giao hóa ma trận cập nhật SGD-momentum về ma trận bán trực giao gần nhất UV^T.
- Giới hạn phạm vi: Bài viết kỹ thuật gốc tập trung vào thiết kế thuật toán và các kết quả tốc độ ban đầu trên NanoGPT và CIFAR-10; không thay thế phân tích scaling quy mô LLM nhiều tỷ tham số.
- Đoạn bằng chứng ngắn: "This is equivalent to replacing the update by $UV^\top$, where $USV^\top$ is its singular value decomposition (SVD)."

## S146 — Muon is Scalable for LLM Training

- Nhà xuất bản / Tổ chức: arXiv / Moonshot AI (Jingyuan Liu et al., 2025)
- URL: https://arxiv.org/abs/2502.16982
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Nghiên cứu chỉ ra hai kỹ thuật then chốt để mở rộng Muon lên huấn luyện LLM quy mô lớn là bổ sung weight decay và điều chỉnh tỷ lệ cập nhật theo từng tham số, đạt hiệu suất tính toán xấp xỉ 2x so với AdamW trong chế độ compute-optimal (kiểm chứng với mô hình MoE Moonlight 3B/16B).
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; chi tiết cấu hình phân tán và đánh đổi bộ nhớ/giao tiếp trên các kiến trúc khác nằm trong bản PDF đầy đủ.
- Đoạn bằng chứng ngắn: "We identify two crucial techniques for scaling up Muon: (1) adding weight decay and (2) carefully adjusting the per-parameter update scale."

## S147 — Policy Gradient Methods for Reinforcement Learning with Function Approximation

- Nhà xuất bản / Tổ chức: NeurIPS Proceedings (Richard S. Sutton, David A. McAllester, Satinder P. Singh, Yishay Mansour, NIPS 1999)
- URL: https://proceedings.neurips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (NeurIPS Proceedings HTML)
- Khẳng định được nâng đỡ: Sutton và cộng sự thiết lập định lý policy gradient với xấp xỉ hàm, biểu diễn trực tiếp chính sách bằng bộ xấp xỉ độc lập với hàm giá trị và chứng minh hội tụ cục bộ cho policy iteration dùng xấp xỉ hàm khả vi kết hợp ước lượng action-value hoặc advantage.
- Giới hạn phạm vi: Thay thế cho incompleteideas.net (chứng chỉ SSL tự ký không hợp lệ) và mitpress.mit.edu (trả 403); chỉ đọc phần abstract HTML trên NeurIPS Proceedings, không phải toàn bộ sách giáo khoa Sutton & Barto 2nd ed.
- Đoạn bằng chứng ngắn: "is explicitly represented by its own function approximator"

## S148 — Part 1: Key Concepts in RL — Spinning Up in Deep RL

- Nhà xuất bản / Tổ chức: OpenAI (Josh Achiam)
- URL: https://spinningup.openai.com/en/latest/spinningup/rl_intro.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: The RL Problem & Value Functions
- Khẳng định được nâng đỡ: Tài liệu hệ thống hóa các khái niệm nền tảng của học tăng cường gồm trạng thái, không gian hành động, chính sách tất định/ngẫu nhiên, quỹ đạo, kỳ vọng lợi tức, bốn loại hàm giá trị (on-policy/optimal V và Q), phương trình Bellman và hàm advantage.
- Giới hạn phạm vi: Tài liệu giáo trình nhập môn trực tuyến của OpenAI Spinning Up; không chứa các chứng minh hội tụ giải tích đầy đủ như sách giáo khoa chuyên sâu.
- Đoạn bằng chứng ngắn: "By value, we mean the expected return if you start in that state or state-action pair"

## S149 — High-Dimensional Continuous Control Using Generalized Advantage Estimation

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2016 (John Schulman, Philipp Moritz, Sergey Levine, Michael Jordan, Pieter Abbeel)
- URL: https://arxiv.org/abs/1506.02438
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: GAE dùng hàm giá trị kết hợp trọng số lũy thừa tương tự TD(lambda) để ước lượng hàm advantage, giảm đáng kể phương sai của policy gradient đổi lấy một mức thiên lệch kiểm soát được, đồng thời kết hợp tối ưu vùng tin cậy cho cả chính sách và hàm giá trị trên bài toán điều khiển liên tục nhiều chiều.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; kết quả thực nghiệm chính nằm trên mô phỏng chuyển động robot 3D model-free.
- Đoạn bằng chứng ngắn: "using value functions to substantially reduce the variance of policy gradient estimates at the cost of some bias"

## S150 — Proximal Policy Optimization Algorithms

- Nhà xuất bản / Tổ chức: arXiv / OpenAI (John Schulman, Filip Wolski, Prafulla Dhariwal, Alec Radford, Oleg Klimov, 2017)
- URL: https://arxiv.org/abs/1707.06347
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: PPO đề xuất hàm mục tiêu thay thế (surrogate objective) cho phép thực hiện nhiều epoch cập nhật minibatch trên cùng một lô dữ liệu thu thập, giữ được nhiều lợi ích ổn định của TRPO nhưng đơn giản hơn để triển khai, tổng quát hơn và có hiệu suất mẫu thực nghiệm tốt hơn.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; công thức clipped surrogate objective và phân tích nhạy siêu tham số nằm trong bản PDF.
- Đoạn bằng chứng ngắn: "we propose a novel objective function that enables multiple epochs of minibatch updates."

## S151 — Direct Preference Optimization: Your Language Model is Secretly a Reward Model

- Nhà xuất bản / Tổ chức: arXiv / NeurIPS 2023 (Rafael Rafailov et al.)
- URL: https://arxiv.org/abs/2305.18290
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: DPO tham số hóa lại mô hình phần thưởng trong RLHF để rút ra chính sách tối ưu ở dạng đóng, chuyển bài toán căn chỉnh sở thích người dùng thành hàm mất mát phân loại đơn giản mà không cần huấn luyện reward model riêng hay lấy mẫu online trong quá trình tinh chỉnh.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; thử nghiệm báo cáo trong abstract tập trung vào kiểm soát cảm xúc, tóm tắt văn bản và hội thoại một lượt (single-turn).
- Đoạn bằng chứng ngắn: "allowing us to solve the standard RLHF problem with only a simple classification loss."

## S152 — DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models

- Nhà xuất bản / Tổ chức: arXiv / DeepSeek-AI (Zhihong Shao et al., 2024)
- URL: https://arxiv.org/abs/2402.03300
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: DeepSeekMath giới thiệu Group Relative Policy Optimization (GRPO), một biến thể của PPO giúp tăng cường năng lực suy luận toán học đồng thời tối ưu mức tiêu thụ bộ nhớ của PPO (kết hợp quy trình lọc 120B token toán từ Common Crawl giúp mô hình 7B đạt 51.7% trên MATH).
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; công thức chuẩn hóa advantage theo nhóm và loại bỏ critic model chi tiết nằm trong phần nội dung PDF.
- Đoạn bằng chứng ngắn: "we introduce Group Relative Policy Optimization (GRPO), a variant of Proximal Policy Optimization (PPO), that enhances mathematical reasoning abilities"

## S153 — DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning

- Nhà xuất bản / Tổ chức: arXiv / DeepSeek-AI (2025)
- URL: https://arxiv.org/abs/2501.12948
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: DeepSeek-R1 chứng minh năng lực suy luận của LLM có thể được kích hoạt bằng học tăng cường thuần túy mà không cần quỹ đạo suy luận gán nhãn thủ công, làm nổi sinh các hành vi như tự phản biện, kiểm chứng và thích nghi chiến lược trên các tác vụ có thể kiểm chứng (toán, lập trình thi đấu, STEM) và có thể chưng cất sang mô hình nhỏ hơn.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; chi tiết kiến trúc reward kiểm chứng, đa giai đoạn SFT/RL cho bản R1 đầy đủ và giới hạn đọc hiểu ngôn ngữ nằm trong bản PDF.
- Đoạn bằng chứng ngắn: "the reasoning abilities of LLMs can be incentivized through pure reinforcement learning (RL), obviating the need for human-labeled reasoning trajectories."

## S154 — Back to Basics: Revisiting REINFORCE Style Optimization for Learning from Human Feedback in LLMs

- Nhà xuất bản / Tổ chức: arXiv / Cohere For AI (Arash Ahmadian et al., 2024)
- URL: https://arxiv.org/abs/2402.14740
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Nghiên cứu lập luận rằng nhiều thành phần phức tạp và tốn chi phí tính toán của PPO là không cần thiết trong ngữ cảnh RLHF cho LLM, và các biến thể tối ưu kiểu REINFORCE đơn giản hơn nhiều (như RLOO trong bài báo) có thể vượt qua cả PPO lẫn các phương pháp không dùng RL như DPO và RAFT.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; công thức baseline leave-one-out cụ thể (RLOO) và phân tích phương sai nằm trong toàn văn PDF.
- Đoạn bằng chứng ngắn: "many components of PPO are unnecessary in an RLHF context and that far simpler REINFORCE-style optimization variants outperform both PPO"

## S155 — Forecasting: Principles and Practice (3rd ed.) — Chapter 9: ARIMA models

- Nhà xuất bản / Tổ chức: OTexts / Monash University (Rob J. Hyndman, George Athanasopoulos)
- URL: https://otexts.com/fpp3/arima.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Chapter 9 Introduction & Section 9.1 Stationarity and differencing
- Khẳng định được nâng đỡ: Giáo trình FPP3 phân biệt rõ hai họ dự báo chuỗi thời gian bổ trợ nhau: mô hình làm mượt hàm mũ (ETS) mô tả xu hướng và mùa vụ, trong khi ARIMA mô tả cấu trúc tự tương quan và dựa trên nền tảng tính dừng (stationarity) cùng kỹ thuật lấy sai phân (differencing).
- Giới hạn phạm vi: Ví dụ mã nguồn trong FPP3 sử dụng hệ sinh thái R (fable/tsibble); chỉ xác minh phần mở đầu Chương 9 và Mục 9.1 trên bản HTML trực tuyến (truy xuất qua curl do kết nối urllib mặc định bị đóng).
- Đoạn bằng chứng ngắn: "ARIMA models aim to describe the autocorrelations in the data."

## S156 — Kalman and Bayesian Filters in Python

- Nhà xuất bản / Tổ chức: GitHub Open-Source Textbook (Roger R. Labbe Jr.)
- URL: https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Repository README (HTML)
- Khẳng định được nâng đỡ: Giáo trình mã nguồn mở bằng Jupyter Notebook và Python của Roger Labbe xây dựng trực giác thực hành về lọc trạng thái dưới nhiễu đo lường, bao phủ bộ lọc Bayes rời rạc, Kalman Filter, Extended Kalman Filter (EKF), Unscented Kalman Filter (UKF) và Particle Filter.
- Giới hạn phạm vi: Giáo trình chủ đích nhấn mạnh trực giác và mô phỏng thực nghiệm thay vì chứng minh giải tích hình thức; chỉ xác minh phần tổng quan README trên trang GitHub.
- Đoạn bằng chứng ngắn: "Introductory text for Kalman and Bayesian filters. All code is written in Python, and the book itself is written using Jupyter Notebook"

## S157 — Hawkes processes in finance

- Nhà xuất bản / Tổ chức: arXiv (Emmanuel Bacry, Iacopo Mastromatteo, Jean-François Muzy, 2015)
- URL: https://arxiv.org/abs/1502.04592
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Bài tổng quan hệ thống hóa định nghĩa, tính chất và ứng dụng thực nghiệm của quá trình điểm đa biến tự kích thích Hawkes trong tài chính tần suất cao, bao gồm ước lượng độ biến động ở mức từng giao dịch và phân tích ổn định/vi cấu trúc thị trường.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv (bản tổng quan học thuật xuất bản năm 2015, không bao gồm các phát triển phi tuyến hoặc neural Hawkes về sau).
- Đoạn bằng chứng ngắn: "Hawkes processes constitute a particular class of multivariate point processes that has become very popular in empirical high frequency finance"

## S158 — XGBoost: A Scalable Tree Boosting System

- Nhà xuất bản / Tổ chức: arXiv / ACM KDD 2016 (Tianqi Chen, Carlos Guestrin)
- URL: https://arxiv.org/abs/1603.02754
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: XGBoost kết hợp thuật toán tách nhánh nhận biết dữ liệu thưa (sparsity-aware), kỹ thuật phác thảo phân vị có trọng số (weighted quantile sketch) cho học cây xấp xỉ, cùng tối ưu mẫu truy cập cache, nén dữ liệu và phân mảnh để mở rộng gradient tree boosting lên hàng tỷ mẫu.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; bài báo KDD 2016 mô tả kiến trúc hệ thống gốc trước các bản mở rộng histogram/GPU thế hệ sau.
- Đoạn bằng chứng ngắn: "We propose a novel sparsity-aware algorithm for sparse data and weighted quantile sketch for approximate tree learning."

## S159 — A Unified Approach to Interpreting Model Predictions

- Nhà xuất bản / Tổ chức: arXiv / NeurIPS 2017 (Scott M. Lundberg, Su-In Lee)
- URL: https://arxiv.org/abs/1705.07874
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: SHAP (SHapley Additive exPlanations) xây dựng khung thống nhất gán giá trị tầm quan trọng đặc trưng cho từng dự báo riêng lẻ dựa trên lớp thước đo cộng tính, thống nhất sáu phương pháp hiện có và chứng minh tồn tại nghiệm duy nhất thỏa mãn tập tiên đề mong muốn.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; cần lưu ý phân biệt tính giải thích tương quan (feature attribution) với quan hệ nhân quả trong dữ liệu tài chính có đa cộng tuyến.
- Đoạn bằng chứng ngắn: "To address this problem, we present a unified framework for interpreting predictions, SHAP (SHapley Additive exPlanations)."

## S160 — Quantitative Research — Innovations (HRP, DSR, PBO)

- Nhà xuất bản / Tổ chức: QuantResearch.org (Marcos López de Prado)
- URL: https://www.quantresearch.org/Innovations.htm
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: HRP, Deflated Sharpe Ratio (DSR) & Probability of Backtest Overfitting (PBO)
- Khẳng định được nâng đỡ: Tài liệu tổng hợp chính thức của Marcos López de Prado nêu ba đóng góp cốt lõi cho phân bổ danh mục và kiểm định chiến lược: HRP khắc phục tính bất ổn, tập trung và thiếu minh bạch của bộ tối ưu bậc hai Markowitz CLA (giảm phương sai out-of-sample trên mô phỏng Monte Carlo); DSR hiệu chỉnh Sharpe Ratio cho sai lệch chọn lọc dưới kiểm định bội; và PBO ước lượng xác suất mô phỏng lịch sử bị overfitting.
- Giới hạn phạm vi: Trang tóm tắt chính thức các công trình trên cổng tác giả (thay cho SSRN bị từ chối kết nối); công thức chi tiết và chứng minh thực nghiệm nằm trong các bài báo gốc trên Journal of Portfolio Management và Journal of Computational Finance.
- Đoạn bằng chứng ngắn: "HRP portfolios address three major concerns of quadratic optimizers in general and Markowitz’s CLA in particular: Instability, concentration and opacity."

## S161 — Nonlinear shrinkage estimation of large-dimensional covariance matrices

- Nhà xuất bản / Tổ chức: arXiv / Annals of Statistics (Olivier Ledoit, Michael Wolf, 2012)
- URL: https://arxiv.org/abs/1207.5322
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Khi số chiều lớn so với kích thước mẫu, ma trận hiệp phương sai mẫu bị điều kiện kém; Ledoit & Wolf mở rộng ước lượng co cụm tuyến tính (co các trị riêng mẫu về trung bình chung trong khi giữ vector riêng mẫu) sang biến đổi phi tuyến các trị riêng mẫu tiệm cận ước lượng oracle.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; kết quả tiệm cận lớn chiều giả định các điều kiện phân phối/bất biến xoay trong lý thuyết ma trận ngẫu nhiên.
- Đoạn bằng chứng ngắn: "the sample covariance matrix is known to perform poorly and may suffer from ill-conditioning."

## S162 — Training Compute-Optimal Large Language Models

- Nhà xuất bản / Tổ chức: arXiv / DeepMind (Jordan Hoffmann et al., 2022)
- URL: https://arxiv.org/abs/2203.15556
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Từ thực nghiệm trên hơn 400 mô hình ngôn ngữ (70M–16B tham số, 5B–500B token), nhóm DeepMind chỉ ra để tối ưu ngân sách tính toán huấn luyện (compute-optimal) cần mở rộng số tham số và số token theo tỷ lệ bằng nhau (tăng gấp đôi kích thước mô hình thì tăng gấp đôi số token), được kiểm chứng bằng mô hình Chinchilla 70B vượt Gopher 280B ở cùng ngân sách FLOPs.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; quy luật Chinchilla tối ưu hóa chi phí huấn luyện (training FLOPs), không trực tiếp tối ưu chi phí suy luận (inference-optimal overtraining).
- Đoạn bằng chứng ngắn: "for every doubling of model size the number of training tokens should also be doubled."

## S163 — Conservative Q-Learning for Offline Reinforcement Learning

- Nhà xuất bản / Tổ chức: arXiv / NeurIPS 2020 (Aviral Kumar, Aurick Zhou, George Tucker, Sergey Levine)
- URL: https://arxiv.org/abs/2006.04779
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Để khắc phục hiện tượng ước lượng quá cao (overestimation) do lệch phân phối trong học tăng cường ngoại tuyến (offline RL), CQL bổ sung thành phần điều chuẩn Q-value vào sai số Bellman chuẩn nhằm học hàm Q bảo thủ làm cận dưới cho giá trị thực của chính sách hiện tại.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; hiệu năng phụ thuộc vào độ mạnh điều chuẩn bảo thủ và mức độ bao phủ của tập dữ liệu tĩnh.
- Đoạn bằng chứng ngắn: "we propose conservative Q-learning (CQL), which aims to address these limitations by learning a conservative Q-function"

## S164 — Offline Reinforcement Learning with Implicit Q-Learning

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2022 (Ilya Kostrikov, Ashvin Nair, Sergey Levine)
- URL: https://arxiv.org/abs/2110.06169
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: IQL tránh hoàn toàn việc truy vấn giá trị của các hành động chưa từng thấy ngoài tập dữ liệu bằng cách hồi quy expectile bậc trên (upper expectile) để ước lượng hàm giá trị trạng thái, lan truyền ngược vào hàm Q rồi trích xuất chính sách qua advantage-weighted behavioral cloning.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; kiểm chứng thực nghiệm chính trong abstract nằm trên bộ chuẩn D4RL và tinh chỉnh online sau khởi tạo offline.
- Đoạn bằng chứng ngắn: "We propose an offline RL method that never needs to evaluate actions outside of the dataset"

## S165 — FP8 Formats for Deep Learning

- Nhà xuất bản / Tổ chức: arXiv / NVIDIA, Arm, Intel (Paulius Micikevicius et al., 2022)
- URL: https://arxiv.org/abs/2209.05433
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Bài báo đề xuất chuẩn trao đổi nhị phân dấu phẩy động 8-bit (FP8) gồm hai định dạng E4M3 (4-bit mũ, 3-bit định trị, mở rộng dải động bằng cách không biểu diễn vô cùng và chỉ dành một mẫu bit cho NaN) và E5M2 (tuân theo quy ước IEEE 754 cho giá trị đặc biệt), đạt chất lượng huấn luyện tương đương 16-bit trên các tác vụ ảnh và ngôn ngữ.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; quy tắc scaling per-tensor/delayed scaling và hỗ trợ phần cứng cụ thể (Hopper/Blackwell) nằm trong toàn văn và tài liệu kiến trúc GPU.
- Đoạn bằng chứng ngắn: "we propose an 8-bit floating point (FP8) binary interchange format consisting of two encodings - E4M3"

## S166 — Full and fast calibration of the Heston stochastic volatility model

- Nhà xuất bản / Tổ chức: arXiv / European Journal of Operational Research (Yiran Cui, Sebastian del Baño Rollin, Guido Germano, 2015)
- URL: https://arxiv.org/abs/1511.08718
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv HTML)
- Khẳng định được nâng đỡ: Bài báo xây dựng thuật toán hiệu chỉnh mô hình độ biến động ngẫu nhiên Heston dạng bình phương tối thiểu phi tuyến, sử dụng biểu diễn hàm đặc trưng tránh gián đoạn chuyển nhánh phức (branch switching) và rút ra gradient giải tích cho giá quyền chọn vanilla giúp nhanh hơn khoảng 10 lần so với gradient số.
- Giới hạn phạm vi: Chỉ xác minh phần abstract HTML trên arXiv; tập trung vào hiệu chỉnh quyền chọn vanilla theo mô hình Heston và không trực tiếp bao phủ định giá SABR hay biến động thô (rough volatility).
- Đoạn bằng chứng ngắn: "modify it to avoid discontinuities caused by branch switchings of complex functions."

## S167 — Intermediate Quantitative Economics with Python

- Nhà xuất bản / Tổ chức: QuantEcon (Thomas J. Sargent, John Stachurski)
- URL: https://python.quantecon.org/intro.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Lecture Series Overview & Table of Contents
- Khẳng định được nâng đỡ: Chuỗi bài giảng mở của QuantEcon (Thomas J. Sargent & John Stachurski) trình bày mô hình hóa kinh tế định lượng bằng Python, bao phủ đại số tuyến tính số (QR, SVD), phương pháp Newton, xác suất ma trận, cập nhật Bayes, quá trình tỷ số hợp lý và động học chuỗi thời gian AR/VAR.
- Giới hạn phạm vi: Chỉ xác minh trang giới thiệu và mục lục của chuỗi bài giảng Intermediate Quantitative Economics with Python; chưa kiểm toán từng notebook mã nguồn cụ thể.
- Đoạn bằng chứng ngắn: "This website presents a set of lectures on quantitative economic modeling, designed and written by Thomas J. Sargent and John Stachurski."

## S168 — In Search of an Understandable Consensus Algorithm

- Nhà xuất bản / Tổ chức: Diego Ongaro & John Ousterhout / USENIX ATC '14
- URL: https://files.usenix.org/s3fs-public/cdn/atc14-paper-ongaro.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 5 (The Raft consensus algorithm, §5.4 Safety)
- Khẳng định được nâng đỡ: Raft tách bài toán đồng thuận replicated log thành leader election, log replication và safety; leader mới bắt buộc phải chứa toàn bộ log entries đã commit ở các term trước (Leader Completeness) nhờ điều kiện bỏ phiếu và randomized election timers.
- Giới hạn phạm vi: Phiên bản ATC '14 trình bày mô hình crash-fault (không Byzantine); không bao gồm phân tích chi tiết của luận án mở rộng về membership single-server sau này.
- Đoạn bằng chứng ngắn: "Raft is an algorithm for managing a replicated log"

## S169 — Consistency

- Nhà xuất bản / Tổ chức: Jepsen, LLC (Kyle Kingsbury)
- URL: https://jepsen.io/consistency
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Models; Phenomena; Dependencies
- Khẳng định được nâng đỡ: Consistency model là một safety property định nghĩa tập các histories hợp lệ mà hệ thống phân tán có thể thực thi, thường được đặc tả bằng các anomalies/phenomena bị cấm (như G1a Aborted Read) hoặc đồ thị phụ thuộc không chu trình.
- Giới hạn phạm vi: Trang tổng quan dẫn nhập các khái niệm và liên kết tới từng mô hình riêng lẻ, không thay thế chứng minh hình thức cho từng hệ thống cụ thể.
- Đoạn bằng chứng ngắn: "Formally, a consistency model defines a set of"

## S170 — Linearizability

- Nhà xuất bản / Tổ chức: Jepsen, LLC (Kyle Kingsbury)
- URL: https://jepsen.io/consistency/models/linearizable
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Linearizability; Formally
- Khẳng định được nâng đỡ: Linearizability là mô hình nhất quán mạnh trên một đối tượng đơn lẻ, yêu cầu mọi thao tác có vẻ thực thi nguyên tử theo thứ tự tôn trọng real-time ordering, và không thể duy trì total/sticky availability khi xảy ra network partition.
- Giới hạn phạm vi: Chỉ áp dụng phạm vi single-object (muốn tuyến tính hóa đa đối tượng/giao dịch cần Strict Serializability); trang tóm tắt dựa trên Herlihy & Wing (1990) và Viotti & Vukolić.
- Đoạn bằng chứng ngắn: "Linearizability is one of the strongest single-object consistency models, and implies that every operation appears to take place atomically"

## S171 — Time, Clocks, and the Ordering of Events in a Distributed System

- Nhà xuất bản / Tổ chức: Leslie Lamport / Communications of the ACM (Vol. 21, No. 7, 1978)
- URL: https://lamport.azurewebsites.net/pubs/time-clocks.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: The Partial Ordering; Logical Clocks
- Khẳng định được nâng đỡ: Quan hệ happens-before giữa các sự kiện trong hệ phân tán chỉ định nghĩa một partial ordering; logical clocks gán nhãn số thỏa Clock Condition (a -> b suy ra C(a) < C(b)) và có thể mở rộng thành total ordering để giải bài toán đồng bộ.
- Giới hạn phạm vi: Logical clocks đơn thuần không suy ngược được quan hệ nhân quả từ nhãn thời gian (C(a) < C(b) không suy ra a -> b) và không phản ánh trực tiếp thời gian vật lý nếu không thêm cơ chế đồng bộ đồng hồ vật lý.
- Đoạn bằng chứng ngắn: ""happened before" is therefore only a partial ordering"

## S172 — Impossibility of Distributed Consensus with One Faulty Process

- Nhà xuất bản / Tổ chức: Michael J. Fischer, Nancy A. Lynch & Michael S. Paterson / Journal of the ACM (Vol. 32, No. 2, 1985; MIT CSAIL)
- URL: https://groups.csail.mit.edu/tds/papers/Lynch/jacm85.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 3 (Main Result, Theorem 1, Lemma 2)
- Khẳng định được nâng đỡ: Trong mô hình hoàn toàn bất đồng bộ (asynchronous) không giả định cận trên độ trễ thông điệp hay tốc độ xử lý, không tồn tại giao thức đồng thuận tất định nào luôn kết thúc đúng (totally correct) dù chỉ có một tiến trình bị crash.
- Giới hạn phạm vi: Kết quả bất khả thi áp dụng cho mô hình hoàn toàn bất đồng bộ và tất định; thực tế các hệ thống vượt qua bằng partial synchrony, randomization hoặc failure detectors.
- Đoạn bằng chứng ngắn: "every protocol for this problem has the possibility of nontermination"

## S173 — Perspectives on the CAP Theorem

- Nhà xuất bản / Tổ chức: Seth Gilbert & Nancy A. Lynch / IEEE Computer (Vol. 45, No. 2, 2012; MIT CSAIL)
- URL: https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Section 1 (Introduction); Section 2 (The CAP Theorem)
- Khẳng định được nâng đỡ: Định lý CAP minh họa đánh đổi tổng quát giữa safety (Consistency — mọi phản hồi đều đúng theo đặc tả) và liveness (Availability) khi mạng phân mảnh (Partition) trong hệ phân tán không đáng tin cậy.
- Giới hạn phạm vi: Đây là bài tổng quan/phân tích năm 2012 đặt chứng minh CAP (Gilbert & Lynch 2002) trong bối cảnh rộng hơn của lý thuyết phân tán; yêu cầu xác định rõ ngữ nghĩa consistency/availability theo từng dịch vụ.
- Đoạn bằng chứng ngắn: "Consistency (as defined in the CAP Theorem) is a classic safety property: every response sent to a client is correct."

## S174 — Logical Physical Clocks and Consistent Snapshots in Globally Distributed Databases

- Nhà xuất bản / Tổ chức: Sandeep Kulkarni, Murat Demirbas, Deepak Madeppa, Bharadwaj Avva & Marcelo Leone / SUNY Buffalo CSE Technical Report 2014-04
- URL: https://cse.buffalo.edu/tech-reports/2014-04.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 1 (Introduction); Section 3 (HLC Algorithm)
- Khẳng định được nâng đỡ: Hybrid Logical Clock (HLC) kết hợp theo dõi nhân quả của logical clock (e hb f suy ra hlc.e < hlc.f) với giá trị luôn bám sát đồng hồ vật lý NTP trong khuôn dạng 64-bit, giúp đọc consistent snapshot mà không cần phần cứng đồng hồ nguyên tử.
- Giới hạn phạm vi: Bản Technical Report 2014-04; độ bám sát thời gian thực phụ thuộc cận lệch NTP và HLC không tự thay thế giao thức kiểm soát đồng thời hay ngăn xung đột ghi.
- Đoạn bằng chứng ngắn: "captures the causality relationship like logical clocks"

## S175 — Spanner: Google's Globally-Distributed Database

- Nhà xuất bản / Tổ chức: James C. Corbett et al. (Google, Inc.) / USENIX OSDI '12
- URL: https://www.usenix.org/system/files/conference/osdi12/osdi12-final-16.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 3 (TrueTime); Section 4.1 (Timestamp Management & Commit Wait)
- Khẳng định được nâng đỡ: Spanner phân mảnh dữ liệu qua nhiều nhóm Paxos toàn cầu và dùng TrueTime API (dựa trên GPS và đồng hồ nguyên tử) để biểu diễn sai số đồng hồ có cận trên, kết hợp cơ chế Commit Wait nhằm bảo đảm external consistency và lock-free read-only transactions.
- Giới hạn phạm vi: Thiết kế và số đo gắn với hạ tầng Google datacenter có phần cứng GPS/atomic clocks và phiên bản OSDI 2012; độ trễ commit chịu trực tiếp cận sai số epsilon của TrueTime.
- Đoạn bằng chứng ngắn: "novel time API that exposes clock uncertainty."

## S176 — RocksDB Overview

- Nhà xuất bản / Tổ chức: Meta / RocksDB Wiki
- URL: https://github.com/meta/rocksdb/wiki/RocksDB-Overview
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Section 3 (High Level Architecture); Section 4 (Features)
- Khẳng định được nâng đỡ: RocksDB tổ chức lưu trữ LSM-tree qua ba thành phần cốt lõi: memtable trên RAM, logfile (WAL ghi tuần tự) và sstfile đã sắp xếp trên đĩa sau khi flush memtable, hỗ trợ range scan, WriteBatch nguyên tử và snapshot nhất quán theo thời điểm.
- Giới hạn phạm vi: Tài liệu wiki kiến trúc tổng quan không chốt theo một release cố định; chi tiết write/read/space amplification phụ thuộc cấu hình compaction và phần cứng lưu trữ.
- Đoạn bằng chứng ngắn: "The data in an sstfile is sorted to facilitate easy lookup of keys."

## S177 — FoundationDB: A Distributed Unbundled Transactional Key Value Store

- Nhà xuất bản / Tổ chức: Jingyu Zhou et al. (Apple Inc., Snowflake Inc., Antithesis) / ACM SIGMOD '21
- URL: https://www.foundationdb.org/files/fdb-paper.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 2.3 (Architecture); Section 2.4.2 (Support Strict Serializability); Section 4 (Simulation Testing)
- Khẳng định được nâng đỡ: FoundationDB tách rời transaction management, log system và storage system (unbundled architecture), đạt Strict Serializability nhờ kết hợp OCC + MVCC qua Sequencer cấp read/commit version, và kiểm thử toàn bộ mã nguồn thực trong deterministic discrete-event simulation với fault injection.
- Giới hạn phạm vi: Hướng tới tải OLTP đọc nhiều, kích thước giao dịch nhỏ và độ tranh chấp thấp; kiến trúc mô phỏng tất định đòi hỏi mã server viết bằng Flow single-threaded actor model.
- Đoạn bằng chứng ngắn: "Sequencer assigns read and commit versions to transactions."

## S178 — Safety

- Nhà xuất bản / Tổ chức: TigerBeetle
- URL: https://docs.tigerbeetle.com/concepts/safety/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Strict Serializability; High Availability; Storage Fault Tolerance; Software Reliability
- Khẳng định được nâng đỡ: TigerBeetle chỉ hỗ trợ Strict Serializability trên một core kết hợp end-to-end idempotency, dùng Viewstamped Replication và flexible quorums cho failover tự động, đồng thời checksum/hash-chain toàn bộ dữ liệu với Protocol Aware Recovery và kiểm thử mô phỏng VOPR ở tốc độ 1000x.
- Giới hạn phạm vi: Tài liệu vendor cho cơ sở dữ liệu OLTP kế toán chuyên biệt (không phải CSDL đa dụng); không thay thế kiểm chứng độc lập bên thứ ba hoặc đo đạc trên phần cứng mục tiêu.
- Đoạn bằng chứng ngắn: "providing a strong guarantee that no corruption or tampering happened."

## S179 — How to do distributed locking

- Nhà xuất bản / Tổ chức: Martin Kleppmann
- URL: https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Making the lock safe with fencing; Redlock & timing assumptions
- Khẳng định được nâng đỡ: Để đảm bảo an toàn dữ liệu (correctness) khi client có thể bị GC pause hoặc trễ mạng làm hết hạn lease, khóa phân tán phải cấp fencing token tăng đơn điệu nghiêm ngặt và storage server phải chủ động từ chối ghi có token cũ; Redlock dựa vào giả định đồng bộ thời gian nên có thể vi phạm safety khi giả định bị phá vỡ.
- Giới hạn phạm vi: Bài phân tích kỹ thuật (2016) tập trung vào mô hình mạng bất đồng bộ và phân biệt lock cho efficiency với correctness; không phải chứng minh hình thức máy kiểm chứng và tồn tại tranh luận từ tác giả Redis.
- Đoạn bằng chứng ngắn: "As soon as those timing assumptions are broken, Redlock may violate its safety properties"

## S180 — The Tail at Scale

- Nhà xuất bản / Tổ chức: Jeffrey Dean & Luiz André Barroso / Communications of the ACM (Vol. 56, No. 2, 2013)
- URL: https://www.barroso.org/publications/TheTailAtScale.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Introduction; Living with Latency Variability (Hedged Requests, Tied Requests); Table 1
- Khẳng định được nâng đỡ: Ở hệ thống fan-out quy mô lớn, tỷ lệ nhỏ các yêu cầu chậm cục bộ khuếch đại mạnh thành tail latency (ví dụ Table 1: p99 một leaf là 10ms nhưng chờ 100% leaf đạt 140ms); kỹ thuật hedged requests và tied requests với cơ chế hủy sớm giúp giảm đuôi độ trễ với chi phí tải phụ thấp.
- Giới hạn phạm vi: Số liệu thực nghiệm trích từ hệ thống nội bộ Google năm 2013 (BigTable và cây tìm kiếm fan-out); hiệu quả hedged/tied requests phụ thuộc đặc tính idempotent và tải hàng đợi thực tế.
- Đoạn bằng chứng ngắn: "It is challenging for service providers to keep the tail"

## S181 — Apache Kafka 4.4 Documentation: Design

- Nhà xuất bản / Tổ chức: Apache Software Foundation (Apache Kafka)
- URL: https://kafka.apache.org/44/design/design/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Message Delivery Semantics; Replication (Replicated Logs: Quorums, ISRs, and State Machines)
- Khẳng định được nâng đỡ: Mỗi partition Kafka là một replicated log: một thông điệp chỉ được coi là committed khi tất cả các in-sync replicas (ISR) đã ghi vào log của chúng, bảo đảm leader mới được bầu từ ISR vẫn giữ thông điệp đã commit miễn còn ít nhất một replica sống.
- Giới hạn phạm vi: Tài liệu gắn với phiên bản Apache Kafka 4.4; bảo đảm bền vững và delivery semantics (at-most-once / at-least-once / exactly-once) phụ thuộc cấu hình acks, min.insync.replicas và unclean leader election.
- Đoạn bằng chứng ngắn: "A message is considered committed only when all replicas in the in-sync replicas (ISR) for that partition have applied it"

## S182 — Lightweight Asynchronous Snapshots for Distributed Dataflows

- Nhà xuất bản / Tổ chức: Paris Carbone, Gyula Fóra, Stephan Ewen, Seif Haridi & Kostas Tzoumas / arXiv:1506.08603
- URL: https://arxiv.org/pdf/1506.08603
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 3 (Asynchronous Barrier Snapshotting); Section 4 (Implementation in Apache Flink)
- Khẳng định được nâng đỡ: Thuật toán Asynchronous Barrier Snapshotting (ABS) chèn các barrier markers vào dòng dữ liệu để tạo global snapshot nhất quán bất đồng bộ không dừng toàn hệ thống, chỉ lưu trạng thái operator trên đồ thị không chu trình (acyclic) và ghi log tối thiểu cho back-edges trên đồ thị có chu trình.
- Giới hạn phạm vi: Preprint arXiv v1 (2015) mô tả thiết kế ABS ban đầu trên Apache Flink; yêu cầu kênh truyền FIFO và không bao phủ các cải tiến sau này như unaligned checkpoints.
- Đoạn bằng chứng ngắn: "Our solution provides asynchronous state snapshots"

## S183 — Calvin: Fast Distributed Transactions for Partitioned Database Systems

- Nhà xuất bản / Tổ chức: Alexander Thomson, Thaddeus Diamond, Shu-Chun Weng, Kun Ren, Philip Shao & Daniel J. Abadi / ACM SIGMOD '12 (UMD CS)
- URL: https://www.cs.umd.edu/~abadi/papers/calvin-sigmod12.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section 1 (Background and Introduction); Section 3 (System Architecture)
- Khẳng định được nâng đỡ: Calvin tách hệ giao dịch phân tán thành sequencing layer, scheduling layer và storage layer: thay vì dùng Two-Phase Commit giữ khóa qua mạng, Calvin đồng thuận trước thứ tự toàn cục của transaction inputs rồi dùng deterministic locking để mọi replica thực thi tương đương tuần tự.
- Giới hạn phạm vi: Yêu cầu giao dịch thực thi tất định và biết trước (hoặc phân tích trước qua reconnaissance phase) read/write sets, hạn chế các giao dịch tương tác nhiều vòng tùy ý.
- Đoạn bằng chứng ngắn: "Calvin is constrained to respect whatever order the sequencer chooses."

## S184 — The φ Accrual Failure Detector

- Nhà xuất bản / Tổ chức: Naohiro Hayashibara, Xavier Défago, Rami Yared & Takuya Katayama / JAIST Research Report IS-RR-2004-010 (2004)
- URL: https://dspace.jaist.ac.jp/dspace/bitstream/10119/4784/1/IS-RR-2004-010.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract; Section III (Accrual Failure Detectors); Section IV (Implementation of the φ Accrual Failure Detector)
- Khẳng định được nâng đỡ: Thay vì trả kết quả nhị phân trust/suspect, φ Accrual Failure Detector tách lớp giám sát khỏi ngưỡng ứng dụng bằng cách xuất mức nghi ngờ liên tục φ(t_now) = -log10(P_later(t_now - T_last)) tự điều chỉnh theo phân phối khoảng thời gian đến của heartbeat thực tế.
- Giới hạn phạm vi: Bản báo cáo kỹ thuật JAIST 2004 (tiền thân bài SRDS 2004); ước lượng phân phối chuẩn trên cửa sổ mẫu có thể nhạy với mạng có phân phối đuôi nặng hoặc nghẽn đột ngột.
- Đoạn bằng chứng ngắn: "We present a novel abstraction, called accrual failure detectors, that emphasizes flexibility and expressiveness"

## S185 — Timeouts, retries, and backoff with jitter

- Nhà xuất bản / Tổ chức: Amazon Web Services (AWS Builders' Library / Marc Brooker)
- URL: https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Introduction; Timeouts; Retries and backoff; Jitter
- Khẳng định được nâng đỡ: Retry thuần túy kết hợp exponential backoff vẫn có thể gây cộng hưởng quá tải nếu nhiều client thử lại đồng bộ; thêm jitter (ngẫu nhiên hóa thời gian chờ) kết hợp timeout, token bucket và circuit breaker giúp dàn trải tải thử lại và tránh phóng đại sự cố cục bộ thành sập toàn hệ thống.
- Giới hạn phạm vi: Tài liệu thực hành kỹ thuật từ kinh nghiệm vận hành Amazon/AWS; tham số timeout, ngưỡng retry budget và loại jitter cần hiệu chỉnh riêng theo SLO và đặc tính dịch vụ.
- Đoạn bằng chứng ngắn: "Jitter adds some amount of randomness to the backoff to spread the retries around in time."

## S186 — etcd API guarantees

- Nhà xuất bản / Tổ chức: etcd Authors / Cloud Native Computing Foundation (etcd v3.7 Documentation)
- URL: https://etcd.io/docs/v3.7/learning/api_guarantees/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: KV APIs (Durability, Strict serializability, Linearizability); Watch APIs
- Khẳng định được nâng đỡ: etcd v3.7 bảo đảm durability và strict serializability (linearizability mặc định qua Raft consensus) cho mọi thao tác KV API theo revision toàn cục, đồng thời cho phép client chọn chế độ đọc serializable để giảm độ trễ với đánh đổi có thể đọc dữ liệu cũ so với quorum; Watch API bảo đảm ordered, unique, reliable và atomic trong cửa sổ lịch sử chưa compaction.
- Giới hạn phạm vi: Áp dụng cho tài liệu etcd v3.7; sự kiện Watch có độ trễ không bị chặn trên khi cụm không khỏe mạnh và lịch sử cũ hơn mốc compaction sẽ không còn truy cập được.
- Đoạn bằng chứng ngắn: "etcd ensures durability and strict serializability for all KV api calls."

## S187 — 28.3. Write-Ahead Logging (WAL)

- Nhà xuất bản / Tổ chức: The PostgreSQL Global Development Group (PostgreSQL 19 Documentation)
- URL: https://www.postgresql.org/docs/current/wal-intro.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Chapter 28. Reliability and the Write-Ahead Log — 28.3. Write-Ahead Logging (WAL)
- Khẳng định được nâng đỡ: Nguyên lý cốt lõi của Write-Ahead Logging (WAL) là mọi thay đổi đối với data files (bảng và chỉ mục) chỉ được ghi sau khi bản ghi WAL mô tả thay đổi đó đã được flush xuống lưu trữ bền vững, cho phép khôi phục sau crash bằng replay WAL mà không phải flush từng data page mỗi lần commit.
- Giới hạn phạm vi: URL docs/current trỏ tới bản hiện hành (PostgreSQL 19 tại thời điểm kiểm tra) và có thể thay đổi theo bản phát hành mới; độ bền vững thực tế còn phụ thuộc cấu hình fsync/synchronous_commit và hành vi write cache của ổ đĩa.
- Đoạn bằng chứng ngắn: "changes to data files (where tables and indexes reside) must be written only after those changes have been logged"

## S188 — Roofline: An Insightful Visual Performance Model for Floating-Point Programs and Multicore Architectures

- Nhà xuất bản / Tổ chức: UC Berkeley EECS (Technical Report No. UCB/EECS-2008-134, Oct 2008)
- URL: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/Archive/EECS-2008-134.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Section 3 (The Roofline Model)
- Khẳng định được nâng đỡ: Mô hình Roofline liên hệ hiệu năng dấu phẩy động khả đạt với cường độ tính toán (operational intensity, số phép tính trên mỗi byte lưu lượng DRAM sau bộ nhớ đệm) bằng giới hạn trên Min(Peak Floating Point Performance, Peak Memory Bandwidth × Operational Intensity) trên đồ thị log-log, phân định vùng bị giới hạn băng thông bộ nhớ và vùng bị giới hạn tính toán.
- Giới hạn phạm vi: Đọc Abstract và Section 3 từ toàn văn PDF UCB/EECS-2008-134 (trích xuất bằng pdftotext); mô hình gốc xây dựng cho chương trình dấu phẩy động trên CPU đa nhân (như AMD Opteron X2/X4), chưa bao gồm đặc thù Tensor Core GPU hay phân cấp bộ nhớ hiện đại.
- Đoạn bằng chứng ngắn: "The Roofline sets an upper bound on performance of a kernel"

## S189 — GPU Performance Background User's Guide

- Nhà xuất bản / Tổ chức: NVIDIA Documentation
- URL: https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/index.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: GPU Architecture & Understanding Performance (Arithmetic Intensity / ops:byte ratio)
- Khẳng định được nâng đỡ: Hiệu năng một hàm trên GPU bị giới hạn bởi băng thông bộ nhớ (memory bandwidth), băng thông tính toán (math bandwidth), hoặc độ trễ (latency); thuật toán bị math-limited khi arithmetic intensity lớn hơn tỷ lệ ops:byte của bộ xử lý và memory-limited khi nhỏ hơn (như các lớp element-wise, reduction/SoftMax, hoặc fully-connected với mini-batch size 1).
- Giới hạn phạm vi: Tài liệu hướng dẫn tổng quan chính thức của NVIDIA lấy ví dụ định lượng trên GPU Volta V100 (125 FP16 Tensor TFLOPS, ~900 GB/s DRAM, 3.1 TB/s L2) và giả định workload đủ lớn để bão hòa pipeline; tỷ lệ ops:byte thực tế thay đổi theo thế hệ GPU và kiểu dữ liệu.
- Đoạn bằng chứng ngắn: "limited by one of the following three factors; memory bandwidth, math bandwidth and latency."

## S190 — FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness

- Nhà xuất bản / Tổ chức: arXiv (preprint; Dao et al., 2022)
- URL: https://arxiv.org/abs/2205.14135
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: FlashAttention là thuật toán exact attention nhận thức I/O (IO-aware), dùng tiling để giảm lượt đọc/ghi giữa GPU HBM và on-chip SRAM, đạt ít truy cập HBM hơn standard attention và tối ưu trong một dải kích thước SRAM; đạt tăng tốc wall-clock 15% trên BERT-large (seq 512 so với kỷ lục MLPerf 1.1), 3x trên GPT-2 (seq 1K) và 2.4x trên Long-Range Arena (1K–4K).
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text/chứng minh độ phức tạp I/O); các con số tăng tốc gắn với cấu hình huấn luyện BERT-large/GPT-2/LRA và phần cứng GPU tại thời điểm bài báo năm 2022.
- Đoạn bằng chứng ngắn: "uses tiling to reduce the number of memory reads/writes between GPU high bandwidth memory (HBM) and GPU on-chip SRAM."

## S191 — FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning

- Nhà xuất bản / Tổ chức: arXiv (preprint; Tri Dao, 2023)
- URL: https://arxiv.org/abs/2307.08691
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: FlashAttention-2 khắc phục mức tận dụng chỉ 25–40% FLOPs lý thuyết của FlashAttention bằng cách giảm non-matmul FLOPs, song song hóa attention (kể cả một head đơn) qua các thread blocks để tăng occupancy, và phân bổ công việc giữa các warps để giảm giao tiếp qua shared memory; đạt tăng tốc khoảng 2x so với FlashAttention và 50–73% FLOPs lý thuyết trên A100 (tối đa 225 TFLOPs/s, 72% MFU khi huấn luyện mô hình GPT).
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text chi tiết thuật toán/kernel); các chỉ số 50–73% FLOPs lý thuyết và 225 TFLOPs/s gắn cụ thể với NVIDIA A100 trong kịch bản huấn luyện GPT.
- Đoạn bằng chứng ngắn: "distribute the work between warps to reduce communication through shared memory."

## S192 — FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision

- Nhà xuất bản / Tổ chức: arXiv (preprint; Shah et al., 2024)
- URL: https://arxiv.org/abs/2407.08608
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: FlashAttention-3 khai thác tính bất đồng bộ của Tensor Cores và TMA trên GPU Hopper (H100) qua warp-specialization để chồng lấp tính toán với truyền dữ liệu, xen kẽ block-wise matmul và softmax, kết hợp block quantization và incoherent processing cho FP8; đạt tăng tốc 1.5–2.0x trên H100 (tối đa 740 TFLOPs/s, 75% utilization với FP16; gần 1.2 PFLOPs/s với FP8 và sai số số học thấp hơn 2.6x so với baseline FP8 attention).
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text); các kỹ thuật TMA, warp-specialization và FP8 phụ thuộc trực tiếp vào kiến trúc phần cứng NVIDIA Hopper (H100), nơi FlashAttention-2 trước đó chỉ đạt 35% utilization.
- Đoạn bằng chứng ngắn: "overlap overall computation and data movement via warp-specialization and (2) interleave block-wise matmul and softmax operations"

## S193 — Efficient Memory Management for Large Language Model Serving with PagedAttention

- Nhà xuất bản / Tổ chức: arXiv / SOSP 2023 (Kwon et al.)
- URL: https://arxiv.org/abs/2309.06180
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: PagedAttention áp dụng nguyên lý bộ nhớ ảo và phân trang của hệ điều hành vào quản lý KV cache động trong hệ thống serving vLLM, giúp gần như triệt tiêu lãng phí bộ nhớ do phân mảnh/trùng lặp và cho phép chia sẻ KV cache linh hoạt trong và giữa các request; vLLM tăng thông lượng 2–4x ở cùng mức độ trễ so với FasterTransformer và Orca.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text cơ chế block table, copy-on-write hay preemption); mức tăng 2–4x phụ thuộc độ dài chuỗi, kích thước mô hình, thuật toán giải mã và mốc đối chiếu tại thời điểm SOSP 2023.
- Đoạn bằng chứng ngắn: "we propose PagedAttention, an attention algorithm inspired by the classical virtual memory and paging techniques in operating systems."

## S194 — SGLang: Efficient Execution of Structured Language Model Programs

- Nhà xuất bản / Tổ chức: arXiv (preprint; Zheng et al., 2023)
- URL: https://arxiv.org/abs/2312.07104
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: SGLang gồm ngôn ngữ frontend cho chương trình LLM phức tạp và runtime tối ưu bằng RadixAttention để tái sử dụng KV cache cùng compressed finite state machines để tăng tốc giải mã đầu ra có cấu trúc; đạt thông lượng cao hơn tới 6.4x trên các tác vụ agent control, logical reasoning, few-shot, JSON decoding, RAG và multi-turn chat.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về cấu trúc cây radix hay chính sách thu hồi cache); mức tăng tới 6.4x phụ thuộc lớn vào tỷ lệ chia sẻ tiền tố và loại workload đa lượt/có cấu trúc.
- Đoạn bằng chứng ngắn: "accelerates execution with novel optimizations like RadixAttention for KV cache reuse and compressed finite state machines"

## S195 — Orca: A Distributed Serving System for Transformer-Based Generative Models

- Nhà xuất bản / Tổ chức: USENIX OSDI '22 (Yu et al.)
- URL: https://www.usenix.org/conference/osdi22/presentation/yu
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (USENIX OSDI '22 presentation page)
- Khẳng định được nâng đỡ: ORCA đề xuất iteration-level scheduling (lập lịch ở mức từng vòng lặp sinh token thay vì mức request để request xong sớm trả kết quả ngay và request mới vào batch không cần chờ) kết hợp selective batching (chỉ batch một tập phép toán được chọn của Transformer); trên GPT-3 175B, ORCA đạt thông lượng cao hơn 36.9x ở cùng mức độ trễ so với NVIDIA FasterTransformer.
- Giới hạn phạm vi: Chỉ xác minh trên trang tóm tắt USENIX OSDI '22 (chưa đọc toàn văn PDF osdi22-yu.pdf); kết quả 36.9x đo trên GPT-3 175B so với FasterTransformer tại thời điểm OSDI '22 (trang web hiển thị '36:9×' do lỗi ký tự in ấn).
- Đoạn bằng chứng ngắn: "propose iteration-level scheduling, a new scheduling mechanism that schedules execution at the granularity of iteration (instead of request)"

## S196 — Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve

- Nhà xuất bản / Tổ chức: arXiv (preprint; Agrawal et al., 2024)
- URL: https://arxiv.org/abs/2403.02310
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: Sarathi-Serve giải quyết đánh đổi thông lượng–độ trễ khi xen kẽ prefill (độ trễ cao, bão hòa compute) và decode (độ trễ thấp, utilization thấp) bằng chunked-prefills (chia prefill thành các chunk kích thước gần bằng nhau) và stall-free scheduling (thêm request mới vào batch mà không dừng các decode đang chạy, đồng thời giảm pipeline bubbles); đạt năng lực phục vụ cao hơn 2.6x trên Mistral-7B (1 A100), tới 3.7x trên Yi-34B (2 A100) so với vLLM và tới 5.6x với pipeline parallelism trên Falcon-180B.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về chọn kích thước chunk hay overhead đọc lại KV cache); kết quả benchmark phụ thuộc ràng buộc tail latency, các mô hình thử nghiệm và phiên bản vLLM đối chiếu.
- Đoạn bằng chứng ngắn: "introduces chunked-prefills which splits a prefill request into near equal sized chunks and creates stall-free schedules"

## S197 — DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving

- Nhà xuất bản / Tổ chức: arXiv / OSDI 2024 (Zhong et al.)
- URL: https://arxiv.org/abs/2401.09670
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: DistServe tách pha prefill (tối ưu TTFT) và pha decoding (tối ưu TPOT) lên các GPU riêng để loại bỏ nhiễu chéo prefill–decoding, đồng tối ưu phân bổ tài nguyên và chiến lược song song hóa cho từng pha, đồng thời đặt vị trí theo băng thông cụm để giảm giao tiếp phát sinh do tách pha; phục vụ nhiều hơn 7.4x request hoặc SLO chặt hơn 12.6x trong khi vẫn đạt ràng buộc độ trễ cho >90% request.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về chi phí truyền trạng thái giữa GPU hay thuật toán tối ưu placement); hiệu quả goodput phụ thuộc vào băng thông liên kết cụm và ngưỡng SLO TTFT/TPOT của ứng dụng.
- Đoạn bằng chứng ngắn: "DistServe assigns prefill and decoding computation to different GPUs, hence eliminating prefill-decoding interferences."

## S198 — Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving

- Nhà xuất bản / Tổ chức: arXiv (preprint; Qin et al., Moonshot AI, 2024)
- URL: https://arxiv.org/abs/2407.00079
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: Mooncake (nền tảng phục vụ Kimi của Moonshot AI) áp dụng kiến trúc tách rời lấy KV cache làm trung tâm: tách cụm prefill và decoding, tận dụng CPU, DRAM và SSD chưa dùng hết của cụm GPU làm bộ nhớ đệm phân tán cho KV cache, kết hợp bộ lập lịch theo SLO và chính sách từ chối sớm dựa trên dự đoán khi quá tải; tăng tới 525% thông lượng trong kịch bản mô phỏng long-context và giúp Kimi xử lý thêm 75% request trên tải thực.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text 23 trang về cơ chế truyền dẫn hay chính sách early rejection); mức tăng 525% đến từ một số kịch bản mô phỏng long-context, còn mức tăng ghi nhận trên tải thực của Kimi là 75%.
- Đoạn bằng chứng ngắn: "features a KVCache-centric disaggregated architecture that separates the prefill and decoding clusters."

## S199 — DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model

- Nhà xuất bản / Tổ chức: arXiv (preprint; DeepSeek-AI, 2024)
- URL: https://arxiv.org/abs/2405.04434
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: DeepSeek-V2 (236B tổng tham số, 21B kích hoạt mỗi token, ngữ cảnh 128K) dùng Multi-head Latent Attention (MLA) nén sâu KV cache thành một vector ẩn (latent vector) và DeepSeekMoE tính toán thưa; so với DeepSeek 67B, mô hình tiết kiệm 42.5% chi phí huấn luyện, giảm 93.3% dung lượng KV cache và tăng thông lượng sinh tối đa lên 5.76 lần.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về công thức nén low-rank hay tách RoPE của MLA); các mức giảm 93.3% KV cache và tăng 5.76x throughput được so sánh trực tiếp với mốc DeepSeek 67B.
- Đoạn bằng chứng ngắn: "MLA guarantees efficient inference through significantly compressing the Key-Value (KV) cache into a latent vector"

## S200 — DeepSeek-V3 Technical Report

- Nhà xuất bản / Tổ chức: arXiv HTML (preprint; DeepSeek-AI, 2024)
- URL: https://arxiv.org/html/2412.19437v2
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract, Section 2.2 (Multi-Token Prediction), Section 3.3 (FP8 Training), Section 3.4 (Inference and Deployment)
- Khẳng định được nâng đỡ: DeepSeek-V3 (671B tổng tham số, 37B kích hoạt/token, dùng MLA và DeepSeekMoE cân bằng tải không auxiliary loss) áp dụng khung huấn luyện mixed precision FP8 phân hạt mịn (tile-wise 1×Nc, block-wise Nc×Nc cho các GEMM Linear trong khi giữ BF16/FP32 cho embedding, output head, MoE gating, normalization, attention), mục tiêu Multi-Token Prediction (MTP) tuần tự có thể tái dùng cho speculative decoding khi inference, và triển khai MoE tách prefilling (tối thiểu 32 GPU H800, TP4+SP+DP8, EP32, 32 redundant experts) với decoding (tối thiểu 320 GPU H800, TP4+SP+DP80, EP320, 64 GPU redundant/shared experts, all-to-all qua IB/IBGDA).
- Giới hạn phạm vi: Đọc bản arXiv HTML toàn văn v2 tập trung vào Abstract và các mục 2.2, 3.3, 3.4 (chưa đọc toàn bộ phần benchmark/post-training); cấu hình triển khai và chi phí huấn luyện (2.788M H800 GPU hours) gắn với hạ tầng cụm NVIDIA H800 có NVLink và InfiniBand.
- Đoạn bằng chứng ngắn: "propose a fine-grained mixed precision framework utilizing the FP8 data format for training DeepSeek-V3."

## S201 — Fast Inference from Transformers via Speculative Decoding

- Nhà xuất bản / Tổ chức: arXiv / ICML 2023 Oral (Leviathan et al.)
- URL: https://arxiv.org/abs/2211.17192
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: Speculative decoding tăng tốc giải mã autoregressive (vốn cần K lượt chạy tuần tự cho K token) bằng cách chạy song song mô hình lớn trên đầu ra của mô hình xấp xỉ hiệu quả hơn kèm phương pháp lấy mẫu mới, giúp giải mã chính xác (exact decoding) nhanh hơn mà không đổi phân phối đầu ra hay cần huấn luyện lại/đổi kiến trúc; đạt tăng tốc 2x–3x trên T5-XXL so với T5X chuẩn với đầu ra giống hệt.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về công thức lấy mẫu chấp nhận/từ chối và phân tích lý thuyết); mức tăng tốc thực tế phụ thuộc tỷ lệ khớp giữa mô hình xấp xỉ và mô hình đích cũng như tài nguyên tính toán dư ở bước kiểm chứng song song.
- Đoạn bằng chứng ngắn: "an algorithm to sample from autoregressive models faster without any changes to the outputs, by computing several tokens in parallel."

## S202 — EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty

- Nhà xuất bản / Tổ chức: arXiv (preprint; Li et al., 2024)
- URL: https://arxiv.org/abs/2401.15077
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: EAGLE thực hiện speculative sampling bằng tự hồi quy ở mức đặc trưng tầng áp chót (second-to-top-layer feature) thay vì mức token và bổ sung chuỗi token dịch trước một bước thời gian để khử bất định trong dự đoán feature; trên LLaMA2-Chat 70B đạt tăng tốc độ trễ 2.7x–3.5x và gấp đôi thông lượng trong khi vẫn bảo toàn phân phối văn bản sinh ra.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về kiến trúc bộ dự đoán feature và chi phí huấn luyện kèm); đánh giá thực hiện trên Vicuna, LLaMA2-Chat và Mixtral 8x7B Instruct trong các tác vụ đối thoại, mã nguồn, toán và instruction following.
- Đoạn bằng chứng ngắn: "autoregression at the feature (second-to-top-layer) level is more straightforward than at the token level."

## S203 — AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration

- Nhà xuất bản / Tổ chức: arXiv / MLSys 2024 Best Paper Award (Lin et al.)
- URL: https://arxiv.org/abs/2306.00978
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: AWQ là phương pháp lượng tử hóa weight-only bit thấp dựa trên phát hiện chỉ bảo vệ 1% trọng số trọng yếu (nhận diện qua phân phối activation thay vì weights) đã giảm mạnh sai số; AWQ dùng phép biến đổi tương đương scale các kênh trọng yếu bằng thống kê activation offline mà không cần backpropagation/reconstruction (tránh overfitting tập hiệu chuẩn), kết hợp khung TinyChat cho tốc độ 4-bit nhanh hơn 3x so với HuggingFace FP16 trên GPU desktop và mobile.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về thuật toán tối ưu hệ số scale hay độ chính xác từng benchmark); AWQ chỉ lượng tử hóa weights và mức tăng >3x của TinyChat so sánh với bản triển khai HuggingFace FP16.
- Đoạn bằng chứng ngắn: "To identify salient weight channels, we should refer to the activation distribution, not weights."

## S204 — SmoothQuant: Accurate and Efficient Post-Training Quantization for Large Language Models

- Nhà xuất bản / Tổ chức: arXiv / ICML 2023 (Xiao et al.)
- URL: https://arxiv.org/abs/2211.10438
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: SmoothQuant là giải pháp lượng tử hóa hậu huấn luyện (PTQ) không cần huấn luyện lại để đưa cả weights và activations về INT8 (W8A8) cho mọi phép nhân ma trận trong LLM bằng cách dịch chuyển offline độ khó lượng tử hóa từ các outlier của activation sang weights thông qua phép biến đổi tương đương toán học; đạt tăng tốc tới 1.56x và giảm 2x bộ nhớ với suy giảm độ chính xác không đáng kể, cho phép phục vụ LLM 530B trên một node đơn.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về siêu tham số cân bằng dịch chuyển α hay sai lệch từng mô hình); hiệu quả tăng tốc W8A8 đòi hỏi kernel và phần cứng hỗ trợ phép nhân ma trận INT8.
- Đoạn bằng chứng ngắn: "smooths the activation outliers by offline migrating the quantization difficulty from activations to weights with a mathematically equivalent transformation."

## S205 — XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models

- Nhà xuất bản / Tổ chức: arXiv / MLSys '25 (Dong et al.)
- URL: https://arxiv.org/abs/2411.15100
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: XGrammar tăng tốc giải mã có ràng buộc theo ngữ pháp phi ngữ cảnh (CFG) bằng cách chia từ vựng thành context-independent tokens (có thể kiểm tra trước) và context-dependent tokens (kiểm tra runtime với persistent stack hiệu quả), kèm đồng thiết kế với LLM inference engine để chồng lấp tính toán grammar với thực thi GPU; đạt tăng tốc tới 100x so với giải pháp hiện có và overhead gần bằng 0 ở mức phục vụ đầu-cuối.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về cơ chế biên dịch mask hay mở rộng ngữ cảnh grammar); abstract gốc chứa typo 'low-LLM serving' và chi phí thực tế phụ thuộc độ phức tạp CFG và khả năng chồng lấp với bước GPU.
- Đoạn bằng chứng ngắn: "dividing the vocabulary into context-independent tokens that can be prechecked and context-dependent tokens that need to be interpreted during runtime."

## S206 — Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism

- Nhà xuất bản / Tổ chức: arXiv (preprint; Shoeybi et al., 2019)
- URL: https://arxiv.org/abs/1909.08053
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: Megatron-LM đề xuất phương pháp song song hóa mô hình nội tầng (intra-layer model parallelism) trực giao và bổ trợ cho pipeline model parallelism, triển khai ngay trong PyTorch thuần chỉ bằng cách chèn một số phép giao tiếp mà không cần sửa trình biên dịch hay thư viện; mở rộng huấn luyện Transformer tới 8.3 tỷ tham số trên 512 GPU với thông lượng duy trì 15.1 PetaFLOPs và hiệu suất mở rộng 76% so với mốc 1 GPU (39 TeraFLOPs, 30% peak FLOPs).
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về sơ đồ phân vùng ma trận MLP/Attention và giao tiếp tập thể); kết quả năm 2019 thực hiện cho huấn luyện GPT-2 8.3B và BERT 3.9B, chưa bao gồm sequence parallelism hay bối cảnh serving hiện đại.
- Đoạn bằng chứng ngắn: "implement a simple, efficient intra-layer model parallel approach that enables training transformer models with billions of parameters."

## S207 — GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints

- Nhà xuất bản / Tổ chức: arXiv / EMNLP 2023 (Ainslie et al.)
- URL: https://arxiv.org/abs/2305.13245
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: Bài báo đề xuất quy trình uptraining chuyển checkpoint multi-head attention (MHA) sẵn có sang multi-query attention (MQA) chỉ tốn 5% chi phí tính toán pre-training ban đầu và giới thiệu grouped-query attention (GQA) với số key-value heads trung gian (nhiều hơn 1, ít hơn số query heads); GQA sau uptraining đạt chất lượng gần tương đương MHA với tốc độ suy luận tương đương MQA.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về cách gộp trọng số K/V heads và đo độ trễ trên từng kích thước mô hình); kết quả dựa trên kịch bản uptraining từ checkpoint MHA và đánh đổi chất lượng–tốc độ phụ thuộc số nhóm KV heads.
- Đoạn bằng chứng ngắn: "uptrained GQA achieves quality close to multi-head attention with comparable speed to MQA."

## S208 — HybridFlow: A Flexible and Efficient RLHF Framework

- Nhà xuất bản / Tổ chức: arXiv (preprint; Sheng et al., 2024)
- URL: https://arxiv.org/abs/2409.19256
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv metadata page)
- Khẳng định được nâng đỡ: HybridFlow (mã nguồn công bố tại volcengine/verl) kết hợp mô hình single-controller và multi-controller cùng hệ API phân cấp tách biệt tính toán và phụ thuộc dữ liệu trong dataflow RLHF, đồng thời thiết kế 3D-HybridEngine để reshard mô hình actor giữa pha huấn luyện và pha generation với không dư thừa bộ nhớ và giảm mạnh chi phí giao tiếp; đạt thông lượng cao hơn 1.53x–20.57x trên nhiều thuật toán RLHF so với các hệ thống đối chiếu.
- Giới hạn phạm vi: Chỉ xác minh trên trang arXiv abstract (chưa đọc full text về chi tiết cơ chế resharding 3D-HybridEngine hay bố trí cụm thử nghiệm); biên độ tăng tốc 1.53x–20.57x phụ thuộc mạnh vào thuật toán RLHF, kích thước mô hình và cấu hình phần cứng.
- Đoạn bằng chứng ngắn: "design a 3D-HybridEngine for efficient actor model resharding between training and generation phases, with zero memory redundancy"

## S209 — My TLA+ Home Page (TLA+ Specification Language and Tools)

- Nhà xuất bản / Tổ chức: Leslie Lamport (Personal TLA+ Site; TLA+ Foundation)
- URL: https://lamport.azurewebsites.net/tla/tla.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Overview & The Tools (HTML landing page)
- Khẳng định được nâng đỡ: TLA+ là ngôn ngữ đặc tả bậc cao dựa trên toán học đơn giản để mô hình hóa hệ thống đồng thời và phân tán, cùng bộ kiểm chứng mô hình TLC và hệ chứng minh TLAPS nhằm loại bỏ lỗi thiết kế nền tảng trước khi cài đặt mã nguồn.
- Giới hạn phạm vi: Chỉ kiểm chứng trên trang tổng quan HTML của Leslie Lamport (cập nhật 13/10/2025), chưa đọc tài liệu đặc tả chi tiết hay ví dụ mô hình TLC/TLAPS cụ thể.
- Đoạn bằng chứng ngắn: "fundamental design errors, which are hard to find and expensive to correct"

## S210 — Hypothesis Documentation — Welcome to Hypothesis

- Nhà xuất bản / Tổ chức: Hypothesis Team (Read the Docs)
- URL: https://hypothesis.readthedocs.io/en/latest/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Welcome to Hypothesis! (Landing Page)
- Khẳng định được nâng đỡ: Hypothesis là thư viện property-based testing cho Python, cho phép kỹ sư khai báo bất biến phải đúng trên toàn miền đầu vào mô tả bằng strategies và để thư viện sinh ngẫu nhiên các ca kiểm thử gồm cả biên ít ngờ tới.
- Giới hạn phạm vi: Chỉ đọc trang chủ tài liệu Hypothesis 6.177.0, chưa đọc sâu các chương hướng dẫn chi tiết, API Reference hay Stateful tests.
- Đoạn bằng chứng ngắn: "you write tests which should pass for all inputs in whatever range you describe"

## S211 — Proptest Book — Introduction

- Nhà xuất bản / Tổ chức: Proptest Contributors (Rust Ecosystem)
- URL: https://proptest-rs.github.io/proptest/intro.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Introduction & What is property testing?
- Khẳng định được nâng đỡ: Proptest (họ QuickCheck, lấy cảm hứng từ Hypothesis) sinh đầu vào tự động để kiểm chứng tính chất mã Rust, tự động rút gọn (shrinking) ca lỗi về mẫu tối tiểu theo từng giá trị (per-value) thay vì theo kiểu, và nên dùng bổ trợ cho unit test thủ công.
- Giới hạn phạm vi: Chỉ đọc chương Introduction của Proptest Book; trang này cũng ghi nhận crate hiện ở trạng thái bảo trì thụ động và chưa đọc chương State Machine testing hay Limitations.
- Đoạn bằng chứng ngắn: "Property testing is best used to complement traditional unit testing"

## S212 — Building effective agents

- Nhà xuất bản / Tổ chức: Anthropic Engineering
- URL: https://www.anthropic.com/research/building-effective-agents
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: What are agents?, When (and when not) to use agents, Agents & Summary
- Khẳng định được nâng đỡ: Anthropic phân biệt workflows (điều phối LLM và công cụ theo luồng mã định sẵn) với agents (LLM tự quyết quy trình và gọi công cụ trong vòng lặp phản hồi môi trường); tác tử tự chủ làm tăng chi phí và rủi ro lỗi cộng dồn nên cần bắt đầu đơn giản, thiết kế ACI kỹ và kiểm thử trong sandbox có rào chắn.
- Giới hạn phạm vi: Bài viết gốc đăng 19/12/2024 (tự đính kèm lưu ý bối cảnh công cụ đã thay đổi về sau) và là tổng kết kinh nghiệm kỹ thuật của Anthropic hơn là nghiên cứu thực nghiệm định lượng có đối chứng.
- Đoạn bằng chứng ngắn: "The autonomous nature of agents means higher costs, and the potential for compounding errors."

## S213 — SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

- Nhà xuất bản / Tổ chức: arXiv (ICLR 2024; Jimenez et al.)
- URL: https://arxiv.org/abs/2310.06770
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v3)
- Khẳng định được nâng đỡ: SWE-bench đánh giá mô hình ngôn ngữ trên 2.294 vấn đề kỹ thuật phần mềm thực tế trích từ GitHub issues và pull requests thuộc 12 kho Python, đòi hỏi phối hợp sửa đổi nhiều hàm/lớp/tệp và tương tác môi trường thực thi; ở đánh giá gốc của bài báo, Claude 2 chỉ giải được 1,96%.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v3, sửa 11/11/2024), chưa đọc toàn văn PDF; bộ chuẩn chỉ giới hạn ở 12 kho Python và tỷ lệ giải của mô hình gốc phản ánh mặt bằng năm 2023–2024.
- Đoạn bằng chứng ngắn: "Resolving issues in SWE-bench frequently requires understanding and coordinating changes across multiple functions, classes, and even files simultaneously"

## S214 — tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains

- Nhà xuất bản / Tổ chức: arXiv (Yao et al., 2024)
- URL: https://arxiv.org/abs/2406.12045
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: tau-bench mô phỏng hội thoại động giữa người dùng giả lập và tác tử có API tools cùng chính sách nghiệp vụ, chấm điểm bằng so sánh trạng thái cơ sở dữ liệu cuối cùng và đề xuất chỉ số pass^k đo độ nhất quán qua nhiều lần thử (gpt-4o đạt dưới 50% nhiệm vụ và pass^8 dưới 25% ở miền bán lẻ).
- Giới hạn phạm vi: Chỉ đọc trang tóm tắt arXiv (v1, 17/06/2024), chưa đọc toàn văn PDF; người dùng được giả lập bằng LLM và kết quả định lượng giới hạn trong phạm vi miền thử nghiệm của bài báo.
- Đoạn bằng chứng ngắn: "We also propose a new metric (pass^k) to evaluate the reliability of agent behavior over multiple trials."

## S215 — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena

- Nhà xuất bản / Tổ chức: arXiv (NeurIPS 2023 Datasets and Benchmarks Track; Zheng et al.)
- URL: https://arxiv.org/abs/2306.05685
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v4)
- Khẳng định được nâng đỡ: Bài báo phân tích LLM-as-a-judge trên MT-Bench và Chatbot Arena, chỉ ra các thiên lệch vị trí (position), độ dài (verbosity), tự thiên vị (self-enhancement) và hạn chế suy luận, đồng thời cho thấy giám khảo mạnh như GPT-4 có thể đạt mức đồng thuận trên 80% với sở thích người chấm.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v4, 24/12/2023), chưa đọc chi tiết phương pháp giảm thiên lệch trong toàn văn PDF; đánh giá tập trung vào trợ lý hội thoại mở hơn là tác vụ định lượng hay an toàn tài chính.
- Đoạn bằng chứng ngắn: "We examine the usage and limitations of LLM-as-a-judge, including position, verbosity, and self-enhancement biases, as well as limited reasoning ability"

## S216 — OWASP Top 10 for Large Language Model Applications (2026 Release)

- Nhà xuất bản / Tổ chức: OWASP Foundation — OWASP GenAI Security Project (Official GitHub Repository)
- URL: https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: 2026 Release & OWASP GenAI LLM Top 10 2026 List
- Khẳng định được nâng đỡ: Phiên bản OWASP GenAI LLM Top 10 năm 2026 (công bố 04/08/2026, kết hợp đồng thuận cộng đồng và phân tích sự cố thực tế) xếp hạng 10 rủi ro trọng yếu gồm LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Excessive Agency đến LLM10 Improper Output Handling.
- Giới hạn phạm vi: Chỉ đọc tệp README chính thức liệt kê danh mục và siêu dữ liệu phát hành 2026 (DOI 10.5281/zenodo.22109015), chưa kiểm chứng toàn bộ biện pháp giảm thiểu chi tiết trong từng tệp mục con dưới thư mục 2026/final/.
- Đoạn bằng chứng ngắn: "The publication combines community judgment with analysis of real-world incidents and updates the ordering, scope, examples, mitigations, and framework mappings"

## S217 — The USE Method

- Nhà xuất bản / Tổ chức: Brendan Gregg
- URL: https://www.brendangregg.com/usemethod.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Intro, Summary & Does Low Utilization Mean No Saturation?
- Khẳng định được nâng đỡ: Phương pháp USE hướng dẫn rà soát sớm mọi tài nguyên hệ thống theo ba nhóm chỉ số Utilization, Saturation và Errors để phát hiện nút thắt cổ chai và lỗi có thể khôi phục; đồng thời cảnh báo xung tải ngắn 100% vẫn gây bão hòa và tăng độ trễ dù mức sử dụng trung bình dài hạn thấp.
- Giới hạn phạm vi: Phương pháp USE là danh mục kiểm tra nhanh tập trung vào tài nguyên có suy giảm hiệu năng khi bão hòa (không tối ưu cho cache hoặc lỗi logic phần mềm phức tạp đòi hỏi phương pháp phân tích sâu khác).
- Đoạn bằng chứng ngắn: "For every resource, check utilization, saturation, and errors."

## S218 — How to Quantify Scalability — The Universal Scalability Law (USL)

- Nhà xuất bản / Tổ chức: Performance Dynamics Company (Neil J. Gunther)
- URL: https://www.perfdynamics.com/Manifesto/USLscalability.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Section 1.1–1.3 (The Scalability Model, The Three Cs, Theoretical Justification)
- Khẳng định được nâng đỡ: Định luật Mở rộng Phổ quát (USL) mô hình hóa thông lượng theo ba hệ số Concurrency (gamma), Contention (alpha) và Coherency (beta), bao hàm định luật Amdahl khi beta = 0, và dự báo mở rộng ngược (retrograde scalability) với đỉnh tải Nmax = sqrt((1 - alpha)/beta) khi chi phí đồng bộ dữ liệu beta > 0.
- Giới hạn phạm vi: Trang tổng quan kỹ thuật bổ trợ cho sách Guerrilla Capacity Planning (2007); phép hồi quy USL dựa trên giả định tải ổn định và có cảnh báo rủi ro sai số số học khi khớp bằng công cụ bảng tính.
- Đoạn bằng chứng ngắn: "Amdahl's law is therefore subsumed by the USL"

## S219 — Performance Modeling and Design of Computer Systems: Queueing Theory in Action

- Nhà xuất bản / Tổ chức: Carnegie Mellon University / Cambridge University Press (Mor Harchol-Balter)
- URL: https://www.cs.cmu.edu/~harchol/PerformanceModeling/book.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Book Overview & Full Table of Contents
- Khẳng định được nâng đỡ: Giáo trình mô hình hóa hiệu năng của Mor Harchol-Balter hệ thống hóa lý thuyết hàng đợi ứng dụng cho hệ thống máy tính gồm mạng mở/đóng, định luật Little, chuỗi Markov, M/M/1 & PASTA, cấp phát công suất M/M/k (square-root staffing), tải đuôi nặng (Pareto), hàng đợi M/G/1 với nghịch lý kiểm tra và lập lịch server farm.
- Giới hạn phạm vi: Chỉ kiểm chứng trang giới thiệu chính thức và mục lục đầy đủ của tác giả tại CMU (xuất bản 02/2013), chưa đọc toàn văn các chương chứng minh toán học trong sách in.
- Đoạn bằng chứng ngắn: "How do high job size variability and heavy-tailed workloads affect the choice of a scheduling policy?"

## S220 — Refuted Causal Claims from Observational Studies — Experiment Guide

- Nhà xuất bản / Tổ chức: Experiment Guide (Ron Kohavi, Diane Tang, Ya Xu)
- URL: https://experimentguide.com/refuted_observational_studies/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Refuted Causal Claims from Observational Studies (Overview)
- Khẳng định được nâng đỡ: Trang đồng hành của cuốn Trustworthy Online Controlled Experiments nhấn mạnh tương quan quan sát chỉ nên dùng để gợi mở giả thuyết, còn kết luận nhân quả thuần từ dữ liệu quan sát luôn có độ tin cậy thấp hơn thí nghiệm có đối chứng ngẫu nhiên (RCT/A/B test) ngay cả khi đã cố kiểm soát nhiều biến.
- Giới hạn phạm vi: Chỉ đọc trang tóm lược HTML trên experimentguide.com, chưa mở bản PDF/Word có mật khẩu liệt kê từng nghiên cứu bị bác bỏ và chưa đọc toàn văn sách Trustworthy Online Controlled Experiments.
- Đoạn bằng chứng ngắn: "causal claims based on observations alone should have a lower level of trust than properly run randomized controlled experiments"

## S221 — Causal Inference: What If (the book)

- Nhà xuất bản / Tổ chức: Miguel Hernán & James Robins (Harvard / Chapman & Hall/CRC, 2020)
- URL: https://miguelhernan.org/whatifbook
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Book Overview & Materials Page
- Khẳng định được nâng đỡ: Giáo trình mở Causal Inference: What If của Hernán và Robins tổ chức phương pháp suy luận nhân quả thành ba phần tăng dần độ khó: suy luận nhân quả không dùng mô hình, dùng mô hình, và suy luận nhân quả trên dữ liệu dọc phức tạp, kèm mã nguồn và bộ dữ liệu thực hành công khai.
- Giới hạn phạm vi: Chỉ kiểm chứng trang chủ phân phối chính thức của tác giả, chưa đọc toàn văn tệp PDF sách; tác giả lưu ý bản trực tuyến có thể được chỉnh sửa liên tục không ghi chú thay đổi.
- Đoạn bằng chứng ngắn: "causal inference without models, (2) causal inference with models, and (3) causal inference from complex longitudinal data."

## S222 — Categorizing Variants of Goodhart's Law

- Nhà xuất bản / Tổ chức: arXiv (David Manheim & Scott Garrabrant, 2018/2019)
- URL: https://arxiv.org/abs/1803.04585
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v4)
- Khẳng định được nâng đỡ: Manheim và Garrabrant phân loại ít nhất bốn cơ chế thất bại khác nhau của định luật Goodhart khi tối ưu hóa quá mức theo chỉ số đại diện (proxy), nhấn mạnh mức độ nghiêm trọng phụ thuộc trực tiếp vào năng lực tối ưu hóa nên đặc biệt trọng yếu trong học máy và căn chỉnh AI.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v4, 24/02/2019, 10 trang), chưa đọc chi tiết định nghĩa từng cơ chế và phân tích hình thức trong toàn văn PDF.
- Đoạn bằng chứng ngắn: "There are several distinct failure modes for overoptimization of systems on the basis of metrics."

## S223 — Risk-Constrained Kelly Gambling

- Nhà xuất bản / Tổ chức: arXiv (Enzo Busseti, Ernest K. Ryu, Stephen Boyd, 2016)
- URL: https://arxiv.org/abs/1603.06183
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: Busseti, Ryu và Boyd mở rộng bài toán Kelly cổ điển bằng ràng buộc xác suất sụt giảm vốn (drawdown) thông qua một chặn trên dẫn về bài toán tối ưu lồi một tham số ngại rủi ro, đạt hiệu suất mô phỏng vượt trội hơn đặt cược fractional-Kelly ở cùng mức rủi ro drawdown hoặc tốc độ tăng trưởng và liên kết chặt với tối ưu trung bình-phương sai Markowitz.
- Giới hạn phạm vi: Chỉ đọc trang tóm tắt arXiv (v1, 20/03/2016), chưa đọc toàn văn PDF; kết quả so sánh vượt fractional-Kelly dựa trên thí nghiệm mô phỏng Monte Carlo trong giả định phân phối kết cục đã biết.
- Đoạn bằng chứng ngắn: "Simulations show that this method yields bets that out perform fractional-Kelly bets for the same drawdown risk level or growth rate."

## S224 — Why DuckDB

- Nhà xuất bản / Tổ chức: DuckDB Foundation
- URL: https://duckdb.org/why_duckdb
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Why DuckDB — Simple & Fast
- Khẳng định được nâng đỡ: DuckDB là hệ quản trị CSDL quan hệ nhúng trong tiến trình (in-process) tối ưu cho tải OLAP, dùng động cơ thực thi vector hóa theo cột (columnar-vectorized) xử lý từng lô giá trị lớn trong một thao tác thay vì từng bản ghi.
- Giới hạn phạm vi: Chỉ đối chiếu trang tài liệu tổng quan kiến trúc chính thức why_duckdb (không đọc mã nguồn C++ hay chạy benchmark độc lập).
- Đoạn bằng chứng ngắn: "DuckDB uses a columnar-vectorized query execution engine , where queries are still interpreted, but a large batch of values"

## S225 — Velox: Composable C++ Execution Engine README

- Nhà xuất bản / Tổ chức: Meta / Velox Foundation (GitHub)
- URL: https://raw.githubusercontent.com/facebookincubator/velox/main/README.md
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Velox Overview & High-Level Components
- Khẳng định được nâng đỡ: Velox là thư viện động cơ thực thi C++ có thể lắp ghép cho tải phân tích và AI/ML, dùng bố cục bộ nhớ dạng cột tương thích Arrow với các mã hóa Flat, Dictionary, Constant, Sequence/RLE và cơ chế lazy materialization.
- Giới hạn phạm vi: Chỉ đọc tệp README chính thức nhánh main tại thời điểm 2026-12-17, chưa đối chiếu chi tiết từng toán tử trong bài báo VLDB 2022 hoặc mã nguồn.
- Đoạn bằng chứng ngắn: "Velox is a composable execution engine distributed as an open source C++ library."

## S226 — Efficiently Compiling Efficient Query Plans for Modern Hardware

- Nhà xuất bản / Tổ chức: VLDB Endowment (Thomas Neumann, PVLDB Vol. 4, 2011)
- URL: https://www.vldb.org/pvldb/vol4/p539-neumann.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Section 1 (Iterator Model vs Data-Centric LLVM Compilation)
- Khẳng định được nâng đỡ: Neumann chỉ ra mô hình Volcano iterator truyền thống kém hiệu năng trên CPU hiện đại do thiếu tính cục bộ mã/dữ liệu và dự đoán sai nhánh, đồng thời đề xuất biên dịch kế hoạch truy vấn hướng dữ liệu sang mã máy qua LLVM (HyPer) để giữ dữ liệu trong thanh ghi CPU.
- Giới hạn phạm vi: Đã tải toàn văn PDF PVLDB 2011 và kiểm tra Abstract cùng phần 1; các kết quả benchmark TPC-H đo trên phần cứng năm 2011 không tự động ngoại suy sang phần cứng mới.
- Đoạn bằng chứng ngắn: "translates a query into compact and efficient machine code using the LLVM compiler framework."

## S227 — Morsel-Driven Parallelism: A NUMA-Aware Query Evaluation Framework for the Many-Core Age

- Nhà xuất bản / Tổ chức: TUM / ACM SIGMOD 2014 (Viktor Leis, Peter Boncz, Alfons Kemper, Thomas Neumann)
- URL: https://db.in.tum.de/~leis/papers/morsels.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Framework Overview
- Khẳng định được nâng đỡ: Leis cùng cộng sự đề xuất khung thực thi song song theo từng mảnh nhỏ (morsels) lập lịch động có nhận biết NUMA: mỗi luồng chạy trọn đường ống toán tử đến pipeline breaker kế tiếp và ưu tiên morsel cùng vùng NUMA để cân bằng tải trên máy nhiều nhân.
- Giới hạn phạm vi: Đã tải toàn văn PDF SIGMOD 2014 và đối chiếu Abstract; hiệu quả thực tế phụ thuộc cấu trúc bộ nhớ NUMA và độ cân bằng hash table của từng truy vấn.
- Đoạn bằng chứng ngắn: "Morsel-driven query processing takes small fragments of input data (“morsels”) and schedules these to worker threads"

## S228 — Apache Parquet File Format Specification

- Nhà xuất bản / Tổ chức: Apache Software Foundation
- URL: https://parquet.apache.org/docs/file-format/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: File Format Layout & Footer Metadata
- Khẳng định được nâng đỡ: Định dạng tệp Apache Parquet tổ chức bảng thành các Row Group và Column Chunk với chuỗi magic 4 byte PAR1 ở đầu/cuối và File Metadata đặt ở cuối tệp để hỗ trợ ghi một lượt và đọc chọn lọc chỉ các cột cần thiết.
- Giới hạn phạm vi: Chỉ đối chiếu trang tài liệu File Format tổng quan, chưa đối chiếu toàn bộ tệp định nghĩa Thrift cho từng encoding và Page Index.
- Đoạn bằng chứng ngắn: "File metadata is written after the data to allow for single pass writing."

## S229 — Apache Arrow Columnar Format Specification

- Nhà xuất bản / Tổ chức: Apache Software Foundation (Apache Arrow v26.0.1 / Format v1.5)
- URL: https://arrow.apache.org/docs/format/Columnar.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Arrow Columnar Format Overview
- Khẳng định được nâng đỡ: Đặc tả Apache Arrow định nghĩa cấu trúc dữ liệu dạng cột trong bộ nhớ độc lập ngôn ngữ (dùng Flatbuffers cho metadata), tối ưu cho quét tuần tự, truy cập ngẫu nhiên O(1), vector hóa SIMD và chia sẻ zero-copy không cần pointer swizzling.
- Giới hạn phạm vi: Đã kiểm chứng phần mở đầu và đặc trưng cốt lõi của bản đặc tả Format 1.5; cần đọc thêm Flatbuffers schema khi triển khai parser IPC đầy đủ.
- Đoạn bằng chứng ngắn: "Relocatable without “pointer swizzling”, allowing for true zero-copy access in shared memory"

## S230 — Apache Iceberg Table Format Specification

- Nhà xuất bản / Tổ chức: Apache Software Foundation
- URL: https://iceberg.apache.org/spec/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Iceberg Table Spec — Overview & Format Versioning
- Khẳng định được nâng đỡ: Đặc tả Apache Iceberg quản lý tập tệp dữ liệu lớn biến đổi chậm trên hệ thống tệp phân tán hoặc kho đối tượng như một bảng có giao dịch ACID qua snapshots, manifest lists, optimistic concurrency và tiến hóa schema/partition (phiên bản 1, 2 và 3 đã hoàn thiện).
- Giới hạn phạm vi: Đã kiểm chứng phần Overview, Format Versioning và cấu trúc mục lục đặc tả chính thức; chưa kiểm chứng từng byte của biểu diễn Avro/JSON cho manifest.
- Đoạn bằng chứng ngắn: "manage a large, slow-changing collection of files in a distributed file system or key-value store as a table."

## S231 — Delta Lake: High-Performance ACID Table Storage over Cloud Object Stores

- Nhà xuất bản / Tổ chức: VLDB Endowment (Michael Armbrust et al., PVLDB Vol. 13, 2020)
- URL: https://www.vldb.org/pvldb/vol13/p3411-armbrust.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract
- Khẳng định được nâng đỡ: Delta Lake cung cấp giao dịch ACID, time travel và tra cứu metadata nhanh trên cloud object storage (như S3) bằng nhật ký giao dịch được nén định kỳ sang định dạng Apache Parquet.
- Giới hạn phạm vi: Đã tải toàn văn PDF PVLDB 2020 và kiểm chứng phần Abstract; các tính năng bổ sung sau năm 2020 như Deletion Vectors hay Liquid Clustering cần tra cứu đặc tả Delta protocol hiện hành.
- Đoạn bằng chứng ngắn: "Delta Lake uses a transaction log that is compacted into Apache Parquet format to provide ACID properties, time travel"

## S232 — Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs

- Nhà xuất bản / Tổ chức: arXiv / IEEE TPAMI (Yu. A. Malkov & D. A. Yashunin, 2016/2018)
- URL: https://arxiv.org/abs/1603.09320
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v4)
- Khẳng định được nâng đỡ: HNSW xây dựng cấu trúc đồ thị lân cận đa tầng phân cấp hoàn toàn dựa trên đồ thị, chọn tầng tối đa của mỗi phần tử theo phân phối xác suất suy giảm hàm mũ để tách thang khoảng cách và đạt độ phức tạp tìm kiếm tiệm cận logarit kèm heuristic chọn láng giềng.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v4, 14/08/2018), chưa đọc toàn văn chứng minh và bảng thực nghiệm trong bản PDF.
- Đoạn bằng chứng ngắn: "The maximum layer in which an element is present is selected randomly with an exponentially decaying probability distribution."

## S233 — Billion-scale similarity search with GPUs

- Nhà xuất bản / Tổ chức: arXiv / IEEE TBD (Jeff Johnson, Matthijs Douze, Hervé Jégou, 2017)
- URL: https://arxiv.org/abs/1702.08734
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: Johnson, Douze và Jégou thiết kế thuật toán k-selection tối ưu phân cấp bộ nhớ GPU cùng tìm kiếm trong miền nén dựa trên Product Quantization (PQ), mở đường cho tìm kiếm láng giềng gần quy mô tỷ vector trên GPU.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v1), chưa đọc toàn văn bản PDF hay kiểm chứng tái lập hệ số tốc độ 8.5x trên GPU thế hệ mới.
- Đoạn bằng chứng ngắn: "optimized design for brute-force, approximate and compressed-domain search based on product quantization."

## S234 — DiskANN: Fast Accurate Billion-point Nearest Neighbor Search on a Single Node

- Nhà xuất bản / Tổ chức: NeurIPS 2019 Proceedings (Suhas Jayaram Subramanya et al., Microsoft Research)
- URL: https://papers.nips.cc/paper_files/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (NeurIPS 2019)
- Khẳng định được nâng đỡ: DiskANN cùng chỉ mục đồ thị Vamana cho phép lập chỉ mục và truy vấn bộ dữ liệu 1 tỷ vector trên một máy trạm duy nhất với 64GB RAM và ổ SSD, đạt trên 5000 QPS với độ trễ trung bình dưới 3ms và 95%+ 1-recall@1 trên SIFT1B.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt chính thức NeurIPS 2019; số liệu trên SIFT1B (128 chiều) không tự động chuyển nguyên sang embedding LLM 1536–3072 chiều hoặc tải có bộ lọc phức tạp.
- Đoạn bằng chứng ngắn: "index, store, and search a billion point database on a single workstation with just 64GB RAM and an inexpensive solid-state drive"

## S235 — The Faiss library

- Nhà xuất bản / Tổ chức: arXiv / Meta AI (Matthijs Douze et al., 2024/2025)
- URL: https://arxiv.org/abs/2401.08281
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v4)
- Khẳng định được nâng đỡ: Bài báo Faiss hệ thống hóa không gian đánh đổi của tìm kiếm tương đồng vector (độ chính xác, bộ nhớ, thông lượng, thời gian xây chỉ mục) và bộ nguyên thủy lập chỉ mục, phân cụm, nén và biến đổi vector của thư viện Faiss.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v4, 23/10/2025), chưa đọc toàn văn các chương benchmark trong bản PDF.
- Đoạn bằng chứng ngắn: "Faiss is a toolkit of indexing methods and related primitives used to search, cluster, compress and transform vectors."

## S236 — ACORN: Performant and Predicate-Agnostic Search Over Vector Embeddings and Structured Data

- Nhà xuất bản / Tổ chức: arXiv / Stanford (Liana Patel, Peter Kraft, Carlos Guestrin, Matei Zaharia, 2024)
- URL: https://arxiv.org/abs/2403.04871
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: ACORN mở rộng HNSW cho bài toán tìm kiếm kết hợp vector và điều kiện lọc có cấu trúc (hybrid/filtered search) bằng duyệt đồ thị con theo vị từ (predicate subgraph traversal) và thuật toán xây chỉ mục không phụ thuộc trước vào tập điều kiện lọc.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (07/03/2024), chưa đọc toàn văn PDF về chi phí mở rộng bậc đồ thị và bộ nhớ khi xây dựng chỉ mục.
- Đoạn bằng chứng ngắn: "ACORN introduces the idea of predicate subgraph traversal to emulate a theoretically ideal, but impractical, hybrid search strategy."

## S237 — Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods

- Nhà xuất bản / Tổ chức: University of Waterloo / ACM SIGIR 2009 (G. V. Cormack, C. L. A. Clarke, Stefan Büttcher)
- URL: https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Section 1 (Reciprocal Rank Fusion Formula)
- Khẳng định được nâng đỡ: Reciprocal Rank Fusion (RRF) hợp nhất nhiều bảng xếp hạng độc lập không cần huấn luyện bằng tổng nghịch đảo hạng 1/(k + r(d)) với hằng số làm mượt k = 60, thường vượt trội từng hệ truy xuất đơn lẻ và phương pháp Condorcet Fuse.
- Giới hạn phạm vi: Đã tải toàn văn PDF SIGIR 2009 (2 trang) và xác nhận công thức cùng hằng số k = 60; RRF bỏ qua độ lớn điểm tương đồng tuyệt đối nên có thể kém tối ưu khi một kênh truy xuất suy giảm chất lượng mạnh.
- Đoạn bằng chứng ngắn: "Reciprocal Rank Fusion (RRF), a simple method for combining the document rankings from multiple IR systems, consistently yields better results"

## S238 — RaBitQ: Quantizing High-Dimensional Vectors with a Theoretical Error Bound for Approximate Nearest Neighbor Search

- Nhà xuất bản / Tổ chức: arXiv / ACM SIGMOD 2024 (Jianyang Gao & Cheng Long)
- URL: https://arxiv.org/abs/2405.12497
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: RaBitQ chỉ ra Product Quantization thiếu cận sai số lý thuyết và có thể thất bại nặng trên một số tập dữ liệu thực, đồng thời đề xuất lượng tử hóa ngẫu nhiên nén vector D chiều thành chuỗi D bit có cận sai số lý thuyết chặt và hỗ trợ ước lượng khoảng cách bằng phép toán bit/SIMD.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (21/05/2024), chưa đọc toàn văn chứng minh hình học và các biến thể mở rộng đa bit trong bản PDF.
- Đoạn bằng chứng ngắn: "propose a new randomized quantization method named RaBitQ, which quantizes $D$-dimensional vectors into $D$-bit strings."

## S239 — Triton: An Intermediate Language and Compiler for Tiled Neural Network Computations

- Nhà xuất bản / Tổ chức: Harvard / ACM SIGPLAN MAPL 2019 (Philippe Tillet, H. T. Kung, David Cox)
- URL: https://www.eecs.harvard.edu/~htk/publication/2019-mapl-tillet-kung-cox.pdf
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (MAPL 2019 PDF)
- Khẳng định được nâng đỡ: Triton định nghĩa mô hình lập trình và trình biên dịch lấy khái niệm tile (mảng con đa chiều có kích thước tĩnh) làm trung tâm cùng các lượt tối ưu mức tile trên IR để sinh mã GPU hiệu năng ngang hàng cuBLAS/cuDNN mà giữ tính di động cao hơn CUDA viết tay.
- Giới hạn phạm vi: Đã tải toàn văn PDF MAPL 2019 và đối chiếu Abstract; phiên bản Triton mã nguồn mở hiện nay dùng giao diện Python DSL và hạ tầng MLIR tiến hóa xa hơn bản C-based nguyên thủy năm 2019.
- Đoạn bằng chứng ngắn: "We present Triton, a language and compiler centered around the concept of tile, i.e., statically shaped multi-dimensional sub-arrays."

## S240 — NVIDIA CUTLASS 4.x Documentation Overview (README)

- Nhà xuất bản / Tổ chức: NVIDIA Corporation (GitHub)
- URL: https://raw.githubusercontent.com/NVIDIA/cutlass/main/README.md
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Overview (CUTLASS 4.9.0)
- Khẳng định được nâng đỡ: CUTLASS phân rã GEMM thành các trừu tượng phân cấp có thể tùy chỉnh trên GPU NVIDIA từ Volta đến Hopper và Blackwell, hỗ trợ copy bất đồng bộ, mixed-precision, FP8 (E5M2/E4M3), các kiểu block-scaled (NVIDIA NVFP4 và OCP MXFP4/MXFP6/MXFP8) cùng CUTLASS 4 Python DSLs.
- Giới hạn phạm vi: Chỉ đọc tệp README chính thức nhánh main (CUTLASS 4.9.0, 12/2026); không kiểm chứng mã template C++/Python hay biên dịch trên phần cứng Blackwell.
- Đoạn bằng chứng ngắn: "block scaled data types (NVIDIA NVFP4 and OCP standard MXFP4, MXFP6, MXFP8)"

## S241 — CuTe Layouts Documentation

- Nhà xuất bản / Tổ chức: NVIDIA Corporation (CUTLASS / CuTe Docs)
- URL: https://raw.githubusercontent.com/NVIDIA/cutlass/main/media/docs/cpp/cute/01_layout.md
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: CuTe Layouts — Fundamental Abstraction & Algebra
- Khẳng định được nâng đỡ: CuTe định nghĩa Layout là ánh xạ từ không gian tọa độ sang không gian chỉ số bộ nhớ cùng một đại số Layout cho phép hợp thành, chia khối (tiling) và phân vùng bố cục dữ liệu lên bố cục luồng mà không làm thay đổi mã thuật toán.
- Giới hạn phạm vi: Đã đọc tài liệu chính thức 01_layout.md trong repo NVIDIA/cutlass; chưa kiểm tra toàn bộ các tệp tiếp theo về Tensor, MMA Atoms và Copy Atoms.
- Đoạn bằng chứng ngắn: "Fundamentally, a `Layout` maps from coordinate space(s) to an index space."

## S242 — Microscaling Data Formats for Deep Learning

- Nhà xuất bản / Tổ chức: arXiv / OCP MX Consortium (Bita Darvish Rouhani et al., 2023)
- URL: https://arxiv.org/abs/2310.10537
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v3)
- Khẳng định được nâng đỡ: Các định dạng Microscaling (MX) kết hợp một hệ số tỉ lệ dùng chung theo khối (per-block scaling factor) với các kiểu số dấu phẩy động hoặc số nguyên độ rộng hẹp cho từng phần tử, cho phép suy luận và huấn luyện mô hình ngôn ngữ ở mức dưới 8-bit với tổn hao độ chính xác rất thấp.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v3, 19/10/2023), chưa đọc toàn văn bản PDF và thông số phần cứng chi tiết của đặc tả OCP MX v1.0.
- Đoạn bằng chứng ngắn: "Microscaling (MX) data formats that combine a per-block scaling factor with narrow floating-point and integer types for individual elements."

## S243 — Pretraining Large Language Models with NVFP4

- Nhà xuất bản / Tổ chức: arXiv / NVIDIA (Felix Abecassis et al., 2025/2026)
- URL: https://arxiv.org/html/2509.25149
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract & Section 2 (NVFP4 Format vs MXFP4)
- Khẳng định được nâng đỡ: NVIDIA trình bày định dạng NVFP4 cải tiến so với MXFP4 bằng cách giảm kích thước khối từ 32 xuống 16 phần tử E2M1, dùng hệ số tỉ lệ khối FP8 E4M3 thay cho UE8M0 kết hợp một hệ số tỉ lệ toàn cục FP32, và huấn luyện ổn định mô hình lai 12B nhờ Random Hadamard Transforms, lượng tử hóa 2D, làm tròn ngẫu nhiên và giữ độ chính xác cao chọn lọc.
- Giới hạn phạm vi: Đã kiểm chứng bản HTML arXiv (Abstract, mục lục và mục 2 NVFP4 Format); chưa kiểm chứng toàn bộ phụ lục siêu tham số hay tái lập chạy huấn luyện trên phần cứng Blackwell.
- Đoạn bằng chứng ngắn: "by reducing the block size from 32 to 16 elements, NVFP4 narrows the dynamic range within each block"

## S244 — MLIR: A Compiler Infrastructure for the End of Moore's Law

- Nhà xuất bản / Tổ chức: arXiv / IEEE CGO 2021 (Chris Lattner et al., 2020)
- URL: https://arxiv.org/abs/2002.11054
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: MLIR cung cấp hạ tầng trình biên dịch đa mức có thể mở rộng và tái sử dụng nhằm giảm phân mảnh phần mềm, hỗ trợ tối ưu hóa và sinh mã xuyên suốt nhiều mức trừu tượng (dialects) cho phần cứng không đồng nhất và các trình biên dịch chuyên miền.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 01/03/2020), chưa đọc toàn văn bản PDF về cấu trúc Operation/Region/Dialect.
- Đoạn bằng chứng ngắn: "MLIR aims to address software fragmentation, improve compilation for heterogeneous hardware, significantly reduce the cost of building domain specific compilers"

## S245 — PyTorch 2.x Technical Overview

- Nhà xuất bản / Tổ chức: PyTorch Foundation (Linux Foundation)
- URL: https://pytorch.org/get-started/pytorch-2.0/
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Technology Overview (TorchDynamo, AOTAutograd, PrimTorch, TorchInductor)
- Khẳng định được nâng đỡ: Ngăn xếp torch.compile của PyTorch 2.x gồm 4 thành phần: TorchDynamo bắt đồ thị an toàn qua Python Frame Evaluation Hooks, AOTAutograd ghi vết lan truyền ngược trước thời gian chạy, PrimTorch chuẩn hóa hơn 2000 toán tử xuống khoảng 250 toán tử nguyên thủy, và TorchInductor sinh mã thực thi tối ưu (như Triton/C++).
- Giới hạn phạm vi: Chỉ đối chiếu trang Technology Overview chính thức trên pytorch.org; số lượng toán tử cụ thể và hành vi graph-break có thể thay đổi theo từng bản phát hành PyTorch 2.x mới hơn.
- Đoạn bằng chứng ngắn: "Underpinning torch.compile are new technologies – TorchDynamo, AOTAutograd, PrimTorch and TorchInductor."

## S246 — ZeRO: Memory Optimizations Toward Training Trillion Parameter Models

- Nhà xuất bản / Tổ chức: arXiv / SC20 (Samyam Rajbhandari, Jeff Rasley, Olatunji Ruwase, Yuxiong He, 2019/2020)
- URL: https://arxiv.org/abs/1910.02054
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v3)
- Khẳng định được nâng đỡ: ZeRO loại bỏ dư thừa bộ nhớ trong huấn luyện song song dữ liệu bằng cách phân mảnh trạng thái bộ tối ưu, gradient và tham số theo số thiết bị trong khi giữ lưu lượng truyền thông thấp, cho phép mở rộng kích thước mô hình tuyến tính theo số GPU.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v3, 13/05/2020), chưa đọc toàn văn bản PDF về bảng phân tích thông lượng của từng giai đoạn ZeRO-1/2/3.
- Đoạn bằng chứng ngắn: "ZeRO eliminates memory redundancies in data- and model-parallel training while retaining low communication volume and high computational granularity"

## S247 — Reducing Activation Recomputation in Large Transformer Models

- Nhà xuất bản / Tổ chức: arXiv / MLSys 2023 (Vijay Korthikanti et al., NVIDIA)
- URL: https://arxiv.org/abs/2205.05198
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: Kết hợp Sequence Parallelism và Selective Activation Recomputation cùng Tensor Parallelism giúp giảm 5x bộ nhớ kích hoạt và cắt trên 90% chi phí thời gian tính lại so với full recomputation, đạt 54.2% MFU khi huấn luyện mô hình 530B trên 2240 GPU A100.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (10/05/2022), chưa đọc chi tiết công thức bộ nhớ từng lớp trong bản PDF.
- Đoạn bằng chứng ngắn: "We present two novel yet very simple techniques: sequence parallelism and selective activation recomputation."

## S248 — Zero Bubble Pipeline Parallelism

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2024 (Penghui Qi, Xinyi Wan, Guangxing Huang, Min Lin)
- URL: https://arxiv.org/abs/2401.10241
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: Zero Bubble Pipeline Parallelism tách bước lan truyền ngược thành hai phần độc lập — tính gradient đầu vào (B) và tính gradient trọng số (W) — để lấp kín bong bóng đường ống dưới ngữ nghĩa huấn luyện đồng bộ, vượt lịch 1F1B tới 23%–31% thông lượng.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (30/11/2023), chưa đọc toàn văn bản PDF về điều kiện giới hạn bộ nhớ và kỹ thuật bỏ đồng bộ optimizer step.
- Đoạn bằng chứng ngắn: "split the backward computation into two parts, one that computes gradient for the input and another that computes for the parameters."

## S249 — Ring Attention with Blockwise Transformers for Near-Infinite Context

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2024 (Hao Liu, Matei Zaharia, Pieter Abbeel)
- URL: https://arxiv.org/abs/2310.01889
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v4)
- Khẳng định được nâng đỡ: Ring Attention phân tán chuỗi dài qua nhiều thiết bị bằng tính toán self-attention và feedforward theo khối, chồng lấn hoàn toàn việc truyền vòng các khối Key-Value với tính toán khối attention để kéo dài ngữ cảnh tuyến tính theo số thiết bị mà không xấp xỉ.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v4, 27/11/2023); với causal mask ngây thơ cần kỹ thuật phân tải zig-zag/striped (ngoài phần abstract này) để tránh mất cân bằng tải giữa các thiết bị.
- Đoạn bằng chứng ngắn: "distribute long sequences across multiple devices while fully overlapping the communication of key-value blocks with the computation of blockwise attention."

## S250 — The Llama 3 Herd of Models

- Nhà xuất bản / Tổ chức: arXiv / Meta AI (Aaron Grattafiori et al., 2024)
- URL: https://arxiv.org/abs/2407.21783
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v3)
- Khẳng định được nâng đỡ: Báo cáo Llama 3 công bố họ mô hình nền tảng gồm phiên bản dày đặc lớn nhất 405B tham số với cửa sổ ngữ cảnh tới 128K token, hỗ trợ đa ngôn ngữ, mã nguồn, suy luận và sử dụng công cụ ở quy mô tiền huấn luyện và hậu huấn luyện công nghiệp.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v3, 23/11/2024); các số liệu chi tiết về tỉ lệ lỗi phần cứng cụm 16K H100 nằm trong thân bài PDF chưa trích dẫn số liệu chưa đọc.
- Đoạn bằng chứng ngắn: "Our largest model is a dense Transformer with 405B parameters and a context window of up to 128K tokens."

## S251 — PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel

- Nhà xuất bản / Tổ chức: arXiv / VLDB 2023 (Yanli Zhao et al., Meta)
- URL: https://arxiv.org/abs/2304.11277
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: PyTorch FSDP đồng thiết kế chặt chẽ với biểu diễn Tensor, hệ thống dispatcher và CUDA memory caching allocator của PyTorch để mang lại huấn luyện phân mảnh dữ liệu toàn phần hiệu quả và ít xâm lấn cho người dùng.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 12/09/2023); thiết kế FSDP2 mới hơn dùng DTensor theo từng tham số thay vì FlatParameter cần đối chiếu tài liệu PyTorch mới nhất.
- Đoạn bằng chứng ngắn: "FSDP has been closely co-designed with several key PyTorch core components including Tensor implementation, dispatcher system, and CUDA memory caching allocator"

## S252 — Mamba: Linear-Time Sequence Modeling with Selective State Spaces

- Nhà xuất bản / Tổ chức: arXiv / COLM 2024 (Albert Gu & Tri Dao, 2023/2024)
- URL: https://arxiv.org/abs/2312.00752
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: Mamba biến các tham số của State Space Model thành hàm phụ thuộc đầu vào (selective SSM) để chọn lọc truyền hoặc quên thông tin theo nội dung token, và dùng thuật toán song song nhận biết phần cứng ở chế độ hồi quy để giữ tốc độ huấn luyện tuyến tính và suy luận thông lượng cao hơn 5x.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 31/05/2024), chưa đọc toàn văn chứng minh phần cứng SRAM scan và thực nghiệm ở quy mô trên 3B trong bản PDF.
- Đoạn bằng chứng ngắn: "letting the SSM parameters be functions of the input addresses their weakness with discrete modalities"

## S253 — Transformers are SSMs: Generalized Models and Efficient Algorithms Through Structured State Space Duality

- Nhà xuất bản / Tổ chức: arXiv / ICML 2024 (Tri Dao & Albert Gu, 2024)
- URL: https://arxiv.org/abs/2405.21060
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v1)
- Khẳng định được nâng đỡ: Khung đối ngẫu không gian trạng thái (State Space Duality — SSD) chứng minh mối liên hệ toán học chặt chẽ giữa SSM và các biến thể Attention thông qua phân rã ma trận bán khả tách (semiseparable matrices), cho phép xây dựng Mamba-2 nhanh hơn 2–8x nhờ tận dụng phép nhân ma trận khối.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (31/05/2024), chưa đọc toàn văn các định lý phân rã khối bán khả tách trong bản PDF.
- Đoạn bằng chứng ngắn: "connected through various decompositions of a well-studied class of structured semiseparable matrices."

## S254 — Gated Delta Networks: Improving Mamba2 with Delta Rule

- Nhà xuất bản / Tổ chức: arXiv / ICLR 2025 (Songlin Yang, Jan Kautz, Ali Hatamizadeh, 2024/2025)
- URL: https://arxiv.org/abs/2412.06464
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v3)
- Khẳng định được nâng đỡ: Gated DeltaNet kết hợp hai cơ chế bổ trợ: cổng suy giảm (gating) để xóa nhanh bộ nhớ cũ và quy tắc Delta (delta update rule) để cập nhật có mục tiêu vào bộ nhớ liên kết, đi kèm thuật toán huấn luyện song song tối ưu phần cứng và biến thể lai với sliding window attention.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v3, 06/03/2025), chưa đọc toàn văn biểu diễn WY song song hóa theo khối trong bản PDF.
- Đoạn bằng chứng ngắn: "gating enables rapid memory erasure while the delta rule facilitates targeted updates."

## S255 — Repeat After Me: Transformers are Better than State Space Models at Copying

- Nhà xuất bản / Tổ chức: arXiv / ICML 2024 (Samy Jelassi, David Brandfonbrener, Sham M. Kakade, Eran Malach, 2024)
- URL: https://arxiv.org/abs/2402.01032
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: Jelassi cùng cộng sự chứng minh về mặt lý thuyết và thực nghiệm rằng các mô hình không gian trạng thái tổng quát có trạng thái ẩn kích thước cố định (GSSM) bị giới hạn căn bản trong tác vụ sao chép và truy xuất chính xác từ ngữ cảnh so với Transformer.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 03/06/2024), chưa đọc toàn văn các định lý chặn dưới thông tin trong bản PDF.
- Đoạn bằng chứng ngắn: "prove that a two layer transformer can copy strings of exponential length while GSSMs are fundamentally limited by their fixed-size latent state."

## S256 — Jamba: A Hybrid Transformer-Mamba Language Model

- Nhà xuất bản / Tổ chức: arXiv / AI21 Labs (Opher Lieber et al., 2024)
- URL: https://arxiv.org/abs/2403.19887
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: Jamba đan xen các lớp Transformer và Mamba kết hợp Mixture-of-Experts (MoE) để dung hòa độ chính xác truy xuất của Attention với bộ nhớ nhỏ và thông lượng cao của SSM, hỗ trợ ngữ cảnh lên tới 256K token và vừa gọn một GPU 80GB ở cấu hình công bố.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 03/07/2024), chưa đọc toàn văn bảng phân rã tỉ lệ lớp Attention:Mamba và các ablation trong bản PDF.
- Đoạn bằng chứng ngắn: "Jamba interleaves blocks of Transformer and Mamba layers, enjoying the benefits of both model families."

## S257 — RWKV: Reinventing RNNs for the Transformer Era

- Nhà xuất bản / Tổ chức: arXiv / EMNLP 2023 Findings (Bo Peng et al., 2023)
- URL: https://arxiv.org/abs/2305.13048
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Abstract (arXiv v2)
- Khẳng định được nâng đỡ: RWKV khai thác cơ chế linear attention cho phép diễn đạt cùng một mô hình dưới hai dạng: song song hóa huấn luyện như Transformer và suy luận hồi quy O(1) theo bộ nhớ như RNN.
- Giới hạn phạm vi: Chỉ kiểm chứng trang tóm tắt arXiv (v2, 11/12/2023); các thế hệ RWKV-5/6/7 sau này đã thay đổi mạnh cấu trúc trạng thái ma trận và cơ chế suy giảm.
- Đoạn bằng chứng ngắn: "combines the efficient parallelizable training of transformers with the efficient inference of RNNs."

## S258 — Importing Text Files — Anki Manual

- Nhà xuất bản / Tổ chức: Anki / Ankitects
- URL: https://docs.ankiweb.net/importing/text-files.html
- Ngày kiểm tra: 2026-12-17
- Phần đã đọc: Importing Text Files & File Headers (Anki 2.1.54+)
- Khẳng định được nâng đỡ: Tài liệu chính thức Anki quy định tệp văn bản nhập khẩu (CSV/TSV) phải dùng mã hóa UTF-8 và từ Anki 2.1.54+ hỗ trợ các dòng header #key:value ở đầu tệp gồm #separator, #html, #columns, #deck column, #tags column và #guid column để cập nhật thẻ không trùng lặp.
- Giới hạn phạm vi: Đã kiểm chứng phần Importing Text Files và bảng File Headers trên docs.ankiweb.net; giao diện hộp thoại nhập có thể khác nhẹ giữa Anki desktop và AnkiMobile.
- Đoạn bằng chứng ngắn: "Anki 2.1.54+ supports certain headers that can be included in the text file to make importing more powerful or convenient."
