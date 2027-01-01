#!/usr/bin/env python3
"""Generate 2 deterministic, publication-grade SVG figures for the Quant extension chapter.

All curves and datasets are strictly synthetic worked-theory visualizations
(zero fabricated live benchmarks, zero exercise solutions). Outputs vector SVGs
to content/knowledge-extensions/figures/ matching the Okabe-Ito light-card palette
of scripts/generate-rl-figures.py.
"""
from __future__ import annotations

import math
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "content" / "knowledge-extensions" / "figures"

# Colorblind-safe Okabe-Ito inspired palette matching upstream vault figures
BLUE = "#0072B2"
ORANGE = "#E69F00"
GREEN = "#009E73"
RED = "#D55E00"
PURPLE = "#CC79A7"
SLATE = "#334155"
MUTED = "#64748B"
GRID = "#CBD5E1"
BG = "#F8FAFC"


def _setup_style() -> None:
    plt.rcParams.update(
        {
            "figure.facecolor": BG,
            "axes.facecolor": "#FFFFFF",
            "axes.edgecolor": "#94A3B8",
            "axes.linewidth": 0.9,
            "axes.grid": True,
            "grid.color": GRID,
            "grid.linestyle": "--",
            "grid.linewidth": 0.6,
            "grid.alpha": 0.75,
            "axes.titlesize": 10.5,
            "axes.titleweight": "bold",
            "axes.titlecolor": "#0F172A",
            "axes.labelsize": 9.1,
            "axes.labelcolor": SLATE,
            "xtick.color": SLATE,
            "ytick.color": SLATE,
            "xtick.labelsize": 8.2,
            "ytick.labelsize": 8.2,
            "legend.fontsize": 7.3,
            "legend.frameon": True,
            "legend.facecolor": "#FFFFFF",
            "legend.edgecolor": "#CBD5E1",
            "font.family": "DejaVu Sans",
            "svg.fonttype": "none",
            "svg.hashsalt": "hle-quant-ext-v1",
        }
    )


def _save(
    fig: plt.Figure,
    filename: str,
    subtitle: str = "Synthetic worked-theory illustration (offline, non-benchmark)",
) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    fig.text(
        0.5,
        0.014,
        subtitle,
        ha="center",
        va="bottom",
        fontsize=7.8,
        color=MUTED,
        style="italic",
    )
    fig.tight_layout(rect=(0.0, 0.04, 1.0, 0.96))
    out_path = OUT_DIR / filename
    fig.savefig(out_path, format="svg", metadata={"Date": None})
    plt.close(fig)


def _norm_cdf(x: np.ndarray | float) -> np.ndarray | float:
    return 0.5 * (1.0 + np.vectorize(math.erf)(np.asarray(x, dtype=float) / math.sqrt(2.0)))


def _bsm_call(S: float, K: np.ndarray | float, T: float, r: float, sigma: np.ndarray | float) -> np.ndarray:
    K_arr = np.asarray(K, dtype=float)
    sig_arr = np.asarray(sigma, dtype=float)
    sqrt_t = math.sqrt(T)
    d1 = (np.log(S / K_arr) + (r + 0.5 * sig_arr**2) * T) / (sig_arr * sqrt_t)
    d2 = d1 - sig_arr * sqrt_t
    return S * _norm_cdf(d1) - K_arr * math.exp(-r * T) * _norm_cdf(d2)


