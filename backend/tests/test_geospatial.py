import pytest
from app.services.proximity_engine import haversine_distance_meters
from app.alerts.route_aware_radar import route_radar


def test_haversine_distance_calculation():
    # Distance between two known points in Delhi: India Gate (28.6129, 77.2295) and Connaught Place (28.6315, 77.2167)
    dist = haversine_distance_meters(28.6129, 77.2295, 28.6315, 77.2167)
    # Expected distance is approx 2.4 km (2200m - 2600m)
    assert 2200 < dist < 2600


def test_hazard_500m_ahead_triggers_warning():
    # Route along expressway: from 28.6210, 77.2150 to 28.6270, 77.2200
    route = [[28.6210, 77.2150], [28.6230, 77.2165], [28.6270, 77.2200]]
    # Hazard at 28.6250, 77.2185 (Bridge cut, approx 450m ahead of car at 28.6218, 77.2158)
    hazards = [
        {
            "id": "HAZ-TEST-1",
            "title": "Incomplete Bridge Span",
            "hazard_type": "BRIDGE_CLOSED",
            "severity": "CRITICAL",
            "is_blocking": True,
            "lat": 28.6250,
            "lon": 77.2185,
            "audio_hi": "चेतावनी 500 मीटर",
            "audio_en": "Warning 500m",
            "recommended_speed": 0,
        }
    ]

    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6218,
        vehicle_lon=77.2158,
        heading=42.0,
        route_coords=route,
        hazards=hazards,
    )

    assert eval_result["alert_triggered"] is True
    assert eval_result["alert_level"] == "WARNING_500M"
    assert eval_result["distance_along_route_m"] < 500.0


def test_hazard_200m_ahead_triggers_critical_stop():
    route = [[28.6230, 77.2170], [28.6240, 77.2178], [28.6270, 77.2200]]
    # Car is now at 28.6242, 77.2180, ~110m away from hazard at 28.6250, 77.2185
    hazards = [
        {
            "id": "HAZ-TEST-2",
            "title": "Incomplete Bridge Gap",
            "hazard_type": "BRIDGE_CLOSED",
            "severity": "CRITICAL",
            "is_blocking": True,
            "lat": 28.6250,
            "lon": 77.2185,
            "audio_hi": "चेतावनी",
            "audio_en": "Warning",
            "recommended_speed": 0,
        }
    ]

    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6242,
        vehicle_lon=77.2180,
        heading=42.0,
        route_coords=route,
        hazards=hazards,
    )

    assert eval_result["alert_triggered"] is True
    assert eval_result["alert_level"] == "CRITICAL_200M"
    assert eval_result["distance_along_route_m"] < 200.0
    assert eval_result["reroute_available"] is True


def test_hazard_behind_user_is_ignored():
    # Car has passed the hazard and is traveling away from it
    route = [[28.6200, 77.2140], [28.6250, 77.2185], [28.6300, 77.2220]]
    # Hazard is at 28.6220, 77.2155 (behind vehicle)
    hazards = [
        {
            "id": "HAZ-BEHIND",
            "title": "Past Pothole",
            "hazard_type": "DANGEROUS_POTHOLES",
            "severity": "HIGH",
            "is_blocking": False,
            "lat": 28.6220,
            "lon": 77.2155,
            "audio_hi": "चेतावनी",
            "audio_en": "Warning",
            "recommended_speed": 20,
        }
    ]

    # Vehicle is already at 28.6270, 77.2195 (further ahead on the route)
    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6270,
        vehicle_lon=77.2195,
        heading=42.0,
        route_coords=route,
        hazards=hazards,
    )

    # Hazard is behind the vehicle: should NOT trigger an alert
    assert eval_result["alert_triggered"] is False
    assert eval_result["alert_level"] == "SAFE"


def test_hazard_on_unrelated_road_is_ignored():
    # Route is on Main Expressway
    route = [[28.6200, 77.2140], [28.6250, 77.2180], [28.6300, 77.2220]]
    # Hazard is 1.5 km away on a completely different perpendicular colony street (unrelated road)
    hazards = [
        {
            "id": "HAZ-FAR",
            "title": "Local Street Pothole",
            "hazard_type": "DANGEROUS_POTHOLES",
            "severity": "HIGH",
            "is_blocking": False,
            "lat": 28.6100,
            "lon": 77.2350,  # Far off the route corridor
            "audio_hi": "चेतावनी",
            "audio_en": "Warning",
            "recommended_speed": 20,
        }
    ]

    eval_result = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6218,
        vehicle_lon=77.2158,
        heading=42.0,
        route_coords=route,
        hazards=hazards,
    )

    assert eval_result["alert_triggered"] is False
    assert eval_result["alert_level"] == "SAFE"
