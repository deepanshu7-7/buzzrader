import datetime
from typing import List, Optional, Any
from pydantic import BaseModel, Field

# Auth schemas
class UserRegister(BaseModel):
    email: str
    password: str = Field(..., min_length=6)
    full_name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class FirebaseLoginRequest(BaseModel):
    id_token: str
    email: str
    full_name: Optional[str] = None
    photo_url: Optional[str] = None
    uid: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Any
    businesses: List[Any] = []
    active_business_id: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    phone: Optional[str] = None
    is_active: bool
    is_verified: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    email: str
    token: str
    new_password: str = Field(..., min_length=6)

# Business & Onboarding
class BusinessModuleItem(BaseModel):
    module_key: str
    is_enabled: bool = True

class BusinessCreate(BaseModel):
    name: str
    category: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: str = "India"
    pincode: Optional[str] = None
    gstin: Optional[str] = None
    plan: str = "growth"

class OnboardingRequest(BaseModel):
    business: BusinessCreate
    modules: List[str] = []
    invited_emails: Optional[List[str]] = None

class BusinessResponse(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: str
    pincode: Optional[str] = None
    gstin: Optional[str] = None
    currency: str
    plan: str
    subscription_status: str
    logo_url: Optional[str] = None
    created_at: datetime.datetime
    enabled_modules: List[str] = []
    user_role: Optional[str] = None

    class Config:
        from_attributes = True

class TeamMemberInvite(BaseModel):
    email: str
    full_name: str
    role: str = "employee"

# Customer
class CustomerCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    gstin: Optional[str] = None
    customer_type: str = "b2b"
    status: str = "active"
    notes: Optional[str] = None

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    gstin: Optional[str] = None
    customer_type: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class CustomerResponse(BaseModel):
    id: int
    business_id: int
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    gstin: Optional[str] = None
    customer_type: str
    status: str
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Product
class ProductCreate(BaseModel):
    name: str
    type: str = "product"
    category: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    purchase_price: float = 0.0
    selling_price: float = 0.0
    unit: str = "pcs"
    tax_rate: float = 18.0
    hsn_sac_code: Optional[str] = None
    current_stock: float = 0.0
    min_stock_alert: float = 5.0
    status: str = "active"

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    purchase_price: Optional[float] = None
    selling_price: Optional[float] = None
    unit: Optional[str] = None
    tax_rate: Optional[float] = None
    hsn_sac_code: Optional[str] = None
    current_stock: Optional[float] = None
    min_stock_alert: Optional[float] = None
    status: Optional[str] = None

class ProductResponse(BaseModel):
    id: int
    business_id: int
    name: str
    type: str
    category: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    purchase_price: float
    selling_price: float
    unit: str
    tax_rate: float
    hsn_sac_code: Optional[str] = None
    current_stock: float
    min_stock_alert: float
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Project & Task
class ProjectTaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    due_date: Optional[datetime.date] = None
    status: str = "pending"
    priority: str = "medium"

class ProjectTaskResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    due_date: Optional[datetime.date] = None
    status: str
    priority: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class ProjectCreate(BaseModel):
    customer_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    location: Optional[str] = None
    budget: float = 0.0
    start_date: Optional[datetime.date] = None
    expected_completion_date: Optional[datetime.date] = None
    status: str = "planning"
    progress_percent: int = 0
    tasks: Optional[List[ProjectTaskCreate]] = None

class ProjectUpdate(BaseModel):
    customer_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    budget: Optional[float] = None
    start_date: Optional[datetime.date] = None
    expected_completion_date: Optional[datetime.date] = None
    actual_completion_date: Optional[datetime.date] = None
    status: Optional[str] = None
    progress_percent: Optional[int] = None

class ProjectResponse(BaseModel):
    id: int
    business_id: int
    customer_id: Optional[int] = None
    customer_name: Optional[str] = None
    title: str
    description: Optional[str] = None
    location: Optional[str] = None
    budget: float
    start_date: Optional[datetime.date] = None
    expected_completion_date: Optional[datetime.date] = None
    actual_completion_date: Optional[datetime.date] = None
    status: str
    progress_percent: int
    created_at: datetime.datetime
    tasks: List[ProjectTaskResponse] = []

    class Config:
        from_attributes = True

# Quotations & Invoices
class LineItemSchema(BaseModel):
    product_id: Optional[int] = None
    description: str
    quantity: float = 1.0
    unit: str = "pcs"
    unit_price: float = 0.0
    tax_rate: float = 18.0

class QuotationCreate(BaseModel):
    customer_id: int
    date: datetime.date
    expiry_date: Optional[datetime.date] = None
    discount: float = 0.0
    terms: Optional[str] = None
    notes: Optional[str] = None
    items: List[LineItemSchema]

class QuotationResponse(BaseModel):
    id: int
    business_id: int
    customer_id: int
    customer_name: Optional[str] = None
    quotation_number: str
    date: datetime.date
    expiry_date: Optional[datetime.date] = None
    subtotal: float
    tax_total: float
    discount: float
    grand_total: float
    status: str
    terms: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime.datetime
    items: List[Any] = []

    class Config:
        from_attributes = True

class InvoiceCreate(BaseModel):
    customer_id: int
    project_id: Optional[int] = None
    date: datetime.date
    due_date: datetime.date
    discount: float = 0.0
    notes: Optional[str] = None
    items: List[LineItemSchema]

class PaymentCreate(BaseModel):
    invoice_id: int
    amount: float
    payment_date: datetime.date
    payment_mode: str = "upi"
    reference_number: Optional[str] = None
    notes: Optional[str] = None

class PaymentResponse(BaseModel):
    id: int
    invoice_id: int
    amount: float
    payment_date: datetime.date
    payment_mode: str
    reference_number: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class InvoiceResponse(BaseModel):
    id: int
    business_id: int
    customer_id: int
    customer_name: Optional[str] = None
    project_id: Optional[int] = None
    project_title: Optional[str] = None
    invoice_number: str
    date: datetime.date
    due_date: datetime.date
    subtotal: float
    tax_total: float
    discount: float
    grand_total: float
    amount_paid: float
    payment_status: str
    notes: Optional[str] = None
    created_at: datetime.datetime
    items: List[Any] = []
    payments: List[PaymentResponse] = []

    class Config:
        from_attributes = True

# Expenses
class ExpenseCreate(BaseModel):
    title: str
    category: str
    amount: float
    date: datetime.date
    payment_mode: str = "bank_transfer"
    reference_number: Optional[str] = None
    supplier_id: Optional[int] = None
    project_id: Optional[int] = None
    tax_deductible: bool = True
    notes: Optional[str] = None

class ExpenseResponse(BaseModel):
    id: int
    business_id: int
    title: str
    category: str
    amount: float
    date: datetime.date
    payment_mode: str
    reference_number: Optional[str] = None
    supplier_id: Optional[int] = None
    supplier_name: Optional[str] = None
    project_id: Optional[int] = None
    project_title: Optional[str] = None
    tax_deductible: bool
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Suppliers & Purchase
class SupplierCreate(BaseModel):
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    gstin: Optional[str] = None
    category: Optional[str] = None
    rating: float = 4.5
    notes: Optional[str] = None

class SupplierResponse(BaseModel):
    id: int
    business_id: int
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    gstin: Optional[str] = None
    category: Optional[str] = None
    rating: float
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Market Intelligence
class CompetitorCreate(BaseModel):
    name: str
    city: Optional[str] = None
    market_segment: Optional[str] = None
    pricing_tier: str = "mid"
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    estimated_share: Optional[str] = None
    website_or_store: Optional[str] = None

class CompetitorResponse(BaseModel):
    id: int
    business_id: int
    name: str
    city: Optional[str] = None
    market_segment: Optional[str] = None
    pricing_tier: str
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    estimated_share: Optional[str] = None
    website_or_store: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class MarketPriceTrackCreate(BaseModel):
    product_name: str
    category: Optional[str] = None
    region: str = "National"
    market_avg_price: float
    market_min_price: float
    market_max_price: float
    our_price: float
    unit: str = "unit"
    price_trend: str = "stable"

class MarketPriceTrackResponse(BaseModel):
    id: int
    business_id: int
    product_name: str
    category: Optional[str] = None
    region: str
    market_avg_price: float
    market_min_price: float
    market_max_price: float
    our_price: float
    unit: str
    price_trend: str
    last_updated: datetime.datetime

    class Config:
        from_attributes = True

# Opportunity Intelligence / Government Tenders
class GovernmentTenderResponse(BaseModel):
    id: int
    tender_id: str
    title: str
    authority: str
    category: str
    location_state: str
    location_city: Optional[str] = None
    estimated_value: float
    emd_amount: float
    submission_deadline: datetime.datetime
    document_summary: Optional[str] = None
    eligibility_summary: Optional[str] = None
    portal_url: Optional[str] = None
    status: str
    created_at: datetime.datetime
    match_score: Optional[int] = None
    bookmark_status: Optional[str] = None

    class Config:
        from_attributes = True

# Notifications
class NotificationResponse(BaseModel):
    id: int
    business_id: int
    title: str
    message: str
    type: str
    is_read: bool
    link: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Business Intelligence & Dashboard Summary
class DashboardSummaryResponse(BaseModel):
    financial: dict
    business: dict
    inventory: dict
    intelligence: dict
    charts: dict
