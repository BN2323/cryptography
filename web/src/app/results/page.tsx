import Image from "next/image";

// The team writes `meaning` in its own words. An empty one shows a reminder on the page.
const graphs = [
  {
    title: "How many errors does Eve cause?",
    file: "graph1_error_rate.png", width: 1600, height: 1000,
    alt: "Line graph. The error rate rises in a straight line as Eve intercepts more qubits, from 0% to 25% without noise and from 5% to 27.5% with 5% noise.",
    shows: "Lines are the formula and markers are our Qiskit runs, with 20,000 qubits per marker.",
    meaning: "",
  },
  {
    title: "How often do Alice and Bob abort?",
    file: "graph2_aborts.png", width: 2200, height: 1000,
    alt: "Two line graphs of aborted runs against the number of bits compared, for cutoffs of 8% and 11%, with no Eve and with Eve intercepting 20%, 40% and 100%.",
    shows: "Each marker is 300 runs of 1,024 qubits with 5% noise. With no Eve, every abort is a false alarm.",
    meaning: "",
  },
  {
    title: "How much safe key is left?",
    file: "graph3_safe_key.png", width: 1600, height: 1000,
    alt: "Line graph. The share of bits that can become safe key falls from almost 100% with no errors to zero at about 10 to 11% errors. Our result stays below the ideal limit.",
    shows: "The ideal limit is for very long keys. Each of our markers is the average of 20 runs of 4,000 qubits.",
    meaning: "",
  },
];

export default function ResultsPage() {
  return (
    <>
      <div className="grid gap-2">
        <h1>Results</h1>
        <p className="max-w-2xl text-lg">We ran these experiments before the demo, using the same Qiskit code as the Run BB84 page.</p>
      </div>
      {graphs.map(({ title, file, width, height, alt, shows, meaning }) => (
        <section key={file} className="sheet grid gap-5">
          <h2>{title}</h2>
          <Image src={`/results/${file}`} width={width} height={height} alt={alt} unoptimized className="h-auto w-full max-w-3xl" />
          <p className="max-w-2xl text-ink-soft">{shows}</p>
          {meaning
            ? <p className="max-w-2xl"><strong>What it means: </strong>{meaning}</p>
            : <p className="w-fit border-2 border-dashed border-mail-red px-4 py-2 font-medium text-mail-red">To do: the team explains this graph here.</p>}
        </section>
      ))}
    </>
  );
}
