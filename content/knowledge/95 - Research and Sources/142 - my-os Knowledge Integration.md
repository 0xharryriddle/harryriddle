---
title: 142 - my-os Knowledge Integration
tags: [research/provenance, hft/index, econometrics/index]
aliases: [my-os integration, HFT extended knowledge store]
created: 2026-10-17
updated: 2026-12-28
status: imported-unverified
levels: [L0, L1, L2, L3, L4]
---

# my-os — bản đồ hợp nhất tri thức HFT

Điểm vào chính vẫn là [[100 - Fintech and HFT Learning Path]]. Bộ sưu tập [chungquantin/my-os](https://github.com/chungquantin/my-os) được nhập đầy đủ vào `external/my-os/`, không đè curriculum, Rust projects hay cấu hình của kho này. Đây là **integration/reference index**, không phải bài giảng hoặc bộ đề đã đối chiếu nguồn mới.

## Snapshot và phạm vi

- Nhánh `master`, commit [`e72f00ee1564c1134d90d0356569709018f8ebc5`](https://github.com/chungquantin/my-os/tree/e72f00ee1564c1134d90d0356569709018f8ebc5), commit time `2026-09-09T10:38:37+07:00`; lấy ngày 2026-10-17.
- Toàn bộ **352 tracked files**: 130 Markdown files trong toàn source tree; phần học theo topic có **82 HFT notes + 27 econometrics notes**, cùng một econometrics canvas. Topic index, project docs, site docs và skill docs không được cộng vào 109 topic notes.
- Giữ cả Rust implementations, Quartz source/config/lockfile/assets, workflow, Obsidian settings và skill files của upstream **bên trong namespace**. Không sao chép `.git`, không kích hoạt workflow/skills vào root, không cài dependencies, không deploy.
- 14 build artifacts trong `projects/hft-matching-engine-rs/target/` đã được upstream track nên cũng giữ để đáp ứng full-tree import; chúng không phải source cần chạy hoặc kết quả benchmark được xác thực. `my-os-import.json` lưu path/mode/Git blob ID, SHA-256 gốc và SHA-256 sau tích hợp cho từng file.
- Không nhập Git history vào branch hiện tại và không tạo merge commit: snapshot source là nội dung của lần hợp nhất này. Không commit/push.

## Nhánh thực hành hiện tại

[[projects/practice/README|Danh mục dự án tự làm]] và [[109 - Rust Foundations to Systems Learning Path]] là đường tự làm mặc định. Code root/imported giữ nguyên vị trí, labeled legacy/reference; không copy solutions vào placeholder. Site synchronizer được cập nhật để mirror parent curriculum và imported namespace, không còn chỉ serve upstream khi adapter mới chạy. Original import hashes vẫn giữ, integrated adapter hash ghi deliberate change.

## Đi vào kho upstream

- [[external/my-os/00 - Start/README|Trang chủ my-os]] → [[external/my-os/topics/README|Topics]].
- [[external/my-os/topics/hft/00 - Start/02 - Knowledge Tree|Cây kiến thức HFT]] và [[external/my-os/topics/hft/20 - Deep Dives/81 - Expert HFT Technology Curriculum|Expert HFT curriculum]]: reading routes của upstream, không phải tiêu chuẩn level hay lời hứa thành expert.
- [[external/my-os/topics/econometrics/00 - Econometrics Hub|Econometrics hub]] → [[external/my-os/topics/econometrics/Econometrics Map.canvas|Econometrics canvas]].
- [[external/my-os/projects/README|Project catalog]]; [[external/my-os/README|README upstream sau sửa navigation]].
- [[external/my-os/topics/hft/50 - Interview Prep/09 - Study Questions|Study questions upstream]] — tài liệu tham khảo cũ, tách khỏi interview/assessment banks L0–L4.

## Nối kiến thức địa phương với phần đọc mở rộng

Mỗi hàng là đường đọc **local → upstream**, không khẳng định hai bài tương đương hoặc bài upstream mới hơn/đúng hơn. Hoàn thành prerequisites của bài local trước; khi đọc phần cứng, cần nền concurrency, network path và measurement. Chưa cần FPGA khi chưa xác định workload và latency budget.

| Nhánh | Bắt đầu ở learn-hft | Đọc mở rộng trong my-os | Câu tự kiểm tra, không phải đáp án bài tập |
|---|---|---|---|
| Market structure / incentives | [[10 - Foundations/04 - Market Microstructure\|Microstructure]], [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics\|Order semantics]] | [[external/my-os/topics/hft/20 - Deep Dives/38 - Liquidity Programs and CLMM Incentives\|Liquidity programs / CLMM]] | Venue, queue rule và payoff nào đang được giả định? |
| Rust / memory correctness | [[20 - Deep Dives/23 - Seqlocks Deep Dive\|Seqlock và cảnh báo Rust soundness]], [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure\|Queues / backpressure]] | [[external/my-os/topics/hft/20 - Deep Dives/21 - Rust for HFT Deep Dive\|Rust deep dive]], [[external/my-os/projects/concurrency-practices/README\|Concurrency reference project]] | Ownership, data race, publication và reclamation được tách thế nào? |
| Packet path / transport | [[68 - Kernel Bypass and CPU Isolation]], [[80 - RDMA InfiniBand and RoCE Deep Dive]] | [[external/my-os/topics/hft/20 - Deep Dives/69 - DPDK Deep Dive\|DPDK]], [[external/my-os/topics/hft/20 - Deep Dives/70 - Solarflare Onload and ef_vi Deep Dive\|Onload / ef_vi]], [[external/my-os/topics/hft/20 - Deep Dives/73 - RDMA and RoCE Production Deep Dive\|RDMA / RoCE production]] | Layer nào được bypass; packet loss, congestion và backpressure xử lý ở đâu? |
| FPGA / time / NUMA | [[173 - HFT Hardware FPGA and Memory Correctness]], [[79 - Hardware Timestamping and PTP Deep Dive]] | [[external/my-os/topics/hft/20 - Deep Dives/74 - FPGA Feed Handlers and Inline Accelerators\|FPGA feed handlers]], [[external/my-os/topics/hft/20 - Deep Dives/75 - Hardware Timestamping and PTP Deep Dive\|PTP]], [[external/my-os/topics/hft/20 - Deep Dives/78 - CPU NUMA Memory and Compiler Deep Dive\|NUMA / compiler]] | Timestamp boundary, clock error và burst workload đã được định nghĩa chưa? |
| Quant / data / econometrics | [[107 - Probability Statistics and Evidence Foundations]], [[119 - HFT Research and Performance Evidence]], [[172 - HFT Quant Models Inventory Execution and Queues]] | [[external/my-os/topics/hft/30 - Data and Research/47 - Quant Topics for HFT Research\|Quant map]] → [[external/my-os/topics/econometrics/00 - Econometrics Hub\|Econometrics]] | Estimand là gì; time dependence, selection và leakage có làm sai inference không? |
| Exchange / risk | [[60 - Exchange Research Hub]], [[78 - Hybrid Exchange Master Blueprint]] | [[external/my-os/topics/hft/20 - Deep Dives/34 - Risk Engine Deep Dive\|Risk engine]], [[external/my-os/topics/hft/20 - Deep Dives/77 - LMAX Disruptor and Exchange Architecture\|Disruptor / exchange]] | Ai sở hữu state; risk approval, unknown order state và replay liên hệ thế nào? |
| Production / operations | [[87 - Production Construction and Technology Priority Map]], [[174 - Operational Resilience Platforms and Third Party Risk]] | [[external/my-os/topics/hft/20 - Deep Dives/72 - Production Low-Latency Trading System Construction\|Production construction]], [[external/my-os/topics/hft/40 - Ops and Frontend/52 - Monitoring, Alerting, and Incident Response\|Incident response]] | Acceptance evidence, degradation, rollback và operator authority là gì? |

