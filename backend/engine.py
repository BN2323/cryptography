import math
import random

BASES = ("+", "\u00d7")
H_FACTOR = 1 / math.sqrt(2)


def hadamard(state):
    a, b = state
    return (H_FACTOR * (a + b), H_FACTOR * (a - b))


def encode(bit, basis):
    state = (1.0, 0.0) if bit == 0 else (0.0, 1.0)
    return hadamard(state) if basis == BASES[1] else state


def amplitudes_in_basis(state, basis):
    return hadamard(state) if basis == BASES[1] else state


def probability_one(state, basis):
    amplitudes = amplitudes_in_basis(state, basis)
    # Snap roundoff at the endpoints so eigenstates stay deterministic.
    return round(abs(amplitudes[1]) ** 2, 15)


def measure(state, basis, rng):
    probability = probability_one(state, basis)
    if probability in (0.0, 1.0):
        return int(probability)
    return int(rng.random() < probability)


def simulate(count, intercept=False, rng=None, *, intercept_rate=None, noise_rate=0.0):
    intercept_rate = float(intercept) if intercept_rate is None else intercept_rate
    if not (0 <= intercept_rate <= 1 and 0 <= noise_rate <= 1):
        raise ValueError("Interception and noise rates must be between 0 and 1.")
    rng = random.Random() if rng is None else rng
    rows = []
    for position in range(1, count + 1):
        alice_bit = rng.randrange(2)
        alice_basis = rng.choice(BASES)
        state = encode(alice_bit, alice_basis)
        bob_basis = rng.choice(BASES)
        eve = None
        received = state
        if intercept_rate == 1 or (intercept_rate and rng.random() < intercept_rate):
            eve_basis = rng.choice(BASES)
            eve_bit = measure(state, eve_basis, rng)
            received = encode(eve_bit, eve_basis)
            eve = {"basis": eve_basis, "bit": eve_bit, "amplitudes": received}

        noise_applied = bool(noise_rate and rng.random() < noise_rate)
        if noise_applied:
            # Pauli Y up to global phase flips the bit in both BB84 bases.
            a, b = received
            received = (-b, a)

        bob_bit = measure(received, bob_basis, rng)
        rows.append({
            "position": position,
            "aliceBit": alice_bit,
            "aliceBasis": alice_basis,
            "state": (("|0\u27e9", "|1\u27e9") if alice_basis == "+" else ("|+\u27e9", "|\u2212\u27e9"))[alice_bit],
            "amplitudes": state,
            "eve": eve,
            "noiseApplied": noise_applied,
            "bobBasis": bob_basis,
            "measurementAmplitudes": amplitudes_in_basis(received, bob_basis),
            "probabilityOne": probability_one(received, bob_basis),
            "bobBit": bob_bit,
            "basisMatch": alice_basis == bob_basis,
        })

    kept = [row for row in rows if row["basisMatch"]]
    alice_key = "".join(str(row["aliceBit"]) for row in kept)
    bob_key = "".join(str(row["bobBit"]) for row in kept)
    errors = sum(a != b for a, b in zip(alice_key, bob_key))
    return {
        "rows": rows,
        "matchingCount": len(kept),
        "discardedPositions": [row["position"] for row in rows if not row["basisMatch"]],
        "aliceKey": alice_key,
        "bobKey": bob_key,
        "errors": errors,
        "qber": errors / len(kept) if kept else None,
    }
