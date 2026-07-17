import os
from datetime import datetime, timedelta
from bson import ObjectId
from dotenv import load_dotenv

load_dotenv()

RECEPTIONIST_PHONE = os.getenv("RECEPTIONIST_PHONE", "+91XXXXXXXXXX")
RECEPTIONIST_EMAIL = os.getenv("RECEPTIONIST_EMAIL", "reception@hospital.com")
ESCALATION_HOURS = 24


async def run_escalation_check(db):
    """
    Hourly cron: check all open chats for 24-hour doctor silence.
    If doctor hasn't replied in 24h → try to reassign to another available doctor.
    If no doctors available → insert receptionist fallback system message.
    """
    print(f"[{datetime.utcnow()}] Running escalation check...")
    cutoff = datetime.utcnow() - timedelta(hours=ESCALATION_HOURS)

    # Find chats with no doctor reply in 24h
    chats = await db.chats.find({"lastMessageAt": {"$lt": cutoff}}).to_list(length=200)

    for chat in chats:
        chat_id = chat["_id"]

        # Check if there's already a recent system message about escalation
        recent_system = await db.messages.find_one({
            "chatId": str(chat_id),
            "role": "system",
            "timestamp": {"$gt": cutoff}
        })
        if recent_system:
            continue

        current_doctor_id = chat.get("doctorId")

        # Check last doctor message
        last_doctor_msg = await db.messages.find_one(
            {"chatId": str(chat_id), "role": "doctor"},
            sort=[("timestamp", -1)]
        )

        needs_escalation = (
            last_doctor_msg is None or
            last_doctor_msg["timestamp"] < cutoff
        )

        if not needs_escalation:
            continue

        # Try to find another available doctor
        exclude_filter = None
        if current_doctor_id and ObjectId.is_valid(current_doctor_id):
            exclude_filter = ObjectId(current_doctor_id)
            
        query = {"availabilityStatus": True}
        if exclude_filter:
            query["_id"] = {"$ne": exclude_filter}
            
        available_doctor = await db.doctors.find_one(query)

        if available_doctor:
            new_doctor_id = str(available_doctor["_id"])
            await db.chats.update_one(
                {"_id": chat_id},
                {"$set": {"doctorId": new_doctor_id}}
            )
            await db.escalations.insert_one({
                "chatId": str(chat_id),
                "escalatedAt": datetime.utcnow(),
                "previousDoctorId": current_doctor_id,
                "newDoctorId": new_doctor_id,
                "reason": "24h no response"
            })
            await db.messages.insert_one({
                "chatId": str(chat_id),
                "senderId": "system",
                "role": "system",
                "originalText": f"Your chat has been reassigned to Dr. {available_doctor['fullName']}.",
                "translatedText": None,
                "fileUrl": None,
                "fileType": None,
                "timestamp": datetime.utcnow(),
                "read": False
            })

            # Notify patient & doctor
            from services.notification_service import notify_user
            await notify_user(
                db=db,
                user_id=chat["patientId"],
                notification_type="consultation",
                title="Consultation Reassigned",
                body=f"Your consultation has been reassigned to Dr. {available_doctor['fullName']} due to inactivity.",
                metadata={"chatId": str(chat_id)}
            )
            await notify_user(
                db=db,
                user_id=new_doctor_id,
                notification_type="consultation",
                title="New Consultation Assigned (Escalation)",
                body="A patient's consultation has been escalated and assigned to you.",
                metadata={"chatId": str(chat_id)}
            )
        else:
            # No doctor available — show receptionist card
            await db.messages.insert_one({
                "chatId": str(chat_id),
                "senderId": "system",
                "role": "system",
                "originalText": (
                    f"__RECEPTIONIST_CARD__|{RECEPTIONIST_PHONE}|{RECEPTIONIST_EMAIL}"
                ),
                "translatedText": None,
                "fileUrl": None,
                "fileType": None,
                "timestamp": datetime.utcnow(),
                "read": False
            })

            # Notify patient
            from services.notification_service import notify_user
            await notify_user(
                db=db,
                user_id=chat["patientId"],
                notification_type="alert",
                title="Consultation Escalated",
                body="No doctors are available. Please contact our receptionist.",
                metadata={"chatId": str(chat_id)}
            )

    print(f"[{datetime.utcnow()}] Escalation check complete")
