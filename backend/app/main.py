from contextlib import asynccontextmanager
import threading
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError
from app.core.config import settings
from app.api.v1.api import api_router
from app.db.session import SessionLocal
from app.db.init_db import init_db

_db_init_lock = threading.Lock()
_db_initialized = False
_db_init_error = None


def ensure_db_initialized() -> None:
    global _db_initialized, _db_init_error
    if _db_initialized:
        return
    with _db_init_lock:
        if _db_initialized:
            return
        db = SessionLocal()
        try:
            init_db(db)
            _db_initialized = True
            _db_init_error = None
        except IntegrityError:
            # Safe fallback if another serverless worker seeded simultaneously
            db.rollback()
            _db_initialized = True
            _db_init_error = None
        except Exception as exc:
            db.rollback()
            _db_init_error = str(exc)
        finally:
            db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_db_initialized()
    yield

app = FastAPI(
    title="BizRadar API - Multi-Tenant Business & Market Intelligence Platform",
    description="Backend API powering Business Management (CRM, Projects, Invoicing, Inventory), Business Intelligence, Market Intelligence, and Government Opportunity Radar for Indian enterprises.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS
cors_origins = [o for o in settings.BACKEND_CORS_ORIGINS if o != "*"]
allow_all_origins = "*" in settings.BACKEND_CORS_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"https?://.*" if allow_all_origins else r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def _cold_start_db_guard(request: Request, call_next):
    ensure_db_initialized()
    return await call_next(request)

# Include API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "tagline": "Manage your business. Monitor your market. Find your next opportunity.",
        "status": "online",
        "docs": "/docs"
    }

@app.get("/health")
@app.get("/api/health")
@app.get("/api/v1/health")
def health_check():
    if _db_init_error:
        return {"status": "degraded", "database": "error", "detail": _db_init_error}
    return {"status": "healthy", "database": "connected"}


@app.get("/api")
def api_root():
    return root()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
