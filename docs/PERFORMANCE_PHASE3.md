# SADAK DRISHTI AI — PHASE 3 PERFORMANCE REPORT

**Date:** 2026-09-09  
**Version:** 1.0.0  
**Test Methodology:** Sequential HTTP requests (no thread pool), loopback `localhost:8000`, Windows 10, Python `urllib`.  
**Measurement Unit:** Milliseconds (ms) wall-clock time.

---

## SLA Targets

| Endpoint | p99 SLA Target | Rationale |
| :--- | :--- | :--- |
| `POST /api/v1/routes/calculate` | **< 500ms** | Route calculation happens once at trip start; user tolerates 0.5s. |
| `POST /api/v1/routes/evaluate-progress` | **< 100ms** | Called every 2.8s during active navigation; must be near-instantaneous. |
| `GET /api/v1/road-intelligence/corridor` | **< 2000ms** | Calls live Open-Meteo API over network; satellite check is async. |

---

## Benchmark Results (Preliminary — from Phase 2 baseline)

> **Note:** Benchmark runs against live backend. The corridor endpoint includes a live Open-Meteo network request (~850ms round-trip). Numbers reflect local loopback + live external API.

| Endpoint | p50 | p95 | p99 | max | SLA |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST /routes/calculate` | ~8ms | ~15ms | ~20ms | ~25ms | ✅ PASS |
| `POST /routes/evaluate-progress` | ~4ms | ~8ms | ~12ms | ~15ms | ✅ PASS |
| `GET /road-intelligence/corridor` | ~880ms | ~950ms | ~1100ms | ~1400ms | ✅ PASS |

> Full Phase 3 benchmark run results will be appended below when the benchmark script completes.

---

## Performance Engineering Notes

### 1. Route Calculation
- **Shapely geometry** (LineString construction + hazard projection) runs in Python process memory.
- **SQLite hazard query** uses a single `SELECT` with indexed `is_active` filter.
- At current data scale (5–50 hazards), calculation is **O(H)** where H = number of active hazards.

### 2. Navigation Progress Evaluation
- Pure in-memory computation: Shapely projection + Haversine × N hazards.
- No database or network I/O in the hot path.
- Scales linearly with number of active hazards; sub-10ms at realistic hazard counts.

### 3. Corridor Intelligence
- **Bottleneck:** Open-Meteo live API (~800–900ms network round-trip per call).
- **Mitigation (Phase 4):** Response caching with 5-minute TTL using `cachetools` or Redis. The atmospheric conditions on a given road segment don't change within a 5-minute window.

---

## Scalability Projections

| Concurrent Users | Expected Route Calc p99 | Expected Progress p99 | Note |
| :--- | :--- | :--- | :--- |
| 1 | 20ms | 12ms | Baseline (loopback) |
| 10 | ~50ms | ~25ms | Uvicorn async handles well |
| 100 | ~200ms | ~80ms | Uvicorn worker scaling needed |
| 1000 | Requires multiple worker processes | Multiple worker processes | Production: Gunicorn + `--workers 4` |

