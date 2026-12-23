# SADAK DRISHTI AI — PHASE 3 BASELINE AUDIT RECORD

**Date:** 2026-09-09  
**System Status:** PHASE 3 INITIATION — BASELINE FREEZE  
**Classification:** Level 2 (Integrated Real-Data Prototype) transitioning to Level 3 Candidate  

---

## 1. Baseline Test Execution Results

The automated regression test suite was executed prior to any Phase 3 modifications.

```text
============================= test session starts =============================
platform win32 -- Python 3.10.0, pytest-9.1.1, pluggy-1.6.0
rootdir: C:\Users\PRAVASH\Desktop\Sadak Drishti\backend
plugins: anyio-4.15.1, asyncio-1.4.0
collected 27 items

tests/test_api.py::test_health_endpoint PASSED                           [  3%]
tests/test_api.py::test_ready_endpoint PASSED                            [  7%]
tests/test_api.py::test_route_calculation_api PASSED                     [ 11%]
tests/test_api.py::test_route_progress_500m_alert_api PASSED             [ 14%]
tests/test_api.py::test_input_validation_invalid_coordinates PASSED      [ 18%]
tests/test_failure_recovery.py::test_planet_unconfigured_key_handling PASSED [ 22%]
tests/test_failure_recovery.py::test_weather_api_failure_fallback PASSED [ 25%]
tests/test_failure_recovery.py::test_routing_fallback_corridors PASSED   [ 29%]
tests/test_geospatial.py::test_haversine_distance_calculation PASSED     [ 33%]
tests/test_geospatial.py::test_hazard_500m_ahead_triggers_warning PASSED [ 37%]
tests/test_geospatial.py::test_hazard_200m_ahead_triggers_critical_stop PASSED [ 40%]
tests/test_geospatial.py::test_hazard_behind_user_is_ignored PASSED      [ 44%]
tests/test_geospatial.py::test_hazard_on_unrelated_road_is_ignored PASSED [ 48%]
tests/test_geospatial_matrix.py::test_opposite_carriageway_hazard_ignored PASSED [ 51%]
tests/test_geospatial_matrix.py::test_gps_noise_tolerance_along_route[5.0] PASSED [ 55%]
tests/test_geospatial_matrix.py::test_gps_noise_tolerance_along_route[10.0] PASSED [ 59%]
tests/test_geospatial_matrix.py::test_gps_noise_tolerance_along_route[20.0] PASSED [ 62%]
tests/test_geospatial_matrix.py::test_gps_noise_tolerance_along_route[45.0] PASSED [ 66%]
tests/test_geospatial_matrix.py::test_expired_hazard_rejection PASSED    [ 70%]
tests/test_geospatial_matrix.py::test_multi_source_conflict_deterministic_safety_priority PASSED [ 74%]
tests/test_intelligence.py::test_freshness_engine_fresh_status PASSED    [ 77%]
tests/test_intelligence.py::test_freshness_engine_stale_status PASSED    [ 81%]
tests/test_intelligence.py::test_confidence_multi_source_corroboration PASSED [ 85%]
tests/test_intelligence.py::test_evidence_provenance_audit_record PASSED [ 88%]
tests/test_routing.py::test_candidate_routes_generation PASSED           [ 92%]
tests/test_routing.py::test_closed_road_heavy_penalty PASSED             [ 96%]
tests/test_routing.py::test_multiple_hazards_cumulative_risk PASSED      [100%]

======================= 27 passed, 2 warnings in 4.67s ========================
```

---

## 2. Frontend Production Build Baseline

The frontend build was executed via `npm run build` with TypeScript strict type checking and Vite production bundling.

```text
> sadak-drishti-frontend@1.0.0 build
> tsc && vite build

vite v5.4.21 building for production...
transforming...
✓ 1535 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   1.15 kB │ gzip:   0.68 kB
dist/assets/index-CGeM6-GM.css   29.56 kB │ gzip:   6.02 kB
dist/assets/index-BTQjpsav.js   339.59 kB │ gzip: 103.20 kB
✓ built in 5.00s
```

**Status:** Clean production build, 0 compilation errors, 0 type errors.

---

## 3. Endpoints Baseline Verification

### GET `/health`
```json
{
  "status": "HEALTHY",
  "service": "Sadak Drishti (सड़क दृष्टि)",
  "version": "1.0.0"
}
```

### GET `/ready`
```json
{
  "status": "READY",
  "database": "CONNECTED",
  "hazards_loaded": 5,
  "providers": {
    "planetscope_satellite": "STANDBY (UNCONFIGURED_KEY)",
    "open_meteo_weather": "ONLINE",
    "nhai_government_feed": "ONLINE",
    "police_incidents_feed": "ONLINE"
  }
}
```

---

## 4. End-to-End Pipeline Trace Baseline

Script `backend/scripts/trace_pipeline.py` execution verified all 6 architectural stages:

1. **Stage 1 (Sensors & Ingestion):**
   - Weather: Open-Meteo REST live query returned `DRY_SURFACE` (0.0mm precip).
   - Satellite: PlanetScope API client initialized in honest `STANDBY (UNCONFIGURED_KEY)` state.
   - Government: NHAI feed returned 1 verified structure closure notice.
2. **Stage 2 (Fusion Engine):** Corroborated 3 active multi-source hazards.
3. **Stage 3 (Evidence Assessment):**
   - Hazard: `Incomplete Flyover - Structure End Barricaded`
   - Confidence: `0.95` (Bayesian corroboration)
   - Freshness: `FRESH` (0m elapsed)
4. **Stage 4 (Road Health Scoring):** Risk Level `BLACK`, Score `201.5`, Passable `False`.
5. **Stage 5 (Routing Engine Candidate Generation):**
   - Corridor 1 (Direct Flyover): 11.0 min, Risk `BLACK` (contains critical break)
   - Corridor 2 (Outer Bypass): 13.0 min, Risk `GREEN`
   - Corridor 3 (Ground Service Bypass): 14.5 min, Risk `GREEN`
6. **Stage 6 (Route-Aware Radar):**
   - Simulated position: 28.6218, 77.2158 (442.8m from break)
   - Alert: `WARNING_500M` triggered
   - Detour Reroute: Generated alternative ground service bypass
