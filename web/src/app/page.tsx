"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Channel } from "@/components/channel";
import { BitFunnel, KeyStory } from "@/components/key-story";
import { Postmark } from "@/components/postmark";
import { QubitTable } from "@/components/qubit-table";
import { useSession, type Run } from "@/components/session";
import { runExchange } from "@/lib/api";
import { KEY_LENGTH, makeSafeKey } from "@/lib/safe-key";

const SAMPLE_SIZE = 200;
const percent = (value: number) => `${(100 * value).toFixed(1)}%`;
const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

function Slider({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-2">
      <span className="flex justify-between"><span>{label}</span><strong className="font-mono text-xl">{value}%</strong></span>
      <input type="range" min={0} max={max} value={value} onChange={event => onChange(event.target.valueAsNumber)} className="accent-mail-blue" />
    </label>
  );
}

export default function RunPage() {
  const { run, setRun } = useSession();
  const [qubits, setQubits] = useState(run?.exchange.settings.qubits ?? 2048);
  const [eve, setEve] = useState(run?.exchange.settings.eve_percent ?? 0);
  const [noise, setNoise] = useState(run?.exchange.settings.noise_percent ?? 2);
  const [cutoff, setCutoff] = useState(run?.cutoff ?? 0.11);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setRun(null);
    try {
      const exchange = await runExchange({ qubits, eve_percent: eve, noise_percent: noise });
      const kept = exchange.rows.filter(row => row.kept);
      const key = makeSafeKey(kept.map(row => row.alice_bit), kept.map(row => row.bob_bit), { sampleSize: SAMPLE_SIZE, cutoff }, random);
      setRun({ exchange, cutoff, key });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The run could not finish.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="grid gap-5">
        <h1>Can Eve hide in the noise?</h1>
        <p className="max-w-2xl text-lg">Alice sends qubits to Bob to make a secret key. Eve listens. The channel makes mistakes too. Set both, and see if a safe key survives.</p>
      </div>

      <div className="sheet grid gap-8">
        <Channel eve={eve} noise={noise} busy={busy} />
        <form onSubmit={start} className="grid items-end gap-x-10 gap-y-6 md:grid-cols-2">
          <Slider label="Qubits Eve intercepts" value={eve} max={100} onChange={setEve} />
          <Slider label="Errors from channel noise" value={noise} max={12} onChange={setNoise} />
          <label className="grid gap-2">Qubits Alice sends
            <select className="input" value={qubits} onChange={event => setQubits(Number(event.target.value))}>
              {[512, 1024, 2048, 4096, 8192].map(count => <option key={count} value={count}>{count.toLocaleString("en-US")}</option>)}
            </select>
          </label>
          <label className="grid gap-2">Abort when the error rate is above
            <select className="input" value={cutoff} onChange={event => setCutoff(Number(event.target.value))}>
              <option value={0.11}>11% (no safe key is left)</option>
              <option value={0.08}>8% (stricter)</option>
            </select>
          </label>
          <div><button className="button" disabled={busy}>{busy ? "Running in Qiskit…" : "Run BB84"}</button></div>
        </form>
      </div>

      <div aria-live="polite" className="grid gap-8 empty:hidden">
        {error && <p className="sheet font-medium text-mail-red" data-outcome>{error}</p>}
        {run && <Outcome run={run} />}
      </div>
      {run && "bitsBefore" in run.key && <KeyStory summary={run.key} />}
      {run && <QubitTable rows={run.exchange.rows} />}
    </>
  );
}

const verdicts = {
  ready: { stamp: "KEY SAFE", title: "Safe key ready" },
  abort: { stamp: "ABORTED", title: "Aborted" },
  "too short": { stamp: "TOO SHORT", title: "Not enough safe bits" },
  mismatch: { stamp: "NO MATCH", title: "Keys do not match" },
};

function Outcome({ run }: { run: Run }) {
  const { exchange: { rows, kept, true_qber: trueErrorRate, settings }, cutoff, key } = run;
  const eveKnows = rows.filter(row => row.kept && row.eve_basis === row.alice_basis).length;
  const { stamp, title } = verdicts[key.status];
  const hidden = [
    ["Eve intercepted", `${settings.eve_percent}%`],
    ["Errors from noise", `${settings.noise_percent}%`],
    ["Error rate in all kept bits", trueErrorRate === null ? "none" : percent(trueErrorRate)],
    ["Kept bits Eve knows for sure", `${eveKnows} of ${kept}`],
  ];

  return (
    <>
      <section className="letter flex flex-wrap items-center justify-between gap-6" data-outcome>
        <div className="grid max-w-xl gap-2 text-lg">
          <h2>{title}</h2>
          {key.sampleErrorRate !== undefined && <p>Alice and Bob compared {SAMPLE_SIZE} bits in public and found <strong>{percent(key.sampleErrorRate)}</strong> errors. Their cutoff is {Math.round(100 * cutoff)}%.</p>}
          {key.status === "ready" && <p>They now share a secret {KEY_LENGTH}-bit key. <Link href="/message" className="link">Send a message with it</Link></p>}
          {key.status === "abort" && <p>That is too many, so they throw the bits away and send nothing.</p>}
          {key.status === "too short" && <p>AES needs {KEY_LENGTH} safe bits. Send more qubits, or lower the errors.</p>}
          {key.status === "mismatch" && <p>Cascade missed an error, so they throw the bits away. Run it again.</p>}
        </div>
        <Postmark text={stamp} good={key.status === "ready"} />
      </section>

      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        <section className="sheet grid content-start gap-5">
          <h2>What is left of the bits</h2>
          <BitFunnel run={run} />
        </section>
        <section className="grid min-w-0 content-start gap-5 bg-ink p-6 text-white sm:p-8">
          <h2>What they cannot see</h2>
          <p className="text-slate-300">Only we know this, because we control the simulation.</p>
          <dl className="grid gap-3">
            {hidden.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4"><dt>{label}</dt><dd className="text-right font-mono font-bold">{value}</dd></div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
