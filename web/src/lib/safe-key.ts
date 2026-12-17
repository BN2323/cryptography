// STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/web/src/lib/safe-key.ts

import { cascade, shuffle, type Bit } from "./cascade.ts";

export const KEY_LENGTH = 256;
/** A small sample can show 0 errors by luck. Cascade still plans for at least this many. */
const MIN_ERROR_RATE = 0.01;

/** Binary entropy: how uncertain a bit is when it is wrong with probability p. */
export function entropy(p: number) {
  return p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
}

/** Toeplitz hashing: each output bit is the XOR of the input bits its matrix row selects. */
export function toeplitz(bits: Bit[], seed: Bit[], length: number) {
  if (seed.length !== bits.length + length - 1) throw new Error("The seed has the wrong length.");
  return Array.from({ length }, (_, row) => {
    let parity = 0;
    for (let column = 0; column < bits.length; column++) {
      parity ^= bits[column] & seed[row + bits.length - 1 - column];
    }
    return parity as Bit;
  });
}

/** Turn sifted bits into a safe key, or say why it is not possible. */
export function makeSafeKey(
  alice: Bit[], bob: Bit[],
  { sampleSize, cutoff }: { sampleSize: number; cutoff: number },
  random: () => number,
) {
  // 1. Compare a random sample in public, then throw those bits away.
  const order = shuffle(alice.map((_, index) => index), random);
  const sample = order.slice(0, sampleSize);
  const secret = order.slice(sampleSize);
  if (!sample.length || !secret.length) return { status: "too short" } as const;
  const sampleErrorRate = sample.filter(i => alice[i] !== bob[i]).length / sample.length;
  if (sampleErrorRate > cutoff) return { status: "abort", sampleErrorRate } as const;

  // 2. Cascade: make Bob's bits match Alice's.
  const aliceBits = secret.map(i => alice[i]);
  const fixed = cascade(aliceBits, secret.map(i => bob[i]), Math.max(sampleErrorRate, MIN_ERROR_RATE), random);
  if (aliceBits.some((bit, i) => bit !== fixed.bob[i])) return { status: "mismatch", sampleErrorRate } as const;

  // 3. Assume every error came from Eve, and also remove what Cascade revealed.
  const errorRate = fixed.corrected / aliceBits.length;
  const eveMayKnow = aliceBits.length * entropy(errorRate);
  const safeLength = Math.floor(aliceBits.length - eveMayKnow - fixed.revealed);
  const summary = {
    sampleErrorRate, errorRate, corrected: fixed.corrected,
    revealed: fixed.revealed, bitsBefore: aliceBits.length, safeLength,
    cascadeExample: fixed.example,
  };
  if (safeLength < KEY_LENGTH) return { status: "too short", ...summary } as const;

  // 4. Toeplitz: shorten both strings to the final key.
  const seed = Array.from({ length: aliceBits.length + KEY_LENGTH - 1 }, () => (random() < 0.5 ? 1 : 0) as Bit);
  return {
    status: "ready", ...summary, secretBits: aliceBits, seed,
    aliceKey: toeplitz(aliceBits, seed, KEY_LENGTH),
    bobKey: toeplitz(fixed.bob, seed, KEY_LENGTH),
  } as const;
}
