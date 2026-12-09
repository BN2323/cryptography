import { evaluate } from "./evaluation";

self.addEventListener("message", (event: MessageEvent<{ trials: number; seed: number }>) => {
  try {
    self.postMessage({ results: evaluate(event.data.trials, event.data.seed) });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "The evaluation could not finish." });
  }
});
