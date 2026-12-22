import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Quotation, QuotationItem, Invoice, InvoiceItem, Customer
from app.schemas.domain import QuotationCreate, QuotationResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[QuotationResponse])
def list_quotations(
    status: Optional[str] = Query(None),
    customer_id: Optional[int] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Quotation).filter(Quotation.business_id == ctx.business.id)
    if isinstance(status, str) and status.strip():
        query = query.filter(Quotation.status == status.strip())
    if isinstance(customer_id, int):
        query = query.filter(Quotation.customer_id == customer_id)

    quotations = query.order_by(Quotation.created_at.desc()).all()

    result = []
    for q in quotations:
        items = [
            {
                "id": it.id,
                "description": it.description,
                "quantity": it.quantity,
                "unit": it.unit,
                "unit_price": it.unit_price,
                "tax_rate": it.tax_rate,
                "tax_amount": it.tax_amount,
                "total_amount": it.total_amount,
            } for it in q.items
        ]
        result.append(
            QuotationResponse(
                id=q.id,
                business_id=q.business_id,
                customer_id=q.customer_id,
                customer_name=q.customer.name if q.customer else None,
                quotation_number=q.quotation_number,
                date=q.date,
                expiry_date=q.expiry_date,
                subtotal=q.subtotal,
                tax_total=q.tax_total,
                discount=q.discount,
                grand_total=q.grand_total,
                status=q.status,
                terms=q.terms,
                notes=q.notes,
                created_at=q.created_at,
                items=items
            )
        )
    return result


@router.post("/", response_model=QuotationResponse)
def create_quotation(
    payload: QuotationCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == payload.customer_id,
        Customer.business_id == ctx.business.id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    # Generate sequential quotation number
    count = db.query(Quotation).filter(Quotation.business_id == ctx.business.id).count()
    quotation_number = f"QT-{datetime.date.today().year}-{count + 1:04d}"

    # Calculate item totals
    subtotal = 0.0
    tax_total = 0.0
    quotation_items = []

    for item in payload.items:
        line_sub = item.quantity * item.unit_price
        line_tax = line_sub * (item.tax_rate / 100.0)
        line_total = line_sub + line_tax
        subtotal += line_sub
        tax_total += line_tax

        q_item = QuotationItem(
            product_id=item.product_id,
            description=item.description,
            quantity=item.quantity,
            unit=item.unit,
            unit_price=item.unit_price,
            tax_rate=item.tax_rate,
            tax_amount=line_tax,
            total_amount=line_total,
        )
        quotation_items.append(q_item)

    grand_total = max(0.0, (subtotal + tax_total) - payload.discount)

    quotation = Quotation(
        business_id=ctx.business.id,
        customer_id=payload.customer_id,
        quotation_number=quotation_number,
        date=payload.date,
        expiry_date=payload.expiry_date or (payload.date + datetime.timedelta(days=30)),
        subtotal=subtotal,
        tax_total=tax_total,
        discount=payload.discount,
        grand_total=grand_total,
        status="sent",
        terms=payload.terms or "Standard payment terms: 50% advance, balance on delivery.",
        notes=payload.notes,
        items=quotation_items
    )
    db.add(quotation)
    db.commit()
    db.refresh(quotation)

    return QuotationResponse(
        id=quotation.id,
        business_id=quotation.business_id,
        customer_id=quotation.customer_id,
        customer_name=customer.name,
        quotation_number=quotation.quotation_number,
        date=quotation.date,
        expiry_date=quotation.expiry_date,
        subtotal=quotation.subtotal,
        tax_total=quotation.tax_total,
        discount=quotation.discount,
        grand_total=quotation.grand_total,
        status=quotation.status,
        terms=quotation.terms,
        notes=quotation.notes,
        created_at=quotation.created_at,
        items=[
            {
                "id": it.id,
                "description": it.description,
                "quantity": it.quantity,
                "unit": it.unit,
                "unit_price": it.unit_price,
                "tax_rate": it.tax_rate,
                "tax_amount": it.tax_amount,
                "total_amount": it.total_amount,
            } for it in quotation.items
        ]
    )


@router.post("/{quotation_id}/convert-to-invoice")
def convert_quotation_to_invoice(
    quotation_id: int,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    quotation = db.query(Quotation).filter(
        Quotation.id == quotation_id,
        Quotation.business_id == ctx.business.id
    ).first()

    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found.")

    # Generate sequential invoice number
    count = db.query(Invoice).filter(Invoice.business_id == ctx.business.id).count()
    invoice_number = f"INV-{datetime.date.today().year}-{count + 1:04d}"

    invoice_items = []
    for it in quotation.items:
        inv_item = InvoiceItem(
            product_id=it.product_id,
            description=it.description,
            quantity=it.quantity,
            unit=it.unit,
            unit_price=it.unit_price,
            tax_rate=it.tax_rate,
            tax_amount=it.tax_amount,
            total_amount=it.total_amount
        )
        invoice_items.append(inv_item)

    invoice = Invoice(
        business_id=ctx.business.id,
        customer_id=quotation.customer_id,
        invoice_number=invoice_number,
        date=datetime.date.today(),
        due_date=datetime.date.today() + datetime.timedelta(days=15),
        subtotal=quotation.subtotal,
        tax_total=quotation.tax_total,
        discount=quotation.discount,
        grand_total=quotation.grand_total,
        amount_paid=0.0,
        payment_status="unpaid",
        notes=f"Generated from Quotation {quotation.quotation_number}",
        items=invoice_items
    )
    db.add(invoice)

    quotation.status = "converted"
    db.commit()
    db.refresh(invoice)

    return {
        "message": f"Quotation successfully converted to Invoice {invoice.invoice_number}",
        "invoice_id": invoice.id,
        "invoice_number": invoice.invoice_number
    }