def _bsm_delta_gamma(S: np.ndarray | float, K: float, T: float, r: float, sigma: float) -> tuple[np.ndarray, np.ndarray]:
    S_arr = np.asarray(S, dtype=float)
    sqrt_t = math.sqrt(T)
    d1 = (np.log(S_arr / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt_t)
    pdf = np.exp(-0.5 * d1**2) / math.sqrt(2.0 * math.pi)
    delta = _norm_cdf(d1)
    gamma = pdf / (S_arr * sigma * sqrt_t)
    return np.asarray(delta, dtype=float), np.asarray(gamma, dtype=float)


def _raw_svi_total_var(k: np.ndarray, a: float, b: float, rho: float, m: float, sig: float) -> np.ndarray:
    return a + b * (rho * (k - m) + np.sqrt((k - m) ** 2 + sig**2))


def fig25_quant_vol_surface_and_gamma_pnl() -> None:
    rng = np.random.default_rng(20270103)
    fig, axes = plt.subplots(1, 3, figsize=(13.6, 4.3))

    # Panel 1: Raw SVI Implied Volatility Smile & Skew across 3 maturities
    k = np.linspace(-0.35, 0.25, 241)
    # Equity-style negative skew rho = -0.70, parameters chosen so total variance w(k) > 0
    # and butterfly density q(K) > 0 across the plotted domain.
    tenors = [
        (1.0 / 12.0, "1m (T = 0.083y)", RED, 0.0016, 0.0155, -0.70, 0.02, 0.14),
        (0.25, "3m (T = 0.25y)", BLUE, 0.0056, 0.0245, -0.70, 0.03, 0.18),
        (1.0, "12m (T = 1.00y)", GREEN, 0.0290, 0.0450, -0.70, 0.04, 0.25),
    ]
    svi_3m_params = tenors[1][3:]
    for T, label, color, a, b, rho, m, sig in tenors:
        w = _raw_svi_total_var(k, a, b, rho, m, sig)
        iv = np.sqrt(w / T) * 100.0
        axes[0].plot(k, iv, lw=2.0, color=color, label=label)

    # Check exact ATM (k=0) implied vols for printed verification
    w_atm_3m = float(_raw_svi_total_var(np.array([0.0]), *svi_3m_params)[0])
    iv_atm_3m = math.sqrt(w_atm_3m / 0.25)
    axes[0].axhline(iv_atm_3m * 100.0, ls="--", lw=1.2, color=SLATE, alpha=0.8, label=f"Flat BSM ({iv_atm_3m*100:.1f}%)")
    axes[0].annotate(
        "Steeper short-dated\nput skew (ρ = −0.70)",
        xy=(-0.22, float(np.sqrt(_raw_svi_total_var(np.array([-0.22]), *tenors[0][3:]) / tenors[0][0])[0] * 100.0)),
        xytext=(-0.09, 30.8),
        fontsize=7.1,
        color=RED,
        arrowprops={"arrowstyle": "->", "color": RED, "lw": 0.9},
    )
    axes[0].set_title("SVI Implied Vol Smile & Term Skew")
    axes[0].set_xlabel("Log-moneyness k = ln(K / F)")
    axes[0].set_ylabel("Implied volatility (%)")
    axes[0].set_ylim(14.0, 41.0)
    axes[0].legend(loc="upper right")

    # Panel 2: Breeden-Litzenberger Risk-Neutral Density q(K) for T = 0.25y
    S0 = 100.0
    r = 0.03
    T_mid = 0.25
    F = S0 * math.exp(r * T_mid)
    dK = 0.25
    K_grid = np.linspace(62.0, 138.0, 305)
    k_plus = np.log((K_grid + dK) / F)
    k_mid = np.log(K_grid / F)
    k_minus = np.log((K_grid - dK) / F)

    iv_plus = np.sqrt(_raw_svi_total_var(k_plus, *svi_3m_params) / T_mid)
    iv_mid = np.sqrt(_raw_svi_total_var(k_mid, *svi_3m_params) / T_mid)
    iv_minus = np.sqrt(_raw_svi_total_var(k_minus, *svi_3m_params) / T_mid)

    C_plus = _bsm_call(S0, K_grid + dK, T_mid, r, iv_plus)
    C_mid = _bsm_call(S0, K_grid, T_mid, r, iv_mid)
    C_minus = _bsm_call(S0, K_grid - dK, T_mid, r, iv_minus)
    q_svi = math.exp(r * T_mid) * (C_plus - 2.0 * C_mid + C_minus) / (dK**2)

    # Flat BSM density at ATM vol
    C_b_p = _bsm_call(S0, K_grid + dK, T_mid, r, iv_atm_3m)
    C_b_m = _bsm_call(S0, K_grid, T_mid, r, iv_atm_3m)
    C_b_n = _bsm_call(S0, K_grid - dK, T_mid, r, iv_atm_3m)
    q_bsm = math.exp(r * T_mid) * (C_b_p - 2.0 * C_b_m + C_b_n) / (dK**2)

    assert float(np.min(q_svi)) > 0.0, f"Butterfly arbitrage detected: min q(K) = {np.min(q_svi)}"
    integral_svi = float(np.trapezoid(q_svi, K_grid))
    tail_svi = float(np.trapezoid(q_svi[K_grid <= 85.0], K_grid[K_grid <= 85.0]))
    tail_bsm = float(np.trapezoid(q_bsm[K_grid <= 85.0], K_grid[K_grid <= 85.0]))

    axes[1].plot(K_grid, q_svi, lw=2.0, color=BLUE, label=f"SVI q(K) (min={np.min(q_svi):.5f} > 0)")
    axes[1].plot(K_grid, q_bsm, lw=1.7, ls="--", color=ORANGE, label=f"Flat BSM ({iv_atm_3m*100:.1f}%)")
    mask_tail = K_grid <= 85.0
    axes[1].fill_between(
        K_grid[mask_tail],
        q_bsm[mask_tail],
        q_svi[mask_tail],
        where=(q_svi[mask_tail] >= q_bsm[mask_tail]),
        color=RED,
        alpha=0.20,
        label=f"Left tail K≤85 ({tail_svi*100:.1f}% vs {tail_bsm*100:.1f}%)",
    )
    axes[1].set_title("Breeden–Litzenberger Density (3m)")
    axes[1].set_xlabel("Terminal strike K ($)")
    axes[1].set_ylabel("Risk-neutral density q(K)")
    axes[1].set_xlim(62, 138)
    axes[1].set_ylim(0.0, float(max(np.max(q_svi), np.max(q_bsm)) * 1.24))
    axes[1].legend(loc="upper right", fontsize=6.9)

    # Panel 3: Delta-Hedged Long-Gamma PnL vs Realized Vol (ATM 3m Call, sigma_imp = 22%)
    sig_imp = 0.22
    K_atm = 100.0
    T_h = 0.25
    r_h = 0.0
    c0 = float(_bsm_call(S0, K_atm, T_h, r_h, sig_imp))
    _, g0_arr = _bsm_delta_gamma(S0, K_atm, T_h, r_h, sig_imp)
    g0 = float(g0_arr)

    sig_real_grid = np.linspace(0.10, 0.42, 17)
    # Theoretical continuous carry (fixed-S0 approximation)
    pnl_theory = 0.5 * g0 * (S0**2) * (sig_real_grid**2 - sig_imp**2) * T_h

    def mc_hedged_pnl(n_steps: int, n_paths: int = 2500) -> tuple[np.ndarray, np.ndarray]:
        dt = T_h / n_steps
        means = np.zeros_like(sig_real_grid)
        stds = np.zeros_like(sig_real_grid)
        z_all = rng.standard_normal((n_paths, n_steps))
        for i, sr in enumerate(sig_real_grid):
            S = np.full(n_paths, S0)
            delta, _ = _bsm_delta_gamma(S, K_atm, T_h, r_h, sig_imp)
            cash = np.full(n_paths, -c0) + delta * S
            for step in range(n_steps):
                S_next = S * np.exp(-0.5 * sr**2 * dt + sr * math.sqrt(dt) * z_all[:, step])
                tau = T_h - (step + 1) * dt
                if tau > 1e-9:
                    d_next, _ = _bsm_delta_gamma(S_next, K_atm, tau, r_h, sig_imp)
                else:
                    d_next = np.zeros(n_paths)
                # Rebalance short-stock hedge from -delta to -d_next (r_h=0)
                cash += (d_next - delta) * S_next
                S = S_next
                delta = d_next
            payoff = np.maximum(S - K_atm, 0.0)
            pnl = payoff - delta * S + cash
            means[i] = float(np.mean(pnl))
            stds[i] = float(np.std(pnl, ddof=1))
        return means, stds

    mean_daily, std_daily = mc_hedged_pnl(63)
    mean_weekly, std_weekly = mc_hedged_pnl(13)

    axes[2].fill_between(
        sig_real_grid * 100.0,
        mean_weekly - std_weekly,
        mean_weekly + std_weekly,
        color=ORANGE,
        alpha=0.18,
        label="Weekly hedge ±1σ (N=13)",
    )
    axes[2].fill_between(
        sig_real_grid * 100.0,
        mean_daily - std_daily,
        mean_daily + std_daily,
        color=BLUE,
        alpha=0.22,
        label="Daily hedge ±1σ (N=63)",
    )
    axes[2].plot(sig_real_grid * 100.0, mean_daily, lw=2.0, color=BLUE, label="Daily hedge mean PnL")
    axes[2].plot(sig_real_grid * 100.0, pnl_theory, lw=1.4, ls="--", color=GREEN, label="½ΓS²(σ_r²−σ_i²)T")
    axes[2].axhline(0.0, color=SLATE, lw=0.9, ls=":")
    axes[2].axvline(sig_imp * 100.0, color=RED, lw=1.1, ls=":")
    axes[2].annotate(
        "Breakeven\nσ_real = 22%",
        xy=(22.0, 0.0),
        xytext=(24.5, -2.1),
        fontsize=7.0,
        color=RED,
        arrowprops={"arrowstyle": "->", "color": RED, "lw": 0.85},
    )
    axes[2].set_title("Delta-Hedged Long Call PnL (3m ATM)")
    axes[2].set_xlabel("Realized volatility σ_real (%)")
    axes[2].set_ylabel("Terminal hedged PnL ($)")
    axes[2].legend(loc="upper left", fontsize=6.9)

    _save(
        fig,
        "25_quant_vol_surface_and_gamma_pnl.svg",
        "Synthetic worked-theory: raw SVI surface (ρ=−0.70), Breeden–Litzenberger density (no butterfly arb), and 2,500-path hedged call MC",
    )

    print("=== FIG 25 VERIFIED STATS ===")
    print(f"3m SVI ATM IV (k=0): {iv_atm_3m*100:.2f}% | w(0)={w_atm_3m:.5f}")
    print(f"3m SVI q(K) min={np.min(q_svi):.6f}, trapz integral={integral_svi:.4f}, P(K<=85)={tail_svi*100:.2f}% vs BSM {tail_bsm*100:.2f}%")
    print(f"3m ATM call (sig_imp=22%, r=0): C0={c0:.4f}, Gamma0={g0:.5f}")
    idx_28 = int(np.argmin(np.abs(sig_real_grid - 0.28)))
    idx_22 = int(np.argmin(np.abs(sig_real_grid - 0.22)))
    idx_14 = int(np.argmin(np.abs(sig_real_grid - 0.14)))
    print(f"  sig_real=14%: theory={pnl_theory[idx_14]:.3f}, daily={mean_daily[idx_14]:.3f}±{std_daily[idx_14]:.3f}, weekly={mean_weekly[idx_14]:.3f}±{std_weekly[idx_14]:.3f}")
    print(f"  sig_real=22%: theory={pnl_theory[idx_22]:.3f}, daily={mean_daily[idx_22]:.3f}±{std_daily[idx_22]:.3f}, weekly={mean_weekly[idx_22]:.3f}±{std_weekly[idx_22]:.3f}")
    print(f"  sig_real=28%: theory={pnl_theory[idx_28]:.3f}, daily={mean_daily[idx_28]:.3f}±{std_daily[idx_28]:.3f}, weekly={mean_weekly[idx_28]:.3f}±{std_weekly[idx_28]:.3f}")


def _inv_norm_cdf(p: float) -> float:
    # Acklam rational approximation (accurate to ~1.15e-9)
    a = [-3.969683028665376e01, 2.209460984245205e02, -2.759285104469687e02, 1.383577518672690e02, -3.066479806614716e01, 2.506628277459239e00]
    b = [-5.447609879822406e01, 1.615858368580409e02, -1.556989798598866e02, 6.680131188771972e01, -1.328068155288572e01]
    c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e00, -2.549732539343734e00, 4.374664141464968e00, 2.938163982698783e00]
    d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e00, 3.754408661907416e00]
    pl, ph = 0.02425, 1.0 - 0.02425
    if p < pl:
        q = math.sqrt(-2.0 * math.log(p))
        return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1.0)
    if p <= ph:
        q = p - 0.5
        r = q * q
        return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1.0)
    q = math.sqrt(-2.0 * math.log(1.0 - p))
    return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1.0)


