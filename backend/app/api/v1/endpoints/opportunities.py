import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import GovernmentTender, TenderMatch, Notification
from app.schemas.domain import GovernmentTenderResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

CATEGORY_MAP = {
    "construction": ["civil_construction", "material_supply", "infrastructure"],
    "interior_design": ["interior_renovation", "civil_construction"],
    "retail_shop": ["material_supply", "general_supplies"],
    "electrical_shop": ["electrical_works", "material_supply"],
    "wholesale": ["material_supply", "logistics"],
    "services": ["it_services", "consulting", "facility_management"],
    "manufacturing": ["material_supply", "fabrication", "equipment_supply"]
}

@router.get("/tenders", response_model=List[GovernmentTenderResponse])
def list_opportunities(
    category: Optional[str] = Query(None),
    authority: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    status: Optional[str] = Query("active"),
    bookmark_filter: Optional[str] = Query(None),  # saved, applying, new
    min_value: Optional[float] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(GovernmentTender)
    if isinstance(status, str) and status.strip():
        query = query.filter(GovernmentTender.status == status.strip())
    if isinstance(category, str) and category.strip():
        query = query.filter(GovernmentTender.category == category.strip())
    if isinstance(authority, str) and authority.strip():
        query = query.filter(GovernmentTender.authority.ilike(f"%{authority.strip()}%"))
    if isinstance(state, str) and state.strip():
        query = query.filter(GovernmentTender.location_state == state.strip())
    if isinstance(min_value, (int, float)):
        query = query.filter(GovernmentTender.estimated_value >= min_value)

    tenders = query.order_by(GovernmentTender.submission_deadline.asc()).all()

    # Fetch tenant's tender matches / bookmarks
    matches = db.query(TenderMatch).filter(TenderMatch.business_id == ctx.business.id).all()
    match_dict = {m.tender_id: m for m in matches}

    relevant_categories = CATEGORY_MAP.get(ctx.business.category, ["civil_construction", "material_supply"])

    result = []
    for t in tenders:
        m = match_dict.get(t.id)
        bookmark_status = m.bookmark_status if m else "new"

        if isinstance(bookmark_filter, str) and bookmark_filter.strip() and bookmark_filter != "all":
            if bookmark_filter == "new" and bookmark_status != "new":
                continue
            elif bookmark_filter in ["saved", "applying"] and bookmark_status != bookmark_filter:
                continue

        # Dynamic match scoring
        score = 60
        if t.category in relevant_categories:
            score += 25
        if ctx.business.state and t.location_state and ctx.business.state.lower() == t.location_state.lower():
            score += 15

        result.append(
            GovernmentTenderResponse(
                id=t.id,
                tender_id=t.tender_id,
                title=t.title,
                authority=t.authority,
                category=t.category,
                location_state=t.location_state,
                location_city=t.location_city,
                estimated_value=t.estimated_value,
                emd_amount=t.emd_amount,
                submission_deadline=t.submission_deadline,
                document_summary=t.document_summary,
                eligibility_summary=t.eligibility_summary,
                portal_url=t.portal_url,
                status=t.status,
                created_at=t.created_at,
                match_score=min(100, score),
                bookmark_status=bookmark_status
            )
        )
    return result


@router.post("/tenders/{tender_id}/action")
def update_tender_action(
    tender_id: int,
    action: str = Body(..., embed=True),  # saved, applying, dismissed, new
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    tender = db.query(GovernmentTender).filter(GovernmentTender.id == tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found.")

    match = db.query(TenderMatch).filter(
        TenderMatch.business_id == ctx.business.id,
        TenderMatch.tender_id == tender_id
    ).first()

    if not match:
        match = TenderMatch(
            business_id=ctx.business.id,
            tender_id=tender_id,
            match_score=85,
            bookmark_status=action
        )
        db.add(match)
    else:
        match.bookmark_status = action

    if action == "applying":
        notif = Notification(
            business_id=ctx.business.id,
            title="Tender Application Initiated",
            message=f"Bid preparation started for {tender.tender_id} ({tender.authority}). Deadline: {tender.submission_deadline.strftime('%d %b %Y')}.",
            type="tender_match",
            link="/opportunities"
        )
        db.add(notif)

    db.commit()
    return {"message": f"Tender {tender.tender_id} status updated to '{action}'."}


@router.get("/metrics")
def get_opportunity_metrics(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    total_active_tenders = db.query(GovernmentTender).filter(GovernmentTender.status == "active").count()
    
    matches = db.query(TenderMatch).filter(TenderMatch.business_id == ctx.business.id).all()
    saved_count = sum(1 for m in matches if m.bookmark_status == "saved")
    applying_count = sum(1 for m in matches if m.bookmark_status == "applying")

    # High match count
    relevant_cats = CATEGORY_MAP.get(ctx.business.category, [])
    matched_query = db.query(GovernmentTender).filter(
        GovernmentTender.status == "active",
        GovernmentTender.category.in_(relevant_cats)
    )
    high_match_count = matched_query.count()

    total_pipeline_value = sum(
        m.tender.estimated_value for m in matches if m.bookmark_status in ["saved", "applying"] and m.tender
    )

    return {
        "total_active_tenders": total_active_tenders,
        "high_match_opportunities": high_match_count,
        "saved_tenders": saved_count,
        "active_applications": applying_count,
        "pipeline_opportunity_value": total_pipeline_value
    }
