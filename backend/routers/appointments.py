from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from bson import ObjectId
from datetime import datetime, timezone
from typing import Optional

from db.mongodb import get_db
from utils.auth import get_current_user, require_patient, require_doctor

router = APIRouter(prefix="/appointments", tags=["appointments"])


# ── Models ────────────────────────────────────────────────────────────────────

class BookAppointment(BaseModel):
    doctorId: str
    date: str          # ISO date string: "2025-08-15"
    timeSlot: str      # e.g. "10:00 AM"
    reason: Optional[str] = ""
    chatId: Optional[str] = None
    hasInsurance: Optional[str] = None
    insuranceCompany: Optional[str] = None


class UpdateAppointmentStatus(BaseModel):
    status: str        # "confirmed" | "declined" | "cancelled"


# ── Helpers ───────────────────────────────────────────────────────────────────

def _serialize(doc: dict) -> dict:
    out = doc.copy()
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    for field in ("createdAt", "appointmentDatetime"):
        if field in out and hasattr(out[field], "isoformat"):
            ts = out[field]
            if ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)
            out[field] = ts.isoformat()
    return out


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/book")
async def book_appointment(data: BookAppointment, user=Depends(require_patient)):
    db = get_db()

    if not ObjectId.is_valid(data.doctorId):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")

    doctor = await db.doctors.find_one({"_id": ObjectId(data.doctorId)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Validate date and slot availability
    try:
        from datetime import datetime as dt
        parsed_date = dt.strptime(data.date, "%Y-%m-%d")
        weekday = parsed_date.weekday()  # Monday = 0, ..., Saturday = 5, Sunday = 6
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Expected YYYY-MM-DD")

    if weekday == 6:
        raise HTTPException(status_code=400, detail="Appointments are not available on Sundays.")

    # Generate allowed slots for the day
    allowed_slots = []
    if weekday in (0, 1, 2, 3, 4):  # Mon-Fri: 4:00 PM – 8:30 PM
        for h in range(16, 21):
            for m in (0, 15, 30, 45):
                if h == 20 and m > 30:
                    continue
                hr_12 = h - 12 if h > 12 else h
                if hr_12 == 0:
                    hr_12 = 12
                ampm = "PM" if h >= 12 else "AM"
                slot_str = f"{hr_12:02d}:{m:02d} {ampm}"
                allowed_slots.append(slot_str)
    elif weekday == 5:  # Sat: 2:00 PM – 3:00 PM
        for h in range(14, 16):
            for m in (0, 15, 30, 45):
                if h == 15 and m > 0:
                    continue
                hr_12 = h - 12 if h > 12 else h
                if hr_12 == 0:
                    hr_12 = 12
                ampm = "PM" if h >= 12 else "AM"
                slot_str = f"{hr_12:02d}:{m:02d} {ampm}"
                allowed_slots.append(slot_str)

    # Normalize incoming time slot for comparison
    slot_clean = data.timeSlot.strip().upper()
    try:
        slot_dt = dt.strptime(slot_clean, "%I:%M %p")
        slot_normalized = slot_dt.strftime("%I:%M %p")
    except ValueError:
        try:
            slot_dt = dt.strptime(slot_clean, "%H:%M")
            slot_normalized = slot_dt.strftime("%I:%M %p")
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid time slot format")

    if slot_normalized not in allowed_slots:
        raise HTTPException(status_code=400, detail=f"Selected slot {data.timeSlot} is not available on this day.")

    # Parse date + time into a single UTC datetime for storage
    try:
        # Accept "YYYY-MM-DD" and "HH:MM AM/PM" or "HH:MM"
        time_str = data.timeSlot.strip()
        fmt = "%Y-%m-%d %I:%M %p" if ("AM" in time_str.upper() or "PM" in time_str.upper()) else "%Y-%m-%d %H:%M"
        appt_dt = dt.strptime(f"{data.date} {time_str}", fmt)
        appt_dt = appt_dt.replace(tzinfo=timezone.utc)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date or time format")

    doc = {
        "patientId": user["sub"],
        "doctorId": data.doctorId,
        "date": data.date,
        "timeSlot": data.timeSlot,
        "appointmentDatetime": appt_dt,
        "reason": data.reason or "",
        "status": "pending",       # pending | confirmed | declined | cancelled
        "chatId": data.chatId,
        "reminderSent": False,
        "createdAt": datetime.now(timezone.utc),
    }
    if data.hasInsurance is not None:
        doc["hasInsurance"] = data.hasInsurance
    if data.insuranceCompany is not None:
        doc["insuranceCompany"] = data.insuranceCompany

    result = await db.appointments.insert_one(doc)
    appt_id = str(result.inserted_id)

    # Notify doctor of new appointment request
    from services.notification_service import notify_user
    patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
    patient_name = patient.get("fullName", "A patient") if patient else "A patient"

    await notify_user(
        db=db,
        user_id=data.doctorId,
        notification_type="appointment",
        title="New Appointment Request",
        body=f"{patient_name} has requested an appointment on {data.date} at {data.timeSlot}. Please check the Second Opinion webpage for details.",
        metadata={"appointmentId": appt_id},
    )

    doc["id"] = appt_id
    doc.pop("_id", None)
    return _serialize(doc)


@router.get("/my")
async def get_my_appointments(user=Depends(get_current_user)):
    db = get_db()
    if user["role"] == "patient":
        query = {"patientId": user["sub"]}
    else:
        query = {"doctorId": user["sub"]}

    cursor = db.appointments.find(query).sort("appointmentDatetime", 1)
    appointments = await cursor.to_list(length=200)

    enriched = []
    for appt in appointments:
        a = _serialize(appt)
        # Enrich with other-party info
        if user["role"] == "patient":
            doc = await db.doctors.find_one({"_id": ObjectId(appt["doctorId"])})
            a["otherParty"] = {
                "name": doc.get("fullName", "Unknown") if doc else "Unknown",
                "specialization": doc.get("specialization") if doc else None,
            }
        else:
            doc = await db.patients.find_one({"_id": ObjectId(appt["patientId"])})
            a["otherParty"] = {
                "name": doc.get("fullName", "Unknown") if doc else "Unknown",
            }
        enriched.append(a)
    return enriched


@router.put("/{appointment_id}/status")
async def update_appointment_status(
    appointment_id: str,
    data: UpdateAppointmentStatus,
    user=Depends(get_current_user),
):
    db = get_db()
    if not ObjectId.is_valid(appointment_id):
        raise HTTPException(status_code=400, detail="Invalid appointment ID")

    appt = await db.appointments.find_one({"_id": ObjectId(appointment_id)})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if appt.get("status") == data.status:
        return {"message": f"Appointment status is already {data.status}"}
    # Authorization: patient can only cancel their own; doctor can confirm/decline their own
    role = user["role"]
    if role == "patient" and appt["patientId"] != user["sub"]:
        raise HTTPException(status_code=403, detail="Not your appointment")
    if role == "doctor" and appt["doctorId"] != user["sub"]:
        raise HTTPException(status_code=403, detail="Not your appointment")
    if role == "patient" and data.status not in ("cancelled",):
        raise HTTPException(status_code=403, detail="Patients may only cancel appointments")
    if role == "doctor" and data.status not in ("confirmed", "declined"):
        raise HTTPException(status_code=403, detail="Doctors may only confirm or decline appointments")
    await db.appointments.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": {"status": data.status, "updatedAt": datetime.now(timezone.utc)}},
    )
    # Insert system message to chat thread
    chat_id = appt.get("chatId")
    if chat_id:
        status_text = "confirmed" if data.status == "confirmed" else "declined" if data.status == "declined" else "cancelled"
        system_text = f"Appointment {status_text}: {appt['date']} at {appt['timeSlot']}"
        sys_msg = {
            "chatId": chat_id,
            "senderId": "system",
            "role": "system",
            "originalText": system_text,
            "translatedText": None,
            "fileUrl": None,
            "fileType": None,
            "timestamp": datetime.now(timezone.utc),
            "read": False
        }
        await db.messages.insert_one(sys_msg)
        try:
            from services.websocket import manager
            sys_msg_serial = sys_msg.copy()
            sys_msg_serial["id"] = str(sys_msg_serial.pop("_id"))
            if hasattr(sys_msg_serial["timestamp"], "isoformat"):
                sys_msg_serial["timestamp"] = sys_msg_serial["timestamp"].replace(tzinfo=timezone.utc).isoformat()
            await manager.broadcast(chat_id, {"type": "message", "data": sys_msg_serial})
        except Exception:
            pass

    # Notify the other party
    from services.notification_service import notify_user
    if role == "doctor":
        # Notify patient
        doctor = await db.doctors.find_one({"_id": ObjectId(user["sub"])})
        dr_name = doctor.get("fullName", "Your doctor") if doctor else "Your doctor"
        status_label = "confirmed" if data.status == "confirmed" else "declined"
        await notify_user(
            db=db,
            user_id=appt["patientId"],
            notification_type="appointment",
            title=f"Appointment {status_label.title()}",
            body=f"Dr. {dr_name} has {status_label} your appointment on {appt['date']} at {appt['timeSlot']}. Please check the Second Opinion webpage for details.",
            metadata={"appointmentId": appointment_id},
        )
    elif role == "patient":
        # Notify doctor
        patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
        patient_name = patient.get("fullName", "Patient") if patient else "Patient"
        await notify_user(
            db=db,
            user_id=appt["doctorId"],
            notification_type="appointment",
            title="Appointment Cancelled",
            body=f"{patient_name} has cancelled the appointment on {appt['date']} at {appt['timeSlot']}. Please check the Second Opinion webpage for details.",
            metadata={"appointmentId": appointment_id},
        )

    return {"message": f"Appointment status updated to {data.status}"}
