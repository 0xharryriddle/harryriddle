---
title: State Management and Snapshotting
tags: [state, wal, merkle, storage, rocksdb, on-chain]
---

# State Management and Snapshotting

The execution core wants one thing from state: flat RAM it can address in nanoseconds. The network wants another: a cryptographic commitment that proves the state. Durability wants a third: survive power loss. These three demands have three different shapes, and the central design move for a high-throughput engine is to *separate them into three layers* so none of them contaminates the others.

## Three layers of state

**Execution state** lives in pre-allocated memory — slab arrays, open-addressing maps, intrusive lists ([[37 - Order Book Data Structures Deep Dive]]). No tree structure, no hashing, `O(1)` pointer arithmetic. This is the only layer the matching path touches.

**Cryptographic state** is the Merkle structure (Patricia/sparse-Merkle/Jellyfish). It exists only to produce a verifiable state root. Critically, it is updated on a *background* thread from deltas the execution core emits — never inline.

**Persistent state** is disk. The rule: nothing on the matching path ever *reads* disk. Disk is written ahead of execution and read back only at boot.

## The write path: WAL, not trees

Ethereum's disk-backed Merkle Patricia Trie is the cautionary tale: every state touch propagates node updates up the tree, and write amplification compounds until the disk is the bottleneck. The alternative is **event-sourced persistence**: consensus appends each finalized block's raw bytes sequentially to a write-ahead log. Sequential appends are the one thing NVMe does brilliantly — modern PCIe 4.0/5.0 drives sustain several GB/s of sequential write while their *random* 4K write IOPS, though marketed loudly, arrive with device-side latency variance that you do not want anywhere near a block cadence. With `io_uring` (Linux's shared kernel/user submission-completion rings, which remove most syscall overhead from async I/O), the append can be issued without stalling the engine: the engine hands the block bytes to a per-block submission entry and moves on; the completion notification arrives later. Replay from WAL regenerates all state — the log is the truth, the trees are projections.

The numbers that size the design: a 100k-TPS venue producing ~200-byte transactions writes `20 MB/s` (`~72 GB/hour`, or `≈ 1.73 TB/day`) of sequential WAL (with 100ms blocks averaging ~10,000 tx ≈ 2 MB per block). For sequential NVMe *write bandwidth* (several GB/s), `20 MB/s` is trivial and fits comfortably inside a 1ms-class persistence latency per block with group commit — **but daily storage capacity, archival retention, and SSD TBW wear budgets at ~1.73 TB/day are non-trivial** and must be sized deliberately (log rotation/pruning, cold object storage, and enterprise-endurance NVMe). Recovery time is then bounded by `restore(snapshot) + replay(WAL tail)`, which is why the snapshot cadence is a *recovery-time* decision balanced against snapshot I/O and retention cost.

## The merkle path: background, batched, delayed

The background hasher consumes per-block deltas, applies them to an in-memory tree, and produces the new root — which consensus commits into a *later* block's header ([[74 - Consensus and Execution Separation]]). Aptos's Jellyfish Merkle Tree is the modern reference design here: an in-memory sparse Merkle structure over 16-ary (nibble) splits, built to generate proofs cheaply and updated batch-wise rather than per-transaction. Verkle trees (vector commitments replacing hash recursion) point at the same goal from a different direction.

## The snapshot path: periodic state dumps

Replaying from genesis is only acceptable for validators with weeks to spare. Periodic snapshots bound replay to "restore last snapshot + replay WAL tail". Two mechanisms dominate:

**`fork()` copy-on-write (the Redis BGSAVE pattern).** The process forks; the child, frozen at the fork instant, serializes RAM to disk while the parent keeps trading. Copy-on-write shares pages until the parent writes them, so extra memory grows with *write traffic during the save* (often approaching double the dataset's RSS under heavy write load). Beyond memory headroom, `fork()` carries severe latency and safety hazards for a live engine: (1) **latency tail spikes** — the `fork()` syscall stalls the parent while copying page-table entries (PTEs) across multi-GB heaps, subsequent parent writes trigger COW page-fault traps, and if Linux 2 MB Transparent Huge Pages (THP) are enabled, modifying a single cache line faults and copies an entire 2 MB page (**512×** write amplification versus a 4 KB base page); and (2) **multi-threaded `fork()` deadlock hazard** — `fork()` clones only the calling thread, leaving any mutex held by another thread permanently locked in the child, so `fork()` snapshotting requires a strictly single-threaded/isolated address space or a dedicated follower process.

**Standby replica snapshotting vs. persistent-tree shadow paging.** Two distinct designs are often conflated under "double buffering": (1) **delta-replayed standby replica** — a second in-memory state copy (in a separate thread or follower process) continuously applies committed state deltas; at epoch boundaries, pause applying new deltas to the standby (queuing them in a ring) while it serializes to disk, then catch it up. Swapping a flat RAM active-state pointer in `O(1)` at epoch `T` *without* replaying deltas would simply revert state to epoch `T−1`. (2) **Persistent-tree COW shadow paging** — store state in an immutable structural-sharing tree (e.g., COW B-tree/HAMT) where publishing a new root pointer really is `O(1)` and the prior root stays frozen for an I/O thread, trading flat-array `O(1)` addressing for tree-traversal and allocation/reclamation overhead.

## The RocksDB question

The default dump target is RocksDB, an LSM-tree store: memtable → SST files → background compaction. LSM writes are fast but *amplified* (each update rewrites at successively larger levels — commonly an order of magnitude or more in write-heavy workloads), and compaction competes for I/O, which surfaces as tail-latency stalls. For a snapshot-store workload (batch writes, no random reads on the hot path) it can be tuned to behave; for live state with random access, the frontier venues write their own storage — Monad's MonadDB is the named example — optimized for the exact access patterns of state with async I/O threaded through the execution engine. The lesson is not "RocksDB is bad" but "the DB is part of the consensus path, and its latency distribution is now a protocol concern."

Related:

- [[74 - Consensus and Execution Separation]]
- [[37 - Order Book Data Structures Deep Dive]]
- [[77 - Deterministic Replay and Test Harness]]
- [[30 - Data and Research/41 - Data Collection and Storage|41 - Data Collection and Storage]]
