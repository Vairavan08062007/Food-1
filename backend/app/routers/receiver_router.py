from typing import Optional
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_role
from app.models.user import User
from app.schemas.receiver_schema_food import (
    ReceiverStats, ReceiverProfileOut, UpdateReceiverProfileRequest,
    ListingBrowseOut, ListingsBrowseResponse,
)
from app.services import receiver_service

router = APIRouter(prefix="/receiver", tags=["Receiver"])
_rx = Depends(require_role("RECEIVER"))


# ─── Dashboard stats ──────────────────────────────────────────────────────────
@router.get("/stats", response_model=ReceiverStats)
def receiver_stats(db: Session = Depends(get_db), receiver: User = _rx):
    return receiver_service.get_receiver_stats(db, receiver)


# ─── Browse available food ────────────────────────────────────────────────────
@router.get("/browse", response_model=ListingsBrowseResponse)
def browse_food(
    city:     Optional[str]  = Query(None),
    category: Optional[str]  = Query(None),
    is_veg:   Optional[bool] = Query(None),
    search:   Optional[str]  = Query(None),
    skip:     int            = Query(0, ge=0),
    limit:    int            = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    receiver: User = _rx,
):
    """Browse all available (POSTED) food listings."""
    return receiver_service.browse_available(db, city, category, is_veg, search, skip, limit)


# ─── Accept a listing ─────────────────────────────────────────────────────────
@router.post("/listings/{listing_id}/accept", response_model=ListingBrowseOut)
def accept_listing(
    listing_id: str,
    pickup_type: str = Form(..., description="SELF_PICKUP or VOLUNTEER_REQUESTED"),
    db: Session = Depends(get_db),
    receiver: User = _rx,
):
    """Accept a food listing and choose pickup type."""
    return receiver_service.accept_listing(db, receiver, listing_id, pickup_type)


# ─── My accepted requests ─────────────────────────────────────────────────────
@router.get("/requests", response_model=ListingsBrowseResponse)
def my_requests(
    status: Optional[str] = Query(None),
    skip:   int           = Query(0, ge=0),
    limit:  int           = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    receiver: User = _rx,
):
    """Get all listings accepted by this receiver."""
    return receiver_service.get_my_requests(db, receiver, status, skip, limit)


# ─── Mark as received (self-pickup) ──────────────────────────────────────────
@router.post("/listings/{listing_id}/mark-received", response_model=ListingBrowseOut)
def mark_received(
    listing_id: str,
    db: Session = Depends(get_db),
    receiver: User = _rx,
):
    """Mark a self-pickup listing as received/completed."""
    return receiver_service.mark_received(db, receiver, listing_id)


# ─── Profile ──────────────────────────────────────────────────────────────────
@router.get("/profile", response_model=ReceiverProfileOut)
def get_profile(db: Session = Depends(get_db), receiver: User = _rx):
    return receiver_service.get_receiver_profile(db, receiver)


@router.patch("/profile", response_model=ReceiverProfileOut)
async def update_profile(
    full_name: Optional[str] = Form(None),
    phone_number: Optional[str] = Form(None),
    organization_name: Optional[str] = Form(None),
    registration_number: Optional[str] = Form(None),
    contact_person_name: Optional[str] = Form(None),
    designation: Optional[str] = Form(None),
    alternate_phone: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    people_served_per_day: Optional[int] = Form(None),
    children_count: Optional[int] = Form(None),
    adult_count: Optional[int] = Form(None),
    description: Optional[str] = Form(None),
    profile_image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    receiver: User = _rx,
):
    data = UpdateReceiverProfileRequest(
        full_name=full_name, phone_number=phone_number,
        organization_name=organization_name, registration_number=registration_number,
        contact_person_name=contact_person_name, designation=designation,
        alternate_phone=alternate_phone, address=address, city=city,
        district=district, state=state, pincode=pincode,
        people_served_per_day=people_served_per_day,
        children_count=children_count, adult_count=adult_count,
        description=description,
    )
    return await receiver_service.update_receiver_profile(db, receiver, data, profile_image)
