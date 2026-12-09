# Quantum Courier

Quantum Courier is a browser-based BB84 teaching workbench. It models quantum key distribution from state preparation through privacy amplification, then demonstrates actual AES-256-GCM encryption and authenticated decryption.

## Run locally

Use Node.js 24. From this directory:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. Web Crypto requires localhost or HTTPS. The application needs no API server, database, account, or third-party connection at runtime.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

The production build writes a static site to `out/`.

## Architecture

```text
src/
  app/                       Next.js routes and responsive presentation
    page.tsx                 Dashboard
    quantum-lab/page.tsx      State preparation and measurement
    simulation/page.tsx       Exchange controls and signal inspector
    security/page.tsx         Sample, reconciliation and compression
    messaging/page.tsx        Alice, packet and Bob
  components/
    ui/                      Accessible form primitives
    workspace/               Navigation and shared in-memory session
  lib/
    quantum/                 Complex amplitudes, gates and measurement
    bb84/                    Prepare, optionally intercept, measure and sift
    security/                Public sampling, Cascade and Toeplitz hashing
    encryption/              Web Crypto HKDF and AES-GCM packet handling
```

The App Router provides five routes. A React provider carries one exchange across routes and clears it on reset or reload. Domain modules accept inputs and return typed results without depending on React. Tailwind and shared CSS define the visual system, and Radix supplies accessible switches.

```mermaid
flowchart LR
    Q["Complex qubit state"] --> B["BB84 transmission and sifting"]
    B --> E["Public sample and QBER"]
    E -->|Above cutoff| X["Abort"]
    E -->|Within cutoff| C["Cascade and agreement check"]
    C --> T["Toeplitz compression"]
    T --> A["HKDF and AES-GCM"]
    A --> M["Authenticate and decrypt"]
```

## Live presentation

Start on the dashboard under **BB84 scenarios**. Its three scenarios use fixed seeds and run the same simulation code as the interactive controls. Use sample text because demo keys are repeatable. The simulator’s **Run exchange** button uses fresh browser randomness.

Use **Play steps** to replay an inspected signal, the key-processing stages, a Cascade parity search, or the encrypted packet. Click any stage to pause and hold it while explaining.

| Time | Action | Narration |
| --- | --- | --- |
| 0:00–0:20 | Show the dashboard; open **Ideal exchange**. | Alice and Bob use BB84 to agree on key bits. The message comes after the exchange. |
| 0:20–0:55 | Show the preselected circuit and scroll to basis sifting. | This wire is one signal out of 1,024. Alice prepares the X-basis state. Bob’s Hadamard rotates it back so he can read the bit. |
| 0:55–1:15 | Click **Review the key** and show the bit counts. | Alice and Bob reveal a sample, discard it, reconcile what remains, and compress the result. |
| 1:15–1:55 | Click **Send a message**, then **Encrypt and send**, **Open packet**, and **Try a tampered packet**. | The browser really encrypts and decrypts the message. Changing one ciphertext bit causes authentication to fail. |
| 1:55–2:35 | Click **Choose another run**, choose **Noise and correction**, and open a Cascade trace. | Different parities direct Bob to the half containing an odd number of disagreements, until one bit remains. |
| 2:35–3:00 | Choose **Eve intercepts** and show the QBER and blocked result. | Eve’s measurement can disturb the quantum exchange. This sample exceeds the cutoff, so Alice sends nothing. |

### Extra lab walkthrough

1. In **Quantum Lab**, prepare |0⟩, apply Hadamard, then measure in Z. Show the 50/50 distribution and the resulting collapse.
2. In **BB84 Simulation**, leave Eve and noise off and run 1,024 qubits. Change the position in **Signal inspector** to see the gate circuit for that signal, Bob's measurement basis, and the sifting decision. With Eve enabled, the circuit shows her measurement ending the original wire and a fresh wire for the replacement qubit.
3. In **Security Analysis**, follow the counts from transmitted qubits to final key material. Inspect the 64 revealed positions, the four Cascade passes, and the 256-bit Toeplitz output. With noise enabled, open a correction trace to see the mismatched parities, the chosen halves, and the bit Bob flips. Revealed bits are excluded from reconciliation and hashing.
4. In **Secure Messaging**, encrypt a message, open the packet, and try a tampered packet. The classical packet contains a public HKDF salt, a GCM nonce, ciphertext, and an authentication tag.
5. Rerun with Eve on and noise off. Compare full simulated QBER with the public estimate. A full intercept-resend attack gives about 25% sifted QBER. With Eve off, the 5% noise option and 2,048 qubits can demonstrate actual corrections when the public sample passes.

## Scientific scope

Both parties and the channel run in a single teaching app. Simulation traces expose intermediate key material for inspection. Agreement is verified by comparing both strings directly. The 8% cutoff, 64-bit reserve, and one-bit deduction per parity query are illustrative choices. This budget supplies no finite-key secrecy guarantee. A deployed QKD protocol needs authenticated classical communication and a security analysis for its implementation.

The course report evaluates the same TypeScript simulation engine used by the browser app, using 200 seeded trials per scenario.

## References

- [Bennett and Brassard, original BB84 paper](https://arxiv.org/abs/2003.06557)
- [Renner and König, universal hashing for privacy amplification](https://arxiv.org/abs/quant-ph/0403133)
- [RFC 5869, HKDF](https://datatracker.ietf.org/doc/html/rfc5869)
- [NIST SP 800-38D, GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)

## AI assistance record

OpenAI Codex (GPT-6.2 Sol) assisted with this project. The application uses a TypeScript single-qubit simulator running in the browser, with Web Crypto for HKDF and AES-GCM. The Evaluation Lab uses a browser Web Worker. The archived Python experiment is separate from the website runtime.

Confirmed AI-generated or AI-revised code includes the Toeplitz explanation in Security Analysis, the packet walkthrough in Secure Messaging, the Signal Inspector and responsive layout changes, and the Evaluation Lab engine, worker, interface, and test. AI also generated and ran a separate evaluation recheck script and assisted with interpreting the results. This records confirmed uses; commit authorship alone does not establish who authored each line of the core protocol code.
