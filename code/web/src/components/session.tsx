// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/components/session.tsx

"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Exchange } from "@/lib/api";
import type { makeSafeKey } from "@/lib/safe-key";

export type Run = { exchange: Exchange; cutoff: number; key: ReturnType<typeof makeSafeKey> };

const Session = createContext<{ run: Run | null; setRun: (run: Run | null) => void } | null>(null);

/** Keeps the latest run while the user moves between pages. Reloading clears it. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [run, setRun] = useState<Run | null>(null);
  return <Session value={{ run, setRun }}>{children}</Session>;
}

export function useSession() {
  const session = useContext(Session);
  if (!session) throw new Error("useSession needs a SessionProvider.");
  return session;
}
