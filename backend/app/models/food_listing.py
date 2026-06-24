import uuid
import enum
from datetime import datetime

from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean,
    Enum, ForeignKey, DateTime, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


# ─── Enums ────────────────────────────────────────────────────────────────────

class FoodCategory(str, enum.Enum):
    COOKED     = "COOKED"
    RAW        = "RAW"
    PACKAGED   = "PACKAGED"
    BEVERAGES  = "BEVERAGES"
    OTHER      = "OTHER"


class FoodUnit(str, enum.Enum):
    PLATES  = "plates"
    KG      = "kg"
    PACKETS = "packets"
    LITRES  = "litres"
    ITEMS   = "items"


class ListingStatus(str, enum.Enum):
    POSTED               = "POSTED"           # Live, waiting for receiver
    ACCEPTED             = "ACCEPTED"         # Receiver accepted
    SELF_PICKUP          = "SELF_PICKUP"      # Receiver coming themselves
    VOLUNTEER_REQUESTED  = "VOLUNTEER_REQUESTED"  # Waiting for volunteer
    VOLUNTEER_ASSIGNED   = "VOLUNTEER_ASSIGNED"   # Volunteer accepted task
    PICKUP_IN_PROGRESS   = "PICKUP_IN_PROGRESS"   # Volunteer picked up
    DELIVERED            = "DELIVERED"        # Delivered to receiver
    COMPLETED            = "COMPLETED"        # Impact recorded
    EXPIRED              = "EXPIRED"          # Nobody accepted in time
    CANCELLED            = "CANCELLED"        # Donor cancelled


# ─── FoodListing ──────────────────────────────────────────────────────────────

class FoodListing(Base):
    """
    food_listings table — every food donation posted by a donor.
    Central table connecting Donor → Receiver → Volunteer flow.
    """
    __tablename__ = "food_listings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    donor_id    = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    receiver_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"),  nullable=True,  index=True)
    volunteer_id= Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"),  nullable=True,  index=True)

    # Food details
    food_name        = Column(String(255), nullable=False)
    food_category    = Column(Enum(FoodCategory), nullable=False, default=FoodCategory.COOKED)
    is_vegetarian    = Column(Boolean, default=True, nullable=False)
    quantity         = Column(Float, nullable=False)
    unit             = Column(Enum(FoodUnit), nullable=False, default=FoodUnit.PLATES)
    meals_count      = Column(Integer, nullable=False)       # approx people it feeds
    description      = Column(Text, nullable=True)

    # Time info
    cooking_time     = Column(DateTime(timezone=True), nullable=True)   # when cooked
    pickup_deadline  = Column(DateTime(timezone=True), nullable=False)  # MUST pickup before

    # Pickup location
    pickup_address   = Column(Text, nullable=False)
    city             = Column(String(100), nullable=True)
    latitude         = Column(Float, nullable=True)
    longitude        = Column(Float, nullable=True)
    contact_number   = Column(String(20), nullable=True)

    # Status
    status = Column(
        Enum(ListingStatus),
        default=ListingStatus.POSTED,
        nullable=False,
        index=True,
    )

    # Timestamps
    created_at   = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at   = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    expired_at   = Column(DateTime(timezone=True), nullable=True)   # set when status→EXPIRED
    accepted_at  = Column(DateTime(timezone=True), nullable=True)   # set when receiver accepts
    assigned_at  = Column(DateTime(timezone=True), nullable=True)   # set when volunteer accepts
    picked_up_at = Column(DateTime(timezone=True), nullable=True)   # set when volunteer picks up
    delivered_at = Column(DateTime(timezone=True), nullable=True)   # set when volunteer delivers

    # ── Relationships ──────────────────────────────────────────────────────────
    donor     = relationship("User", foreign_keys=[donor_id])
    receiver  = relationship("User", foreign_keys=[receiver_id])
    volunteer = relationship("User", foreign_keys=[volunteer_id])
    photos    = relationship("FoodPhoto", back_populates="listing", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<FoodListing id={self.id} food={self.food_name} status={self.status}>"


# ─── FoodPhoto ────────────────────────────────────────────────────────────────

class FoodPhoto(Base):
    """
    food_photos table — up to 5 photos per listing stored locally.
    """
    __tablename__ = "food_photos"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    listing_id = Column(UUID(as_uuid=True), ForeignKey("food_listings.id", ondelete="CASCADE"), nullable=False, index=True)
    photo_path = Column(String(500), nullable=False)   # relative path in uploads/food/
    is_primary = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    listing = relationship("FoodListing", back_populates="photos")

    def __repr__(self) -> str:
        return f"<FoodPhoto listing={self.listing_id} primary={self.is_primary}>"
