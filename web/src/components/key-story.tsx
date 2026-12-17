// STUDY COPY for Try Bunheng. Read it, do not commit it. The real file is cryptography/web/src/components/key-story.tsx

import type { Run } from "@/components/session";
import type { CascadeExample } from "@/lib/cascade";

type Summary = Extract<Run["key"], { bitsBefore: number }>;
type Ready = Extract<Run["key"], { status: "ready" }>;

const count = (value: number) => value.toLocaleString("en-US");

/** Bars that show how many bits survive each stage. */
export function BitFunnel({ run: { exchange, key } }: { run: Run }) {
  const stages = [
    { label: "Qubits sent", bits: exchange.rows.length },
    { label: "Same basis", bits: exchange.kept },
  ];
  if ("bitsBefore" in key) stages.push({ label: "Left after the public check", bits: key.bitsBefore }, { label: "Can become safe key", bits: Math.max(0, key.safeLength) });
  if (key.status === "ready") stages.push({ label: "Final AES key", bits: key.aliceKey.length });
  return (
    <ol className="grid gap-3">
      {stages.map(({ label, bits }) => (
        <li key={label} className="grid gap-1">
          <span className="flex justify-between gap-4"><span>{label}</span><strong className="font-mono">{count(bits)}</strong></span>
          <span className="h-3 bg-paper" aria-hidden="true"><span className="grow-bar block h-full bg-mail-blue" style={{ width: `${(100 * bits) / exchange.rows.length}%` }} /></span>
        </li>
      ))}
    </ol>
  );
}

export function KeyStory({ summary }: { summary: Summary }) {
  return (
    <section className="sheet grid gap-10">
      <h2>How the key was made</h2>
      <div className="grid gap-4">
        <h3>Cascade fixes the errors</h3>
        <p className="max-w-2xl">Bob had {count(summary.corrected)} wrong {summary.corrected === 1 ? "bit" : "bits"}. Alice and Bob compare only whether a group has an odd or even number of ones. When that differs, they halve the group until one wrong bit is left.</p>
        {summary.cascadeExample ? <CascadeSearch example={summary.cascadeExample} /> : <p className="font-medium">There was nothing to fix in this run.</p>}
      </div>
      <div className="grid gap-4">
        <h3>Toeplitz removes what Eve may know</h3>
        <p className="max-w-2xl">They assume every error came from Eve, and that she heard everything Cascade said in public. That many bits have to go.</p>
        <Budget summary={summary} />
        {summary.status === "ready" ? <Matrix ready={summary} /> : <p className="font-medium">AES needs 256 safe bits, so they stop here.</p>}
      </div>
    </section>
  );
}

function CascadeSearch({ example: { alice, bob, steps, found } }: { example: CascadeExample }) {
  const rows = [...steps.map(step => ({ from: step.start, to: step.end, text: `${step.end - step.start} bits. The left half ${step.leftDiffers ? "differs, so look left" : "matches, so look right"}.` })),
    { from: found, to: found + 1, text: `Found it. Alice has ${alice[found]}, Bob has ${bob[found]}, so Bob flips his bit.` }];
  return (
    <ol className="grid gap-3" aria-label="The first error found in this run">
      {rows.map(({ from, to, text }, row) => (
        <li key={row} className="grid gap-1">
          <span className="text-sm">{text}</span>
          <span className="flex h-5 gap-px" aria-hidden="true">
            {alice.map((_, i) => {
              const last = row === rows.length - 1;
              return <span key={i} className={`flex-1 ${i < from || i >= to ? "bg-paper" : last ? "bg-mail-red" : "bg-mail-blue"}`} />;
            })}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Budget({ summary }: { summary: Summary }) {
  const eveMayKnow = summary.bitsBefore - summary.revealed - summary.safeLength;
  const parts = [
    { sign: "", value: summary.bitsBefore, label: "secret bits" },
    { sign: "−", value: eveMayKnow, label: "Eve may know" },
    { sign: "−", value: summary.revealed, label: "Cascade revealed" },
    { sign: "=", value: summary.safeLength, label: "safe bits" },
  ];
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-4">
      {parts.map(({ sign, value, label }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm text-ink-soft">{label}</dt>
          <dd className="font-mono text-3xl font-bold">{sign && <span className="mr-3 text-ink-soft">{sign}</span>}{count(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

const COLUMNS = 32;
const ROWS = 8;

function Matrix({ ready: { secretBits, seed, aliceKey } }: { ready: Ready }) {
  const cell = (row: number, column: number) => seed[row + secretBits.length - 1 - column];
  const ones = secretBits.filter((bit, column) => bit & cell(0, column)).length;
  return (
    <div className="grid gap-3">
      <p className="max-w-2xl">Each row of a random 0 and 1 grid picks some of the {count(secretBits.length)} bits. An odd number of ones gives 1 and an even number gives 0. Row 1 found {ones} ones, so the first key bit is {aliceKey[0]}. {aliceKey.length} rows make {aliceKey.length} key bits.</p>
      <div className="grid w-full max-w-2xl gap-px" style={{ gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr)) 0.75rem minmax(0, 1.6fr)` }} aria-hidden="true">
        {Array.from({ length: ROWS }, (_, row) => [
          ...Array.from({ length: COLUMNS }, (_, column) => <span key={`${row}-${column}`} className={`aspect-square ${cell(row, column) ? "bg-mail-blue" : "bg-paper"}`} />),
          <span key={`${row}-gap`} />,
          <span key={`${row}-out`} className="grid place-items-center font-mono text-sm leading-none font-bold">{aliceKey[row]}</span>,
        ])}
      </div>
      <p className="text-sm text-ink-soft">The first {ROWS} rows and {COLUMNS} columns of the real grid from this run, with the key bits on the right. The diagonals repeat, which is what makes it a Toeplitz matrix.</p>
    </div>
  );
}
