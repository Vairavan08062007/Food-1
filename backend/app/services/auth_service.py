import os
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import settings
from app.models.donor_profile import DonorProfile, DonorType
from app.models.email_verification_token import EmailVerificationToken
from app.models.password_reset_token import PasswordResetToken
from app.models.receiver_profile import ReceiverProfile, OrganizationType
from app.models.role import Role
from app.models.user import User, UserStatus
from app.models.volunteer_profile import VolunteerProfile
from app.schemas.auth_schema import (
    ForgotPasswordRequest,
    LoginRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.schemas.donor_schema import RegisterDonorRequest
from app.schemas.receiver_schema import RegisterReceiverRequest
from app.schemas.volunteer_schema import RegisterVolunteerRequest
from app.utils.jwt_handler import create_access_token
from app.utils.password import hash_password, verify_password


# ─────────────────────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def _get_role(db: Session, role_name: str) -> Role:
    role = db.query(Role).filter(Role.name == role_name).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Role '{role_name}' not found. Run seed first.",
        )
    return role


def _assert_email_unique(db: Session, email: str) -> None:
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered.",
        )


def _assert_phone_unique(db: Session, phone: str) -> None:
    if db.query(User).filter(User.phone_number == phone).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phone number is already registered.",
        )


def _save_upload(file: Optional[UploadFile], sub_folder: str) -> Optional[str]:
    """
    Save an uploaded file to uploads/<sub_folder>/ and return the relative path.
    Returns None if file is None.
    """
    if file is None or not file.filename:
        return None

    folder = os.path.join(settings.UPLOAD_DIR, sub_folder)
    os.makedirs(folder, exist_ok=True)

    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(folder, unique_name)

    content = file.file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    return file_path.replace("\\", "/")


def _build_token_response(user: User, db: Session) -> TokenResponse:
    role_name = db.query(Role).filter(Role.id == user.role_id).first().name
    token = create_access_token(
        subject=str(user.id),
        role=role_name,
        status=user.status.value,
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        role=role_name,
        status=user.status.value,
        user_id=str(user.id),
        full_name=user.full_name,
    )


# ─────────────────────────────────────────────────────────────────────────────
# REGISTER DONOR
# ─────────────────────────────────────────────────────────────────────────────

