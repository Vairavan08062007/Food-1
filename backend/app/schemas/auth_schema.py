from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from uuid import UUID
from datetime import datetime


class LoginRequest(BaseModel):
    """Request body for POST /auth/login"""
    email: EmailStr
    password: str

    model_config = {"json_schema_extra": {"example": {"email": "donor@example.com", "password": "SecurePass123"}}}


class TokenResponse(BaseModel):
    """Response for successful login"""
    access_token: str
    token_type: str = "bearer"
    role: str
    status: str
    user_id: str
    full_name: str


class ForgotPasswordRequest(BaseModel):
    """Request body for POST /auth/forgot-password"""
    email: EmailStr

    model_config = {"json_schema_extra": {"example": {"email": "user@example.com"}}}


class ResetPasswordRequest(BaseModel):
    """Request body for POST /auth/reset-password"""
    token: str
    new_password: str
    confirm_password: str

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v: str, info) -> str:
        if "new_password" in info.data and v != info.data["new_password"]:
            raise ValueError("Passwords do not match")
        return v

    model_config = {"json_schema_extra": {"example": {"token": "abc123", "new_password": "NewPass123", "confirm_password": "NewPass123"}}}


class UserResponse(BaseModel):
    """Response schema for user profile"""
    id: UUID
    full_name: str
    email: str
    phone_number: str
    role: str
    status: str
    is_email_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}
