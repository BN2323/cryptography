import Link from "next/link";
import { DemoControls, StartIdealExchange } from "@/components/workspace/demo-controls";
import { DashboardCircuit } from "@/components/workspace/dashboard-circuit";

export default function Dashboard() {
  return <>
    <section className="lab-masthead">
      <div className="lab-intro">
        <h1>From a qubit<br />to a message.</h1>
        <p>Follow one BB84 signal, see how Alice and Bob check their key, then send a message with AES-GCM.</p>
        <div className="actions"><StartIdealExchange /><Link className="button quiet" href="/quantum-lab/">Open Quantum Lab</Link></div>
      </div>
      <DashboardCircuit />
    </section>
    <DemoControls />
  </>;
}
