"""
Phase 4 Smoke Test — quick verification that a running backend is healthy.
Usage: python scripts/smoke_test.py [base_url]
"""

import json
import sys

import urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"

checks = [
    ("root", f"{BASE}/", lambda b: b.get("status") == "ONLINE"),
    ("health", f"{BASE}/health", lambda b: b.get("status") == "HEALTHY"),
    ("ready", f"{BASE}/ready", lambda b: b.get("database") == "CONNECTED"),
    (
        "corridor",
        f"{BASE}/api/v1/road-intelligence/corridor",
        lambda b: "active_hazards" in b and "cache_age_seconds" in b,
    ),
]


def main() -> int:
    failures = 0
    for name, url, verify in checks:
        try:
            with urllib.request.urlopen(url, timeout=15) as res:
                body = json.loads(res.read().decode())
                ok = verify(body)
                print(f"[{'PASS' if ok else 'FAIL'}] {name} ({url})")
                failures += 0 if ok else 1
        except Exception as exc:
            print(f"[FAIL] {name} ({url}) -> {type(exc).__name__}: {exc}")
            failures += 1
    print(f"\nSmoke test: {'ALL PASS' if failures == 0 else f'{failures} FAILURE(S)'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
