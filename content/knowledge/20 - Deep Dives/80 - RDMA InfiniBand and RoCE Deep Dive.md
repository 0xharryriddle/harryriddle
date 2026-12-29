---
title: RDMA, InfiniBand, and RoCE Deep Dive
tags: [rdma, infiniband, roce, networking, deep-dive]
---

# RDMA, InfiniBand, and RoCE Deep Dive

Kernel bypass on the packet path ([[68 - Kernel Bypass and CPU Isolation]]) answers "how do we receive market data fast". Remote Direct Memory Access answers a different question: *how do two machines share state with neither kernel nor CPU copies on either side* — which is what replication, cross-host risk engines, and distributed books actually need.

## What RDMA is

RDMA moves data directly between the memory of two machines over the network, executed by the NIC hardware. The programming model ("verbs") gives each process **queue pairs** (send/receive queues) and **completion queues**; work requests are posted to queues, and completions surface as events or polled entries. Two properties define the model:

- **Zero-copy, kernel-free data path**: application buffers are registered with the NIC (pinned); the DMA engine places incoming bytes exactly where the application will read them. No syscalls, no skb, no intermediate buffers.
- **One-sided operations**: alongside send/receive, the initiator can `RDMA_READ` and `RDMA_WRITE` remote memory directly, given pre-registered memory regions. This enables memory-shaped protocols — publishing a struct in shared memory across machines — rather than message-shaped ones.

Latency class: single-digit-microsecond end-to-end was the historical headline over InfiniBand; modern fabrics land lower. The more important property for trading is the same one the Disruptor advertises in-process ([[39 - LMAX Disruptor Deep Dive]]): *deterministic* low latency, because the data path has no OS in it.

## InfiniBand versus RoCE

**InfiniBand** is the native fabric: its own link layer, lossless by design (credit-based flow control), routers and switches built for it. It is the mature option in HPC and in exchange-adjacent infrastructure where a separate fabric is acceptable.

**RoCE** (RDMA over Converged Ethernet, v2) carries RDMA over standard Ethernet/IP/UDP (UDP port 4791). It inherits Ethernet's economics and convergence with existing networks — and inherits Ethernet's packet loss, which RDMA semantics handle poorly: a dropped packet stalls a queue pair until retransmission (standard InfiniBand and RoCE v2 Reliable Connection transport still use Go-Back-N retransmission — RoCE v2 added IP/UDP encapsulation for L3 routability; selective retransmission requires vendor-specific NIC extensions or newer transports such as IRN/Ultra Ethernet), and the lossless behavior the protocol wants is typically engineered with priority flow control. That engineering has sharp edges — PFC can propagate congestion ("pause frames storms") — so RoCE deployments need carefully configured no-drop classes, ECN marking, and congestion control. The honest summary: RoCE makes RDMA operationally ordinary and *configuration-sensitive*; InfiniBand makes it operationally separate and *expensive*.

## Where it fits a trading architecture

- **Engine replication**: leader/follower matching cores ([[74 - Consensus and Execution Separation]], [[39 - LMAX Disruptor Deep Dive]]) where the follower must see the leader's input stream with minimal, bounded delay — RDMA WRITE into the follower's ring buffer is the cross-machine analogue of the in-process ring.
- **Cross-host state publication**: a risk engine on one box publishing per-account health into the matching engine's memory on another ([[70 - Cross Margin and Shadow Risk Engine]]), as if it were shared memory — which, with one-sided verbs, it nearly is.
- **Fan-out of market data** to multiple strategy processes/hosts: either via **UD (Unreliable Datagram) multicast** (`SEND`/`RECV`, two-sided, where switches replicate one MTU-bounded packet into pre-posted receiver buffers) or via $N$ separate one-sided `RDMA_WRITE` work requests over point-to-point RC/UC queue pairs (one DMA write per target consumer).

The trade-offs are real: pinned memory is permanently reserved; registration and QP management add lifecycle complexity; lossless configuration is a networking-team project, not an application flag; and the failure modes (stale memory regions, QP errors, PFC misconfiguration) are less familiar than TCP's. The rule of thumb: inside one datacenter, for a small number of communicating pairs whose state is structured and hot, RDMA is a powerful tool; for anything routable, heterogeneous, or loss-tolerant, ordinary bypass networking remains simpler and usually sufficient.

Related:

- [[68 - Kernel Bypass and CPU Isolation]]
- [[39 - LMAX Disruptor Deep Dive]]
- [[74 - Consensus and Execution Separation]]
- [[85 - Colocation and Deployment Topologies Deep Dive]]
