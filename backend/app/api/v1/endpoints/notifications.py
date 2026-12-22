from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Notification
from app.schemas.domain import NotificationResponse
from app.core.deps import get_tenant_context, TenantContext

router = APIRouter()

@router.get("/", response_model=List[NotificationResponse])
def get_notifications(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    notifs = db.query(Notification).filter(
        Notification.business_id == ctx.business.id
    ).order_by(Notification.created_at.desc()).limit(20).all()
    return notifs


@router.post("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    notif = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.business_id == ctx.business.id
    ).first()

    if notif:
        notif.is_read = True
        db.commit()

    return {"message": "Notification marked as read."}


@router.post("/read-all")
def mark_all_notifications_read(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    db.query(Notification).filter(
        Notification.business_id == ctx.business.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()

    return {"message": "All notifications marked as read."}
