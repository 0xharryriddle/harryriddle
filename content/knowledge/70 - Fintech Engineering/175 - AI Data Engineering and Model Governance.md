---
title: 175 - AI Data Engineering and Model Governance
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# AI/data engineering và model governance trong fintech

## Tiên quyết, cấp độ và nguồn

Đọc [[107 - Probability Statistics and Evidence Foundations]], [[117 - Lending Credit and Model Risk]], [[119 - HFT Research and Performance Evidence]]. [S77] NIST AI RMF1.0 §§5.1–5.4; [S21] nguyên tắc quản trị tín dụng BCBS. S21 không phải quy định riêng về mọi mô hình AI; data/ML workflows dưới đây là tổng hợp engineering. NIST là voluntary framework, không chứng nhận model/luật. Register [[140 - Verified Source Register]].

## 1. Use case và authority trước algorithm

Fraud triage, credit scoring, document extraction, AML case prioritization, claims assistance và research signals có cost/error/rights khác nhau. AI output là score/extracted fact/recommendation; quyền reject loan, move money hay file report phải qua authority policy riêng.

NIST GOVERN/MAP/MEASURE/MANAGE nối ownership, context, evaluation và response. [S77] Human-in-the-loop không đủ nếu reviewer không thấy evidence/uncertainty hoặc throughput làm review hình thức.

## 2. Data contract và point-in-time truth

Mỗi feature cần entity key, event time, availability time, provenance, permission, transformation/version, missing-value semantics và refresh. Event đã xảy ra không có nghĩa hệ thống biết nó tại decision time; point-in-time join phải theo availability.

Labels fraud/default/claim có delayed maturity và reversals. Random row split có thể leak cùng customer/merchant hoặc future outcome; chia theo prediction use case/time/group, giữ embargo khi overlap requires.

Data minimization/retention/access không được coi là optional vì training cần nhiều data. Bài tập synthetic, không ingest private transactions hoặc customer PII. Aggregate/de-identify không tự bảo đảm anonymity nếu linkage mạnh.

## 3. Evaluate decision chứ không chỉ model score

Imbalanced fraud: precision/recall/FPR phản ánh operating point; ROC-AUC cao có thể vẫn quá nhiều false alarms. Calibration kiểm probability estimate so observed frequency; ranking và calibration không đồng nghĩa.

Chốt label/window, sample unit, train/validation/test, baseline, confidence/uncertainty và costs trước chọn threshold. Business threshold dựa fraud loss, friction, reviewer capacity và risk appetite, không mặc định0,5.

Assess slices/time regimes và protected/affected groups trong pháp lý/context phù hợp. Group metric khác không tự chứng minh discrimination, cân bằng metric không tự chứng minh fairness; NIST nhấn fairness rộng hơn demographic balance. [S77]

## 4. Serving và feedback

Training-serving skew có thể do feature logic, time window, scale hoặc missing handling khác. Version input schema/features/model/calibration/policy; log decision provenance nhưng không full sensitive payload.

Drift covariates khác concept drift; chưa có mature labels thì performance hiện tại có uncertainty. Alert drift không tự authorize retrain/promote. Champion/challenger, shadow/canary cần safe cohort, gates và rollback authority.

Feedback loop: declined users không tạo repayment label như approved cohort; reviewed alerts có selection bias. Không đánh giá model bằng decisions của chính model rồi gọi ground truth.

## 5. LLM và financial workflows

RAG hỗ trợ retrieval/citation, không chứng minh retrieved statement đúng/current. Prompt injection trong customer docs là untrusted input; tool execution phải constrained ngoài prompt. Structured JSON hợp lệ không đồng nghĩa amount/beneficiary được authorized.

Tách extraction, validation, policy và execution. High-risk actions cần independent authoritative checks, bounded permissions và human approval khi required. Không dùng LLM tự sửa ledger discrepancy hoặc tạo audit evidence chưa tồn tại.

Eval bộ tình huống: fabricated source, obsolete law, wrong currency, missing evidence, adversarial instructions, contradictory documents và unknown outcome. Có abstain/escalate state rõ, không ép mọi câu hỏi có answer.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp rủi ro base-rate và hiệu chuẩn quyết định AI tài chính.*

```mermaid
flowchart LR
    PIT["Point-in-Time Data Store"] --> Train["No-Leakage Train / Eval"]
    Train --> Score["Model Score (No Auto-Authority)"]
    Score --> Policy["Human / Policy Gate"]
    Policy --> Mon["Drift & Feedback Bias Monitor"]
```

![Hình tổng hợp rủi ro base-rate và hiệu chuẩn quyết định AI tài chính.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Governance và checks

Model inventory: owner/purpose/version/data scope/limitations, evaluation artifacts, deployment approval, monitoring, incident/decommission. NIST MEASURE yêu cầu ghi test sets/metrics/tools và deployment-like conditions; MANAGE nối outcomes với response. [S77]

L0 phân correlation/causation/prediction/decision. L1 data schema/labels. L2 point-in-time pipeline và threshold report. L3 independent challenge, feedback bias và rollback. L4 authority, compliance, operating economics và responsibility.

Keywords: “point in time features availability time leakage”, “delayed labels selective labels reject inference”, “fraud precision recall calibration threshold costs”, “NIST AI RMF GOVERN MAP MEASURE MANAGE”, “LLM prompt injection tool authorization financial workflow”, “model inventory drift champion challenger”.

Đề tại [[108 - Industry Coverage Matrix]], liên hệ [[174 - Operational Resilience Platforms and Third Party Risk]].
