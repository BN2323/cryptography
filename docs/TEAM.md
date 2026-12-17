# Team guide

Each person owns one part of the code. Own it means: you can run it, explain every line, change it, and answer questions about it without notes.

![Who explains each part](diagrams/architecture-team.png)

## Everyone must be able to answer these

1. Why does Eve cause errors?
2. Why can Alice and Bob not tell Eve from noise?
3. What does Cascade do, and what does Toeplitz do?
4. Why is the cutoff 11%?
5. What is new compared with the 2025 QuCrypt project?

## Presentation order

The order follows one qubit from Alice to the encrypted message.

| # | Who | Part | Time |
|---|---|---|---|
| 1 | Tha Bunnaroth | The problem, our question, the architecture | 2 min |
| 2 | Sout Panhavon | One qubit as a Qiskit circuit | 2 min |
| 3 | Sorn Leang | Running BB84 and keeping the matching bases | 2 min |
| 4 | Son Nevaly | Eve and noise, graphs 1 and 2 | 3 min |
| 5 | Try Bunheng | Cascade, Toeplitz, graph 3 | 3 min |
| 6 | Ki Arifin | Live demo and the encrypted message | 3 min |
| 7 | Tha Bunnaroth | Conclusion and limits | 1 min |

## What each person built

Each person shows this on their slide, as the answer to "what did you do?". Full steps are in each person's study pack.

| Who | Feature (on the website) | Test |
|---|---|---|
| Tha Bunnaroth | Backend checks, `ALLOWED_ORIGINS`, end-to-end test of the whole demo | Impossible qubits are refused |
| Sout Panhavon | The selected circuit explained in words: which state Alice sent, and whether Bob's result was certain or random | A circuit measures twice when Eve is there |
| Sorn Leang | Sifting summary above the qubit table: how many kept, and the errors among them | Sifting keeps exactly the rows with matching bases |
| Son Nevaly | Expected error rate from the settings, next to the measured one | Eve intercepts about the share that was set |
| Try Bunheng | Errors fixed in each Cascade pass | Cascade fixes nothing when there are no errors |
| Ki Arifin | "Eve tries a guessed key" on the message page | A changed encrypted message cannot be decrypted |

Commit order, one person at a time: Leang, Nevaly, Bunheng, Arifin, Panhavon. Each person runs `git pull` on `main` before starting.

---

## 1. Tha Bunnaroth, team leader: the whole system

The hardest part to explain: you need to know how every other part connects, and you answer any question the others cannot.

**Files:** `quantum/server.py`, `quantum/test_server.py`, `web/src/lib/api.ts`, `web/e2e/demo.test.ts`, `README.md`, `docs/diagrams/`

**What it does:** The website sends the settings to FastAPI. FastAPI runs BB84 in Qiskit and sends every bit and basis back as JSON. A second endpoint draws the circuit of one qubit.

**You must explain:**
- The question of the project, and why it matters.
- The architecture diagram, arrow by arrow.
- Why there is a backend: Qiskit runs in Python, and the browser cannot run Python. The backend stands in for the quantum equipment, not for Alice or Bob.
- Why Cascade and Toeplitz run in the browser: they are classical steps, and the code was already written and tested in TypeScript.
- Why the server knowing every bit is fine for a demo, but not for a real system.
- The whole run, start to finish: slider, FastAPI, Qiskit circuits, sifting, sample, Cascade, Toeplitz, AES message.
- What the end-to-end test checks, and why the unit tests are not enough on their own.

**Try it:** Start the backend, open http://localhost:8000/docs, and run `/api/bb84` with 20 qubits. Then start the website and run `npm run e2e` in `web`.

**Practice questions:**
- What happens if someone sends `qubits: 100000`?
- What is CORS, and why do we allow only `localhost:3000`?
- Could we do this without a backend?
- What does the end-to-end test catch that the other tests do not?

---

## 2. Sout Panhavon: the qubit circuit

**Files:** `quantum/bb84.py`, the function `build_circuit` (the Eve part belongs to Son Nevaly)

**What it does:** Builds one circuit per qubit. Alice uses X to make bit 1, and H to move it into the X basis. Bob uses H before measuring when he picks the X basis, because Qiskit only measures in Z.

**You must explain:**
- The four BB84 states, |0⟩, |1⟩, |+⟩ and |−⟩, and which gates make each one.
- Why the same basis always gives Alice's bit, and a different basis gives a 50/50 result.
- Why Bob's H before measuring means "measure in X".
- What the barriers and the `id` gate are for.

**Try it:** On the website, select a few qubits in the table and read their circuits aloud: "Alice sends bit 1 in X, so X then H..."

**Practice questions:**
- Alice sends |+⟩ and Bob measures in Z. What can he get?
- Why can Bob not just look at the qubit to find Alice's basis?
- Why does the circuit have two classical bits?

---

## 3. Sorn Leang: running BB84 and sifting

