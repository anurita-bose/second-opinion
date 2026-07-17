from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi import WebSocket, WebSocketDisconnect
from bson import ObjectId
from datetime import datetime, timezone, timezone
from typing import Optional

from db.mongodb import get_db, get_fs
from models.chat import StartChat, SendMessage
from services.websocket import manager
from services.translation import translate_patient_to_english, translate_english_to_patient
from utils.auth import get_current_user, require_patient, require_doctor

router = APIRouter(prefix="/chat", tags=["chat"])

ALLOWED_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
    "image/webp",
    "audio/webm",
    "audio/ogg",
    "audio/wav",
    "audio/x-wav",
    "audio/mp3",
    "audio/mp4",
    "audio/mpeg",
    "audio/aac",
    "audio/x-m4a",
    "video/mp4",  # Safari records as video/mp4 for audio-only
}


def _serialize_message(msg: dict) -> dict:
    new_msg = msg.copy()
    if "_id" in new_msg:
        new_msg["id"] = str(new_msg.pop("_id"))
    # Convert datetime to ISO string for JSON serialisation
    if "timestamp" in new_msg and hasattr(new_msg["timestamp"], "isoformat"):
        ts = new_msg["timestamp"]
        # Ensure UTC timezone for consistent serialization
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        new_msg["timestamp"] = ts.isoformat()
    return new_msg


# ── REST Endpoints ────────────────────────────────────────────────────────────

@router.post("/start")
async def start_chat(data: StartChat, user=Depends(require_patient)):
    db = get_db()
    if not ObjectId.is_valid(data.doctorId):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")

    # Check if chat already exists
    existing = await db.chats.find_one({
        "patientId": user["sub"],
        "doctorId": data.doctorId
    })

    chat_doc = {
        "patientId": user["sub"],
        "doctorId": data.doctorId,
        "createdAt": datetime.now(timezone.utc),
        "lastMessageAt": datetime.now(timezone.utc)
    }
    if data.specialty is not None:
        chat_doc["specialty"] = data.specialty
    if data.hasInsurance is not None:
        chat_doc["hasInsurance"] = data.hasInsurance
    if data.insuranceCompany is not None:
        chat_doc["insuranceCompany"] = data.insuranceCompany

    if existing:
        update_fields = {
            "lastMessageAt": datetime.now(timezone.utc)
        }
        if data.specialty is not None:
            update_fields["specialty"] = data.specialty
        if data.hasInsurance is not None:
            update_fields["hasInsurance"] = data.hasInsurance
        if data.insuranceCompany is not None:
            update_fields["insuranceCompany"] = data.insuranceCompany
        await db.chats.update_one(
            {"_id": existing["_id"]},
            {"$set": update_fields}
        )
        return {"chatId": str(existing["_id"])}

    result = await db.chats.insert_one(chat_doc)

    # Notify doctor of new request
    from services.notification_service import notify_user
    patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
    patient_name = patient.get("fullName") if patient else "A patient"
    await notify_user(
        db=db,
        user_id=data.doctorId,
        notification_type="consultation",
        title="New Consultation Request",
        body=f"{patient_name} has requested a second opinion. Please check the Second Opinion webpage for details.",
        metadata={"chatId": str(result.inserted_id)}
    )

    return {"chatId": str(result.inserted_id)}


