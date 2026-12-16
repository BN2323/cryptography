# Quantum Courier

Alice and Bob use BB84 to create a secret key. This project tests whether Eve can hide inside normal channel noise, and measures how much safe key is left to encrypt a message.

![Architecture](docs/diagrams/architecture.png)

## Set up

You need Python 3.13 and Node.js 24. In PowerShell, from this folder:

```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r quantum\requirements.txt
cd web
npm ci
```

## Run the project

Use two PowerShell windows, both starting in this folder.

**Window 1, the Qiskit backend:**

```powershell
cd quantum
..\.venv\Scripts\python.exe -m uvicorn server:app --port 8000
```

**Window 2, the website:**

```powershell
cd web
npm run dev
```

Open http://localhost:3000. Press Ctrl+C in each window to stop.

## Run the tests

```powershell
cd quantum
..\.venv\Scripts\python.exe -m pytest -q
cd ..\web
npm test
npm run typecheck
```

The end-to-end test runs the whole demo in Chrome: a safe key, a message, an abort, a key that is too short and a circuit drawing. Start the backend and the website first, then in `web`:

```powershell
npm run e2e
```

To test a website on another port, set `E2E_SITE` for the test and `ALLOWED_ORIGINS` for the backend, for example `http://localhost:3100`.

## Repeat the experiments

Run these in order, from this folder. The first one takes about 8 minutes.

```powershell
cd quantum
..\.venv\Scripts\python.exe experiments.py
..\.venv\Scripts\python.exe export_keys.py
node ..\web\scripts\key-experiment.ts
..\.venv\Scripts\python.exe plots.py
```

## Limits

- The qubits are simulated with Qiskit Aer. No real quantum hardware is used.
- Eve only uses the intercept-resend attack.
- The safe key formula is for very long keys. A real system removes more bits when the key is short.
- Alice and Bob run on one computer, and their public messages are not authenticated.

Who explains which part: [docs/TEAM.md](docs/TEAM.md). AI assistance is recorded in [AI_USAGE.md](AI_USAGE.md).
