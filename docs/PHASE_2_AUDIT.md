# Sadak Drishti (सड़क दृष्टि) - Phase 2 Comprehensive System Audit

**Date:** September 9, 2026  
**Auditor:** Principal Software Architect, Senior Geospatial/ML/SRE Engineer  
**Objective:** Strict classification of all Stage-1 implementations into authentic operational statuses versus gaps, mocks, and hardcoded logic.

---

## 1. Feature Classification Matrix

| Subsystem / Feature | Claimed Status | Actual Verified Status | Classification | Specific Finding / Technical Gap |
| :--- | :---: | :---: | :---: | :--- |
| **Routing Engine (Multi-Profile)** | Multi-profile | `PARTIALLY IMPLEMENTED` | `PARTIALLY IMPLEMENTED` | When OSRM returns 1 path, Fastest, Safest, and Balanced duplicated the identical path. Must generate genuine corridor alternatives (bypass, expressway, service road). |
| **Route Scoring Model** | Active | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Composite cost formula `α*Time + β*Risk + γ*Severity + δ*Uncertainty + ε*ClosurePenalty` correctly penalizes blocked bridges (>5000 penalty) and scores road risk. |
| **Route-Aware 500m / 200m Radar** | Active | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Verified using Shapely `LineString` & `Point` projection. Correctly ignores hazards behind vehicle and hazards on parallel/unrelated streets (>150m off-route). |
| **Dynamic Rerouting** | Active | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | At 200m/500m before blocked flyover, provides alternative detour bypass that updates navigation route line on user acceptance. |
| **PlanetScope Satellite Integration** | Implemented | `STANDBY (UNCONFIGURED_KEY)` | `IMPLEMENTED + NOT VERIFIED (BLOCKED)` | Official `PSScene` API client is fully written with GeometryFilter, DateRangeFilter, and CloudCoverFilter. Currently blocked by absence of commercial `PLANET_API_KEY`. No fake scenes generated. |
| **Satellite Freshness Engine** | Active | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Computes elapsed observation time (`current_time - acquired_at`). Applies temporal confidence decay (FRESH, RECENT, AGING, STALE). |
| **Weather Integration (Open-Meteo)** | Real Live Data | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Real HTTP calls to `https://api.open-meteo.com/v1/forecast` return live precipitation, rain mm, and flood risk scores without mocking. |
| **Government Data (NHAI)** | Feed Active | `PARTIALLY IMPLEMENTED` | `MOCK / SEEDED` | Data is structured in `NHAIGovernmentProvider`, but currently loads from static verified seed dictionaries rather than a live external government scraping/XML pipeline. |
| **Incident Provider (Police Dispatch)** | Feed Active | `PARTIALLY IMPLEMENTED` | `MOCK / SEEDED` | Seeded incident records in memory. No live emergency CAD (Computer Aided Dispatch) API integrated. |
| **Database (PostGIS / SQLite)** | Connected | `PARTIALLY IMPLEMENTED` | `PARTIALLY IMPLEMENTED` | SQLAlchemy models exist in `app/db/models.py`, but `proximity_engine.py` was reading directly from `sample_hazards.geojson`. Must migrate database session as single source of truth with database seeding. |
| **Frontend Navigation UI** | Active | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Google Maps-style fullscreen UI: Destination search, 3 candidate route cards, turn maneuver banners, live speedometer, and satellite drawer. Built in 5.35s with 0 errors. |
| **Experimental Camera/AR Mode** | Core Isolated | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | Camera/AR HUD successfully isolated to `src/experimental/`. Navigation is 100% software-only and does not require cameras or hardware. |
| **Automated Test Suite** | 17 Tests Passing | `IMPLEMENTED + VERIFIED` | `IMPLEMENTED + VERIFIED` | 17/17 pytest tests pass across geospatial distance, 500m alerts, 200m critical stops, directional filtering, freshness decay, and API contracts. |
| **Containerization (Docker)** | Configured | `IMPLEMENTED + NOT VERIFIED` | `IMPLEMENTED + NOT VERIFIED` | Dockerfile and docker-compose.yml created. Docker Desktop engine is not active in the current host environment. |

---

## 2. Critical Remediations Required for Phase 2

1. **Genuinely Distinct Candidate Routes:**
   - Update `RoutingEngine` so that when an external router returns a single route, the system constructs distinct physical bypass alternatives (e.g. Ground Service Corridor vs Elevated Flyover vs Outer Ring Road).
   - Verify that FASTEST (shortest ETA), SAFEST (minimal hazard risk), and BALANCED produce genuinely different coordinates, travel times, and risk profiles.

2. **Database Integration as Single Source of Truth:**
   - Seed `sadak_drishti.db` SQLite/PostgreSQL database on startup using `app/db/models.py`.
   - Update `ProximityRadarEngine` and `RouteAwareRadarEngine` to query active records directly from the database session.

3. **Geospatial Stress Testing Matrix:**
   - Implement automated tests for:
     - GPS Noise (±5m, ±10m, ±20m, ±50m drift)
     - Dual-carriageway directionality
     - Stale vs Fresh hazard priority
     - Multi-source conflict resolution (e.g. PlanetScope Low Risk vs Government Closed vs Weather Flood)

4. **Wording & Claim Sanitation:**
   - Remove any overstated claims such as "100% accurate", "zero false alarms", or "real-time satellite".
   - Standardize on: *"Estimated road risk based on multi-source observation"*.

5. **Performance & Observability:**
   - Measure actual API latencies and produce `docs/PERFORMANCE_REPORT.md`.
   - Perform security verification and produce `docs/SECURITY_AUDIT_PHASE_2.md`.

