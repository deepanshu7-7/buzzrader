from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Expense, Supplier, Project
from app.schemas.domain import ExpenseCreate, ExpenseResponse
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[ExpenseResponse])
def list_expenses(
    category: Optional[str] = Query(None),
    project_id: Optional[int] = Query(None),
    supplier_id: Optional[int] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Expense).filter(Expense.business_id == ctx.business.id)
    if isinstance(category, str) and category.strip():
        query = query.filter(Expense.category == category.strip())
    if isinstance(project_id, int):
        query = query.filter(Expense.project_id == project_id)
    if isinstance(supplier_id, int):
        query = query.filter(Expense.supplier_id == supplier_id)

    expenses = query.order_by(Expense.date.desc()).all()

    result = []
    for exp in expenses:
        result.append(
            ExpenseResponse(
                id=exp.id,
                business_id=exp.business_id,
                title=exp.title,
                category=exp.category,
                amount=exp.amount,
                date=exp.date,
                payment_mode=exp.payment_mode,
                reference_number=exp.reference_number,
                supplier_id=exp.supplier_id,
                supplier_name=exp.supplier.name if exp.supplier else None,
                project_id=exp.project_id,
                project_title=exp.project.title if exp.project else None,
                tax_deductible=exp.tax_deductible,
                notes=exp.notes,
                created_at=exp.created_at,
            )
        )
    return result


@router.post("/", response_model=ExpenseResponse)
def create_expense(
    payload: ExpenseCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    expense = Expense(
        business_id=ctx.business.id,
        title=payload.title,
        category=payload.category,
        amount=payload.amount,
        date=payload.date,
        payment_mode=payload.payment_mode,
        reference_number=payload.reference_number,
        supplier_id=payload.supplier_id,
        project_id=payload.project_id,
        tax_deductible=payload.tax_deductible,
        notes=payload.notes,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)

    return ExpenseResponse(
        id=expense.id,
        business_id=expense.business_id,
        title=expense.title,
        category=expense.category,
        amount=expense.amount,
        date=expense.date,
        payment_mode=expense.payment_mode,
        reference_number=expense.reference_number,
        supplier_id=expense.supplier_id,
        supplier_name=expense.supplier.name if expense.supplier else None,
        project_id=expense.project_id,
        project_title=expense.project.title if expense.project else None,
        tax_deductible=expense.tax_deductible,
        notes=expense.notes,
        created_at=expense.created_at,
    )


@router.delete("/{expense_id}")
def delete_expense(
    expense_id: int,
    ctx: TenantContext = Depends(require_role(["owner", "admin"])),
    db: Session = Depends(get_db)
):
    expense = db.query(Expense).filter(
        Expense.id == expense_id,
        Expense.business_id == ctx.business.id
    ).first()

    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found.")

    db.delete(expense)
    db.commit()
    return {"message": "Expense record deleted successfully."}
