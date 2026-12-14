import type { Metadata } from "next";
import type { ReactNode } from "react";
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
          <Nav />
          <main className="mx-auto grid max-w-5xl gap-6 px-5 py-8">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
