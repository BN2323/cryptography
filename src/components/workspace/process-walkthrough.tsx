"use client";

import { useEffect, useState } from "react";

export type ProcessStep = { label: string; detail: string };

export function ProcessWalkthrough({ title, steps }: { title: string; steps: ProcessStep[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const index = Math.min(active, steps.length - 1);

  useEffect(() => {
    if (!playing || index >= steps.length - 1) return;
    const timer = window.setTimeout(() => {
      const next = index + 1;
      setActive(next);
      if (next === steps.length - 1) setPlaying(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [index, playing, steps.length]);

  return <div className="process-walkthrough" role="group" aria-label={title}>
    <div className="process-heading">
      <h3>{title}</h3>
      {steps.length > 1 && <button type="button" className="quiet" onClick={() => {
        if (!playing && index === steps.length - 1) setActive(0);
        setPlaying(!playing);
      }}>{playing ? "Pause" : index === steps.length - 1 ? "Replay steps" : "Play steps"}</button>}
    </div>
    <ol className="process-stages">
      {steps.map(({ label }, step) => (
        <li key={label}>
          <button type="button" aria-current={step === index ? "step" : undefined} onClick={() => {
            setPlaying(false);
            setActive(step);
          }}>{label}</button>
        </li>
      ))}
    </ol>
    <div aria-live="polite" aria-atomic="true">
      <p className="process-detail" key={index}>{steps[index].detail}</p>
    </div>
  </div>;
}
