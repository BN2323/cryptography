import { KEY_SIZE, type Exchange } from "@/lib/security/exchange";

type Trace = Extract<Exchange, { status: "ready" }>["toeplitzTrace"];

export function ToeplitzVisual({ trace, inputLength }: { trace: Trace; inputLength: number }) {
  const bits = Array.from(trace.inputPreview);
  const mask = Array.from(trace.rowPreview);
  return <figure className="toeplitz-visual">
    <figcaption>Row 1 of the matrix · First {bits.length} of {inputLength} columns</figcaption>
    <p>A 1 in the matrix row keeps the input bit above it. A 0 gives a contribution of 0.</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Preview of the first Toeplitz row">
      <table className="toeplitz-table" aria-label="Input and matrix bits paired by column">
        <thead><tr><th scope="col">Column</th>{bits.map((_, index) =>
          <th key={index} scope="col">{index + 1}</th>
        )}</tr></thead>
        <tbody>
          <tr><th scope="row">Input bit</th>{bits.map((bit, index) =>
            <td key={index} data-selected={mask[index] === "1"}>{bit}</td>
          )}</tr>
          <tr><th scope="row">Matrix bit</th>{mask.map((bit, index) =>
            <td key={index} data-selected={bit === "1"}>{bit}</td>
          )}</tr>
          <tr><th scope="row">Contribution</th>{bits.map((bit, index) =>
            <td key={index} data-selected={mask[index] === "1"}>{mask[index] === "1" ? bit : "0"}</td>
          )}</tr>
        </tbody>
      </table>
    </div>
    <dl className="readouts toeplitz-result" aria-label="Result for the full first row">
      <div><dt>Ones across all {inputLength} columns</dt><dd>{trace.selectedOnes}</dd></div>
      <div><dt>Parity of that count</dt><dd>{trace.selectedOnes % 2 === 0 ? "Even" : "Odd"}</dd></div>
      <div><dt>First output bit</dt><dd>{trace.output}</dd></div>
    </dl>
    <p>XOR gives 0 for an even count and 1 for an odd count. Each of the {KEY_SIZE} matrix rows produces one bit this way. Alice and Bob use the same matrix and matching input bits, so their outputs match.</p>
  </figure>;
}
