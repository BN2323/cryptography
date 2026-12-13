"""BB84 step 1: Alice sends qubits to Bob. No Eve and no noise yet."""

import random

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator


def build_circuit(bit, alice_basis, bob_basis):
    """Build the circuit for one BB84 qubit."""
    circuit = QuantumCircuit(1, 1)

    # Alice: X sets the bit to 1, then H moves it into the X basis.
    if bit == 1:
        circuit.x(0)
    if alice_basis == "X":
        circuit.h(0)
    circuit.barrier()  # the qubit travels to Bob

    # Bob: Qiskit measures in Z, so H comes first to measure in X.
    if bob_basis == "X":
        circuit.h(0)
    circuit.measure(0, 0)
    return circuit


def run_bb84(count, seed=None):
    """Send `count` qubits and return one row per qubit."""
    rng = random.Random(seed)
    alice_bits = [rng.randrange(2) for _ in range(count)]
    alice_bases = [rng.choice("ZX") for _ in range(count)]
    bob_bases = [rng.choice("ZX") for _ in range(count)]

    circuits = [build_circuit(*choice) for choice in zip(alice_bits, alice_bases, bob_bases)]
    # One shot each: a real qubit can only be measured once.
    job = AerSimulator().run(circuits, shots=1, memory=True, seed_simulator=rng.randrange(2**31))
    result = job.result()

    return [
        {
            "alice_bit": alice_bits[i],
            "alice_basis": alice_bases[i],
            "bob_basis": bob_bases[i],
            "bob_bit": int(result.get_memory(i)[0]),
            "kept": alice_bases[i] == bob_bases[i],
        }
        for i in range(count)
    ]


def sift(rows):
    """Keep only the positions where Alice and Bob used the same basis."""
    return [row for row in rows if row["kept"]]


def qber(rows):
    """Fraction of rows where Bob's bit is different from Alice's."""
    if not rows:
        return None
    return sum(row["alice_bit"] != row["bob_bit"] for row in rows) / len(rows)


if __name__ == "__main__":
    rows = run_bb84(16)
    print("Alice bit | Alice basis | Bob basis | Bob bit | Keep?")
    for row in rows:
        print(f"{row['alice_bit']:^9} | {row['alice_basis']:^11} | {row['bob_basis']:^9} | "
              f"{row['bob_bit']:^7} | {'yes' if row['kept'] else '-'}")
    kept = sift(rows)
    print(f"\nKept {len(kept)} of {len(rows)} qubits")
    print("Alice key:", "".join(str(row["alice_bit"]) for row in kept))
    print("Bob key:  ", "".join(str(row["bob_bit"]) for row in kept))
    if kept:
        print(f"Error rate: {qber(kept):.0%}")
