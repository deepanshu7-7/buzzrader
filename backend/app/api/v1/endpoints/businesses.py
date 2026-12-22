from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Business, BusinessMembership, BusinessModule, User, Notification
from app.schemas.domain import BusinessResponse, TeamMemberInvite
from app.core.deps import get_current_user, get_tenant_context, TenantContext, require_role
from app.core.security import get_password_hash

router = APIRouter()

@router.get("/", response_model=List[BusinessResponse])
def get_user_businesses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    memberships = db.query(BusinessMembership).filter(
        BusinessMembership.user_id == current_user.id,
        BusinessMembership.is_active == True
    ).all()

    result = []
    for m in memberships:
        b = m.business
        if b:
            enabled = [mod.module_key for mod in b.modules if mod.is_enabled]
            result.append(
                BusinessResponse(
                    id=b.id,
                    name=b.name,
                    slug=b.slug,
                    category=b.category,
                    phone=b.phone,
                    email=b.email,
                    address=b.address,
                    city=b.city,
                    state=b.state,
                    country=b.country,
                    pincode=b.pincode,
                    gstin=b.gstin,
                    currency=b.currency,
                    plan=b.plan,
                    subscription_status=b.subscription_status,
                    logo_url=b.logo_url,
                    created_at=b.created_at,
                    enabled_modules=enabled,
                    user_role=m.role
                )
            )
    return result


@router.get("/current", response_model=BusinessResponse)
def get_current_business(
    ctx: TenantContext = Depends(get_tenant_context)
):
    b = ctx.business
    return BusinessResponse(
        id=b.id,
        name=b.name,
        slug=b.slug,
        category=b.category,
        phone=b.phone,
        email=b.email,
        address=b.address,
        city=b.city,
        state=b.state,
        country=b.country,
        pincode=b.pincode,
        gstin=b.gstin,
        currency=b.currency,
        plan=b.plan,
        subscription_status=b.subscription_status,
        logo_url=b.logo_url,
        created_at=b.created_at,
        enabled_modules=ctx.enabled_modules,
        user_role=ctx.role
    )


@router.put("/current", response_model=BusinessResponse)
def update_current_business(
    update_data: dict = Body(...),
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    b = ctx.business
    allowed_fields = ["name", "phone", "email", "address", "city", "state", "pincode", "gstin", "currency", "logo_url"]
    for field in allowed_fields:
        if field in update_data:
            setattr(b, field, update_data[field])

    db.commit()
    db.refresh(b)

    return BusinessResponse(
        id=b.id,
        name=b.name,
        slug=b.slug,
        category=b.category,
        phone=b.phone,
        email=b.email,
        address=b.address,
        city=b.city,
        state=b.state,
        country=b.country,
        pincode=b.pincode,
        gstin=b.gstin,
        currency=b.currency,
        plan=b.plan,
        subscription_status=b.subscription_status,
        logo_url=b.logo_url,
        created_at=b.created_at,
        enabled_modules=ctx.enabled_modules,
        user_role=ctx.role
    )


@router.post("/modules")
def update_business_modules(
    enabled_modules: List[str] = Body(...),
    ctx: TenantContext = Depends(require_role(["owner"])),
    db: Session = Depends(get_db)
):
    # Update active modules for business
    all_modules = db.query(BusinessModule).filter(BusinessModule.business_id == ctx.business.id).all()
    existing_keys = {m.module_key: m for m in all_modules}

    all_keys = [
        "crm", "products", "projects", "quotations", "invoices",
        "expenses", "inventory", "suppliers", "bi_analytics",
        "market_intel", "opportunity_radar"
    ]

    for key in all_keys:
        if key in existing_keys:
            existing_keys[key].is_enabled = (key in enabled_modules)
        else:
            new_bm = BusinessModule(
                business_id=ctx.business.id,
                module_key=key,
                is_enabled=(key in enabled_modules)
            )
            db.add(new_bm)

    db.commit()
    return {"message": "Business modules updated successfully", "enabled_modules": enabled_modules}


@router.get("/team")
def get_team_members(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    memberships = db.query(BusinessMembership).filter(
        BusinessMembership.business_id == ctx.business.id,
        BusinessMembership.is_active == True
    ).all()

    team = []
    for m in memberships:
        u = m.user
        team.append({
            "membership_id": m.id,
            "user_id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "phone": u.phone,
            "role": m.role,
            "joined_at": m.created_at,
        })
    return team


@router.post("/team/invite")
def invite_team_member(
    invite: TeamMemberInvite,
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    # Check if user already exists
    user = db.query(User).filter(User.email == invite.email.lower()).first()
    if not user:
        # Create user with standard default temporary password
        user = User(
            email=invite.email.lower(),
            hashed_password=get_password_hash("Welcome2026!"),
            full_name=invite.full_name,
            is_active=True,
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    # Check if already a member
    existing_membership = db.query(BusinessMembership).filter(
        BusinessMembership.user_id == user.id,
        BusinessMembership.business_id == ctx.business.id
    ).first()

    if existing_membership:
        if not existing_membership.is_active:
            existing_membership.is_active = True
            existing_membership.role = invite.role
            db.commit()
            return {"message": f"{invite.full_name} reactivated with role {invite.role}."}
        else:
            raise HTTPException(status_code=400, detail="This user is already a member of this business.")

    membership = BusinessMembership(
        user_id=user.id,
        business_id=ctx.business.id,
        role=invite.role,
        permissions="*",
        is_active=True
    )
    db.add(membership)
    
    notif = Notification(
        business_id=ctx.business.id,
        title="New Team Member Joined",
        message=f"{invite.full_name} was invited to the workspace as {invite.role}.",
        type="info"
    )
    db.add(notif)
    db.commit()

    return {"message": f"{invite.full_name} invited successfully as {invite.role}."}
