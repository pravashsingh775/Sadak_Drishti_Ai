# 🚗 Sadak Drishti (सड़क दृष्टि) - Enterprise AI & Satellite Indian Road Navigation

Sadak Drishti has been upgraded into an enterprise-grade, risk-aware navigation platform built specifically for Indian roads, highways, and ghats.

---

## 🚀 Key Innovations & Features Implemented

### 1. 🛣️ Multi-Stop Waypoints & Specialized Indian Route Avoidance
- **`+ Add Stop` Waypoint Routing**: Chain multiple waypoints with dynamic shortest-path sequencing.
- **Indian Avoidance Filters**:
  - `Avoid Toll Plazas (FASTag)`
  - `Avoid Unpaved / Broken Kachha Roads`
  - `Avoid Severe Potholes & Flooded Dips`
- **Calibrated Travel Modes**:
  - 🚗 **Car / Taxi**: Standard highway cruising with high-speed bypasses.
  - 🏍️ **Two-Wheeler**: Allows narrow gallis and bypasses car-only expressways with lower time cost.
  - 🚚 **Commercial Truck**: Routes via NHAI heavy-vehicle bypasses, avoiding narrow flyovers and restricted urban zones.
  - ⚡ **Electric Vehicle (EV)**: Speed-optimized with regenerative braking and topography considerations.

---

### 2. ⚠️ 1-Tap Crowdsourced Road Hazard Reporter & Bayesian Community Verification
- **1-Tap Report Modal (`ReportHazardModal.tsx`)**:
  - Report 6 key Indian road incidents: **Pothole**, **Unmarked Speed Breaker**, **Waterlogging / Waterlogged Dip**, **Accident Zone**, **Police Checking / Choke**, **Stray Cattle on Road**.
- **Active Navigation HUD `"Still There? 👍 / 👎"`**:
  - Prompts approaching drivers when within 300m of a reported hazard.
  - Bayesian confidence score updates: boosts active hazards or automatically decays false/cleared incidents.

---

### 3. 🚦 Color-Coded Traffic Flow Polylines & Official Indian Speed Limits
- **Segmented Traffic Polylines**:
  - 🟢 **Green (Normal Flow)**
  - 🟡 **Amber (Moderate Slowdown / Congestion)**
  - 🔴 **Red (Heavy Traffic / Choke Point)**
- **Indian Speed Limit Signboards (`[ 50 ]`, `[ 80 ]`, `[ 100 ]`, `[ 120 ]`)**:
  - Automatically identifies highway type (Expressway, National Highway NH-44, Urban Arterial).
  - Prominent **red flash alert & audio warning** when the vehicle exceeds the speed limit.

---

### 4. ⚡ EV Battery Range SoC Planner & Indian CPO Charging Allocator
- **Real-Time SoC (State-of-Charge) Estimator**:
  - Computes remaining battery percentage upon reaching destination.
  - Recommends charging stops when battery drops below safe reserve margin (20%).
- **Verified Indian CPO Network Integration**:
  - Filter verified charging stations by network: **Tata Power EZ Charge**, **Jio-BP Pulse**, **Statiq**, **Ather Grid**, **Zeon Charging**.
  - Supports CCS2 (60kW / 120kW DC Fast), Type-2 AC, and Bharat AC-001 plugs.

---

### 5. 📡 Real-Time WebSocket Broadcasting & PWA Offline Map Tile Caching
- **Live WebSocket Grid (`/ws/hazards`)**:
  - Instantly broadcasts new hazard reports and community confirmations to all active drivers in real time without polling.
- **PWA & Offline Service Worker (`sw.js` & `manifest.json`)**:
  - Pre-caches application shell and intercepts Leaflet map tile requests (OpenStreetMap, CartoDB, ArcGIS Satellite) into `CacheStorage`.
  - Guarantees continuous navigation visibility through remote tunnels, mountain passes, and rural blindspots.

---

## 🧪 Verification & Test Results
- **Backend Test Suite:** **95/95 PASSED (100%)** via `pytest backend/tests`
- **Frontend Production Build:** **0 errors** compiled cleanly via `tsc && vite build` in ~3.4s

