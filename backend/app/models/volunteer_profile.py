import uuid
import enum
from sqlalchemy import Column, String, Text, Date, JSON, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class Gender(str, enum.Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class VehicleType(str, enum.Enum):
    BIKE = "BIKE"
    CAR = "CAR"
    CYCLE = "CYCLE"
    AUTO = "AUTO"
    NONE = "NONE"


class VolunteerProfile(Base):
    """
    volunteer_profiles table – extended details for VOLUNTEER role users.
    One-to-one with users table.
    """
    __tablename__ = "volunteer_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Personal
    gender = Column(Enum(Gender), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    blood_group = Column(String(10), nullable=True)
    occupation = Column(String(100), nullable=True)
    college_or_company = Column(String(255), nullable=True)

    # Address
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    pincode = Column(String(10), nullable=True)

    # Vehicle
    vehicle_type = Column(Enum(VehicleType), nullable=True, default=VehicleType.NONE)
    vehicle_number = Column(String(20), nullable=True)
    driving_license_number = Column(String(50), nullable=True)

    # Emergency contact
    emergency_contact_name = Column(String(255), nullable=True)
    emergency_relationship = Column(String(100), nullable=True)
    emergency_contact_number = Column(String(20), nullable=True)

    # Availability stored as JSON list e.g. ["MORNING", "EVENING", "WEEKENDS"]
    availability = Column(JSON, nullable=True, default=list)

    # About
    about_yourself = Column(Text, nullable=True)

    # File paths (stored locally in uploads/)
    identity_proof = Column(String(500), nullable=True)
    profile_image = Column(String(500), nullable=True)

    # Relationship
    user = relationship("User", back_populates="volunteer_profile")

    def __repr__(self) -> str:
        return f"<VolunteerProfile user_id={self.user_id} gender={self.gender}>"
