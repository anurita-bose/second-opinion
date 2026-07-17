from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


SPECIALIZATIONS = [
    "Interventional Cardiology",
    "Pediatric Cardiology",
    "Electrophysiology",
    "Heart Failure & Transplantation",
    "Preventive Cardiology",
    "Nuclear Cardiology",
    "Cardiac Imaging",
    "General Cardiology"
]


class DoctorSignup(BaseModel):
    fullName: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    phone: str = Field(..., min_length=10)
    whatsappNumber: Optional[str] = None
    specialization: str
    hospitalAffiliation: str
    yearsOfExperience: int = Field(..., ge=0)
    languagesSpoken: List[str] = ["English"]
    licenseNumber: str


class DoctorLogin(BaseModel):
    email: EmailStr | None = None
    phone: str | None = None
    password: str


class DoctorAvailability(BaseModel):
    availabilityStatus: bool


class DoctorResponse(BaseModel):
    id: str
    fullName: str
    email: str
    phone: str
    whatsappNumber: Optional[str] = None
    specialization: str
    hospitalAffiliation: str
    yearsOfExperience: int
    profilePhotoUrl: Optional[str]
    languagesSpoken: List[str]
    licenseNumber: str
    availabilityStatus: bool
    createdAt: datetime

    class Config:
        arbitrary_types_allowed = True
