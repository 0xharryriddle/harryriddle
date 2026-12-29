---
title: Kernel Bypass and CPU Isolation
tags: [networking, dpdk, onload, numa, kernel, latency, deep-dive]
---

# Kernel Bypass and CPU Isolation

The Linux network stack is engineered for general-purpose throughput and fairness, and it is very good at that. It is not engineered for deterministic latency. A tick-to-trade loop that must complete within a few microseconds cannot afford the standard socket path, and it cannot afford an operating system that thinks the core it is running on is free to use. This note covers the two halves of fixing that: taking the kernel out of the data path, and taking the scheduler out of the core.

## Why the standard stack costs so much

A packet arriving through the normal socket path experiences, roughly in order:

1. **Hardware IRQ** — the NIC raises an interrupt; the CPU preempts whatever it was doing, flushes pipeline state, runs the handler. Direct cost ~1µs; the indirect cost (cache and TLB pollution on the interrupted core) is often several times worse.
2. **Softirq / NAPI** — since kernel 2.6, the IRQ handler does almost nothing except schedule a poll: NAPI (New API) disables further interrupts for the queue and drains the RX ring in batches from softirq context. Better than IRQ storms, still kernel-own and still asynchronous to your thread.
3. **Protocol stack** — IP/UDP/TCP processing with per-socket locks, connection state, checksum work. TCP adds ACK generation, congestion state, retransmit bookkeeping.
4. **Copies** — the NIC DMAs the frame directly into a kernel-mapped RX ring page wrapped by an `sk_buff` without an extra kernel-to-kernel payload copy (except optional small-packet `copybreak` optimizations), followed by one CPU copy into the user-space buffer at `recv()` time.
5. **Wakeup** — the receiving thread is made runnable; either it was sleeping (context switch: ~1–2µs direct, more with cache refills) or it spins in `recvfrom` (syscall round trip each poll).

Add the stages up and a kernel-stack UDP receive commonly lands in the **10–50µs** class end to end, with a heavy tail — versus **single-digit-microsecond and sub-microsecond** figures for bypass stacks. None of the individual costs is fatal; each is *variable*, and variance is the enemy. The measurable symptom is not just a higher mean but a fat tail: a cron job, an RCU callback, or a timer tick landing at the wrong moment can add tens or hundreds of microseconds exactly when you can least afford it.

A useful middle rung before full bypass: **RSS (receive-side scaling)** hashes flows across RX queues so one core owns one flow's packets without contention, and **`SO_BUSY_POLL`** lets a socket spin-poll the driver's RX ring, trimming the wakeup path. These shrink the syscall/wakeup costs without leaving the kernel — often good enough for research-grade systems.

## Bypass option A: OpenOnload (transparent acceleration)

OpenOnload (originally Solarflare, now maintained under AMD/Xilinx as `Xilinx-CNS/onload`) is a user-level TCP/UDP stack built on the `ef_vi` NIC API for Solarflare-class adapters. Two layers matter:

- **`LD_PRELOAD` interception**: the application's ordinary BSD socket calls (`socket`, `send`, `recv`, `epoll`) are rerouted at load time to Onload's implementation — no source changes, no recompilation, per-process opt-in via the environment.
- **`ef_vi` underneath**: a zero-copy, syscall-free interface where the application writes descriptor rings and reads event queues mapped directly from the NIC. Onload's TCP stack (complete, with congestion control) runs *in the application's context*, on its cores, polling those queues.

You keep a real TCP implementation — what FIX sessions and exchange gateways need — while the kernel leaves the data path entirely. Vendor-cited half-RTT TCP figures are around **~1.1–1.2 µs** for transparent `LD_PRELOAD` OpenOnload, whereas sub-microsecond latency (**~640–850 ns** half-RTT) requires coding directly against **TCPDirect (`zf_vi`)** or raw **`ef_vi`**. The trade-offs: it is tied to specific NIC hardware, the stack is a black box you cannot reason about line by line, and its epoll/timeout semantics have edge behaviors worth testing if you push timeouts aggressively.

## Bypass option B: DPDK (raw packet processing)

The Data Plane Development Kit abandons the socket model entirely. Its **poll-mode drivers (PMD)** replace interrupts with busy polling — a dedicated core spins on the **host-memory / L3-DDIO RX descriptor ring** that the NIC updates via DMA, touching PCIe MMIO only for amortized doorbell/tail-pointer writes, so packets are consumed the moment they land and interrupt-induced jitter disappears. The whole receive loop is one function:

```rust
// DPDK-style PMD loop (rte_eth_rx_burst semantics)
loop {
    let n = unsafe { rte_eth_rx_burst(port_id, queue_id, mbufs.as_mut_ptr(), BURST) };
    for &mbuf in &mbufs[..n as usize] {
        // Packet data starts at mbuf.buf_addr + mbuf.data_off (via rte_pktmbuf_mtod), not raw buf_addr
        process(frame_from_mtod(mbuf));
        unsafe { rte_pktmbuf_free(mbuf); } // return buffer to the mempool — no allocator
    }
}
```

