import type { Metadata } from "next";
import { WorkspaceProvider } from "@/components/workspace/provider";
import { WorkspaceShell } from "@/components/workspace/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantum Courier",
  description: "An interactive BB84 and encrypted messaging lab",
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><WorkspaceProvider><WorkspaceShell>{children}</WorkspaceShell></WorkspaceProvider></body></html>;
}
