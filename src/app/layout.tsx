import type { Metadata } from "next";
import { WorkspaceProvider } from "@/components/workspace/provider";
import { WorkspaceShell } from "@/components/workspace/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantum Courier | BB84 and Encrypted Messaging Simulator",
  description: "An interactive BB84 and encrypted messaging lab",
};

const initializeTheme = `(() => {
  let stored;
  try { stored = localStorage.getItem("quantum-courier-theme"); } catch {}
  document.documentElement.dataset.theme = stored === "dark" || stored === "light"
    ? stored
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
})();`;

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
    <body><WorkspaceProvider><WorkspaceShell>{children}</WorkspaceShell></WorkspaceProvider></body>
  </html>;
}
