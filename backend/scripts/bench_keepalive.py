"""Phase 3 final benchmark - run from backend dir with venv active"""

import asyncio
import time
import httpx
import json
import statistics

ROUTE = {
    "origin_lat": 28.6218,
    "origin_lon": 77.2158,
    "dest_lat": 28.635,
    "dest_lon": 77.235,
}
PROG = {
    "vehicle_lat": 28.6218,
    "vehicle_lon": 77.2158,
    "heading": 45.0,
    "speed_kmh": 60.0,
    "route_coordinates": [[28.6200, 77.2150], [28.6250, 77.2150], [28.6300, 77.2150]],
    "active_profile": "SAFEST",
}
CORR = {
    "min_lon": 77.20,
    "min_lat": 28.60,
    "max_lon": 77.25,
    "max_lat": 28.65,
    "center_lat": 28.625,
    "center_lon": 77.225,
}


def pcts(s):
    s = sorted(s)
    n = len(s)
    return {
        "min": round(s[0], 1),
        "p50": round(statistics.median(s), 1),
        "p95": round(s[int(n * 0.95)], 1),
        "p99": round(s[int(n * 0.99)], 1),
        "max": round(s[-1], 1),
        "mean": round(statistics.mean(s), 1),
    }


async def run():
    async with httpx.AsyncClient(base_url="http://localhost:8000", timeout=15) as c:
        # Warmup
        for _ in range(5):
            await c.post("/api/v1/routes/calculate", json=ROUTE)

        s1, s2 = [], []
        for _ in range(100):
            t = time.perf_counter()
            await c.post("/api/v1/routes/calculate", json=ROUTE)
            s1.append((time.perf_counter() - t) * 1000)

            t = time.perf_counter()
            await c.post(
                "/api/v1/routes/evaluate-progress", json=PROG, params={"lang": "hi"}
            )
            s2.append((time.perf_counter() - t) * 1000)

        print("=== 100 requests (HTTP keep-alive) ===")
        print("POST /routes/calculate:  ", json.dumps(pcts(s1)))
        print("POST /evaluate-progress: ", json.dumps(pcts(s2)))

        s3 = []
        for _ in range(3):
            await c.get("/api/v1/road-intelligence/corridor", params=CORR)
        for _ in range(10):
            t = time.perf_counter()
            await c.get("/api/v1/road-intelligence/corridor", params=CORR)
            s3.append((time.perf_counter() - t) * 1000)
        print("GET  /corridor (10 req): ", json.dumps(pcts(s3)))

        print()
        sla = [
            ("routes/calculate", pcts(s1)["p99"], 500),
            ("evaluate-progress", pcts(s2)["p99"], 100),
            ("corridor", pcts(s3)["p99"], 2000),
        ]
        for ep, actual, target in sla:
            status = "PASS" if actual <= target else "FAIL"
            print(f"  [{status}] {ep}: p99={actual}ms (SLA target <{target}ms)")


if __name__ == "__main__":
    asyncio.run(run())
