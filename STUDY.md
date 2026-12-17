# Try Bunheng: Cascade, Toeplitz, graph 3

You explain how matching-but-noisy bits become a **safe 256-bit key**.

## Your code
| File | What it is |
|---|---|
| `code/web/src/lib/cascade.ts` | Cascade: fixes Bob's errors |
| `code/web/src/lib/safe-key.ts` | All the steps: sample, Cascade, budget, Toeplitz |
| `code/web/src/lib/safe-key.test.ts` | Tests, including a Toeplitz example worked by hand |
| `code/web/src/components/key-story.tsx` | How the website shows these steps |
| `code/quantum/export_keys.py`, `code/web/scripts/key-experiment.ts` | The experiment behind graph 3 |

## Walkthrough: `makeSafeKey` (in `safe-key.ts`)
| Step | Code | Meaning |
|---|---|---|
| 1 | `sample = order.slice(0, sampleSize)` | Compare 200 random bits in public, then throw them away. Eve heard them. |
| | `if (sampleErrorRate > cutoff) return "abort"` | Too many errors, so stop. Eve may know too much. |
| 2 | `cascade(...)` | Fix Bob's errors. |
| | `Math.max(sampleErrorRate, MIN_ERROR_RATE)` | A small sample can show 0 errors by luck. Plan for at least 1%. |
| 3 | `eveMayKnow = n × entropy(errorRate)` | Assume **every** error came from Eve. This is how much she may know. |
| | `safeLength = n − eveMayKnow − revealed` | Also subtract every parity Cascade said in public. |
| | `if (safeLength < 256) return "too short"` | Not enough secret bits left for a 256-bit key. |
| 4 | `toeplitz(...)` | Squeeze the bits down to 256. Eve's partial knowledge is squeezed out. |

## Walkthrough: `cascade.ts`
| Code | Meaning |
|---|---|
| parity | Even or odd number of 1s. If Alice's and Bob's parities differ, the block has an odd number of errors. |
| `size = 0.73 / errorRate` | First block size: about 0.73 errors per block on average. |
| `while (end - start > 1)` with `middle` | Binary search: compare the left half's parity, keep the half with the error, until one bit is left. Then flip it. |
| `aliceParity` with `revealed` | Remembers every parity Alice said. Asking the same one twice leaks nothing new, so it is counted once. |
| `shuffle(order, random)` | Each pass mixes the bits differently. Two errors hiding in one block get separated. |
| `blocksWith[index]` | After a fix, re-check the older blocks with that bit. The fix may reveal a hidden error there. |
| `PASSES = 4`, `EXTRA_PASSES = 8` | 4 normal passes with the block doubling, then 8 passes of random halves to catch the last pairs. |

## Walkthrough: `toeplitz`
Each key bit = the XOR of the input bits where that row of the matrix has a 1. Each row is the row above shifted by one, so the whole matrix comes from one random seed. Alice and Bob use the **same seed** on the **same corrected bits**, so they get the same key.

## Graph 3, in numbers
| Error rate | Safe share, ideal | Ours |
|---|---|---|
| 0% | 100% | 96% |
| 1% | 84% | 81% |
| 2% | 72% | 68% |
| 5% | about 43% | about 37% |
| about 11% | 0 | 0 |

Ideal = 1 − 2h(Q), where h is the entropy. h(11%) is about ½: half the bits go to fixing errors, and half to what Eve may know. Nothing is left.

## Try it
1. Work the 4-bit Toeplitz example in `safe-key.test.ts` by hand on paper.
2. Do one Cascade search by hand: Alice `1011 0110`, Bob `1011 0100`. Find the wrong bit by halving.
3. Run a key on the website and look at the "Cascade" and "Budget" steps.

## Practice questions
1. How does a parity check find one wrong bit?
2. Why can two errors in one block hide?
3. Cascade made the keys match. Why do we still need Toeplitz?
4. Why can the Toeplitz seed be public?
5. Why is there no safe key at 11%?
6. Why is our line below the ideal line?
7. What went wrong before we added the extra passes?

## Your work: what you build and show on your slide
This is what you answer when the teacher asks "what did you do?". You write it yourself. Ask Claude to explain anything, not to write it.

### 1. Feature: Errors fixed in each Cascade pass
Files: `web/src/lib/cascade.ts, web/src/lib/safe-key.ts, web/src/components/key-story.tsx`

Under "Cascade fixes the errors", show: **"Fixed in each pass: 38, 7, 2, 0. Extra passes: 1."** This shows why the extra passes matter.
- In `cascade.ts`: make an array with one counter per pass. Where `corrected++` happens, also add 1 to the counter for the current `pass`. Return the array.
- In `safe-key.ts`: add it to the `summary` object, so the website gets it.
- In `key-story.tsx`: show the first 4 counts, then the total of the extra passes.
- `npm run typecheck` and `npm test` must still pass.
- Check it on the website with noise 5%.
- Commit message idea: `feat: show how many errors each Cascade pass fixed`

### 2. Test
Add a test to the **bottom** of `web/src/lib/safe-key.test.ts`: **Cascade changes nothing when there are no errors.**
- Make Alice's bits and give Bob an exact copy. `noisyBits(2000, 0, random)` at the top of the file does this.
- Run `cascade(alice, bob, 0.05, random)`.
- Check `corrected` is 0, and Bob's bits after Cascade are still the same as Alice's (`assert.deepEqual`).
- In `web`, run `npm test`. Everything must pass. Then break it on purpose (for example expect 1) and see it fail.
- Commit message idea: `test: check Cascade fixes nothing when there are no errors`

Be ready for the question: *"Cascade fixed nothing. Did it still reveal anything to Eve?"* (Yes: Alice still said the parities in public. Look at `revealed`.)

### 3. Your slide
- Your part, explained in your own words (use the walkthrough above).
- **"What I built":** a screenshot of your feature from the website.
- One number from a real run.

---

## Answers (read after you try)
1. Halve the block and compare the left half's parity. If it differs, the error is on the left; otherwise on the right. Repeat until one bit is left.
2. Two flips make the parity the same again, so the check sees no difference.
3. Matching is not secret. Eve may know part of the bits from intercepting and from the parities. Toeplitz turns many partly-known bits into fewer bits she knows almost nothing about.
4. Safety comes from Eve not knowing the bits. Knowing the matrix does not help her without them.
5. Fixing errors costs about h(Q) per bit, and Eve may know about h(Q) per bit. At 11%, 2 × h(Q) is about 1, so nothing is left.
6. Cascade reveals more parities than the ideal minimum, the 200 sample bits are thrown away, and our keys are short.
7. About 1 run in 20 at 2% noise ended with keys that did not match ("NO MATCH").
