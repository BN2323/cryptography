import type { Simulation } from "../bb84/protocol";
import { secureRandom, type Bit } from "../quantum/qubit";
import { reconcile, shuffle } from "./cascade";

export const SAMPLE_SIZE = 64;
export const KEY_SIZE = 256;
export const CUTOFF = 8;
export const MARGIN = 64;

const coefficient = (seed: Bit[], width: number, row: number, column: number) =>
  seed[row + width - 1 - column];

export function toeplitz(bits: Bit[], seed: Bit[], length: number): Bit[] {
  return Array.from({ length }, (_, row) => bits.reduce(
    (parity, bit, column) => (parity ^ (bit & coefficient(seed, bits.length, row, column))) as Bit, 0 as Bit,
  ));
}

export function distill(sifted: Simulation["sifted"], random = secureRandom) {
  if (sifted.length < SAMPLE_SIZE + KEY_SIZE + MARGIN) return { status: "insufficient" } as const;
  const sample = shuffle(sifted.map(row => row.position), random).slice(0, SAMPLE_SIZE);
  const publicPositions = new Set(sample);
  const publicBits = sifted.filter(row => publicPositions.has(row.position));
  const remaining = sifted.filter(row => !publicPositions.has(row.position));
  const errors = publicBits.filter(row => row.aliceBit !== row.bobBit).length;
  const sampleSummary = { publicBits, errors, remaining: remaining.length };
  if (errors * 100 > SAMPLE_SIZE * CUTOFF) return { ...sampleSummary, status: "sample" } as const;
  const alice = remaining.map(row => row.aliceBit);
  const { bob, rounds, checks, examples } = reconcile(alice, remaining.map(row => row.bobBit), errors / SAMPLE_SIZE, random);
  const corrections = examples.map(example => ({ ...example, position: remaining[example.index].position }));
  const summary = { ...sampleSummary, rounds, checks, corrections };
  if (alice.some((bit, index) => bit !== bob[index])) return { ...summary, status: "agreement" } as const;
  if (alice.length - checks - MARGIN < KEY_SIZE) return { ...summary, status: "budget" } as const;
  const seed = Array.from({ length: alice.length + KEY_SIZE - 1 }, () => Number(random() < 0.5) as Bit);
  const aliceOutput = toeplitz(alice, seed, KEY_SIZE);
  const firstRow = alice.map((_, column) => coefficient(seed, alice.length, 0, column));
  const toeplitzTrace = {
    inputPreview: alice.slice(0, 12).join(""),
    rowPreview: firstRow.slice(0, 12).join(""),
    selectedOnes: alice.filter((bit, column) => bit === 1 && firstRow[column] === 1).length,
    output: aliceOutput[0],
  };
  return { ...summary, status: "ready", alice: aliceOutput, bob: toeplitz(bob, seed, KEY_SIZE), toeplitzTrace } as const;
}

export type Exchange = ReturnType<typeof distill>;
