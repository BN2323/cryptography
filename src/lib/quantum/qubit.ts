export type Complex = readonly [real: number, imaginary: number];
export type Qubit = readonly [Complex, Complex];
export type Basis = "Z" | "X";
export type Bit = 0 | 1;
export type BlochVector = readonly [x: number, y: number, z: number];

export function blochVector([[ar, ai], [br, bi]]: Qubit): BlochVector {
  return [
    2 * (ar * br + ai * bi),
    2 * (ar * bi - ai * br),
    ar ** 2 + ai ** 2 - br ** 2 - bi ** 2,
  ];
}

export const states = {
  "0": [[1, 0], [0, 0]],
  "1": [[0, 0], [1, 0]],
  "+": [[Math.SQRT1_2, 0], [Math.SQRT1_2, 0]],
  "−": [[Math.SQRT1_2, 0], [-Math.SQRT1_2, 0]],
  "+i": [[Math.SQRT1_2, 0], [0, Math.SQRT1_2]],
} as const satisfies Record<string, Qubit>;

export function hadamard([a, b]: Qubit): Qubit {
  return [
    [(a[0] + b[0]) * Math.SQRT1_2, (a[1] + b[1]) * Math.SQRT1_2],
    [(a[0] - b[0]) * Math.SQRT1_2, (a[1] - b[1]) * Math.SQRT1_2],
  ];
}

export function encode(bit: Bit, basis: Basis): Qubit {
  return basis === "Z" ? states[bit] : hadamard(states[bit]);
}

export function probabilityOne(state: Qubit, basis: Basis) {
  const [, [real, imaginary]] = basis === "X" ? hadamard(state) : state;
  return Math.max(0, Math.min(1, Number((real ** 2 + imaginary ** 2).toFixed(14))));
}

export function measure(state: Qubit, basis: Basis, random: () => number) {
  const probability = probabilityOne(state, basis);
  const bit = Number(random() < probability) as Bit;
  return { bit, probability, collapsed: encode(bit, basis) };
}

export function channelError([a, b]: Qubit): Qubit {
  return [[-b[0], -b[1]], a];
}

export function secureRandom() {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
}
