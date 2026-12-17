# Ki Arifin: website and the encrypted message

You run the **live demo** and explain how the key is used to send a message.

## Your code
| File | What it is |
|---|---|
| `code/web/src/lib/message.ts` | Encrypt and decrypt with AES-256-GCM |
| `code/web/src/lib/message.test.ts` | Tests for it |
| `code/web/src/app/page.tsx` | The Run page |
| `code/web/src/app/message/page.tsx` | The Send a message page |
| `code/web/src/app/results/page.tsx` | The Results page |
| `code/web/src/components/channel.tsx` | The photon animation |
| `code/web/src/components/controls.tsx` | Sliders and option buttons |
| Other files | Layout, menu, postmark, design (`globals.css`) |

## Walkthrough: `message.ts`
| Code | Meaning |
|---|---|
| `importKey(bits)` | Packs the 256 key bits into 32 bytes for AES-256. |
| `crypto.getRandomValues(new Uint8Array(12))` | The **nonce**: 12 random bytes, new for every message. |
| `crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, ...)` | Alice locks the message with her key. |
| `crypto.subtle.decrypt(...)` | Bob unlocks it with his key. GCM also checks nothing was changed: a wrong key or a changed message makes it fail. |

**AES is classical.** The quantum part is only how Alice and Bob got the same key without sending it.

## Walkthrough: the Run page (`page.tsx`)
| Code | Meaning |
|---|---|
| `useState(...)` | Remembers the slider and option values. |
| `runExchange(...)` | Asks the backend to run BB84 in Qiskit. |
| `makeSafeKey(...)` | Sample, Cascade, Toeplitz (Nevaly's part), in the browser. |
| `setRun(...)` | Saves the result so the message page can use the key. |

On the message page, `if (!key)` blocks it: no safe key, no message.

## Walkthrough: `channel.tsx`
The photons are an **illustration**, not the results. Each photon has an angle (0°, 90°, 45°, 135°). Halfway across, Eve reads a share of them (her slider). Those turn red, and if she guessed the wrong basis their angle changes. The noise slider makes more photons suddenly get a random new angle near Bob. The real results come from Qiskit.

## The demo
1. Eve 0%, noise 2%, Run: KEY SAFE. Send "Hello Bob" and show what Eve sees.
2. Eve 100%, Run: ABORTED. Go to Send a message and show it is blocked.
3. Eve 10%, noise 2%, Run: KEY SAFE. Show "What they cannot see": Eve was there, hidden in the noise.
4. Filter the table to "Errors" and open a few circuits.

Practise until you can do it without thinking. **If the backend is off**, the page says so. Start it with the README steps.

## Try it
1. Do the full demo 3 times.
2. Send a message in Khmer and check it comes back the same.
3. Send the same message twice and compare what Eve sees.

## Practice questions
1. Why is the message page blocked when there is no safe key?
2. Eve copies the encrypted message. Can she read it later?
3. Why does the same message look different each time?
4. What happens if Bob's key has one wrong bit?
5. Is AES quantum?
6. Are the moving photons the real results?

## Your work: what you build and show on your slide
This is what you answer when the teacher asks "what did you do?". You write it yourself. Ask Claude to explain anything, not to write it.

### 1. Feature: "Eve tries a guessed key" on the message page
Files: `web/src/app/message/page.tsx`

After Alice sends, add a button **"Eve tries a guessed key"**. It shows: **"Eve's guessed key does not open it."**
- Make 256 random bits as Eve's key (`Math.random() < 0.5 ? 1 : 0`, 256 times).
- Call `decrypt(eveKey, packet)`. It throws an error with a wrong key, so use `try` and `catch`, and show the message in `catch`.
- Do not put the word "Decrypt" in your button, and do not use `role="status"`: the end-to-end test looks for those.
- Check it: in `web`, run `npm run e2e` with the backend and website running. All 6 checks must pass.
- Commit message idea: `feat: let Eve try a guessed key on the message`

### 2. Test
Add a test to `web/src/lib/message.test.ts`: **if Eve changes one byte of the encrypted message, Bob's decrypt must fail.**
- Encrypt a message, then make a copy of `ciphertext` and change one byte (for example `^= 1`).
- Look at "one wrong key bit is enough to fail" for how to check that something fails.
- In `web`, run `npm test`. Everything must pass.

### 3. Your slide
- Your part, explained in your own words (use the walkthrough above).
- **"What I built":** a screenshot of your feature from the website.
- One number from a real run.

---

## Answers (read after you try)
1. There is no key to lock it with. A key from an aborted run is not safe to use.
2. No, not without the key. The key was never sent, and AES-256 cannot be broken by guessing.
3. A new random nonce is used every time, so the locked bytes are different.
4. Decrypt fails. GCM checks the message, so it does not give wrong text; it refuses.
5. No. AES is classical. BB84 only made the key.
6. No. They are an illustration. The numbers come from the Qiskit runs.
