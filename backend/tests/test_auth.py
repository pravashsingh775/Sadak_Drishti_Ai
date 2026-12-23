import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_registration_is_unavailable_until_authentication_is_configured():
    reg_payload = {
        "name": "Arjun Sharma",
        "email": "arjun.sharma@example.com",
        "password": "SecurePassword123!",
        "vehicle_type": "EV",
        "preferred_language": "hi",
    }
    reg_res = client.post("/api/v1/auth/register", json=reg_payload)
    assert reg_res.status_code == 503
    assert reg_res.json()["detail"] == "Authentication is not configured for this application."


@pytest.mark.parametrize(
    "login_payload",
    [
        {"email": "demo@example.com", "password": "anything"},
        {"google_token": "any-non-empty-value"},
    ],
)
def test_login_is_unavailable_until_authentication_is_configured(login_payload):
    login_res = client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 503
    assert login_res.json()["detail"] == "Authentication is not configured for this application."


def test_current_user_is_unavailable_until_authentication_is_configured():
    res = client.get("/api/v1/auth/me")
    assert res.status_code == 503
    assert res.json()["detail"] == "Authentication is not configured for this application."
