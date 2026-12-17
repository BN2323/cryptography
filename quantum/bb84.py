# STUDY COPY for Son Nevaly. Read it, do not commit it. The real file is cryptography/quantum/bb84.py

"""BB84: Alice sends qubits to Bob, and Eve may intercept some of them. The channel can be noisy."""

import random
import sys

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error



# ----- (other parts of bb84.py are explained by Sout Panhavon (Alice and Bob parts)) -----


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
