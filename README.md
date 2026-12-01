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

The App Router provides five routes. A React provider carries one exchange across routes and clears it on reset or reload. Domain modules accept inputs and return typed results without depending on React. Tailwind and shared CSS define the visual system, Radix supplies accessible switches, and Framer Motion supports reduced-motion preferences in the channel illustration.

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

1. In **Quantum Lab**, prepare |0⟩, apply Hadamard, then measure in Z. Show the 50/50 distribution and the resulting collapse.
2. In **BB84 Simulation**, leave Eve and noise off and run 1,024 qubits. Inspect Bob's measurement basis and the sifting decision.
3. In **Security Analysis**, inspect the 64 revealed positions and follow the four Cascade passes and the 256-bit Toeplitz output. Revealed bits are excluded from reconciliation and hashing.
4. In **Secure Messaging**, encrypt a message, open the packet, and try a tampered packet. The classical packet contains a public HKDF salt, a GCM nonce, ciphertext, and an authentication tag.
5. Rerun with Eve on and noise off. Compare full simulated QBER with the public estimate. A full intercept-resend attack gives about 25% sifted QBER. With Eve off, the 5% noise option and 2,048 qubits can demonstrate actual corrections when the public sample passes.

## Scientific scope

Both parties and the channel run in a single teaching app. Simulation traces expose intermediate key material for inspection. Agreement is verified by comparing both strings directly. The 8% cutoff, 64-bit reserve, and one-bit deduction per parity query are illustrative choices. This budget supplies no finite-key secrecy guarantee. A deployed QKD protocol needs authenticated classical communication and a security analysis for its implementation.

The original Python experiment is retained for reproducing the course results. Run `python -m backend.experiment` to obtain CSV rows for 200 trials per scenario. It is independent of the web application.

## References

- [Bennett and Brassard, original BB84 paper](https://arxiv.org/abs/2003.06557)
- [Renner and König, universal hashing for privacy amplification](https://arxiv.org/abs/quant-ph/0403133)
- [RFC 5869, HKDF](https://datatracker.ietf.org/doc/html/rfc5869)
- [NIST SP 800-38D, GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
