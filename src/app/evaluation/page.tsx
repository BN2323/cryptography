"use client";

import { useEffect, useRef, useState } from "react";
import { sampleSizes, signalsPerTrial, type Evaluation } from "@/lib/bb84/evaluation";
import { CUTOFF } from "@/lib/security/exchange";

export default function EvaluationPage() {
  const [trials, setTrials] = useState(200);
  const [seed, setSeed] = useState(84);
  const [run, setRun] = useState<{ trials: number; seed: number; results: Evaluation }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const worker = useRef<Worker | null>(null);

  useEffect(() => () => worker.current?.terminate(), []);

  function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setRun(undefined);
    function stop() {
      worker.current?.terminate();
      worker.current = null;
      setBusy(false);
    }
    try {
      const job = new Worker(new URL("../../lib/bb84/evaluation.worker.ts", import.meta.url));
      worker.current = job;
      job.onmessage = ({ data }: MessageEvent<{ results?: Evaluation; error?: string }>) => {
        if (data.results) setRun({ trials, seed, results: data.results });
        else setError(data.error ?? "The evaluation could not finish.");
        stop();
      };
      job.onerror = () => {
        setError("The evaluation worker could not run. Reload the page and retry.");
        stop();
      };
      job.postMessage({ trials, seed });
    } catch {
      setError("This browser could not start the evaluation worker.");
      stop();
    }
  }

  return <>
    <div className="page-heading">
      <h1>Evaluation Lab</h1>
      <p>Run repeatable BB84 trials and see how sample size changes the decision to abort.</p>
    </div>
    <form className="card" onSubmit={start}>
      <h2>Experiment settings</h2>
      <p>Each trial sends {signalsPerTrial.toLocaleString("en-US")} qubits. The four channel conditions use the same {CUTOFF}% cutoff for samples of 20, 64 and 100 sifted bits.</p>
      <div className="setup">
        <label className="field">Trials per condition<input required type="number" min={10} max={1000} step={1} value={Number.isNaN(trials) ? "" : trials} onChange={event => setTrials(event.target.valueAsNumber)} /></label>
        <label className="field">Random seed<input required type="number" min={0} max={4294967295} step={1} value={Number.isNaN(seed) ? "" : seed} onChange={event => setSeed(event.target.valueAsNumber)} /></label>
        <button className="button primary" disabled={busy}>{busy ? "Running trials…" : "Run evaluation"}</button>
      </div>
      {error && <p role="alert" className="notice error">{error}</p>}
    </form>
    {run && <section className="card">
      <h2>Trial results</h2>
      <p role="status">{run.trials} trials per condition · Seed {run.seed}</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Evaluation results">
        <table>
          <thead><tr><th scope="col">Channel</th><th scope="col">Mean sifted QBER</th>{sampleSizes.map(size => <th scope="col" key={size}>{size} bits aborted</th>)}</tr></thead>
          <tbody>{run.results.map(row => <tr key={row.label}>
            <th scope="row">{row.label}</th><td>{(row.meanQber * 100).toFixed(2)}%</td>
            {row.aborts.map((count, index) => <td key={sampleSizes[index]}><progress className="evaluation-bar" aria-label={row.label + ", " + sampleSizes[index] + " sampled bits"} value={count} max={run.trials} />{(100 * count / run.trials).toFixed(1)}% <small>({count}/{run.trials})</small></td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="scope-note">Mean sifted QBER counts mismatched bits. Abort rate counts trials where the sample QBER crossed the cutoff.</p>
    </section>}
    <section className="card">
      <h2>How the experiment runs</h2>
      <ol className="evaluation-flow">
        <li><strong>React interface</strong><span>Sends trial count and seed</span></li>
        <li><strong>Web Worker</strong><span>Runs the TypeScript BB84 engine in the background</span></li>
        <li><strong>Sample and tally</strong><span>Returns QBER and abort counts to the interface</span></li>
      </ol>
      <p className="scope-note">The seed makes experiments repeatable. The evaluation does not generate encryption keys.</p>
    </section>
  </>;
}

