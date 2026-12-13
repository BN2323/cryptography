"""Draw the report graphs from ../results/experiments.json."""

import json

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

from experiments import CUTOFFS, NOISE_STEPS, RESULTS, SAMPLE_SIZES, TRIAL_EVE_RATES

INK, MUTED, GRID = "#191919", "#666666", "#e6e6e6"
COLORS = ["#257de0", "#f47230", "#00b894", "#6a4ce2"]
MARKERS = ["o", "s", "^", "D"]

plt.rcParams.update({
    "font.family": ["Segoe UI", "DejaVu Sans"], "font.size": 11, "text.color": INK,
    "axes.labelcolor": MUTED, "axes.edgecolor": GRID, "axes.grid": True, "axes.axisbelow": True,
    "axes.spines.top": False, "axes.spines.right": False, "grid.color": GRID,
    "xtick.color": MUTED, "ytick.color": MUTED, "legend.frameon": False,
})


def save(figure, name):
    path = RESULTS.parent / name
    figure.savefig(path, dpi=200, facecolor="white")
    print("Saved", path)


def plot_error_rate(results):
    figure, axis = plt.subplots(figsize=(8, 5), layout="constrained")
    for index, noise_rate in enumerate(NOISE_STEPS):
        points = [p for p in results["error_rate"] if p["noise_rate"] == noise_rate]
        eve = [100 * p["eve_rate"] for p in points]
        axis.plot(eve, [100 * p["expected"] for p in points], color=COLORS[index], linewidth=2,
                  label=f"Expected, {noise_rate:.0%} noise")
        axis.plot(eve, [100 * p["measured"] for p in points], MARKERS[index], color=COLORS[index],
                  markersize=8, markeredgecolor="white", label=f"Measured in Qiskit, {noise_rate:.0%} noise")
    axis.axhline(11, color=MUTED, linewidth=1.2, linestyle="--")
    axis.text(100, 11.3, "11% cutoff", ha="right", va="bottom", color=MUTED)
    axis.set(xlabel="Qubits Eve intercepts (%)", ylabel="Error rate, QBER (%)", xlim=(-2, 102), ylim=(0, 30))
    axis.set_title("Error rate as Eve intercepts more qubits", loc="left", fontweight="bold")
    axis.legend(loc="upper left")
    save(figure, "graph1_error_rate.png")


def plot_aborts(results):
    figure, axes = plt.subplots(1, 2, figsize=(11, 5), sharey=True, layout="constrained")
    for axis, cutoff in zip(axes, CUTOFFS):
        for index, eve_rate in enumerate(TRIAL_EVE_RATES):
            points = [p for p in results["abort"] if p["cutoff"] == cutoff and p["eve_rate"] == eve_rate]
            rates = [100 * p["abort_rate"] for p in points]
            axis.plot(range(len(SAMPLE_SIZES)), rates, marker=MARKERS[index], color=COLORS[index],
                      linewidth=2, markersize=8, markeredgecolor="white", clip_on=False, zorder=3,
                      label="No Eve (false alarms)" if eve_rate == 0 else f"Eve {eve_rate:.0%}")
        axis.set_title(f"Abort above {cutoff:.0%}", loc="left", fontweight="bold")
        axis.set_xticks(range(len(SAMPLE_SIZES)), SAMPLE_SIZES)
        axis.set(xlabel="Bits compared in public", ylim=(0, 105), xlim=(-0.15, len(SAMPLE_SIZES) - 0.85))
    axes[0].set_ylabel("Runs aborted (%)")
    settings = results["settings"]
    figure.suptitle(f"How often Alice and Bob abort, with {settings['trial_noise_rate']:.0%} noise "
                    f"({settings['trials']} runs per point)", x=0.01, ha="left", fontweight="bold")
    figure.legend(*axes[0].get_legend_handles_labels(), loc="outside lower center", ncols=4)
    save(figure, "graph2_aborts.png")


if __name__ == "__main__":
    data = json.loads(RESULTS.read_text(encoding="utf-8"))
    plot_error_rate(data)
    plot_aborts(data)
