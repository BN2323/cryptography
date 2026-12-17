// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/components/channel.tsx

"use client";

import { useEffect, useRef } from "react";

type Photon = { x: number; y: number; speed: number; angle: number; noiseAt: number; touched: boolean; passedEve: boolean };

const INK = "#1f4fa3";
const EVE = "#c92a3a";
const ANGLES = [0, 45, 90, 135]; // Z basis: 90 (bit 0) and 0 (bit 1). X basis: 45 (bit 0) and 135 (bit 1).
const pick = (angles: number[]) => angles[Math.floor(Math.random() * angles.length)];
const sameBasis = (a: number, b: number) => (a - b) % 90 === 0;

/**
 * Photons flying from Alice (left) to Bob (right). Each line is a polarization.
 * Eve sits in the middle. This is an illustration, separate from the Qiskit run.
 */
export function Photons({ eve = 0, noise = 0, fast = false, spacing = 5200, className = "" }: {
  eve?: number; noise?: number; fast?: boolean; spacing?: number; className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ eve, noise, fast });
  useEffect(() => { settings.current = { eve, noise, fast }; }, [eve, noise, fast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let photons: Photon[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const launch = (x: number): Photon => ({
      x, y: 16 + Math.random() * Math.max(0, height - 32), speed: 70 + Math.random() * 70, angle: pick(ANGLES),
      noiseAt: Math.random() < (2 * settings.current.noise) / 100 ? width * (0.55 + Math.random() * 0.35) : Infinity,
      touched: false, passedEve: false,
    });

    function move(photon: Photon, distance: number) {
      photon.x += distance;
      if (!photon.passedEve && photon.x > width / 2) {
        photon.passedEve = true;
        if (Math.random() * 100 < settings.current.eve) {
          const eveBasis = pick([0, 45]);
          if (!sameBasis(photon.angle, eveBasis)) photon.angle = pick([eveBasis, eveBasis + 90]);
          photon.touched = true;
        }
      }
      if (photon.x > photon.noiseAt) {
        photon.angle = pick(ANGLES);
        photon.noiseAt = Infinity;
      }
    }

    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      for (const { x, y, angle, touched, speed } of photons) {
        context.strokeStyle = touched ? EVE : INK;
        context.globalAlpha = 0.25;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x - speed * 0.45, y);
        context.lineTo(x - 14, y);
        context.stroke();
        const radians = (-angle * Math.PI) / 180;
        context.globalAlpha = 1;
        context.lineWidth = 3.5;
        context.beginPath();
        context.moveTo(x - 10 * Math.cos(radians), y - 10 * Math.sin(radians));
        context.lineTo(x + 10 * Math.cos(radians), y + 10 * Math.sin(radians));
        context.stroke();
      }
    }

    function tick(time: number) {
      const seconds = Math.min(0.05, (time - last) / 1000);
      last = time;
      photons = photons.map(photon => {
        move(photon, photon.speed * seconds * (settings.current.fast ? 5 : 1));
        return photon.x > width + 60 ? launch(-20) : photon;
      });
      draw();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (!canvas || !context) return;
      ({ width, height } = canvas.getBoundingClientRect());
      const scale = devicePixelRatio || 1;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(120, Math.round((width * height) / spacing));
      photons = Array.from({ length: count }, () => {
        const target = Math.random() * width;
        const photon = launch(0);
        move(photon, target);
        return photon;
      });
      if (still.matches) draw();
      else { last = performance.now(); frame = requestAnimationFrame(tick); }
    }

    const observer = new ResizeObserver(start);
    observer.observe(canvas);
    still.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      still.removeEventListener("change", start);
    };
  }, [spacing]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

export function Channel({ eve, noise, busy }: { eve: number; noise: number; busy: boolean }) {
  return (
    <figure className="grid gap-3">
      <div className="relative h-44 border-y-2 border-ink bg-white">
        <Photons eve={eve} noise={noise} fast={busy} spacing={4200} className="absolute inset-0 h-full w-full" />
        <div className={`absolute inset-y-0 left-1/2 border-l-2 border-dashed ${eve ? "border-mail-red" : "border-ink/25"}`} />
        <span className="station left-0 bg-mail-blue">Alice</span>
        <span className={`station left-1/2 -translate-x-1/2 ${eve ? "bg-mail-red" : "bg-slate-500"}`}>{eve ? `Eve ${eve}%` : "No Eve"}</span>
        <span className="station right-0 bg-mail-blue">Bob</span>
      </div>
      <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-soft">
        <span>Each line is a photon&apos;s polarization.</span>
        <span><b className="font-mono">|</b> and <b className="font-mono">—</b> are 0 and 1 in the Z basis.</span>
        <span><b className="font-mono">/</b> and <b className="font-mono">\</b> are 0 and 1 in the X basis.</span>
        <span className="text-mail-red">Red photons were read by Eve.</span>
      </figcaption>
    </figure>
  );
}
