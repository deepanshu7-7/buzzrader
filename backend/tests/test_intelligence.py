import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.fixture
def auth_headers():
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@bizradar.in", "password": "Password123!"}
    )
    token = res.json()["access_token"]
    return {
        "Authorization": f"Bearer {token}",
        "X-Business-ID": "1"
    }

def test_government_tenders_and_match_scoring(auth_headers):
    # Fetch tenders
    res = client.get("/api/v1/opportunities/tenders", headers=auth_headers)
    assert res.status_code == 200
    tenders = res.json()
    assert len(tenders) > 0
    
    # Check that tenders contain AI match scores
    for t in tenders:
        assert "match_score" in t
        assert 0 <= t["match_score"] <= 100
        assert "authority" in t
        assert "estimated_value" in t

def test_tender_action_bookmarking(auth_headers):
    # Fetch tenders
    res = client.get("/api/v1/opportunities/tenders", headers=auth_headers)
    tenders = res.json()
    first_tender = tenders[0]
    t_id = first_tender["id"]

    # Mark as applying
    act_res = client.post(
        f"/api/v1/opportunities/tenders/{t_id}/action",
        headers=auth_headers,
        json={"action": "applying"}
    )
    assert act_res.status_code == 200

    # Verify metrics updated
    metrics_res = client.get("/api/v1/opportunities/metrics", headers=auth_headers)
    assert metrics_res.status_code == 200
    metrics = metrics_res.json()
    assert metrics["active_applications"] >= 1

def test_market_intelligence_pricing_comparison(auth_headers):
    res = client.get("/api/v1/market-intel/summary", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "tracked_commodities_count" in data
    assert "competitors_monitored_count" in data
    assert data["tracked_commodities_count"] > 0
    assert data["competitors_monitored_count"] > 0
