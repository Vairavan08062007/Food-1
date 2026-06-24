import os
import uuid
from datetime import datetime, timezone
from typing import Optional, List

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.models.food_listing import FoodCategory, FoodListing, FoodPhoto, FoodUnit, ListingStatus
from app.models.user import User
from app.schemas.food_schema import (
    DonorStats,
    FoodListingOut,
    FoodListingsResponse,
    FoodPhotoOut,
    DonorSnippet,
    PostFoodRequest,
)

UPLOAD_FOOD_DIR = os.path.join("uploads", "food")
os.makedirs(UPLOAD_FOOD_DIR, exist_ok=True)

ACTIVE_STATUSES = {
    ListingStatus.POSTED,
    ListingStatus.ACCEPTED,
    ListingStatus.SELF_PICKUP,
    ListingStatus.VOLUNTEER_REQUESTED,
    ListingStatus.VOLUNTEER_ASSIGNED,
    ListingStatus.PICKUP_IN_PROGRESS,
}
DONE_STATUSES = {ListingStatus.DELIVERED, ListingStatus.COMPLETED}


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _photo_out(p: FoodPhoto) -> FoodPhotoOut:
    return FoodPhotoOut(id=str(p.id), photo_path=p.photo_path, is_primary=p.is_primary)


def _donor_snippet(user: User, db: Session) -> DonorSnippet:
    org = None
    city = None
    if user.donor_profile:
        org = user.donor_profile.organization_name
        city = user.donor_profile.city
    return DonorSnippet(
        id=str(user.id),
        full_name=user.full_name,
        phone_number=user.phone_number,
        organization_name=org,
        city=city,
    )


def _listing_out(listing: FoodListing, db: Session) -> FoodListingOut:
    donor_user = db.query(User).filter(User.id == listing.donor_id).first()
    donor_snippet = _donor_snippet(donor_user, db) if donor_user else None
    return FoodListingOut(
        id=str(listing.id),
        food_name=listing.food_name,
        food_category=listing.food_category.value,
        is_vegetarian=listing.is_vegetarian,
        quantity=listing.quantity,
        unit=listing.unit.value,
        meals_count=listing.meals_count,
        description=listing.description,
        cooking_time=listing.cooking_time,
        pickup_deadline=listing.pickup_deadline,
        pickup_address=listing.pickup_address,
        city=listing.city,
        latitude=listing.latitude,
        longitude=listing.longitude,
        contact_number=listing.contact_number,
        status=listing.status.value,
        created_at=listing.created_at,
        updated_at=listing.updated_at,
        photos=[_photo_out(p) for p in listing.photos],
        donor=donor_snippet,
    )


