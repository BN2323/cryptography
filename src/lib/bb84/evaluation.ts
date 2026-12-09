import { simulate, type Settings } from "./protocol";
import { CUTOFF } from "../security/exchange";

export const sampleSizes = [20, 64, 100] as const;
export const signalsPerTrial = 1024;
export const scenarios = [
  { label: "Ideal", noise: false, intercept: false },
  { label: "Noise only", noise: true, intercept: false },
  { label: "Eve only", noise: false, intercept: true },
  { label: "Eve and noise", noise: true, intercept: true },
] satisfies (Omit<Settings, "count"> & { label: string })[];

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function evaluate(trials: number, seed: number) {
  const random = seeded(seed);
  const sampleRandom = seeded(seed + 1);
  return scenarios.map(({ label, ...settings }) => {
    let totalQber = 0;
    const aborts = sampleSizes.map(() => 0);
    for (let trial = 0; trial < trials; trial++) {
      const run = simulate({ ...settings, count: signalsPerTrial }, random);
      const mismatches = run.sifted.map(row => Number(row.aliceBit !== row.bobBit));
      totalQber += run.qber ?? 0;
      sampleSizes.forEach((size, index) => {
        if (mismatches.length < size) throw new Error("Too few sifted bits in an evaluation trial.");
        const positions = [...mismatches];
        let errors = 0;
        for (let draw = 0; draw < size; draw++) {
          const pick = draw + Math.floor(sampleRandom() * (positions.length - draw));
          [positions[draw], positions[pick]] = [positions[pick], positions[draw]];
          errors += positions[draw];
        }
        if (100 * errors > CUTOFF * size) aborts[index]++;
      });
    }
    return { label, meanQber: totalQber / trials, aborts };
  });
}

export type Evaluation = ReturnType<typeof evaluate>;

