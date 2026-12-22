import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_tenant_isolation_forbidden_access():
    # 1. Register a completely independent user
    email = f"stranger_{uuid.uuid4().hex[:6]}@example.com"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "full_name": "Stranger User",
            "phone": "+91 91111 22222"
        }
    )
    assert res.status_code == 200
    token = res.json()["access_token"]

    # 2. Try to access Business 1 (Apex Infra) with this token
    # Apex Infra business_id is 1
    forbidden_res = client.get(
        "/api/v1/customers/",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Business-ID": "1"
        }
    )
    # Must be 403 Forbidden because stranger is NOT a member of business 1!
    assert forbidden_res.status_code == 403
    assert "Access denied" in forbidden_res.json()["detail"]

def test_tenant_scoped_customer_and_project_data():
    # Login as owner
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@bizradar.in", "password": "Password123!"}
    )
    token = login_res.json()["access_token"]

    # Fetch customers for Apex Infra (business_id = 1)
    res_biz1 = client.get(
        "/api/v1/customers/",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Business-ID": "1"
        }
    )
    assert res_biz1.status_code == 200
    customers_biz1 = res_biz1.json()
    assert len(customers_biz1) > 0
    # Every customer returned MUST belong to business_id 1
    for c in customers_biz1:
        assert c["business_id"] == 1

    # Fetch customers for Vogue Spaces (business_id = 2)
    res_biz2 = client.get(
        "/api/v1/customers/",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Business-ID": "2"
        }
    )
    assert res_biz2.status_code == 200
    customers_biz2 = res_biz2.json()
    # Should not leak business 1 customers
    for c in customers_biz2:
        assert c["business_id"] == 2
