import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from dotenv import load_dotenv
from pathlib import Path

# Import DB utilities using absolute import
from db.mongodb import connect_db, close_db, get_db

from routers import auth, doctors, chat, files, notifications, whatsapp, appointments, highlights
from services.escalation import run_escalation_check

load_dotenv(Path(__file__).resolve().parent / ".env")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

scheduler = AsyncIOScheduler()


async def send_appointment_reminders():
    """Send a one-time WhatsApp reminder to the doctor for each consultation
    that was booked approximately 24 hours ago (i.e., the follow-up/appointment
    is due tomorrow). Uses a DB sentinel to prevent duplicate reminders."""
    try:
        db = get_db()
    except Exception:
        return  # DB not ready

    from services.notification_service import _send_whatsapp_cloud
    from bson import ObjectId

    now = datetime.utcnow()
    window_start = now - timedelta(hours=25)
    window_end = now - timedelta(hours=23)

    # Find chats created in the 23–25h window that haven't had a reminder sent
    cursor = db.chats.find({
        "createdAt": {"$gte": window_start, "$lte": window_end},
        "doctorReminderSentAt": {"$exists": False},
    })
    async for chat in cursor:
        chat_id = str(chat["_id"])
        doctor_id = chat.get("doctorId")
        patient_id = chat.get("patientId")
        if not doctor_id:
            continue

        # Fetch doctor and patient details
        doctor = await db.doctors.find_one({"_id": ObjectId(doctor_id)}) if ObjectId.is_valid(doctor_id) else None
        patient = await db.patients.find_one({"_id": ObjectId(patient_id)}) if patient_id and ObjectId.is_valid(patient_id) else None
        if not doctor:
            continue

        dr_whatsapp = doctor.get("whatsappNumber") or doctor.get("phone")
        patient_name = patient.get("fullName", "Your patient") if patient else "Your patient"
        consult_date = chat["createdAt"].strftime("%d %b %Y")
        consult_time = chat["createdAt"].strftime("%I:%M %p UTC")

        reminder_body = (
            f"*Second Opinion — Appointment Reminder*\n\n"
            f"*Patient:* {patient_name}\n"
            f"*Consultation Date:* {consult_date}\n"
            f"*Consultation Time:* {consult_time}\n"
            f"*Chat ID:* {chat_id[-6:]}\n\n"
            f"Please review the patient's case and prepare your second opinion. "
            f"Please check the Second Opinion webpage for details."
        )

        if dr_whatsapp:
            await _send_whatsapp_cloud(dr_whatsapp, reminder_body, title="Appointment Reminder")

        # Mark reminder as sent to prevent duplicates
        await db.chats.update_one(
            {"_id": chat["_id"]},
            {"$set": {"doctorReminderSentAt": now}}
        )


async def send_booked_appointment_reminders():
    """Check the appointments collection and send a WhatsApp reminder to the doctor
    24 hours before each confirmed/pending appointment that hasn't been reminded yet."""
    try:
        db = get_db()
    except Exception:
        return

    from services.notification_service import _send_whatsapp_cloud
    from bson import ObjectId
    from datetime import timedelta

    now = datetime.utcnow()
    # Window: appointments occurring between 23h and 25h from now
    window_start = now + timedelta(hours=23)
    window_end = now + timedelta(hours=25)

    cursor = db.appointments.find({
        "appointmentDatetime": {"$gte": window_start, "$lte": window_end},
        "status": {"$in": ["pending", "confirmed"]},
        "reminderSent": {"$ne": True},
    })
    async for appt in cursor:
        doctor_id = appt.get("doctorId")
        patient_id = appt.get("patientId")
        if not doctor_id:
            continue

        doctor = await db.doctors.find_one({"_id": ObjectId(doctor_id)}) if ObjectId.is_valid(doctor_id) else None
        patient = await db.patients.find_one({"_id": ObjectId(patient_id)}) if patient_id and ObjectId.is_valid(patient_id) else None
        if not doctor:
            continue

        dr_whatsapp = doctor.get("whatsappNumber") or doctor.get("phone")
        patient_name = patient.get("fullName", "Your patient") if patient else "Your patient"
        appt_date = appt.get("date", "")
        appt_time = appt.get("timeSlot", "")
        reason = appt.get("reason", "")

        reminder_body = (
            f"*Second Opinion — Appointment Reminder*\n\n"
            f"*Patient:* {patient_name}\n"
            f"*Date:* {appt_date}\n"
            f"*Time:* {appt_time}\n"
        )
        if reason:
            reminder_body += f"*Reason:* {reason}\n"
        reminder_body += (
            f"\nYou have an appointment scheduled for tomorrow. "
            f"Please check the Second Opinion webpage for details."
        )

        if dr_whatsapp:
            await _send_whatsapp_cloud(dr_whatsapp, reminder_body, title="Appointment Reminder")

        # Mark as reminded
        await db.appointments.update_one(
            {"_id": appt["_id"]},
            {"$set": {"reminderSent": True, "reminderSentAt": now}}
        )



