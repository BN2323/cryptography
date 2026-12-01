import Link from "next/link";
import { FlaskConical, LockKeyhole, Radio, ShieldCheck } from "lucide-react";
import { ChannelIllustration } from "@/components/workspace/channel-illustration";

const modules = [
  { title: "Quantum Lab", text: "Prepare states, apply a Hadamard gate, and see how measurement changes a qubit.", href: "/quantum-lab/", icon: FlaskConical },
  { title: "BB84 Simulation", text: "Follow individual qubits from Alice to Bob and see which bits survive basis sifting.", href: "/simulation/", icon: Radio },
  { title: "Security Analysis", text: "Inspect the QBER sample, Cascade reconciliation, and privacy amplification.", href: "/security/", icon: ShieldCheck },
  { title: "Secure Messaging", text: "Send an AES-GCM packet and see what happens when its ciphertext is changed.", href: "/messaging/", icon: LockKeyhole },
];

export default function Dashboard() {
  return <>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">QUANTUM CRYPTOGRAPHY LAB</p>
        <h1>From qubits to<br />encrypted messages.</h1>
        <p>Follow a BB84 exchange from state preparation to privacy amplification, then send a message with real AES-GCM encryption.</p>
        <div className="actions"><Link className="button primary" href="/simulation/">Start BB84 simulation</Link><Link className="button ghost" href="/quantum-lab/">Explore Quantum Lab</Link></div>
      </div>
      <ChannelIllustration />
    </section>
    <section className="modules-section"><div className="section-heading"><h2>Explore the workflow</h2></div>
      <div className="module-grid">{modules.map(({ title, text, href, icon: Icon }) => (
        <Link className="module-card" href={href} key={href}><span className="tile-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></Link>
      ))}</div>
    </section>
  </>;
}
