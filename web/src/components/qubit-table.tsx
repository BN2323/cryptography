"use client";

import { useEffect, useState } from "react";
import { drawCircuit, type Row } from "@/lib/api";

const VISIBLE = 12;
const filters = {
  all: { label: "All qubits", test: () => true },
  kept: { label: "Same basis", test: (row: Row) => row.kept },
  errors: { label: "Errors", test: (row: Row) => row.kept && row.alice_bit !== row.bob_bit },
  eve: { label: "Intercepted by Eve", test: (row: Row) => row.eve_basis !== null },
};

function outcome(row: Row) {
  if (!row.kept) return "Discard";
  return row.alice_bit === row.bob_bit ? "Keep" : "Keep, error";
}

export function QubitTable({ rows }: { rows: Row[] }) {
  const [filter, setFilter] = useState<keyof typeof filters>("all");
  const [selected, setSelected] = useState(0);
  const [drawing, setDrawing] = useState("");

  useEffect(() => { setSelected(0); }, [rows]);
  useEffect(() => {
    let current = true;
    setDrawing("");
    drawCircuit(rows[selected] ?? rows[0]).then(
      text => { if (current) setDrawing(text); },
      (problem: Error) => { if (current) setDrawing(problem.message); },
    );
    return () => { current = false; };
  }, [rows, selected]);

  const matching = rows.map((row, index) => ({ row, index })).filter(({ row }) => filters[filter].test(row));

  return (
    <section className="panel grid min-w-0 gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2>Look at single qubits</h2>
          <p className="text-slate-600">Select a qubit to see the circuit Qiskit ran for it.</p>
        </div>
        <label className="flex items-center gap-2">Show
          <select className="input" value={filter} onChange={event => setFilter(event.target.value as keyof typeof filters)}>
            {Object.entries(filters).map(([name, { label }]) => <option key={name} value={name}>{label}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-2">
        <h3 className="font-medium">Circuit for qubit {selected + 1}</h3>
        <pre className="min-h-32 overflow-x-auto rounded-md bg-slate-100 p-4 font-mono text-sm leading-tight" tabIndex={0}>{drawing || "Drawing…"}</pre>
        <p className="text-sm text-slate-600">X sets the bit to 1. H switches to the X basis. M measures: c_0 is Bob&apos;s result and c_1 is Eve&apos;s. I is the channel, where noise happens.</p>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Qubits">
        <table className="w-full text-left">
          <thead className="border-b border-slate-300 text-sm text-slate-600">
            <tr>{["Qubit", "Alice bit", "Alice basis", "Eve basis", "Eve bit", "Bob basis", "Bob bit", "Result"].map(name => <th key={name} scope="col" className="px-3 py-2 font-medium">{name}</th>)}</tr>
          </thead>
          <tbody>
            {matching.slice(0, VISIBLE).map(({ row, index }) => (
              <tr key={index} className={`border-b border-slate-200 ${index === selected ? "bg-blue-50" : ""}`}>
                <td className="px-3 py-1.5"><button type="button" aria-pressed={index === selected} onClick={() => setSelected(index)} className="cursor-pointer rounded px-1 py-1 font-medium text-blue-800 underline">{index + 1}</button></td>
                <td className="px-3">{row.alice_bit}</td><td className="px-3">{row.alice_basis}</td>
                <td className="px-3">{row.eve_basis ?? "–"}</td><td className="px-3">{row.eve_bit ?? "–"}</td>
                <td className="px-3">{row.bob_basis}</td><td className="px-3">{row.bob_bit}</td>
                <td className={`px-3 ${outcome(row) === "Keep, error" ? "font-semibold text-red-800" : row.kept ? "" : "text-slate-500"}`}>{outcome(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600">{matching.length ? `Showing ${Math.min(VISIBLE, matching.length)} of ${matching.length.toLocaleString("en-US")}` : "No qubits match this filter in this run."}</p>
    </section>
  );
}