def _get_listing_or_404(db: Session, listing_id: str) -> FoodListing:
    try:
        lid = uuid.UUID(listing_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid listing ID.")
    listing = db.query(FoodListing).filter(FoodListing.id == lid).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Food listing not found.")
    return listing


# ─── POST FOOD ────────────────────────────────────────────────────────────────

async def post_food(
    db: Session,
    donor: User,
    data: PostFoodRequest,
    photos: List[UploadFile],
) -> FoodListingOut:
    # Validate category and unit
    try:
        category = FoodCategory(data.food_category.upper())
    except ValueError:
        raise HTTPException(status_code=422, detail=f"Invalid food_category: {data.food_category}")

    try:
        unit = FoodUnit(data.unit.lower())
    except ValueError:
        raise HTTPException(status_code=422, detail=f"Invalid unit: {data.unit}")

    listing = FoodListing(
        donor_id=donor.id,
        food_name=data.food_name.strip(),
        food_category=category,
        is_vegetarian=data.is_vegetarian,
        quantity=data.quantity,
        unit=unit,
        meals_count=data.meals_count,
        description=data.description,
        cooking_time=data.cooking_time,
        pickup_deadline=data.pickup_deadline,
        pickup_address=data.pickup_address.strip(),
        city=data.city,
        latitude=data.latitude,
        longitude=data.longitude,
        contact_number=data.contact_number or donor.phone_number,
        status=ListingStatus.POSTED,
    )
    db.add(listing)
    db.flush()  # get listing.id without full commit

    # Save photos (max 5)
    for i, photo in enumerate(photos[:5]):
        ext = os.path.splitext(photo.filename or "photo.jpg")[1].lower() or ".jpg"
        fname = f"{listing.id}_{i}{ext}"
        fpath = os.path.join(UPLOAD_FOOD_DIR, fname)
        content = await photo.read()
        with open(fpath, "wb") as f:
            f.write(content)
        db.add(FoodPhoto(
            listing_id=listing.id,
            photo_path=f"uploads/food/{fname}",
            is_primary=(i == 0),
        ))

    db.commit()
    db.refresh(listing)
    return _listing_out(listing, db)


# ─── MY DONATIONS (donor's own listings) ─────────────────────────────────────

def get_my_listings(
    db: Session,
    donor: User,
    status_filter: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> FoodListingsResponse:
    q = db.query(FoodListing).filter(FoodListing.donor_id == donor.id)
    if status_filter:
        try:
            q = q.filter(FoodListing.status == ListingStatus(status_filter.upper()))
        except ValueError:
            pass
    total = q.count()
    listings = q.order_by(FoodListing.created_at.desc()).offset(skip).limit(limit).all()
    return FoodListingsResponse(
        total=total,
        listings=[_listing_out(l, db) for l in listings],
    )


# ─── DONOR DASHBOARD STATS ───────────────────────────────────────────────────

def get_donor_stats(db: Session, donor: User) -> DonorStats:
    q = db.query(FoodListing).filter(FoodListing.donor_id == donor.id)

    total_posted   = q.count()
    active_count   = q.filter(FoodListing.status.in_(list(ACTIVE_STATUSES))).count()
    delivered_count = q.filter(FoodListing.status.in_(list(DONE_STATUSES))).count()
    expired_count  = q.filter(FoodListing.status == ListingStatus.EXPIRED).count()

    # Total meals donated (only from delivered/completed)
    from sqlalchemy import func as sqlfunc
    result = (
        db.query(sqlfunc.sum(FoodListing.meals_count))
        .filter(
            FoodListing.donor_id == donor.id,
            FoodListing.status.in_(list(DONE_STATUSES)),
        )
        .scalar()
    )
    total_meals = int(result or 0)

    return DonorStats(
        total_posted=total_posted,
        active_count=active_count,
        delivered_count=delivered_count,
        expired_count=expired_count,
        total_meals_donated=total_meals,
    )


# ─── GET SINGLE LISTING ───────────────────────────────────────────────────────

def get_listing_detail(db: Session, listing_id: str) -> FoodListingOut:
    listing = _get_listing_or_404(db, listing_id)
    return _listing_out(listing, db)


# ─── CANCEL LISTING ──────────────────────────────────────────────────────────

def cancel_listing(db: Session, donor: User, listing_id: str) -> FoodListingOut:
    listing = _get_listing_or_404(db, listing_id)

    if str(listing.donor_id) != str(donor.id):
        raise HTTPException(status_code=403, detail="Not your listing.")

    if listing.status in DONE_STATUSES:
        raise HTTPException(status_code=400, detail="Cannot cancel a completed donation.")
    if listing.status == ListingStatus.CANCELLED:
        raise HTTPException(status_code=400, detail="Already cancelled.")

    listing.status = ListingStatus.CANCELLED
    db.commit()
    db.refresh(listing)
    return _listing_out(listing, db)


# ─── AUTO-EXPIRE LISTINGS (called by scheduler) ───────────────────────────────

def expire_overdue_listings(db: Session) -> int:
    """Mark all POSTED listings past their pickup_deadline as EXPIRED. Returns count."""
    now = datetime.now(timezone.utc)
    overdue = (
        db.query(FoodListing)
        .filter(
            FoodListing.status == ListingStatus.POSTED,
            FoodListing.pickup_deadline < now,
        )
        .all()
    )
    for listing in overdue:
        listing.status = ListingStatus.EXPIRED
        listing.expired_at = now
    if overdue:
        db.commit()
    return len(overdue)


# ─── GET DONOR PROFILE ────────────────────────────────────────────────────────

def get_donor_profile(db: Session, donor: User):
    from app.schemas.food_schema import DonorProfileOut
    profile = donor.donor_profile
    return DonorProfileOut(
        user_id=str(donor.id),
        full_name=donor.full_name,
        email=donor.email,
        phone_number=donor.phone_number,
        status=donor.status.value,
        created_at=donor.created_at,
        donor_type=profile.donor_type.value if profile and profile.donor_type else None,
        organization_name=profile.organization_name if profile else None,
        contact_person_name=profile.contact_person_name if profile else None,
        alternate_phone=profile.alternate_phone if profile else None,
        address=profile.address if profile else None,
        city=profile.city if profile else None,
        district=profile.district if profile else None,
        state=profile.state if profile else None,
        pincode=profile.pincode if profile else None,
        food_license_number=profile.food_license_number if profile else None,
        description=profile.description if profile else None,
        profile_image=profile.profile_image if profile else None,
    )


# ─── UPDATE DONOR PROFILE ─────────────────────────────────────────────────────

async def update_donor_profile(db: Session, donor: User, data, profile_image):
    from app.schemas.food_schema import DonorProfileOut

    # Update User core fields
    if data.full_name and data.full_name.strip():
        donor.full_name = data.full_name.strip()
    if data.phone_number and data.phone_number.strip():
        # Check uniqueness
        from app.models.user import User as U
        existing = db.query(U).filter(U.phone_number == data.phone_number, U.id != donor.id).first()
        if existing:
            raise HTTPException(status_code=409, detail="Phone number already in use.")
        donor.phone_number = data.phone_number.strip()

    # Update DonorProfile fields
    profile = donor.donor_profile
    if profile:
        if data.organization_name is not None:
            profile.organization_name = data.organization_name
        if data.contact_person_name is not None:
            profile.contact_person_name = data.contact_person_name
        if data.alternate_phone is not None:
            profile.alternate_phone = data.alternate_phone
        if data.address is not None:
            profile.address = data.address
        if data.city is not None:
            profile.city = data.city
        if data.district is not None:
            profile.district = data.district
        if data.state is not None:
            profile.state = data.state
        if data.pincode is not None:
            profile.pincode = data.pincode
        if data.food_license_number is not None:
            profile.food_license_number = data.food_license_number
        if data.description is not None:
            profile.description = data.description

        # Handle profile image upload
        if profile_image and profile_image.filename:
            import os
            profile_dir = os.path.join("uploads", "profiles")
            os.makedirs(profile_dir, exist_ok=True)
            ext = os.path.splitext(profile_image.filename)[1].lower() or ".jpg"
            fname = f"donor_{donor.id}{ext}"
            fpath = os.path.join(profile_dir, fname)
            content = await profile_image.read()
            with open(fpath, "wb") as f:
                f.write(content)
            profile.profile_image = f"uploads/profiles/{fname}"

    db.commit()
    db.refresh(donor)
    return get_donor_profile(db, donor)


# ─── DONOR IMPACT ─────────────────────────────────────────────────────────────

def get_donor_impact(db: Session, donor: User):
    from sqlalchemy import func as sqlfunc, extract
    from app.schemas.food_schema import DonorImpactOut, MonthlyImpact

    q = db.query(FoodListing).filter(FoodListing.donor_id == donor.id)

    total_donations   = q.count()
    active_count      = q.filter(FoodListing.status.in_(list(ACTIVE_STATUSES))).count()
    delivered_count   = q.filter(FoodListing.status.in_(list(DONE_STATUSES))).count()
    expired_count     = q.filter(FoodListing.status == ListingStatus.EXPIRED).count()
    cancelled_count   = q.filter(FoodListing.status == ListingStatus.CANCELLED).count()

    # Total meals (delivered only)
    total_meals_res = (
        db.query(sqlfunc.sum(FoodListing.meals_count))
        .filter(FoodListing.donor_id == donor.id, FoodListing.status.in_(list(DONE_STATUSES)))
        .scalar()
    )
    total_meals = int(total_meals_res or 0)

    # Monthly breakdown — last 6 months
    from datetime import datetime, timezone, timedelta
    now = datetime.now(timezone.utc)
    monthly = []
    for i in range(5, -1, -1):
        # Go back i months
        target = now - timedelta(days=i * 30)
        y, m = target.year, target.month
        # Count donations in this month
        month_q = db.query(FoodListing).filter(
            FoodListing.donor_id == donor.id,
            extract("year",  FoodListing.created_at) == y,
            extract("month", FoodListing.created_at) == m,
        )
        count = month_q.count()
        meals_res = (
            db.query(sqlfunc.sum(FoodListing.meals_count))
            .filter(
                FoodListing.donor_id == donor.id,
                FoodListing.status.in_(list(DONE_STATUSES)),
                extract("year",  FoodListing.created_at) == y,
                extract("month", FoodListing.created_at) == m,
            )
            .scalar()
        )
        meals = int(meals_res or 0)
        label = target.strftime("%b %Y")
        monthly.append(MonthlyImpact(month=label, donations=count, meals=meals))

    return DonorImpactOut(
        total_donations=total_donations,
        total_meals=total_meals,
        active_count=active_count,
        delivered_count=delivered_count,
        expired_count=expired_count,
        cancelled_count=cancelled_count,
        member_since=donor.created_at,
        monthly_breakdown=monthly,
    )
