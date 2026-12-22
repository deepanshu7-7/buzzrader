import datetime
from app.db.session import SessionLocal
from app.api.v1.endpoints import (
    auth, onboarding, businesses, customers, products, projects,
    quotations, invoices, expenses, suppliers, market_intel,
    opportunities, analytics
)
from app.schemas.domain import (
    UserLogin, CustomerCreate, ProductCreate, ProjectCreate,
    QuotationCreate, LineItemSchema, InvoiceCreate, PaymentCreate,
    ExpenseCreate, OnboardingRequest, BusinessCreate, FirebaseLoginRequest
)
from app.core.deps import TenantContext
from app.models.entities import Business, User, BusinessMembership, BusinessModule

def run_all_tests():
    db = SessionLocal()
    print("--- 1. Testing Authentication ---")
    login_req = UserLogin(email="owner@bizradar.in", password="Password123!")
    token_resp = auth.login(login_req, db)
    assert token_resp["access_token"] is not None
    assert token_resp["user"]["email"] == "owner@bizradar.in"
    print("[PASS] Login successful, Token issued, User identified.")

    print("--- 2. Testing Multi-Tenant Context & Isolation ---")
    owner = db.query(User).filter(User.email == "owner@bizradar.in").first()
    biz1 = db.query(Business).filter(Business.id == 1).first()
    mem1 = db.query(BusinessMembership).filter(BusinessMembership.user_id == owner.id, BusinessMembership.business_id == 1).first()
    ctx1 = TenantContext(user=owner, business=biz1, membership=mem1, enabled_modules=["crm", "products", "projects", "invoices", "expenses", "bi_analytics", "market_intel", "opportunity_radar"])

    # List customers for Business 1
    c_list = customers.list_customers(ctx=ctx1, db=db)
    assert len(c_list) >= 3
    for c in c_list:
        assert c.business_id == 1
    print(f"[PASS] Business 1 customer isolation verified ({len(c_list)} customers).")

    print("--- 3. Testing Customer Creation & 360 View ---")
    new_c = customers.create_customer(
        CustomerCreate(
            name="Larsen Infrastructure Core",
            phone="+91 98888 77777",
            email="contracts@larsen.in",
            city="Delhi",
            customer_type="b2b"
        ),
        ctx=ctx1,
        db=db
    )
    assert new_c.id is not None
    c360 = customers.get_customer_360(customer_id=new_c.id, ctx=ctx1, db=db)
    assert c360["customer"].name == "Larsen Infrastructure Core"
    print("[PASS] Customer created and 360 view verified.")

    print("--- 4. Testing Products & Stock Adjustment ---")
    prods = products.list_products(ctx=ctx1, db=db)
    assert len(prods) > 0
    p1 = prods[0]
    old_stock = p1.current_stock
    adj = products.adjust_stock(product_id=p1.id, adjustment=100.0, ctx=ctx1, db=db)
    assert adj["current_stock"] == old_stock + 100.0
    print(f"[PASS] Product stock adjusted from {old_stock} to {adj['current_stock']}.")

    print("--- 5. Testing GST Invoice & Payment Lifecycle ---")
    inv = invoices.create_invoice(
        InvoiceCreate(
            customer_id=new_c.id,
            date=datetime.date.today(),
            due_date=datetime.date.today() + datetime.timedelta(days=15),
            discount=500.0,
            notes="Direct verification invoice",
            items=[
                LineItemSchema(
                    description="Super-structure civil inspection & casting",
                    quantity=2.0,
                    unit="day",
                    unit_price=25000.0,
                    tax_rate=18.0
                )
            ]
        ),
        ctx=ctx1,
        db=db
    )
    # 2 * 25000 = 50000; tax = 9000; discount = 500; total = 58500
    assert inv.grand_total == 58500.0
    assert inv.payment_status == "unpaid"

    # Make payment
    pay = invoices.record_payment(
        invoice_id=inv.id,
        payload=PaymentCreate(
            invoice_id=inv.id,
            amount=58500.0,
            payment_date=datetime.date.today(),
            payment_mode="upi",
            reference_number="UPI-TEST-998822"
        ),
        ctx=ctx1,
        db=db
    )
    # Check status changed to paid
    invoices_list = invoices.list_invoices(ctx=ctx1, db=db)
    paid_inv = [i for i in invoices_list if i.id == inv.id][0]
    assert paid_inv.payment_status == "paid"
    assert paid_inv.amount_paid == 58500.0
    print("[PASS] GST Invoice created, computed taxes correctly, and full payment settled status to 'paid'.")

    print("--- 6. Testing Market Intelligence (Pillar C) ---")
    market_sum = market_intel.get_market_intelligence_summary(ctx=ctx1, db=db)
    assert market_sum["tracked_commodities_count"] >= 4
    assert market_sum["competitors_monitored_count"] >= 3
    print(f"[PASS] Market Intelligence verified ({market_sum['tracked_commodities_count']} commodities, {market_sum['competitors_monitored_count']} competitors).")

    print("--- 7. Testing Opportunity Intelligence & Tenders (Pillar D) ---")
    tenders = opportunities.list_opportunities(ctx=ctx1, db=db)
    assert len(tenders) >= 5
    for t in tenders:
        assert t.match_score >= 60
        assert t.authority is not None
    # Action test: apply for first tender
    opp_act = opportunities.update_tender_action(tender_id=tenders[0].id, action="applying", ctx=ctx1, db=db)
    print(f"[PASS] Opportunity Radar verified ({len(tenders)} live tenders, AI match scoring operational).")

    print("--- 8. Testing Business Intelligence & Executive Dashboard ---")
    dash = analytics.get_dashboard_summary(ctx=ctx1, db=db)
    assert dash["financial"]["total_revenue"] > 0
    assert dash["business"]["total_customers"] > 0
    assert len(dash["charts"]["monthly_performance"]) == 6
    print("[PASS] BI Dashboard metrics and monthly performance charts verified.")

    print("--- 9. Testing Firebase Authentication Integration ---")
    fb_login_req = FirebaseLoginRequest(
        id_token="mock_firebase_id_token_12345",
        email="firebase_user@bizradar.in",
        full_name="Firebase Enterprise User",
        photo_url="https://images.unsplash.com/photo-firebase.png",
        uid="firebase_uid_998877"
    )
    fb_token_resp = auth.firebase_login(fb_login_req, db)
    assert fb_token_resp["access_token"] is not None
    assert fb_token_resp["user"]["email"] == "firebase_user@bizradar.in"
    assert len(fb_token_resp["businesses"]) > 0
    assert fb_token_resp["active_business_id"] is not None
    print(f"[PASS] Firebase Auth login successful! User: {fb_token_resp['user']['email']}, Workspace: {fb_token_resp['businesses'][0]['name']}")

    db.close()
    print("\n=======================================================")
    print("ALL 9 FULL-STACK BACKEND SYSTEM TESTS PASSED PERFECTLY!")
    print("=======================================================")

if __name__ == "__main__":
    run_all_tests()
