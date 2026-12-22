from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Project, ProjectTask, Customer, Expense, Invoice
from app.schemas.domain import (
    ProjectCreate, ProjectUpdate, ProjectResponse, ProjectTaskCreate, ProjectTaskResponse
)
from app.core.deps import get_tenant_context, TenantContext, require_role

router = APIRouter()

@router.get("/", response_model=List[ProjectResponse])
def list_projects(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    customer_id: Optional[int] = Query(None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    query = db.query(Project).filter(Project.business_id == ctx.business.id)

    if isinstance(search, str) and search.strip():
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Project.title.ilike(search_filter)) |
            (Project.location.ilike(search_filter))
        )
    if isinstance(status, str) and status.strip():
        query = query.filter(Project.status == status.strip())
    if isinstance(customer_id, int):
        query = query.filter(Project.customer_id == customer_id)

    projects = query.order_by(Project.created_at.desc()).all()
    
    result = []
    for p in projects:
        cust_name = p.customer.name if p.customer else None
        tasks = [
            ProjectTaskResponse(
                id=t.id,
                project_id=t.project_id,
                title=t.title,
                description=t.description,
                assigned_to=t.assigned_to,
                due_date=t.due_date,
                status=t.status,
                priority=t.priority,
                created_at=t.created_at,
            ) for t in p.tasks
        ]
        result.append(
            ProjectResponse(
                id=p.id,
                business_id=p.business_id,
                customer_id=p.customer_id,
                customer_name=cust_name,
                title=p.title,
                description=p.description,
                location=p.location,
                budget=p.budget,
                start_date=p.start_date,
                expected_completion_date=p.expected_completion_date,
                actual_completion_date=p.actual_completion_date,
                status=p.status,
                progress_percent=p.progress_percent,
                created_at=p.created_at,
                tasks=tasks
            )
        )
    return result


@router.post("/", response_model=ProjectResponse)
def create_project(
    project_in: ProjectCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    project = Project(
        business_id=ctx.business.id,
        customer_id=project_in.customer_id,
        title=project_in.title,
        description=project_in.description,
        location=project_in.location,
        budget=project_in.budget,
        start_date=project_in.start_date,
        expected_completion_date=project_in.expected_completion_date,
        status=project_in.status,
        progress_percent=project_in.progress_percent,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    if project_in.tasks:
        for t in project_in.tasks:
            task = ProjectTask(
                project_id=project.id,
                title=t.title,
                description=t.description,
                assigned_to=t.assigned_to,
                due_date=t.due_date,
                status=t.status,
                priority=t.priority,
            )
            db.add(task)
        db.commit()
        db.refresh(project)

    cust_name = project.customer.name if project.customer else None
    tasks = [
        ProjectTaskResponse(
            id=t.id,
            project_id=t.project_id,
            title=t.title,
            description=t.description,
            assigned_to=t.assigned_to,
            due_date=t.due_date,
            status=t.status,
            priority=t.priority,
            created_at=t.created_at,
        ) for t in project.tasks
    ]

    return ProjectResponse(
        id=project.id,
        business_id=project.business_id,
        customer_id=project.customer_id,
        customer_name=cust_name,
        title=project.title,
        description=project.description,
        location=project.location,
        budget=project.budget,
        start_date=project.start_date,
        expected_completion_date=project.expected_completion_date,
        actual_completion_date=project.actual_completion_date,
        status=project.status,
        progress_percent=project.progress_percent,
        created_at=project.created_at,
        tasks=tasks
    )


@router.get("/{project_id}")
def get_project_details(
    project_id: int,
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.business_id == ctx.business.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    expenses = db.query(Expense).filter(
        Expense.project_id == project.id,
        Expense.business_id == ctx.business.id
    ).all()

    invoices = db.query(Invoice).filter(
        Invoice.project_id == project.id,
        Invoice.business_id == ctx.business.id
    ).all()

    total_expense = sum(e.amount for e in expenses)
    total_invoiced = sum(i.grand_total for i in invoices)
    total_received = sum(i.amount_paid for i in invoices)
    net_margin = total_invoiced - total_expense

    return {
        "project": {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "location": project.location,
            "budget": project.budget,
            "start_date": project.start_date,
            "expected_completion_date": project.expected_completion_date,
            "status": project.status,
            "progress_percent": project.progress_percent,
            "customer": {"id": project.customer.id, "name": project.customer.name} if project.customer else None,
            "tasks": [
                {"id": t.id, "title": t.title, "status": t.status, "priority": t.priority, "assigned_to": t.assigned_to, "due_date": t.due_date}
                for t in project.tasks
            ]
        },
        "financials": {
            "budget": project.budget,
            "total_expenses": total_expense,
            "total_invoiced": total_invoiced,
            "total_received": total_received,
            "net_margin": net_margin,
            "budget_utilized_percent": round((total_expense / project.budget * 100), 1) if project.budget > 0 else 0,
        },
        "expenses": [{"id": e.id, "title": e.title, "amount": e.amount, "category": e.category, "date": e.date} for e in expenses],
        "invoices": [{"id": i.id, "invoice_number": i.invoice_number, "grand_total": i.grand_total, "payment_status": i.payment_status} for i in invoices]
    }


@router.post("/{project_id}/tasks", response_model=ProjectTaskResponse)
def add_project_task(
    project_id: int,
    task_in: ProjectTaskCreate,
    ctx: TenantContext = Depends(require_role(["owner", "admin", "manager"])),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.business_id == ctx.business.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    task = ProjectTask(
        project_id=project.id,
        title=task_in.title,
        description=task_in.description,
        assigned_to=task_in.assigned_to,
        due_date=task_in.due_date,
        status=task_in.status,
        priority=task_in.priority
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    # Recalculate progress percent if multiple tasks exist
    all_tasks = project.tasks
    if all_tasks:
        completed = sum(1 for t in all_tasks if t.status == "completed")
        project.progress_percent = int((completed / len(all_tasks)) * 100)
        db.commit()

    return task


@router.put("/{project_id}/tasks/{task_id}")
def update_task_status(
    project_id: int,
    task_id: int,
    status: str = Body(..., embed=True),
    ctx: TenantContext = Depends(get_tenant_context),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.business_id == ctx.business.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    task = db.query(ProjectTask).filter(
        ProjectTask.id == task_id,
        ProjectTask.project_id == project.id
    ).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")

    task.status = status
    db.commit()

    # Recalculate project progress percent
    all_tasks = project.tasks
    if all_tasks:
        completed = sum(1 for t in all_tasks if t.status == "completed")
        project.progress_percent = int((completed / len(all_tasks)) * 100)
        db.commit()

    return {"message": "Task updated", "status": task.status, "project_progress": project.progress_percent}
