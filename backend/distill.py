from heapq import heappop, heappush


def reconcile(alice, received, qber, rng):
    """Four Cascade passes, including revisiting earlier affected blocks."""
    bob = list(received)
    memberships = [[] for _ in alice]
    blocks = []
    rounds = []
    parity_checks = 0
    corrected = 0
    size = max(2, int(0.73 / max(qber, 1 / len(alice))))

    def mismatch(positions):
        nonlocal parity_checks
        parity_checks += 1
        return sum(alice[i] ^ bob[i] for i in positions) % 2

    for pass_index in range(4):
        previous_checks, previous_corrected = parity_checks, corrected
        order = list(range(len(alice)))
        if pass_index:
            rng.shuffle(order)
        pending = []
        for start in range(0, len(order), size):
            block = order[start:start + size]
            block_id = len(blocks)
            blocks.append(block)
            pending.append(block_id)
            for index in block:
                memberships[index].append(block_id)

        while pending:
            block_id = heappop(pending)
            suspect = blocks[block_id]
            if not mismatch(suspect):
                continue
            while len(suspect) > 1:
                middle = len(suspect) // 2
                left = suspect[:middle]
                suspect = left if mismatch(left) else suspect[middle:]
            index = suspect[0]
            bob[index] ^= 1
            corrected += 1
            for affected in memberships[index]:
                if affected != block_id:
                    heappush(pending, affected)
        rounds.append({
            "blockSize": min(size, len(alice)),
            "parityChecks": parity_checks - previous_checks,
            "corrected": corrected - previous_corrected,
        })
        size *= 2
    return bob, rounds, parity_checks


def toeplitz_hash(bits, seed, output_length):
    """Multiply by a binary Toeplitz matrix with diagonals fixed by seed."""
    if len(seed) != len(bits) + output_length - 1:
        raise ValueError("Incorrect Toeplitz seed length.")
    encoded_seed = int(seed, 2)
    encoded_bits = int("".join(map(str, bits)), 2)
    return "".join(
        str(((encoded_seed >> shift) & encoded_bits).bit_count() % 2)
        for shift in range(output_length)
    )
