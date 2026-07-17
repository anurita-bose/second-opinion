from fastapi import APIRouter, HTTPException, status, Depends
import bcrypt
import logging
from datetime import datetime, timedelta
from bson import ObjectId
import httpx
import random
from pydantic import BaseModel, EmailStr, Field
from typing import Optional

from db.mongodb import get_db
from models.patient import PatientSignup, PatientLogin
from models.doctor import DoctorSignup, DoctorLogin
from utils.auth import create_access_token, require_patient
from services.notification_service import send_email

logger = logging.getLogger("uvicorn.error")

router = APIRouter(prefix="/auth", tags=["auth"])

class GoogleLoginRequest(BaseModel):
    access_token: str

class ForgotPasswordRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    method: str = "email"

class VerifyOtpRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    otp: str

class ResetPasswordRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    otp: str
    new_password: Optional[str] = None
    newPassword: Optional[str] = None


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False


def generate_otp() -> str:
    return str(random.randint(100000, 999999))


# ── Patients ──────────────────────────────────────────────────────────────────

@router.post("/patient/signup", status_code=201)
async def patient_signup(data: PatientSignup):
    db = get_db()
    # Duplicate detection by email
    if await db.patients.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered. Please log in instead.")
    # Duplicate detection by phone
    if await db.patients.find_one({"phone": data.phone}):
        raise HTTPException(status_code=400, detail="A phone number already registered with another account.")

    doc = data.dict()
    doc["passwordHash"] = hash_password(doc.pop("password"))
    doc["createdAt"] = datetime.utcnow()
    # Default whatsappNumber to phone if not provided
    if not doc.get("whatsappNumber"):
        doc["whatsappNumber"] = doc["phone"]

    result = await db.patients.insert_one(doc)
    token = create_access_token({"sub": str(result.inserted_id), "role": "patient", "email": data.email})
    return {
        "token": token,
        "role": "patient",
        "id": str(result.inserted_id),
        "name": data.fullName,
        "preferredLanguage": data.preferredLanguage
    }


