"""Classical processing for the local BB84 teaching demo."""

from backend.distill import reconcile, toeplitz_hash

SAMPLE_SIZE = 64
KEY_BITS = 256
ABORT_PERCENT = 8
DEMO_MARGIN = 64


def prepare_exchange(rows, rng):
    sifted = [row for row in rows if row["basisMatch"]]
    minimum = SAMPLE_SIZE + KEY_BITS + DEMO_MARGIN
    if len(sifted) < minimum:
        return {"status": "insufficient_bits", "requiredBits": minimum}

    sample = sorted(rng.sample(range(len(sifted)), SAMPLE_SIZE))
    sample_indices = set(sample)
    public_bits = [
        {field: sifted[index][field] for field in ("position", "aliceBit", "bobBit")}
        for index in sample
    ]
    errors = sum(bit["aliceBit"] != bit["bobBit"] for bit in public_bits)
    remaining = [row for index, row in enumerate(sifted) if index not in sample_indices]
    summary = {
        "publicBits": public_bits,
        "errors": errors,
        "remaining": len(remaining),
        "abortPercent": ABORT_PERCENT,
    }
    if errors * 100 > ABORT_PERCENT * SAMPLE_SIZE:
        return {**summary, "status": "sample_abort"}
    alice = [row["aliceBit"] for row in remaining]
    bob, rounds, checks = reconcile(alice, [row["bobBit"] for row in remaining], errors / SAMPLE_SIZE, rng)
    summary.update(rounds=rounds, parityChecks=checks)
    if alice != bob:
        return {**summary, "status": "agreement_abort"}
    if len(alice) - checks - DEMO_MARGIN < KEY_BITS:
        return {**summary, "status": "budget_abort"}
    seed = "".join(str(rng.randrange(2)) for _ in range(len(alice) + KEY_BITS - 1))
    return {
        **summary,
        "status": "ready",
        "toeplitzSeedBits": len(seed),
        "aliceBits": toeplitz_hash(alice, seed, KEY_BITS),
        "bobBits": toeplitz_hash(bob, seed, KEY_BITS),
    }
