from typing import Generator, Optional, List
from fastapi import Depends, HTTPException, status, Header
from fastapi.security import OAuth2PasswordBearer
import jwt
from sqlalchemy.orm import Session
from app.core.config import settings
from app.db.session import get_db
from app.models.entities import User, Business, BusinessMembership, BusinessModule

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)

def get_current_user(
    db: Session = Depends(get_db),
    token: Optional[str] = Depends(oauth2_scheme),
    authorization: Optional[str] = Header(None)
) -> User:
    auth_token = token
    if not auth_token and authorization:
        if authorization.startswith("Bearer "):
            auth_token = authorization.split(" ")[1]
        else:
            auth_token = authorization

    if not auth_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(auth_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload",
            )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

    return user


class TenantContext:
    def __init__(self, user: User, business: Business, membership: BusinessMembership, enabled_modules: List[str]):
        self.user = user
        self.business = business
        self.membership = membership
        self.enabled_modules = enabled_modules

    @property
    def role(self) -> str:
        return self.membership.role

    def is_owner(self) -> bool:
        return self.role == "owner"

    def is_admin_or_owner(self) -> bool:
        return self.role in ["owner", "admin"]

    def is_manager_or_higher(self) -> bool:
        return self.role in ["owner", "admin", "manager"]


def get_tenant_context(
    x_business_id: Optional[int] = Header(None, alias="X-Business-ID"),
    business_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> TenantContext:
    target_biz_id = business_id or x_business_id

    if not target_biz_id:
        # Default to first active business of the user
        membership = db.query(BusinessMembership).filter(
            BusinessMembership.user_id == current_user.id,
            BusinessMembership.is_active == True
        ).first()
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User does not belong to any business. Please complete business onboarding."
            )
        target_biz_id = membership.business_id
    else:
        # Strictly verify user membership in requested business
        membership = db.query(BusinessMembership).filter(
            BusinessMembership.user_id == current_user.id,
            BusinessMembership.business_id == target_biz_id,
            BusinessMembership.is_active == True
        ).first()
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: You are not a member of this business workspace."
            )

    business = db.query(Business).filter(Business.id == target_biz_id).first()
    if not business:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Business not found")

    modules = db.query(BusinessModule).filter(
        BusinessModule.business_id == target_biz_id,
        BusinessModule.is_enabled == True
    ).all()
    enabled_module_keys = [m.module_key for m in modules]

    return TenantContext(
        user=current_user,
        business=business,
        membership=membership,
        enabled_modules=enabled_module_keys
    )


def require_role(allowed_roles: List[str]):
    def role_checker(ctx: TenantContext = Depends(get_tenant_context)):
        if ctx.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied. Required role: {', '.join(allowed_roles)}"
            )
        return ctx
    return role_checker
