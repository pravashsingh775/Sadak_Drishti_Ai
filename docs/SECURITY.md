# Sadak Drishti - Security & Compliance Architecture

## 1. Threat Model & Security Posture
Sadak Drishti processes vehicle telemetry and geospatial intelligence. The security framework ensures driver privacy, prevents credential leakage, and protects the integrity of safety-critical hazard alerts.

---

## 2. Key Security Safeguards

### A. Satellite API Credential Isolation
* **Zero Client-Side Exposure:** `PLANET_API_KEY` is loaded strictly on the backend via environment variables (`backend/app/core/config.py`).
* Under no circumstances is the API key shipped to the frontend bundle or client state.
* The frontend interacts only with authenticated reverse-proxy endpoints (`/api/v1/satellite/*`).

### B. Input Validation & Bounds Enforcement
* All latitude and longitude inputs are validated via Pydantic:
  * Latitude: strictly bounded `[-90.0, 90.0]`
  * Longitude: strictly bounded `[-180.0, 180.0]`
* Out-of-bounds requests are rejected at the edge with HTTP 422 Unprocessable Entity (verified in automated test suite).

### C. SQL Injection Prevention
* Database operations use **SQLAlchemy 2.0 ORM** with parameterized queries.
* Raw string concatenation into SQL statements is strictly prohibited.

### D. CORS Policy
* In development, CORS is open for localhost testing.
* In production deployment, `BACKEND_CORS_ORIGINS` must be set to the specific production domain.

### E. Rate Limiting & Denial of Service Protection
* Route calculation and satellite scene queries are throttled to prevent resource exhaustion.
* Background workers handle heavy geospatial and satellite operations asynchronously without blocking navigation requests.

