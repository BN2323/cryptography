import pytest
from fastapi.testclient import TestClient

from server import app

client = TestClient(app)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_run_returns_one_row_per_qubit():
    response = client.post("/api/bb84", json={"qubits": 300, "eve_percent": 0, "noise_percent": 0})
    body = response.json()
    assert response.status_code == 200
    assert len(body["rows"]) == 300
    assert body["kept"] == sum(row["kept"] for row in body["rows"])
    assert body["true_qber"] == 0


def test_percentages_reach_the_simulator():
    body = client.post("/api/bb84", json={"qubits": 4000, "eve_percent": 100}).json()
    assert all(row["eve_basis"] for row in body["rows"])
    assert body["true_qber"] == pytest.approx(0.25, abs=0.05)
    noisy = client.post("/api/bb84", json={"qubits": 4000, "noise_percent": 8}).json()
    assert noisy["true_qber"] == pytest.approx(0.08, abs=0.03)


@pytest.mark.parametrize("settings", [
    {"qubits": 0}, {"qubits": 100_000}, {"eve_percent": 101}, {"noise_percent": -1}, {"noise_percent": 51},
])
def test_bad_settings_are_rejected(settings):
    assert client.post("/api/bb84", json=settings).status_code == 422


def test_circuit_drawing_shows_eves_measurement():
    qubit = {"alice_bit": 1, "alice_basis": "X", "bob_basis": "X"}
    without_eve = client.post("/api/circuit", json=qubit).json()["drawing"]
    with_eve = client.post("/api/circuit", json={**qubit, "eve_basis": "Z"}).json()["drawing"]
    assert without_eve.count("M") == 1
    assert with_eve.count("M") == 2


@pytest.mark.parametrize("change", [
    {"alice_bit": 2}, {"alice_basis": "Y"}, {"bob_basis": "z"}, {"eve_basis": "H"},
])
def test_impossible_qubits_are_rejected(change):
    qubit = {"alice_bit": 0, "alice_basis": "Z", "bob_basis": "Z"}
    assert client.post("/api/circuit", json={**qubit, **change}).status_code == 422


def test_only_our_website_may_call_from_a_browser():
    ours = client.options("/api/bb84", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST"})
    other = client.options("/api/bb84", headers={"Origin": "http://evil.example", "Access-Control-Request-Method": "POST"})
    assert ours.headers.get("access-control-allow-origin") == "http://localhost:3000"
    assert "access-control-allow-origin" not in other.headers