**Files:** `quantum/bb84.py`, the functions `run_bb84`, `sift` and `qber`; `quantum/test_bb84.py`; `web/src/components/qubit-table.tsx`

**What it does:** Picks random bits and bases for Alice and Bob, runs all the circuits in one Qiskit job with one shot each, keeps the positions where the bases match, and counts the error rate.

**You must explain:**
- Why about half the qubits are kept.
- Why each circuit runs with only one shot: a real qubit can only be measured once.
- What the seed does, and why the tests use one.
- What each test in `test_bb84.py` checks.

**Try it:** Run `..\.venv\Scripts\python.exe bb84.py 0 0` in `quantum`, then explain every column of the table.

**Practice questions:**
- In a discarded row Bob got Alice's bit anyway. Why is it still thrown away?
- What is the difference between the sample error rate and the true error rate?
- How long does a run of 2,048 qubits take?

---

## 4. Son Nevaly: Eve, noise, graphs 1 and 2

**Files:** `quantum/bb84.py`, the Eve part of `build_circuit` and `channel_noise`; `quantum/compare_eve.py`, `quantum/compare_noise.py`, `quantum/experiments.py`, `quantum/plots.py`

**What it does:** Eve guesses a basis, measures, and passes on what she saw. Depolarizing noise sometimes replaces the qubit with a random one. The experiments measure the error rate for each setting, and how often Alice and Bob abort.

**You must explain:**
- Why full interception gives 25% errors: wrong basis half the time, then a wrong bit half the time.
- Why 20% Eve with no noise and 5% noise with no Eve both give about 5% errors. This is the main finding.
- Why the noise is set to twice the error rate we want.
- Graph 2: false alarms against missed Eves, for 8% and 11%.
- Why, at the 11% cutoff, comparing more bits caught the 20% Eve less often.

**Try it:** Run `compare_noise.py` and point to the two results near 5%.

**Practice questions:**
- Can a high error rate prove that Eve was there?
- Why did one dot in graph 1 sit above the line? How did we check it was luck?
- Why do we compare 300 runs, not 1?


---

## 5. Try Bunheng: Cascade, Toeplitz, graph 3

**Files:** `web/src/lib/cascade.ts`, `web/src/lib/safe-key.ts`, `web/src/lib/safe-key.test.ts`, `web/src/components/key-story.tsx`, `quantum/export_keys.py`, `web/scripts/key-experiment.ts`

**What it does:** Alice and Bob compare 200 bits in public and throw them away. Cascade fixes the remaining errors with parity checks. Then they subtract what Eve may know and what Cascade revealed, and Toeplitz hashing shortens the bits into the 256-bit key.

**You must explain:**
- How a parity check finds one wrong bit by halving a block.
- Why two errors in one block hide each other, and how later passes find them. We use 4 normal passes and 8 extra passes.
- The key length: secret bits − Eve may know − Cascade revealed.
- How one Toeplitz row makes one key bit, and why both sides get the same key.
- Graph 3: why there is no safe key left at 11%, and why our line is below the ideal one.

**Try it:** Work the 4-bit Toeplitz example in `safe-key.test.ts` by hand on paper.

**Practice questions:**
- Cascade made the keys match. Why do we still need Toeplitz?
- Why is the Toeplitz grid allowed to be public?
- What happened before we added the extra passes?


---

## 6. Ki Arifin: website and the encrypted message

**Files:** `web/src/app/` (all three pages), `web/src/components/channel.tsx`, `controls.tsx`, `postmark.tsx`, `session.tsx`, `nav.tsx`, `web/src/lib/message.ts`, `message.test.ts`

**What it does:** The Run page sends the settings and shows the result. The Send a message page uses the 256-bit key with AES-256-GCM. The photon animation shows polarizations and turns photons red when Eve reads them.

**You must explain:**
- Why the message page is blocked when there is no safe key.
- What Eve sees on the way, and why she cannot read it.
- What the nonce is, and why it must be new for every message.
- That AES is classical: the quantum part is only the key.
- That the animation is an illustration. The results come from Qiskit.

**Try it:** Run the demo below until you can do it without thinking.

**Demo order:**
1. Eve 0%, noise 2%: safe key, then send a message.
2. Eve 100%: aborted, and the message page is blocked.
3. Eve 10%, noise 2%: a safe key, but "What they cannot see" shows Eve was there.
4. Show "Errors" in the table and open a few circuits.

**Practice questions:**
- Eve copies the encrypted message. Can she read it later?
- Why does the same message look different each time?
- What happens if Bob's key has one wrong bit?

---

## Making commits that are really yours

Work on your own branch, for example `git switch -c leang-sifting`. Good first commits:

- Add a comment in your own words where the code was hard to follow.
- Add a test for a case you thought of.
- Fix anything you find wrong or unclear.
- Fill in the "What the team did" column of `AI_USAGE.md` for your part.

Do not commit code you have not run and read.
