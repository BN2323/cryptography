export type Basis = "Z" | "X";

export type Settings = { qubits: number; eve_percent: number; noise_percent: number };

export type Row = {
  alice_bit: 0 | 1;
  alice_basis: Basis;
  eve_basis: Basis | null;
  eve_bit: 0 | 1 | null;
  bob_basis: Basis;
  bob_bit: 0 | 1;
  kept: boolean;
};

export type Exchange = { settings: Settings; rows: Row[]; kept: number; true_qber: number | null };

const BACKEND = process.env.NEXT_PUBLIC_BACKEND ?? "http://localhost:8000";

async function request(path: string, body: unknown) {
  let response: Response;
  try {
    response = await fetch(BACKEND + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("The Qiskit backend is not running. Start it on port 8000, then try again.");
  }
  if (!response.ok) throw new Error(`The backend could not finish this request (error ${response.status}).`);
  return response.json();
}

export const runExchange = (settings: Settings): Promise<Exchange> => request("/api/bb84", settings);

export async function drawCircuit({ alice_bit, alice_basis, eve_basis, bob_basis }: Row): Promise<string> {
  return (await request("/api/circuit", { alice_bit, alice_basis, eve_basis, bob_basis })).drawing;
}
