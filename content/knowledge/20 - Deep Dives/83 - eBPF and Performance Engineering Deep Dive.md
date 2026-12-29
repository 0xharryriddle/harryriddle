---
title: eBPF and Performance Engineering Deep Dive
tags: [ebpf, performance, observability, linux, deep-dive]
---

# eBPF and Performance Engineering Deep Dive

eBPF is a kernel-resident virtual machine: small, verified programs attached to hooks — network drivers (XDP), traffic control, syscalls (tracepoints, kprobes), perf events — that run safely in kernel context. For a trading system it is not a hot-path technology; it is a *visibility* technology. The hot path is busy-spinning on an isolated core ([[68 - Kernel Bypass and CPU Isolation]]) and must not be touched; the 99.9th-percentile jitter, the misbehaving housekeeping thread, the queue that occasionally backs up — those live exactly where eBPF can see and nothing else can.

## XDP: the programmable prefilter

XDP runs a program at the earliest network stage, on the raw frame, before the kernel allocates skbs. Verdicts per packet: drop, redirect (to another CPU, to userspace via AF_XDP), or pass into the stack. Trading uses:

- **DDoS and junk filtering at line rate** — dropping noise before it costs a context switch.
- **Flow steering** — tagging market-data packets for the bypass/AF_XDP path while everything else takes the normal route ([[82 - SmartNIC DPU and Network Offload Deep Dive]]).
- **In-kernel counters and early timestamps** for later attribution.

A minimal XDP filter on a **dedicated market-data interface** — drop everything that is not the target UDP market-data flow before the kernel allocates an `sk_buff` (do *not* drop non-UDP IPv4 on a NIC shared with TCP order-entry or SSH):

```c
SEC("xdp")
int xdp_md_filter(struct xdp_md *ctx)
{
    void *data = (void *)(long)ctx->data;
    void *end  = (void *)(long)ctx->data_end;

    struct ethhdr *eth = data;
    if ((void *)(eth + 1) > end) return XDP_PASS;
    if (eth->h_proto != bpf_htons(ETH_P_IP)) return XDP_PASS;   // non-IPv4 (e.g. ARP): host stack
    struct iphdr *ip = (void *)(eth + 1);
    if ((void *)(ip + 1) > end) return XDP_PASS;
    if (ip->ihl < 5) return XDP_DROP;                           // malformed IPv4 header length
    if (ip->protocol != IPPROTO_UDP) return XDP_DROP;           // dedicated MD NIC: drop non-UDP
    struct udphdr *udp = (void *)ip + (ip->ihl * 4);
    if ((void *)(udp + 1) > end) return XDP_DROP;
    if (udp->dest == bpf_htons(MD_PORT)) return XDP_PASS;       // target market data (or bpf_redirect_map for AF_XDP)
    return XDP_DROP;                                            // drop unrelated UDP
}
```

Verifying `(void *)(ptr + 1) > end` (parentheses mandatory — without them, `(void *)ptr + 1` advances by 1 byte instead of `sizeof(*ptr)`) before every access is required — the verifier rejects any program that could read out of bounds. That verifier is also eBPF's operational promise: you can attach this to a production box and be certain it cannot crash the kernel or read arbitrary memory.

AF_XDP in particular is the middle path between sockets and full DPDK: raw frames to userspace via XDP redirect into UMEM rings with zero copies on many NICs, at lower integration cost than DPDK — often good enough where DPDK would be over-engineering.

## Observability: where the latency actually goes

The performance-engineering kit around eBPF, with the one-liners that answer real questions:

- **Off-CPU analysis**: record when a thread *left* the CPU, why it went off-CPU, and how long it stayed off before returning — the complement of CPU profiling, and the one that explains tail latency:

```bash
# Where did the trading thread go when it left the CPU, and for how long?
bpftrace -e '
tracepoint:sched:sched_switch /args->prev_comm == "engine"/ {
    @start[args->prev_pid] = nsecs;
    @why[args->prev_pid] = (args->prev_state, args->next_comm, kstack);
}
tracepoint:sched:sched_switch /args->next_comm == "engine" && @start[args->next_pid]/ {
    @offcpu_ns[@why[args->next_pid]] = sum(nsecs - @start[args->next_pid]);
    delete(@start[args->next_pid]); delete(@why[args->next_pid]);
}'
```

- **Timer-tick sanity** on isolated cores — did `nohz_full` actually stop the tick?

```bash
bpftrace -e 'tracepoint:timer:hrtimer_expire_entry /args->function != 0/ {
    @[cpu] = count(); }'   # isolated CPUs should show (near) zero
```

- **Syscall latency histograms** per operation (distributions, not means — [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]] is emphatic on this):

```bash
bpftrace -e 'tracepoint:syscalls:sys_enter_sendto /comm == "gateway"/ {
    @start[tid] = nsecs; }
tracepoint:syscalls:sys_exit_sendto /@start[tid]/ {
    @send_ns = hist(nsecs - @start[tid]); delete(@start[tid]); }'
```

- **Hardware counters** (`perf stat -C 4 -e cycles,LLC-load-misses,dtlb-load-misses -- sleep 10`): cache/TLB misses per hot core — the ground truth behind "the book rebuild got slower" ([[84 - NUMA Memory and Compiler Deep Dive]]).

The workflow these enable: capture the tail event (a slow tick-to-trade in the timestamped log), find what the hot core was *actually doing* at that wall-clock moment (off-CPU trace, migration counters, IRQ lines), fix the cause (steal a housekeeping duty back, fix a page fault, move an allocation), and re-measure the distribution. Each loop is minutes, which is what makes the discipline sustainable.

## The discipline

The lesson that generalizes beyond eBPF: *measure before and after, on the whole distribution, under representative load*. Performance work without this degenerates into folklore ("turn off hyperthreading", "increase buffers") that occasionally works for reasons no one can state. The engineering posture this note advocates: a profiling harness that can reproduce the tail; changes gated on measured distributional improvements; and production observability that would catch the regression if a change were wrong. eBPF is simply the sharpest current tool for the visibility half of that loop — and unlike the hot path, it is safe to deploy broadly, which is what makes the loop fast enough to iterate.

Related:

- [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|15 - Benchmarking and Tick-to-Trade Measurement]]
- [[12 - Low-Latency Logging and Telemetry]]
- [[68 - Kernel Bypass and CPU Isolation]]
- [[40 - Ops and Frontend/52 - Monitoring, Alerting, and Incident Response|52 - Monitoring, Alerting, and Incident Response]]