@router.post("/message")
async def send_message(data: SendMessage, user=Depends(get_current_user)):
    db = get_db()
    chat = await db.chats.find_one({"_id": ObjectId(data.chatId)})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    role = user["role"]
    original_text = data.content
    translated_text = None

    # Check if patient is asking for location
    is_location_request = False
    is_appointment_request = False
    LOCATION_LINK = "https://www.google.com/maps/dir//Second+Opinion+Heart+Clinic,+Shankar+Kunj,+Rashtrasevika+Laxmibai+Kelkar+Marg,+Sion+East,+Sion,+Mumbai,+Maharashtra+400022/@19.0358486,72.8579912,17z/data=!4m17!1m7!3m6!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2sSecond+Opinion+Heart+Clinic!8m2!3d19.0358486!4d72.8605661!16s%2Fg%2F11hczhrqp1!4m8!1m0!1m5!1m1!1s0x3be7cf2d1fc83777:0xc739b92e06b4ee50!2m2!1d72.8605692!2d19.0358482!3e3?hl=en-in&entry=ttu"
    if role == "patient":
        text_lower = original_text.lower()
        location_keywords = [
            "where is the clinic", "clinic address", "location please", "clinic location",
            "clinic location request", "location", "clinic", "address", "where are you",
            "hospital location", "where is", "maps", "directions", "navigate", "reach clinic",
            "how to reach", "how do i reach", "where do i go", "find the clinic",
            "पता", "क्लिनिक", "लोकेशन", "कहाँ", "कहां", "पत्ता",
            "क्लिनिकचा पत्ता", "ठिकाण",
        ]
        if any(kw in text_lower for kw in location_keywords):
            is_location_request = True

        appointment_keywords = [
            "book appointment", "schedule appointment", "appointment", "book a slot",
            "schedule a visit", "set appointment", "fix appointment", "make appointment",
            "appoint", "book visit", "reserve slot", "book slot", "schedule visit",
            "अपॉइंटमेंट", "मुलाकात", "भेट घेणे", "अपॉइन्टमेंट",
        ]
        if any(kw in text_lower for kw in appointment_keywords):
            is_appointment_request = True

    if role == "patient":
        # Get patient's preferred language
        patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
        patient_lang = patient.get("preferredLanguage", "English") if patient else "English"

        # Translate patient message → English for doctor
        if patient_lang != "English":
            translated_text = await translate_patient_to_english(original_text, patient_lang)

    elif role == "doctor":
        # Translate doctor reply → patient's preferred language
        patient = await db.patients.find_one({"_id": ObjectId(chat["patientId"])})
        patient_lang = patient.get("preferredLanguage", "English") if patient else "English"

        if patient_lang != "English":
            translated_text = await translate_english_to_patient(original_text, patient_lang)

    msg_doc = {
        "chatId": data.chatId,
        "senderId": user["sub"],
        "role": role,
        "originalText": original_text,
        "translatedText": translated_text,
        "fileUrl": None,
        "fileType": None,
        "timestamp": datetime.now(timezone.utc),
        "read": False
    }

    result = await db.messages.insert_one(msg_doc)
    await db.chats.update_one(
        {"_id": ObjectId(data.chatId)},
        {"$set": {"lastMessageAt": datetime.now(timezone.utc)}}
    )

    msg_doc["id"] = str(result.inserted_id)
    msg_doc.pop("_id", None)

    # Broadcast message via WebSocket
    await manager.broadcast(data.chatId, {"type": "message", "data": _serialize_message(msg_doc)})

    # Dispatch notifications
    from services.notification_service import notify_user
    if role == "patient":
        patient_name = patient.get("fullName") if patient else "Patient"
        await notify_user(
            db=db,
            user_id=chat["doctorId"],
            notification_type="message",
            title=f"New Message from {patient_name}",
            body=original_text[:100],
            metadata={"chatId": data.chatId}
        )
    elif role == "doctor":
        doctor = await db.doctors.find_one({"_id": ObjectId(user["sub"])})
        dr_name = doctor.get("fullName") if doctor else "Doctor"
        await notify_user(
            db=db,
            user_id=chat["patientId"],
            notification_type="message",
            title=f"New Message from Dr. {dr_name}",
            body=original_text[:100],
            metadata={"chatId": data.chatId}
        )

    # If it was a location request, automatically send the location card
    if is_location_request:
        loc_msg_doc = {
            "chatId": data.chatId,
            "senderId": "system",
            "role": "system",
            "originalText": f"__CLINIC_LOCATION__|{LOCATION_LINK}",
            "translatedText": None,
            "fileUrl": None,
            "fileType": None,
            "timestamp": datetime.now(timezone.utc),
            "read": False
        }
        loc_result = await db.messages.insert_one(loc_msg_doc)
        loc_msg_doc["id"] = str(loc_result.inserted_id)
        loc_msg_doc.pop("_id", None)
        await manager.broadcast(data.chatId, {"type": "message", "data": _serialize_message(loc_msg_doc)})

    # If it was an appointment request, send a booking card
    if is_appointment_request:
        appt_chat = await db.chats.find_one({"_id": ObjectId(data.chatId)})
        doctor_id_for_card = appt_chat.get("doctorId", "") if appt_chat else ""
        appt_msg_doc = {
            "chatId": data.chatId,
            "senderId": "system",
            "role": "system",
            "originalText": f"__BOOK_APPOINTMENT__|{doctor_id_for_card}",
            "translatedText": None,
            "fileUrl": None,
            "fileType": None,
            "timestamp": datetime.now(timezone.utc),
            "read": False
        }
        appt_result = await db.messages.insert_one(appt_msg_doc)
        appt_msg_doc["id"] = str(appt_result.inserted_id)
        appt_msg_doc.pop("_id", None)
        await manager.broadcast(data.chatId, {"type": "message", "data": _serialize_message(appt_msg_doc)})

    return _serialize_message(msg_doc)



