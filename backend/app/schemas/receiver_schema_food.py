from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ─── Accept Request ───────────────────────────────────────────────────────────
class AcceptListingRequest(BaseModel):
    pickup_type: str  # "SELF_PICKUP" or "VOLUNTEER_REQUESTED"


# ─── Receiver Profile ─────────────────────────────────────────────────────────
class ReceiverProfileOut(BaseModel):
    user_id: str
    full_name: str
    email: str
    phone_number: str
    status: str
    created_at: datetime
    organization_type: Optional[str] = None
    organization_name: Optional[str] = None
    registration_number: Optional[str] = None
    contact_person_name: Optional[str] = None
    designation: Optional[str] = None
    alternate_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    people_served_per_day: Optional[int] = None
    children_count: Optional[int] = None
    adult_count: Optional[int] = None
    description: Optional[str] = None
    profile_image: Optional[str] = None

    model_config = {"from_attributes": True}


class UpdateReceiverProfileRequest(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    organization_name: Optional[str] = None
    registration_number: Optional[str] = None
    contact_person_name: Optional[str] = None
    designation: Optional[str] = None
    alternate_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    people_served_per_day: Optional[int] = None
    children_count: Optional[int] = None
    adult_count: Optional[int] = None
    description: Optional[str] = None


# ─── Receiver Stats ───────────────────────────────────────────────────────────
class ReceiverStats(BaseModel):
    total_accepted: int
    active_count: int       # Accepted + in-progress
    received_count: int     # Delivered + Completed
    total_meals_received: int


# ─── Listing snippet for receiver browsing ────────────────────────────────────
class PhotoOut(BaseModel):
    photo_path: str
    is_primary: bool

class DonorInfo(BaseModel):
    full_name: str
    phone_number: str
    organization_name: Optional[str] = None
    city: Optional[str] = None

class ListingBrowseOut(BaseModel):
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
    accepted_at: Optional[datetime]
    photos: List[PhotoOut] = []
    donor: Optional[DonorInfo] = None

    model_config = {"from_attributes": True}

class ListingsBrowseResponse(BaseModel):
    total: int
    listings: List[ListingBrowseOut]
