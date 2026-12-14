"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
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
      <span className="flex justify-between"><span>{label}</span><strong className="tabular-nums">{value}%</strong></span>
      <input type="range" min={0} max={max} value={value} onChange={event => onChange(event.target.valueAsNumber)} className="accent-blue-700" />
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
      <div className="grid gap-2">
        <h1>Can Eve hide inside quantum noise?</h1>
        <p className="max-w-2xl text-slate-600">Alice sends qubits to Bob to create a secret key. Choose how much Eve listens and how noisy the channel is, then see if they can still make a safe key.</p>
      </div>

      <form onSubmit={start} className="panel grid gap-6">
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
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
        </div>
        <div><button className="button" disabled={busy}>{busy ? "Running in Qiskit…" : "Run BB84"}</button></div>
      </form>

      <div aria-live="polite" className="grid gap-6">
        {error && <p className="notice bad">{error}</p>}
        {run && <Outcome run={run} />}
      </div>
      {run && <QubitTable rows={run.exchange.rows} />}
    </>
  );
}

function Outcome({ run: { exchange, cutoff, key } }: { run: Run }) {
  const { rows, kept, true_qber: trueErrorRate, settings } = exchange;
  const eveKnows = rows.filter(row => row.kept && row.eve_basis === row.alice_basis).length;

  const steps: [string, string][] = [
    ["Alice sends qubits", rows.length.toLocaleString("en-US")],
    ["Same basis, so they keep the bit", kept.toLocaleString("en-US")],
  ];
  if (key.sampleErrorRate !== undefined) steps.push([`Error rate in ${SAMPLE_SIZE} bits compared in public`, percent(key.sampleErrorRate)]);
  if ("safeLength" in key) {
    steps.push(
      ["Secret bits left after the comparison", String(key.bitsBefore)],
      ["Errors fixed by Cascade", String(key.corrected)],
      ["Parities Cascade revealed in public", String(key.revealed)],
      ["Bits that can become safe key", String(Math.max(0, key.safeLength))],
    );
  }
  if (key.status === "ready") steps.push(["Final key made by Toeplitz", `${KEY_LENGTH} bits`]);

  return (
    <>
      <section className={`notice grid gap-2 ${key.status === "ready" ? "good" : "bad"}`}>
        {key.status === "ready" && <>
          <h2>Safe key ready</h2>
          <p>Alice and Bob have the same {KEY_LENGTH}-bit key. <Link href="/message" className="font-medium underline">Send a message with it</Link></p>
        </>}
        {key.status === "abort" && <>
          <h2>Aborted</h2>
          <p>The error rate was {percent(key.sampleErrorRate)}, above the {percent(cutoff)} cutoff. Alice and Bob throw the bits away.</p>
        </>}
        {key.status === "too short" && <>
          <h2>Not enough safe bits</h2>
          <p>AES needs {KEY_LENGTH} safe bits. Send more qubits, or lower the errors.</p>
        </>}
        {key.status === "mismatch" && <>
          <h2>Keys do not match</h2>
          <p>Cascade missed an error, so Alice and Bob throw the bits away. Run it again.</p>
        </>}
      </section>

      <div className="grid items-start gap-6 md:grid-cols-[3fr_2fr]">
        <section className="panel grid gap-3">
          <h2>What Alice and Bob do</h2>
          <ol className="divide-y divide-slate-200">
            {steps.map(([label, value]) => (
              <li key={label} className="flex justify-between gap-4 py-2"><span>{label}</span><strong className="text-right tabular-nums">{value}</strong></li>
            ))}
          </ol>
        </section>
        <section className="panel grid gap-3">
          <h2>What they cannot see</h2>
          <p className="text-slate-600">Only we know this, because we control the simulation.</p>
          <dl className="divide-y divide-slate-200">
            <div className="flex justify-between gap-4 py-2"><dt>Eve intercepted</dt><dd className="font-semibold">{settings.eve_percent}%</dd></div>
            <div className="flex justify-between gap-4 py-2"><dt>Errors from noise</dt><dd className="font-semibold">{settings.noise_percent}%</dd></div>
            <div className="flex justify-between gap-4 py-2"><dt>Error rate in all kept bits</dt><dd className="font-semibold">{trueErrorRate === null ? "none" : percent(trueErrorRate)}</dd></div>
            <div className="flex justify-between gap-4 py-2"><dt>Kept bits Eve knows for sure</dt><dd className="text-right font-semibold">{eveKnows} of {kept}</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
