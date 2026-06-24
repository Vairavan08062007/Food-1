from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models.user import User
from app.schemas.admin_schema import (
    AdminUsersResponse,
    ApproveUserResponse,
    DashboardStats,
    RejectUserRequest,
    RejectUserResponse,
    SuspendUserRequest,
    SuspendUserResponse,
    AdminUserItem,
)
from app.services import admin_service

router = APIRouter(prefix="/admin", tags=["Admin"])


# ─────────────────────────────────────────────────────────────────────────────
# DASHBOARD
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get admin dashboard statistics."""
    return admin_service.get_dashboard_stats(db)


# ─────────────────────────────────────────────────────────────────────────────
# PENDING APPROVALS
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/approvals", response_model=AdminUsersResponse)
def pending_approvals(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get all users with PENDING status."""
    return admin_service.get_pending_approvals(db)


# ─────────────────────────────────────────────────────────────────────────────
# ALL USERS
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/users", response_model=AdminUsersResponse)
def list_users(
    role: Optional[str] = Query(None, description="Filter: DONOR|RECEIVER|VOLUNTEER"),
    status: Optional[str] = Query(None, description="Filter: PENDING|ACTIVE|REJECTED|SUSPENDED"),
    search: Optional[str] = Query(None, description="Search by name or email"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all users with optional filtering and search."""
    return admin_service.get_all_users(db, role, status, search, skip, limit)


@router.get("/users/{user_id}", response_model=AdminUserItem)
def get_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get a single user's details."""
    return admin_service.get_user_detail(db, user_id)


# ─────────────────────────────────────────────────────────────────────────────
# APPROVE
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/users/{user_id}/approve", response_model=ApproveUserResponse)
def approve_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Approve a pending user registration."""
    return admin_service.approve_user(db, user_id)


# ─────────────────────────────────────────────────────────────────────────────
# REJECT
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/users/{user_id}/reject", response_model=RejectUserResponse)
def reject_user(
    user_id: str,
    data: RejectUserRequest = RejectUserRequest(),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Reject a pending user registration."""
    return admin_service.reject_user(db, user_id, data)


# ─────────────────────────────────────────────────────────────────────────────
# SUSPEND / REACTIVATE
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/users/{user_id}/suspend", response_model=SuspendUserResponse)
def suspend_user(
    user_id: str,
    data: SuspendUserRequest = SuspendUserRequest(),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Suspend an active user."""
    return admin_service.suspend_user(db, user_id, data)


@router.post("/users/{user_id}/reactivate", response_model=ApproveUserResponse)
def reactivate_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Reactivate a suspended or rejected user."""
    return admin_service.reactivate_user(db, user_id)
