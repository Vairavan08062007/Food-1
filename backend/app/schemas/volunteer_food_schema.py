from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ─── Volunteer Stats ──────────────────────────────────────────────────────────
class VolunteerStats(BaseModel):
    total_accepted: int
    active_count: int       # VOLUNTEER_ASSIGNED + PICKUP_IN_PROGRESS
    delivered_count: int    # DELIVERED + COMPLETED
    total_meals_delivered: int


# ─── Volunteer Profile ────────────────────────────────────────────────────────
class VolunteerProfileOut(BaseModel):
    user_id: str
    full_name: str
    email: str
    phone_number: str
    status: str
    created_at: datetime
    gender: Optional[str] = None
    date_of_birth: Optional[str] = None
    blood_group: Optional[str] = None
    occupation: Optional[str] = None
    college_or_company: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicle_number: Optional[str] = None
    driving_license_number: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_relationship: Optional[str] = None
    emergency_contact_number: Optional[str] = None
    availability: Optional[List[str]] = None
    about_yourself: Optional[str] = None
    profile_image: Optional[str] = None
    model_config = {"from_attributes": True}


class UpdateVolunteerProfileRequest(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    gender: Optional[str] = None
    date_of_birth: Optional[str] = None
    blood_group: Optional[str] = None
    occupation: Optional[str] = None
    college_or_company: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicle_number: Optional[str] = None
    driving_license_number: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_relationship: Optional[str] = None
    emergency_contact_number: Optional[str] = None
    availability: Optional[List[str]] = None
    about_yourself: Optional[str] = None


# ─── Task listing (shared) ────────────────────────────────────────────────────
class PhotoOut(BaseModel):
    photo_path: str
    is_primary: bool

class DonorInfo(BaseModel):
    full_name: str
    phone_number: str
    organization_name: Optional[str] = None
    city: Optional[str] = None

class ReceiverInfo(BaseModel):
    full_name: str
    phone_number: str
    organization_name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None

class VolunteerTaskOut(BaseModel):
    id: str
    food_name: str
    food_category: str
    is_vegetarian: bool
    quantity: float
    unit: str
    meals_count: int
    description: Optional[str]
    pickup_deadline: datetime
    pickup_address: str
    city: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    contact_number: Optional[str]
    status: str
    created_at: datetime
    accepted_at: Optional[datetime]
    assigned_at: Optional[datetime]
    picked_up_at: Optional[datetime]
    delivered_at: Optional[datetime]
    photos: List[PhotoOut] = []
    donor: Optional[DonorInfo] = None
    receiver_info: Optional[ReceiverInfo] = None
    model_config = {"from_attributes": True}

class VolunteerTasksResponse(BaseModel):
    total: int
    tasks: List[VolunteerTaskOut]
