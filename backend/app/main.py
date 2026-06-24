import os
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers.auth_router import router as auth_router
from app.routers.admin_router import router as admin_router
from app.routers.donor_router import router as donor_router
from app.routers.receiver_router import router as receiver_router
from app.routers.volunteer_router import router as volunteer_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# SEED FUNCTIONS
# ─────────────────────────────────────────────────────────────────────────────

ROLE_NAMES = ["ADMIN", "DONOR", "RECEIVER", "VOLUNTEER"]


def seed_roles(db: Session) -> dict:
    """Seed roles table with 4 system roles. Idempotent."""
    from app.models.role import Role

    role_map = {}
    for name in ROLE_NAMES:
        role = db.query(Role).filter(Role.name == name).first()
        if not role:
            role = Role(name=name)
            db.add(role)
            db.flush()
            logger.info(f"✅ Role seeded: {name}")
        role_map[name] = role
    db.commit()
    return role_map


def seed_admin(db: Session, role_map: dict) -> None:
    """
    Create the default admin account if it doesn't already exist.
    Idempotent – will not create duplicate if already present.
    """
    from app.models.user import User, UserStatus
    from app.utils.password import hash_password

    existing = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
    if existing:
        logger.info("ℹ️  Admin account already exists. Skipping seed.")
        return

    admin_role = role_map.get("ADMIN")
    if not admin_role:
        logger.error("❌ ADMIN role not found in role_map. Cannot seed admin.")
        return

    admin_user = User(
        full_name="FoodShare Admin",
        email=settings.ADMIN_EMAIL,
        phone_number="0000000000",
        password_hash=hash_password(settings.ADMIN_PASSWORD),
        role_id=admin_role.id,
        status=UserStatus.ACTIVE,
        is_email_verified=True,
    )
    db.add(admin_user)
    db.commit()
    logger.info(f"✅ Admin account created: {settings.ADMIN_EMAIL}")


# ─────────────────────────────────────────────────────────────────────────────
# LIFESPAN
# ─────────────────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Run startup tasks before the app starts serving requests."""
    logger.info("🚀 FoodShare API starting up...")

    # 1. Create all tables (safe – no data loss)
    Base.metadata.create_all(bind=engine)
    logger.info("✅ Database tables created/verified.")

    # 2. Ensure uploads directories exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "food"), exist_ok=True)
    logger.info(f"✅ Upload directories ready: {settings.UPLOAD_DIR}")

    # 3. Seed roles + admin
    db: Session = SessionLocal()
    try:
        role_map = seed_roles(db)
        seed_admin(db, role_map)
    finally:
        db.close()

    # 4. Background scheduler — auto-expire overdue listings every 5 min
    from apscheduler.schedulers.asyncio import AsyncIOScheduler
    from app.services.donor_service import expire_overdue_listings

    scheduler = AsyncIOScheduler()

    def _expire_job():
        _db = SessionLocal()
        try:
            count = expire_overdue_listings(_db)
            if count:
                logger.info(f"⏰ Auto-expired {count} overdue listing(s).")
        finally:
            _db.close()

    scheduler.add_job(_expire_job, "interval", minutes=5, id="expire_listings")
    scheduler.start()
    logger.info("✅ FoodShare API is ready! Docs: http://localhost:8000/docs")

    yield

    scheduler.shutdown(wait=False)
    logger.info("🛑 FoodShare API shutting down.")



# ─────────────────────────────────────────────────────────────────────────────
# APP INSTANCE
# ─────────────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="FoodShare API",
    description="Smart Food Donation & Distribution Platform – Authentication System",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─────────────────────────────────────────────────────────────────────────────
# CORS MIDDLEWARE  ← MUST be first middleware, before everything else
# ─────────────────────────────────────────────────────────────────────────────

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5174",   # vite sometimes uses this port
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

# ─────────────────────────────────────────────────────────────────────────────
# GLOBAL OPTIONS HANDLER  ← catches any preflight the middleware misses
# ─────────────────────────────────────────────────────────────────────────────

@app.options("/{full_path:path}")
async def preflight_handler(request: Request, full_path: str):
    """Explicitly handle CORS preflight OPTIONS for all routes."""
    origin = request.headers.get("origin", "")
    return JSONResponse(
        content={"message": "OK"},
        headers={
            "Access-Control-Allow-Origin": origin if origin in ALLOWED_ORIGINS else "",
            "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Max-Age": "3600",
        },
        status_code=200,
    )

# ─────────────────────────────────────────────────────────────────────────────
# ROUTERS
# ─────────────────────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(donor_router)
app.include_router(receiver_router)
app.include_router(volunteer_router)

# ─────────────────────────────────────────────────────────────────────────────
# STATIC FILES  ← mounted AFTER routers so it doesn't interfere with CORS
# ─────────────────────────────────────────────────────────────────────────────

_upload_dir = settings.UPLOAD_DIR
os.makedirs(_upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=_upload_dir), name="uploads")

# ─────────────────────────────────────────────────────────────────────────────
# HEALTH ENDPOINTS
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok"}