Supporting machinery: **hugepages** (2MB/1GB) back the mbuf mempools — a `2MB` page covers **512×** more address space per TLB entry than a `4KB` page, and a `1GB` page covers **262,144×** more than `4KB` (**512×** more than `2MB`), which matters when the packet working set is gigabytes; **VFIO** with an IOMMU grants user space safe device ownership (the IOMMU constrains the NIC's DMA to registered regions); **memory registration** pins the pools so DMA addresses are stable. The application parses frames directly in place from DMA memory — zero copies.

The cost: there is no TCP stack. You parse Ethernet/IP/UDP yourself and, if you need TCP, you run or build a user-space stack (F-Stack, Seastar-class, or hand-rolled for narrow cases). DPDK is the right tool when you control both ends and want total packet-path ownership; it is overkill — and an operational liability (no tcpdump on the bypass path, custom stats) — when a vendor-accelerated socket stack will do. Databento's "What is kernel bypass" write-up is a good practical comparison of the DPDK / Onload / ef_vi / TCPDirect landscape for trading.

## Isolating the core: taking the scheduler out of the way

Bypass is wasted if the OS still steals the core. Linux provides the machinery, documented in the kernel's `kernel-per-CPU-kthreads` admin guide:

- **`isolcpus=<cpus>`** removes those CPUs from the general scheduler domains. The kernel will not voluntarily place anything there; only work explicitly pinned (via `sched_setaffinity`/`taskset`/`numactl`) runs on them.
- **`nohz_full=<cpus>`** suppresses the periodic scheduler timer tick (typically 250–1000 Hz by default) when **at most one runnable task** is present on the core — the "tickless" mode that eliminates periodic tick interruptions (with a residual 1 Hz tick on older kernels). The tick resumes immediately as soon as a second task becomes runnable on that CPU. It requires kernel support (`CONFIG_NO_HZ_FULL`), and at least one housekeeping core must remain to absorb deferred work.
- **`rcu_nocbs=<cpus>`** offloads RCU callback execution to kthreads on housekeeping CPUs, so reclamation work never runs on the isolated cores.
- **`irqaffinity=` / `/proc/irq/*/smp_affinity`**: route the NIC's interrupts (and everything else movable) to housekeeping cores.
- **Watch for the stragglers**: kernel threads (kworkers, ksoftirqd) can still migrate onto isolated cores under pressure; `cset shield` or cpusets give a firmer fence than `isolcpus` alone.

A minimal boot line for a 16-core box isolating cores 4–15 for the trading stack:

```
isolcpus=nohz,domain,4-15 nohz_full=4-15 rcu_nocbs=4-15
```

On top of isolation, pin threads explicitly (`core_affinity` in Rust, `taskset` at the shell), set real-time scheduling (`SCHED_FIFO`) for the hot thread — **with the mandatory caveat** that busy-spinning under `SCHED_FIFO` on dedicated isolated cores requires setting `kernel.sched_rt_runtime_us = -1` (otherwise Linux's default RT throttling pauses the thread for **50ms every second**) — and place the process and the NIC on the **same NUMA node**: a NIC DMAing into memory attached to the other socket pays cross-socket interconnect latency and cross-node cache-coherency traffic on every packet. This NUMA-locality principle is a recurring theme in the HFT literature ([[91 - Developing High-Frequency Trading Systems (Book Notes)]] devotes a full treatment to it; [[84 - NUMA Memory and Compiler Deep Dive]] covers the memory side).

## Verification: prove the isolation worked

The checklist after configuration, each measurable ([[83 - eBPF and Performance Engineering Deep Dive]] has the tooling):

- **No migrations**: `sched_migrations` count on the pinned core stays zero for the run.
- **No ticks**: `/proc/interrupts` and `nohz_full` stats show the isolated core's local timer stopped.
- **No softirq**: `softirq_net_rx` counts stay on housekeeping cores.
- **Stable cache-miss rate**: `perf stat -C <core>` shows flat LLC misses under load, no periodic spikes.
- **Tail latency**: the p99.9/p99.99 of tick-to-trade under replay, before vs after — the only number that ultimately matters.

## Where this leaves the design

The end state is a small number of cores that run exactly one busy loop each: read packets from the wire (bypass), update local state, decide, emit orders — with time measured in nanoseconds and jitter measured in the same unit. Everything else in the vault's low-latency track ([[10 - Foundations/14 - Low-Latency Systems Foundations|14 - Low-Latency Systems Foundations]], [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]], [[20 - Deep Dives/21 - Rust for HFT Deep Dive|21 - Rust for HFT Deep Dive]]) assumes this substrate.

Related:

- [[10 - Foundations/14 - Low-Latency Systems Foundations|14 - Low-Latency Systems Foundations]]
- [[20 - Deep Dives/21 - Rust for HFT Deep Dive|21 - Rust for HFT Deep Dive]]
- [[39 - LMAX Disruptor Deep Dive]]
- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
- [[80 - RDMA InfiniBand and RoCE Deep Dive]]
- [[81 - FPGA Acceleration and Feed Handlers Deep Dive]]
- [[84 - NUMA Memory and Compiler Deep Dive]]
- [[85 - Colocation and Deployment Topologies Deep Dive]]
