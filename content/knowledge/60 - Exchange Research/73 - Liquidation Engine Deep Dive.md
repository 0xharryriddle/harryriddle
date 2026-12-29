---
title: Liquidation Engine Deep Dive
tags: [liquidation, risk, auction, insurance-fund, on-chain]
---

# Liquidation Engine Deep Dive

Liquidation is the venue's emergency subsystem, and it has two failure directions. Too timid, and underwater positions turn into bad debt that eats the insurance fund and then the solvent users. Too aggressive — market orders dumped into a thinning book — and liquidation itself becomes the crash: forced selling moves mark, mark liquidates the next tranche, and the death spiral runs until the book is gone. The engineering goal is a liquidation path that is *decoupled from the order book's normal flow* and *bounded below by the bankruptcy price*.

## The standard escalation ladder

Modern venues converge on a sequence of increasingly drastic interventions:

1. **Partial liquidation.** Close enough of the largest losing exposure to bring the account back above maintenance margin. This preserves the user's remaining position and structure, and it is what Hyperliquid documents as the first step.
2. **Full liquidation to the book / backstop.** If margin keeps deteriorating (Hyperliquid's documented threshold logic escalates when equity falls below a fraction of maintenance margin), the whole account is taken over. On Hyperliquid the **backstop liquidity provider (HLP)** vault assumes the positions and margin at a discount to oracle, replacing the "dump into the book" step with an internalized buyer.
3. **Insurance fund.** Absorbs the shortfall when the takeover itself would realize a loss.
4. **Auto-deleveraging (ADL).** The last resort: profitable counterparty positions on the other side are force-closed against the underwater ones. Hyperliquid's first cross-margin ADL trigger (October 2025) after 2+ years of operation is a useful data point for how rarely — and how seriously — this tier fires.

## Off-book unwinding: auctions instead of order flow

The structural alternative to dumping into L3 is a **Dutch auction** over time. When the risk engine flags an account, the account is *frozen* (open orders canceled, new orders blocked, withdrawals gated) and the position is offered to liquidators at a price that decays from (near) oracle toward the bankruptcy price:

```
// Long liquidation (selling at a decaying discount)
P_auction_long(t)  = P_oracle − λ·(t − t_start)
P_exec_long        = max(P_auction_long(t_take), P_bankruptcy)

// Short liquidation (buying back at a rising premium)
P_auction_short(t) = P_oracle + λ·(t − t_start)
P_exec_short       = min(P_auction_short(t_take), P_bankruptcy)
```

The auction is **lazily evaluated** — the price is a pure function of the timestamp at take time, so it costs nothing between bids. Execution is a **direct position transfer** account-to-account: no orders touch the book, no spread is paid, no other user's queue position is disturbed. The bound at `P_bankruptcy` — the price at which the account's equity hits zero — is the **handoff boundary to the insurance fund / backstop**, not a mechanism that prevents bad debt on price gaps: if the market gaps past `P_bankruptcy` before any bidder clears the auction, no rational liquidator steps in at `P_bankruptcy` and the shortfall falls directly on the insurance fund (or ADL).

Drift's hybrid design is a live example of the auction philosophy: JIT liquidity via short Dutch auctions with the vAMM as backstop, and liquidations executed against oracle-based auction logic rather than pure book sweeps.

## Preventing bad debt end to end

The auction only works if the risk pipeline behind it is honest about projections:

- The health calculation must include **unsettled funding** ([[69 - Funding Rates Deep Dive]]) — funding-only bankruptcies are invisible to a lazy-settlement design until they are real.
- Maintenance margin must sit sufficiently **above** the zero-equity bankruptcy line — and partial liquidation must trigger above the full-takeover threshold — so liquidators have room to absorb execution cost and earn profit before reaching bankruptcy (otherwise the auction attracts no bidders).
- When the floor is reached with no bidders, **internalization** is deliberate: the insurance fund takes the position, and unwinds it on a TWAP schedule over hours or days — the fund's exit is a market-impact and optimal-execution problem ([[49 - Quant Topics for HFT Research]] maps market-impact models and Almgren–Chriss scheduling; the TWAP is its mitigation), not an emergency.

## MEV and the fairness dimension

On transparent chains, liquidations have historically been a speed race — priority gas auctions where bots watch pending transactions and front-run each other into liquidating the victim first, transferring the liquidation bonus to whoever pays the chain the most. Time-decayed Dutch auctions compress excess liquidation bonuses into competitive price discovery, **but they do not eliminate MEV or censorship risk**: they remain **highly vulnerable to sequencer/proposer censorship** (delaying rival bids to drive discounts down to `P_bankruptcy` for self-capture), and still exhibit **timing competition around the clearing instant `t*`** where the auction crosses break-even. On an app-chain that owns its ordering, the venue must back auctions with explicit ordering defenses — deterministic ordering rules, commit-reveal/sealed-bid or encrypted mempool designs where warranted, and auditable auction execution inside the block rather than at its edges ([[74 - Consensus and Execution Separation]]). The design question to keep asking: *who captures the liquidation spread* — external liquidators, an internalized backstop vault (and then, whose yield is that?), the block producer, or the user — and is that capture consistent with the venue's stated fairness model?

Related:

- [[20 - Deep Dives/34 - Risk Engine Deep Dive|34 - Risk Engine Deep Dive]]
- [[70 - Cross Margin and Shadow Risk Engine]]
- [[72 - Mark Price Oracle Deep Dive]]
- [[71 - Portfolio Margin SPAN and VaR]]
