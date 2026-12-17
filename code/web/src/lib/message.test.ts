// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/lib/message.test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Bit } from "./cascade.ts";
import { decrypt, encrypt } from "./message.ts";

const key = Array.from({ length: 256 }, (_, index) => (index % 3 ? 1 : 0) as Bit);

test("Bob reads the message when his key matches", async () => {
  assert.equal(await decrypt(key, await encrypt(key, "Hello Bob សួស្តី")), "Hello Bob សួស្តី");
});

test("one wrong key bit is enough to fail", async () => {
  const wrong = [...key];
  wrong[0] = wrong[0] ? 0 : 1;
  await assert.rejects(decrypt(wrong, await encrypt(key, "Hello Bob")));
});

test("the same message looks different each time", async () => {
  const [first, second] = [await encrypt(key, "Hello Bob"), await encrypt(key, "Hello Bob")];
  assert.notDeepEqual(first.ciphertext, second.ciphertext);
});
