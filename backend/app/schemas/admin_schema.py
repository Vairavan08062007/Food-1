from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime


# ─── Stats ────────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_users: int
    total_donors: int
    total_receivers: int
    total_volunteers: int
    pending_approvals: int
    active_users: int
    rejected_users: int
    suspended_users: int


# ─── User list item ───────────────────────────────────────────────────────────

class AdminUserItem(BaseModel):
    id: str
    full_name: str
    email: str
    phone_number: str
    role: str
    status: str
    is_email_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminUsersResponse(BaseModel):
    total: int
    users: List[AdminUserItem]


# ─── Approve / Reject ─────────────────────────────────────────────────────────

class ApproveUserResponse(BaseModel):
    message: str
    user_id: str
    new_status: str


class RejectUserRequest(BaseModel):
    reason: Optional[str] = "Does not meet platform requirements."


class RejectUserResponse(BaseModel):
    message: str
    user_id: str
    new_status: str


# ─── Suspend / Reactivate ─────────────────────────────────────────────────────

class SuspendUserRequest(BaseModel):
    reason: Optional[str] = "Suspended by admin."


class SuspendUserResponse(BaseModel):
    message: str
    user_id: str
    new_status: str
