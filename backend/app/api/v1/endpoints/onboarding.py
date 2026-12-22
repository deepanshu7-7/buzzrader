import re
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import User, Business, BusinessMembership, BusinessModule, Notification
from app.schemas.domain import OnboardingRequest, BusinessResponse
from app.core.deps import get_current_user

router = APIRouter()

DEFAULT_MODULES_BY_CATEGORY = {
    "construction": ["crm", "projects", "quotations", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"],
    "interior_design": ["crm", "projects", "quotations", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"],
    "retail_shop": ["crm", "products", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel"],
    "electrical_shop": ["crm", "products", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"],
    "wholesale": ["crm", "products", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"],
    "services": ["crm", "projects", "quotations", "invoices", "expenses", "bi_analytics", "opportunity_radar"],
    "manufacturing": ["crm", "products", "projects", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"],
    "other": ["crm", "products", "projects", "invoices", "expenses", "inventory", "suppliers", "bi_analytics", "market_intel", "opportunity_radar"]
}

@router.post("/setup", response_model=BusinessResponse)
def complete_onboarding(
    payload: OnboardingRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    b_data = payload.business
    
    # Generate clean unique slug
    base_slug = re.sub(r'[^a-zA-Z0-9]', '-', b_data.name.lower()).strip('-')
    if not base_slug:
        base_slug = "biz"
    
    unique_slug = base_slug
    counter = 1
    while db.query(Business).filter(Business.slug == unique_slug).first():
        unique_slug = f"{base_slug}-{counter}"
        counter += 1

    business = Business(
        name=b_data.name,
        slug=unique_slug,
        category=b_data.category,
        phone=b_data.phone,
        email=b_data.email or current_user.email,
        address=b_data.address,
        city=b_data.city,
        state=b_data.state,
        country=b_data.country or "India",
        pincode=b_data.pincode,
        gstin=b_data.gstin,
        plan=b_data.plan or "growth",
        currency="INR",
        subscription_status="active",
    )
    db.add(business)
    db.commit()
    db.refresh(business)

    # 1. Create Business Membership as OWNER
    owner_membership = BusinessMembership(
        user_id=current_user.id,
        business_id=business.id,
        role="owner",
        permissions="*",
        is_active=True
    )
    db.add(owner_membership)

    # 2. Configure Modules
    selected_modules = payload.modules
    if not selected_modules:
        selected_modules = DEFAULT_MODULES_BY_CATEGORY.get(b_data.category, DEFAULT_MODULES_BY_CATEGORY["other"])

    all_possible_modules = [
        "crm", "products", "projects", "quotations", "invoices",
        "expenses", "inventory", "suppliers", "bi_analytics",
        "market_intel", "opportunity_radar"
    ]

    for mod in all_possible_modules:
        is_enabled = mod in selected_modules
        bm = BusinessModule(
            business_id=business.id,
            module_key=mod,
            is_enabled=is_enabled,
        )
        db.add(bm)

    # 3. Add initial welcome notification
    welcome_notif = Notification(
        business_id=business.id,
        title=f"Welcome to BizRadar, {b_data.name}!",
        message="Your multi-tenant workspace is fully operational. Configure your products, customers, and explore live market intelligence.",
        type="info",
        link="/dashboard"
    )
    db.add(welcome_notif)

    db.commit()
    db.refresh(business)

    # Fetch enabled module keys
    enabled = [m.module_key for m in business.modules if m.is_enabled]

    return BusinessResponse(
        id=business.id,
        name=business.name,
        slug=business.slug,
        category=business.category,
        phone=business.phone,
        email=business.email,
        address=business.address,
        city=business.city,
        state=business.state,
        country=business.country,
        pincode=business.pincode,
        gstin=business.gstin,
        currency=business.currency,
        plan=business.plan,
        subscription_status=business.subscription_status,
        created_at=business.created_at,
        enabled_modules=enabled,
        user_role="owner"
    )
