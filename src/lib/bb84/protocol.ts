import { channelError, encode, measure, secureRandom, type Basis, type Bit } from "../quantum/qubit";

export type Settings = { count: number; intercept: boolean; noise: boolean };

export function simulate(settings: Settings, random = secureRandom) {
  const randomBit = () => Number(random() < 0.5) as Bit;
  const randomBasis = (): Basis => randomBit() ? "X" : "Z";
  const rows = Array.from({ length: settings.count }, (_, index) => {
    const aliceBasis = randomBasis();
    const aliceBit = randomBit();
    const state = encode(aliceBit, aliceBasis);
    let received = state;
    let eve = null;
    if (settings.intercept) {
      const basis = randomBasis();
      const { bit, collapsed } = measure(state, basis, random);
      eve = { basis, bit };
      received = collapsed;
    }
    const noise = settings.noise && random() < 0.05;
    if (noise) received = channelError(received);
    const bobBasis = randomBasis();
    const bob = measure(received, bobBasis, random);
    return {
      position: index + 1, aliceBasis, aliceBit, state, eve, noise, bobBasis,
      bobBit: bob.bit, probability: bob.probability, kept: aliceBasis === bobBasis,
    };
  });
  const sifted = rows.filter(row => row.kept);
  const errors = sifted.filter(row => row.aliceBit !== row.bobBit).length;
  return { settings, rows, sifted, qber: sifted.length ? errors / sifted.length : null };
}

export type Simulation = ReturnType<typeof simulate>;
