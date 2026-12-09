"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Atom, ChartNoAxesColumn, CircleCheck, CircleMinus, FlaskConical, LayoutDashboard, LockKeyhole, Radio, RotateCcw, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useWorkspace } from "./provider";
import { DemoTrail } from "./demo-controls";
import { ThemeToggle } from "./theme-toggle";

const pages = [
  { path: "/", title: "Dashboard", icon: LayoutDashboard },
  { path: "/quantum-lab/", title: "Quantum Lab", icon: FlaskConical },
  { path: "/simulation/", title: "BB84 Simulation", icon: Radio },
  { path: "/security/", title: "Security Analysis", icon: ShieldCheck },
  { path: "/messaging/", title: "Secure Messaging", icon: LockKeyhole },
  { path: "/evaluation/", title: "Evaluation Lab", icon: ChartNoAxesColumn },
];

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { run, reset } = useWorkspace();
  const active = pages.find(page => page.path.replace(/\/$/, "") === path.replace(/\/$/, ""));
  const ready = run?.exchange.status === "ready";
  return <div className="shell">
    <a className="sr-only focus:not-sr-only skip-link" href="#main-content">Skip to main content</a>
    <aside className="rail">
      <Link className="brand" href="/"><span className="brand-mark"><Atom size={23} /></span><span>Quantum Courier<small>BB84 SIMULATOR</small></span></Link>
      <nav aria-label="Workspace">{pages.map(({ path: href, title, icon: Icon }) => (
        <Link key={href} href={href} aria-current={active?.path === href ? "page" : undefined}><Icon size={18} aria-hidden="true" />{title}</Link>
      ))}</nav>
      <div className="rail-foot"><Activity size={16} aria-hidden="true" /> Runs in your browser</div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="topbar-location">
          {active && <span className="topbar-symbol"><active.icon size={19} aria-hidden="true" /></span>}
          <span><small>Workspace</small><strong>{active?.title ?? "Quantum Courier"}</strong></span>
        </div>
        <div className="topbar-actions">
          <span className="session" data-state={run ? ready ? "ready" : "blocked" : "idle"} role="status">
            {run ? ready ? <CircleCheck size={15} aria-hidden="true" /> : <CircleMinus size={15} aria-hidden="true" /> : <Radio size={15} aria-hidden="true" />}
            {run ? ready ? "Key ready" : "Exchange blocked" : "No active exchange"}
          </span>
          {run && <button type="button" className="quiet session-reset" onClick={reset}><RotateCcw size={15} aria-hidden="true" />Reset session</button>}
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="content"><DemoTrail path={path} />{children}</main>
    </div>
  </div>;
}
