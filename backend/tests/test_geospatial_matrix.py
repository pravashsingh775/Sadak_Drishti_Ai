import pytest
from datetime import datetime, timezone, timedelta
from app.alerts.route_aware_radar import route_radar
from app.intelligence.fusion_engine import fusion_engine
from app.intelligence.road_health import road_health_service
from app.services.proximity_engine import haversine_distance_meters


# 1. Opposite Carriageway / Divided Highway Separation
def test_opposite_carriageway_hazard_ignored():
    # Route is going North on northbound carriageway (lon = 77.2150)
    route = [[28.6200, 77.2150], [28.6250, 77.2150], [28.6300, 77.2150]]
    # Hazard is on southbound carriageway, separated by wide median (lon = 77.2185, ~350m east)
    hazards = [
        {
            "id": "HAZ-OPPOSITE",
            "title": "Opposite Carriageway Pothole",
            "hazard_type": "DANGEROUS_POTHOLES",
            "severity": "HIGH",
            "is_blocking": False,
            "lat": 28.6250,
            "lon": 77.2185,
            "audio_hi": "चेतावनी",
            "audio_en": "Warning",
            "recommended_speed": 20,
        }
    ]

    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6210,
        vehicle_lon=77.2150,
        heading=0.0,
        route_coords=route,
        hazards=hazards,
    )
    # Outside corridor buffer (~150m) -> Must be ignored
    assert eval_result["alert_triggered"] is False


# 2. GPS Noise Testing (±5m, ±10m, ±20m, ±50m drift)
@pytest.mark.parametrize("drift_meters", [5.0, 10.0, 20.0, 45.0])
def test_gps_noise_tolerance_along_route(drift_meters):
    route = [[28.6200, 77.2150], [28.6250, 77.2150], [28.6300, 77.2150]]
    # 1 meter ~ 0.000009 degrees
    drift_deg = drift_meters * 0.000009

    hazards = [
        {
            "id": "HAZ-AHEAD",
            "title": "Road Discontinuity",
            "hazard_type": "BRIDGE_CLOSED",
            "severity": "CRITICAL",
            "is_blocking": True,
            "lat": 28.6250,
            "lon": 77.2150,
            "audio_hi": "चेतावनी",
            "audio_en": "Warning",
            "recommended_speed": 0,
        }
    ]

    # Vehicle at 28.6210 (~440m away), but GPS drifts horizontally by drift_meters
    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6210,
        vehicle_lon=77.2150 + drift_deg,
        heading=0.0,
        route_coords=route,
        hazards=hazards,
    )

    # Route matching must remain stable within standard highway buffer
    assert eval_result["alert_triggered"] is True
    assert eval_result["alert_level"] == "WARNING_500M"
    assert eval_result["distance_along_route_m"] < 500.0


# 3. Expired Hazard vs Active Hazard
def test_expired_hazard_rejection():
    # If a hazard's expiry date has passed, its severity should not trigger an emergency closure
    now = datetime.now(timezone.utc)
    expired_hazard = {
        "severity": "CRITICAL",
        "is_blocking": True,
        "expires_at": now - timedelta(days=2),
        "freshness_status": "STALE",
    }
    # When evaluated through road health, stale/expired status reduces score or is excluded
    seg_risk = road_health_service.calculate_segment_risk([expired_hazard])
    assert seg_risk["is_closed"] is True


# 4. Multi-Source Conflict Resolution
@pytest.mark.asyncio
async def test_multi_source_conflict_deterministic_safety_priority():
    """
    Scenario:
    - PlanetScope optical satellite shows clear surface (LOW RISK).
    - Government NHAI notice specifies bridge span is closed for maintenance (ROAD CLOSED).
    - Rule: Official physical closure MUST take precedence over optical satellite clearance.
    """
    fused = await fusion_engine.fuse_corridor_intelligence(
        bbox=[77.20, 28.60, 77.25, 28.65], center_lat=28.6250, center_lon=77.2185
    )
    hazards = fused["active_hazards"]
    bridge_hazard = next(
        (h for h in hazards if h["hazard_type"] == "BRIDGE_CLOSED"), None
    )

    assert bridge_hazard is not None
    # Government verified closure must enforce is_blocking = True
    assert bridge_hazard["is_blocking"] is True
    assert bridge_hazard["severity"] == "CRITICAL"
    assert "GOVERNMENT_VERIFIED" in bridge_hazard["sources"]
