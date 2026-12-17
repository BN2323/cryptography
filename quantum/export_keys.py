# STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/quantum/export_keys.py

"""Run BB84 in Qiskit and save the sifted bits for web/scripts/key-experiment.ts."""

import json
import random

from bb84 import run_bb84, sift
from experiments import RESULTS, SEED

QUBITS = 4000
RUNS = 20
# Only the error rate matters here, so noise stands in for any cause of errors.
NOISE_RATES = [percent / 100 for percent in range(13)]

if __name__ == "__main__":
    rng = random.Random(SEED)
    runs = []
    for noise_rate in NOISE_RATES:
        for _ in range(RUNS):
            kept = sift(run_bb84(QUBITS, noise_rate=noise_rate, seed=rng.randrange(2**31)))
            runs.append({
                "noise_rate": noise_rate,
                "alice": "".join(str(row["alice_bit"]) for row in kept),
                "bob": "".join(str(row["bob_bit"]) for row in kept),
            })
        print(f"Finished {noise_rate:.0%} noise", flush=True)
    path = RESULTS.parent / "sifted_bits.json"
    path.write_text(json.dumps({"qubits": QUBITS, "runs": runs}), encoding="utf-8")
    print("Saved", path)
