// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/lib/message.ts

import type { Bit } from "./cascade.ts";

export type Packet = { nonce: Uint8Array<ArrayBuffer>; ciphertext: Uint8Array<ArrayBuffer> };

/** Use the 256 BB84 key bits directly as the AES-256 key. */
function importKey(bits: Bit[], usage: KeyUsage) {
  if (bits.length !== 256) throw new Error("AES-256 needs a 256-bit key.");
  const bytes = new Uint8Array(32);
  bits.forEach((bit, index) => { bytes[index >> 3] |= bit << (7 - (index % 8)); });
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [usage]);
}

export async function encrypt(aliceKey: Bit[], text: string): Promise<Packet> {
  const nonce = crypto.getRandomValues(new Uint8Array(12)); // must be new for every message
  const key = await importKey(aliceKey, "encrypt");
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, new TextEncoder().encode(text));
  return { nonce, ciphertext: new Uint8Array(ciphertext) };
}

export async function decrypt(bobKey: Bit[], { nonce, ciphertext }: Packet) {
  const key = await importKey(bobKey, "decrypt");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, ciphertext));
}
