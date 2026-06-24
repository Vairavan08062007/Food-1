import uuid
import enum
from sqlalchemy import Column, String, Text, Float, Integer, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class OrganizationType(str, enum.Enum):
    NGO = "NGO"
    ORPHANAGE = "ORPHANAGE"
    OLD_AGE_HOME = "OLD_AGE_HOME"
    SHELTER = "SHELTER"
    COMMUNITY_CENTER = "COMMUNITY_CENTER"


class ReceiverProfile(Base):
    """
    receiver_profiles table – extended details for RECEIVER role users.
    One-to-one with users table.
    """
    __tablename__ = "receiver_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Organization classification
    organization_type = Column(Enum(OrganizationType), nullable=True)
    organization_name = Column(String(255), nullable=True)
    registration_number = Column(String(100), nullable=True)

    # Contact person
    contact_person_name = Column(String(255), nullable=True)
    designation = Column(String(100), nullable=True)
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

    # Capacity
    people_served_per_day = Column(Integer, nullable=True)
    children_count = Column(Integer, nullable=True)
    adult_count = Column(Integer, nullable=True)

    # Additional
    description = Column(Text, nullable=True)

    # File paths (stored locally in uploads/)
    proof_document = Column(String(500), nullable=True)
    profile_image = Column(String(500), nullable=True)

    # Relationship
    user = relationship("User", back_populates="receiver_profile")

    def __repr__(self) -> str:
        return f"<ReceiverProfile user_id={self.user_id} org={self.organization_name}>"
