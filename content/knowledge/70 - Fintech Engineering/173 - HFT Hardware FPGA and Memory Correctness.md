---
title: 173 - HFT Hardware FPGA and Memory Correctness
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Hardware, FPGA và memory correctness cho HFT

## Tiên quyết, scope và nguồn

Đọc [[119 - HFT Research and Performance Evidence]], [[172 - HFT Quant Models Inventory Execution and Queues]], các notes Rust foundations trước. [S99] Rust UnsafeCell; [S103] Linux seqcounts; [S100] DPDK 25.11.2; [S101][S104] AMD PG085 v3.0. Đây là mechanism guide, không benchmark máy hiện tại hay phần cứng được kiểm chứng. [[140 - Verified Source Register]] giữ exact scope.

## 1. Đường đi dữ liệu và memory hierarchy

Ở đường CPU: NIC nhận frame → DMA vào host buffers → CPU parse → state update → strategy/risk → transmit; ở đường FPGA inline/SmartNIC: PHY/MAC đưa frame trực tiếp qua streaming bus (như AXI-Stream) vào FPGA parse/state/risk rồi phát ra wire mà không qua host DMA trên hot path (chỉ DMA qua PCIe khi trao đổi với phần mềm host). Packet, message và market event không luôn một-một; batching/coalescing làm timestamp interpretation khác. NUMA locality quyết định memory access path; cacheline sharing có thể gây coherence traffic dù fields logic độc lập.

DPDK khuyên pools, locality và xử lý bursts để amortize costs, đồng thời nêu throughput–latency trade-off. [S100] Request burst size không có nghĩa API luôn đợi đủ batch. Busy polling tốn dedicated CPU/power; kernel bypass không miễn backpressure, drops hoặc scheduling effects ở components khác.

Đừng mặc định lock-free nhanh hơn mutex: progress guarantee và measured latency khác nhau. SPSC chỉ đúng khi thật sự một producer/một consumer; thêm một callback producer làm proof không còn áp dụng.

## 2. Rust memory-model boundary

Atomic sequence number không làm non-atomic payload access an toàn. UnsafeCell chỉ cho interior mutability theo aliasing rules; data race vẫn undefined behavior. [S99] Reader copy payload trong lúc writer ghi rồi kiểm sequence/retry không retroactively xóa race.

Cần chứng minh happens-before, ownership/exclusive access hoặc atomic legality cho từng read/write; fences không biến arbitrary racing bytes thành atomic object. Reclamation riêng: pointer snapshot consistent vẫn có thể trỏ tới memory đã free. ABA/counter wrap và lifetime phải đánh giá theo algorithm thực.

Linux seqcount yêu cầu writers serialized và constraints về preemption; reader retries có thể starvation/livelock. [S103] Không port kernel idiom sang Rust userspace chỉ bằng thay tên primitive. Không sửa legacy Rust projects để làm hộ bài tập.

## 3. Pipeline/RTL

Combinational logic có propagation delay; registers chia pipeline stages theo clock. Latency là cycles/time một input tới output; initiation interval là khoảng cách accepted inputs; throughput không bằng inverse latency khi pipelined.

READY/VALID handshake: transfer tại sampling edge khi cả hai asserted; khi stalled cần giữ payload theo interface contract. Backpressure kéo dài end-to-end latency. Buffer depth giới hạn storage, không chứng minh không overflow hay risk exposure bounded.

PG085 latency tables giả định downstream TREADY luôn asserted; asynchronous clock converter latency tùy quan hệ clocks. [S101] Do đó “FPGA tail=mean” sai nếu không có no-stall/fixed-path/clock assumptions cho toàn measured path.

## 4. CDC, reset và timing

Clock-domain crossing đưa data/control giữa domains không đồng bộ phase. Metastability không được giải bằng simulation timestamp đẹp. Single-bit synchronizer, handshake và asynchronous FIFO là các design families; multi-bit coherency không được đảm bảo bằng synchronizing từng bit độc lập.

Tại level thiết kế, inventory từng crossing: source/destination clocks, data width/rate, coherency requirement, reset relationship và chosen validated primitive. Không khẳng định một homemade CDC circuit sound từ bài giới thiệu; kiểm IP constraints và CDC/timing reports của exact device/tool version.

PG085 chỉ rõ một số reset signals synchronous, Data FIFO có asynchronous reset riêng. [S104] Không áp “mọi reset đều async” hoặc một reset-release recipe cho mọi IP. Reset có thể làm mất in-flight messages; phải có epoch/recovery/accounting policy.

Timing closure kiểm constraints setup/hold và implementation paths, không chỉ RTL functional simulation. False-path/multicycle exception sai có thể làm report xanh mà không proof. Lưu reports/warnings và explain every exception.

## 5. Đo đúng và so đúng

Endpoint có thể wire ingress→wire egress, software receive→decision hoặc request→exchange ack. Không cộng one-way và RTT vào cùng “tick-to-trade”. Hardware timestamp/PHC/CPU monotonic clocks cần calibration và error budget; không trừ timestamps khác domains mà chưa sync.

Benchmark record: CPU/NIC/FPGA, firmware/driver/compiler, clock/placement, packet mix/size, offered load, burstiness, sample size, warmup, drops/timeouts và quantile method. Report failures riêng; bỏ timeout khỏi histogram có thể làm p99 đẹp trong khi service tệ.

No universal microsecond target: competitiveness phụ thuộc venue/strategy/economics. Lab result là measured cho môi trường đó, không bảng marketing “nanoseconds” cho mọi system.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo giới hạn phần cứng và mô hình đúng đắn bộ nhớ trên đường nóng.*

```mermaid
flowchart LR
    NIC["NIC RX / MAC"] --> CDC["Clock Domain Crossing FIFO"]
    CDC --> FPGA["FPGA Pipeline (READY/VALID)"]
    FPGA --> DMA["DMA / Cacheline Aligned"]
    DMA --> Atom["Atomic Ordering & Reclamation"]
```

![Hình tham khảo giới hạn phần cứng và mô hình đúng đắn bộ nhớ trên đường nóng.](../assets/figures/18_gpu_roofline_and_kv_memory.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Failure drills và economics

Test malformed packets, feed sequence gaps, queue overflow, downstream stall, reset mid-frame, config change mid-order, redundant feed duplicates và failover with outstanding orders. Kill/resume authority không được lệ thuộc duy nhất một process đã hỏng.

FPGA chi phí development/tooling/validation và slower iteration; CPU linh hoạt hơn nhưng scheduling/cache tails khó hơn. Offload parser/risk/strategy chỉ đáng làm sau đo bottleneck cùng end-to-end impact và correctness budget.

L0 phân latency/throughput. L1 trace ownership/handshake. L2 đo burst/drop/tail. L3 review memory legality, CDC/reset/timing/reclamation. L4 chọn offload boundary và evidence-based TCO.

Keywords: “NUMA cacheline false sharing DPDK burst latency”, “Rust UnsafeCell data race seqlock soundness”, “AXI stream TVALID TREADY backpressure”, “FPGA initiation interval latency timing closure CDC”, “PTP PHC timestamp error budget coordinated omission”.

Đề offline tại [[108 - Industry Coverage Matrix]], nối [[174 - Operational Resilience Platforms and Third Party Risk]].
