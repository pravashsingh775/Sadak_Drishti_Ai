# SADAK DRISHTI AI — PHASE 4 BASELINE FREEZE

**Frozen at:** 2026-09-09T17:54 IST  
**Baseline confirmed before any Phase 4 modification**

---

## 1. Test Suite Baseline

```
48/48 PASS — 4.51s
pytest 9.1.1, Python 3.10.0, Windows (win32)
```

## 2. Runtime Versions

| Component | Version |
| :--- | :--- |
| Python | 3.10.0 |
| Node.js | v26.5.0 |
| npm | 11.17.0 |
| FastAPI | 0.141.1 |
| SQLAlchemy | 2.0.52 |
| Uvicorn | 0.52.4 |
| Shapely | 2.1.2 |
| httpx | 0.28.1 |
| Pydantic | 2.13.5 |

## 3. Repository Structure (no git)

```
Sadak Drishti/
  .env.example
  docker-compose.yml
  README.md
  start-all.bat / start-backend.bat / start-frontend.bat
  backend/
    Dockerfile
    requirements.txt
    sadak_drishti.db (SQLite — prototype only)
    app/
      main.py
      core/config.py
      api/v1/  health.py routes.py hazards.py satellite.py telemetry.py road_intelligence.py
      alerts/  route_aware_radar.py
      db/      models.py session.py init_db.py
      intelligence/  confidence_engine.py evidence_manager.py freshness_engine.py fusion_engine.py road_health.py
      models/  hazard.py telemetry.py
      providers/  base.py + weather/ government/ incident/ satellite/
      routing/  router.py
      services/ planet_service.py proximity_engine.py road_quality_index.py
    scripts/ tests/
  frontend/
    Dockerfile nginx.conf package.json vite.config.ts tsconfig.json
    src/ App.tsx + components/ services/ types/
  docs/  (Phase 1–3 docs)
```

## 4. Database Configuration (Prototype)

- **Engine:** SQLite (`backend/sadak_drishti.db`)
- **ORM:** SQLAlchemy 2.0
- **No migrations tool** (Alembic not installed)
- **No connection pool** (SQLite single-threaded)
- **Tables:** road_segments, hazard_events, satellite_observations, route_sessions, alert_logs
- **Seeded hazards:** 5 active records from `app/data/sample_hazards.geojson`

## 5. Environment Variables

From `.env.example`:
```
PLANET_API_KEY=  (optional, currently unset)
PLANET_API_URL=https://api.planet.com/data/v1
HOST=0.0.0.0
PORT=8000
ENVIRONMENT=development
STAGE_1_WARNING_METERS=500
STAGE_2_CRITICAL_METERS=200
```

**Missing from .env.example (discovered in audit):**
- `DATABASE_URL` — not documented, hardcoded fallback to sqlite
- `BACKEND_CORS_ORIGINS` — not documented, hardcoded to `["*"]`

## 6. Current Docker Configuration

- **Backend Dockerfile:** `python:3.10-slim`, runs `uvicorn` directly (NO Gunicorn, NO multi-worker)
- **Frontend Dockerfile:** Multi-stage build (node:20-alpine → nginx:alpine) ✅ CORRECT
- **docker-compose.yml:** No PostgreSQL service; no volume; no health-check wait-for-db; `depends_on` without condition

## 7. Phase 3 Performance Baseline (HTTP keep-alive, 100 requests)

| Endpoint | p50 | p95 | p99 | Max |
| :--- | :--- | :--- | :--- | :--- |
| `POST /routes/calculate` | 5.9ms | 9.0ms | **10.9ms** | 10.9ms |
| `POST /evaluate-progress` | 4.7ms | 7.0ms | **8.4ms** | 8.4ms |
| `GET /corridor` | 1022ms | 1172ms | **1172ms** | 1172ms |

## 8. External Provider Status

| Provider | Status | Type |
| :--- | :--- | :--- |
| Open-Meteo | ONLINE (live) | REAL |
| NHAI | ONLINE (seeded mock) | MOCK |
| Police/Incident | ONLINE (seeded mock) | MOCK |
| PlanetScope Satellite | STANDBY (UNCONFIGURED_KEY) | BLOCKED |

## 9. Critical Audit Findings (Phase 4 Gaps)

### CRITICAL ISSUES

| # | Location | Finding | Classification | Impact |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `config.py:21` | `BACKEND_CORS_ORIGINS = ["*"]` | SECURITY | Wildcard CORS in production |
| 2 | `planet_service.py:26–50` | Returns hardcoded mock scenes when no API key | FABRICATION | Returns fake satellite scenes pretending to be real |
| 3 | `session.py` | No connection pool config | PERFORMANCE | SQLite-only, no PostgreSQL support |
| 4 | `backend/Dockerfile` | Runs uvicorn directly, no Gunicorn | PRODUCTION | Single-worker, no graceful restart |
| 5 | `docker-compose.yml` | No PostgreSQL service or persistent volume | PRODUCTION | No production DB |
| 6 | `main.py` | `app.on_event("startup")` absent — DB init not wired | RELIABILITY | DB init only in import side-effects |
| 7 | `health.py:37` | `"database": "CONNECTED"` hardcoded string, not verified | DISHONEST | Reports DB connected without checking |
| 8 | `open_meteo_provider.py:50–58` | Exception returns `is_raining=False, precipitation=0.0` | BAD_FALLBACK | Converts provider failure to "no rain" |
| 9 | No caching | Corridor hits Open-Meteo live every call | PERFORMANCE | 1172ms p99, no TTL cache |
| 10 | No request IDs | No correlation ID across logs | OBSERVABILITY | Cannot trace requests |
| 11 | No Alembic | No database migration infrastructure | PRODUCTION | No safe schema evolution |
| 12 | No rate limiting | All endpoints unprotected | SECURITY | Abuse possible |
| 13 | `api.ts:3` | `const API_BASE_URL = 'http://localhost:8000/api/v1'` | PRODUCTION | Hardcoded localhost in frontend |
| 14 | No structured logging | `print()` used in init_db.py | OBSERVABILITY | No production logging |
| 15 | `router.py:1` | `import httpx` present but OSRM never used | DEAD_CODE | Dead import |

## 10. Known Production Blockers (Before Phase 4)

1. **planet_service.py mock fabrication** — MUST be fixed; currently returns fake satellite data
2. **CORS wildcard** — Must be environment-driven, not hardcoded `["*"]`
3. **No PostgreSQL/PostGIS path** — SQLite only
4. **No Alembic migrations**
5. **No Gunicorn** — Single uvicorn worker in Docker
6. **Hardcoded localhost in frontend**
7. **Weather provider converts failure to "safe/dry"** — Incorrect fallback semantics
8. **No request correlation IDs**
9. **No TTL corridor cache**
10. **No rate limiting**

