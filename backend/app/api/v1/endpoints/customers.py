from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Customer, Project, Invoice, Quotation
from app.schemas.domain import CustomerCreate, CustomerUpdate, CustomerResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[CustomerResponse])
def list_customers(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    customer_type: Optional[str] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Customer).filter(Customer.business_id == ctx.business.id)

    if isinstance(search, str) and search.strip():
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Customer.name.ilike(search_filter)) |
            (Customer.phone.ilike(search_filter)) |
            (Customer.email.ilike(search_filter)) |
            (Customer.city.ilike(search_filter))
        )
    if isinstance(status, str) and status.strip():
        query = query.filter(Customer.status == status.strip())
    if isinstance(customer_type, str) and customer_type.strip():
        query = query.filter(Customer.customer_type == customer_type.strip())

    return query.order_by(Customer.created_at.desc()).all()


@router.post("/", response_model=CustomerResponse)
def create_customer(
    customer_in: CustomerCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    customer = Customer(
        business_id=ctx.business.id,
        name=customer_in.name,
        phone=customer_in.phone,
        email=customer_in.email,
        address=customer_in.address,
        city=customer_in.city,
        state=customer_in.state,
        pincode=customer_in.pincode,
        gstin=customer_in.gstin,
        customer_type=customer_in.customer_type,
        status=customer_in.status,
        notes=customer_in.notes
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: int,
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id,
        Customer.business_id == ctx.business.id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found in this business.")

    return customer


@router.get("/{customer_id}/360")
def get_customer_360(
    customer_id: int,
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id,
        Customer.business_id == ctx.business.id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    projects = db.query(Project).filter(
        Project.customer_id == customer.id,
        Project.business_id == ctx.business.id
    ).all()

    invoices = db.query(Invoice).filter(
        Invoice.customer_id == customer.id,
        Invoice.business_id == ctx.business.id
    ).all()

    quotations = db.query(Quotation).filter(
        Quotation.customer_id == customer.id,
        Quotation.business_id == ctx.business.id
    ).all()

    total_billed = sum(inv.grand_total for inv in invoices)
    total_paid = sum(inv.amount_paid for inv in invoices)
    outstanding = total_billed - total_paid

    return {
        "customer": customer,
        "metrics": {
            "total_projects": len(projects),
            "total_invoices": len(invoices),
            "total_quotations": len(quotations),
            "total_billed": total_billed,
            "total_paid": total_paid,
            "outstanding_balance": outstanding,
        },
        "projects": [{"id": p.id, "title": p.title, "status": p.status, "budget": p.budget} for p in projects],
        "invoices": [{"id": inv.id, "invoice_number": inv.invoice_number, "date": inv.date, "grand_total": inv.grand_total, "payment_status": inv.payment_status} for inv in invoices],
        "quotations": [{"id": q.id, "quotation_number": q.quotation_number, "date": q.date, "grand_total": q.grand_total, "status": q.status} for q in quotations],
    }


@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: int,
    customer_in: CustomerUpdate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id,
        Customer.business_id == ctx.business.id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    update_dict = customer_in.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(customer, key, value)

    db.commit()
    db.refresh(customer)
    return customer


@router.delete("/{customer_id}")
def delete_customer(
    customer_id: int,
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id,
        Customer.business_id == ctx.business.id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    db.delete(customer)
    db.commit()
    return {"message": "Customer deleted safely."}
