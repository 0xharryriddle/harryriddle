---
title: TigerBeetle Integration Component Plan
tags: [tigerbeetle, ledger, settlement, accounting, interview]
---

# TigerBeetle Integration Component Plan

This note explains how to integrate TigerBeetle as the accounting source of truth in an HFT stack.

## Integration Goal

Use TigerBeetle to guarantee financial correctness through double-entry transfers while keeping matching and execution latency-critical paths independent.

Hot path principle:

- matching and risk decide quickly
- ledgering is asynchronous but strongly consistent at posting boundary

## Account Model

TigerBeetle enforces `accounts_must_have_the_same_ledger` on every transfer, so partition the chart of accounts by TigerBeetle `ledger` (quote-currency cash ledger vs per-instrument asset ledger — never transfer directly across different ledgers/units):

- **Quote-currency cash ledger** (e.g., USD/USDT minor units):
  - `cash_available`
  - `cash_reserved_for_orders` (for the manual reserve-account pattern; alternatively, TigerBeetle native two-phase transfers track reservations directly in `debits_pending` on `cash_available`)
  - `fees_accrued` (and venue fee-revenue account)
  - `realized_pnl` / quote-currency clearing accounts
- **Per-instrument asset ledger** (one distinct `ledger` per base instrument):
  - `position_inventory` (plus reserve/pending holds for sell-side inventory)
  - venue/counterparty clearing account on the same instrument ledger
- `unrealized_pnl` (optional, often computed from mark-to-market rather than posted)

Define platform/venue clearing accounts on **each** ledger so every transfer balances within its own `ledger`.

## Event To Ledger Mapping

Map `ExecutionEvent` to atomic `LedgerInstruction` batches (linking multi-leg/cross-ledger transfers with `flags.linked` so all legs commit or abort together):

- **Order accepted with reservation:**
  - *Manual reserve account pattern:* transfer reserved quote cash from `cash_available` to `cash_reserved_for_orders` (or reserve base inventory on the instrument ledger for sells).
  - *TigerBeetle native two-phase alternative:* post a `flags.pending` transfer on `cash_available` (or inventory) and later settle/cancel via `post_pending_transfer` (supports partial post) or `void_pending_transfer`, avoiding a separate reserved account.
- **Partial/full fill:** submit a `flags.linked` transfer chain combining:
  1. *Cash leg (quote-currency ledger):* move executed notional from reserved cash (`cash_reserved_for_orders` or `post_pending_transfer`) to counterparty/clearing cash.
  2. *Excess-reserve release (quote-currency ledger):* on price improvement (fill price better than reserved limit price), release the unused reserve delta back to `cash_available` (or void residual pending hold on order completion).
  3. *Instrument leg (per-instrument ledger):* transfer filled asset quantity between counterparty/clearing inventory and trader `position_inventory`.
  4. *Fee leg (fee-currency ledger):* transfer trading fee to the fee account.
- **Cancellation / Expiration:** release remaining reserved cash/inventory back to available (or call `void_pending_transfer` for native two-phase holds).

Each instruction includes:

- deterministic `u128` `transfer.id` (derived stably from `ledger_event_id` + leg index)
- causality links (`order_id`, `fill_id`, `exec_seq`)
- replay metadata (`source_partition`, `source_offset`)

## Idempotency and Replay Safety

Rules:

- **Authoritative atomic boundary:** deterministic `u128` `transfer.id` inside TigerBeetle is the authoritative atomic idempotency boundary — an identical retry returns `exists` (safe idempotent replay), whereas reusing the same `transfer.id` with altered fields returns `exists_with_different_*` (flagging payload drift or ID collision).
- **External dedupe table is non-authoritative:** any external dedupe table keyed by event id is strictly a non-authoritative cache/optimization to cut redundant RPCs, never the primary crash-safety guarantee.
- retries must be safe and non-amplifying
- reconciliation job replays missing events only

## Consistency Boundaries

What is immediate:

- risk and order-state updates in trading engine memory

What is eventual:

- persisted accounting truth in TigerBeetle

Interview framing:

- "trading loop state is operational truth; TigerBeetle is financial truth"
- "reconciliation continuously closes the gap"

## Failure Handling

Failure cases:

- TigerBeetle temporarily unavailable
- timeout after unknown commit status
- duplicate delivery from message bus

Handling:

- park unposted events in durable queue
- query/dedupe before retrying unknown outcomes
- alert when posting lag breaches threshold
- block withdrawals/transfers if reconciliation gap exceeds risk policy

## Testing Plan

Integration tests:

- fill -> ledger postings balance exactly
- duplicate ledger event does not create duplicate transfer
- recovery after ledger outage results in exact-once financial outcome

Audit tests:

- sum of all debits equals sum of all credits per ledger/currency (each TigerBeetle `ledger` balances independently in its own unit)
- account constraints never violated after replay

## Interview Questions To Drill

- "Why TigerBeetle instead of a general SQL database?"
- "How do you guarantee no double-posting under retries?"
- "What happens when execution succeeded but ledger posting is delayed?"

Related:

- [[20 - Deep Dives/33 - Execution Management Deep Dive|33 - Execution Management Deep Dive]]
- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[50 - Interview Prep/59 - Distributed Topology and Reliability Component Plan|59 - Distributed Topology and Reliability Component Plan]]
