import pytest
import httpx
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"


def test_ready_endpoint():
    response = client.get("/ready")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "READY"
    assert "providers" in data


def test_route_calculation_api():
    payload = {
        "origin_lat": 28.6050,
        "origin_lon": 77.2000,
        "dest_lat": 28.6300,
        "dest_lon": 77.2300,
    }
    response = client.post("/api/v1/routes/calculate", json=payload)
    assert response.status_code == 200
    routes = response.json()
    assert len(routes) == 3
    assert routes[0]["distance_km"] > 0


def test_route_progress_500m_alert_api():
    payload = {
        "vehicle_lat": 28.6218,
        "vehicle_lon": 77.2158,
        "heading": 42.0,
        "speed_kmh": 60.0,
        "route_coordinates": [
            [28.6050, 77.2000],
            [28.6218, 77.2158],
            [28.6250, 77.2185],  # Incomplete bridge HAZ-001
            [28.6300, 77.2300],
        ],
        "active_profile": "FASTEST",
    }
    response = client.post("/api/v1/routes/evaluate-progress?lang=hi", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["alert_triggered"] is True
    assert data["alert_level"] in ["WARNING_500M", "CRITICAL_200M"]
    assert data["distance_along_route_m"] < 500.0
    assert data["reroute_available"] is True


def test_input_validation_invalid_coordinates():
    # Latitude out of bounds (> 90)
    payload = {
        "origin_lat": 128.6050,
        "origin_lon": 77.2000,
        "dest_lat": 28.6300,
        "dest_lon": 77.2300,
    }
    response = client.post("/api/v1/routes/calculate", json=payload)
    assert response.status_code == 422  # Unprocessable Entity
