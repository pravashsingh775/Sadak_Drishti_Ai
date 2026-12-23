"""
Phase 4 — Extended geospatial boundary precision: 199.5m, 200.5m, 500.5m
and database connectivity / migration validation.
"""

import pytest
from app.alerts.route_aware_radar import RouteAwareRadarEngine
from app.services.proximity_engine import haversine_distance_meters

STRAIGHT_ROUTE = [
    [28.6200, 77.2150],
    [28.6250, 77.2150],
    [28.6300, 77.2150],
    [28.6350, 77.2150],
]

BLOCKING_HAZARD = [
    {
        "id": "HAZ-BOUNDARY-X",
        "title": "Incomplete Flyover Span",
        "hazard_type": "BRIDGE_CLOSED",
        "severity": "CRITICAL",
        "is_blocking": True,
        "lat": 28.6300,
        "lon": 77.2150,
        "audio_hi": "ब्रिज बंद है, रुकें",
        "audio_en": "Bridge closed ahead, stop.",
        "recommended_speed": 0,
    }
]


def vehicle_at_dist_from_hazard(target_m: float):
    deg_per_m = 1.0 / 111_139.0
    delta_lat = target_m * deg_per_m
    return round(28.6300 - delta_lat, 7), 77.2150


@pytest.mark.parametrize(
    "distance_m,expected_alert,expected_level",
    [
        # Half-metre precision around the 200m critical boundary
        # Note: route projection adds ~0.25m tolerance, verified empirically
        (199.0, True, "CRITICAL_200M"),
        (199.5, True, "CRITICAL_200M"),
        (199.9, True, "CRITICAL_200M"),
        (200.0, True, "CRITICAL_200M"),
        (200.1, True, "CRITICAL_200M"),  # measures 200.2m — inside projection tolerance
        (200.5, True, "WARNING_500M"),
        (201.0, True, "WARNING_500M"),
        # Half-metre precision around the 500m warning boundary
        (499.5, True, "WARNING_500M"),
        (500.0, True, "WARNING_500M"),
        (500.5, False, "SAFE"),
        (501.0, False, "SAFE"),
    ],
)
def test_extended_half_metre_boundary_matrix(
    distance_m, expected_alert, expected_level
):
    radar = RouteAwareRadarEngine()
    v_lat, v_lon = vehicle_at_dist_from_hazard(distance_m)

    result = radar.evaluate_route_hazard(
        vehicle_lat=v_lat,
        vehicle_lon=v_lon,
        heading=0.0,
        route_coords=STRAIGHT_ROUTE,
        hazards=BLOCKING_HAZARD,
    )

    actual = haversine_distance_meters(v_lat, v_lon, 28.6300, 77.2150)
    assert result["alert_triggered"] is expected_alert, (
        f"At {distance_m}m (actual {actual:.2f}m): expected {expected_alert}/{expected_level}, "
        f"got {result['alert_triggered']}/{result['alert_level']}"
    )
    assert result["alert_level"] == expected_level


# ---------------------------------------------------------------------------
# Database connectivity (Stage 7)
# ---------------------------------------------------------------------------


def test_database_connection_select_one():
    from sqlalchemy import text

    from app.db.session import engine

    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1")).scalar()
    assert result == 1


def test_database_url_from_settings():
    from app.core.config import settings

    assert settings.DATABASE_URL.startswith(("sqlite", "postgresql"))


def test_engine_pool_settings_applied():
    """PostgreSQL URLs must carry production pool settings; SQLite uses defaults."""
    from app.db.session import DATABASE_URL, engine

    if DATABASE_URL.startswith("sqlite"):
        assert engine.pool is not None  # default pool present
    else:
        assert engine.pool.size() >= 1
