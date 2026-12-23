import pytest
from app.routing.router import routing_engine
from app.intelligence.road_health import road_health_service


@pytest.mark.asyncio
async def test_candidate_routes_generation():
    # Origin: Delhi Expressway, Destination: Bypass Flyover Corridor
    routes = await routing_engine.get_candidate_routes(
        origin=(28.6050, 77.2000), destination=(28.6300, 77.2300)
    )

    assert len(routes) == 3
    profiles = [r["profile"] for r in routes]
    assert "FASTEST" in profiles
    assert "SAFEST" in profiles
    assert "BALANCED" in profiles

    for r in routes:
        assert r["distance_km"] > 0
        assert r["duration_minutes"] > 0
        assert len(r["coordinates"]) >= 2
        assert "risk_level" in r
        assert "recommendation_reason" in r


def test_closed_road_heavy_penalty():
    # Segment with a closed incomplete bridge
    blocking_hazards = [{"severity": "CRITICAL", "is_blocking": True}]
    seg_risk = road_health_service.calculate_segment_risk(blocking_hazards)
    assert seg_risk["is_closed"] is True
    assert seg_risk["risk_level"] == "BLACK"

    cost_eval = road_health_service.compute_composite_route_cost(
        travel_time_minutes=12.0, segment_risks=[seg_risk]
    )
    # Closure penalty must exceed 4000 points
    assert cost_eval["composite_cost"] >= 5000.0
    assert cost_eval["is_passable"] is False


def test_multiple_hazards_cumulative_risk():
    hazards = [
        {"severity": "HIGH", "is_blocking": False},
        {"severity": "HIGH", "is_blocking": False},
        {"severity": "MODERATE", "is_blocking": False},
    ]
    seg_risk = road_health_service.calculate_segment_risk(hazards)
    assert seg_risk["risk_score"] >= 100.0
    assert seg_risk["risk_level"] in ["RED", "BLACK"]


def test_haversine_and_eta_math():
    from app.routing.router import haversine_meters, calculate_google_eta_seconds

    # Distance between Connaught Place (28.6315, 77.2167) and India Gate (28.6129, 77.2295) ~ 2.4 km
    dist = haversine_meters(28.6315, 77.2167, 28.6129, 77.2295)
    assert 2000.0 <= dist <= 3000.0

    # Short trip (2.4 km) should take ~4-8 minutes in urban traffic
    eta_s = calculate_google_eta_seconds(dist, "FASTEST")
    assert 200 <= eta_s <= 600

    # 100 km highway trip should take ~70-95 minutes
    highway_eta_s = calculate_google_eta_seconds(100000.0, "FASTEST")
    assert 4000 <= highway_eta_s <= 6000


@pytest.mark.asyncio
async def test_dynamic_intercity_routing_distance_eta():
    # Long distance test: Delhi (28.6139, 77.2090) to Jaipur (26.9124, 75.7873) ~ 240-280 km
    routes = await routing_engine.get_candidate_routes(
        origin=(28.6139, 77.2090), destination=(26.9124, 75.7873)
    )
    assert len(routes) == 3
    for r in routes:
        assert 200.0 <= r["distance_km"] <= 350.0
        assert 150.0 <= r["duration_minutes"] <= 400.0
        assert "traffic_segments" in r
        assert "speed_limit_kmh" in r


@pytest.mark.asyncio
async def test_multi_stop_waypoints_routing():
    # Origin: Connaught Place, Waypoint: Pragati Maidan, Destination: India Gate
    routes = await routing_engine.get_candidate_routes(
        origin=(28.6315, 77.2167),
        destination=(28.6129, 77.2295),
        waypoints=[(28.6180, 77.2400)],
        travel_mode="two_wheeler",
    )
    assert len(routes) >= 1
    assert routes[0]["distance_km"] > 0
    assert len(routes[0]["coordinates"]) >= 3
    assert len(routes[0]["turn_instructions"]) >= 1


@pytest.mark.asyncio
async def test_travel_modes_and_avoidance():
    # Car route vs 2-Wheeler vs Truck
    car_routes = await routing_engine.get_candidate_routes(
        origin=(28.6050, 77.2000), destination=(28.6300, 77.2300), travel_mode="driving"
    )
    bike_routes = await routing_engine.get_candidate_routes(
        origin=(28.6050, 77.2000),
        destination=(28.6300, 77.2300),
        travel_mode="two_wheeler",
    )
    assert bike_routes[0]["duration_minutes"] <= car_routes[0]["duration_minutes"] + 0.1

    # Avoid tolls test
    toll_free_routes = await routing_engine.get_candidate_routes(
        origin=(28.6050, 77.2000), destination=(28.6300, 77.2300), avoid_tolls=True
    )
    assert len(toll_free_routes) == 3


@pytest.mark.asyncio
async def test_crowdsourced_hazard_reporting_and_verification():
    from fastapi.testclient import TestClient
    from app.main import app

    client = TestClient(app)

    # 1. Report new pothole
    rep_res = client.post(
        "/api/v1/hazards/report",
        json={
            "category": "POTHOLE",
            "title": "Deep Highway Crater",
            "description": "Left lane broken crater near flyover entry",
            "lat": 26.235,
            "lon": 78.220,
            "severity": "CRITICAL",
        },
    )
    assert rep_res.status_code == 200
    haz_data = rep_res.json()
    assert haz_data["status"] == "SUCCESS"
    assert "hazard_id" in haz_data
    hazard_id = haz_data["hazard_id"]

    # 2. Verify hazard ("Still There?")
    verify_res = client.post(
        f"/api/v1/hazards/{hazard_id}/verify", json={"still_there": True}
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["status"] == "SUCCESS"


def test_hazards_websocket_connection():
    from fastapi.testclient import TestClient
    from app.main import app

    client = TestClient(app)
    with client.websocket_connect("/ws/hazards") as websocket:
        websocket.send_text("ping")
        data = websocket.receive_text()
        assert data == "pong"
