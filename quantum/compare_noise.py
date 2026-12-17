# STUDY COPY for Son Nevaly. Read it, do not commit it. The real file is cryptography/quantum/compare_noise.py

"""Print the error rate for every mix of noise and Eve, next to the expected value."""

from bb84 import qber, run_bb84, sift

NOISE_RATES = [0, 0.02, 0.05, 0.08]
EVE_RATES = [0, 0.1, 0.2, 0.4]

print("Measured error rate (expected in brackets)")
print("Noise | " + " | ".join(f"{f'Eve {eve_rate:.0%}':^15}" for eve_rate in EVE_RATES))
for noise_rate in NOISE_RATES:
    cells = []
    for eve_rate in EVE_RATES:
        # A noise flip can also undo an error that Eve caused, hence (1 - 2 * noise).
        expected = noise_rate + (1 - 2 * noise_rate) * eve_rate / 4
        measured = qber(sift(run_bb84(20_000, eve_rate, noise_rate, seed=2026)))
        cells.append(f"{f'{measured:.1%} ({expected:.1%})':^15}")
    print(f"{noise_rate:^5.0%} | " + " | ".join(cells))
