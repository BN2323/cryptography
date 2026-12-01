import csv
import random
import sys
from itertools import product
from statistics import mean

from backend.engine import simulate

TRIALS = 200
QUBITS = 1024
ABORT_THRESHOLD = 0.08


def run_experiment():
    simulation_rng = random.Random(84)
    sampling_rng = random.Random(85)
    for intercept_rate, noise_rate in product((0.0, 0.2, 1.0), (0.0, 0.05)):
        expected = noise_rate + (1 - 2 * noise_rate) * intercept_rate / 4
        full_qbers = []
        samples = {20: [], 100: []}
        for _ in range(TRIALS):
            run = simulate(
                QUBITS, rng=simulation_rng,
                intercept_rate=intercept_rate, noise_rate=noise_rate,
            )
            mismatches = [a != b for a, b in zip(run["aliceKey"], run["bobKey"])]
            if len(mismatches) < max(samples):
                raise RuntimeError("The experiment requires at least 100 sifted bits.")
            full_qbers.append(run["qber"])
            for size, qbers in samples.items():
                qbers.append(sum(sampling_rng.sample(mismatches, size)) / size)
        for size, qbers in samples.items():
            aborts = sum(qber > ABORT_THRESHOLD for qber in qbers)
            yield (
                intercept_rate, noise_rate, size, TRIALS, f"{expected:.4f}",
                f"{mean(full_qbers):.4f}", f"{mean(qbers):.4f}", f"{aborts / TRIALS:.4f}",
            )


if __name__ == "__main__":
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow((
        "intercept_rate", "noise_rate", "sample_bits", "trials", "expected_qber",
        "mean_sifted_qber", "mean_sample_qber", "abort_rate",
    ))
    writer.writerows(run_experiment())
