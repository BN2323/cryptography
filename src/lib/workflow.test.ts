import { describe, expect, it } from "vitest";
import { simulate } from "./bb84/protocol";
import { createDemoRun } from "./bb84/demo";
import { decryptMessage, encryptMessage } from "./encryption/message";
import { blochVector, encode, hadamard, measure, probabilityOne, states } from "./quantum/qubit";
import { distill, toeplitz } from "./security/exchange";

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe("Quantum Courier", () => {
  it("runs the guided examples reproducibly with their intended outcomes", () => {
    const ideal = createDemoRun("ideal");
    expect(ideal.exchange.status).toBe("ready");
    expect(ideal.simulation.rows.some(row => row.aliceBit === 1 && row.aliceBasis === "X" && row.bobBasis === "X")).toBe(true);
    const noise = createDemoRun("noise");
    expect(noise.exchange.status).toBe("ready");
    expect("corrections" in noise.exchange && noise.exchange.corrections.length).toBeGreaterThan(0);
    expect(createDemoRun("eve").exchange.status).toBe("sample");
    expect(createDemoRun("ideal")).toEqual(ideal);
  });

  it("transforms complex amplitudes and collapses to a basis state", () => {
    expect(probabilityOne(states["+i"], "Z")).toBe(0.5);
    expect(probabilityOne(states["+i"], "X")).toBe(0.5);
    expect(probabilityOne(hadamard(states["0"]), "X")).toBe(0);
    expect(measure(states["−"], "Z", () => 0.2).collapsed).toEqual(encode(1, "Z"));
  });

  it("maps computational, diagonal, and complex states to their Bloch axes", () => {
    expect(blochVector(states["0"])).toEqual([0, 0, 1]);
    expect(blochVector(states["1"])).toEqual([0, 0, -1]);
    expect(blochVector(hadamard(states["0"]))[0]).toBeCloseTo(1);
    expect(blochVector(states["−"])[0]).toBeCloseTo(-1);
    expect(blochVector(states["+i"])[1]).toBeCloseTo(1);
    expect(blochVector(hadamard(states["+i"]))[1]).toBeCloseTo(-1);
  });

  it("matches the QBER model and blocks full interception", () => {
    const attacked = simulate({ count: 2048, intercept: true, noise: false }, seeded(84));
    expect(attacked.qber).toBeCloseTo(0.25, 1);
    expect(distill(attacked.sifted, seeded(50)).status).toBe("sample");
    expect(distill(attacked.sifted.slice(0, 20), seeded(50)).status).toBe("insufficient");
  });

  it("corrects noisy data and uses separate Toeplitz outputs", () => {
    const noisy = simulate({ count: 2048, intercept: false, noise: true }, seeded(84));
    const exchange = distill(noisy.sifted, seeded(1));
    expect(exchange.status).toBe("ready");
    if (exchange.status !== "ready") return;
    expect(exchange.publicBits).toHaveLength(64);
    expect(exchange.rounds.some(round => round.corrected > 0)).toBe(true);
    expect(exchange.corrections.length).toBeGreaterThan(0);
    for (const correction of exchange.corrections) {
      expect(correction.block.alice).not.toBe(correction.block.bob);
      const signal = noisy.rows[correction.position - 1];
      expect(correction.before).toBe(signal.bobBit);
      expect(correction.after).toBe(signal.aliceBit);
      for (const { left, follow } of correction.splits) {
        expect(follow).toBe(left.alice === left.bob ? "Right" : "Left");
      }
    }
    expect(exchange.alice).toHaveLength(256);
    expect(exchange.alice).toEqual(exchange.bob);
    expect(toeplitz([1, 0, 1], [1, 0, 0, 1], 2)).toEqual([1, 1]);
  });

  it("derives matching AES keys and rejects packet tampering", async () => {
    const ideal = simulate({ count: 1024, intercept: false, noise: false }, seeded(84));
    const exchange = distill(ideal.sifted, seeded(50));
    expect(ideal.qber).toBe(0);
    expect(exchange.status).toBe("ready");
    if (exchange.status !== "ready") return;
    const packet = await encryptMessage(exchange.alice, "Hello Bob 🔐");
    expect(await decryptMessage(exchange.bob, packet)).toBe("Hello Bob 🔐");
    const tampered = packet.ciphertext.slice();
    tampered[0] ^= 1;
    await expect(decryptMessage(exchange.bob, { ...packet, ciphertext: tampered })).rejects.toThrow();
  });
});
