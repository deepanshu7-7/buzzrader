import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Invoice, InvoiceItem, Payment, Customer, Project, Notification
from app.schemas.domain import InvoiceCreate, InvoiceResponse, PaymentCreate, PaymentResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[InvoiceResponse])
def list_invoices(
    status: Optional[str] = Query(None),
    customer_id: Optional[int] = Query(None),
    project_id: Optional[int] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Invoice).filter(Invoice.business_id == ctx.business.id)
    if isinstance(status, str) and status.strip():
        query = query.filter(Invoice.payment_status == status.strip())
    if isinstance(customer_id, int):
        query = query.filter(Invoice.customer_id == customer_id)
    if isinstance(project_id, int):
        query = query.filter(Invoice.project_id == project_id)

    invoices = query.order_by(Invoice.created_at.desc()).all()

    result = []
    today = datetime.date.today()
    for inv in invoices:
        # Compute effective payment status for display (without mutating DB)
        # Only mark as overdue if no payment has been made and due date has passed
        effective_status = inv.payment_status
        if inv.amount_paid == 0 and effective_status != "paid" and inv.due_date < today:
            effective_status = "overdue"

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
            } for it in inv.items
        ]
        payments = [
            PaymentResponse(
                id=p.id,
                invoice_id=p.invoice_id,
                amount=p.amount,
                payment_date=p.payment_date,
                payment_mode=p.payment_mode,
                reference_number=p.reference_number,
                notes=p.notes,
                created_at=p.created_at,
            ) for p in inv.payments
        ]
        result.append(
            InvoiceResponse(
                id=inv.id,
                business_id=inv.business_id,
                customer_id=inv.customer_id,
                customer_name=inv.customer.name if inv.customer else None,
                project_id=inv.project_id,
                project_title=inv.project.title if inv.project else None,
                invoice_number=inv.invoice_number,
                date=inv.date,
                due_date=inv.due_date,
                subtotal=inv.subtotal,
                tax_total=inv.tax_total,
                discount=inv.discount,
                grand_total=inv.grand_total,
                amount_paid=inv.amount_paid,
                payment_status=effective_status,
                notes=inv.notes,
                created_at=inv.created_at,
                items=items,
                payments=payments
            )
        )
    return result


@router.post("/", response_model=InvoiceResponse)
def create_invoice(
    payload: InvoiceCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.id == payload.customer_id,
        Customer.business_id == ctx.business.id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    count = db.query(Invoice).filter(Invoice.business_id == ctx.business.id).count()
    invoice_number = f"INV-{datetime.date.today().year}-{count + 1:04d}"

    subtotal = 0.0
    tax_total = 0.0
    invoice_items = []

    for item in payload.items:
        line_sub = item.quantity * item.unit_price
        line_tax = line_sub * (item.tax_rate / 100.0)
        line_total = line_sub + line_tax
        subtotal += line_sub
        tax_total += line_tax

        inv_item = InvoiceItem(
            product_id=item.product_id,
            description=item.description,
            quantity=item.quantity,
            unit=item.unit,
            unit_price=item.unit_price,
            tax_rate=item.tax_rate,
            tax_amount=line_tax,
            total_amount=line_total,
        )
        invoice_items.append(inv_item)

    grand_total = max(0.0, (subtotal + tax_total) - payload.discount)

    invoice = Invoice(
        business_id=ctx.business.id,
        customer_id=payload.customer_id,
        project_id=payload.project_id,
        invoice_number=invoice_number,
        date=payload.date,
        due_date=payload.due_date,
        subtotal=subtotal,
        tax_total=tax_total,
        discount=payload.discount,
        grand_total=grand_total,
        amount_paid=0.0,
        payment_status="unpaid",
        notes=payload.notes,
        items=invoice_items
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)

    return InvoiceResponse(
        id=invoice.id,
        business_id=invoice.business_id,
        customer_id=invoice.customer_id,
        customer_name=customer.name,
        project_id=invoice.project_id,
        project_title=invoice.project.title if invoice.project else None,
        invoice_number=invoice.invoice_number,
        date=invoice.date,
        due_date=invoice.due_date,
        subtotal=invoice.subtotal,
        tax_total=invoice.tax_total,
        discount=invoice.discount,
        grand_total=invoice.grand_total,
        amount_paid=invoice.amount_paid,
        payment_status=invoice.payment_status,
        notes=invoice.notes,
        created_at=invoice.created_at,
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
            } for it in invoice.items
        ],
        payments=[]
    )


@router.post("/{invoice_id}/payments", response_model=PaymentResponse)
def record_payment(
    invoice_id: int,
    payload: PaymentCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.business_id == ctx.business.id
    ).first()

    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")

    payment = Payment(
        business_id=ctx.business.id,
        invoice_id=invoice.id,
        amount=payload.amount,
        payment_date=payload.payment_date,
        payment_mode=payload.payment_mode,
        reference_number=payload.reference_number,
        notes=payload.notes
    )
    db.add(payment)

    # Update invoice paid balance
    invoice.amount_paid += payload.amount
    if invoice.amount_paid >= invoice.grand_total:
        invoice.payment_status = "paid"
    elif invoice.amount_paid > 0:
        invoice.payment_status = "partially_paid"

    notif = Notification(
        business_id=ctx.business.id,
        title="Payment Received",
        message=f"Received ₹{payload.amount:,.2f} for Invoice {invoice.invoice_number} via {payload.payment_mode.upper()}.",
        type="info",
        link="/invoices"
    )
    db.add(notif)

    db.commit()
    db.refresh(payment)

    return PaymentResponse(
        id=payment.id,
        invoice_id=payment.invoice_id,
        amount=payment.amount,
        payment_date=payment.payment_date,
        payment_mode=payment.payment_mode,
        reference_number=payment.reference_number,
        notes=payment.notes,
        created_at=payment.created_at
    )
