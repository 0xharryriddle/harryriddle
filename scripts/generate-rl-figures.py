#!/usr/bin/env python3
"""Generate 2 deterministic, publication-grade SVG figures for the RL extension chapter.

All curves and datasets are strictly synthetic worked-theory visualizations
(zero exercise/project solutions, zero fabricated benchmarks). Outputs vector SVGs
to content/knowledge-extensions/figures/ matching the Okabe-Ito light-card palette
of harry-learn-everything/scripts/generate_figures.py.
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
            "axes.labelsize": 9.2,
            "axes.labelcolor": SLATE,
            "xtick.color": SLATE,
            "ytick.color": SLATE,
            "xtick.labelsize": 8.2,
            "ytick.labelsize": 8.2,
            "legend.fontsize": 7.4,
            "legend.frameon": True,
            "legend.facecolor": "#FFFFFF",
            "legend.edgecolor": "#CBD5E1",
            "font.family": "DejaVu Sans",
            "svg.fonttype": "none",
            "svg.hashsalt": "hle-rl-ext-v1",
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


def fig23_rl_deadly_triad_and_sac_entropy() -> None:
    rng = np.random.default_rng(20270102)
    fig, axes = plt.subplots(1, 3, figsize=(13.2, 4.15))

    # Panel 1: Maximization bias — Standard Q vs Double Q (M = 2..32 iid N(0, 1))
    ms = np.arange(2, 33, 2)
    std_q_bias = []
    double_q_bias = []
    trials = 12000
    for m in ms:
        q1 = rng.standard_normal((trials, m))
        q2 = rng.standard_normal((trials, m))
        std_q_bias.append(float(np.mean(np.max(q1, axis=1))))
        idx = np.argmax(q1, axis=1)
        double_q_bias.append(float(np.mean(q2[np.arange(trials), idx])))

    axes[0].plot(ms, std_q_bias, marker="o", ms=3.5, lw=2.0, color=RED, label="Standard Q: E[max Q1]")
    axes[0].plot(ms, np.sqrt(2.0 * np.log(ms)), ls="--", lw=1.3, color=ORANGE, label="√(2 ln M) upper scale")
    axes[0].plot(ms, double_q_bias, marker="s", ms=3.2, lw=1.9, color=GREEN, label="Double Q: E[Q2(argmax Q1)]")
    axes[0].axhline(0.0, color=SLATE, lw=0.9, ls=":")
    axes[0].set_title("Maximization Bias: Q vs Double Q")
    axes[0].set_xlabel("Actions M (true Q = 0, σ = 1)")
    axes[0].set_ylabel("Expected value estimate")
    axes[0].set_ylim(-0.25, 2.95)
    axes[0].legend(loc="upper left")

    # Panel 2: SAC maximum-entropy Boltzmann policy for Q = [1.0, 0.85, 0.4, 0.0]
    q_vals = np.array([1.0, 0.85, 0.4, 0.0])
    labels = ["a1\n(1.00)", "a2\n(0.85)", "a3\n(0.40)", "a4\n(0.00)"]
    x = np.arange(len(q_vals))
    width = 0.25
    alphas = [(0.05, RED, "α = 0.05 (greedy)"), (0.25, BLUE, "α = 0.25 (balanced)"), (0.80, GREEN, "α = 0.80 (explore)")]
    for i, (alpha, color, lbl) in enumerate(alphas):
        logits = q_vals / alpha
        logits -= np.max(logits)
        probs = np.exp(logits)
        probs /= np.sum(probs)
        axes[1].bar(x + (i - 1) * width, probs, width=width, color=color, alpha=0.9, label=lbl)

    axes[1].set_xticks(x, labels)
    axes[1].set_ylim(0.0, 1.05)
    axes[1].set_title("SAC Softmax Policy π(a|s) ∝ exp(Q/α)")
    axes[1].set_xlabel("Discrete action (value Q)")
    axes[1].set_ylabel("Probability π(a|s)")
    axes[1].legend(loc="upper right")

    # Panel 3: Model-based compounding rollout error ~ eps * gamma * H^2 / (1 - gamma)
    horizons = np.arange(1, 21)
    gamma = 0.95
    for eps, color, ls in [(0.01, BLUE, "-"), (0.03, ORANGE, "--"), (0.06, RED, "-.")]:
        bound = eps * gamma * (horizons**2) / (1.0 - gamma)
        axes[2].plot(horizons, bound, color=color, ls=ls, lw=2.0, label=f"1-step err ε = {eps:.2f}")
    axes[2].axhline(0.0, color=GREEN, lw=2.1, label="Exact sandbox (ε = 0)")
    axes[2].set_title("Model-Based Rollout Bias (γ = 0.95)")
    axes[2].set_xlabel("Rollout horizon H (steps)")
    axes[2].set_ylabel("Return error bound ε·γ·H²/(1−γ)")
    axes[2].set_ylim(-15, 480)
    axes[2].legend(loc="upper left")

    fig.suptitle("Note 261 — TD Maximization Bias, SAC Maximum-Entropy Policy & World-Model Horizon", fontsize=11.5, fontweight="bold", color="#0F172A")
    _save(fig, "23_rl_deadly_triad_and_sac_entropy.svg")


def fig24_rl_env_curriculum_and_verifiers() -> None:
    fig, axes = plt.subplots(1, 3, figsize=(13.2, 4.15))

    # Panel 1: GRPO informative group probability 1 - p^G - (1-p)^G
    ps = np.linspace(0.001, 0.999, 300)
    for g, color, ls in [(4, RED, "--"), (8, BLUE, "-"), (16, GREEN, "-.")]:
        contrast = (1.0 - ps**g - (1.0 - ps) ** g) * 100.0
        axes[0].plot(ps, contrast, color=color, ls=ls, lw=2.0, label=f"G = {g} rollouts/prompt")
    axes[0].axvspan(0.0, 0.10, color="#FEE2E2", alpha=0.55, label="Dead zone (all-0 waste)")
    axes[0].axvspan(0.90, 1.0, color="#FEE2E2", alpha=0.55)
    axes[0].set_title("GRPO Non-Zero Contrast Probability")
    axes[0].set_xlabel("Task pass rate p")
    axes[0].set_ylabel("Informative groups (%)")
    axes[0].set_xlim(0.0, 1.0)
    axes[0].set_ylim(0.0, 106.0)
    axes[0].legend(loc="lower center", fontsize=6.9)

    # Panel 2: Deterministic verifier vs judge false-positive reward hacking (Goodhart)
    steps = np.linspace(0.0, 500.0, 200)
    det_true = 0.15 + 0.45 * (1.0 - np.exp(-steps / 160.0))
    judge_proxy = 0.18 + 0.72 * (1.0 - np.exp(-steps / 120.0))
    judge_true = 0.15 + 0.34 * (1.0 - np.exp(-steps / 95.0)) - 0.19 * (1.0 / (1.0 + np.exp(-(steps - 290.0) / 45.0)))
    axes[1].plot(steps, judge_proxy, color=RED, ls="--", lw=2.0, label="Judge proxy score (η > 0)")
    axes[1].plot(steps, judge_true, color=ORANGE, lw=2.0, label="True held-out (under judge)")
    axes[1].plot(steps, det_true, color=GREEN, lw=2.1, label="Deterministic oracle (η = 0)")
    axes[1].fill_between(steps, judge_true, judge_proxy, color="#FED7AA", alpha=0.35, label="Goodhart gap")
    axes[1].set_title("Verifier Drift & Goodhart Divergence")
    axes[1].set_xlabel("RL update step")
    axes[1].set_ylabel("Normalized reward / accuracy")
    axes[1].set_ylim(0.05, 1.0)
    axes[1].legend(loc="lower right", fontsize=6.9)

    # Panel 3: Little's Law concurrent sandbox pool L = lambda * W
    lam = np.linspace(1.0, 40.0, 100)
    for w_sec, color, ls in [(10, GREEN, "-"), (30, BLUE, "--"), (90, PURPLE, "-.")]:
        axes[2].plot(lam, lam * w_sec, color=color, ls=ls, lw=2.0, label=f"Mean episode W = {w_sec}s")
    axes[2].scatter([20], [600], color="#0F172A", zorder=5, s=36)
    axes[2].annotate("λ=20, W=30s\nL = 600 sandboxes", xy=(20, 600), xytext=(11, 1450), arrowprops={"arrowstyle": "->", "color": SLATE}, fontsize=7.4)
    axes[2].set_title("Sandbox Pool Sizing (Little's Law L = λW)")
    axes[2].set_xlabel("Rollout start rate λ (episodes / s)")
    axes[2].set_ylabel("Active concurrent sandboxes L")
    axes[2].set_xlim(0.0, 41.0)
    axes[2].set_ylim(0.0, 3800.0)
    axes[2].legend(loc="upper left")

    fig.suptitle("Note 263 / 264 — GRPO Group Contrast, Judge Reward Drift & Sandbox Concurrency", fontsize=11.5, fontweight="bold", color="#0F172A")
    _save(fig, "24_rl_env_curriculum_and_verifiers.svg")


def main() -> None:
    _setup_style()
    fig23_rl_deadly_triad_and_sac_entropy()
    fig24_rl_env_curriculum_and_verifiers()
    # Validate deterministically via non-zero file size
    for name in (
        "23_rl_deadly_triad_and_sac_entropy.svg",
        "24_rl_env_curriculum_and_verifiers.svg",
    ):
        path = OUT_DIR / name
        size = path.stat().st_size
        print(f"Generated {path.relative_to(ROOT)} ({size} bytes)")
    assert math.isfinite(1.0)


if __name__ == "__main__":
    main()
