import os
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.models.food_listing import FoodListing, FoodPhoto, ListingStatus
from app.models.user import User
from app.schemas.volunteer_food_schema import (
    VolunteerStats, VolunteerProfileOut, UpdateVolunteerProfileRequest,
    VolunteerTaskOut, VolunteerTasksResponse, PhotoOut, DonorInfo, ReceiverInfo,
)

ACTIVE_VL = {ListingStatus.VOLUNTEER_ASSIGNED, ListingStatus.PICKUP_IN_PROGRESS}
DONE_VL   = {ListingStatus.DELIVERED, ListingStatus.COMPLETED}


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _task_out(listing: FoodListing, db: Session) -> VolunteerTaskOut:
    donor_user    = db.query(User).filter(User.id == listing.donor_id).first()
    receiver_user = db.query(User).filter(User.id == listing.receiver_id).first() if listing.receiver_id else None

    donor_info = None
    if donor_user:
        dp = donor_user.donor_profile
        donor_info = DonorInfo(
            full_name=donor_user.full_name, phone_number=donor_user.phone_number,
            organization_name=dp.organization_name if dp else None,
            city=dp.city if dp else None,
        )

    receiver_info = None
    if receiver_user:
        rp = receiver_user.receiver_profile
        receiver_info = ReceiverInfo(
            full_name=receiver_user.full_name, phone_number=receiver_user.phone_number,
            organization_name=rp.organization_name if rp else None,
            address=rp.address if rp else None,
            city=rp.city if rp else None,
        )

    return VolunteerTaskOut(
        id=str(listing.id),
        food_name=listing.food_name,
        food_category=listing.food_category.value,
        is_vegetarian=listing.is_vegetarian,
        quantity=listing.quantity,
        unit=listing.unit.value,
        meals_count=listing.meals_count,
        description=listing.description,
        pickup_deadline=listing.pickup_deadline,
        pickup_address=listing.pickup_address,
        city=listing.city,
        latitude=listing.latitude,
        longitude=listing.longitude,
        contact_number=listing.contact_number,
        status=listing.status.value,
        created_at=listing.created_at,
        accepted_at=listing.accepted_at,
        assigned_at=listing.assigned_at,
        picked_up_at=listing.picked_up_at,
        delivered_at=listing.delivered_at,
        photos=[PhotoOut(photo_path=p.photo_path, is_primary=p.is_primary) for p in listing.photos],
        donor=donor_info,
        receiver_info=receiver_info,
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


# ─── BROWSE AVAILABLE TASKS (VOLUNTEER_REQUESTED) ─────────────────────────────

def get_available_tasks(
    db: Session,
    city: Optional[str] = None,
    search: Optional[str] = None,
    is_veg: Optional[bool] = None,
    skip: int = 0,
    limit: int = 50,
) -> VolunteerTasksResponse:
    q = db.query(FoodListing).filter(
        FoodListing.status == ListingStatus.VOLUNTEER_REQUESTED
    )
    if city:
        q = q.filter(FoodListing.city.ilike(f"%{city}%"))
    if search:
        q = q.filter(FoodListing.food_name.ilike(f"%{search}%"))
    if is_veg is not None:
        q = q.filter(FoodListing.is_vegetarian == is_veg)

    total    = q.count()
    listings = q.order_by(FoodListing.pickup_deadline.asc()).offset(skip).limit(limit).all()
    return VolunteerTasksResponse(total=total, tasks=[_task_out(l, db) for l in listings])


# ─── ACCEPT A TASK ────────────────────────────────────────────────────────────

def accept_task(db: Session, volunteer: User, listing_id: str) -> VolunteerTaskOut:
    listing = _get_listing_or_404(db, listing_id)

    if listing.status != ListingStatus.VOLUNTEER_REQUESTED:
        raise HTTPException(status_code=400, detail="This task is no longer available.")

    listing.volunteer_id = volunteer.id
    listing.status       = ListingStatus.VOLUNTEER_ASSIGNED
    listing.assigned_at  = datetime.now(timezone.utc)
    db.commit()
    db.refresh(listing)
    return _task_out(listing, db)


# ─── MY DELIVERIES ────────────────────────────────────────────────────────────

def get_my_deliveries(
    db: Session,
    volunteer: User,
    status_filter: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> VolunteerTasksResponse:
    q = db.query(FoodListing).filter(FoodListing.volunteer_id == volunteer.id)
    if status_filter:
        try:
            q = q.filter(FoodListing.status == ListingStatus(status_filter.upper()))
        except ValueError:
            pass

    total    = q.count()
    listings = q.order_by(FoodListing.assigned_at.desc()).offset(skip).limit(limit).all()
    return VolunteerTasksResponse(total=total, tasks=[_task_out(l, db) for l in listings])


# ─── MARK PICKED UP ───────────────────────────────────────────────────────────

def mark_picked_up(db: Session, volunteer: User, listing_id: str) -> VolunteerTaskOut:
    listing = _get_listing_or_404(db, listing_id)

    if str(listing.volunteer_id) != str(volunteer.id):
        raise HTTPException(status_code=403, detail="Not your task.")
    if listing.status != ListingStatus.VOLUNTEER_ASSIGNED:
        raise HTTPException(status_code=400,
            detail=f"Cannot mark picked-up when status is {listing.status.value}.")

    listing.status       = ListingStatus.PICKUP_IN_PROGRESS
    listing.picked_up_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(listing)
    return _task_out(listing, db)


# ─── MARK DELIVERED ───────────────────────────────────────────────────────────

def mark_delivered(db: Session, volunteer: User, listing_id: str) -> VolunteerTaskOut:
    listing = _get_listing_or_404(db, listing_id)

    if str(listing.volunteer_id) != str(volunteer.id):
        raise HTTPException(status_code=403, detail="Not your task.")
    if listing.status != ListingStatus.PICKUP_IN_PROGRESS:
        raise HTTPException(status_code=400,
            detail=f"Cannot mark delivered when status is {listing.status.value}.")

    listing.status       = ListingStatus.DELIVERED
    listing.delivered_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(listing)
    return _task_out(listing, db)


# ─── VOLUNTEER STATS ──────────────────────────────────────────────────────────

def get_volunteer_stats(db: Session, volunteer: User) -> VolunteerStats:
    from sqlalchemy import func as sqlfunc
    q = db.query(FoodListing).filter(FoodListing.volunteer_id == volunteer.id)

    total_accepted    = q.count()
    active_count      = q.filter(FoodListing.status.in_(list(ACTIVE_VL))).count()
    delivered_count   = q.filter(FoodListing.status.in_(list(DONE_VL))).count()
    meals_res         = (
        db.query(sqlfunc.sum(FoodListing.meals_count))
        .filter(FoodListing.volunteer_id == volunteer.id,
                FoodListing.status.in_(list(DONE_VL)))
        .scalar()
    )
    total_meals = int(meals_res or 0)

    return VolunteerStats(
        total_accepted=total_accepted,
        active_count=active_count,
        delivered_count=delivered_count,
        total_meals_delivered=total_meals,
    )


# ─── VOLUNTEER PROFILE ────────────────────────────────────────────────────────

def get_volunteer_profile(db: Session, volunteer: User) -> VolunteerProfileOut:
    p = volunteer.volunteer_profile
    return VolunteerProfileOut(
        user_id=str(volunteer.id),
        full_name=volunteer.full_name,
        email=volunteer.email,
        phone_number=volunteer.phone_number,
        status=volunteer.status.value,
        created_at=volunteer.created_at,
        gender=p.gender.value if p and p.gender else None,
        date_of_birth=str(p.date_of_birth) if p and p.date_of_birth else None,
        blood_group=p.blood_group if p else None,
        occupation=p.occupation if p else None,
        college_or_company=p.college_or_company if p else None,
        address=p.address if p else None,
        city=p.city if p else None,
        district=p.district if p else None,
        state=p.state if p else None,
        pincode=p.pincode if p else None,
        vehicle_type=p.vehicle_type.value if p and p.vehicle_type else None,
        vehicle_number=p.vehicle_number if p else None,
        driving_license_number=p.driving_license_number if p else None,
        emergency_contact_name=p.emergency_contact_name if p else None,
        emergency_relationship=p.emergency_relationship if p else None,
        emergency_contact_number=p.emergency_contact_number if p else None,
        availability=p.availability if p else [],
        about_yourself=p.about_yourself if p else None,
        profile_image=p.profile_image if p else None,
    )


async def update_volunteer_profile(
    db: Session,
    volunteer: User,
    data: UpdateVolunteerProfileRequest,
    profile_image: Optional[UploadFile],
) -> VolunteerProfileOut:
    # Update user base fields
    if data.full_name and data.full_name.strip():
        volunteer.full_name = data.full_name.strip()
    if data.phone_number and data.phone_number.strip():
        existing = db.query(User).filter(
            User.phone_number == data.phone_number, User.id != volunteer.id).first()
        if existing:
            raise HTTPException(status_code=409, detail="Phone number already in use.")
        volunteer.phone_number = data.phone_number.strip()

    p = volunteer.volunteer_profile
    if p:
        str_fields = [
            'blood_group','occupation','college_or_company','address','city',
            'district','state','pincode','vehicle_number','driving_license_number',
            'emergency_contact_name','emergency_relationship','emergency_contact_number',
            'about_yourself',
        ]
        for field in str_fields:
            val = getattr(data, field, None)
            if val is not None:
                setattr(p, field, val)

        # Enum fields
        if data.gender:
            from app.models.volunteer_profile import Gender
            try:
                p.gender = Gender(data.gender.upper())
            except ValueError:
                pass
        if data.vehicle_type:
            from app.models.volunteer_profile import VehicleType
            try:
                p.vehicle_type = VehicleType(data.vehicle_type.upper())
            except ValueError:
                pass

        # Date
        if data.date_of_birth:
            from datetime import date
            try:
                p.date_of_birth = date.fromisoformat(data.date_of_birth)
            except ValueError:
                pass

        # Availability JSON list
        if data.availability is not None:
            p.availability = data.availability

        # Profile image upload
        if profile_image and profile_image.filename:
            profile_dir = os.path.join("uploads", "profiles")
            os.makedirs(profile_dir, exist_ok=True)
            ext   = os.path.splitext(profile_image.filename)[1].lower() or ".jpg"
            fname = f"volunteer_{volunteer.id}{ext}"
            content = await profile_image.read()
            with open(os.path.join(profile_dir, fname), "wb") as f:
                f.write(content)
            p.profile_image = f"uploads/profiles/{fname}"

    db.commit()
    db.refresh(volunteer)
    return get_volunteer_profile(db, volunteer)
