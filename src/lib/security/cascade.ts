import type { Bit } from "../quantum/qubit";

export function shuffle<T>(values: T[], random: () => number) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function reconcile(alice: Bit[], received: Bit[], qber: number, random: () => number) {
  const bob = [...received];
  const membership = alice.map((): number[] => []);
  const blocks: number[][] = [];
  let size = Math.max(2, Math.floor(0.73 / Math.max(qber, 1 / alice.length)));
  let checks = 0;
  let corrected = 0;

  function differs(indices: number[]) {
    checks++;
    return indices.reduce((parity, index) => parity ^ alice[index] ^ bob[index], 0);
  }

  const rounds = Array.from({ length: 4 }, (_, pass) => {
    const before = { checks, corrected };
    const order = alice.map((_, index) => index);
    if (pass) shuffle(order, random);
    const pending = new Set<number>();
    for (let start = 0; start < order.length; start += size) {
      const block = order.slice(start, start + size);
      const id = blocks.push(block) - 1;
      pending.add(id);
      block.forEach(index => membership[index].push(id));
    }
    while (pending.size) {
      const id = Math.min(...pending);
      pending.delete(id);
      let suspect = blocks[id];
      if (!differs(suspect)) continue;
      while (suspect.length > 1) {
        const middle = Math.floor(suspect.length / 2);
        const left = suspect.slice(0, middle);
        suspect = differs(left) ? left : suspect.slice(middle);
      }
      const [index] = suspect;
      bob[index] = bob[index] ? 0 : 1;
      corrected++;
      for (const affected of membership[index]) {
        if (affected !== id) pending.add(affected);
      }
    }
    const summary = { size: Math.min(size, alice.length), checks: checks - before.checks, corrected: corrected - before.corrected };
    size *= 2;
    return summary;
  });
  return { bob, rounds, checks };
}
