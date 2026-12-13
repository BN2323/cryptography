"""BB84: Alice sends qubits to Bob, and Eve may intercept some of them. The channel can be noisy."""

import random
import sys

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error


def build_circuit(bit, alice_basis, bob_basis, eve_basis=None):
    """Build the circuit for one BB84 qubit. Use eve_basis=None when Eve leaves it alone."""
    circuit = QuantumCircuit(1, 2)  # classical bit 0 is Bob's result, bit 1 is Eve's

    # Alice: X sets the bit to 1, then H moves it into the X basis.
    if bit == 1:
        circuit.x(0)
    if alice_basis == "X":
        circuit.h(0)
    circuit.barrier()

    # Eve: measuring collapses the qubit to her result. The second H puts it
    # back in her basis, so Bob receives the state she saw, not Alice's.
    if eve_basis is not None:
        if eve_basis == "X":
            circuit.h(0)
        circuit.measure(0, 1)
        if eve_basis == "X":
            circuit.h(0)
        circuit.barrier()

    # The channel to Bob. "id" does nothing by itself, but noise is attached to it.
    circuit.id(0)
    circuit.barrier()

    # Bob: Qiskit measures in Z, so H comes first to measure in X.
    if bob_basis == "X":
        circuit.h(0)
    circuit.measure(0, 0)
    return circuit


def channel_noise(noise_rate):
    """Depolarizing noise that makes Bob wrong with probability noise_rate.

    Depolarizing noise replaces the qubit with a completely random one. A random
    qubit still gives the right bit half the time, so we replace twice as many
    qubits as the number of errors we want.
    """
    model = NoiseModel()
    model.add_all_qubit_quantum_error(depolarizing_error(2 * noise_rate, 1), ["id"])
    return model


def run_bb84(count, eve_rate=0.0, noise_rate=0.0, seed=None):
    """Send `count` qubits and return one row per qubit.

    eve_rate is the chance that Eve intercepts each qubit, from 0 to 1.
    noise_rate is the error rate that noise causes when there is no Eve, from 0 to 0.5.
    """
    if not 0 <= eve_rate <= 1:
        raise ValueError("eve_rate must be between 0 and 1")
    if not 0 <= noise_rate <= 0.5:
        raise ValueError("noise_rate must be between 0 and 0.5")
    rng = random.Random(seed)
    alice_bits = [rng.randrange(2) for _ in range(count)]
    alice_bases = [rng.choice("ZX") for _ in range(count)]
    bob_bases = [rng.choice("ZX") for _ in range(count)]
    # Eve does not know Alice's basis, so she has to guess too.
    eve_bases = [rng.choice("ZX") if rng.random() < eve_rate else None for _ in range(count)]

    choices = zip(alice_bits, alice_bases, bob_bases, eve_bases)
    circuits = [build_circuit(*choice) for choice in choices]
    # One shot each: every qubit is sent only once.
    simulator = AerSimulator(noise_model=channel_noise(noise_rate)) if noise_rate else AerSimulator()
    job = simulator.run(circuits, shots=1, memory=True, seed_simulator=rng.randrange(2**31))
    result = job.result()

    rows = []
    for i in range(count):
        eve_bit, bob_bit = result.get_memory(i)[0]  # Qiskit prints the last bit first
        rows.append({
            "alice_bit": alice_bits[i],
            "alice_basis": alice_bases[i],
            "eve_basis": eve_bases[i],
            "eve_bit": int(eve_bit) if eve_bases[i] else None,
            "bob_basis": bob_bases[i],
            "bob_bit": int(bob_bit),
            "kept": alice_bases[i] == bob_bases[i],
        })
    return rows


def sift(rows):
    """Keep only the positions where Alice and Bob used the same basis."""
    return [row for row in rows if row["kept"]]


def qber(rows):
    """Fraction of rows where Bob's bit is different from Alice's."""
    if not rows:
        return None
    return sum(row["alice_bit"] != row["bob_bit"] for row in rows) / len(rows)


if __name__ == "__main__":
    eve_rate = float(sys.argv[1]) / 100 if len(sys.argv) > 1 else 0
    noise_rate = float(sys.argv[2]) / 100 if len(sys.argv) > 2 else 0
    rows = run_bb84(16, eve_rate, noise_rate)
    print(f"Eve intercepts {eve_rate:.0%}, noise causes {noise_rate:.0%} errors")
    print("Alice bit | Alice basis | Eve basis | Eve bit | Bob basis | Bob bit | Result")
    for row in rows:
        eve_bit = "-" if row["eve_bit"] is None else row["eve_bit"]
        status = "discard"
        if row["kept"]:
            status = "keep" if row["alice_bit"] == row["bob_bit"] else "keep, ERROR"
        print(f"{row['alice_bit']:^9} | {row['alice_basis']:^11} | {row['eve_basis'] or '-':^9} | "
              f"{eve_bit:^7} | {row['bob_basis']:^9} | {row['bob_bit']:^7} | {status}")
    kept = sift(rows)
    print(f"\nKept {len(kept)} of {len(rows)} qubits")
    print("Alice key:", "".join(str(row["alice_bit"]) for row in kept))
    print("Bob key:  ", "".join(str(row["bob_bit"]) for row in kept))
    if kept:
        print(f"Error rate: {qber(kept):.0%}")
