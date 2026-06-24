from typing import Optional
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.role import Role
from app.models.user import User, UserStatus
from app.schemas.admin_schema import (
    AdminUserItem,
    AdminUsersResponse,
    ApproveUserResponse,
    DashboardStats,
    RejectUserRequest,
    RejectUserResponse,
    SuspendUserRequest,
    SuspendUserResponse,
)


# ─────────────────────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def _get_user_or_404(db: Session, user_id: str) -> User:
    try:
        uid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID format.")
    user = db.query(User).filter(User.id == uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return user


def _role_name(db: Session, role_id) -> str:
    role = db.query(Role).filter(Role.id == role_id).first()
    return role.name if role else "UNKNOWN"


def _to_item(user: User, db: Session) -> AdminUserItem:
    return AdminUserItem(
        id=str(user.id),
        full_name=user.full_name,
        email=user.email,
        phone_number=user.phone_number,
        role=_role_name(db, user.role_id),
        status=user.status.value,
        is_email_verified=user.is_email_verified,
        created_at=user.created_at,
    )


# ─────────────────────────────────────────────────────────────────────────────
# DASHBOARD STATS
# ─────────────────────────────────────────────────────────────────────────────

def get_dashboard_stats(db: Session) -> DashboardStats:
    def count_by_role(role_name: str) -> int:
        role = db.query(Role).filter(Role.name == role_name).first()
        if not role:
            return 0
        return db.query(User).filter(User.role_id == role.id).count()

    # Exclude ADMIN role from "users"
    admin_role = db.query(Role).filter(Role.name == "ADMIN").first()
    admin_role_id = admin_role.id if admin_role else None

    base_q = db.query(User)
    if admin_role_id:
        base_q = base_q.filter(User.role_id != admin_role_id)

    total_users = base_q.count()
    pending = base_q.filter(User.status == UserStatus.PENDING).count()
    active = base_q.filter(User.status == UserStatus.ACTIVE).count()
    rejected = base_q.filter(User.status == UserStatus.REJECTED).count()
    suspended = base_q.filter(User.status == UserStatus.SUSPENDED).count()

    return DashboardStats(
        total_users=total_users,
        total_donors=count_by_role("DONOR"),
        total_receivers=count_by_role("RECEIVER"),
        total_volunteers=count_by_role("VOLUNTEER"),
        pending_approvals=pending,
        active_users=active,
        rejected_users=rejected,
        suspended_users=suspended,
    )


# ─────────────────────────────────────────────────────────────────────────────
# LIST USERS
# ─────────────────────────────────────────────────────────────────────────────

def get_all_users(
    db: Session,
    role: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> AdminUsersResponse:
    # Exclude admin accounts from list
    admin_role = db.query(Role).filter(Role.name == "ADMIN").first()
    q = db.query(User)
    if admin_role:
        q = q.filter(User.role_id != admin_role.id)

    # Role filter
    if role:
        r = db.query(Role).filter(Role.name == role.upper()).first()
        if r:
            q = q.filter(User.role_id == r.id)

    # Status filter
    if status:
        try:
            q = q.filter(User.status == UserStatus(status.upper()))
        except ValueError:
            pass

    # Search
    if search:
        term = f"%{search}%"
        q = q.filter(
            User.full_name.ilike(term) | User.email.ilike(term)
        )

    total = q.count()
    users = q.order_by(User.created_at.desc()).offset(skip).limit(limit).all()

    return AdminUsersResponse(
        total=total,
        users=[_to_item(u, db) for u in users],
    )


# ─────────────────────────────────────────────────────────────────────────────
# PENDING APPROVALS
# ─────────────────────────────────────────────────────────────────────────────

def get_pending_approvals(db: Session) -> AdminUsersResponse:
    admin_role = db.query(Role).filter(Role.name == "ADMIN").first()
    q = db.query(User).filter(User.status == UserStatus.PENDING)
    if admin_role:
        q = q.filter(User.role_id != admin_role.id)

    users = q.order_by(User.created_at.asc()).all()
    return AdminUsersResponse(total=len(users), users=[_to_item(u, db) for u in users])


# ─────────────────────────────────────────────────────────────────────────────
# APPROVE USER
# ─────────────────────────────────────────────────────────────────────────────

def approve_user(db: Session, user_id: str) -> ApproveUserResponse:
    user = _get_user_or_404(db, user_id)

    if user.status == UserStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="User is already active.")

    user.status = UserStatus.ACTIVE
    db.commit()
    db.refresh(user)

    return ApproveUserResponse(
        message=f"{user.full_name} has been approved and is now active.",
        user_id=str(user.id),
        new_status="ACTIVE",
    )


# ─────────────────────────────────────────────────────────────────────────────
# REJECT USER
# ─────────────────────────────────────────────────────────────────────────────

def reject_user(db: Session, user_id: str, data: RejectUserRequest) -> RejectUserResponse:
    user = _get_user_or_404(db, user_id)

    if user.status == UserStatus.REJECTED:
        raise HTTPException(status_code=400, detail="User is already rejected.")

    user.status = UserStatus.REJECTED
    db.commit()
    db.refresh(user)

    return RejectUserResponse(
        message=f"{user.full_name} registration has been rejected.",
        user_id=str(user.id),
        new_status="REJECTED",
    )


# ─────────────────────────────────────────────────────────────────────────────
# SUSPEND USER
# ─────────────────────────────────────────────────────────────────────────────

def suspend_user(db: Session, user_id: str, data: SuspendUserRequest) -> SuspendUserResponse:
    user = _get_user_or_404(db, user_id)

    if user.status == UserStatus.SUSPENDED:
        raise HTTPException(status_code=400, detail="User is already suspended.")

    user.status = UserStatus.SUSPENDED
    db.commit()
    db.refresh(user)

    return SuspendUserResponse(
        message=f"{user.full_name} has been suspended.",
        user_id=str(user.id),
        new_status="SUSPENDED",
    )


# ─────────────────────────────────────────────────────────────────────────────
# REACTIVATE USER
# ─────────────────────────────────────────────────────────────────────────────

def reactivate_user(db: Session, user_id: str) -> ApproveUserResponse:
    user = _get_user_or_404(db, user_id)
    user.status = UserStatus.ACTIVE
    db.commit()
    db.refresh(user)

    return ApproveUserResponse(
        message=f"{user.full_name} has been reactivated.",
        user_id=str(user.id),
        new_status="ACTIVE",
    )


# ─────────────────────────────────────────────────────────────────────────────
# GET SINGLE USER
# ─────────────────────────────────────────────────────────────────────────────

def get_user_detail(db: Session, user_id: str) -> AdminUserItem:
    user = _get_user_or_404(db, user_id)
    return _to_item(user, db)
