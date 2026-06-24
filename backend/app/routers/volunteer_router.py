from typing import Optional, List
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_role
from app.models.user import User
from app.schemas.volunteer_food_schema import (
    VolunteerStats, VolunteerProfileOut, UpdateVolunteerProfileRequest,
    VolunteerTaskOut, VolunteerTasksResponse,
)
from app.services import volunteer_service

router = APIRouter(prefix="/volunteer", tags=["Volunteer"])
_vl = Depends(require_role("VOLUNTEER"))


# ─── Stats ────────────────────────────────────────────────────────────────────
@router.get("/stats", response_model=VolunteerStats)
def volunteer_stats(db: Session = Depends(get_db), volunteer: User = _vl):
    return volunteer_service.get_volunteer_stats(db, volunteer)


# ─── Available tasks (VOLUNTEER_REQUESTED listings) ──────────────────────────
@router.get("/tasks", response_model=VolunteerTasksResponse)
def available_tasks(
    city:   Optional[str]  = Query(None),
    search: Optional[str]  = Query(None),
    is_veg: Optional[bool] = Query(None),
    skip:   int            = Query(0, ge=0),
    limit:  int            = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    """Browse all listings waiting for a volunteer (VOLUNTEER_REQUESTED)."""
    return volunteer_service.get_available_tasks(db, city, search, is_veg, skip, limit)


# ─── Accept a task ────────────────────────────────────────────────────────────
@router.post("/tasks/{listing_id}/accept", response_model=VolunteerTaskOut)
def accept_task(
    listing_id: str,
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    """Accept a volunteer task — status changes to VOLUNTEER_ASSIGNED."""
    return volunteer_service.accept_task(db, volunteer, listing_id)


# ─── My deliveries ────────────────────────────────────────────────────────────
@router.get("/deliveries", response_model=VolunteerTasksResponse)
def my_deliveries(
    status: Optional[str] = Query(None),
    skip:   int           = Query(0, ge=0),
    limit:  int           = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    """Get all tasks assigned to this volunteer."""
    return volunteer_service.get_my_deliveries(db, volunteer, status, skip, limit)


# ─── Mark picked up ───────────────────────────────────────────────────────────
@router.post("/tasks/{listing_id}/pickup", response_model=VolunteerTaskOut)
def mark_pickup(
    listing_id: str,
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    """Mark food as picked up from donor — status → PICKUP_IN_PROGRESS."""
    return volunteer_service.mark_picked_up(db, volunteer, listing_id)


# ─── Mark delivered ───────────────────────────────────────────────────────────
@router.post("/tasks/{listing_id}/deliver", response_model=VolunteerTaskOut)
def mark_delivered(
    listing_id: str,
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    """Mark food as delivered to receiver — status → DELIVERED."""
    return volunteer_service.mark_delivered(db, volunteer, listing_id)


# ─── Profile ──────────────────────────────────────────────────────────────────
@router.get("/profile", response_model=VolunteerProfileOut)
def get_profile(db: Session = Depends(get_db), volunteer: User = _vl):
    return volunteer_service.get_volunteer_profile(db, volunteer)


@router.patch("/profile", response_model=VolunteerProfileOut)
async def update_profile(
    full_name: Optional[str] = Form(None),
    phone_number: Optional[str] = Form(None),
    gender: Optional[str] = Form(None),
    date_of_birth: Optional[str] = Form(None),
    blood_group: Optional[str] = Form(None),
    occupation: Optional[str] = Form(None),
    college_or_company: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    vehicle_type: Optional[str] = Form(None),
    vehicle_number: Optional[str] = Form(None),
    driving_license_number: Optional[str] = Form(None),
    emergency_contact_name: Optional[str] = Form(None),
    emergency_relationship: Optional[str] = Form(None),
    emergency_contact_number: Optional[str] = Form(None),
    availability: Optional[str] = Form(None),  # JSON string like '["MORNING","EVENING"]'
    about_yourself: Optional[str] = Form(None),
    profile_image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    volunteer: User = _vl,
):
    import json
    avail_list = None
    if availability:
        try:
            avail_list = json.loads(availability)
        except Exception:
            avail_list = [a.strip() for a in availability.split(",") if a.strip()]

    data = UpdateVolunteerProfileRequest(
        full_name=full_name, phone_number=phone_number, gender=gender,
        date_of_birth=date_of_birth, blood_group=blood_group, occupation=occupation,
        college_or_company=college_or_company, address=address, city=city,
        district=district, state=state, pincode=pincode, vehicle_type=vehicle_type,
        vehicle_number=vehicle_number, driving_license_number=driving_license_number,
        emergency_contact_name=emergency_contact_name,
        emergency_relationship=emergency_relationship,
        emergency_contact_number=emergency_contact_number,
        availability=avail_list, about_yourself=about_yourself,
    )
    return await volunteer_service.update_volunteer_profile(db, volunteer, data, profile_image)
