# Sadak Drishti (सड़क दृष्टि) - Full System Audit Report

**Date:** September 9, 2026  
**Auditor:** Principal Software Architect, Senior Geospatial/ML/Backend/Frontend/SRE Engineer  
**Repository:** `Sadak Drishti`  
**Status:** Audit Complete — Remediation Required Before Production Release

---

## 1. Executive Summary

Sadak Drishti was initially bootstrapped as a prototype focusing on a visual camera-centric demonstration of the 500m proximity warning for the Bareilly-Badaun bridge accident scenario. While the prototype demonstrates the user-facing premise (alerting drivers before road hazards), a rigorous architectural audit reveals that **none of the production-grade geospatial, satellite data ingestion, routing, or database infrastructures are implemented**.

The current codebase relies on in-memory static GeoJSON files, straight-line Euclidean distance checks (rather than route-aware spatial topology), simulated road graphics, and stubbed satellite responses. 

This audit document details all implemented, broken, and missing capabilities, and establishes an engineering remediation plan to transition Sadak Drishti into an authentic, production-grade road intelligence and navigation platform.

---

## 2. Current Architecture & Component Inventory

```
[Current State Architecture - Monolithic Prototype]

Client (Browser)
  ├── CameraFeed (WebRTC / Synthetic 3D Canvas)
  ├── HazardOverlay (Holographic Reticles)
  ├── RadarMap (Leaflet with hardcoded coordinates)
  └── AlertBanner (Web Speech API)
        │
        ▼ (HTTP REST)
Backend (FastAPI in-memory)
  ├── Static sample_hazards.geojson (Loaded into RAM)
  ├── Proximity Engine (Pure Haversine distance to point)
  └── Planet Service (Unsplash mock thumbnails when API key absent)
```

### File Inventory & Audit Status
- `backend/app/main.py`: Functional FastAPI entrypoint with basic CORS.
- `backend/app/core/config.py`: Hardcoded defaults with basic `.env` parsing.
- `backend/app/models/hazard.py`: Simple Pydantic models; lacks relational or spatial schema.
- `backend/app/models/telemetry.py`: Telemetry point models without route state tracking.
- `backend/app/services/proximity_engine.py`: Simple point-to-point distance calculator; **lacks route awareness, trajectory projection, and network topology**.
- `backend/app/services/planet_service.py`: Basic HTTPX wrapper; returns fake Unsplash images when API key is missing. **No raster pipeline, tile server, or change detection**.
- `backend/app/data/sample_hazards.geojson`: 5 hardcoded point hazards in Delhi-NCR.
- `frontend/src/App.tsx`: Hardcoded simulation loop stepping through 9 static points; relies on camera feed as primary UI.
- `frontend/src/components/ar-hud/*`: Experimental camera and synthetic road perspective components occupying 50% of the screen.

---

## 3. Working Features (Baseline Verified)

The following components were tested and verified operational on localhost:
1. **FastAPI Server (`http://localhost:8000`)**: Starts cleanly, serves OpenAPI Swagger docs at `/docs`, and handles concurrent requests.
2. **REST API Endpoints**:
   - `GET /api/v1/hazards`: Returns 5 sample hazards (HTTP 200).
   - `GET /api/v1/hazards/geojson`: Returns valid FeatureCollection (HTTP 200).
   - `GET /api/v1/hazards/HAZ-001`: Returns individual hazard details (HTTP 200).
   - `GET /api/v1/satellite/status`: Returns provider metadata (HTTP 200).
   - `POST /api/v1/telemetry/evaluate`: Correctly evaluates threshold distance and returns alert payload (HTTP 200).
3. **Frontend Build & Asset Pipeline**:
   - `npm run build` completes in 5.13s with zero TypeScript compilation errors.
   - Vite dev server serves client at `http://localhost:5173`.
4. **Client-Side Synthesis**:
   - Web Audio API produces dual-frequency alert beeps without external assets.
   - Web Speech API synthesizes Hindi/English text warnings.

---

## 4. Broken Features & Architectural Deficiencies

### 4.1. Point-Radius Proximity vs. Route-Aware Spatial Geometry (Critical Defect)
* **Current Behavior:** The backend calculates `haversine_distance_meters(car_lat, car_lon, hazard_lat, hazard_lon)`. If `distance <= 500`, it triggers an alert.
* **Why It Is Broken:**
  - If a driver is on a parallel flyover, a service road, or a cross street 300 meters away, the alert fires erroneously (false positive).
  - If a hazard is 400 meters *behind* the driver on the highway, the alert still fires because distance is scalar and directionless.
  - If a hazard is on the opposite carriageway separated by a concrete median, the driver receives an emergency warning for a hazard they cannot encounter.
* **Requirement:** Must use real route-aware map matching: project vehicle GPS onto route polyline, measure distance *along the polyline*, verify travel heading matches segment direction, and filter out non-intersecting road segments.

### 4.2. Complete Absence of Routing Engine
* **Current Behavior:** The frontend moves along 9 hardcoded waypoints in `telemetry.py`.
* **Why It Is Broken:** A user cannot type a destination, cannot see alternative routes, and cannot receive directions. There is no route graph, no OSRM/Valhalla integration, and no graph search algorithm.
* **Requirement:** Real routing provider integration generating Candidate Routes (Fastest, Safest, Balanced) with road segment risk overlays.

