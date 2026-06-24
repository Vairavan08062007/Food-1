from sqlalchemy import Column, Integer, String
from app.database import Base


class Role(Base):
    """
    roles table – stores the four system roles.
    Seeded at startup: ADMIN, DONOR, RECEIVER, VOLUNTEER
    """
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False, index=True)

    def __repr__(self) -> str:
        return f"<Role id={self.id} name={self.name}>"
