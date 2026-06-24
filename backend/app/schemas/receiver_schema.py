from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from enum import Enum


class OrganizationTypeEnum(str, Enum):
    NGO = "NGO"
    ORPHANAGE = "ORPHANAGE"
    OLD_AGE_HOME = "OLD_AGE_HOME"
    SHELTER = "SHELTER"
    COMMUNITY_CENTER = "COMMUNITY_CENTER"


class RegisterReceiverRequest(BaseModel):
    """
    Schema for POST /auth/register/receiver
    Combines common account fields + receiver-specific fields.
    File uploads (profile_image, proof_document) are handled separately via multipart form.
    """
    # ── Step 2: Account Information ──────────────────────────────────────────
    full_name: str
    email: EmailStr
    phone_number: str
    password: str
    confirm_password: str

    # ── Step 3: Organization Information ─────────────────────────────────────
    organization_type: Optional[OrganizationTypeEnum] = None
    organization_name: Optional[str] = None
    registration_number: Optional[str] = None

    # Contact Person
    contact_person_name: Optional[str] = None
    designation: Optional[str] = None
    alternate_phone: Optional[str] = None

    # Address
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None

    # Location
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    # Capacity
    people_served_per_day: Optional[int] = None
    children_count: Optional[int] = None
    adult_count: Optional[int] = None

    # Additional
    description: Optional[str] = None

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v: str, info) -> str:
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("Passwords do not match")
        return v

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        digits = "".join(filter(str.isdigit, v))
        if len(digits) < 10:
            raise ValueError("Phone number must have at least 10 digits")
        return v

    model_config = {
        "json_schema_extra": {
            "example": {
                "full_name": "Meena Rajendran",
                "email": "meena@ngo.org",
                "phone_number": "9123456789",
                "password": "Password123",
                "confirm_password": "Password123",
                "organization_type": "NGO",
                "organization_name": "Feed the Poor Foundation",
                "registration_number": "NGO-TN-2024-001",
                "contact_person_name": "Meena Rajendran",
                "designation": "Director",
                "city": "Coimbatore",
                "district": "Coimbatore",
                "state": "Tamil Nadu",
                "pincode": "641001",
                "people_served_per_day": 150,
            }
        }
    }
