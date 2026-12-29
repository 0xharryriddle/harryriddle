---
title: 174 - Operational Resilience Platforms and Third Party Risk
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Operational resilience: giữ nghiệp vụ qua gián đoạn

## Tiên quyết và evidence

Đọc [[114 - Reliable Financial APIs and Events]], [[115 - Reconciliation Settlement and Treasury]], [[116 - Security Fraud and Financial Data]]. [S58] BCBS2021 operational resilience; [S102] BCBS2025 third-party risk. Đây là banking guidance và synthesis cho engineering, không automatic legal obligation của mọi fintech. Nguồn [[140 - Verified Source Register]].

## 1. Critical operation khác server uptime

BCBS định nghĩa resilience qua khả năng deliver critical operations trong disruption. [S58] Login hoạt động nhưng payments bị kẹt hoặc balances sai là business failure dù HTTP availability cao.

Map operation→people/process/information/technology/facilities→third/nth parties. Hai cloud regions cùng identity provider, key service, DNS hoặc settlement partner không độc lập như sơ đồ hai boxes.

Tolerance for disruption là business boundary; RTO mục tiêu recovery time, RPO mục tiêu acceptable data-loss interval theo defined data/service scope. Backup age không tự RPO thực; restore duration không toàn recovery nếu chưa reconcile unknown external effects.

## 2. Recovery state machine

Detect → contain/fence → assess authoritative state → restore/replay → reconcile external outcomes → validate → controlled resume. Đây là design synthesis; business-specific ordering có thể khác nhưng không bỏ unknown-outcome reconciliation.

Failover chỉ đổi server không giải split brain. Fencing token/epoch phải được effect consumer kiểm; old writer còn credential có thể tiếp tục gửi effects. Durable acceptance boundary, outbox và dedup phải tồn tại ở đúng layer.

Backups cần restore tests, access controls, integrity và offline/immutable protection theo threat model. Recovery key unavailable hoặc backup chứa corrupted state làm “có backup” vô nghĩa.

## 3. Change, migration và operations

Schema migration phải có forward/backward compatibility, data invariants, rollout gates và rollback boundary. Rollback binary không đảo external payment; rollback phải bảo toàn ledger/effect identity, không xóa event để “reset”.

Feature/config release pin version, approvals, rollout cohort và stop conditions. Risk limits là coherent snapshot; independently update nhiều atomics có thể tạo combination chưa approved.

Observability dùng business lag, unknown effects, reconciliation breaks, queue age và loss/error rates; logs không lưu PII/secret nguyên văn. Alert cần owner và action, không chỉ threshold màu đỏ.

## 4. Third-party lifecycle

BCBS2025 yêu cầu up-to-date registers và key nth parties; lifecycle gồm due diligence, contract, monitoring, changes và termination. [S102] SLA credit không bù customer loss hoặc licensing breach.

Inventory service/data locations, criticality, concentration, subcontractors, audit/access rights, incident communication, portability và exit. Shared-responsibility model phải assign controls từng layer; không nói “cloud lo security”.

Exit plan cần chứng minh export usable, schema/key portability, deletion/retention obligations và alternative-provider capacity. Một backup CSV không là executable exit plan cho financial workflow.

## 5. Severe-but-plausible drills

BCBS nêu scenario testing phù hợp disruption tolerance. [S58] Test cả region loss, vendor outage, ransomware/corruption, bad config và unavailable operator. Synthetic game day ghi scenario, assumptions, events, observed durations/loss and reconciliation, failed controls và owners.

Không tự bịa recovery measurement. Tabletop chứng minh reasoning/procedure, simulation chứng minh model behavior, exercised restore chứng minh đường restore đã chạy; ba loại evidence không hoán đổi.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp khuếch đại lỗi đuôi qua các dịch vụ phụ thuộc.*

```mermaid
flowchart LR
    Svc["Critical Financial Service"] --> RTO["RTO / RPO Targets"]
    RTO --> Fail["Failover & Fencing Token"]
    Fail --> Rec["Post-Outage Reconciliation"]
    Rec --> Exit["Nth-Party Concentration & Exit"]
```

![Hình tổng hợp khuếch đại lỗi đuôi qua các dịch vụ phụ thuộc.](../assets/figures/16_lsm_bloom_and_tail_fanout.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`tail-hedging`)](../docs/visual-lab/index.html#sim=tail-hedging)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Platform economics và learner checks

L0 nhận biết critical service. L1 xác định durable boundary. L2 run offline replay/recovery scenario. L3 thiết kế fencing/migration/corruption drills. L4 chọn tolerated disruption, supplier concentration và funding of controls.

Resilience budget cân engineering cost với severity/exposure; đừng chỉ optimize cloud bill bỏ regulatory/customer obligations. Rủi ro thấp tần suất nhưng large impact không được bỏ vì recent incident count bằng zero.

Keywords: “operational resilience critical operations tolerance disruption”, “RTO RPO restore reconciliation fencing split brain”, “third party nth party concentration exit plan”, “expand contract schema migration outbox”, “severe plausible scenario business continuity”.

Đề tại [[108 - Industry Coverage Matrix]]; liên hệ [[124 - Product Discovery and Build Buy Decisions]].
