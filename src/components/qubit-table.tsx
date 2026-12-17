"use client";

import { useEffect, useState } from "react";
import { Choice } from "@/components/controls";
import { drawCircuit, type Row } from "@/lib/api";

const VISIBLE = 12;
const filters = {
  all: { label: "All qubits", test: () => true },
  kept: { label: "Same basis", test: (row: Row) => row.kept },
  errors: {
    label: "Errors",
    test: (row: Row) => row.kept && row.alice_bit !== row.bob_bit,
  },
  eve: {
    label: "Intercepted by Eve",
    test: (row: Row) => row.eve_basis !== null,
  },
};

function outcome(row: Row) {
  if (!row.kept) return "Discard";
  return row.alice_bit === row.bob_bit ? "Keep" : "Keep, error";
}

export function QubitTable({ rows }: { rows: Row[] }) {
  const [filter, setFilter] = useState<keyof typeof filters>("all");
  const [selected, setSelected] = useState(0);
  const [drawing, setDrawing] = useState("");

  useEffect(() => {
    setSelected(0);
  }, [rows]);
  useEffect(() => {
    let current = true;
    setDrawing("");
    drawCircuit(rows[selected] ?? rows[0]).then(
      (text) => {
        if (current) setDrawing(text);
      },
      (problem: Error) => {
        if (current) setDrawing(problem.message);
      },
    );
    return () => {
      current = false;
    };
  }, [rows, selected]);

  const matching = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => filters[filter].test(row));

  return (
    <section className="sheet grid gap-4">
      <div>
        <h2>Look at single qubits</h2>
        <p className="text-ink-soft">
          Select a qubit in the table to see the circuit Qiskit ran for it.
        </p>
      </div>

      <div className="grid gap-2">
        <h3>Circuit for qubit {selected + 1}</h3>
        <pre
          className="min-h-32 overflow-x-auto bg-paper p-5 [font-family:Consolas,monospace] leading-tight"
          tabIndex={0}
        >
          {drawing || "Drawing…"}
        </pre>
        <p className="text-sm text-ink-soft">
          X sets the bit to 1. H switches to the X basis. M measures: c_0 is
          Bob&apos;s result and c_1 is Eve&apos;s. I is the channel, where noise
          happens.
        </p>
      </div>

      <Choice
        label="Show"
        value={filter}
        onChange={setFilter}
        options={Object.entries(filters).map(([name, { label }]) => ({
          value: name as keyof typeof filters,
          label,
        }))}
      />

      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Qubits"
      >
        <table className="w-full text-left">
          <thead className="border-b-2 border-ink text-sm">
            <tr>
              {[
                "Qubit",
                "Alice bit",
                "Alice basis",
                "Eve basis",
                "Eve bit",
                "Bob basis",
                "Bob bit",
                "Result",
              ].map((name) => (
                <th key={name} scope="col" className="px-3 py-2 font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {matching.slice(0, VISIBLE).map(({ row, index }) => (
              <tr
                key={index}
                className={`border-b border-paper ${index === selected ? "bg-paper" : ""}`}
              >
                <td className="px-3 py-1.5">
                  <button
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => setSelected(index)}
                    className="link cursor-pointer px-1 py-1 font-mono"
                  >
                    {index + 1}
                  </button>
                </td>
                <td className="px-3">{row.alice_bit}</td>
                <td className="px-3">{row.alice_basis}</td>
                <td className="px-3">{row.eve_basis ?? "–"}</td>
                <td className="px-3">{row.eve_bit ?? "–"}</td>
                <td className="px-3">{row.bob_basis}</td>
                <td className="px-3">{row.bob_bit}</td>
                <td
                  className={`px-3 ${outcome(row) === "Keep, error" ? "font-bold text-mail-red" : row.kept ? "" : "text-ink-soft"}`}
                >
                  {outcome(row)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink-soft">
        {matching.length
          ? `Showing ${Math.min(VISIBLE, matching.length)} of ${matching.length.toLocaleString("en-US")}`
          : "No qubits match this filter in this run."}
      </p>
    </section>
  );
}