import pytest
from qiskit_aer import AerSimulator

from bb84 import build_circuit, qber, run_bb84, sift


def count_ones(bit, alice_basis, bob_basis, shots=2000):
    circuit = build_circuit(bit, alice_basis, bob_basis)
    counts = AerSimulator().run(circuit, shots=shots, seed_simulator=1).result().get_counts()
    return counts.get("1", 0) / shots


@pytest.mark.parametrize("bit", [0, 1])
@pytest.mark.parametrize("basis", ["Z", "X"])
def test_same_basis_always_gives_alices_bit(bit, basis):
    assert count_ones(bit, basis, basis) == bit


@pytest.mark.parametrize("bit", [0, 1])
@pytest.mark.parametrize("alice_basis, bob_basis", [("Z", "X"), ("X", "Z")])
def test_different_basis_is_a_coin_flip(bit, alice_basis, bob_basis):
    assert count_ones(bit, alice_basis, bob_basis) == pytest.approx(0.5, abs=0.05)


def test_full_run_without_eve_or_noise():
    rows = run_bb84(1024, seed=7)
    kept = sift(rows)
    discarded = [row for row in rows if not row["kept"]]
    assert len(kept) / len(rows) == pytest.approx(0.5, abs=0.07)
    assert qber(kept) == 0
    # One shot per circuit must still be random when the bases differ.
    assert qber(discarded) == pytest.approx(0.5, abs=0.1)


def test_same_seed_repeats_the_run():
    assert run_bb84(50, seed=3) == run_bb84(50, seed=3)
