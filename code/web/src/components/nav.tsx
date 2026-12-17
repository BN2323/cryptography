// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/components/nav.tsx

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
    <header className="relative bg-white">
      <div className="airmail h-2.5" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3">
        <span className="font-mono text-xl font-bold">Quantum Courier</span>
        <nav className="-mx-2 flex flex-wrap">
          {pages.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className="border-b-3 border-transparent px-2 py-2 hover:border-ink/30 aria-[current=page]:border-mail-red aria-[current=page]:font-bold sm:px-3">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
