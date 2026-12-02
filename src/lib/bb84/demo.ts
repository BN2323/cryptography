import { simulate, type Settings } from "./protocol";
import { distill } from "../security/exchange";

export const demoScenarios = {
  ideal: { label: "Ideal exchange", settings: { count: 1024, intercept: false, noise: false }, sampleSeed: 50 },
  noise: { label: "Noise and correction", settings: { count: 2048, intercept: false, noise: true }, sampleSeed: 1 },
  eve: { label: "Eve intercepts", settings: { count: 2048, intercept: true, noise: false }, sampleSeed: 50 },
} satisfies Record<string, { label: string; settings: Settings; sampleSeed: number }>;

export type DemoScenario = keyof typeof demoScenarios;

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function createDemoRun(scenario: DemoScenario) {
  const preset = demoScenarios[scenario];
  const simulation = simulate(preset.settings, seeded(84));
  return {
    scenario,
    simulation,
    exchange: distill(simulation.sifted, seeded(preset.sampleSeed)),
  };
}
