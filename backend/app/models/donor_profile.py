import uuid
import enum
from sqlalchemy import Column, String, Text, Float, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class DonorType(str, enum.Enum):
    HOTEL = "HOTEL"
    RESTAURANT = "RESTAURANT"
    MARRIAGE_HALL = "MARRIAGE_HALL"
    INDIVIDUAL = "INDIVIDUAL"
    EVENT_ORGANIZER = "EVENT_ORGANIZER"
    HOUSEHOLD = "HOUSEHOLD"


class DonorProfile(Base):
    """
    donor_profiles table – extended details for DONOR role users.
    One-to-one with users table.
    """
    __tablename__ = "donor_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Donor classification
    donor_type = Column(Enum(DonorType), nullable=True)

    # Organization details
    organization_name = Column(String(255), nullable=True)
    contact_person_name = Column(String(255), nullable=True)
    alternate_phone = Column(String(20), nullable=True)

    # Address
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    pincode = Column(String(10), nullable=True)

    # Location
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    # Additional
    food_license_number = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)

    # File paths (stored locally in uploads/)
    profile_image = Column(String(500), nullable=True)

    # Relationship
    user = relationship("User", back_populates="donor_profile")

    def __repr__(self) -> str:
        return f"<DonorProfile user_id={self.user_id} type={self.donor_type}>"
