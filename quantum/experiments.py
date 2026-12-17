# STUDY COPY for Son Nevaly. Read it, do not commit it. The real file is cryptography/quantum/experiments.py

"""Run the experiments and save the numbers to ../results/experiments.json."""

import json
import random
from pathlib import Path

from bb84 import qber, run_bb84, sift

RESULTS = Path(__file__).resolve().parent.parent / "results" / "experiments.json"
SEED = 2026

# Experiment 1: how does the error rate grow as Eve intercepts more?
QUBITS_PER_POINT = 20_000
EVE_STEPS = [step / 10 for step in range(11)]
NOISE_STEPS = [0, 0.05]

# Experiment 2: how often do Alice and Bob abort?
TRIALS = 300
QUBITS_PER_TRIAL = 1024
TRIAL_NOISE = 0.05
TRIAL_EVE_RATES = [0, 0.2, 0.4, 1]
SAMPLE_SIZES = [20, 50, 100, 200]
CUTOFFS = [0.08, 0.11]


def expected_qber(eve_rate, noise_rate):
    return noise_rate + (1 - 2 * noise_rate) * eve_rate / 4


def error_rate_experiment(rng):
    points = []
    for noise_rate in NOISE_STEPS:
        for eve_rate in EVE_STEPS:
            rows = run_bb84(QUBITS_PER_POINT, eve_rate, noise_rate, seed=rng.randrange(2**31))
            points.append({
                "noise_rate": noise_rate,
                "eve_rate": eve_rate,
                "expected": expected_qber(eve_rate, noise_rate),
                "measured": qber(sift(rows)),
            })
    return points


def abort_experiment(rng):
    """Each trial is a new exchange. Alice and Bob only see the sampled bits."""
    points = []
    for eve_rate in TRIAL_EVE_RATES:
        aborts = {(size, cutoff): 0 for size in SAMPLE_SIZES for cutoff in CUTOFFS}
        for _ in range(TRIALS):
            rows = run_bb84(QUBITS_PER_TRIAL, eve_rate, TRIAL_NOISE, seed=rng.randrange(2**31))
            kept = sift(rows)
            for size in SAMPLE_SIZES:
                sample_qber = qber(rng.sample(kept, size))
                for cutoff in CUTOFFS:
                    aborts[size, cutoff] += sample_qber > cutoff
        for (size, cutoff), count in aborts.items():
            points.append({
                "eve_rate": eve_rate,
                "sample_size": size,
                "cutoff": cutoff,
                "aborts": count,
                "abort_rate": count / TRIALS,
            })
        print(f"Finished Eve {eve_rate:.0%}", flush=True)
    return points


if __name__ == "__main__":
    rng = random.Random(SEED)
    results = {
        "settings": {
            "seed": SEED,
            "qubits_per_point": QUBITS_PER_POINT,
            "trials": TRIALS,
            "qubits_per_trial": QUBITS_PER_TRIAL,
            "trial_noise_rate": TRIAL_NOISE,
        },
        "error_rate": error_rate_experiment(rng),
        "abort": abort_experiment(rng),
    }
    RESULTS.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print("Saved", RESULTS)
