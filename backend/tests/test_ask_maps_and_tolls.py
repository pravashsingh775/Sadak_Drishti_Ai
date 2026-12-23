import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_ask_maps_ai_endpoint():
    payload = {
        "query": "Is there any pothole or broken flyover near Gwalior?",
        "user_lat": 26.2285,
        "user_lon": 78.2346,
        "language": "hi",
        "history": [],
    }
    response = client.post("/api/v1/road-intelligence/ask-maps", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert "suggested_actions" in data
    assert len(data["suggested_actions"]) > 0


def test_tolls_estimator_endpoint():
    response = client.get(
        "/api/v1/road-intelligence/tolls?distance_km=75.0&origin=Gwalior&destination=Agra"
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total_tolls_count"] >= 1
    assert data["total_fastag_amount"] > 0
    assert "plazas" in data
    assert len(data["plazas"]) >= 1


def test_weather_fog_radar_endpoint():
    response = client.get(
        "/api/v1/road-intelligence/weather-fog?lat=26.2285&lon=78.2346"
    )
    assert response.status_code == 200
    data = response.json()
    assert "fog_level" in data
    assert "visibility_meters" in data
    assert "flood_risk" in data
    assert "driving_advice" in data