# BUG-002 fix: /my-chats MUST be registered BEFORE /{chat_id}/messages
# to prevent FastAPI from matching "my-chats" as a chatId parameter
@router.get("/my-chats")
async def get_my_chats(user=Depends(get_current_user)):
    db = get_db()
    query = {}
    if user["role"] == "patient":
        query["patientId"] = user["sub"]
    elif user["role"] == "doctor":
        query["doctorId"] = user["sub"]

    chats = await db.chats.find(query).sort("lastMessageAt", -1).to_list(length=100)
    result = []
    for c in chats:
        c["id"] = str(c.pop("_id"))
        # Enrich with other party info
        if user["role"] == "patient":
            doctor = await db.doctors.find_one({"_id": ObjectId(c["doctorId"])})
            c["otherParty"] = {
                "name": doctor["fullName"] if doctor else "Unknown",
                "photo": doctor.get("profilePhotoUrl") if doctor else None,
                "specialization": doctor.get("specialization") if doctor else None
            }
        else:
            patient = await db.patients.find_one({"_id": ObjectId(c["patientId"])})
            c["otherParty"] = {
                "name": patient["fullName"] if patient else "Unknown",
                "photo": None
            }
        result.append(c)
    return result


@router.get("/{chat_id}/messages")
async def get_messages(chat_id: str, user=Depends(get_current_user)):
    db = get_db()
    messages = await db.messages.find({"chatId": chat_id}).sort("timestamp", 1).to_list(length=500)
    return [_serialize_message(m) for m in messages]


@router.post("/upload")
async def upload_file(
    chatId: str = Form(...),
    file: UploadFile = File(...),
    user=Depends(get_current_user)
):
    # Normalize content type — strip parameters like "; codecs=opus"
    raw_ct = (file.content_type or "").strip()
    content_type = raw_ct.split(";")[0].strip().lower() if raw_ct else ""

    # If browser sends empty content type, infer from filename extension
    if not content_type and file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()
        ext_map = {
            "webm": "audio/webm", "ogg": "audio/ogg", "wav": "audio/wav",
            "mp3": "audio/mpeg", "mp4": "audio/mp4", "m4a": "audio/mp4",
            "aac": "audio/aac", "pdf": "application/pdf",
            "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
            "webp": "image/webp",
        }
        content_type = ext_map.get(ext, "application/octet-stream")

    if content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{content_type}' is not allowed. Accepted: audio, PDF, images."
        )

    contents = await file.read()
    if len(contents) > 25 * 1024 * 1024:  # 25 MB limit
        raise HTTPException(status_code=400, detail="File exceeds 25 MB")

    fs = get_fs()
    db = get_db()

    file_id = await fs.upload_from_stream(
        file.filename or f"upload.{content_type.split('/')[-1]}",
        contents,
        metadata={"contentType": content_type, "chatId": chatId}
    )

    file_url = f"/files/{str(file_id)}"
    msg_doc = {
        "chatId": chatId,
        "senderId": user["sub"],
        "role": user["role"],
        "originalText": f"[File: {file.filename}]",
        "translatedText": None,
        "fileUrl": file_url,
        "fileType": content_type,  # use normalized type
        "timestamp": datetime.now(timezone.utc),
        "read": False
    }

    result = await db.messages.insert_one(msg_doc)
    await db.chats.update_one(
        {"_id": ObjectId(chatId)},
        {"$set": {"lastMessageAt": datetime.now(timezone.utc)}}
    )

    msg_doc["id"] = str(result.inserted_id)
    msg_doc.pop("_id", None)
    await manager.broadcast(chatId, {"type": "message", "data": _serialize_message(msg_doc)})

    # Dispatch notifications
    from services.notification_service import notify_user
    chat = await db.chats.find_one({"_id": ObjectId(chatId)})
    if chat:
        if user["role"] == "patient":
            patient = await db.patients.find_one({"_id": ObjectId(user["sub"])})
            patient_name = patient.get("fullName") if patient else "Patient"
            await notify_user(
                db=db,
                user_id=chat["doctorId"],
                notification_type="report",
                title="New Report Uploaded",
                body=f"{patient_name} uploaded {file.filename}.",
                metadata={"chatId": chatId}
            )
        elif user["role"] == "doctor":
            doctor = await db.doctors.find_one({"_id": ObjectId(user["sub"])})
            dr_name = doctor.get("fullName") if doctor else "Doctor"
            await notify_user(
                db=db,
                user_id=chat["patientId"],
                notification_type="report",
                title="New Report/Prescription",
                body=f"Dr. {dr_name} uploaded {file.filename}.",
                metadata={"chatId": chatId}
            )

    return msg_doc


@router.get("/escalate/{chat_id}")
async def manual_escalate(chat_id: str, user=Depends(get_current_user)):
    db = get_db()
    from services.escalation import run_escalation_check
    await run_escalation_check(db)
    return {"message": "Escalation check triggered"}



# ── WebSocket ─────────────────────────────────────────────────────────────────

@router.websocket("/ws/{chat_id}")
async def websocket_endpoint(websocket: WebSocket, chat_id: str):
    await manager.connect(chat_id, websocket)
    try:
        while True:
            # Keep connection alive; messages sent via REST → broadcast here
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(chat_id, websocket)
