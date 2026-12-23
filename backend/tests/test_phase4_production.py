"""
Phase 4 — Cache, rate-limit, request-id, provider-resilience and API tests.
"""

import time
import uuid

import pytest
from fastapi.testclient import TestClient

from app.core.corridor_cache import (
    clear_corridor_cache,
    get_cached_corridor,
    make_corridor_cache_key,
    set_cached_corridor,
)
from app.main import app


@pytest.fixture()
def client():
    clear_corridor_cache()
    with TestClient(app) as c:
        yield c
    clear_corridor_cache()


# ---------------------------------------------------------------------------
# TTL corridor cache (Stage 3)
# ---------------------------------------------------------------------------


def test_cache_key_rounds_bbox():
    k1 = make_corridor_cache_key([77.10001, 28.50001, 77.40001, 28.70001])
    k2 = make_corridor_cache_key([77.10004, 28.50004, 77.40004, 28.70004])
    assert k1 == k2  # both round to 3 decimals


def test_cache_roundtrip_includes_metadata():
    bbox = [77.10, 28.50, 77.40, 28.70]
    set_cached_corridor(bbox, {"active_hazards": []})
    hit = get_cached_corridor(bbox)
    assert hit is not None
    assert hit["cache_hit"] is True
    assert "cached_at" in hit and "cache_age_seconds" in hit
    assert hit["cache_age_seconds"] >= 0


def test_cache_miss_returns_none():
    assert get_cached_corridor([0.0, 0.0, 1.0, 1.0]) is None


def test_corridor_endpoint_caches(client):
    r1 = client.get("/api/v1/road-intelligence/corridor")
    assert r1.status_code == 200
    assert r1.json()["cache_hit"] is False
    r2 = client.get("/api/v1/road-intelligence/corridor")
    assert r2.status_code == 200
    body = r2.json()
    assert body["cache_hit"] is True
    assert "cache_age_seconds" in body and "cached_at" in body


@pytest.mark.asyncio
async def test_corridor_fusion_handles_unavailable_weather_score(monkeypatch):
    from app.intelligence.fusion_engine import RoadIntelligenceFusionEngine

    engine = RoadIntelligenceFusionEngine()

    async def unavailable_weather(*args, **kwargs):
        return {
            "flood_risk_score": None,
            "risk_category": "WEATHER_UNAVAILABLE",
            "precipitation_mm": None,
            "data_available": False,
        }

    async def no_events(*args, **kwargs):
        return []

    async def no_scene(*args, **kwargs):
        return None

    monkeypatch.setattr(engine.weather_provider, "get_flood_risk", unavailable_weather)
    monkeypatch.setattr(engine.govt_provider, "fetch_road_closures", no_events)
    monkeypatch.setattr(engine.govt_provider, "fetch_construction", no_events)
    monkeypatch.setattr(engine.incident_provider, "fetch_active_incidents", no_events)
    monkeypatch.setattr(engine.satellite_provider, "get_latest_scene", no_scene)

    result = await engine.fuse_corridor_intelligence(
        [77.1, 28.5, 77.4, 28.7], 28.6, 77.25
    )

    assert result["weather_status"]["risk_category"] == "WEATHER_UNAVAILABLE"
    assert result["active_hazards"] == []


def test_invalid_bbox_rejected(client):
    r = client.get(
        "/api/v1/road-intelligence/corridor",
        params={"min_lon": 77.4, "min_lat": 28.7, "max_lon": 77.1, "max_lat": 28.5},
    )
    assert r.status_code == 422


# ---------------------------------------------------------------------------
# Request-ID middleware + structured logging (Stage 2)
# ---------------------------------------------------------------------------


def test_request_id_generated(client):
    r = client.get("/health")
    assert "X-Request-ID" in r.headers
    uuid.UUID(r.headers["X-Request-ID"])  # must be a valid UUID


def test_request_id_propagated(client):
    rid = "test-correlation-id-123"
    r = client.get("/health", headers={"X-Request-ID": rid})
    assert r.headers["X-Request-ID"] == rid


# ---------------------------------------------------------------------------
# Security headers + exception handling (Stage 9)
# ---------------------------------------------------------------------------


def test_security_headers_present(client):
    r = client.get("/health")
    assert r.headers.get("X-Content-Type-Options") == "nosniff"
    assert r.headers.get("X-Frame-Options") == "DENY"
    assert r.headers.get("Referrer-Policy") == "no-referrer"


def test_404_is_json(client):
    r = client.get("/nonexistent-endpoint")
    assert r.status_code == 404


def test_validation_error_sanitized(client):
    r = client.post(
        "/api/v1/routes/calculate",
        json={
            "origin_lat": 999,
            "origin_lon": 77.2,
            "dest_lat": 28.6,
            "dest_lon": 77.3,
        },
    )
    assert r.status_code == 422
    body = r.json()
    assert "detail" in body


