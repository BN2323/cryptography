# Quantum Courier

Alice and Bob use BB84 to create a secret key. This project tests whether Eve can hide inside normal channel noise, and measures how much safe key is left to encrypt a message.

![Planned architecture](docs/diagrams/architecture.png)

## Set up

You need Python 3.13 and Node.js 24. In PowerShell, from this folder:

```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r quantum\requirements.txt
```

## Run the backend

```powershell
cd quantum
..\.venv\Scripts\python.exe -m uvicorn server:app --port 8000
```

Open http://localhost:8000/docs to try it. Press Ctrl+C to stop it.

## Run the tests

```powershell
cd quantum
..\.venv\Scripts\python.exe -m pytest -q
cd ..
node --test web/src/lib/safe-key.test.ts
```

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

AI assistance is recorded in [AI_USAGE.md](AI_USAGE.md).
