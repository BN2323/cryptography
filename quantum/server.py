"""Backend for the website: run BB84 in Qiskit with the settings the user chose."""

import os
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from bb84 import build_circuit, qber, run_bb84, sift

app = FastAPI(title="Quantum Courier")
# Only our own website, running on this laptop, may call the backend from a browser.
# ALLOWED_ORIGINS can list other addresses, for example when tests run the website on another port.
ORIGINS = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class Settings(BaseModel):
    qubits: int = Field(default=2048, ge=1, le=8192)
    eve_percent: float = Field(default=0, ge=0, le=100)
    noise_percent: float = Field(default=0, ge=0, le=50)


class Qubit(BaseModel):
    alice_bit: Literal[0, 1]
    alice_basis: Literal["Z", "X"]
    eve_basis: Literal["Z", "X"] | None = None
    bob_basis: Literal["Z", "X"]


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/bb84")
def bb84(settings: Settings):
    rows = run_bb84(settings.qubits, settings.eve_percent / 100, settings.noise_percent / 100)
    kept = sift(rows)
    # The real Alice and Bob never see this error rate or Eve's results. They are
    # returned so the website can show what really happened.
    return {"settings": settings, "rows": rows, "kept": len(kept), "true_qber": qber(kept)}


@app.post("/api/circuit")
def circuit(qubit: Qubit):
    """Draw the circuit that run_bb84 builds for this qubit."""
    built = build_circuit(qubit.alice_bit, qubit.alice_basis, qubit.bob_basis, qubit.eve_basis)
    return {"drawing": str(built.draw("text", fold=-1, cregbundle=False))}
