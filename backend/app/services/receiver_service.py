import os
import uuid
from datetime import datetime, timezone
from typing import Optional, List

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.models.food_listing import FoodListing, FoodPhoto, ListingStatus
from app.models.user import User
from app.schemas.receiver_schema_food import (
    AcceptListingRequest, ReceiverProfileOut, UpdateReceiverProfileRequest,
    ReceiverStats, ListingBrowseOut, ListingsBrowseResponse, PhotoOut, DonorInfo,
)

ACTIVE_RX   = {ListingStatus.ACCEPTED, ListingStatus.SELF_PICKUP,
               ListingStatus.VOLUNTEER_REQUESTED, ListingStatus.VOLUNTEER_ASSIGNED,
               ListingStatus.PICKUP_IN_PROGRESS}
DONE_RX     = {ListingStatus.DELIVERED, ListingStatus.COMPLETED}


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _photo_out(p: FoodPhoto) -> PhotoOut:
    return PhotoOut(photo_path=p.photo_path, is_primary=p.is_primary)


def _donor_info(user: User) -> DonorInfo:
    org  = user.donor_profile.organization_name if user.donor_profile else None
    city = user.donor_profile.city              if user.donor_profile else None
    return DonorInfo(full_name=user.full_name, phone_number=user.phone_number,
                     organization_name=org, city=city)


