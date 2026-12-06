import type { Bit } from "../quantum/qubit";

export const KEY_INFO = "Quantum Courier AES-GCM v1";

async function deriveKey(bits: Bit[], salt: Uint8Array<ArrayBuffer>, usage: KeyUsage) {
  const bytes = new Uint8Array(32);
  bits.forEach((bit, index) => { bytes[index >> 3] |= bit << (7 - index % 8); });
  const material = await crypto.subtle.importKey("raw", bytes, "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt, info: new TextEncoder().encode(KEY_INFO) },
    material, { name: "AES-GCM", length: 256 }, false, [usage],
  );
}

export async function encryptMessage(bits: Bit[], text: string) {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(bits, salt, "encrypt");
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { salt, iv, ciphertext: new Uint8Array(encrypted) };
}

export type Packet = Awaited<ReturnType<typeof encryptMessage>>;

export async function decryptMessage(bits: Bit[], { salt, iv, ciphertext }: Packet) {
  const key = await deriveKey(bits, salt, "decrypt");
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
  return new TextDecoder().decode(plain);
}
