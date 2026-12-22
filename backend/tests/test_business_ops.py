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

def test_customer_creation_and_360(auth_headers):
    # Create customer
    c_res = client.post(
        "/api/v1/customers/",
        headers=auth_headers,
        json={
            "name": "Tata Housing Development Co",
            "phone": "+91 99887 76655",
            "email": "procure@tatahousing.com",
            "city": "Noida",
            "state": "Uttar Pradesh",
            "customer_type": "b2b",
            "status": "active"
        }
    )
    assert c_res.status_code == 200
    c_data = c_res.json()
    cust_id = c_data["id"]

    # Fetch Customer 360
    view_res = client.get(
        f"/api/v1/customers/{cust_id}/360",
        headers=auth_headers
    )
    assert view_res.status_code == 200
    data = view_res.json()
    assert "metrics" in data
    assert data["customer"]["name"] == "Tata Housing Development Co"

def test_stock_adjustment(auth_headers):
    # List products
    p_res = client.get("/api/v1/products/", headers=auth_headers)
    assert p_res.status_code == 200
    products = p_res.json()
    assert len(products) > 0
    p = products[0]
    initial_stock = p["current_stock"]

    # Adjust stock +50
    adj_res = client.post(
        f"/api/v1/products/{p['id']}/stock-adjust",
        headers=auth_headers,
        json={"adjustment": 50.0}
    )
    assert adj_res.status_code == 200
    assert adj_res.json()["current_stock"] == initial_stock + 50.0

def test_invoice_creation_and_payment(auth_headers):
    # Get customers
    c_res = client.get("/api/v1/customers/", headers=auth_headers)
    cust_id = c_res.json()[0]["id"]

    # Create Invoice with GST line items
    inv_res = client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json={
            "customer_id": cust_id,
            "date": "2026-11-01",
            "due_date": "2026-11-20",
            "discount": 0.0,
            "notes": "Structural columns test invoice",
            "items": [
                {
                    "description": "Reinforced Concrete Placement",
                    "quantity": 10.0,
                    "unit": "meter",
                    "unit_price": 5000.0,
                    "tax_rate": 18.0
                }
            ]
        }
    )
    assert inv_res.status_code == 200
    inv = inv_res.json()
    inv_id = inv["id"]
    expected_total = 10.0 * 5000.0 * 1.18  # 59000.0
    assert inv["grand_total"] == expected_total
    assert inv["payment_status"] == "unpaid"

    # Record partial payment
    pay_res = client.post(
        f"/api/v1/invoices/{inv_id}/payments",
        headers=auth_headers,
        json={
            "invoice_id": inv_id,
            "amount": 29500.0,
            "payment_date": "2026-11-05",
            "payment_mode": "upi",
            "reference_number": "UPI/998124/TEST"
        }
    )
    assert pay_res.status_code == 200

    # Verify status changed to partially_paid
    list_inv = client.get("/api/v1/invoices/", headers=auth_headers)
    updated_inv = [i for i in list_inv.json() if i["id"] == inv_id][0]
    assert updated_inv["payment_status"] == "partially_paid"
    assert updated_inv["amount_paid"] == 29500.0

def test_dashboard_analytics_summary(auth_headers):
    res = client.get("/api/v1/analytics/dashboard", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "financial" in data
    assert "business" in data
    assert "inventory" in data
    assert "intelligence" in data
    assert "charts" in data
    assert data["financial"]["total_revenue"] > 0