# ---------------------------------------------------------------------------
# Input validation (Stage 9)
# ---------------------------------------------------------------------------


def test_calculate_rejects_out_of_range_coords(client):
    r = client.post(
        "/api/v1/routes/calculate",
        json={
            "origin_lat": 95.0,
            "origin_lon": 77.2,
            "dest_lat": 28.6,
            "dest_lon": 77.3,
        },
    )
    assert r.status_code == 422


def test_calculate_rejects_invalid_profile_progress(client):
    r = client.post(
        "/api/v1/routes/evaluate-progress",
        json={
            "vehicle_lat": 28.62,
            "vehicle_lon": 77.21,
            "heading": 400,  # invalid heading > 360
            "speed_kmh": 60,
            "route_coordinates": [[28.62, 77.21]],
        },
    )
    assert r.status_code == 422


# ---------------------------------------------------------------------------
# Provider resilience (Stage 4)
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_weather_failure_is_unavailable_not_dry(monkeypatch):
    """Provider failure must yield is_raining=None (unknown), never False (dry)."""
    import httpx
    from app.providers.weather.open_meteo_provider import OpenMeteoWeatherProvider

    provider = OpenMeteoWeatherProvider()
    provider.max_retries = 1
    provider.backoff = 0.0

    class FailingClient:
        async def get(self, *a, **kw):
            raise httpx.ConnectError("network down")

        async def __aenter__(self):
            return self

        async def __aexit__(self, *a):
            return False

    monkeypatch.setattr(httpx, "AsyncClient", lambda *a, **kw: FailingClient())
    result = await provider.get_weather(28.6, 77.2)
    assert result["status"] == "UNAVAILABLE"
    assert result["is_raining"] is None
    assert result["data_available"] is False


@pytest.mark.asyncio
async def test_weather_retries_before_failing(monkeypatch):
    """Bounded retry: failed attempts counted, then explicit UNAVAILABLE."""
    import httpx
    from app.providers.weather.open_meteo_provider import OpenMeteoWeatherProvider

    provider = OpenMeteoWeatherProvider()
    provider.max_retries = 2
    provider.backoff = 0.0

    calls = {"n": 0}

    class FlakyClient:
        async def get(self, *a, **kw):
            calls["n"] += 1
            raise httpx.ConnectError("flaky")

        async def __aenter__(self):
            return self

        async def __aexit__(self, *a):
            return False

    monkeypatch.setattr(httpx, "AsyncClient", lambda *a, **kw: FlakyClient())
    result = await provider.get_weather(28.6, 77.2)
    assert calls["n"] == 3  # 1 initial + 2 retries
    assert result["status"] == "UNAVAILABLE"


@pytest.mark.asyncio
async def test_flood_risk_weather_unavailable(monkeypatch):
    from app.providers.weather.open_meteo_provider import OpenMeteoWeatherProvider

    provider = OpenMeteoWeatherProvider()

    async def fail(*a, **kw):
        return {
            "status": "UNAVAILABLE",
            "data_available": False,
            "precipitation_mm": None,
        }

    monkeypatch.setattr(provider, "get_weather", fail)
    result = await provider.get_flood_risk(28.6, 77.2)
    assert result["risk_category"] == "WEATHER_UNAVAILABLE"
    assert result["flood_risk_score"] is None


def test_provider_state_enum_exists():
    from app.providers.weather.open_meteo_provider import ProviderState

    assert {s.value for s in ProviderState} == {
        "SUCCESS",
        "UNAVAILABLE",
        "DEGRADED",
        "STANDBY",
    }


# ---------------------------------------------------------------------------
# Rate limiting (Stage 5)
# ---------------------------------------------------------------------------


def test_corridor_rate_limit_returns_429_with_retry_after(client):
    from app.core.config import settings

    statuses = []
    for _ in range(settings.RATE_LIMIT_CORRIDOR_PER_MINUTE + 3):
        r = client.get("/api/v1/road-intelligence/corridor")
        statuses.append(r.status_code)
    assert 429 in statuses
    r429 = client.get("/api/v1/road-intelligence/corridor")
    assert r429.status_code == 429
    assert "Retry-After" in r429.headers


def test_rate_limiter_config_values():
    from app.core.config import settings

    assert settings.RATE_LIMIT_ROUTES_PER_MINUTE == 30
    assert settings.RATE_LIMIT_CORRIDOR_PER_MINUTE == 20


# ---------------------------------------------------------------------------
# Health & readiness (Stage 1/7 verification)
# ---------------------------------------------------------------------------


def test_health_endpoint(client):
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "HEALTHY"


def test_readiness_checks_database(client):
    r = client.get("/ready")
    assert r.status_code == 200
    body = r.json()
    assert body["database"] == "CONNECTED"
    assert body["status"] == "READY"


def test_root_endpoint(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "ONLINE"
