import logging
import os
from datetime import datetime
from bson import ObjectId
from aiosmtplib import SMTP, SMTPException
from twilio.rest import Client

logger = logging.getLogger(__name__)

# -------------------------------------------------------------
# Helper: send e‑mail via SMTP (async)
# -------------------------------------------------------------
async def _send_email(to_addr: str, subject: str, body: str) -> None:
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    from_addr = os.getenv("SMTP_FROM", smtp_user)

    if not all([smtp_host, smtp_user, smtp_pass]):
        logger.warning("SMTP credentials not configured – falling back to log only")
        return

    message = f"""\
From: {from_addr}
To: {to_addr}
Subject: {subject}
Content-Type: text/plain; charset=\"utf-8\"
\n{body}
"""
    try:
        smtp = SMTP(hostname=smtp_host, port=smtp_port, start_tls=True)
        await smtp.connect()
        await smtp.login(smtp_user, smtp_pass)
        await smtp.sendmail(from_addr, [to_addr], message)
        await smtp.quit()
        logger.info(f"[Email] Sent to {to_addr}")
    except SMTPException as e:
        logger.error(f"SMTP send failed: {e}")

# -------------------------------------------------------------
# Helper: send WhatsApp via Twilio
# -------------------------------------------------------------
async def _send_whatsapp(to_number: str, body: str) -> None:
    account_sid = os.getenv("TWILIO_SID")
    auth_token = os.getenv("TWILIO_TOKEN")
    from_whatsapp = os.getenv("TWILIO_WHATSAPP_FROM")  # e.g. "whatsapp:+14155238886"

    if not all([account_sid, auth_token, from_whatsapp]):
        logger.warning("Twilio credentials not configured – falling back to log only")
        return
    try:
        client = Client(account_sid, auth_token)
        client.messages.create(body=body, from_=from_whatsapp, to=f"whatsapp:{to_number}")
        logger.info(f"[WhatsApp] Sent to {to_number}")
    except Exception as e:
        logger.error(f"Twilio send failed: {e}")

# -------------------------------------------------------------
# Core notification entry point
# -------------------------------------------------------------
async def notify_user(
    db,
    user_id: str,
    notification_type: str,
    title: str,
    body: str,
    metadata: dict = None,
):
    """Send a notification to a user (doctor or patient).
    Channels:
      • In‑app DB (MongoDB)
      • Email via SMTP (if env vars set)
      • WhatsApp via Twilio (if env vars set)
    """
    # 1️⃣ In‑app DB notification
    notif_doc = {
        "userId": user_id,
        "type": notification_type,
        "title": title,
        "body": body,
        "read": False,
        "createdAt": datetime.utcnow(),
        "metadata": metadata or {},
    }
    await db.notifications.insert_one(notif_doc)

    # 2️⃣ Resolve contact details
    email = None
    whatsapp_number = None
    if ObjectId.is_valid(user_id):
        patient = await db.patients.find_one({"_id": ObjectId(user_id)})
        if patient:
            email = patient.get("email")
            whatsapp_number = patient.get("whatsappNumber") or patient.get("phone")
        else:
            doctor = await db.doctors.find_one({"_id": ObjectId(user_id)})
            if doctor:
                email = doctor.get("email")
                whatsapp_number = doctor.get("whatsappNumber") or doctor.get("phone")

    # 3️⃣ Audit log file (kept for debugging)
    log_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "notifications_sent.log")

    # 4️⃣ Email channel (real if configured, else stub log)
    if email:
        await _send_email(email, title, body)
        try:
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(f"[{datetime.utcnow().isoformat()}] EMAIL to {email} | Title: {title} | Body: {body}\n")
        except Exception as e:
            logger.error(f"Failed to write email log: {e}")
    else:
        logger.debug("No email address found for user – skipping email channel")

    # 5️⃣ WhatsApp channel (real if configured, else stub log)
    if whatsapp_number:
        await _send_whatsapp(whatsapp_number, body)
        try:
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(f"[{datetime.utcnow().isoformat()}] WHATSAPP to {whatsapp_number} | Body: {body}\n")
        except Exception as e:
            logger.error(f"Failed to write WhatsApp log: {e}")
    else:
        logger.debug("No WhatsApp number found for user – skipping WhatsApp channel")