def register_donor(
    db: Session,
    data: RegisterDonorRequest,
    profile_image: Optional[UploadFile] = None,
) -> dict:
    _assert_email_unique(db, data.email)
    _assert_phone_unique(db, data.phone_number)

    role = _get_role(db, "DONOR")

    # Create User
    user = User(
        full_name=data.full_name,
        email=data.email,
        phone_number=data.phone_number,
        password_hash=hash_password(data.password),
        role_id=role.id,
        status=UserStatus.PENDING,
    )
    db.add(user)
    db.flush()  # Get user.id before creating profile

    # Create DonorProfile
    image_path = _save_upload(profile_image, "donor/profile")

    profile = DonorProfile(
        user_id=user.id,
        donor_type=DonorType(data.donor_type.value) if data.donor_type else None,
        organization_name=data.organization_name,
        contact_person_name=data.contact_person_name,
        alternate_phone=data.alternate_phone,
        address=data.address,
        city=data.city,
        district=data.district,
        state=data.state,
        pincode=data.pincode,
        latitude=data.latitude,
        longitude=data.longitude,
        food_license_number=data.food_license_number,
        description=data.description,
        profile_image=image_path,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    return {
        "message": "Donor registered successfully. Pending admin verification.",
        "user_id": str(user.id),
        "status": user.status.value,
    }


# ─────────────────────────────────────────────────────────────────────────────
# REGISTER RECEIVER
# ─────────────────────────────────────────────────────────────────────────────

def register_receiver(
    db: Session,
    data: RegisterReceiverRequest,
    profile_image: Optional[UploadFile] = None,
    proof_document: Optional[UploadFile] = None,
) -> dict:
    _assert_email_unique(db, data.email)
    _assert_phone_unique(db, data.phone_number)

    role = _get_role(db, "RECEIVER")

    user = User(
        full_name=data.full_name,
        email=data.email,
        phone_number=data.phone_number,
        password_hash=hash_password(data.password),
        role_id=role.id,
        status=UserStatus.PENDING,
    )
    db.add(user)
    db.flush()

    image_path = _save_upload(profile_image, "receiver/profile")
    doc_path = _save_upload(proof_document, "receiver/documents")

    profile = ReceiverProfile(
        user_id=user.id,
        organization_type=OrganizationType(data.organization_type.value) if data.organization_type else None,
        organization_name=data.organization_name,
        registration_number=data.registration_number,
        contact_person_name=data.contact_person_name,
        designation=data.designation,
        alternate_phone=data.alternate_phone,
        address=data.address,
        city=data.city,
        district=data.district,
        state=data.state,
        pincode=data.pincode,
        latitude=data.latitude,
        longitude=data.longitude,
        people_served_per_day=data.people_served_per_day,
        children_count=data.children_count,
        adult_count=data.adult_count,
        description=data.description,
        proof_document=doc_path,
        profile_image=image_path,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    return {
        "message": "Receiver registered successfully. Pending admin verification.",
        "user_id": str(user.id),
        "status": user.status.value,
    }


# ─────────────────────────────────────────────────────────────────────────────
# REGISTER VOLUNTEER
# ─────────────────────────────────────────────────────────────────────────────

def register_volunteer(
    db: Session,
    data: RegisterVolunteerRequest,
    profile_image: Optional[UploadFile] = None,
    identity_proof: Optional[UploadFile] = None,
) -> dict:
    _assert_email_unique(db, data.email)
    _assert_phone_unique(db, data.phone_number)

    role = _get_role(db, "VOLUNTEER")

    user = User(
        full_name=data.full_name,
        email=data.email,
        phone_number=data.phone_number,
        password_hash=hash_password(data.password),
        role_id=role.id,
        status=UserStatus.PENDING,
    )
    db.add(user)
    db.flush()

    image_path = _save_upload(profile_image, "volunteer/profile")
    proof_path = _save_upload(identity_proof, "volunteer/documents")

    availability_list = [a.value for a in data.availability] if data.availability else []

    profile = VolunteerProfile(
        user_id=user.id,
        gender=data.gender.value if data.gender else None,
        date_of_birth=data.date_of_birth,
        blood_group=data.blood_group,
        occupation=data.occupation,
        college_or_company=data.college_or_company,
        address=data.address,
        city=data.city,
        district=data.district,
        state=data.state,
        pincode=data.pincode,
        vehicle_type=data.vehicle_type.value if data.vehicle_type else "NONE",
        vehicle_number=data.vehicle_number,
        driving_license_number=data.driving_license_number,
        emergency_contact_name=data.emergency_contact_name,
        emergency_relationship=data.relationship,
        emergency_contact_number=data.emergency_contact_number,
        availability=availability_list,
        about_yourself=data.about_yourself,
        identity_proof=proof_path,
        profile_image=image_path,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    return {
        "message": "Volunteer registered successfully. Pending admin verification.",
        "user_id": str(user.id),
        "status": user.status.value,
    }


# ─────────────────────────────────────────────────────────────────────────────
# LOGIN
# ─────────────────────────────────────────────────────────────────────────────

def login_user(db: Session, data: LoginRequest) -> TokenResponse:
    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if user.status == UserStatus.REJECTED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been rejected. Contact support.",
        )

    if user.status == UserStatus.SUSPENDED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is suspended. Contact admin.",
        )

    return _build_token_response(user, db)


# ─────────────────────────────────────────────────────────────────────────────
# FORGOT PASSWORD
# ─────────────────────────────────────────────────────────────────────────────

def forgot_password(db: Session, data: ForgotPasswordRequest) -> dict:
    user = db.query(User).filter(User.email == data.email).first()

    # Security: always return success even if email not found
    if not user:
        return {"message": "If this email is registered, a reset link has been sent."}

    # Invalidate old tokens
    db.query(PasswordResetToken).filter(PasswordResetToken.user_id == user.id).delete()

    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)

    reset_token = PasswordResetToken(
        user_id=user.id,
        token=token,
        expires_at=expires_at,
    )
    db.add(reset_token)
    db.commit()

    # In production: send email with reset link
    # For now, return token in response (dev mode)
    return {
        "message": "Password reset token generated.",
        "reset_token": token,   # Remove this in production
        "expires_in": "1 hour",
    }


# ─────────────────────────────────────────────────────────────────────────────
# RESET PASSWORD
# ─────────────────────────────────────────────────────────────────────────────

def reset_password(db: Session, data: ResetPasswordRequest) -> dict:
    reset_token = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token == data.token)
        .first()
    )

    if not reset_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset token.",
        )

    if reset_token.is_expired():
        db.delete(reset_token)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has expired. Please request a new one.",
        )

    user = db.query(User).filter(User.id == reset_token.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.password_hash = hash_password(data.new_password)
    db.delete(reset_token)
    db.commit()

    return {"message": "Password reset successfully. You can now sign in."}