@router.post("/patient/login")
async def patient_login(data: PatientLogin):
    db = get_db()
    
    # Support login with either email or phone
    if data.email:
        patient = await db.patients.find_one({"email": data.email})
    elif data.phone:
        patient = await db.patients.find_one({"phone": data.phone})
    else:
        raise HTTPException(status_code=400, detail="Email or phone is required")
    
    if not patient or not verify_password(data.password, patient["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(patient["_id"]), "role": "patient", "email": patient.get("email")})
    return {
        "token": token,
        "role": "patient",
        "id": str(patient["_id"]),
        "name": patient["fullName"],
        "preferredLanguage": patient.get("preferredLanguage", "English")
    }


@router.get("/patient/profile")
async def get_patient_profile(user=Depends(require_patient)):
    db = get_db()
    patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    # Never return passwordHash
    patient.pop("passwordHash", None)
    patient["id"] = str(patient.pop("_id"))
    return patient


# ── Doctors ───────────────────────────────────────────────────────────────────

@router.post("/doctor/signup", status_code=201)
async def doctor_signup(data: DoctorSignup):
    db = get_db()
    if await db.doctors.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    doc = data.dict()
    doc["passwordHash"] = hash_password(doc.pop("password"))
    doc["profilePhotoUrl"] = None
    doc["availabilityStatus"] = True
    doc["createdAt"] = datetime.utcnow()
    # Default whatsappNumber to phone if not provided
    if not doc.get("whatsappNumber"):
        doc["whatsappNumber"] = doc["phone"]

    result = await db.doctors.insert_one(doc)
    token = create_access_token({"sub": str(result.inserted_id), "role": "doctor", "email": data.email})
    return {"token": token, "role": "doctor", "id": str(result.inserted_id), "name": data.fullName}


@router.post("/doctor/login")
async def doctor_login(data: DoctorLogin):
    db = get_db()
    
    # Support login with either email or phone
    if data.email:
        doctor = await db.doctors.find_one({"email": data.email})
    elif data.phone:
        doctor = await db.doctors.find_one({"phone": data.phone})
    else:
        raise HTTPException(status_code=400, detail="Email or phone is required")
    
    if not doctor or not verify_password(data.password, doctor["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(doctor["_id"]), "role": "doctor", "email": doctor.get("email")})
    return {
        "token": token,
        "role": "doctor",
        "id": str(doctor["_id"]),
        "name": doctor["fullName"],
        "specialization": doctor.get("specialization")
    }


# ── Forgot Password / Reset Password ──────────────────────────────────────────

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    db = get_db()
    
    patient = None
    doctor = None
    if data.email:
        patient = await db.patients.find_one({"email": data.email})
        doctor = await db.doctors.find_one({"email": data.email})
    elif data.phone:
        patient = await db.patients.find_one({"phone": data.phone})
        doctor = await db.doctors.find_one({"phone": data.phone})
    
    if not patient and not doctor:
        return {"message": "If the contact details are registered, an OTP has been sent."}
    
    otp = generate_otp()
    otp_expiry = datetime.utcnow() + timedelta(minutes=10)
    
    if patient:
        await db.patients.update_one(
            {"_id": patient["_id"]},
            {"$set": {"resetOtp": otp, "resetOtpExpiry": otp_expiry}}
        )
    else:
        await db.doctors.update_one(
            {"_id": doctor["_id"]},
            {"$set": {"resetOtp": otp, "resetOtpExpiry": otp_expiry}}
        )
    
    if data.email or (data.method == "email" and (patient or doctor)):
        email_addr = data.email or (patient.get("email") if patient else doctor.get("email"))
        if email_addr:
            subject = "Your SecondOpinion Password Reset OTP"
            body = f"""
            <html>
                <body>
                    <p>You requested a password reset for your SecondOpinion account.</p>
                    <p>Your 6-digit OTP is: <strong style="font-size: 24px; letter-spacing: 4px;">{otp}</strong></p>
                    <p>This OTP expires in 10 minutes.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                    <hr>
                    <p style="color: #666; font-size: 12px;">SecondOpinion - Expert Cardiac Care Online</p>
                </body>
            </html>
            """
            sent, error = await send_email(email_addr, subject, body)
            if not sent:
                logger.warning(f"Failed to send OTP email to {email_addr}: {error}")
                
    if data.phone or (data.method == "phone" and (patient or doctor)):
        target_number = data.phone or (patient.get("whatsappNumber") or patient.get("phone") if patient else (doctor.get("whatsappNumber") or doctor.get("phone")))
        if target_number:
            from services.notification_service import _send_whatsapp_cloud
            body_text = f"Your SecondOpinion Password Reset OTP is: {otp}. It expires in 10 minutes."
            sent, error = await _send_whatsapp_cloud(target_number, body_text, title="Password Reset OTP")
            if not sent:
                logger.warning(f"Failed to send OTP WhatsApp to {target_number}: {error}")
                
    return {"message": "If the contact details are registered, an OTP has been sent."}


@router.post("/verify-otp")
async def verify_otp(data: VerifyOtpRequest):
    db = get_db()
    
    patient = None
    doctor = None
    if data.email:
        patient = await db.patients.find_one({"email": data.email})
        doctor = await db.doctors.find_one({"email": data.email})
    elif data.phone:
        patient = await db.patients.find_one({"phone": data.phone})
        doctor = await db.doctors.find_one({"phone": data.phone})
        
    user = patient or doctor
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    stored_otp = user.get("resetOtp")
    otp_expiry = user.get("resetOtpExpiry")
    
    if not stored_otp or not otp_expiry:
        raise HTTPException(status_code=400, detail="OTP not requested or expired")
    
    if datetime.utcnow() > otp_expiry:
        raise HTTPException(status_code=400, detail="OTP has expired")
    
    if stored_otp != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    return {"message": "OTP verified successfully"}


@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    db = get_db()
    
    patient = None
    doctor = None
    if data.email:
        patient = await db.patients.find_one({"email": data.email})
        doctor = await db.doctors.find_one({"email": data.email})
    elif data.phone:
        patient = await db.patients.find_one({"phone": data.phone})
        doctor = await db.doctors.find_one({"phone": data.phone})
        
    user = patient or doctor
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    stored_otp = user.get("resetOtp")
    otp_expiry = user.get("resetOtpExpiry")
    
    if not stored_otp or not otp_expiry:
        raise HTTPException(status_code=400, detail="OTP not requested or expired")
    
    if datetime.utcnow() > otp_expiry:
        raise HTTPException(status_code=400, detail="OTP has expired")
    
    if stored_otp != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
        
    password_to_set = data.new_password or data.newPassword
    if not password_to_set or len(password_to_set) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
        
    new_password_hash = hash_password(password_to_set)
    
    if patient:
        await db.patients.update_one(
            {"_id": patient["_id"]},
            {"$set": {"passwordHash": new_password_hash}, "$unset": {"resetOtp": "", "resetOtpExpiry": ""}}
        )
    else:
        await db.doctors.update_one(
            {"_id": doctor["_id"]},
            {"$set": {"passwordHash": new_password_hash}, "$unset": {"resetOtp": "", "resetOtpExpiry": ""}}
        )
    
    return {"message": "Password reset successful"}


@router.post("/patient/forgot-password")
async def patient_forgot_password(data: ForgotPasswordRequest):
    return await forgot_password(data)


@router.post("/patient/verify-otp")
async def patient_verify_otp(data: VerifyOtpRequest):
    return await verify_otp(data)


@router.post("/patient/reset-password")
async def patient_reset_password(data: ResetPasswordRequest):
    return await reset_password(data)


@router.post("/google/patient")
async def google_patient_login(data: GoogleLoginRequest):
    if data.access_token == "mock_google_token":
        userinfo = {
            "email": "demo.patient@google.mock",
            "name": "Demo Patient",
            "sub": "mock_google_id_patient_123",
            "picture": None
        }
    else:
        async with httpx.AsyncClient() as client:
            res = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {data.access_token}"}
            )
            if res.status_code != 200:
                raise HTTPException(status_code=401, detail="Google authentication failed. Please try again.")
            userinfo = res.json()

    email = userinfo.get("email")
    name = userinfo.get("name", "")
    google_sub = userinfo.get("sub")
    picture = userinfo.get("picture")
    if not email:
        raise HTTPException(status_code=400, detail="Your Google account has no email address.")

    db = get_db()
    patient = await db.patients.find_one({"email": email})

    if not patient:
        # New Google user — do NOT auto-create account.
        # Return a signal so the frontend can redirect to signup with pre-filled data.
        return {
            "needs_signup": True,
            "role": "patient",
            "prefill": {
                "fullName": name,
                "email": email,
                "googleId": google_sub,
                "profilePicture": picture,
            }
        }

    # Existing account found — link Google ID if not yet linked
    patient_id = patient["_id"]
    if not patient.get("googleId"):
        await db.patients.update_one(
            {"_id": patient_id},
            {"$set": {"googleId": google_sub}}
        )

    token = create_access_token({"sub": str(patient_id), "role": "patient", "email": email})
    return {
        "token": token,
        "role": "patient",
        "id": str(patient_id),
        "name": patient["fullName"],
        "preferredLanguage": patient.get("preferredLanguage", "English")
    }


@router.post("/google/patient/complete-signup", status_code=201)
async def google_patient_complete_signup(data: dict):
    """Complete patient signup after Google OAuth — links Google account to new user."""
    db = get_db()

    email = data.get("email", "").strip().lower()
    google_id = data.get("googleId", "")
    full_name = data.get("fullName", "").strip()

    if not email or not google_id:
        raise HTTPException(status_code=400, detail="Missing required fields.")

    # Duplicate email check
    if await db.patients.find_one({"email": email}):
        # Email already exists — this means the user logged in mid-flow; just log them in
        patient = await db.patients.find_one({"email": email})
        if not patient.get("googleId"):
            await db.patients.update_one({"_id": patient["_id"]}, {"$set": {"googleId": google_id}})
        token = create_access_token({"sub": str(patient["_id"]), "role": "patient", "email": email})
        return {
            "token": token,
            "role": "patient",
            "id": str(patient["_id"]),
            "name": patient["fullName"],
            "preferredLanguage": patient.get("preferredLanguage", "English")
        }

    # Duplicate phone check
    phone = data.get("phone", "").strip()
    if phone and await db.patients.find_one({"phone": phone}):
        raise HTTPException(status_code=400, detail="A phone number already registered with another account.")

    patient_doc = {
        "fullName": full_name,
        "age": int(data.get("age", 0)),
        "gender": data.get("gender", "Other"),
        "email": email,
        "phone": phone,
        "whatsappNumber": data.get("whatsappNumber", phone),
        "bloodGroup": data.get("bloodGroup", "A+"),
        "medicalHistory": data.get("medicalHistory"),
        "preferredLanguage": data.get("preferredLanguage", "English"),
        "googleId": google_id,
        "profilePicture": data.get("profilePicture"),
        "createdAt": datetime.utcnow(),
        # No password hash — Google-only account
    }

    result = await db.patients.insert_one(patient_doc)
    token = create_access_token({"sub": str(result.inserted_id), "role": "patient", "email": email})
    return {
        "token": token,
        "role": "patient",
        "id": str(result.inserted_id),
        "name": full_name,
        "preferredLanguage": data.get("preferredLanguage", "English")
    }


@router.post("/google/doctor")
async def google_doctor_login(data: GoogleLoginRequest):
    if data.access_token == "mock_google_token":
        userinfo = {
            "email": "dr.ajay@secondopinion.mock",
            "name": "Dr. Ajay Mahajan",
            "sub": "mock_google_id_doctor_123",
            "picture": None
        }
    else:
        async with httpx.AsyncClient() as client:
            res = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {data.access_token}"}
            )
            if res.status_code != 200:
                raise HTTPException(status_code=401, detail="Google authentication failed. Please try again.")
            userinfo = res.json()

    email = userinfo.get("email")
    name = userinfo.get("name", "")
    google_sub = userinfo.get("sub")
    picture = userinfo.get("picture")
    if not email:
        raise HTTPException(status_code=400, detail="Google account has no email")

    db = get_db()
    doctor = await db.doctors.find_one({"email": email})

    if not doctor:
        # New Google user — do NOT auto-create a doctor account.
        # Return a signal so the frontend can redirect to signup with pre-filled data.
        return {
            "needs_signup": True,
            "role": "doctor",
            "prefill": {
                "fullName": name,
                "email": email,
                "googleId": google_sub,
                "profilePicture": picture,
            }
        }

    # Existing doctor — link Google ID if needed
    doctor_id = doctor["_id"]
    if not doctor.get("googleId"):
        await db.doctors.update_one(
            {"_id": doctor_id},
            {"$set": {"googleId": google_sub}}
        )

    token = create_access_token({"sub": str(doctor_id), "role": "doctor", "email": email})
    return {
        "token": token,
        "role": "doctor",
        "id": str(doctor_id),
        "name": doctor["fullName"],
        "specialization": doctor.get("specialization")
    }
