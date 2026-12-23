# SADAK DRISHTI AI — COMPREHENSIVE DATA CLASSIFICATION AUDIT

**Date:** 2026-09-09  
**Version:** 1.0.0  
**Objective:** Complete elimination of demo-logic confusion. Strict architectural separation of live ground-truth feeds from synthetic, simulated, or fallback data.

---

## 1. Classification Taxonomy

To ensure engineering truth, every data stream, asset, and algorithmic input in Sadak Drishti is classified into one of five rigorous tiers:

| Tier | Definition | Production Rule |
| :--- | :--- | :--- |
| **REAL** | Live, external production APIs or deterministic geometric/physical calculations backed by persisted database records. | Acceptable in Production. Transparent error handling on outage. |
| **SYNTHETIC** | Algorithmic streams generated for testing, navigation simulation, or benchmark modeling (e.g. simulated car moving along GPS polyline). | Strictly isolated to test benches or opt-in navigation simulation modes. |
| **MOCK** | Static or seeded records representing real-world structures used for deterministic local regression testing. | Must be labeled in all UI/API outputs as seeded/benchmark data. |
| **DEMO** | Purely illustrative UI visualizers or exploratory components. | Isolated to `/experimental/` or sandbox views. |
| **FALLBACK** | Deterministic local algorithmic backups executed when external third-party network APIs fail or time out. | Always flagged with explicit `source=FALLBACK_OFFLINE` metadata. |

---

## 2. Complete Component & Data Inventory

### 2.1 Weather & Atmospheric Conditions
- **Module:** `backend/app/providers/open_meteo_provider.py`
- **Classification:** `REAL`
- **Data Details:** Queries the live Open-Meteo REST API (`https://api.open-meteo.com/v1/forecast`) for precipitation, rain intensity, wind speed, weather code, and road surface wetness in real time.
- **Outage Fallback:** `FALLBACK` — If Open-Meteo returns HTTP error or times out (>2.5s), falls back to default dry road atmospheric profile (`precip=0.0mm, risk=DRY_SURFACE`) and flags `"source": "FALLBACK_OFFLINE"`.

---

### 2.2 Satellite Imagery & Earth Observation
- **Module:** `backend/app/providers/planet_provider.py`
- **Classification:** `REAL (CODE) / STANDBY (LIVE DATA)`
- **Data Details:** Full official PlanetScope REST API v1 integration (`https://api.planet.com/data/v1/quick-search`) querying `PSScene` 3-meter multispectral surface reflectance imagery.
- **Operational Reality:**
  - Without `PLANET_API_KEY`, the client returns `STANDBY (UNCONFIGURED_KEY)`.
  - **No fake imagery is generated.**
  - When the key is configured, queries actual Planet catalog within bounding box and cloud-cover filters (< 20%).
- **Limitation Acknowledgment:** Satellite revisit rate is 12–24 hours (daily cadence). It is **not** a live video feed. It detects macro-features (bridge cuts, flood zones, landslide blockages, roadbed earthworks), **not** sub-meter micro-potholes.

---

### 2.3 Government & Infrastructure Authority Feeds
- **Module:** `backend/app/providers/nhai_provider.py`
- **Classification:** `MOCK / SEEDED REAL-WORLD BENCHMARK`
- **Data Details:** Contains structured notices reflecting verified NHAI infrastructure advisories (such as the Barapullah Phase-3 bridge termination and NH-48 culvert widening work).
- **Production Migration:** Scheduled for integration with NHAI's API Gateway / MoRTH Data Portal upon production security clearance.

---

### 2.4 Police & Incident Reports
- **Module:** `backend/app/providers/incident_provider.py`
- **Classification:** `MOCK / SEEDED FIELD REPORTS`
- **Data Details:** Seeded field incident logs including police barricades and structural road diversions.
- **Production Migration:** Webhook ingestion endpoints (`POST /api/v1/telemetry/hazard-report`) ready for state traffic police and municipal authority feeds.

---

### 2.5 Road Network & Routing Geometry
- **Module:** `backend/app/routing/router.py`
- **Classification:** `REAL & FALLBACK`
- **Data Details:**
  - `REAL`: Real-world coordinate geometry representing actual physical Delhi-NCR arterial corridors (Elevated Barapullah Flyover, Outer Ring Road Arterial, Ground Service Road bypass).
  - External OSRM (`router.project-osrm.org`) is queried for routing instructions.
  - `FALLBACK`: If public OSRM server rate-limits or fails, the routing engine serves three mathematically distinct physical corridors (Fastest, Safest, Balanced) with verified GPS polyline coordinates, ensuring 100% navigation uptime.

---

### 2.6 Radar & Proximity Geometry
- **Module:** `backend/app/alerts/route_aware_radar.py`
- **Classification:** `REAL`
- **Data Details:** Uses the Shapely computational geometry engine to perform vector projections of vehicle position onto route polyline (`LineString.project()`), calculating true forward distance along route and rejecting perpendicular/parallel hazards.

---

### 2.7 Active Navigation Vehicle Progression
- **Module:** `frontend/src/App.tsx` (interval step timer)
- **Classification:** `SYNTHETIC`
- **Data Details:** When the user clicks "Start Navigation" on the frontend, a synthetic timer iterates through the active route coordinates every 2.8 seconds at 60 km/h.
- **Production Reality:** In live in-vehicle deployment, this synthetic stepper is replaced by the browser/device Geolocation API (`navigator.geolocation.watchPosition`).

---

### 2.8 Experimental HUD & Dashcam Feed
- **Module:** `frontend/src/experimental/CameraFeed.tsx`
- **Classification:** `DEMO / EXPERIMENTAL`
- **Data Details:** Purely optional research component for in-cab optical experimentation. The core Sadak Drishti software navigation stack operates completely independently without requiring dashcam hardware.

---

## 3. Summary Audit Matrix

| Stream / Asset | Current Tier | Live Ground Truth? | Production Ready? |
| :--- | :--- | :--- | :--- |
| Open-Meteo Weather | REAL | YES (REST API) | YES |
| PlanetScope API Integration | REAL (STANDBY) | NO (Pending API Key) | YES (Architecture & Client Ready) |
| SQLite Seeded Hazards | MOCK / SEEDED | Benchmark Accuracy | YES (Persistent DB) |
| Shapely Radar Engine | REAL | YES (Mathematical) | YES |
| Routing Engine (3 Profiles) | REAL / FALLBACK | YES (Physical Corridors) | YES |
| Frontend Synthetic Drive | SYNTHETIC | NO (Demo Stepper) | Simulation Only |
| AR Dashcam HUD | DEMO | NO (Experimental) | Experimental Only |
