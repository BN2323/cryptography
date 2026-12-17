// STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/web/src/lib/safe-key.test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { cascade, type Bit } from "./cascade.ts";
import { entropy, makeSafeKey, toeplitz } from "./safe-key.ts";

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function noisyBits(count: number, errorRate: number, random: () => number) {
  const alice = Array.from({ length: count }, () => (random() < 0.5 ? 1 : 0) as Bit);
  const bob = alice.map(bit => (random() < errorRate ? 1 - bit : bit) as Bit);
  return { alice, bob };
}

test("entropy has its known values", () => {
  assert.equal(entropy(0), 0);
  assert.equal(entropy(0.5), 1);
  assert.ok(Math.abs(1 - 2 * entropy(0.11)) < 0.001);
});

test("toeplitz matches a small example worked out by hand", () => {
  // Rows of the matrix: 1101 and 0110. Input: 1011.
  assert.deepEqual(toeplitz([1, 0, 1, 1], [1, 0, 1, 1, 0], 2), [0, 1]);
});

test("cascade fixes the errors", () => {
  const random = seeded(84);
  let matches = 0;
  for (let run = 0; run < 50; run++) {
    const { alice, bob } = noisyBits(2000, 0.05, random);
    const result = cascade(alice, bob, 0.05, random);
    if (alice.every((bit, i) => bit === result.bob[i])) matches++;
    // No method can fix errors by revealing less than this on average (Shannon limit).
    assert.ok(result.revealed > 2000 * entropy(result.corrected / 2000) * 0.95);
  }
  assert.ok(matches >= 49, `${matches} of 50 matched`);
});

test("the cascade example ends on a bit that was really wrong", () => {
  const random = seeded(84);
  const { alice, bob } = noisyBits(500, 0.05, random);
  const { example } = cascade(alice, bob, 0.05, random);
  assert.ok(example);
  assert.notEqual(example.alice[example.found], example.bob[example.found]);
  for (const { start, middle, leftDiffers } of example.steps) {
    const errors: number = example.alice.slice(start, middle).filter((bit, i) => bit !== example.bob[start + i]).length;
    assert.equal(errors % 2 === 1, leftDiffers);
  }
});

test("a clean exchange gives both sides the same 256-bit key", () => {
  const random = seeded(84);
  const { alice, bob } = noisyBits(1000, 0, random);
  const result = makeSafeKey(alice, bob, { sampleSize: 200, cutoff: 0.11 }, random);
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.aliceKey.length, 256);
  assert.deepEqual(result.aliceKey, result.bobKey);
});

test("cascade still works when the sample misses a small error rate", () => {
  const random = seeded(84);
  let mismatches = 0;
  for (let run = 0; run < 100; run++) {
    const { alice, bob } = noisyBits(2000, 0.01, random);
    if (makeSafeKey(alice, bob, { sampleSize: 200, cutoff: 0.11 }, random).status === "mismatch") mismatches++;
  }
  assert.ok(mismatches <= 1, `${mismatches} of 100 runs did not match`);
});

test("too many errors or too few bits never give a key", () => {
  const random = seeded(84);
  const eve = noisyBits(1000, 0.25, random);
  assert.equal(makeSafeKey(eve.alice, eve.bob, { sampleSize: 200, cutoff: 0.11 }, random).status, "abort");
  const short = noisyBits(300, 0, random);
  assert.equal(makeSafeKey(short.alice, short.bob, { sampleSize: 200, cutoff: 0.11 }, random).status, "too short");
});
