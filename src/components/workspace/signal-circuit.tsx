import type { Simulation } from "@/lib/bb84/protocol";
import type { Basis, Bit } from "@/lib/quantum/qubit";

type Gate = { symbol: string; label: string };
const zero = { symbol: "|0⟩", label: "Initialize a fresh qubit to zero" };
const hadamard = { symbol: "H", label: "Apply Hadamard" };
const flip = { symbol: "X", label: "Apply Pauli X to prepare bit one" };
const noise = { symbol: "Y", label: "Apply the simulated Pauli Y channel error" };

function prepare(bit: Bit, basis: Basis): Gate[] {
  return [zero, ...(bit ? [flip] : []), ...(basis === "X" ? [hadamard] : [])];
}

function read(basis: Basis, bit: Bit): Gate[] {
  return [
    ...(basis === "X" ? [hadamard] : []),
    { symbol: "M", label: `Measure in Z after any basis rotation. Result: ${bit}` },
  ];
}

export function SignalCircuit({ row }: { row: Simulation["rows"][number] }) {
  const alice = { title: "Alice prepares", gates: prepare(row.aliceBit, row.aliceBasis) };
  const bob = { title: "Bob measures", gates: read(row.bobBasis, row.bobBit), bit: row.bobBit };
  const channel = { title: "Channel noise", gates: [noise] };
  const eve = row.eve;
  const wires = eve ? [
    [alice, { title: "Eve measures", gates: read(eve.basis, eve.bit), bit: eve.bit }],
    [{ title: "Eve prepares a replacement", gates: prepare(eve.bit, eve.basis) }, ...(row.noise ? [channel] : []), bob],
  ] : [[alice, ...(row.noise ? [channel] : []), bob]];

  return <figure className="signal-circuit" aria-label={`Quantum circuit for signal ${row.position}`}>
    <figcaption>Single-qubit circuit</figcaption>
    {wires.map((wire, index) => (
      <div className="circuit-scroll" key={index} tabIndex={0} role="group"
        aria-label={index ? "Replacement qubit" : "Alice’s original qubit"}>
        <div className="circuit-wire">{wire.map(segment => (
          <div className="circuit-segment" key={segment.title}>
            <span>{segment.title}</span>
            <ol>{segment.gates.map(gate => (
              <li key={gate.symbol} aria-label={gate.label} title={gate.label}>{gate.symbol}</li>
            ))}{"bit" in segment && <li className="circuit-bit" aria-label={`Classical result ${segment.bit}`}>{segment.bit}</li>}</ol>
          </div>
        ))}</div>
      </div>
    ))}
    <p>X prepares bit 1, H changes basis, and M measures in Z. {eve && "Eve’s measurement ends the original wire. She sends a newly prepared qubit."}</p>
  </figure>;
}
