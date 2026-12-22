import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, Boolean, DateTime, Date, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=True)
    verification_token = Column(String(255), nullable=True)
    reset_token = Column(String(255), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    memberships = relationship("BusinessMembership", back_populates="user", cascade="all, delete-orphan")


class Business(Base):
    __tablename__ = "businesses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    category = Column(String(100), nullable=False)  # construction, interior_design, retail_shop, electrical_shop, wholesale, services, manufacturing, other
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), default="India")
    pincode = Column(String(20), nullable=True)
    gstin = Column(String(20), nullable=True)  # GST Identification Number (India)
    currency = Column(String(10), default="INR")
    logo_url = Column(String(500), nullable=True)
    plan = Column(String(50), default="growth")  # starter, growth, enterprise
    subscription_status = Column(String(50), default="active")  # active, trial, past_due
    trial_ends_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    memberships = relationship("BusinessMembership", back_populates="business", cascade="all, delete-orphan")
    modules = relationship("BusinessModule", back_populates="business", cascade="all, delete-orphan")
    customers = relationship("Customer", back_populates="business", cascade="all, delete-orphan")
    products = relationship("Product", back_populates="business", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="business", cascade="all, delete-orphan")
    quotations = relationship("Quotation", back_populates="business", cascade="all, delete-orphan")
    invoices = relationship("Invoice", back_populates="business", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="business", cascade="all, delete-orphan")
    suppliers = relationship("Supplier", back_populates="business", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="business", cascade="all, delete-orphan")


class BusinessModule(Base):
    __tablename__ = "business_modules"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    module_key = Column(String(100), nullable=False)  # crm, products, projects, quotations, invoices, expenses, inventory, suppliers, bi_analytics, market_intel, opportunity_radar
    is_enabled = Column(Boolean, default=True)
    settings_json = Column(Text, nullable=True)

    business = relationship("Business", back_populates="modules")


class BusinessMembership(Base):
    __tablename__ = "business_memberships"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(String(50), nullable=False, default="employee")  # owner, admin, manager, employee
    permissions = Column(Text, nullable=True)  # JSON or comma-separated permissions
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="memberships")
    business = relationship("Business", back_populates="memberships")


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    pincode = Column(String(20), nullable=True)
    gstin = Column(String(20), nullable=True)
    customer_type = Column(String(50), default="b2b")  # b2b, b2c, contractor, retail
    status = Column(String(50), default="active")  # active, lead, archived
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="customers")
    projects = relationship("Project", back_populates="customer")
    quotations = relationship("Quotation", back_populates="customer")
    invoices = relationship("Invoice", back_populates="customer")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False, index=True)
    type = Column(String(50), default="product")  # product, service, material
    category = Column(String(100), nullable=True)
    sku = Column(String(100), nullable=True, index=True)
    description = Column(Text, nullable=True)
    purchase_price = Column(Float, default=0.0)
    selling_price = Column(Float, default=0.0)
    unit = Column(String(50), default="pcs")  # pcs, kg, meter, sqft, hours, bundle, bag
    tax_rate = Column(Float, default=18.0)  # GST rate: 0, 5, 12, 18, 28
    hsn_sac_code = Column(String(50), nullable=True)
    current_stock = Column(Float, default=0.0)
    min_stock_alert = Column(Float, default=5.0)
    status = Column(String(50), default="active")  # active, archived
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="products")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    budget = Column(Float, default=0.0)
    start_date = Column(Date, nullable=True)
    expected_completion_date = Column(Date, nullable=True)
    actual_completion_date = Column(Date, nullable=True)
    status = Column(String(50), default="planning")  # planning, in_progress, on_hold, completed, cancelled
    progress_percent = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="projects")
    customer = relationship("Customer", back_populates="projects")
    tasks = relationship("ProjectTask", back_populates="project", cascade="all, delete-orphan")
    invoices = relationship("Invoice", back_populates="project")
    expenses = relationship("Expense", back_populates="project")


class ProjectTask(Base):
    __tablename__ = "project_tasks"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    assigned_to = Column(String(255), nullable=True)
    due_date = Column(Date, nullable=True)
    status = Column(String(50), default="pending")  # pending, in_progress, completed
    priority = Column(String(50), default="medium")  # low, medium, high
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="tasks")


class Quotation(Base):
    __tablename__ = "quotations"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False, index=True)
    quotation_number = Column(String(100), nullable=False, index=True)
    date = Column(Date, nullable=False)
    expiry_date = Column(Date, nullable=True)
    subtotal = Column(Float, default=0.0)
    tax_total = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    status = Column(String(50), default="draft")  # draft, sent, accepted, rejected, converted
    terms = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="quotations")
    customer = relationship("Customer", back_populates="quotations")
    items = relationship("QuotationItem", back_populates="quotation", cascade="all, delete-orphan")