## Econometrics cho research, không tự động biến thành alpha

L0/L1: [[107 - Probability Statistics and Evidence Foundations]] → [[external/my-os/topics/econometrics/01 - What Econometrics Is|Estimand / estimator]] → [[external/my-os/topics/econometrics/04 - Conditional Expectation and Projection|Conditional expectation / projection]].

L2+: [[external/my-os/topics/econometrics/06 - Standard Errors and Clustering|Standard errors / clustering]], [[external/my-os/topics/econometrics/09 - Bootstrap and Resampling|Bootstrap]], [[external/my-os/topics/econometrics/15 - Time Series|Time series]], [[external/my-os/topics/econometrics/18 - Model Selection and Machine Learning|Model selection]]. Chọn sampling unit và time split theo data-generating process; không mang giả định i.i.d. vào tick data mà không biện minh. Đây là engineering reading synthesis, không phải kết quả thực nghiệm mới hoặc xác nhận toàn văn textbook.

## Conflict policy và thực hành

1. **Không deduplicate bằng số note.** Ví dụ upstream 73 là RDMA, local 73 là liquidation; upstream 81 là expert curriculum, local 81 là FPGA. Giữ cả hai phiên bản và đường dẫn đầy đủ.
2. **Liên kết không được chọn nhầm bản.** Local wikilinks trùng tên đã được qualify về local; upstream wikilinks và canvas paths về `external/my-os/`. Display labels/anchors giữ nguyên. Quartz sync chuyển các prefix về site-local trong generated content; source notes vẫn dùng đường dẫn đúng cho vault hợp nhất.
3. **Không ghi đè hiệu chỉnh local.** Seqlock soundness và FPGA measurement caveats của local vẫn là điểm vào; upstream khác wording không làm mất cảnh báo. Mâu thuẫn factual cần quay về primary source/phiên bản/phạm vi, không bỏ một bản chỉ vì khác câu chữ.
4. **Project code là reference có lời giải.** Hai Rust workspaces ở local giữ nguyên; bản upstream tách biệt. Tự luyện tại [[130 - Practice and Projects Hub]] và [[133 - Submission and Assessment Rubric]], không nộp implementation nhập sẵn như bài tự làm. Không bổ sung lời giải vào assessment banks.
5. **Không dựng ứng dụng không tồn tại.** Upstream `knowledge-capture-backend` và `perp-grpc-server-example` không có trong snapshot; dead links được sửa thành ghi chú rõ. [[external/my-os/projects/vaultd/SPEC|vaultd]] chỉ có specification và HTML prototype, không có hosted backend. Link prototype đã sửa theo source adjacency.
6. **Cấu hình không cutover.** Root `.obsidian`, Cargo workspace, workflows và agent skills không bị thay bằng upstream. Site giữ base URL upstream và workflow nằm nested, không tự publish learn-hft. Nếu về sau chạy site, working directory là `external/my-os/site/`; import này chỉ smoke content sync trong thư mục tạm, không chứng minh Quartz build hay project runtime.

