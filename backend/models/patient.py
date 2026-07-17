from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId


class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")


SUPPORTED_LANGUAGES = ["English", "Hindi", "Marathi"]

BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]


class PatientSignup(BaseModel):
    fullName: str = Field(..., min_length=2)
    age: int = Field(..., ge=1, le=120)
    gender: str = Field(..., pattern="^(Male|Female|Other)$")
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: str = Field(..., min_length=10)
    whatsappNumber: Optional[str] = None
    bloodGroup: str
    medicalHistory: Optional[str] = None
    preferredLanguage: str = "English"


class PatientLogin(BaseModel):
    email: EmailStr | None = None
    phone: str | None = None
    password: str


class PatientResponse(BaseModel):
    id: str
    fullName: str
    age: int
    gender: str
    email: str
    phone: str
    bloodGroup: str
    medicalHistory: Optional[str]
    preferredLanguage: str
    createdAt: datetime

    class Config:
        arbitrary_types_allowed = True
