"use client";

import Link from "next/link";
import { useState } from "react";
import { useWorkspace } from "@/components/workspace/provider";
import { Switch } from "@/components/ui/switch";
import { SignalCircuit } from "@/components/workspace/signal-circuit";
import { SignalWalkthrough } from "@/components/workspace/exchange-walkthrough";

const pct = (n: number | null) => n === null ? "—" : `${(100 * n).toFixed(1)}%`;

export default function SimulationPage() {
  const { settings, setSettings, run, start } = useWorkspace();
  const [position, setPosition] = useState<number | null>(null);
  const [tablePage, setTablePage] = useState(0);
  const simulation = run?.simulation;
  const example = run?.scenario === "ideal"
    ? simulation?.rows.find(signal => signal.aliceBit === 1 && signal.aliceBasis === "X" && signal.bobBasis === "X")
    : undefined;
  const row = (position === null ? example : simulation?.rows[position]) ?? simulation?.rows[0];
  const selectedMatches = row?.aliceBit === row?.bobBit;
  const preparedState = row?.aliceBasis === "X" ? (row.aliceBit ? "|\u2212\u27E9" : "|+\u27E9") : `|${row?.aliceBit}\u27E9`;
  const visibleRows = simulation?.rows.slice(tablePage * 16, tablePage * 16 + 16);
  return <>
    <div className="page-heading"><h1>BB84 Simulation</h1><p>Configure the quantum channel and inspect the exchange one signal at a time.</p></div>
    <form className="card setup" onSubmit={event => { event.preventDefault(); start(); setPosition(null); setTablePage(0); }}>
      <label className="field">Transmitted qubits<input type="number" min={4} max={2048} step={1} required value={settings.count || ""} onChange={event => setSettings({ ...settings, count: Number(event.target.value) })} /></label>
      <div className="check"><Switch id="eve" checked={settings.intercept} onCheckedChange={intercept => setSettings({ ...settings, intercept })} /><label htmlFor="eve">Eve intercepts every qubit</label></div>
      <div className="check"><Switch id="noise" checked={settings.noise} onCheckedChange={noise => setSettings({ ...settings, noise })} /><label htmlFor="noise">5% channel noise</label></div>
      <button className="button primary">Run exchange</button>
    </form>
    {simulation && row ? <>
      <p className="run-context" role="status">Latest exchange · {simulation.settings.intercept ? "Full interception" : "No Eve"} · {simulation.settings.noise ? "5% noise" : "Noise off"}</p>
      <dl className="stats"><div><dt>Transmitted</dt><dd>{simulation.rows.length}</dd></div><div><dt>Sifted bits</dt><dd>{simulation.sifted.length}</dd></div><div><dt>Full simulated QBER</dt><dd>{pct(simulation.qber)}</dd></div></dl>
      <section className="card"><div className="card-heading"><h2 id="signal-inspector" tabIndex={-1}>Signal inspector</h2><label className="actions">Position<select className="lab-select signal-select" value={row.position} onChange={event => setPosition(Number(event.target.value) - 1)}>{simulation.rows.map(item => <option key={item.position}>{item.position}</option>)}</select></label></div>
        <ol className="signal-path" aria-label="Selected signal journey">
          <li><h3>Alice prepares</h3><strong className="signal-value">{preparedState}</strong><p>Bit {row.aliceBit} in {row.aliceBasis}</p></li>
          <li><h3>Channel</h3><strong className="signal-value">{row.eve ? "Intercepted" : row.noise ? "Disturbed" : "Unchanged"}</strong>
            <p>{row.eve ? `Eve measured ${row.eve.bit} in ${row.eve.basis} and sent a replacement.` : "Alice's signal reaches Bob."}</p>
            {row.noise && <p>Pauli Y error applied.</p>}</li>
          <li><h3>Bob measures</h3><strong className="signal-value">{row.bobBit}</strong><p>{row.bobBasis} basis &middot; P(1) = {pct(row.probability)}</p></li>
          <li><h3>Basis sifting</h3><strong className="signal-value">{row.kept ? "Kept" : "Discarded"}</strong>
            <p>{row.kept ? (selectedMatches ? "Same basis and bit." : "Same basis, different bits.") : "Different measurement bases."}</p></li>
        </ol>
        <SignalCircuit row={row} />
        <SignalWalkthrough key={JSON.stringify(row)} row={row} />
      </section>
      <section className="card table-card"><div className="card-heading"><h2>Basis sifting</h2><Link className="button primary" href="/security/">Review security</Link></div>
        <div className="table-scroll"><table><thead><tr><th>Position</th><th>Alice basis / bit</th><th>Bob basis / bit</th><th>Decision</th></tr></thead>
          <tbody>{visibleRows?.map(item => <tr key={item.position} data-inspected={item === row}><td><button type="button" className="signal-row-button" aria-label={`Inspect signal ${item.position}`} aria-pressed={item === row} onClick={() => {
            setPosition(item.position - 1);
            document.getElementById("signal-inspector")?.focus();
          }}>{item.position}</button></td><td>{item.aliceBasis} / {item.aliceBit}</td><td>{item.bobBasis} / {item.bobBit}</td><td><span className={item.kept ? item.aliceBit === item.bobBit ? "badge good" : "badge warning" : "badge"}>{item.kept ? item.aliceBit === item.bobBit ? "Kept" : "Kept · error" : "Discarded"}</span></td></tr>)}</tbody></table></div>
        <div className="pagination"><button className="quiet" disabled={!tablePage} onClick={() => setTablePage(tablePage - 1)}>Previous</button><span>{tablePage + 1} of {Math.ceil(simulation.rows.length / 16)}</span><button className="quiet" disabled={(tablePage + 1) * 16 >= simulation.rows.length} onClick={() => setTablePage(tablePage + 1)}>Next</button></div>
      </section>
    </> : <div className="empty card">Run an exchange to see the measurement trace and sifted bits.</div>}
  </>;
}