class QuotationItem(Base):
    __tablename__ = "quotation_items"

    id = Column(Integer, primary_key=True, index=True)
    quotation_id = Column(Integer, ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    description = Column(String(255), nullable=False)
    quantity = Column(Float, default=1.0)
    unit = Column(String(50), default="pcs")
    unit_price = Column(Float, default=0.0)
    tax_rate = Column(Float, default=18.0)
    tax_amount = Column(Float, default=0.0)
    total_amount = Column(Float, default=0.0)

    quotation = relationship("Quotation", back_populates="items")


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True)
    invoice_number = Column(String(100), nullable=False, index=True)
    date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)
    subtotal = Column(Float, default=0.0)
    tax_total = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    amount_paid = Column(Float, default=0.0)
    payment_status = Column(String(50), default="unpaid")  # paid, partially_paid, unpaid, overdue
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="invoices")
    customer = relationship("Customer", back_populates="invoices")
    project = relationship("Project", back_populates="invoices")
    items = relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="invoice", cascade="all, delete-orphan")


class InvoiceItem(Base):
    __tablename__ = "invoice_items"

    id = Column(Integer, primary_key=True, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    description = Column(String(255), nullable=False)
    quantity = Column(Float, default=1.0)
    unit = Column(String(50), default="pcs")
    unit_price = Column(Float, default=0.0)
    tax_rate = Column(Float, default=18.0)
    tax_amount = Column(Float, default=0.0)
    total_amount = Column(Float, default=0.0)

    invoice = relationship("Invoice", back_populates="items")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False, index=True)
    amount = Column(Float, default=0.0)
    payment_date = Column(Date, nullable=False)
    payment_mode = Column(String(50), default="upi")  # upi, bank_transfer, cheque, cash, card
    reference_number = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    invoice = relationship("Invoice", back_populates="payments")


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False)  # raw_materials, rent, utilities, salaries, transport, subcontractor, marketing, equipment, office, other
    amount = Column(Float, default=0.0)
    date = Column(Date, nullable=False)
    payment_mode = Column(String(50), default="bank_transfer")
    reference_number = Column(String(100), nullable=True)
    tax_deductible = Column(Boolean, default=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="expenses")
    supplier = relationship("Supplier", back_populates="expenses")
    project = relationship("Project", back_populates="expenses")


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False, index=True)
    contact_person = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    gstin = Column(String(20), nullable=True)
    category = Column(String(100), nullable=True)  # cement, steel, electronics, packaging, chemicals, services
    rating = Column(Float, default=4.5)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="suppliers")
    expenses = relationship("Expense", back_populates="supplier")


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="CASCADE"), nullable=False, index=True)
    po_number = Column(String(100), nullable=False, index=True)
    order_date = Column(Date, nullable=False)
    expected_delivery = Column(Date, nullable=True)
    total_amount = Column(Float, default=0.0)
    status = Column(String(50), default="ordered")  # ordered, partially_received, received, cancelled
    items_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Competitor(Base):
    __tablename__ = "competitors"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    city = Column(String(100), nullable=True)
    market_segment = Column(String(100), nullable=True)
    pricing_tier = Column(String(50), default="mid")  # budget, mid, premium
    strengths = Column(Text, nullable=True)
    weaknesses = Column(Text, nullable=True)
    estimated_share = Column(String(50), nullable=True)
    website_or_store = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class MarketPriceTrack(Base):
    __tablename__ = "market_price_tracks"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    product_name = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=True)
    region = Column(String(100), default="National")
    market_avg_price = Column(Float, default=0.0)
    market_min_price = Column(Float, default=0.0)
    market_max_price = Column(Float, default=0.0)
    our_price = Column(Float, default=0.0)
    unit = Column(String(50), default="unit")
    price_trend = Column(String(50), default="stable")  # increasing, stable, decreasing
    last_updated = Column(DateTime, default=datetime.datetime.utcnow)


class GovernmentTender(Base):
    __tablename__ = "government_tenders"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(String(100), unique=True, index=True, nullable=False)
    title = Column(String(500), nullable=False, index=True)
    authority = Column(String(255), nullable=False)  # CPWD, NHAI, Indian Railways, Smart City, GeM, PWD
    category = Column(String(100), nullable=False)  # civil_construction, electrical_works, interior_renovation, material_supply, it_services
    location_state = Column(String(100), nullable=False)
    location_city = Column(String(100), nullable=True)
    estimated_value = Column(Float, default=0.0)
    emd_amount = Column(Float, default=0.0)
    submission_deadline = Column(DateTime, nullable=False, index=True)
    document_summary = Column(Text, nullable=True)
    eligibility_summary = Column(Text, nullable=True)
    portal_url = Column(String(500), nullable=True)
    status = Column(String(50), default="active")  # active, closed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class TenderMatch(Base):
    __tablename__ = "tender_matches"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    tender_id = Column(Integer, ForeignKey("government_tenders.id", ondelete="CASCADE"), nullable=False, index=True)
    match_score = Column(Integer, default=85)  # 0 to 100%
    match_reasons = Column(Text, nullable=True)
    bookmark_status = Column(String(50), default="new")  # new, saved, applying, dismissed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    tender = relationship("GovernmentTender")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info")  # tender_match, payment_overdue, low_stock, project_deadline, market_alert
    is_read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="notifications")
