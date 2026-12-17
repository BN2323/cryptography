import pytest
from qiskit_aer import AerSimulator

from bb84 import build_circuit, qber, run_bb84, sift


def count_ones(bit, alice_basis, bob_basis, eve_basis=None, shots=2000):
    circuit = build_circuit(bit, alice_basis, bob_basis, eve_basis)
    counts = AerSimulator().run(circuit, shots=shots, seed_simulator=1).result().get_counts()
    return sum(n for key, n in counts.items() if key[-1] == "1") / shots  # last character is Bob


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


@pytest.mark.parametrize("bit", [0, 1])
@pytest.mark.parametrize("basis, other", [("Z", "X"), ("X", "Z")])
def test_eve_only_causes_errors_when_she_guesses_wrong(bit, basis, other):
    assert count_ones(bit, basis, basis, eve_basis=basis) == bit
    assert count_ones(bit, basis, basis, eve_basis=other) == pytest.approx(0.5, abs=0.05)


@pytest.mark.parametrize("eve_rate", [0.1, 0.2, 0.4, 0.6, 0.8, 1.0])
def test_error_rate_matches_the_course_table(eve_rate):
    kept = sift(run_bb84(10_000, eve_rate, seed=7))
    assert qber(kept) == pytest.approx(eve_rate / 4, abs=0.02)


def test_eve_reads_the_right_bit_when_her_basis_matches():
    rows = run_bb84(2000, eve_rate=1, seed=7)
    same = [row for row in rows if row["eve_basis"] == row["alice_basis"]]
    assert same and all(row["eve_bit"] == row["alice_bit"] for row in same)


@pytest.mark.parametrize("eve_rate", [-0.1, 1.5])
def test_impossible_eve_rate_is_rejected(eve_rate):
    with pytest.raises(ValueError):
        run_bb84(10, eve_rate)


@pytest.mark.parametrize("noise_rate", [0.02, 0.05, 0.08])
def test_noise_alone_gives_the_chosen_error_rate(noise_rate):
    kept = sift(run_bb84(20_000, noise_rate=noise_rate, seed=7))
    assert qber(kept) == pytest.approx(noise_rate, abs=0.01)


@pytest.mark.parametrize("basis", ["Z", "X"])
def test_noise_affects_both_bases_equally(basis):
    kept = sift(run_bb84(20_000, noise_rate=0.08, seed=7))
    assert qber([row for row in kept if row["bob_basis"] == basis]) == pytest.approx(0.08, abs=0.015)


def test_eve_and_noise_together_match_the_formula():
    eve_rate, noise_rate = 1, 0.05
    expected = noise_rate + (1 - 2 * noise_rate) * eve_rate / 4
    kept = sift(run_bb84(20_000, eve_rate, noise_rate, seed=7))
    assert qber(kept) == pytest.approx(expected, abs=0.02)


@pytest.mark.parametrize("noise_rate", [-0.1, 0.6])
def test_impossible_noise_rate_is_rejected(noise_rate):
    with pytest.raises(ValueError):
        run_bb84(10, noise_rate=noise_rate)
