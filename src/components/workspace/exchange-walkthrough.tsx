import type { Simulation } from "@/lib/bb84/protocol";
import { CUTOFF, KEY_SIZE, type Exchange } from "@/lib/security/exchange";
import { ProcessWalkthrough } from "./process-walkthrough";

export function SignalWalkthrough({ row }: { row: Simulation["rows"][number] }) {
  const state = row.aliceBasis === "Z" ? `|${row.aliceBit}⟩` : row.aliceBit ? "|−⟩" : "|+⟩";
  const channel = row.eve
    ? `Eve measured in ${row.eve.basis}, got ${row.eve.bit}, and prepared a fresh qubit in that basis.`
    : "Alice’s qubit traveled to Bob without interception.";
  return <ProcessWalkthrough title="Follow this signal" steps={[
    { label: "Prepare", detail: `Alice encoded bit ${row.aliceBit} in ${row.aliceBasis} and sent ${state}.` },
    { label: "Transmit", detail: `${channel}${row.noise ? " A simulated Pauli Y error then changed the state." : ""}` },
    { label: "Measure", detail: `Bob chose ${row.bobBasis}. His chance of reading 1 was ${(100 * row.probability).toFixed(1)}%. He recorded ${row.bobBit}.` },
    { label: "Sift", detail: row.kept
      ? `Both chose ${row.aliceBasis}, so this position is kept. Their bits ${row.aliceBit === row.bobBit ? "agree" : "disagree"}.`
      : `Alice used ${row.aliceBasis} and Bob used ${row.bobBasis}. The position is discarded even if their bits happen to agree.` },
  ]} />;
}

export function ExchangeWalkthrough({ simulation, exchange }: { simulation: Simulation; exchange: Exchange }) {
  const steps = [{
    label: "Sift",
    detail: `Matching bases kept ${simulation.sifted.length} of ${simulation.rows.length} signals.`,
  }];
  if ("publicBits" in exchange) {
    const size = exchange.publicBits.length;
    const qber = (100 * exchange.errors / size).toFixed(1);
    steps.push({
      label: "Sample",
      detail: `Alice and Bob reveal and discard ${size} bits. ${exchange.errors} disagree, giving a sample QBER of ${qber}%.${exchange.status === "sample" ? ` That exceeds the ${CUTOFF}% cutoff, so the exchange stops.` : ""}`,
    });
  }
  if ("rounds" in exchange) {
    const corrected = exchange.rounds.reduce((total, round) => total + round.corrected, 0);
    steps.push({
      label: "Reconcile",
      detail: `Cascade made ${exchange.checks} parity queries and Bob flipped ${corrected} bits across four passes.${exchange.status === "agreement" ? " Disagreements remained, so the exchange stopped." : ""}`,
    });
  }
  if (exchange.status === "ready") {
    steps.push({
      label: "Compress",
      detail: `A shared Toeplitz hash compressed ${exchange.remaining} reconciled bits into ${KEY_SIZE} matching bits for messaging.`,
    });
  }
  return <ProcessWalkthrough title="Follow the key material" steps={steps} />;
}