def _dsr(sr_ann: float, n_trials: float, t_obs: int = 1260, g3: float = -0.3, g4: float = 4.5, sr_trial_std_ann: float = 0.5) -> tuple[float, float]:
    """Bailey & López de Prado (2014) Deflated Sharpe Ratio on daily non-annualized units."""
    scale = math.sqrt(252.0)
    sr_d = sr_ann / scale
    sig_d = sr_trial_std_ann / scale
    euler = 0.5772156649015329
    if n_trials <= 1.0:
        sr0_d = 0.0
    else:
        sr0_d = sig_d * ((1.0 - euler) * _inv_norm_cdf(1.0 - 1.0 / n_trials) + euler * _inv_norm_cdf(1.0 - 1.0 / (n_trials * math.e)))
    denom = math.sqrt(max(1e-12, 1.0 - g3 * sr_d + ((g4 - 1.0) / 4.0) * sr_d * sr_d))
    z = (sr_d - sr0_d) * math.sqrt(t_obs - 1.0) / denom
    return float(_norm_cdf(z)), sr0_d * scale


def fig26_quant_factor_ir_and_dsr_pbo() -> None:
    fig, axes = plt.subplots(1, 3, figsize=(13.6, 4.3))

    # Panel 1: Grinold-Kahn Fundamental Law IR = TC * IC * sqrt(BR)
    br = np.linspace(10.0, 500.0, 200)
    regimes = [
        (0.06, 1.00, BLUE, "Unconstrained (IC=0.06, TC=1.00)"),
        (0.05, 0.65, GREEN, "Institutional (IC=0.05, TC=0.65)"),
        (0.02, 0.65, RED, "Noisy signal (IC=0.02, TC=0.65)"),
    ]
    for ic, tc, color, label in regimes:
        axes[0].plot(br, tc * ic * np.sqrt(br), lw=2.0, color=color, label=label)
    axes[0].axhline(1.0, ls="--", lw=1.2, color=SLATE, alpha=0.8, label="IR = 1.0 benchmark")
    axes[0].set_title("Fundamental Law: IR = TC · IC · √BR")
    axes[0].set_xlabel("Effective breadth BR (independent bets/yr)")
    axes[0].set_ylabel("Expected Information Ratio (IR)")
    axes[0].set_ylim(0.0, 1.55)
    axes[0].legend(loc="upper left", fontsize=6.9)

    # Panel 2: Deflated Sharpe Ratio (DSR) vs Number of Trials N (5y daily, T=1260)
    n_grid = np.logspace(0, 3, 180)
    for sr_ann, color, label in [
        (2.0, BLUE, "Observed SR = 2.0"),
        (1.5, ORANGE, "Observed SR = 1.5"),
        (1.0, RED, "Observed SR = 1.0"),
    ]:
        vals = [_dsr(sr_ann, float(n), t_obs=1260, g3=-0.3, g4=4.5, sr_trial_std_ann=0.5)[0] for n in n_grid]
        axes[1].plot(n_grid, vals, lw=2.0, color=color, label=label)
    axes[1].set_xscale("log")
    axes[1].axhline(0.95, ls="--", lw=1.2, color=GREEN, label="95% significance gate")
    axes[1].set_title("DSR Decay Across Multiple Trials (T = 1,260d)")
    axes[1].set_xlabel("Independent strategy trials tested N (log)")
    axes[1].set_ylabel("Deflated Sharpe Ratio (DSR)")
    axes[1].set_ylim(-0.02, 1.05)
    axes[1].legend(loc="lower left", fontsize=6.9)

    # Panel 3: Geometric Growth & Kelly Volatility Drag
    mu = 0.12
    sigma = 0.20
    f_star = mu / (sigma**2)
    mult = np.linspace(0.0, 2.4, 200)
    f = mult * f_star
    g = f * mu - 0.5 * (f**2) * (sigma**2)
    g_opt = 0.5 * (mu**2) / (sigma**2)
    axes[2].plot(mult, g * 100.0, lw=2.1, color=BLUE, label="g(f) = fμ − ½f²σ²")
    axes[2].plot(mult, f * mu * 100.0, lw=1.2, ls=":", color=MUTED, label="Linear drift fμ (no drag)")
    axes[2].axhline(0.0, color=SLATE, lw=0.9, ls="-")
    axes[2].scatter([0.5, 1.0, 2.0], [0.75 * g_opt * 100.0, g_opt * 100.0, 0.0], color=[GREEN, ORANGE, RED], s=42, zorder=5)
    axes[2].annotate("Half-Kelly\n75% g*, 25% var", xy=(0.5, 0.75 * g_opt * 100.0), xytext=(0.03, 19.8), fontsize=6.8, color=GREEN, arrowprops={"arrowstyle": "->", "color": GREEN, "lw": 0.85})
    axes[2].annotate("Full Kelly\nf* = 3.0×", xy=(1.0, g_opt * 100.0), xytext=(0.95, 22.8), fontsize=6.9, color=ORANGE, ha="center")
    axes[2].annotate("2f* (g = 0)", xy=(2.0, 0.0), xytext=(1.78, -8.5), fontsize=6.9, color=RED, arrowprops={"arrowstyle": "->", "color": RED, "lw": 0.85})
    axes[2].set_title("Kelly Growth vs Leverage Drag (μ=12%, σ=20%)")
    axes[2].set_xlabel("Kelly multiple f / f*")
    axes[2].set_ylabel("Geometric growth rate (% / yr)")
    axes[2].set_ylim(-14.0, 27.0)
    axes[2].legend(loc="lower left", fontsize=6.9)

    _save(
        fig,
        "26_quant_factor_ir_and_dsr_pbo.svg",
        "Synthetic worked-theory: Grinold–Kahn IR, Bailey–López de Prado DSR (T=1,260d, γ₃=−0.3, γ₄=4.5, σ_SR=0.5), and continuous Kelly growth",
    )

    print("=== FIG 26 VERIFIED STATS ===")
    for ic, tc, _, label in regimes:
        print(f"  {label}: BR=100 -> IR={tc*ic*10:.3f}, BR=400 -> IR={tc*ic*20:.3f}")
    for sr_ann in (1.0, 1.5, 2.0):
        out = []
        for n in (1, 10, 40, 100, 500):
            dsr_v, sr0 = _dsr(sr_ann, float(n))
            out.append(f"N={n}: DSR={dsr_v:.3f} (SR0={sr0:.2f})")
        print(f"  SR={sr_ann:.1f}: " + " | ".join(out))
    print(f"  Kelly (mu=12%, sig=20%): f*={f_star:.2f}, g*={g_opt*100:.2f}%, Half-Kelly g={0.75*g_opt*100:.2f}% (25% var)")


def main() -> None:
    _setup_style()
    fig25_quant_vol_surface_and_gamma_pnl()
    fig26_quant_factor_ir_and_dsr_pbo()
    print(f"Saved SVGs to {OUT_DIR}")


if __name__ == "__main__":
    main()
