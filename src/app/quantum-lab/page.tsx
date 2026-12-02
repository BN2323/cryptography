"use client";

import { useState } from "react";
import { hadamard, measure, probabilityOne, secureRandom, states, type Basis, type Qubit } from "@/lib/quantum/qubit";
import { BlochSphere } from "@/components/workspace/bloch-sphere";

export default function QuantumLab() {
  const [state, setState] = useState<Qubit>(states["0"]);
  const [basis, setBasis] = useState<Basis>("Z");
  const [result, setResult] = useState<string | null>(null);
  const probability = probabilityOne(state, basis);
  function collapse() {
    const outcome = measure(state, basis, secureRandom);
    setState(outcome.collapsed);
    setResult(`Measured ${outcome.bit} in basis ${basis}. The state collapsed to the matching basis state.`);
  }
  return <>
    <div className="page-heading"><h1>Quantum Lab</h1><p>Prepare a qubit, transform it, and see what measurement reveals.</p></div>
    <div className="quantum-lab-layout">
      <div>
      <section className="card"><h2>State preparation</h2><p>Choose a state and apply the Hadamard transform.</p>
        <div className="actions">{Object.entries(states).map(([name, vector]) =>
          <button className="quiet" key={name} onClick={() => { setState(vector); setResult(null); }}>|{name}⟩</button>)}</div>
        <dl className="readouts">{state.map(([real, imaginary], index) => <div key={index}><dt>{index ? "β for |1⟩" : "α for |0⟩"}</dt><dd>{real.toFixed(3)} {imaginary < 0 ? "−" : "+"} {Math.abs(imaginary).toFixed(3)}i</dd></div>)}</dl>
        <button className="button primary" onClick={() => { setState(hadamard(state)); setResult(null); }}>Apply Hadamard</button>
        <p className="lab-note"><code>H(α, β) = ((α + β)/√2, (α − β)/√2)</code></p>
      </section>
      <section className="card"><h2>Measurement</h2><p>The Born rule turns amplitudes into outcome probabilities.</p>
        <label className="field">Measurement basis<select className="lab-select" value={basis} onChange={event => { setBasis(event.target.value as Basis); setResult(null); }}><option value="Z">Z · Computational</option><option value="X">X · Diagonal</option></select></label>
        {[1 - probability, probability].map((value, bit) => <div className="probability" key={bit}><span>Outcome {bit}</span><progress max={1} value={value} aria-label={`Probability of outcome ${bit}`} /><strong>{(value * 100).toFixed(1)}%</strong></div>)}
        <button className="button primary" onClick={collapse}>Measure qubit</button>
        {result && <p role="status" className="notice">{result}</p>}
      </section>
      </div>
      <BlochSphere state={state} basis={basis} />
    </div>
    <section className="card footnote"><h2>Why Eve measures and resends</h2><p>The no-cloning theorem rules out a perfect copy of an arbitrary unknown state. An intercept-resend measurement can change the state Bob receives.</p></section>
  </>;
}
