<div align="center">

<img src="frontend/public/logo.png" alt="Sadak Drishti logo" width="112" />

# Sadak Drishti AI

### Smarter navigation starts with knowing the road ahead.

An AI-assisted road intelligence and navigation prototype that brings hazard
awareness, route planning, and road-condition context into one experience.

[Open the live demo](https://sadak-drishti-ai-web.onrender.com) ·
[Explore the architecture](#-architecture) ·
[Run locally](#-run-locally) ·
[See the project poster](#-project-poster)

</div>

---

## The idea

Navigation can show where to go without telling drivers what the road is
actually like. Sadak Drishti adds a road-safety intelligence layer to a
navigation experience: view reported hazards, explore route options, and get
proximity-based warnings.

> **Prototype, not a certified safety or navigation system.** Hazard data can
> include samples and simulated values; provider availability depends on
> network access and configuration. Always follow official road signs and
> current local guidance.

## What is in this repository

- **Interactive map experience** — React, TypeScript, Leaflet, route views,
  hazard overlays, and navigation controls.
- **Road hazard awareness** — hazard APIs, corridor intelligence, and
  configurable proximity thresholds (500 m warning / 200 m critical by
  default).
- **Risk-aware route services** — route comparison and road-intelligence APIs,
  with OSRM and weather-provider integrations where available.
- **Live hazard channel** — a WebSocket endpoint for hazard updates.
- **Optional intelligence providers** — PlanetScope and Gemini integrations
  can be configured with server-side API keys.
- **Flexible local stack** — SQLite for a lightweight setup; Docker Compose
  provides PostgreSQL/PostGIS, the API, and the frontend.

### What is planned vs. implemented

The presentation poster illustrates the broader vision, including camera-based
road detection and advance alerts. This repository does **not** currently
implement or validate a YOLO/CNN road-damage detection model. The poster's
illustrative “2 KM” callout is not a measured capability; the app's configured
proximity defaults are 500 m and 200 m. Treat sample data and fallbacks as
demonstrations, not live road truth.

Authentication endpoints are intentionally **disabled** until real
authentication and persistent user handling are configured.

## 🗺️ Architecture

<p align="center">
  <img src="docs/images/architecture.svg" alt="Sadak Drishti system architecture: React and Leaflet frontend, FastAPI APIs and intelligence services, optional external providers, and SQLite or PostgreSQL/PostGIS storage" width="100%" />
</p>

**Request flow:** the browser calls the versioned FastAPI endpoints for routes,
hazards, telemetry, and road intelligence. Backend services combine local
hazard data with available provider responses, evaluate proximity and route
conditions, and use the configured database. The WebSocket endpoint can
broadcast hazard updates to connected clients.

## 🖼️ Project poster

<p align="center">
  <img src="docs/images/sadak-drishti-poster.jpg" alt="Sadak Drishti AI concept poster from the project presentation" width="440" />
</p>

*Concept poster from the project presentation. Its camera-detection and 2 km
alert panels describe the broader proposal, not verified capabilities of this
repository.*

## 🧰 Technology

| Area | Technologies |
| --- | --- |
| Web app | React 18, TypeScript, Vite, Tailwind CSS, Leaflet |
| API | Python, FastAPI, SQLAlchemy, Pydantic |
| Data | SQLite locally; PostgreSQL/PostGIS in Docker Compose |
| Integrations | Open-Meteo, OSRM, optional PlanetScope and Gemini |
| Quality | Pytest, TypeScript compiler, Vite production build |

## 🚀 Run locally

### Requirements

- Python 3.10+
- Node.js 20+
- Docker Desktop (optional)

### 1. Start the backend

From the repository root in PowerShell:

```powershell
py -3.10 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

The API is at `http://localhost:8000`; interactive API documentation is at
`http://localhost:8000/docs`.

### 2. Start the frontend

Open another terminal at the repository root:

```powershell
Copy-Item frontend\.env.example frontend\.env
Set-Location frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend's API URL can be changed with
`VITE_API_BASE_URL`. Keep provider secrets on the backend; never put them in
`VITE_*` variables.

### Run the Windows launchers

The repository also includes `start-all.bat`, `start-backend.bat`, and
`start-frontend.bat` for launching the local app on Windows.

## 🐳 Run with Docker

From the repository root:

```powershell
docker compose up --build
```

This starts the frontend, backend, and PostgreSQL/PostGIS database.

| Service | Local URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8000` |
| API docs | `http://localhost:8000/docs` |
| Health | `http://localhost:8000/health` |
| Readiness | `http://localhost:8000/ready` |

The Compose file contains development defaults. Replace database credentials
and configure explicit CORS origins before exposing a deployment to a network.

## ☁️ Free demo deployment (Render)

The repository includes a Render Blueprint for a static frontend and Docker
backend. It uses SQLite seeded with sample hazards, so no database credentials
are required for a read-only demo.

1. Open [Deploy on Render](https://render.com/deploy?repo=https://github.com/pravashsingh775/Sadak_Drishti_Ai),
   sign in, and connect your GitHub account if prompted.
2. Select the `main` branch and review the two services in `render.yaml`.
3. Deploy them on the **Free** plan.
4. Once both services are live, share the frontend URL:
   `https://sadak-drishti-ai-web.onrender.com`.

The free backend sleeps after inactivity and can take about a minute to wake.
Its filesystem is temporary, so sample data is reseeded after restarts and
user-generated data is not persistent. Free hosting is for portfolio demos,
not production or safety-critical navigation. Do not add a payment method
unless you have reviewed the provider's current usage and billing limits.

## 🔌 Optional providers

Set provider credentials in an untracked backend or root `.env` file:

| Variable | Purpose |
| --- | --- |
| `PLANET_API_KEY` | Enables authenticated PlanetScope provider features |
| `GEMINI_API_KEY` | Enables Gemini-backed Ask Maps responses |
| `PLANET_API_URL` | Planet API endpoint; defaults to the Planet Data API |
| `DATABASE_URL` | Database connection; defaults to local SQLite |
| `BACKEND_CORS_ORIGINS` | Allowed browser origins |

Open-Meteo and OSRM are public network services and need no key in the default
setup. External service availability, coverage, and response quality are not
guaranteed by this project.

## ✅ Verify

Run the backend tests from the repository root:

```powershell
.\.venv\Scripts\python.exe -m pytest backend\tests -q
```

Build and type-check the frontend:

```powershell
Set-Location frontend
npm run build
```

## 📁 Repository map

```text
backend/
  app/api/v1/       FastAPI endpoints
  app/intelligence/ Road-risk, freshness, confidence, and fusion logic
  app/providers/    Weather, satellite, and incident data providers
  app/routing/      Route calculation and route scoring
  app/services/     Road intelligence and supporting services
  tests/            Backend test suite
frontend/
  src/components/   Map, navigation, alerts, and interface components
  src/services/     Frontend API and voice services
docs/images/        README poster and architecture diagram
```

## 🤝 Contributing

Issues and pull requests are welcome. When contributing, distinguish verified
live-provider behavior from sample data and simulated UI states.

---

<div align="center">

**Sadak Drishti AI — smarter, safer, more informed journeys.**

</div>
