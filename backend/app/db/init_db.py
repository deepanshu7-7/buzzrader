import datetime
from sqlalchemy.orm import Session
from app.db.session import engine, Base, SessionLocal
from app.core.security import get_password_hash
from app.models.entities import (
    User, Business, BusinessMembership, BusinessModule, Customer, Product,
    Project, ProjectTask, Quotation, QuotationItem, Invoice, InvoiceItem,
    Payment, Expense, Supplier, Competitor, MarketPriceTrack, GovernmentTender,
    TenderMatch, Notification
)

def init_db(db: Session):
    Base.metadata.create_all(bind=engine)

    # Check if database is already initialized
    if db.query(User).filter(User.email == "owner@bizradar.in").first():
        print("Database already initialized with demo data.")
        return

    print("Initializing BizRadar database with demo businesses, intelligence, and tenders...")

    # 1. Create Core Users
    hashed_pwd = get_password_hash("Password123!")

    owner_user = User(
        email="owner@bizradar.in",
        hashed_password=hashed_pwd,
        full_name="Rajesh Sharma",
        phone="+91 98765 43210",
        is_active=True,
        is_verified=True,
    )
    manager_user = User(
        email="manager@bizradar.in",
        hashed_password=hashed_pwd,
        full_name="Ananya Verma",
        phone="+91 98111 22334",
        is_active=True,
        is_verified=True,
    )
    employee_user = User(
        email="employee@bizradar.in",
        hashed_password=hashed_pwd,
        full_name="Vikram Patel",
        phone="+91 98222 33445",
        is_active=True,
        is_verified=True,
    )
    db.add_all([owner_user, manager_user, employee_user])
    db.commit()

    # 2. Business 1: Apex Infra & Civil Projects Ltd (Construction)
    apex_biz = Business(
        name="Apex Infra & Civil Projects Ltd",
        slug="apex-infra-civil",
        category="construction",
        phone="+91 11 4567 8900",
        email="contact@apexinfra.co.in",
        address="Tower B, DLF Cyber Park, Sector 20",
        city="Gurugram",
        state="Haryana",
        country="India",
        pincode="122002",
        gstin="07AAAAA0000A1Z5",
        currency="INR",
        plan="enterprise",
        subscription_status="active",
    )
    db.add(apex_biz)
    db.commit()

    # Memberships for Apex Infra
    db.add_all([
        BusinessMembership(user_id=owner_user.id, business_id=apex_biz.id, role="owner", permissions="*"),
        BusinessMembership(user_id=manager_user.id, business_id=apex_biz.id, role="manager", permissions="crm,projects,quotations,invoices"),
        BusinessMembership(user_id=employee_user.id, business_id=apex_biz.id, role="employee", permissions="projects,tasks"),
    ])

    # Modules for Apex Infra
    modules_apex = [
        "crm", "products", "projects", "quotations", "invoices",
        "expenses", "inventory", "suppliers", "bi_analytics",
        "market_intel", "opportunity_radar"
    ]
    for mod in modules_apex:
        db.add(BusinessModule(business_id=apex_biz.id, module_key=mod, is_enabled=True))

    # Business 2: Vogue Spaces Interior Studio
    vogue_biz = Business(
        name="Vogue Spaces Interior Studio",
        slug="vogue-spaces-interior",
        category="interior_design",
        phone="+91 22 2640 1234",
        email="hello@voguespaces.in",
        address="402, Signature Enclave, Bandra West",
        city="Mumbai",
        state="Maharashtra",
        country="India",
        pincode="400050",
        gstin="27BBBBB1111B2Z6",
        currency="INR",
        plan="growth",
        subscription_status="active",
    )
    db.add(vogue_biz)
    db.commit()

    db.add(BusinessMembership(user_id=owner_user.id, business_id=vogue_biz.id, role="owner", permissions="*"))
    for mod in ["crm", "projects", "quotations", "invoices", "expenses", "suppliers", "bi_analytics", "market_intel"]:
        db.add(BusinessModule(business_id=vogue_biz.id, module_key=mod, is_enabled=True))

    # Business 3: ElectroBharat Wholesale & Retail
    electro_biz = Business(
        name="ElectroBharat Wholesale & Retail",
        slug="electrobharat-wholesale",
        category="electrical_shop",
        phone="+91 80 2234 5678",
        email="sales@electrobharat.in",
        address="15, BVK Iyengar Road, Chickpet",
        city="Bangalore",
        state="Karnataka",
        country="India",
        pincode="560053",
        gstin="29CCCCC2222C3Z7",
        currency="INR",
        plan="growth",
        subscription_status="active",
    )
    db.add(electro_biz)
    db.commit()

    db.add(BusinessMembership(user_id=owner_user.id, business_id=electro_biz.id, role="owner", permissions="*"))
    for mod in ["crm", "products", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"]:
        db.add(BusinessModule(business_id=electro_biz.id, module_key=mod, is_enabled=True))

    # 3. Seed Apex Infra Customers
    cust_dlf = Customer(
        business_id=apex_biz.id,
        name="DLF CyberCity Commercial Parks",
        phone="+91 98112 00011",
        email="procurement@dlf.in",
        address="DLF Gateway Tower, Phase III",
        city="Gurugram",
        state="Haryana",
        pincode="122002",
        gstin="07DLF001234F1Z8",
        customer_type="b2b",
        status="active",
        notes="High-value client for structural core civil works."
    )
    cust_godrej = Customer(
        business_id=apex_biz.id,
        name="Godrej Horizon Projects LLP",
        phone="+91 98223 11122",
        email="vendor.infra@godrej.com",
        address="Godrej One, Vikhroli",
        city="Mumbai",
        state="Maharashtra",
        pincode="400079",
        gstin="27GDJ005678J1Z2",
        customer_type="b2b",
        status="active",
        notes="Residential tower foundation subcontractor agreement."
    )
    cust_nhai = Customer(
        business_id=apex_biz.id,
        name="National Highways Regional Authority (Div 4)",
        phone="+91 11 2507 4100",
        email="ro.delhi@nhai.org",
        address="G-5 & 6, Sector-10, Dwarka",
        city="New Delhi",
        state="Delhi",
        pincode="110075",
        gstin="07NHAI00001D1Z4",
        customer_type="contractor",
        status="active",
        notes="Government highway culvert rehabilitation tenders."
    )
    db.add_all([cust_dlf, cust_godrej, cust_nhai])
    db.commit()

    # 4. Seed Products / Materials for Apex Infra
    p_tmt = Product(
        business_id=apex_biz.id,
        name="TMT Rebars Fe 550D (12mm)",
        type="material",
        category="Steel & Metals",
        sku="STL-TMT-12MM",
        description="High tensile ductile steel rebar conforming to IS 1786.",
        purchase_price=58.50,
        selling_price=68.00,
        unit="kg",
        tax_rate=18.0,
        hsn_sac_code="7214",
        current_stock=24500.0,
        min_stock_alert=5000.0,
        status="active"
    )
    p_cement = Product(
        business_id=apex_biz.id,
        name="UltraTech OPC 53 Grade Cement",
        type="material",
        category="Cement & Binders",
        sku="CEM-OPC-53",
        description="High strength 53 grade ordinary Portland cement 50kg bag.",
        purchase_price=340.00,
        selling_price=395.00,
        unit="bag",
        tax_rate=28.0,
        hsn_sac_code="2523",
        current_stock=450.0,
        min_stock_alert=100.0,
        status="active"
    )
    p_concrete = Product(
        business_id=apex_biz.id,
        name="Ready Mix Concrete (RMC) M25",
        type="product",
        category="Concrete",
        sku="CONC-RMC-M25",
        description="Design mix M25 pumpable transit mixer grade concrete.",
        purchase_price=3800.00,
        selling_price=4650.00,
        unit="meter",
        tax_rate=18.0,
        hsn_sac_code="3824",
        current_stock=180.0,
        min_stock_alert=30.0,
        status="active"
    )
    p_scaffolding = Product(
        business_id=apex_biz.id,
        name="Heavy Cuplock Scaffolding & Shuttering",
        type="service",
        category="Equipment Rental & Service",
        sku="SRV-SCAF-CUP",
        description="Modular galvanized cuplock system with trained erection crew.",
        purchase_price=120.00,
        selling_price=185.00,
        unit="sqft",
        tax_rate=18.0,
        hsn_sac_code="9973",
        current_stock=12000.0,
        min_stock_alert=2000.0,
        status="active"
    )
    db.add_all([p_tmt, p_cement, p_concrete, p_scaffolding])
    db.commit()

    # 5. Seed Projects for Apex Infra
    proj_core = Project(
        business_id=apex_biz.id,
        customer_id=cust_dlf.id,
        title="Cyber Park Phase II Structural Core Works",
        description="Complete substructure piling, RCC columns, post-tensioned slabs and lift shafts for 14-storey corporate tower.",
        location="Sector 20, Gurugram, Haryana",
        budget=45000000.0,
        start_date=datetime.date(2026, 4, 15),
        expected_completion_date=datetime.date(2027, 2, 28),
        status="in_progress",
        progress_percent=68
    )
    proj_culvert = Project(
        business_id=apex_biz.id,
        customer_id=cust_nhai.id,
        title="NH-48 Drainage Culvert & Bridge Span Rehabilitation",
        description="Strengthening of 8 major culverts, hydrodemolition of spalled deck slabs and carbon fiber composite retrofitting.",
        location="Delhi-Jaipur Highway KM 38 to 52",
        budget=18500000.0,
        start_date=datetime.date(2026, 7, 1),
        expected_completion_date=datetime.date(2026, 12, 15),
        status="in_progress",
        progress_percent=85
    )
    db.add_all([proj_core, proj_culvert])
    db.commit()

    # Tasks for Projects
    db.add_all([
        ProjectTask(project_id=proj_core.id, title="Cast 8th floor PT Slab Zone A", assigned_to="Vikram Patel", due_date=datetime.date(2026, 11, 20), status="in_progress", priority="high"),
        ProjectTask(project_id=proj_core.id, title="Core cube crushing test 28-day report", assigned_to="Ananya Verma", due_date=datetime.date(2026, 11, 14), status="completed", priority="medium"),
        ProjectTask(project_id=proj_core.id, title="Tower crane mast height extension", assigned_to="Vikram Patel", due_date=datetime.date(2026, 11, 30), status="pending", priority="medium"),
        ProjectTask(project_id=proj_culvert.id, title="Carbon wrap on Culvert #4 pier", assigned_to="Vikram Patel", due_date=datetime.date(2026, 11, 12), status="in_progress", priority="high"),
        ProjectTask(project_id=proj_culvert.id, title="NHAI Quality Inspection Sign-off", assigned_to="Rajesh Sharma", due_date=datetime.date(2026, 11, 25), status="pending", priority="high"),
    ])
    db.commit()

    # 6. Seed Quotations & Invoices for Apex Infra
    # Quotation
    q1 = Quotation(
        business_id=apex_biz.id,
        customer_id=cust_godrej.id,
        quotation_number="QT-2026-0082",
        date=datetime.date(2026, 10, 10),
        expiry_date=datetime.date(2026, 11, 25),
        subtotal=8200000.0,
        tax_total=1476000.0,
        discount=100000.0,
        grand_total=9576000.0,
        status="sent",
        terms="30% mobilization advance against bank guarantee, balance against running account (RA) bills.",
        notes="Foundation raft and retaining wall package for Godrej Horizon Sector 85."
    )
    db.add(q1)
    db.commit()

    db.add_all([
        QuotationItem(quotation_id=q1.id, product_id=p_tmt.id, description="Supply & fabrication of Fe 550D TMT Reinforcement", quantity=80000.0, unit="kg", unit_price=68.0, tax_rate=18.0, tax_amount=979200.0, total_amount=6419200.0),
        QuotationItem(quotation_id=q1.id, product_id=p_concrete.id, description="Supply & pumping of M25 grade RMC for Raft", quantity=600.0, unit="meter", unit_price=4600.0, tax_rate=18.0, tax_amount=496800.0, total_amount=3256800.0),
    ])

    # Invoices
    inv1 = Invoice(
        business_id=apex_biz.id,
        customer_id=cust_dlf.id,
        project_id=proj_core.id,
        invoice_number="INV-2026-0041",
        date=datetime.date(2026, 10, 1),
        due_date=datetime.date(2026, 10, 31),
        subtotal=5200000.0,
        tax_total=936000.0,
        discount=0.0,
        grand_total=6136000.0,
        amount_paid=6136000.0,
        payment_status="paid",
        notes="RA Bill #6 for 6th and 7th floor structural columns & slabs."
    )
    inv2 = Invoice(
        business_id=apex_biz.id,
        customer_id=cust_nhai.id,
        project_id=proj_culvert.id,
        invoice_number="INV-2026-0042",
        date=datetime.date(2026, 10, 20),
        due_date=datetime.date(2026, 11, 19),
        subtotal=3400000.0,
        tax_total=612000.0,
        discount=0.0,
        grand_total=4012000.0,
        amount_paid=2000000.0,
        payment_status="partially_paid",
        notes="RA Bill #3 for Culvert #2 and #3 hydrodemolition & polymer mortaring."
    )
    inv3 = Invoice(
        business_id=apex_biz.id,
        customer_id=cust_dlf.id,
        project_id=proj_core.id,
        invoice_number="INV-2026-0043",
        date=datetime.date(2026, 10, 28),
        due_date=datetime.date(2026, 11, 27),
        subtotal=4800000.0,
        tax_total=864000.0,
        discount=50000.0,
        grand_total=5614000.0,
        amount_paid=0.0,
        payment_status="unpaid",
        notes="RA Bill #7 for 8th floor PT beam casting."
    )
    db.add_all([inv1, inv2, inv3])
    db.commit()

    # Invoice Items & Payments
    db.add_all([
        InvoiceItem(invoice_id=inv1.id, product_id=p_concrete.id, description="RMC M25 Pumping & Placement RA#6", quantity=1000.0, unit="meter", unit_price=4600.0, tax_rate=18.0, tax_amount=828000.0, total_amount=5428000.0),
        InvoiceItem(invoice_id=inv2.id, description="Specialist Hydrodemolition & Structural Carbon Fiber Wrapping", quantity=1.0, unit="job", unit_price=3400000.0, tax_rate=18.0, tax_amount=612000.0, total_amount=4012000.0),
        InvoiceItem(invoice_id=inv3.id, product_id=p_tmt.id, description="TMT Rebars Fe 550D Embedded RA#7", quantity=65000.0, unit="kg", unit_price=68.0, tax_rate=18.0, tax_amount=795600.0, total_amount=5215600.0),
        Payment(business_id=apex_biz.id, invoice_id=inv1.id, amount=6136000.0, payment_date=datetime.date(2026, 10, 28), payment_mode="bank_transfer", reference_number="HDFC009823412", notes="Full settlement received via RTGS."),
        Payment(business_id=apex_biz.id, invoice_id=inv2.id, amount=2000000.0, payment_date=datetime.date(2026, 11, 2), payment_mode="bank_transfer", reference_number="SBI992144883", notes="Interim release from NHAI divisional treasury."),
    ])
    db.commit()

    # 7. Seed Suppliers & Expenses for Apex Infra
    sup_tata = Supplier(
        business_id=apex_biz.id,
        name="Tata Steel Direct North Depot",
        contact_person="Ramanujan Iyer",
        phone="+91 120 4455 660",
        email="north.orders@tatasteel.com",
        city="Ghaziabad",
        state="Uttar Pradesh",
        gstin="09TATAS1234T1Z2",
        category="Steel & Metals",
        rating=4.9,
        notes="Primary authorized distributor for Tiscon Fe 550D."
    )
    sup_ultra = Supplier(
        business_id=apex_biz.id,
        name="UltraTech Building Solutions Hub",
        contact_person="Mohit Aggarwal",
        phone="+91 124 4998 100",
        email="bulkdelhi@ultratechcement.com",
        city="Gurugram",
        state="Haryana",
        gstin="07ULTRA9876U1Z9",
        category="Cement & Binders",
        rating=4.7,
        notes="Supplies bulk cement tankers and 50kg bags with 48h SLA."
    )
    db.add_all([sup_tata, sup_ultra])
    db.commit()

    db.add_all([
        Expense(business_id=apex_biz.id, supplier_id=sup_tata.id, project_id=proj_core.id, title="Purchased 45MT TMT Rebars 12mm & 16mm", category="raw_materials", amount=2632500.0, date=datetime.date(2026, 10, 5), payment_mode="bank_transfer", reference_number="RTGS-TATA-8812", tax_deductible=True),
        Expense(business_id=apex_biz.id, supplier_id=sup_ultra.id, project_id=proj_core.id, title="UltraTech Bulk Cement Tanker Dispatch #12", category="raw_materials", amount=680000.0, date=datetime.date(2026, 10, 18), payment_mode="bank_transfer", reference_number="RTGS-ULTRA-3391", tax_deductible=True),
        Expense(business_id=apex_biz.id, project_id=proj_core.id, title="October Skilled Riggers & Bar Benders Labor Wages", category="salaries", amount=1240000.0, date=datetime.date(2026, 10, 31), payment_mode="bank_transfer", reference_number="SAL-OCT-SITE1", tax_deductible=True),
        Expense(business_id=apex_biz.id, project_id=proj_culvert.id, title="Hydrodemolition Specialist Robotic Rig Lease", category="equipment", amount=450000.0, date=datetime.date(2026, 10, 14), payment_mode="bank_transfer", reference_number="RIG-RENT-994", tax_deductible=True),
        Expense(business_id=apex_biz.id, title="Corporate Office Rent & Maintenance DLF Tower", category="rent", amount=280000.0, date=datetime.date(2026, 10, 1), payment_mode="bank_transfer", reference_number="RENT-OCT-26", tax_deductible=True),
    ])
    db.commit()

    # 8. Seed Market Intelligence (Pillar C)
    db.add_all([
        Competitor(
            business_id=apex_biz.id,
            name="Ahluwalia Contracts (India) Ltd",
            city="New Delhi",
            market_segment="Institutional & High-rise Commercial",
            pricing_tier="premium",
            strengths="Large fleet of self-owned heavy tower cranes, high balance sheet Net Worth for ₹100Cr+ tenders.",
            weaknesses="Higher overhead cost structure, slower bidding turnaround on sub-₹50Cr packages.",
            estimated_share="24% NCR Market Share",
            website_or_store="www.acilnet.com"
        ),
        Competitor(
            business_id=apex_biz.id,
            name="Shapoorji Pallonji EPC Regional",
            city="Gurugram",
            market_segment="Industrial & Residential Townships",
            pricing_tier="premium",
            strengths="Brand heritage, global standard QA/QC safety systems.",
            weaknesses="High subcontracting markups, selective bidding criteria.",
            estimated_share="18% NCR Market Share",
            website_or_store="www.shapoorjipallonji.com"
        ),
        Competitor(
            business_id=apex_biz.id,
            name="Bhasin Infra Buildcon Pvt Ltd",
            city="Noida",
            market_segment="Mid-market Commercial & Roads",
            pricing_tier="budget",
            strengths="Aggressive low-bid quotation strategy in state PWD e-tenders.",
            weaknesses="Frequent project completion delays, penalty deductions on RA bills.",
            estimated_share="12% Regional Share",
            website_or_store="www.bhasininfra.in"
        ),
    ])

    db.add_all([
        MarketPriceTrack(
            business_id=apex_biz.id,
            product_name="TMT Steel Bars Fe 550D (12mm)",
            category="Steel",
            region="Delhi-NCR / Haryana",
            market_avg_price=71.50,
            market_min_price=66.00,
            market_max_price=74.00,
            our_price=68.00,
            unit="kg",
            price_trend="increasing",
            last_updated=datetime.datetime.utcnow()
        ),
        MarketPriceTrack(
            business_id=apex_biz.id,
            product_name="UltraTech OPC 53 Grade Cement",
            category="Cement",
            region="North India Central",
            market_avg_price=410.00,
            market_min_price=385.00,
            market_max_price=430.00,
            our_price=395.00,
            unit="bag",
            price_trend="stable",
            last_updated=datetime.datetime.utcnow()
        ),
        MarketPriceTrack(
            business_id=apex_biz.id,
            product_name="Ready Mix Concrete M25 Pumped",
            category="Concrete",
            region="Delhi-NCR",
            market_avg_price=4850.00,
            market_min_price=4500.00,
            market_max_price=5100.00,
            our_price=4650.00,
            unit="meter",
            price_trend="decreasing",
            last_updated=datetime.datetime.utcnow()
        ),
        MarketPriceTrack(
            business_id=apex_biz.id,
            product_name="Crushed Coarse Aggregates (20mm)",
            category="Aggregates",
            region="Haryana / Rajasthan border",
            market_avg_price=950.00,
            market_min_price=880.00,
            market_max_price=1050.00,
            our_price=910.00,
            unit="ton",
            price_trend="stable",
            last_updated=datetime.datetime.utcnow()
        ),
    ])
    db.commit()

    # 9. Seed Opportunity Intelligence / Government Tenders (Pillar D)
    tenders = [
        GovernmentTender(
            tender_id="CPWD-2026-DEL-8910",
            title="Modernization of Substation, Underground Cabling and MEP Infrastructure at Central Secretariat Complex",
            authority="Central Public Works Department (CPWD)",
            category="civil_construction",
            location_state="Delhi",
            location_city="New Delhi",
            estimated_value=48500000.0,
            emd_amount=970000.0,
            submission_deadline=datetime.datetime.utcnow() + datetime.timedelta(days=18),
            document_summary="Comprehensive revamping of low-loss dry type transformers, LT panels, fire suppression ring and synchronized standby DG systems for North Block & adjacent ministerial wings.",
            eligibility_summary="Registered Class-I CPWD electrical/civil contractor with minimum 3 executed projects of ₹15Cr+ in last 5 years. Solvency certificate ₹20Cr required.",
            portal_url="https://eprocure.gov.in/eprocure/app",
            status="active"
        ),
        GovernmentTender(
            tender_id="MAHAPWD-2026-MUM-4412",
            title="Structural Rehabilitation and Seismic Retrofitting of 12 Major Culverts on Eastern Express Highway Corridor",
            authority="Maharashtra Public Works Department (PWD)",
            category="civil_construction",
            location_state="Maharashtra",
            location_city="Thane / Mumbai",
            estimated_value=124000000.0,
            emd_amount=1240000.0,
            submission_deadline=datetime.datetime.utcnow() + datetime.timedelta(days=25),
            document_summary="Hydrodemolition of chloride-contaminated concrete, jacketing of abutment walls, micro-concreting and elastomeric bearing replacement under live urban traffic conditions.",
            eligibility_summary="Joint venture permitted (max 2 partners). Lead partner must hold 51% stake with prior bridge/flyover rehabilitation credentials under IRC guidelines.",
            portal_url="https://mahatenders.gov.in",
            status="active"
        ),
        GovernmentTender(
            tender_id="BMRCL-2026-BLR-0922",
            title="Architectural Finishing, Acoustic False Ceilings and Vitrified Heavy Duty Tiling for 5 Elevated Metro Stations Phase 2B",
            authority="Bangalore Metro Rail Corporation Ltd (BMRCL)",
            category="interior_renovation",
            location_state="Karnataka",
            location_city="Bangalore",
            estimated_value=62000000.0,
            emd_amount=1200000.0,
            submission_deadline=datetime.datetime.utcnow() + datetime.timedelta(days=14),
            document_summary="Supply and installation of perforated zinc-coated steel baffles, non-skid tactile vitrified tiles for passenger concourse, stainless steel 316 grade glass balustrades.",
            eligibility_summary="Proven ISO 9001 certified contractor with past metro rail or international airport terminal interior fitout track record.",
            portal_url="https://bmrc.co.in/tenders",
            status="active"
        ),
        GovernmentTender(
            tender_id="GEM-2026-RLY-3310",
            title="Bulk Supply of 33kV XLPE Insulated Underground Copper Armored Power Cables to Northern Railway Zonal Workshop",
            authority="Government e-Marketplace (GeM) / Indian Railways",
            category="material_supply",
            location_state="Uttar Pradesh",
            location_city="Lucknow",
            estimated_value=31500000.0,
            emd_amount=630000.0,
            submission_deadline=datetime.datetime.utcnow() + datetime.timedelta(days=9),
            document_summary="Supply of 45,000 meters of 3-Core 300 sqmm 33kV Grade Cross-Linked Polyethylene (XLPE) stranded copper conductor cables with RDSO type test certification.",
            eligibility_summary="GeM OEM or authorized Tier-1 distributor with Class-I Local Supplier (Make in India 50%+ local value addition).",
            portal_url="https://gem.gov.in",
            status="active"
        ),
        GovernmentTender(
            tender_id="SMARTCITY-2026-IND-1105",
            title="Turnkey Interior Fitout, BMS Automation and Fire Safety for Indore Smart City Integrated Command & Control Centre",
            authority="Indore Smart City Development Ltd",
            category="interior_renovation",
            location_state="Madhya Pradesh",
            location_city="Indore",
            estimated_value=89000000.0,
            emd_amount=1780000.0,
            submission_deadline=datetime.datetime.utcnow() + datetime.timedelta(days=32),
            document_summary="Turnkey execution of 40,000 sqft tier-3 command center including raised modular server flooring, videowall matrix acoustic walls, specialized ergonomic console furniture.",
            eligibility_summary="Valid CMMI Level 3 certification, audited positive net worth in each of past 3 fiscal years.",
            portal_url="https://mptenders.gov.in",
            status="active"
        ),
    ]
    db.add_all(tenders)
    db.commit()

    # Link Tender Matches to Apex Infra
    t_cpwd = db.query(GovernmentTender).filter(GovernmentTender.tender_id == "CPWD-2026-DEL-8910").first()
    t_maha = db.query(GovernmentTender).filter(GovernmentTender.tender_id == "MAHAPWD-2026-MUM-4412").first()
    t_gem = db.query(GovernmentTender).filter(GovernmentTender.tender_id == "GEM-2026-RLY-3310").first()

    if t_cpwd:
        db.add(TenderMatch(business_id=apex_biz.id, tender_id=t_cpwd.id, match_score=96, match_reasons="Exact category match (Civil/MEP Infrastructure) + State headquarters match (Delhi NCR) + Budget within proven turnover band.", bookmark_status="applying"))
    if t_maha:
        db.add(TenderMatch(business_id=apex_biz.id, tender_id=t_maha.id, match_score=88, match_reasons="High capability match in culvert rehabilitation. Requires Maharashtra local registration JV partner.", bookmark_status="saved"))
    if t_gem:
        db.add(TenderMatch(business_id=apex_biz.id, tender_id=t_gem.id, match_score=78, match_reasons="High volume material supply opportunity.", bookmark_status="new"))

    # 10. Seed Notifications
    db.add_all([
        Notification(business_id=apex_biz.id, title="High-Match Government Tender Detected", message="CPWD Central Secretariat MEP Modernization (₹4.85 Cr) has a 96% compatibility match with your profile. Deadline in 18 days.", type="tender_match", link="/opportunities"),
        Notification(business_id=apex_biz.id, title="Market Intelligence Price Alert", message="Regional TMT Rebar prices moved up by +2.4% this week. Your current inventory price gives you a 5.1% margin cushion.", type="market_alert", link="/market-intel"),
        Notification(business_id=apex_biz.id, title="Payment Overdue Reminder", message="Invoice INV-2026-0042 from NHAI Regional Div has an outstanding balance of ₹20,12,000.00.", type="payment_overdue", link="/invoices"),
    ])

    db.commit()
    print("BizRadar database successfully seeded with multi-tenant companies, CRM, projects, GST invoicing, intelligence, and tenders.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        init_db(db)
    finally:
        db.close()
