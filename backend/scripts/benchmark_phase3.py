"""
Phase 3 — Performance Benchmark Script
Measures p50, p95, p99 latency of the three core API endpoints under load.
Runs against the live backend at http://localhost:8000
"""

import json
import time
import statistics
import urllib.request
import urllib.error

BASE_URL = "http://localhost:8000"

ROUTE_PAYLOAD = json.dumps(
    {
        "origin_lat": 28.6218,
        "origin_lon": 77.2158,
        "dest_lat": 28.6350,
        "dest_lon": 77.2350,
    }
).encode("utf-8")

PROGRESS_PAYLOAD = json.dumps(
    {
        "vehicle_lat": 28.6218,
        "vehicle_lon": 77.2158,
        "heading": 45.0,
        "speed_kmh": 60.0,
        "route_coordinates": [
            [28.6200, 77.2150],
            [28.6250, 77.2150],
            [28.6300, 77.2150],
            [28.6350, 77.2150],
        ],
        "active_profile": "SAFEST",
    }
).encode("utf-8")

CORRIDOR_URL = f"{BASE_URL}/api/v1/road-intelligence/corridor?min_lon=77.20&min_lat=28.60&max_lon=77.25&max_lat=28.65&center_lat=28.625&center_lon=77.225"


def timed_post(url: str, payload: bytes) -> float:
    req = urllib.request.Request(
        url, data=payload, headers={"Content-Type": "application/json"}, method="POST"
    )
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, timeout=15) as _:
        pass
    return (time.perf_counter() - t0) * 1000.0  # ms


def timed_get(url: str) -> float:
    t0 = time.perf_counter()
    with urllib.request.urlopen(url, timeout=15) as _:
        pass
    return (time.perf_counter() - t0) * 1000.0


def percentiles(samples: list[float]) -> dict:
    s = sorted(samples)
    n = len(s)
    return {
        "min_ms": round(s[0], 1),
        "p50_ms": round(statistics.median(s), 1),
        "p95_ms": round(s[int(n * 0.95)], 1),
        "p99_ms": round(s[int(n * 0.99)], 1),
        "max_ms": round(s[-1], 1),
        "mean_ms": round(statistics.mean(s), 1),
    }


def benchmark(name: str, fn, iterations: int):
    print(f"\n  Warming up {name}...", end="", flush=True)
    for _ in range(3):
        fn()

    print(f" Running {iterations} iterations...", end="", flush=True)
    samples = []
    for _ in range(iterations):
        samples.append(fn())

    stats = percentiles(samples)
    print(f" Done.")
    print(f"  {name}")
    print(
        f"    min={stats['min_ms']}ms  p50={stats['p50_ms']}ms  p95={stats['p95_ms']}ms  p99={stats['p99_ms']}ms  max={stats['max_ms']}ms  mean={stats['mean_ms']}ms"
    )
    return stats


if __name__ == "__main__":
    print("=" * 72)
    print("SADAK DRISHTI — PHASE 3 PERFORMANCE BENCHMARK")
    print("=" * 72)

    results = {}

    for iters, label in [(10, "10 req"), (100, "100 req")]:
        print(f"\n{'─' * 72}")
        print(f"  LOAD LEVEL: {label}")
        print(f"{'─' * 72}")

        results[f"route_calculate_{iters}"] = benchmark(
            f"POST /api/v1/routes/calculate ({label})",
            lambda: timed_post(f"{BASE_URL}/api/v1/routes/calculate", ROUTE_PAYLOAD),
            iters,
        )
        results[f"evaluate_progress_{iters}"] = benchmark(
            f"POST /api/v1/routes/evaluate-progress ({label})",
            lambda: timed_post(
                f"{BASE_URL}/api/v1/routes/evaluate-progress?lang=hi", PROGRESS_PAYLOAD
            ),
            iters,
        )
        results[f"corridor_{iters}"] = benchmark(
            f"GET /api/v1/road-intelligence/corridor ({label})",
            lambda: timed_get(CORRIDOR_URL),
            iters,
        )

    print(f"\n{'=' * 72}")
    print("BENCHMARK COMPLETE — Summary")
    print(f"{'=' * 72}")

    # SLA targets: route_calc p99 < 500ms, progress p99 < 100ms, corridor p99 < 2000ms
    sla = {
        "route_calculate": {"p99_target_ms": 500},
        "evaluate_progress": {"p99_target_ms": 100},
        "corridor": {"p99_target_ms": 2000},
    }

    all_pass = True
    for key, target in sla.items():
        r = results.get(f"{key}_100", {})
        p99 = r.get("p99_ms", 9999)
        tgt = target["p99_target_ms"]
        status = "PASS" if p99 <= tgt else "FAIL"
        if status == "FAIL":
            all_pass = False
        print(f"  [{status}] {key}: p99={p99}ms (SLA target: <{tgt}ms)")

    print(f"\n  Overall SLA: {'ALL PASS' if all_pass else 'SOME FAILURES'}")
    print(f"{'=' * 72}")
