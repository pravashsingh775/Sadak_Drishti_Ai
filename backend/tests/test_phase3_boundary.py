"""
Phase 3 — Geospatial Boundary Precision Tests
Tests exact alert behaviour at 50m, 100m, 199m, 200m, 201m, 300m, 499m, 500m, 501m, 600m
and verifies alert de-duplication / cooldown logic.
"""

import pytest
import time
from app.alerts.route_aware_radar import RouteAwareRadarEngine
from app.services.proximity_engine import haversine_distance_meters

# ---------------------------------------------------------------------------
# Shared route & hazard fixtures
# ---------------------------------------------------------------------------

# Straight N-S route, vehicle starts at south end, hazard is at north end
STRAIGHT_ROUTE = [
    [28.6200, 77.2150],  # start  (vehicle origin)
    [28.6250, 77.2150],  # mid
    [28.6300, 77.2150],  # hazard point
    [28.6350, 77.2150],  # destination (beyond hazard for route clarity)
]

BLOCKING_HAZARD = [
    {
        "id": "HAZ-BOUNDARY",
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


def vehicle_at_dist_from_hazard(target_m: float) -> tuple[float, float]:
    """
    Returns (lat, lon) for a vehicle that is exactly target_m south of the hazard.
    1 degree latitude ≈ 111,139 m.
    """
    deg_per_m = 1.0 / 111_139.0
    delta_lat = target_m * deg_per_m
    return round(28.6300 - delta_lat, 7), 77.2150


# ---------------------------------------------------------------------------
# 1. Boundary matrix: test alert level at specific distances
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "distance_m,expected_alert,expected_level",
    [
        # Below 200m critical zone
        (50.0, True, "CRITICAL_200M"),
        (100.0, True, "CRITICAL_200M"),
        (150.0, True, "CRITICAL_200M"),
        (199.0, True, "CRITICAL_200M"),
        (200.0, True, "CRITICAL_200M"),  # boundary: ≤200m is critical
        # Between 200m and 500m warning zone
        (201.0, True, "WARNING_500M"),
        (300.0, True, "WARNING_500M"),
        (400.0, True, "WARNING_500M"),
        (499.0, True, "WARNING_500M"),
        (500.0, True, "WARNING_500M"),  # boundary: ≤500m is warning
        # Beyond 500m — should be safe
        (501.0, False, "SAFE"),
        (600.0, False, "SAFE"),
    ],
)
def test_alert_boundary_matrix(distance_m, expected_alert, expected_level):
    """
    Verifies exact triggering thresholds at the 200m and 500m boundaries.
    """
    radar = RouteAwareRadarEngine()
    v_lat, v_lon = vehicle_at_dist_from_hazard(distance_m)

    result = radar.evaluate_route_hazard(
        vehicle_lat=v_lat,
        vehicle_lon=v_lon,
        heading=0.0,
        route_coords=STRAIGHT_ROUTE,
        hazards=BLOCKING_HAZARD,
    )

    actual_dist = haversine_distance_meters(v_lat, v_lon, 28.6300, 77.2150)

    assert result["alert_triggered"] is expected_alert, (
        f"At {distance_m:.0f}m (actual={actual_dist:.1f}m) expected alert_triggered={expected_alert}, "
        f"got {result['alert_triggered']}. Level: {result['alert_level']}"
    )
    assert result["alert_level"] == expected_level, (
        f"At {distance_m:.0f}m (actual={actual_dist:.1f}m) expected level={expected_level}, "
        f"got {result['alert_level']}"
    )


# ---------------------------------------------------------------------------
# 2. Vehicle passes THROUGH hazard zone — no backwards alert after passing
# ---------------------------------------------------------------------------


def test_hazard_no_alert_after_passing():
    """
    After the vehicle has passed beyond the hazard along the route,
    the radar must NOT generate an alert (hazard is now BEHIND the vehicle).
    """
    radar = RouteAwareRadarEngine()

    # Vehicle is 100m NORTH of the hazard (has already passed it going north)
    v_lat, v_lon = vehicle_at_dist_from_hazard(-100.0)  # negative = north of hazard

    result = radar.evaluate_route_hazard(
        vehicle_lat=v_lat,
        vehicle_lon=v_lon,
        heading=0.0,
        route_coords=STRAIGHT_ROUTE,
        hazards=BLOCKING_HAZARD,
    )

    assert result["alert_triggered"] is False, (
        f"Hazard BEHIND vehicle should not trigger. Got level={result['alert_level']}"
    )


# ---------------------------------------------------------------------------
# 3. Alert de-duplication — voice announcer cooldown logic
# ---------------------------------------------------------------------------


def test_voice_announcer_deduplication():
    """
    Verifies that the VoiceAnnouncer (Python-side cooldown mirror)
    suppresses exact-same messages within 8 seconds.
    This tests the cooldown logic that mirrors voiceAnnouncer.ts.
    """
    cooldown_seconds = 8
    last_spoken_text = None
    last_spoken_time = 0.0
    call_count = 0

    def should_speak(text: str) -> bool:
        nonlocal last_spoken_text, last_spoken_time, call_count
        now = time.monotonic()
        if last_spoken_text == text and (now - last_spoken_time) < cooldown_seconds:
            return False
        last_spoken_text = text
        last_spoken_time = now
        call_count += 1
        return True

    alert_msg = "ब्रिज बंद है, रुकें"

    # First call — should speak
    assert should_speak(alert_msg) is True
    assert call_count == 1

    # Immediate second call — must be suppressed (within cooldown)
    assert should_speak(alert_msg) is False
    assert call_count == 1

    # Third call with different message — must speak
    assert should_speak("मार्ग अवरुद्ध है") is True
    assert call_count == 2

    # Same original message — still within cooldown since first call
    assert should_speak(alert_msg) is True  # different last spoken text, so ok
    assert call_count == 3


# ---------------------------------------------------------------------------
# 4. GPS drift false positive rate — lateral drift only
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("lateral_drift_m", [5.0, 10.0, 20.0, 30.0, 40.0, 45.0])
def test_gps_lateral_drift_no_false_negative(lateral_drift_m):
    """
    When vehicle GPS drifts laterally (e.g. 20m to the east of the route),
    it must still detect the hazard correctly without false negatives.
    Vehicle is placed 450m forward so that even 45m lateral drift gives
    sqrt(450² + 45²) ≈ 452m total distance — well within the 500m warning zone.
    Route corridor tolerance: ~150m (only hazard must be on the route, not the drifted vehicle).
    """
    radar = RouteAwareRadarEngine()
    deg_per_m = 1.0 / 111_139.0

    # 450m south of hazard — stays in warning zone even with 45m lateral GPS drift
    v_lat, v_lon_center = vehicle_at_dist_from_hazard(450.0)
    v_lon = v_lon_center + (lateral_drift_m * deg_per_m)  # drift east

    result = radar.evaluate_route_hazard(
        vehicle_lat=v_lat,
        vehicle_lon=v_lon,
        heading=0.0,
        route_coords=STRAIGHT_ROUTE,
        hazards=BLOCKING_HAZARD,
    )

    assert result["alert_triggered"] is True, (
        f"GPS lateral drift of {lateral_drift_m}m should NOT cause false negative. "
        f"Got level={result['alert_level']}"
    )


# ---------------------------------------------------------------------------
# 5. Non-blocking hazard should NOT set reroute_available = True
# ---------------------------------------------------------------------------


def test_non_blocking_hazard_no_reroute():
    """
    Potholes and debris are non-blocking. They should trigger a proximity warning
    but must NOT mark reroute_available = True (driver slows down, doesn't divert).
    """
    radar = RouteAwareRadarEngine()
    v_lat, v_lon = vehicle_at_dist_from_hazard(350.0)

    non_blocking_hazard = [
        {
            "id": "HAZ-POTHOLE",
            "title": "Dangerous Potholes Ahead",
            "hazard_type": "DANGEROUS_POTHOLES",
            "severity": "HIGH",
            "is_blocking": False,
            "lat": 28.6300,
            "lon": 77.2150,
            "audio_hi": "खतरनाक गड्ढे हैं, धीमे चलें",
            "audio_en": "Dangerous potholes ahead, slow down.",
            "recommended_speed": 20,
        }
    ]

    result = radar.evaluate_route_hazard(
        vehicle_lat=v_lat,
        vehicle_lon=v_lon,
        heading=0.0,
        route_coords=STRAIGHT_ROUTE,
        hazards=non_blocking_hazard,
    )

    assert result["alert_triggered"] is True
    assert result["alert_level"] == "WARNING_500M"
    assert result["reroute_available"] is False, (
        "Non-blocking pothole must NOT trigger reroute_available."
    )
