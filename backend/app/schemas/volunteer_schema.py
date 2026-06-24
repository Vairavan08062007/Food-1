from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from enum import Enum
from datetime import date


class GenderEnum(str, Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class VehicleTypeEnum(str, Enum):
    BIKE = "BIKE"
    CAR = "CAR"
    CYCLE = "CYCLE"
    AUTO = "AUTO"
    NONE = "NONE"


class AvailabilityEnum(str, Enum):
    MORNING = "MORNING"
    AFTERNOON = "AFTERNOON"
    EVENING = "EVENING"
    WEEKENDS = "WEEKENDS"


class RegisterVolunteerRequest(BaseModel):
    """
    Schema for POST /auth/register/volunteer
    Combines common account fields + volunteer-specific fields.
    File uploads (profile_image, identity_proof) are handled separately via multipart form.
    """
    # ── Step 2: Account Information ──────────────────────────────────────────
    full_name: str
    email: EmailStr
    phone_number: str
    password: str
    confirm_password: str

    # ── Step 3: Personal Information ──────────────────────────────────────────
    gender: Optional[GenderEnum] = None
    date_of_birth: Optional[date] = None
    blood_group: Optional[str] = None
    occupation: Optional[str] = None
    college_or_company: Optional[str] = None

    # Address
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None

    # Vehicle
    vehicle_type: Optional[VehicleTypeEnum] = VehicleTypeEnum.NONE
    vehicle_number: Optional[str] = None
    driving_license_number: Optional[str] = None

    # Emergency Contact
    emergency_contact_name: Optional[str] = None
    relationship: Optional[str] = None
    emergency_contact_number: Optional[str] = None

    # Availability (list of selected slots)
    availability: Optional[List[AvailabilityEnum]] = None

    # About
    about_yourself: Optional[str] = None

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
                "full_name": "Karthik Suresh",
                "email": "karthik@volunteer.com",
                "phone_number": "9988776655",
                "password": "Password123",
                "confirm_password": "Password123",
                "gender": "MALE",
                "date_of_birth": "2000-05-15",
                "blood_group": "O+",
                "occupation": "Student",
                "college_or_company": "Anna University",
                "city": "Chennai",
                "district": "Chennai",
                "state": "Tamil Nadu",
                "pincode": "600025",
                "vehicle_type": "BIKE",
                "emergency_contact_name": "Suresh Kumar",
                "relationship": "Father",
                "emergency_contact_number": "9876543211",
                "availability": ["MORNING", "WEEKENDS"],
            }
        }
    }
