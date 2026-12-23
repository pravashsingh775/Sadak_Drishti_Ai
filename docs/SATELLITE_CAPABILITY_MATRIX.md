# SADAK DRISHTI AI — SATELLITE CAPABILITY & GROUND RESOLUTION MATRIX

**Sensor Suite:** PlanetScope SuperDove (Planet Labs PBC)  
**Constellation Architecture:** ~200+ CubeSats in Sun-Synchronous Low Earth Orbit (~475–500 km)  
**Sensor Modality:** Multispectral Optical Push-Frame Imager (RGB + NIR + RedEdge)  

---

## 1. Physical Specifications & Operational Parameters

| Parameter | Specification | Engineering Impact on Navigation |
| :--- | :--- | :--- |
| **Ground Sample Distance (GSD)** | **3.0 meters / pixel** (orthorectified to 3m grid) | Resolves structural corridors; cannot resolve sub-meter surface defects. |
| **Revisit Cadence** | **Daily (12–24 hours)** | Provides macro infrastructure updates; **not a live streaming video feed**. |
| **Pass Window** | ~09:30 – 11:30 AM local solar time | Daylight observations only; night hazards require ground or telemetry feeds. |
| **Delivery Latency** | 4 to 12 hours from satellite pass to L3B catalog publication | Suitable for structural updates and route changes, not immediate dynamic incident response. |
| **Spectral Bands** | Blue, Green, Red, Red-Edge, Near-IR (NIR) | Water indices (NDWI) and vegetation disruption indices allow automatic flood/slide detection. |
| **Cloud Sensitivity** | High (Optical passive) | Cloud, heavy smog, or monsoon cover obscures surface; requires multi-source fusion. |

---

## 2. Road Hazard Detectability Matrix

The 3-meter pixel limit imposes a strict physical boundary on what satellite observation can and cannot observe:

```
+-----------------------------------------------------------------------------------+
| PHYSICAL SCALE (METERS)                                                           |
| 0.1m       0.5m        1.0m        3.0m (1 PIXEL)       10.0m            30.0m    |
|   |----------|-----------|-----------|--------------------|----------------|      |
|   Micro-     Deep        Speed       Paved Lane           Bridge Cut       River  |
|   Pothole    Ruts        Bump        Width                Landslide        Flood  |
|   [INVISIBLE TO SATELLITE]           [MACRO BOUNDARY]     [HIGH CONFIDENCE]       |
+-----------------------------------------------------------------------------------+
```

### 2.1 Highly Detectable Hazards (GSD $\ge$ 3m)
1. **Broken Bridge / Incomplete Flyovers (Width $\ge$ 8–15m):**
   - Visible as abrupt structural termination, missing spans, or disconnected piers over water or roadbeds.
   - Detectable via edge contrast and spectral discontinuity against background terrain.
2. **Major Highway Washouts & Flooding:**
   - Inundation of road surfaces detectable via Normalized Difference Water Index ($NDWI = \frac{Green - NIR}{Green + NIR} > 0$).
3. **Mountainous Landslides & Slump Blocks ($\ge$ 15m):**
   - Debris flow crossing road corridor alters spectral reflectance and disrupts linear edge contours.
4. **Highway Diversions & Major Earthwork:**
   - Grading of soil, excavation trenches, and broad paved vs unpaved surface distinctions.

### 2.2 Undetectable Hazards (Below 3m GSD Threshold)
1. **Potholes & Micro-Ruts:**
   - Typical pothole diameter: 0.2m to 0.8m ($< 0.1$ of a 3m pixel). Completely undetectable by 3m optical satellites.
   - Any claim that satellite imagery detects potholes is mathematically false. Potholes require crowdsourced vehicle telemetry (accelerometer/gyroscope) or municipal inspections.
2. **Debris, Spills, & Small Animal Obstacles:**
   - Below pixel resolution threshold.
3. **Black Ice, Oil Slicks, & Surface Friction:**
   - Micro-textural changes invisible to passive multispectral sensors.

---

## 3. PlanetScope Integration Architecture

Sadak Drishti's satellite client (`backend/app/providers/planet_provider.py`) implements the official Planet Data API v1:

```mermaid
sequenceDiagram
    autonumber
    participant Router as Routing / Intelligence Engine
    participant Client as PlanetProvider
    participant API as Planet Data API v1
    participant DB as SQLite / PostgreSQL

    Router->>Client: get_latest_scene(bbox, max_cloud_cover=0.20)
    alt API Key Missing
        Client-->>Router: Status: STANDBY (UNCONFIGURED_KEY)
    else API Key Configured
        Client->>API: POST /data/v1/quick-search (PSScene, BBox, CloudFilter)
        API-->>Client: 200 OK (FeatureCollection, Item IDs, Asset URLs)
        Client->>DB: Record SatelliteObservation (item_id, acquired_utc, cloud_cover)
        Client-->>Router: Observation Metadata + Scene Availability
    end
```

### 3.1 Status & Configuration
- **Current Operational Status:** `BLOCKED — REQUIRES PLANET_API_KEY`
- **Configuration Mechanism:** To enable live satellite catalog search, populate `PLANET_API_KEY` in `backend/.env`.
- **Production Guardrail:** If the key is omitted or invalid, Sadak Drishti transparently informs the driver and intelligence engine rather than generating fabricated scenes or synthetic satellite imagery.
