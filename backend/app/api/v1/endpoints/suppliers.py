from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Supplier, PurchaseOrder
from app.schemas.domain import SupplierCreate, SupplierResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[SupplierResponse])
def list_suppliers(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Supplier).filter(Supplier.business_id == ctx.business.id)
    if isinstance(search, str) and search.strip():
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Supplier.name.ilike(search_filter)) |
            (Supplier.contact_person.ilike(search_filter)) |
            (Supplier.city.ilike(search_filter))
        )
    if isinstance(category, str) and category.strip():
        query = query.filter(Supplier.category == category.strip())

    return query.order_by(Supplier.name.asc()).all()


@router.post("/", response_model=SupplierResponse)
def create_supplier(
    payload: SupplierCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    supplier = Supplier(
        business_id=ctx.business.id,
        name=payload.name,
        contact_person=payload.contact_person,
        phone=payload.phone,
        email=payload.email,
        city=payload.city,
        state=payload.state,
        gstin=payload.gstin,
        category=payload.category,
        rating=payload.rating,
        notes=payload.notes,
    )
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


@router.delete("/{supplier_id}")
def delete_supplier(
    supplier_id: int,
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    supplier = db.query(Supplier).filter(
        Supplier.id == supplier_id,
        Supplier.business_id == ctx.business.id
    ).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found.")

    db.delete(supplier)
    db.commit()
    return {"message": "Supplier deleted successfully."}
