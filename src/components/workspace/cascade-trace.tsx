import type { Exchange } from "@/lib/security/exchange";

type Reconciled = Extract<Exchange, { corrections: unknown }>;

export function CascadeTrace({ corrections }: { corrections: Reconciled["corrections"] }) {
  if (corrections.length === 0) {
    return <p className="lab-note">Cascade made no corrections in this run. Try 2,048 qubits with Eve off and 5% channel noise to see a correction if the public sample passes.</p>;
  }

  return <div className="cascade-examples">
    <h3>How Bob found a wrong bit</h3>
    {corrections.map(correction => (
      <details key={correction.pass}>
        <summary>Pass {correction.pass} · Trace the correction at signal {correction.position}</summary>
        <p>The first correction in this pass began with a {correction.block.length}-bit block. Alice’s parity was <strong>{correction.block.alice}</strong> and Bob’s was <strong>{correction.block.bob}</strong>, so at least one bit disagreed.</p>
        {correction.splits.length > 0 && <>
          <p>Cascade checks the left half each time. A mismatch means the left half contains an odd number of differences. If the parities match, the right half contains an odd number.</p>
          <div className="table-scroll"><table>
            <thead><tr><th>Left half size</th><th>Alice parity</th><th>Bob parity</th><th>Search continues in</th></tr></thead>
            <tbody>{correction.splits.map(({ left, follow }, index) => (
              <tr key={index}><td>{left.length}</td><td>{left.alice}</td><td>{left.bob}</td><td>{follow} half</td></tr>
            ))}</tbody>
          </table></div>
        </>}
        <p className="notice">At signal {correction.position}, Bob changes <strong>{correction.before}</strong> to <strong>{correction.after}</strong>.</p>
      </details>
    ))}
  </div>;
}
