"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/", label: "Run BB84" },
  { href: "/message", label: "Send a message" },
  { href: "/results", label: "Results" },
];

export function Nav() {
  const path = usePathname();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3">
        <span className="text-lg font-semibold">Quantum Courier</span>
        <nav className="flex flex-wrap gap-1">
          {pages.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100 aria-[current=page]:bg-blue-50 aria-[current=page]:font-medium aria-[current=page]:text-blue-800">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
