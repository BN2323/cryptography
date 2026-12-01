import json
from random import SystemRandom
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from backend.engine import simulate
from backend.exchange import prepare_exchange


class SimulationHandler(BaseHTTPRequestHandler):
    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/simulations":
            self.send_json(404, {"error": "Unknown endpoint."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError
            request = json.loads(self.rfile.read(length))
        except (ValueError, UnicodeError):
            self.send_json(400, {"error": "Expected a small JSON request."})
            return

        count = request.get("count") if isinstance(request, dict) else None
        intercept = request.get("intercept", False) if isinstance(request, dict) else None
        noise = request.get("noise", 0) if isinstance(request, dict) else None
        if (type(count) is not int or not 4 <= count <= 2048 or type(intercept) is not bool
                or type(noise) not in (int, float) or not 0 <= noise <= 0.25):
            self.send_json(422, {"error": "Use 4–2048 qubits, a boolean intercept flag, and noise from 0 to 0.25."})
            return
        rng = SystemRandom()
        result = simulate(count, intercept, rng=rng, noise_rate=noise)
        result["exchange"] = prepare_exchange(result["rows"], rng)
        self.send_json(200, result)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8000), SimulationHandler) as server:
        print("BB84 API listening on http://127.0.0.1:8000", flush=True)
        server.serve_forever()
