import json
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.auth_schema import (
    ForgotPasswordRequest,
    LoginRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.schemas.donor_schema import DonorTypeEnum, RegisterDonorRequest
from app.schemas.receiver_schema import OrganizationTypeEnum, RegisterReceiverRequest
from app.schemas.volunteer_schema import (
    AvailabilityEnum,
    GenderEnum,
    RegisterVolunteerRequest,
    VehicleTypeEnum,
)
import app.services.auth_service as auth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/register/donor
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/register/donor",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new Donor",
    description="Multipart form: account info + donor details + optional profile image.",
)
async def register_donor(
    # ── Account Info ──────────────────────────────────────────────────────────
    full_name: str = Form(...),
    email: str = Form(...),
    phone_number: str = Form(...),
    password: str = Form(...),
    confirm_password: str = Form(...),
    # ── Donor Details ─────────────────────────────────────────────────────────
    donor_type: Optional[str] = Form(None),
    organization_name: Optional[str] = Form(None),
    contact_person_name: Optional[str] = Form(None),
    alternate_phone: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    food_license_number: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    # ── File Upload ───────────────────────────────────────────────────────────
    profile_image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    data = RegisterDonorRequest(
        full_name=full_name,
        email=email,
        phone_number=phone_number,
        password=password,
        confirm_password=confirm_password,
        donor_type=DonorTypeEnum(donor_type) if donor_type else None,
        organization_name=organization_name,
        contact_person_name=contact_person_name,
        alternate_phone=alternate_phone,
        address=address,
        city=city,
        district=district,
        state=state,
        pincode=pincode,
        latitude=latitude,
        longitude=longitude,
        food_license_number=food_license_number,
        description=description,
    )
    return auth_service.register_donor(db, data, profile_image)


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/register/receiver
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/register/receiver",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new Receiver (NGO/Orphanage/Shelter)",
    description="Multipart form: account info + organization details + optional files.",
)
async def register_receiver(
    # ── Account Info ──────────────────────────────────────────────────────────
    full_name: str = Form(...),
    email: str = Form(...),
    phone_number: str = Form(...),
    password: str = Form(...),
    confirm_password: str = Form(...),
    # ── Organization Details ──────────────────────────────────────────────────
    organization_type: Optional[str] = Form(None),
    organization_name: Optional[str] = Form(None),
    registration_number: Optional[str] = Form(None),
    contact_person_name: Optional[str] = Form(None),
    designation: Optional[str] = Form(None),
    alternate_phone: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    people_served_per_day: Optional[int] = Form(None),
    children_count: Optional[int] = Form(None),
    adult_count: Optional[int] = Form(None),
    description: Optional[str] = Form(None),
    # ── File Uploads ──────────────────────────────────────────────────────────
    profile_image: Optional[UploadFile] = File(None),
    proof_document: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    data = RegisterReceiverRequest(
        full_name=full_name,
        email=email,
        phone_number=phone_number,
        password=password,
        confirm_password=confirm_password,
        organization_type=OrganizationTypeEnum(organization_type) if organization_type else None,
        organization_name=organization_name,
        registration_number=registration_number,
        contact_person_name=contact_person_name,
        designation=designation,
        alternate_phone=alternate_phone,
        address=address,
        city=city,
        district=district,
        state=state,
        pincode=pincode,
        latitude=latitude,
        longitude=longitude,
        people_served_per_day=people_served_per_day,
        children_count=children_count,
        adult_count=adult_count,
        description=description,
    )
    return auth_service.register_receiver(db, data, profile_image, proof_document)


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/register/volunteer
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/register/volunteer",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new Volunteer",
    description="Multipart form: account info + personal details + optional files.",
)
async def register_volunteer(
    # ── Account Info ──────────────────────────────────────────────────────────
    full_name: str = Form(...),
    email: str = Form(...),
    phone_number: str = Form(...),
    password: str = Form(...),
    confirm_password: str = Form(...),
    # ── Personal Details ──────────────────────────────────────────────────────
    gender: Optional[str] = Form(None),
    date_of_birth: Optional[str] = Form(None),
    blood_group: Optional[str] = Form(None),
    occupation: Optional[str] = Form(None),
    college_or_company: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    district: Optional[str] = Form(None),
    state: Optional[str] = Form(None),
    pincode: Optional[str] = Form(None),
    vehicle_type: Optional[str] = Form(None),
    vehicle_number: Optional[str] = Form(None),
    driving_license_number: Optional[str] = Form(None),
    emergency_contact_name: Optional[str] = Form(None),
    relationship: Optional[str] = Form(None),
    emergency_contact_number: Optional[str] = Form(None),
    # Availability sent as JSON string e.g. '["MORNING","WEEKENDS"]'
    availability: Optional[str] = Form(None),
    about_yourself: Optional[str] = Form(None),
    # ── File Uploads ──────────────────────────────────────────────────────────
    profile_image: Optional[UploadFile] = File(None),
    identity_proof: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    # Parse availability JSON string → list
    availability_list = None
    if availability:
        try:
            raw = json.loads(availability)
            availability_list = [AvailabilityEnum(a) for a in raw]
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="availability must be a JSON array e.g. '[\"MORNING\",\"WEEKENDS\"]'",
            )

    # Parse date_of_birth string
    from datetime import date
    dob = None
    if date_of_birth:
        try:
            dob = date.fromisoformat(date_of_birth)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="date_of_birth must be in YYYY-MM-DD format",
            )

    data = RegisterVolunteerRequest(
        full_name=full_name,
        email=email,
        phone_number=phone_number,
        password=password,
        confirm_password=confirm_password,
        gender=GenderEnum(gender) if gender else None,
        date_of_birth=dob,
        blood_group=blood_group,
        occupation=occupation,
        college_or_company=college_or_company,
        address=address,
        city=city,
        district=district,
        state=state,
        pincode=pincode,
        vehicle_type=VehicleTypeEnum(vehicle_type) if vehicle_type else VehicleTypeEnum.NONE,
        vehicle_number=vehicle_number,
        driving_license_number=driving_license_number,
        emergency_contact_name=emergency_contact_name,
        relationship=relationship,
        emergency_contact_number=emergency_contact_number,
        availability=availability_list,
        about_yourself=about_yourself,
    )
    return auth_service.register_volunteer(db, data, profile_image, identity_proof)


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/login
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login – returns JWT access token",
)
async def login(data: LoginRequest, db: Session = Depends(get_db)):
    return auth_service.login_user(db, data)


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/forgot-password
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/forgot-password",
    summary="Request a password reset token",
)
async def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    return auth_service.forgot_password(db, data)


# ─────────────────────────────────────────────────────────────────────────────
# POST /auth/reset-password
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/reset-password",
    summary="Reset password using a valid token",
)
async def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    return auth_service.reset_password(db, data)
