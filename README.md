# Sadak Drishti

Sadak Drishti is a React and FastAPI road-safety application that combines map visualization, route calculation, hazard reporting, and optional live provider integrations.

## Implemented areas

- React + TypeScript + Vite frontend with Leaflet, route navigation views, hazard overlays, voice announcements, and camera/HUD components.
- FastAPI backend with route, hazard, telemetry, road-intelligence, satellite, authentication, health, and readiness endpoints.
- Haversine-based proximity evaluation with configurable 500 m warning and 200 m critical thresholds.
- SQLite for local development and PostgreSQL/PostGIS support through Docker configuration.
- Open-Meteo weather, OSRM routing, and PlanetScope/Gemini integrations where credentials or network access are available.
- Pytest backend coverage and a TypeScript/Vite production build.

Provider and satellite availability is environment-dependent. The project includes sample hazard data and demo/simulated UI flows; do not treat fallback values or sample records as live road conditions.

## Prerequisites

- Python 3.10+
- Node.js 20+
- Docker Desktop (optional)

## Local setup

### Backend

From the project root:

```powershell
copy .env.example .env
.\venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

Or use the included Windows launcher:

```powershell
.\start-backend.bat
```

The backend is available at `http://localhost:8000`; interactive docs are at `http://localhost:8000/docs`. Startup initializes and seeds the configured database when the sample database is empty.

For a backend-local environment file, copy `backend\.env.example` to `backend\.env`.

### Frontend

In a second terminal:

```powershell
copy frontend\.env.example frontend\.env
cd frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`.

`VITE_API_BASE_URL` may be changed for a remote backend. API keys are server configuration and should not be placed in `VITE_*` variables.

## Docker

The Compose stack starts PostgreSQL/PostGIS, the backend, and the production frontend:

```powershell
docker compose up --build
```

Override database defaults and add provider credentials through environment variables or an untracked root `.env` file. Do not commit credentials.

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Backend health: `http://localhost:8000/health`
- Backend readiness: `http://localhost:8000/ready`

## Optional external providers

- `PLANET_API_KEY`: enables authenticated PlanetScope provider features. The frontend falls back to a public high-resolution Esri basemap when no Planet key is supplied.
- `GEMINI_API_KEY` or `GOOGLE_API_KEY`: enables the Gemini-backed Ask Maps response. Otherwise the backend uses its grounded local response.
- Open-Meteo and OSRM public APIs are contacted without credentials. Availability and responses depend on network access and provider service status.

## Verification

Run the backend tests:

```powershell
.\venv\Scripts\python.exe -m pytest backend/tests -q
```

Run the frontend build:

```powershell
cd frontend
npm run build
```
