// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/app/layout.tsx

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Photons } from "@/components/channel";
import { Nav } from "@/components/nav";
import { SessionProvider } from "@/components/session";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantum Courier",
  description: "Can Eve hide inside quantum noise? BB84 simulated with Qiskit.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <Photons spacing={26000} className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-25" />
          <Nav />
          <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:py-14">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
