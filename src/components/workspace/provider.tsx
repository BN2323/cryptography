"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { simulate, type Settings, type Simulation } from "@/lib/bb84/protocol";
import { distill, type Exchange } from "@/lib/security/exchange";
import { createDemoRun, type DemoScenario } from "@/lib/bb84/demo";

type Run = { simulation: Simulation; exchange: Exchange; scenario?: DemoScenario };
const defaultSettings: Settings = { count: 1024, intercept: false, noise: false };
const Context = createContext<{
  settings: Settings; setSettings: (settings: Settings) => void;
  run: Run | null; start: () => void; startDemo: (scenario: DemoScenario) => void; reset: () => void;
} | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [run, setRun] = useState<Run | null>(null);
  function start() {
    const simulation = simulate(settings);
    setRun({ simulation, exchange: distill(simulation.sifted) });
  }
  function startDemo(scenario: DemoScenario) {
    const demo = createDemoRun(scenario);
    setSettings(demo.simulation.settings);
    setRun(demo);
  }
  function reset() {
    setRun(null);
    setSettings(defaultSettings);
  }
  return <Context.Provider value={{ settings, setSettings, run, start, startDemo, reset }}>{children}</Context.Provider>;
}

export function useWorkspace() {
  const context = useContext(Context);
  if (!context) throw new Error("Workspace provider is required.");
  return context;
}
