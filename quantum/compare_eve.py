# STUDY COPY for Son Nevaly. Read it, do not commit it. The real file is cryptography/quantum/compare_eve.py

"""Compare our error rates with the table on slide 25 of Chapter 8."""

from bb84 import qber, run_bb84, sift

COURSE_TABLE = {0.1: 0.025, 0.2: 0.05, 0.4: 0.10, 0.6: 0.15, 0.8: 0.20, 1.0: 0.25}

print("Eve intercepts | Slide 25 | Our Qiskit run")
for eve_rate, expected in COURSE_TABLE.items():
    measured = qber(sift(run_bb84(20_000, eve_rate, seed=2026)))
    print(f"{eve_rate:^14.0%} | {expected:^8.1%} | {measured:^14.2%}")
