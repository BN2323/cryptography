// STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/web/scripts/key-experiment.ts

// Measure how much safe key is left, using sifted bits from quantum/export_keys.py.
import { readFileSync, writeFileSync } from "node:fs";
import type { Bit } from "../src/lib/cascade.ts";
import { entropy, makeSafeKey } from "../src/lib/safe-key.ts";

const SAMPLE_SIZE = 200;
const results = new URL("../../results/", import.meta.url);
const input: { qubits: number; runs: { noise_rate: number; alice: string; bob: string }[] } =
  JSON.parse(readFileSync(new URL("sifted_bits.json", results), "utf8"));

let seed = 2026;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

const toBits = (text: string) => [...text].map(Number) as Bit[];
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const points = [...new Set(input.runs.map(run => run.noise_rate))].map(noiseRate => {
  const runs = input.runs.filter(run => run.noise_rate === noiseRate);
  // The cutoff is off here, so the graph can show what happens on both sides of 11%.
  const keys = runs.map(run => makeSafeKey(toBits(run.alice), toBits(run.bob), { sampleSize: SAMPLE_SIZE, cutoff: 1 }, random));
  const matched = keys.filter(key => "safeLength" in key);
  return {
    noise_rate: noiseRate,
    runs: runs.length,
    cascade_failed: runs.length - matched.length,
    error_rate: average(matched.map(key => key.errorRate)),
    formula: 1 - 2 * entropy(noiseRate),
    measured: average(matched.map(key => Math.max(0, key.safeLength) / key.bitsBefore)),
  };
});

const output = { qubits: input.qubits, sample_size: SAMPLE_SIZE, points };
writeFileSync(new URL("safe_key.json", results), JSON.stringify(output, null, 2) + "\n");
console.table(points);
