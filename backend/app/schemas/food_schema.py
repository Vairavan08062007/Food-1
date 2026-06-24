from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# ─── Request ──────────────────────────────────────────────────────────────────

class PostFoodRequest(BaseModel):
    food_name:       str
    food_category:   str = "COOKED"
    is_vegetarian:   bool = True
    quantity:        float
    unit:            str = "plates"
    meals_count:     int
    description:     Optional[str] = None
    cooking_time:    Optional[datetime] = None
    pickup_deadline: datetime
    pickup_address:  str
    city:            Optional[str] = None
    latitude:        Optional[float] = None
    longitude:       Optional[float] = None
    contact_number:  Optional[str] = None

    @field_validator("pickup_deadline")
    @classmethod
    def deadline_must_be_future(cls, v: datetime) -> datetime:
        if v.tzinfo:
            from datetime import timezone
            now = datetime.now(timezone.utc)
        else:
            now = datetime.utcnow()
            v = v.replace(tzinfo=None)
        if v <= now:
            raise ValueError("Pickup deadline must be in the future.")
        return v


class UpdateListingStatusRequest(BaseModel):
    status: str


# ─── Photo ────────────────────────────────────────────────────────────────────

class FoodPhotoOut(BaseModel):
    id: str
    photo_path: str
    is_primary: bool

    model_config = {"from_attributes": True}


# ─── Donor info snippet ───────────────────────────────────────────────────────

class DonorSnippet(BaseModel):
    id: str
    full_name: str
    phone_number: str
    organization_name: Optional[str] = None
    city: Optional[str] = None

    model_config = {"from_attributes": True}


# ─── Listing response ─────────────────────────────────────────────────────────

class FoodListingOut(BaseModel):
    id: str
    food_name: str
    food_category: str
    is_vegetarian: bool
    quantity: float
    unit: str
    meals_count: int
    description: Optional[str]
    cooking_time: Optional[datetime]
    pickup_deadline: datetime
    pickup_address: str
    city: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    contact_number: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime
    photos: List[FoodPhotoOut] = []
    donor: Optional[DonorSnippet] = None

    model_config = {"from_attributes": True}


class FoodListingsResponse(BaseModel):
    total: int
    listings: List[FoodListingOut]


# ─── Donor dashboard stats ────────────────────────────────────────────────────

class DonorStats(BaseModel):
    total_posted: int
    active_count: int       # POSTED + ACCEPTED + VOLUNTEER_*
    delivered_count: int    # DELIVERED + COMPLETED
    expired_count: int
    total_meals_donated: int


# ─── Donor Profile ────────────────────────────────────────────────────────────

class DonorProfileOut(BaseModel):
    # User core fields
    user_id: str
    full_name: str
    email: str
    phone_number: str
    status: str
    created_at: datetime
    # Donor profile fields
    donor_type: Optional[str] = None
    organization_name: Optional[str] = None
    contact_person_name: Optional[str] = None
    alternate_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    food_license_number: Optional[str] = None
    description: Optional[str] = None
    profile_image: Optional[str] = None

    model_config = {"from_attributes": True}


class UpdateDonorProfileRequest(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    organization_name: Optional[str] = None
    contact_person_name: Optional[str] = None
    alternate_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    food_license_number: Optional[str] = None
    description: Optional[str] = None


# ─── Donor Impact ─────────────────────────────────────────────────────────────

class MonthlyImpact(BaseModel):
    month: str         # e.g. "Jun 2025"
    donations: int
    meals: int


class DonorImpactOut(BaseModel):
    total_donations: int
    total_meals: int
    active_count: int
    delivered_count: int
    expired_count: int
    cancelled_count: int
    member_since: datetime
    monthly_breakdown: List[MonthlyImpact]

