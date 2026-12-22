from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Competitor, MarketPriceTrack, Notification
from app.schemas.domain import (
    CompetitorCreate, CompetitorResponse,
    MarketPriceTrackCreate, MarketPriceTrackResponse
)
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/competitors", response_model=List[CompetitorResponse])
def list_competitors(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    competitors = db.query(Competitor).filter(
        Competitor.business_id == ctx.business.id
    ).all()
    return competitors


@router.post("/competitors", response_model=CompetitorResponse)
def add_competitor(
    payload: CompetitorCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    comp = Competitor(
        business_id=ctx.business.id,
        name=payload.name,
        city=payload.city,
        market_segment=payload.market_segment,
        pricing_tier=payload.pricing_tier,
        strengths=payload.strengths,
        weaknesses=payload.weaknesses,
        estimated_share=payload.estimated_share,
        website_or_store=payload.website_or_store,
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)
    return comp


@router.get("/prices", response_model=List[MarketPriceTrackResponse])
@router.get("/price-tracks", response_model=List[MarketPriceTrackResponse])
def get_market_price_tracks(
    category: Optional[str] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(MarketPriceTrack).filter(
        MarketPriceTrack.business_id == ctx.business.id
    )
    if isinstance(category, str) and category.strip():
        query = query.filter(MarketPriceTrack.category == category.strip())

    return query.order_by(MarketPriceTrack.last_updated.desc()).all()


@router.post("/prices", response_model=MarketPriceTrackResponse)
def add_market_price_track(
    payload: MarketPriceTrackCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    track = MarketPriceTrack(
        business_id=ctx.business.id,
        product_name=payload.product_name,
        category=payload.category,
        region=payload.region,
        market_avg_price=payload.market_avg_price,
        market_min_price=payload.market_min_price,
        market_max_price=payload.market_max_price,
        our_price=payload.our_price,
        unit=payload.unit,
        price_trend=payload.price_trend,
    )
    db.add(track)
    db.commit()
    db.refresh(track)
    return track


@router.get("/summary")
def get_market_intelligence_summary(
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    tracks = db.query(MarketPriceTrack).filter(MarketPriceTrack.business_id == ctx.business.id).all()
    competitors = db.query(Competitor).filter(Competitor.business_id == ctx.business.id).all()

    competitive_advantages = []
    margin_opportunities = []

    for t in tracks:
        if t.our_price < t.market_avg_price:
            diff_pct = round(((t.market_avg_price - t.our_price) / t.market_avg_price) * 100, 1)
            competitive_advantages.append({
                "product": t.product_name,
                "our_price": t.our_price,
                "market_avg": t.market_avg_price,
                "advantage_pct": diff_pct,
                "note": f"You are {diff_pct}% cheaper than regional market average."
            })
        elif t.our_price > t.market_avg_price:
            diff_pct = round(((t.our_price - t.market_avg_price) / t.market_avg_price) * 100, 1)
            margin_opportunities.append({
                "product": t.product_name,
                "our_price": t.our_price,
                "market_avg": t.market_avg_price,
                "premium_pct": diff_pct,
                "note": f"Priced {diff_pct}% above market average. Review supplier rate or position as premium."
            })

    return {
        "tracked_commodities_count": len(tracks),
        "competitors_monitored_count": len(competitors),
        "competitive_advantages": competitive_advantages,
        "pricing_optimizations": margin_opportunities,
        "market_sentiment": "Stable with moderate upward pressure on metal & cement indices"
    }
