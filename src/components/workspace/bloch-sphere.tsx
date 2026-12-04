"use client";

import { useEffect, useRef } from "react";
import { blochVector, type Basis, type BlochVector, type Qubit } from "@/lib/quantum/qubit";

const size = 360;
const center = size / 2;
const radius = 117;
type Point = readonly [number, number];

const axes = [
  { axis: "Z", unit: [0, 0, 1], positive: "|0⟩", negative: "|1⟩" },
  { axis: "X", unit: [1, 0, 0], positive: "|+⟩", negative: "|−⟩" },
  { axis: "Y", unit: [0, 1, 0], positive: "|+i⟩", negative: "|−i⟩" },
] as const;

function project([x, y, z]: BlochVector, scale = 1): Point {
  return [
    center + radius * scale * (0.8 * x - 0.6 * y),
    center + radius * scale * (0.27 * x + 0.36 * y - Math.sqrt(1 - 0.45 ** 2) * z),
  ];
}

function drawSphere(ctx: CanvasRenderingContext2D, vector: BlochVector, basis: Basis, vectorOpacity: number) {
  function line(points: Point[], color: string, width = 1, dashed = false) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dashed ? [4, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.beginPath();
  ctx.arc(center, center, radius, 0, 2 * Math.PI);
  ctx.fillStyle = "#1e4141";
  ctx.fill();
  ctx.strokeStyle = "#729d93";
  ctx.stroke();

  for (const plane of ["xy", "xz", "yz"]) {
    const points = Array.from({ length: 73 }, (_, index) => {
      const angle = index / 72 * 2 * Math.PI;
      const a = Math.cos(angle);
      const b = Math.sin(angle);
      return project(plane === "xy" ? [a, b, 0] : plane === "xz" ? [a, 0, b] : [0, a, b]);
    });
    line(points, "#67928a", 0.9, true);
  }

  ctx.font = "600 14px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const { axis, unit, positive, negative } of axes) {
    const opposite: BlochVector = [-unit[0], -unit[1], -unit[2]];
    const color = axis === basis ? "#daf0e9" : "#91b9b0";
    line([project(opposite, 1.14), project(unit, 1.14)], color);
    ctx.fillStyle = color;
    ctx.fillText(`+${axis} ${positive}`, ...project(unit, 1.35));
    ctx.fillText(`−${axis} ${negative}`, ...project(opposite, 1.35));
  }

  const tip = project(vector);
  ctx.globalAlpha = vectorOpacity;
  line([[center, center], tip], "#aef4b7", 3);
  const angle = Math.atan2(tip[1] - center, tip[0] - center);
  const arrowSide = (offset: number): Point => [
    tip[0] - 11 * Math.cos(angle + offset),
    tip[1] - 11 * Math.sin(angle + offset),
  ];
  line([arrowSide(-0.5), tip, arrowSide(0.5)], "#aef4b7", 3);
  ctx.beginPath();
  ctx.arc(center, center, 3, 0, 2 * Math.PI);
  ctx.fillStyle = "#aef4b7";
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function BlochSphere({ state, basis }: { state: Qubit; basis: Basis }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const previousState = useRef<BlochVector | null>(null);
  const [x, y, z] = blochVector(state);
  const coordinates = [x, y, z].map(number => (Math.abs(number) < 0.0005 ? 0 : number).toFixed(3));

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const density = Math.max(1, window.devicePixelRatio);
    element.width = size * density;
    element.height = size * density;
    context.setTransform(density, 0, 0, density, 0, 0);
    const vector: BlochVector = [x, y, z];
    const previous = previousState.current;
    previousState.current = vector;
    if (!previous || vector.every((value, axis) => value === previous[axis])
        || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawSphere(context, vector, basis, 1);
      return;
    }
    const started = performance.now();
    let frame: number;
    const animate = (now: number) => {
      const progress = Math.min(1, (now - started) / 260);
      context.clearRect(0, 0, size, size);
      drawSphere(context, vector, basis, 0.42 + 0.58 * progress);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [x, y, z, basis]);

  return <figure className="bloch-figure">
    <figcaption>Bloch sphere</figcaption>
    <canvas ref={canvas} width={size} height={size} role="img"
      aria-label={`Qubit state on the Bloch sphere. X ${coordinates[0]}, Y ${coordinates[1]}, Z ${coordinates[2]}. The ${basis} measurement axis is highlighted.`} />
    <dl className="bloch-coordinates">{["X", "Y", "Z"].map((axis, index) => (
      <div key={axis}><dt>{axis}</dt><dd>{coordinates[index]}</dd></div>
    ))}</dl>
    <p>The green arrow shows the current state. Changing the measurement basis highlights a different axis. Measuring moves the state to one end of that axis.</p>
  </figure>;
}