### 4.3. Fake Satellite Data & Mock Placeholders
* **Current Behavior:** When `PLANET_API_KEY` is not present, `planet_service.py` returns static Unsplash photo URLs and claims to have detected hazards.
* **Why It Is Broken:** Violates core engineering principles. Fabricating satellite data obscures real data availability and misleads users about system reliability.
* **Requirement:** 
  - Direct integration with official Planet Data API (`PSScene`).
  - Clear distinction between REAL satellite scenes, cached observations, and missing data.
  - Explicit metadata: `acquired_at`, `cloud_cover`, `ground_sample_distance`, `scene_id`, and processing confidence.

### 4.4. Camera-Centric Architecture Constraint Violation
* **Current Behavior:** The primary UI relies on `CameraFeed.tsx` and synthetic 3D road perspective lines, treating the phone camera as a mandatory HUD.
* **Why It Is Broken:** Real drivers cannot and should not be required to mount phone cameras pointing out the windshield for basic navigation. The product must be **software-only**, relying on geospatial road intelligence.
* **Requirement:** Move all camera/AR HUD components to an optional/experimental view. The core application must be a full-fledged Google Maps-style navigation interface.

---

## 5. Missing Production Features

1. **Database Layer:** No PostgreSQL/PostGIS database exists. All data is volatile in RAM.
2. **Multi-Source Road Intelligence Fusion Engine:** No multi-provider architecture. Government feeds, weather data, and incident providers are absent.
3. **Road Quality & Health Scoring Model:** No mathematical cost function weighting travel time, safety risk, hazard severity, data freshness, and road closure penalties.
4. **Data Provenance & Freshness Engine:** No tracking of observation age, decay rates, or evidence confidence scores.
5. **Rerouting on Active Hazards:** No capability to detect an emerging road closure mid-navigation and dynamically compute an alternative detour.
6. **Containerization:** No `Dockerfile` or `docker-compose.yml` for reproducible multi-service deployment.
7. **Automated Testing Suite:** 0 unit tests, 0 integration tests, 0 end-to-end tests across both backend and frontend.
8. **Observability & Health Endpoints:** Missing `/health`, `/ready`, request IDs, and structured logging.

---

## 6. Security & Compliance Audit

| Risk Item | Severity | Current State | Remediation Required |
| :--- | :---: | :--- | :--- |
| **Planet API Credentials** | High | Read via env; fallback exposed mock | Ensure backend-only isolation; strict validation |
| **CORS Configuration** | Medium | Wildcard `["*"]` | Restrict to application origins in production |
| **Input Validation** | Medium | Basic Pydantic types | Add strict bounds checking on coordinate ranges (-90 to 90, -180 to 180) |
| **SQL Injection** | Low | No SQL DB currently | When implementing PostGIS, use parameterized queries / SQLAlchemy ORM |
| **Rate Limiting** | Medium | Unrestricted API access | Add slowapi / Redis rate limiting on telemetry and search endpoints |

---

## 7. Recommended Remediation Plan & Phase Roadmap

### Phase 1: Architecture Restructuring & Provider Interfaces
- Isolate camera/AR components into `optional/experimental/`.
- Establish clean provider abstractions: `SatelliteProvider`, `WeatherProvider`, `IncidentProvider`, `GovernmentDataProvider`.

### Phase 2: Database & Geospatial Foundation
- Implement SQLAlchemy 2.0 with GeoAlchemy2 / SQLite Spatialite & PostGIS compatibility.
- Define database schemas: `RoadSegment`, `HazardEvent`, `SatelliteScene`, `RoadObservation`, `RouteSession`.

### Phase 3: Official PlanetScope Satellite Pipeline
- Implement official Planet Data API client (`PSScene` quick-search, catalog, scene selector).
- Implement metadata extraction, cloud cover filtering, scene caching, and rate limiting.
- Never fake satellite responses; present actual satellite freshness timestamps.

### Phase 4: Road Intelligence Fusion & Health Scoring
- Implement `backend/app/intelligence/`:
  - `fusion_engine.py`: Combines satellite, weather, incidents, and road observations.
  - `confidence_engine.py`: Calculates multi-source corroboration confidence.
  - `freshness_engine.py`: Computes age-based confidence decay (FRESH, AGING, STALE).
  - `road_health.py`: Multi-factor route cost function (`TravelTime + SafetyRisk + HazardSeverity + Uncertainty + ClosurePenalty`).

### Phase 5: Real Routing Engine & Route Ranking
- Implement real road network routing (OSRM / OpenRouteService / Graph engine).
- Compute candidate routes: **Fastest**, **Safest**, **Balanced**.
- Map route geometries to road segments and overlay fused hazard risks.

### Phase 6: Route-Aware 500m & 200m Alert Engine
- Project vehicle coordinates onto active route polyline.
- Compute distance-along-route, travel direction, and upcoming hazard intersections.
- Implement deduplication, cooldowns, and severity escalation (500m Warning, 200m Critical).

### Phase 7: Live Navigation & Dynamic Rerouting
- Real-time GPS progression and continuous hazard monitoring.
- Dynamic rerouting event trigger when a critical road closure is detected ahead.

### Phase 8: Google Maps-Grade Production Frontend
- Clean navigation UI: Destination search, autocomplete, route selection cards.
- Live navigation view with turn-by-turn instruction card, speed indicator, and upcoming hazard banner.
- Satellite intelligence inspection drawer with real metadata.

### Phase 9: Testing, Observability & Containerization
- Comprehensive test suite: Unit, integration, geospatial, routing, and alert tests.
- Structured logging, `/health` and `/ready` endpoints.
- Multi-container `Dockerfile` and `docker-compose.yml`.

---

## 8. Conclusion
The repository currently represents a rapid visual proof-of-concept. To meet production standards, the entire backend must be upgraded with genuine geospatial spatial indexing, route-aware proximity mathematics, official PlanetScope satellite handling, multi-source intelligence fusion, and real routing capabilities.

