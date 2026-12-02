"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { demoScenarios, type DemoScenario } from "@/lib/bb84/demo";
import { useWorkspace } from "./provider";

const stops: { scenario: DemoScenario; destination: string; cue: string }[] = [
  { scenario: "ideal", destination: "/simulation/", cue: "Show one qubit, then send and tamper with a message." },
  { scenario: "noise", destination: "/security/", cue: "Open a Cascade correction and show which bit Bob flips." },
  { scenario: "eve", destination: "/security/", cue: "Show the public error sample and why the exchange stops." },
];

function useOpenScenario() {
  const router = useRouter();
  const { startDemo } = useWorkspace();
  return (scenario: DemoScenario, destination: string) => {
    startDemo(scenario);
    router.push(destination);
  };
}

export function StartIdealExchange() {
  const openScenario = useOpenScenario();
  return <button type="button" className="button primary" onClick={() => openScenario("ideal", "/simulation/")}>Start BB84 exchange</button>;
}

export function DemoControls() {
  const openScenario = useOpenScenario();
  return <section className="demo-section" id="guided-demo" aria-labelledby="demo-title">
    <div className="section-heading"><div><h2 id="demo-title">BB84 scenarios</h2><p>Compare an ideal BB84 exchange, a noisy channel, and an intercept-resend attack.</p></div></div>
    <ol className="demo-stops">
      {stops.map(({ scenario, destination, cue }, index) => (
        <li key={scenario}><span className="demo-index" aria-hidden="true">0{index + 1}</span>
          <button type="button" className="demo-stop" onClick={() => openScenario(scenario, destination)}>
            <strong>{demoScenarios[scenario].label}</strong><span>{cue}</span><span className="run-label" aria-hidden="true">Run</span>
          </button>
        </li>
      ))}
    </ol>
    <p className="scope-note">These runs use fixed seeds for teaching. <Link href="/simulation/">Run your own exchange</Link> for fresh randomness.</p>
  </section>;
}

export function DemoTrail({ path }: { path: string }) {
  const { run } = useWorkspace();
  if (!run?.scenario) return null;
  const steps = [
    { href: "/simulation/", label: "Inspect the circuit" },
    { href: "/security/", label: "Review the key" },
    ...(run.exchange.status === "ready" ? [{ href: "/messaging/", label: "Send a message" }] : []),
  ];
  return <nav className="demo-trail" aria-label="Current demo run">
    <strong>{demoScenarios[run.scenario].label}</strong>
    {steps.map(step => <Link key={step.href} href={step.href} aria-current={path.replace(/\/$/, "") === step.href.slice(0, -1) ? "step" : undefined}>{step.label}</Link>)}
    <Link href="/#guided-demo">Choose another run</Link>
  </nav>;
}