## Bằng chứng và giấy phép

[[140 - Verified Source Register]] và `sources.json` cùng ba snapshot `source-checks.json`, `source-checks-rust-2026-10-17.json`, `source-checks-master-2026-12-17.json` (217 nguồn đã đăng ký) chỉ bao phủ các curriculum notes local, không bao phủ imported notes. **Không thêm source IDs giả cho imported notes.** Hardware prices, latency tables, benchmarks, legal claims và textbook summaries của upstream chưa được đối chiếu mới. [[141 - Coverage Gaps and Knowledge Corrections]] ghi ranh giới tổng thể.

`site/LICENSE.txt` được giữ; không tìm thấy repository-wide license trong tracked filename inventory. Không suy rằng site license cấp quyền cho mọi note, Rust project hay tài liệu bên thứ ba. Trước redistribution/publication, phải xác nhận quyền sử dụng phù hợp; import/provenance check không phải legal clearance.

`bash verify.sh` kiểm tra curriculum và manifest/hash/mode/navigation của import. `python3 -B scripts/verify_imports.py` chạy riêng phần import. Gate không chạy Rust, không cài npm, không tải lại nguồn web và không chứng nhận technical correctness/production readiness. Sửa deliberate imported content phải cập nhật manifest với lý do và đối chiếu lại upstream; không tự nhận mọi thay đổi hash là upstream mới.

Keywords: HFT knowledge graph, market microstructure, packet path, DPDK, ef_vi, RDMA RoCE, FPGA feed handler, NUMA, PTP, estimand, identification, clustered standard errors, block bootstrap, time-series leakage, provenance manifest.

## Xuất bản VI/EN hiện tại

Toàn371 tài liệu nguồn có cặp VI/EN; homepage/canvas và discovery theo ngôn ngữ. Registry `translations.json` giữ source identity/revision; bản dịch ở root `translations/`, không giả là upstream blobs. Adapter site mới có inventory local riêng trong `my-os-import.json`;352 upstream identities vẫn giữ provenance gốc. Nguồn gốc và phạm vi evidence không được nâng thành source verification bởi bản dịch.

Build/route/browser mới ghi riêng tại `bilingual-verification-2026-10-18.json`; đoạn giới hạn build ở trên mô tả lần import lịch sử, không là trạng thái website hiện tại. Không publish/deploy hoặc đổi base URL. Nội dung gốc trước phần cập nhật này và toàn code legacy giữ nguyên.
