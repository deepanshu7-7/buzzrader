import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_login_success():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@bizradar.in", "password": "Password123!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "owner@bizradar.in"
    assert len(data["businesses"]) > 0

def test_login_invalid_password():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@bizradar.in", "password": "WrongPassword!"}
    )
    assert response.status_code == 401

def test_user_me_endpoint():
    # Login first
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@bizradar.in", "password": "Password123!"}
    )
    token = login_res.json()["access_token"]
    
    res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res.status_code == 200
    data = res.json()
    assert data["user"]["email"] == "owner@bizradar.in"
    assert len(data["businesses"]) >= 1

def test_user_registration():
    import uuid
    random_email = f"test_{uuid.uuid4().hex[:6]}@example.com"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": random_email,
            "password": "Password123!",
            "full_name": "Test Builder",
            "phone": "+91 99999 88888"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["email"] == random_email
