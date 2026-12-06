"use client";

import Link from "next/link";
import { useWorkspace } from "@/components/workspace/provider";
import { CascadeTrace } from "@/components/workspace/cascade-trace";
import { ExchangeWalkthrough } from "@/components/workspace/exchange-walkthrough";
import { CUTOFF, KEY_SIZE, MARGIN, SAMPLE_SIZE } from "@/lib/security/exchange";

const decisions = {
  insufficient: "This run has too few sifted bits. Try at least 1,024 transmitted qubits.",
  sample: "The public sample exceeded the 8% QBER cutoff.",
  agreement: "The simulator still found mismatches after four Cascade passes.",
  budget: "Too few bits remained under the demo’s compression budget.",
  ready: "Both parties have matching 256-bit Toeplitz outputs.",
};

export default function SecurityPage() {
  const { run } = useWorkspace();
  const exchange = run?.exchange;
  return <>
    <div className="page-heading"><h1>Security Analysis</h1><p>Inspect the public error estimate and trace how sifted bits become key material.</p></div>
    {!exchange ? <div className="card empty"><p>Run a BB84 exchange to review its security decision.</p><Link className="button primary" href="/simulation/">Open BB84 Simulation</Link></div> : <>
      <section className="card"><div className="card-heading"><h2>Exchange decision</h2><span className={exchange.status === "ready" ? "badge good" : "badge warning"}>{exchange.status === "ready" ? "Ready" : "Blocked"}</span></div><p>{decisions[exchange.status]}</p>
        {run && <dl className="readouts" aria-label="Key material through the exchange">
          <div><dt>Transmitted qubits</dt><dd>{run.simulation.rows.length}</dd></div>
          <div><dt>Sifted bits</dt><dd>{run.simulation.sifted.length}</dd></div>
          {"publicBits" in exchange && <div><dt>Excluded public bits</dt><dd>{exchange.publicBits.length}</dd></div>}
          {(exchange.status === "ready" || exchange.status === "budget") && <div><dt>Reconciled bits</dt><dd>{exchange.remaining}</dd></div>}
          <div><dt>Final key material</dt><dd>{exchange.status === "ready" ? `${KEY_SIZE} bits` : "Unavailable"}</dd></div>
        </dl>}
        {run && <ExchangeWalkthrough simulation={run.simulation} exchange={exchange} />}
        {exchange.status === "ready" && <Link className="button primary" href="/messaging/">Open Secure Messaging</Link>}
      </section>
      {"publicBits" in exchange && <section className="card"><h2>Public QBER sample</h2><dl className="readouts"><div><dt>Disclosed bits</dt><dd>{SAMPLE_SIZE}</dd></div><div><dt>Sample QBER</dt><dd>{(100 * exchange.errors / SAMPLE_SIZE).toFixed(1)}%</dd></div><div><dt>Abort cutoff</dt><dd>{CUTOFF}%</dd></div></dl>
        <details><summary>Inspect revealed bits</summary><div className="table-scroll sample-scroll"><table><thead><tr><th>Position</th><th>Alice</th><th>Bob</th></tr></thead><tbody>{exchange.publicBits.map(row => <tr key={row.position}><td>{row.position}</td><td>{row.aliceBit}</td><td>{row.bobBit}</td></tr>)}</tbody></table></div></details>
      </section>}
      {"rounds" in exchange && <section className="card"><h2>Cascade reconciliation</h2><p>{exchange.checks} parity queries across four passes.</p><div className="table-scroll"><table><thead><tr><th>Pass</th><th>Block size</th><th>Parity queries</th><th>Bits corrected</th></tr></thead><tbody>{exchange.rounds.map((round, index) => <tr key={index}><td>{index + 1}</td><td>{round.size}</td><td>{round.checks}</td><td>{round.corrected}</td></tr>)}</tbody></table></div><CascadeTrace corrections={exchange.corrections} /></section>}
      {exchange.status === "ready" && <section className="card"><h2>Toeplitz privacy amplification</h2><p>A shared random Toeplitz matrix compresses {exchange.remaining} reconciled bits to {KEY_SIZE} bits. The teaching budget deducts one bit per parity query and reserves {MARGIN} bits.</p><details className="calculation-detail">
        <summary>Show how Toeplitz calculates the first key bit</summary>
        <p>A 1 in the matrix row selects the input bit at that position, and a 0 skips it.</p>
        <dl className="packet">
          <div><dt>First 12 reconciled bits</dt><dd><code>{exchange.toeplitzTrace.inputPreview}</code></dd></div>
          <div><dt>First 12 entries of row 1</dt><dd><code>{exchange.toeplitzTrace.rowPreview}</code></dd></div>
        </dl>
        <p>Across the full row, there are {exchange.toeplitzTrace.selectedOnes} selected ones. An even count gives 0 and an odd count gives 1. The first bit of both keys below is <strong>{exchange.toeplitzTrace.output}</strong>.</p>
        <p>Each of the {KEY_SIZE} rows produces one bit. This run has a teaching budget of {exchange.remaining} − {exchange.checks} − {MARGIN} = {exchange.remaining - exchange.checks - MARGIN} bits, enough for the app's {KEY_SIZE}-bit output.</p>
      </details><details><summary>Inspect demo key material</summary><dl className="packet"><dt>Alice</dt><dd><code>{exchange.alice.join("")}</code></dd><dt>Bob</dt><dd><code>{exchange.bob.join("")}</code></dd></dl></details></section>}
      <p className="scope-note">Both parties run in this browser. The app verifies reconciliation directly and uses an illustrative compression budget. Production QKD requires authenticated classical communication and a finite-key security analysis.</p>
    </>}
  </>;
}
