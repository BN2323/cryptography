"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Atom, UserRound } from "lucide-react";

export function ChannelIllustration() {
  const reducedMotion = useReducedMotion();
  return <div className="channel-art" role="img" aria-label="Alice and Bob exchange qubits over a simulated quantum channel">
    <div className="orbit"><Atom size={112} strokeWidth={0.9} /></div>
    <div className="station station-left"><UserRound size={20} />Alice</div>
    <div className="station station-right"><UserRound size={20} />Bob</div>
    <motion.span className="qubit-label ket-one" animate={reducedMotion ? undefined : { y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }}>|0⟩</motion.span>
    <motion.span className="qubit-label ket-two" animate={reducedMotion ? undefined : { y: [0, 6, 0] }} transition={{ duration: 3.7, repeat: Infinity }}>|+⟩</motion.span>
    <span className="art-caption">SIMULATED QUANTUM CHANNEL</span>
  </div>;
}