@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_db()

    # Seed Dr. Ajay Mahajan if no doctor exists
    db = get_db()
    count = await db.doctors.count_documents({})
    if count == 0:
        import bcrypt
        from bson import ObjectId
        from datetime import datetime
        hashed = bcrypt.hashpw("password123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        await db.doctors.insert_one({
            "_id": ObjectId("60d5ecb8e96e2a222853de81"),
            "fullName": "Ajay Mahajan",
            "email": "ajay.mahajan@secondopinion.com",
            "passwordHash": hashed,
            "phone": "+91 9876543210",
            "specialization": "Interventional Cardiology",
            "yearsOfExperience": 25,
            "hospitalAffiliation": "KEM Hospital, Mumbai",
            "languagesSpoken": ["English", "Hindi", "Marathi"],
            "licenseNumber": "MCI-12345",
            "profilePhotoUrl": None,
            "availabilityStatus": True,
            "createdAt": datetime.utcnow()
        })
        print("Seeded Dr. Ajay Mahajan in database")

    scheduler.add_job(
        run_escalation_check,
        "interval",
        kwargs={"db": get_db()},
        hours=1,
        id="escalation_check",
        misfire_grace_time=300
    )
    # Legacy chat-based reminder: runs daily at 08:00 IST (02:30 UTC)
    scheduler.add_job(
        send_appointment_reminders,
        "cron",
        hour=2,
        minute=30,
        id="appointment_reminders",
        misfire_grace_time=3600,
        replace_existing=True,
    )
    # Booked-appointment reminder: fires daily at 08:00 IST (02:30 UTC)
    # Sends a WhatsApp message to the doctor 24 h before each confirmed appointment
    scheduler.add_job(
        send_booked_appointment_reminders,
        "cron",
        hour=2,
        minute=35,
        id="booked_appointment_reminders",
        misfire_grace_time=3600,
        replace_existing=True,
    )
    scheduler.start()

    from services.notification_service import verify_whatsapp_credentials
    whatsapp_status = await verify_whatsapp_credentials()
    if whatsapp_status.get("valid"):
        print(f"WhatsApp ready ({whatsapp_status.get('display_number', whatsapp_status.get('phone_id'))})")
    elif whatsapp_status.get("configured"):
        print(f"WhatsApp NOT ready: {whatsapp_status.get('message')}")
    else:
        print("WhatsApp credentials not configured")

    print("Second Opinion API started")
    yield
    # Shutdown
    scheduler.shutdown()
    await close_db()

app = FastAPI(
    title="Second Opinion API",
    description="Full-stack second opinion platform with real-time chat, AI translation, and file sharing",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(chat.router)
app.include_router(files.router)
app.include_router(notifications.router)
app.include_router(whatsapp.router)
app.include_router(appointments.router)
app.include_router(highlights.router)

@app.get("/")
async def root():
    return {"message": "Second Opinion API is running", "docs": "/docs"}

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

