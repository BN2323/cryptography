"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Atom, FlaskConical, LayoutDashboard, LockKeyhole, Radio, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useWorkspace } from "./provider";

const pages = [
  { path: "/", title: "Dashboard", icon: LayoutDashboard },
  { path: "/quantum-lab/", title: "Quantum Lab", icon: FlaskConical },
  { path: "/simulation/", title: "BB84 Simulation", icon: Radio },
  { path: "/security/", title: "Security Analysis", icon: ShieldCheck },
  { path: "/messaging/", title: "Secure Messaging", icon: LockKeyhole },
];

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { run, reset } = useWorkspace();
  const active = pages.find(page => page.path.replace(/\/$/, "") === path.replace(/\/$/, ""));
  return <div className="shell">
    <a className="sr-only focus:not-sr-only skip-link" href="#main-content">Skip to main content</a>
    <aside className="rail">
      <Link className="brand" href="/"><span className="brand-mark"><Atom size={23} /></span><span>Quantum Courier<small>BB84 WORKBENCH</small></span></Link>
      <nav aria-label="Workspace">{pages.map(({ path: href, title, icon: Icon }) => (
        <Link key={href} href={href} aria-current={active?.path === href ? "page" : undefined}><Icon size={19} />{title}</Link>
      ))}</nav>
      <div className="rail-foot"><Activity size={17} /> Local simulation</div>
    </aside>
    <div className="workspace">
      <header className="topbar"><span>Workspace <span className="divider">/</span> <strong>{active?.title}</strong></span>
        {run ? <button className="quiet" onClick={reset}>Reset session</button> : <span className="session">No active exchange</span>}
      </header>
      <main id="main-content" className="content">{children}</main>
    </div>
  </div>;
}
