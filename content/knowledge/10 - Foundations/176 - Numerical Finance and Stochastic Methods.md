---
title: 176 - Numerical Finance and Stochastic Methods
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Numerical finance: toán, sai số và kiểm chứng mô hình

## Tiên quyết và nguồn

Đọc [[107 - Probability Statistics and Evidence Foundations]], [[111 - Money Accounting and Financial Mathematics]], [[164 - Fixed Income Curves Duration and Credit]]. [S82] MIT linear algebra; [S81] Itō calculus; [S83] SDE/numerical methods; [S64][S71] BSM. Các công thức dưới là mathematical synthesis đã nêu assumptions, không lời giải cho đề. [[140 - Verified Source Register]].

## 1. Units và numerical representation

Tiền posted dùng integer/decimal với scale/rounding contract; analytic pricing thường dùng floating point kèm tolerance. Hai nhu cầu khác nhau: financial ledger không nên chấp nhận approximate equality như một pricer; pricer không nên làm tròn mỗi intermediate xuống monetary unit.

Percent, basis point, rate/year, variance/year, volatility/√year và discount factor không đổi chỗ được. Valuation date, time fraction/calendar và compounding phải nhất quán. NaN/inf không được serialize thành 0 để report “ổn”.

## 2. Linear algebra và covariance

Vector weights w, expected returns μ, covariance Σ: mean portfolio wᵀμ, variance wᵀΣw. Σ phải symmetric positive semidefinite trong covariance model; negative variance là dấu hiệu data/numerical/model inconsistency, không return may mắn.

Eigenvalues/eigenvectors/SVD giúp hiểu risk factors và conditioning. [S82] Correlation khác covariance vì scale; normalize rồi quên volatility làm risk sai. Invert matrix trực tiếp không luôn tốt; chọn stable solve/factorization, kiểm residual và sensitivity.

Near-collinearity làm regression/optimizer unstable. Ridge/shrinkage đổi estimator, không chỉ “fix numerical error”; parameter cần chọn trên validation phù hợp.

## 3. Calculus, optimization và root finding

Gradient là vector first derivatives; Hessian mô tả local curvature. Convex objective với convex feasible set có những guarantees khác nonconvex calibration; solver converged không tự global optimum.

Yield/implied vol calibration tìm root f(x)=0. Bisection cần bracket có sign change và continuity; Newton dùng derivative và initial guess, có thể diverge hoặc ra ngoài domain. Kiểm cả residual và domain, không chỉ nhỏ step size. Multiple/no root phải là explicit outcome.

Finite difference trade-off: step quá lớn tăng truncation error; quá nhỏ tăng cancellation/roundoff. So analytic derivative ở case có closed form và sweep step sizes trước dùng Greeks để hedge.

## 4. Probability processes và stochastic calculus

Brownian increments có zero mean, variance Δt và independent increments theo definition; path không differentiable như smooth price curve. Financial model dùng Brownian motion không chứng minh prices thực là Brownian.

Với dX=μdt+σdW và f sufficiently smooth, Itō formula:

df=(f_t+μf_x+0,5σ²f_xx)dt+σf_xdW.

Term second derivative xuất hiện từ quadratic variation; không bỏ như ordinary chain rule. [S81] Bản text extraction của lecture thiếu hệ số σ ở một dòng theorem nhưng phần substitution/proof và SDE examples có hệ số đó. Công thức trên dùng σ ở diffusion term; không sao chép lỗi mất ký hiệu khi extract PDF, và không kết luận đó là lỗi in của tác giả khi chưa kiểm hình trang gốc.

GBM dS=μSdt+σSdW có S_t=S_0 exp[(μ−σ²/2)t+σW_t] trong constant-parameter model. [S83] Arithmetic Brownian price model của market making khác GBM percentage-return model. Risk-neutral drift và real-world drift phục vụ câu hỏi khác nhau.

## 5. Monte Carlo

Ước lượng expectation bằng sample average của payoff simulations. IID finite-variance payoff sample có standard-error estimate s/√n; dependence/antithetic/control-variate design cần variance estimator tương ứng.

Ví dụ tự tạo s = 4, n = 10.000 independent payoffs: estimated SE 0,04. Đây là arithmetic từ giả định, không đã chạy 10.000 simulations; không dùng chữ “benchmark” cho ví dụ. Giảm SE bằng tăng n không sửa model bias hay discretization error.

Seeds và RNG algorithm/version cần ghi; cùng seed không luôn bit-identical qua hardware/libraries. Split streams cho parallel workers tránh duplicate samples. Common random numbers có thể giảm variance của paired comparison nhưng phải giữ pairing trong uncertainty calculation.

## 6. Trees, PDE và discretization

Binomial tree discretizes underlying states/time; American option cần exercise decision tại allowed nodes; European không có early exercise. Tree convergence phụ thuộc parameterization/payoff/calendar, không chỉ depth càng lớn càng đúng.

PDE pricing discretizes derivatives trên time/state grid với boundary/terminal conditions. Consistency, stability và convergence khác properties; boundary xa chưa chắc đủ nếu payoff/solution tails chưa được kiểm. [S83] Monte Carlo, tree và PDE chỉ được so khi cùng contract/model assumptions.

Discontinuous/barrier payoffs, near expiry, extreme strike, negative rates hoặc ill-conditioned covariance là cases cần riêng. Numerical precision là một axis; model/calibration/data uncertainty có thể lớn hơn rất nhiều.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp mô phỏng Euler-Maruyama quá trình OU và lọc trạng thái Kalman.*

```mermaid
flowchart LR
    SDE["Continuous SDE / PDE"] --> Disc["Discretization (dt, dx)"]
    Disc --> Sim["MC / Tree / Finite-Diff"]
    Sim --> Conv["Refinement & Error Convergence"]
    Conv --> Bound["Numerical vs Model Uncertainty"]
```

![Hình tổng hợp mô phỏng Euler-Maruyama quá trình OU và lọc trạng thái Kalman.](../assets/figures/12_sde_ou_kalman_tracking.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`sde-kalman`)](../docs/visual-lab/index.html#sim=sde-kalman)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Verification ladder

Dimensions/signs → domain/boundary cases → exact identities (parity, conservation) → analytic special cases → refinement/convergence → independent implementation → sensitivity/stress. Agreement giữa hai calculators chung formula bug là common-mode failure.

No-arbitrage tests không chứng minh executable profit; valuation residual thấp không chứng minh forecast đúng. Report method, assumptions, tolerance, seed/config và unresolved cases, không ép mọi case thành number.

L0 units/probability. L1 deterministic valuation/root contracts. L2 matrix/covariance/MC tests. L3 SDE, PDE/trees, error decomposition. L4 chọn model complexity và evidence budget gắn với monetary risk.

Keywords: “covariance positive semidefinite conditioning SVD”, “root finding bracket Newton residual”, “Ito lemma quadratic variation GBM”, “Monte Carlo standard error variance reduction”, “finite difference consistency stability convergence”, “numerical error versus model risk”.

Đề tại [[108 - Industry Coverage Matrix]], nối [[165 - Derivatives Options Greeks and Exotic Payoffs]].
