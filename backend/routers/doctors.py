from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from bson import ObjectId
from datetime import datetime

from db.mongodb import get_db, get_fs
from models.doctor import DoctorAvailability
from utils.auth import require_doctor, get_current_user

router = APIRouter(prefix="/doctors", tags=["doctors"])


def _serialize(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    doc.pop("passwordHash", None)
    return doc


@router.get("")
async def list_doctors():
    db = get_db()
    doctors = await db.doctors.find({}).to_list(length=100)
    return [_serialize(d) for d in doctors]


@router.get("/{doctor_id}")
async def get_doctor(doctor_id: str):
    db = get_db()
    if not ObjectId.is_valid(doctor_id):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")
    doctor = await db.doctors.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return _serialize(doctor)


@router.put("/{doctor_id}/availability")
async def update_availability(
    doctor_id: str,
    data: DoctorAvailability,
    user=Depends(require_doctor)
):
    if user["sub"] != doctor_id:
        raise HTTPException(status_code=403, detail="Can only update own availability")
    db = get_db()
    await db.doctors.update_one(
        {"_id": ObjectId(doctor_id)},
        {"$set": {"availabilityStatus": data.availabilityStatus}}
    )
    return {"message": "Availability updated"}


@router.post("/{doctor_id}/photo")
async def upload_profile_photo(
    doctor_id: str,
    file: UploadFile = File(...),
    user=Depends(require_doctor)
):
    if user["sub"] != doctor_id:
        raise HTTPException(status_code=403, detail="Can only update own photo")

    allowed = {"image/jpeg", "image/png", "image/webp"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, WEBP allowed")

    fs = get_fs()
    db = get_db()
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 10 MB limit")

    file_id = await fs.upload_from_stream(
        file.filename,
        contents,
        metadata={"contentType": file.content_type, "doctorId": doctor_id}
    )

    photo_url = f"/files/{str(file_id)}"
    await db.doctors.update_one(
        {"_id": ObjectId(doctor_id)},
        {"$set": {"profilePhotoUrl": photo_url}}
    )
    return {"profilePhotoUrl": photo_url}