def _listing_out(listing: FoodListing, db: Session) -> ListingBrowseOut:
    donor_user = db.query(User).filter(User.id == listing.donor_id).first()
    return ListingBrowseOut(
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
        accepted_at=listing.accepted_at,
        photos=[_photo_out(p) for p in listing.photos],
        donor=_donor_info(donor_user) if donor_user else None,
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


# ─── BROWSE AVAILABLE FOOD ────────────────────────────────────────────────────

def browse_available(
    db: Session,
    city: Optional[str] = None,
    category: Optional[str] = None,
    is_veg: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> ListingsBrowseResponse:
    q = db.query(FoodListing).filter(FoodListing.status == ListingStatus.POSTED)

    if city:
        q = q.filter(FoodListing.city.ilike(f"%{city}%"))
    if category:
        from app.models.food_listing import FoodCategory
        try:
            q = q.filter(FoodListing.food_category == FoodCategory(category.upper()))
        except ValueError:
            pass
    if is_veg is not None:
        q = q.filter(FoodListing.is_vegetarian == is_veg)
    if search:
        q = q.filter(FoodListing.food_name.ilike(f"%{search}%"))

    total = q.count()
    listings = q.order_by(FoodListing.pickup_deadline.asc()).offset(skip).limit(limit).all()
    return ListingsBrowseResponse(
        total=total,
        listings=[_listing_out(l, db) for l in listings],
    )


# ─── ACCEPT A LISTING ─────────────────────────────────────────────────────────

def accept_listing(
    db: Session,
    receiver: User,
    listing_id: str,
    pickup_type: str,  # "SELF_PICKUP" or "VOLUNTEER_REQUESTED"
) -> ListingBrowseOut:
    listing = _get_listing_or_404(db, listing_id)

    if listing.status != ListingStatus.POSTED:
        raise HTTPException(status_code=400, detail="This listing is no longer available.")

    # Validate pickup type
    if pickup_type.upper() == "SELF_PICKUP":
        new_status = ListingStatus.SELF_PICKUP
    elif pickup_type.upper() == "VOLUNTEER_REQUESTED":
        new_status = ListingStatus.VOLUNTEER_REQUESTED
    else:
        raise HTTPException(status_code=422, detail="pickup_type must be SELF_PICKUP or VOLUNTEER_REQUESTED.")

    listing.receiver_id = receiver.id
    listing.status      = new_status
    listing.accepted_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(listing)
    return _listing_out(listing, db)


# ─── MY REQUESTS (receiver's accepted listings) ───────────────────────────────

def get_my_requests(
    db: Session,
    receiver: User,
    status_filter: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> ListingsBrowseResponse:
    q = db.query(FoodListing).filter(FoodListing.receiver_id == receiver.id)
    if status_filter:
        try:
            q = q.filter(FoodListing.status == ListingStatus(status_filter.upper()))
        except ValueError:
            pass
    total = q.count()
    listings = q.order_by(FoodListing.accepted_at.desc()).offset(skip).limit(limit).all()
    return ListingsBrowseResponse(
        total=total,
        listings=[_listing_out(l, db) for l in listings],
    )


# ─── MARK AS RECEIVED (self-pickup) ──────────────────────────────────────────

def mark_received(db: Session, receiver: User, listing_id: str) -> ListingBrowseOut:
    listing = _get_listing_or_404(db, listing_id)

    if str(listing.receiver_id) != str(receiver.id):
        raise HTTPException(status_code=403, detail="Not your request.")

    if listing.status not in (ListingStatus.SELF_PICKUP, ListingStatus.PICKUP_IN_PROGRESS, ListingStatus.DELIVERED):
        raise HTTPException(status_code=400,
            detail=f"Cannot mark as received when status is {listing.status.value}.")

    listing.status = ListingStatus.COMPLETED
    db.commit()
    db.refresh(listing)
    return _listing_out(listing, db)


# ─── RECEIVER STATS ───────────────────────────────────────────────────────────

def get_receiver_stats(db: Session, receiver: User) -> ReceiverStats:
    from sqlalchemy import func as sqlfunc
    q = db.query(FoodListing).filter(FoodListing.receiver_id == receiver.id)

    total_accepted  = q.count()
    active_count    = q.filter(FoodListing.status.in_(list(ACTIVE_RX))).count()
    received_count  = q.filter(FoodListing.status.in_(list(DONE_RX))).count()

    meals_res = (
        db.query(sqlfunc.sum(FoodListing.meals_count))
        .filter(FoodListing.receiver_id == receiver.id,
                FoodListing.status.in_(list(DONE_RX)))
        .scalar()
    )
    total_meals = int(meals_res or 0)

    return ReceiverStats(
        total_accepted=total_accepted,
        active_count=active_count,
        received_count=received_count,
        total_meals_received=total_meals,
    )


# ─── RECEIVER PROFILE ─────────────────────────────────────────────────────────

def get_receiver_profile(db: Session, receiver: User) -> ReceiverProfileOut:
    p = receiver.receiver_profile
    return ReceiverProfileOut(
        user_id=str(receiver.id),
        full_name=receiver.full_name,
        email=receiver.email,
        phone_number=receiver.phone_number,
        status=receiver.status.value,
        created_at=receiver.created_at,
        organization_type=p.organization_type.value if p and p.organization_type else None,
        organization_name=p.organization_name if p else None,
        registration_number=p.registration_number if p else None,
        contact_person_name=p.contact_person_name if p else None,
        designation=p.designation if p else None,
        alternate_phone=p.alternate_phone if p else None,
        address=p.address if p else None,
        city=p.city if p else None,
        district=p.district if p else None,
        state=p.state if p else None,
        pincode=p.pincode if p else None,
        people_served_per_day=p.people_served_per_day if p else None,
        children_count=p.children_count if p else None,
        adult_count=p.adult_count if p else None,
        description=p.description if p else None,
        profile_image=p.profile_image if p else None,
    )


async def update_receiver_profile(
    db: Session,
    receiver: User,
    data: UpdateReceiverProfileRequest,
    profile_image: Optional[UploadFile],
) -> ReceiverProfileOut:
    if data.full_name and data.full_name.strip():
        receiver.full_name = data.full_name.strip()
    if data.phone_number and data.phone_number.strip():
        existing = db.query(User).filter(
            User.phone_number == data.phone_number, User.id != receiver.id).first()
        if existing:
            raise HTTPException(status_code=409, detail="Phone number already in use.")
        receiver.phone_number = data.phone_number.strip()

    p = receiver.receiver_profile
    if p:
        for field in ['organization_name','registration_number','contact_person_name',
                      'designation','alternate_phone','address','city','district',
                      'state','pincode','description']:
            val = getattr(data, field, None)
            if val is not None:
                setattr(p, field, val)
        for field in ['people_served_per_day','children_count','adult_count']:
            val = getattr(data, field, None)
            if val is not None:
                setattr(p, field, val)

        if profile_image and profile_image.filename:
            profile_dir = os.path.join("uploads", "profiles")
            os.makedirs(profile_dir, exist_ok=True)
            ext   = os.path.splitext(profile_image.filename)[1].lower() or ".jpg"
            fname = f"receiver_{receiver.id}{ext}"
            content = await profile_image.read()
            with open(os.path.join(profile_dir, fname), "wb") as f:
                f.write(content)
            p.profile_image = f"uploads/profiles/{fname}"

    db.commit()
    db.refresh(receiver)
    return get_receiver_profile(db, receiver)
