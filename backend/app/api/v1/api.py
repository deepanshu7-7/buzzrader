from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth, onboarding, businesses, customers, products, projects,
    quotations, invoices, expenses, suppliers, market_intel,
    opportunities, analytics, notifications
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(onboarding.router, prefix="/onboarding", tags=["Business Onboarding"])
api_router.include_router(businesses.router, prefix="/businesses", tags=["Multi-Tenant Businesses"])
api_router.include_router(customers.router, prefix="/customers", tags=["Customers (CRM)"])
api_router.include_router(products.router, prefix="/products", tags=["Products & Inventory"])
api_router.include_router(projects.router, prefix="/projects", tags=["Projects & Tasks"])
api_router.include_router(quotations.router, prefix="/quotations", tags=["Quotations"])
api_router.include_router(invoices.router, prefix="/invoices", tags=["Invoices & GST"])
api_router.include_router(expenses.router, prefix="/expenses", tags=["Expenses"])
api_router.include_router(suppliers.router, prefix="/suppliers", tags=["Suppliers & Procurement"])
api_router.include_router(market_intel.router, prefix="/market-intel", tags=["Market Intelligence"])
api_router.include_router(opportunities.router, prefix="/opportunities", tags=["Opportunity Intelligence & Tenders"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Business Intelligence"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
