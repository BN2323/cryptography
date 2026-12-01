import random
import unittest
from unittest.mock import Mock

from backend.engine import BASES, encode, measure, probability_one, simulate
from backend.distill import toeplitz_hash
from backend.exchange import prepare_exchange


class BB84Tests(unittest.TestCase):
    def test_all_four_states_in_both_bases(self):
        for index, basis in enumerate(BASES):
            for bit in (0, 1):
                state = encode(bit, basis)
                self.assertAlmostEqual(sum(abs(a) ** 2 for a in state), 1)
                self.assertEqual(measure(state, basis, random.Random(0)), bit)
                other = BASES[1 - index]
                self.assertEqual(probability_one(state, other), 0.5)
                self.assertEqual(measure(state, other, random.Random(0)), 0)
                self.assertEqual(measure(state, other, random.Random(1)), 1)

    def test_ideal_sifting(self):
        run = simulate(100, rng=random.Random(84))
        kept = [row for row in run["rows"] if row["aliceBasis"] == row["bobBasis"]]
        self.assertEqual(len(kept), run["matchingCount"])
        self.assertEqual(len(run["aliceKey"]), len(kept))
        self.assertEqual(run["aliceKey"], run["bobKey"])
        self.assertEqual(run["qber"], 0)
        self.assertEqual(len(kept) + len(run["discardedPositions"]), 100)
        self.assertTrue(all(row["eve"] is None for row in run["rows"]))

    def test_full_interception_approaches_one_quarter_error_rate(self):
        run = simulate(20000, intercept=True, rng=random.Random(84))
        self.assertAlmostEqual(run["qber"], 0.25, delta=0.02)
        for row in run["rows"]:
            eve = row["eve"]
            if row["basisMatch"] and eve["basis"] == row["aliceBasis"]:
                self.assertEqual(row["aliceBit"], row["bobBit"])

    def test_no_matches_has_undefined_qber(self):
        run = simulate(0)
        self.assertIsNone(run["qber"])
        self.assertEqual(run["aliceKey"], "")
        self.assertEqual(run["bobKey"], "")


class ExchangeTests(unittest.TestCase):
    def setUp(self):
        self.rows = [
            {"position": i + 1, "basisMatch": True, "aliceBit": 0, "bobBit": 0}
            for i in range(512)
        ]
        self.rng = Mock()
        self.rng.sample.return_value = list(range(64))
        self.rng.randrange.return_value = 0

    def test_sample_and_discarded_bases_excluded_from_keys(self):
        for row in self.rows[:64]:
            row.update(aliceBit=1, bobBit=1)
        self.rows.insert(0, {"basisMatch": False})
        exchange = prepare_exchange(self.rows, self.rng)
        self.assertEqual(exchange["status"], "ready")
        self.assertEqual(len(exchange["publicBits"]), 64)
        self.assertEqual(exchange["aliceBits"], "0" * 256)
        self.assertEqual(exchange["bobBits"], exchange["aliceBits"])

    def test_sample_threshold_and_remaining_disagreement(self):
        for row in self.rows[:5]:
            row["bobBit"] = 1
        self.assertEqual(prepare_exchange(self.rows, self.rng)["status"], "ready")
        self.rows[64]["bobBit"] = 1
        exchange = prepare_exchange(self.rows, self.rng)
        self.assertEqual(exchange["status"], "ready")
        self.assertEqual(sum(round["corrected"] for round in exchange["rounds"]), 1)
        self.rows[65]["bobBit"] = 1
        self.assertEqual(prepare_exchange(self.rows, self.rng)["status"], "agreement_abort")
        self.rows[5]["bobBit"] = 1
        exchange = prepare_exchange(self.rows, self.rng)
        self.assertEqual(exchange["status"], "sample_abort")
        self.assertNotIn("aliceBits", exchange)

    def test_short_exchange_avoids_sampling(self):
        exchange = prepare_exchange(self.rows[:383], self.rng)
        self.assertEqual(exchange["status"], "insufficient_bits")
        self.rng.sample.assert_not_called()

    def test_budget_abort_and_toeplitz_vector(self):
        self.assertEqual(prepare_exchange(self.rows[:384], self.rng)["status"], "budget_abort")
        self.assertEqual(toeplitz_hash([1, 0, 1], "1001", 2), "11")

    def test_noise_is_applied_in_either_basis(self):
        run = simulate(100, rng=random.Random(84), noise_rate=1)
        self.assertEqual(run["qber"], 1)


if __name__ == "__main__":
    unittest.main()
