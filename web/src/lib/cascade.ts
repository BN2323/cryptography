// STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/web/src/lib/cascade.ts

export type Bit = 0 | 1;

/** Four normal passes, then extra passes that split all the bits into two random halves. */
const PASSES = 4;
const EXTRA_PASSES = 8;

export function shuffle<T>(values: T[], random: () => number) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/** The first error Cascade fixed, kept so the website can show how the search works. */
export type CascadeExample = {
  alice: Bit[];
  bob: Bit[];
  /** Each halving: the part being searched, and whether the parities of its left half differ. */
  steps: { start: number; middle: number; end: number; leftDiffers: boolean }[];
  found: number;
};

/**
 * Cascade: fix Bob's errors by comparing parities (even or odd number of ones).
 * Returns Bob's fixed bits, how many bits were fixed, and how many parities
 * Alice had to reveal in public.
 */
export function cascade(alice: Bit[], received: Bit[], errorRate: number, random: () => number) {
  const bob = [...received];
  const blocks: number[][] = [];
  const blocksWith = alice.map((): number[] => []); // the blocks that contain each bit
  const revealed = new Map<string, number>();
  let corrected = 0;
  let example: CascadeExample | null = null;

  // Alice's bits never change, so asking for the same parity twice leaks nothing new.
  function aliceParity(id: number, start: number, end: number) {
    const question = `${id}:${start}:${end}`;
    let parity = revealed.get(question);
    if (parity === undefined) {
      parity = 0;
      for (let i = start; i < end; i++) parity ^= alice[blocks[id][i]];
      revealed.set(question, parity);
    }
    return parity;
  }

  function differs(id: number, start: number, end: number) {
    let parity = 0;
    for (let i = start; i < end; i++) parity ^= bob[blocks[id][i]];
    return parity !== aliceParity(id, start, end);
  }

  let size = Math.max(2, Math.floor(0.73 / Math.max(errorRate, 1 / alice.length)));
  for (let pass = 0; pass < PASSES + EXTRA_PASSES; pass++) {
    // Two errors in one block hide each other. A random half separates them half the time.
    if (pass >= PASSES) size = Math.ceil(alice.length / 2);
    const order = alice.map((_, index) => index);
    if (pass > 0) shuffle(order, random);
    const pending = new Set<number>();
    for (let start = 0; start < order.length; start += size) {
      const id = blocks.push(order.slice(start, start + size)) - 1;
      for (const index of blocks[id]) blocksWith[index].push(id);
      pending.add(id);
    }
    while (pending.size) {
      const id = Math.min(...pending);
      pending.delete(id);
      let start = 0;
      let end = blocks[id].length;
      if (!differs(id, start, end)) continue;
      // The block has an odd number of errors. Halve it until one bit is left.
      const steps: CascadeExample["steps"] = [];
      while (end - start > 1) {
        const middle = start + Math.floor((end - start) / 2);
        const leftDiffers = differs(id, start, middle);
        steps.push({ start, middle, end, leftDiffers });
        if (leftDiffers) end = middle;
        else start = middle;
      }
      const index = blocks[id][start];
      example ??= { alice: blocks[id].map(i => alice[i]), bob: blocks[id].map(i => bob[i]), steps, found: start };
      bob[index] = bob[index] ? 0 : 1;
      corrected++;
      // This fix can expose an error that was hidden in another block.
      for (const other of blocksWith[index]) if (other !== id) pending.add(other);
    }
    size *= 2;
  }
  return { bob, corrected, revealed: revealed.size, example };
}
