import json
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_active_user, require_role
from app.models.user import User
from app.schemas.food_schema import (
    DonorStats,
    FoodListingOut,
    FoodListingsResponse,
    PostFoodRequest,
    DonorProfileOut,
    UpdateDonorProfileRequest,
    DonorImpactOut,
)
from app.services import donor_service

router = APIRouter(prefix="/donor", tags=["Donor"])

# Shortcut: only ACTIVE DONOR accounts
_donor = Depends(require_role("DONOR"))


# ─── Dashboard stats ──────────────────────────────────────────────────────────

@router.get("/stats", response_model=DonorStats)
def donor_stats(
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Donor dashboard statistics."""
    return donor_service.get_donor_stats(db, donor)


# ─── Post food donation ───────────────────────────────────────────────────────

@router.post("/listings", response_model=FoodListingOut, status_code=201)
async def post_food(
    data: str = Form(..., description="JSON string of PostFoodRequest"),
    photos: List[UploadFile] = File(default=[]),
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Post a new food donation (multipart/form-data)."""
    parsed = PostFoodRequest.model_validate(json.loads(data))
    return await donor_service.post_food(db, donor, parsed, photos)


# ─── My donations ─────────────────────────────────────────────────────────────

@router.get("/listings", response_model=FoodListingsResponse)
def my_listings(
    status: Optional[str] = Query(None, description="Filter by status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Get all food listings posted by the logged-in donor."""
    return donor_service.get_my_listings(db, donor, status, skip, limit)


# ─── Single listing detail ────────────────────────────────────────────────────

@router.get("/listings/{listing_id}", response_model=FoodListingOut)
def listing_detail(
    listing_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get full detail for a single listing (any logged-in user)."""
    return donor_service.get_listing_detail(db, listing_id)


# ─── Cancel a listing ─────────────────────────────────────────────────────────

@router.post("/listings/{listing_id}/cancel", response_model=FoodListingOut)
def cancel_listing(
    listing_id: str,
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Cancel an active food listing (donor only, own listings)."""
    return donor_service.cancel_listing(db, donor, listing_id)


# ─── Profile ──────────────────────────────────────────────────────────────────

@router.get("/profile", response_model=DonorProfileOut)
def get_profile(
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Get the logged-in donor's full profile."""
    return donor_service.get_donor_profile(db, donor)


@router.patch("/profile", response_model=DonorProfileOut)
async def update_profile(
    full_name: Optional[str] = Form(None),
    phone_number: Optional[str] = Form(None),
    organization_name: Optional[str] = Form(None),
    contact_person_name: Optional[str] = Form(None),
    alternate_phone: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    food_license_number: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    profile_image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Update donor profile fields."""
    data = UpdateDonorProfileRequest(
        full_name=full_name,
        phone_number=phone_number,
        organization_name=organization_name,
        contact_person_name=contact_person_name,
        alternate_phone=alternate_phone,
        address=address,
        city=city,
        district=district,
        state=state,
        pincode=pincode,
        food_license_number=food_license_number,
        description=description,
    )
    return await donor_service.update_donor_profile(db, donor, data, profile_image)


# ─── My Impact ────────────────────────────────────────────────────────────────

@router.get("/impact", response_model=DonorImpactOut)
def donor_impact(
    db: Session = Depends(get_db),
    donor: User = _donor,
):
    """Get donor's full impact data (for the Impact page)."""
    return donor_service.get_donor_impact(db, donor)
