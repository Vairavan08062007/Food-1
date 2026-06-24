from typing import Optional
from pydantic import BaseModel
import enum


class DonorTypeEnum(str, enum.Enum):
    HOTEL = "HOTEL"
    RESTAURANT = "RESTAURANT"
    MARRIAGE_HALL = "MARRIAGE_HALL"
    INDIVIDUAL = "INDIVIDUAL"
    EVENT_ORGANIZER = "EVENT_ORGANIZER"
    HOUSEHOLD = "HOUSEHOLD"


class RegisterDonorRequest(BaseModel):
    # Account
    full_name: str
    email: str
    phone_number: str
    password: str
    confirm_password: str
    # Donor profile
    donor_type: Optional[DonorTypeEnum] = None
    organization_name: Optional[str] = None
    contact_person_name: Optional[str] = None
    alternate_phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    food_license_number: Optional[str] = None
    description: Optional[str] = None
