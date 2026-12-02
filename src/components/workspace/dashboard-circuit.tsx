"use client";

import { useState } from "react";

const stages = [
  { symbol: "|0⟩", label: "Initial state", explanation: "Alice starts with a qubit in the state |0⟩." },
  { symbol: "X", label: "Alice’s Pauli X gate", explanation: "Alice applies X to change |0⟩ to |1⟩ and encode bit 1." },
  { symbol: "H", label: "Alice’s Hadamard gate", explanation: "Alice applies H to turn |1⟩ into |−⟩, the X-basis state for bit 1." },
  { symbol: "H", label: "Bob’s Hadamard gate", explanation: "Bob applies H to rotate |−⟩ back to |1⟩ before measuring in Z." },
  { symbol: "M", label: "Bob’s measurement", explanation: "Bob measures |1⟩ in Z and gets bit 1 with certainty in this ideal example." },
  { symbol: "1", label: "Bob’s result", explanation: "Bob recovers Alice’s bit. They keep it after comparing their bases." },
];

export function DashboardCircuit() {
  const [selected, setSelected] = useState<number | null>(null);

  return <figure className="lab-plate">
    <figcaption>One BB84 signal</figcaption>
    <div className="plate-wire" role="group" aria-label="Circuit operations">
      {stages.map((stage, index) => (
        <button type="button" className={index === stages.length - 1 ? "plate-bit" : undefined}
          aria-label={stage.label} aria-pressed={selected === index} key={stage.label}
          onClick={() => setSelected(index)}>{stage.symbol}</button>
      ))}
    </div>
    <div className="plate-caption"><span>Alice prepares |−⟩</span><span>Bob measures in X</span></div>
    <p aria-live="polite">{selected === null ? "Select a step to see how Bob recovers Alice’s bit." : stages[selected].explanation}</p>
  </figure>;
}
