from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Product, Notification
from app.schemas.domain import ProductCreate, ProductUpdate, ProductResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[ProductResponse])
def list_products(
    search: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    low_stock_only: Optional[bool] = Query(False),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Product).filter(
        Product.business_id == ctx.business.id,
        Product.status == "active"
    )

    if isinstance(search, str) and search.strip():
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Product.name.ilike(search_filter)) |
            (Product.sku.ilike(search_filter)) |
            (Product.category.ilike(search_filter))
        )
    if isinstance(type, str) and type.strip():
        query = query.filter(Product.type == type.strip())
    if isinstance(category, str) and category.strip():
        query = query.filter(Product.category == category.strip())
    if isinstance(low_stock_only, bool) and low_stock_only:
        query = query.filter(Product.current_stock <= Product.min_stock_alert)

    return query.order_by(Product.name.asc()).all()


@router.post("/", response_model=ProductResponse)
def create_product(
    product_in: ProductCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    product = Product(
        business_id=ctx.business.id,
        name=product_in.name,
        type=product_in.type,
        category=product_in.category,
        sku=product_in.sku,
        description=product_in.description,
        purchase_price=product_in.purchase_price,
        selling_price=product_in.selling_price,
        unit=product_in.unit,
        tax_rate=product_in.tax_rate,
        hsn_sac_code=product_in.hsn_sac_code,
        current_stock=product_in.current_stock,
        min_stock_alert=product_in.min_stock_alert,
        status=product_in.status
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.business_id == ctx.business.id
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_in: ProductUpdate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.business_id == ctx.business.id
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    update_dict = product_in.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product


@router.post("/{product_id}/stock-adjust")
def adjust_stock(
    product_id: int,
    adjustment: float = Body(..., embed=True),
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.business_id == ctx.business.id
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    if adjustment < 0 and product.current_stock + adjustment < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stock adjustment would bring inventory below zero.",
        )

    product.current_stock += adjustment

    if product.current_stock <= product.min_stock_alert:
        notif = Notification(
            business_id=ctx.business.id,
            title="Low Stock Alert",
            message=f"{product.name} has fallen to {product.current_stock} {product.unit} (Threshold: {product.min_stock_alert}).",
            type="low_stock",
            link="/inventory"
        )
        db.add(notif)

    db.commit()
    db.refresh(product)
    return {"message": "Stock adjusted successfully", "current_stock": product.current_stock}


@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.business_id == ctx.business.id
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    product.status = "archived"
    db.commit()
    return {"message": "Product archived safely."}
