import logging
import os
import re
import json
import smtplib
from datetime import datetime
from pathlib import Path
from bson import ObjectId
import httpx
from dotenv import load_dotenv
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Always load backend/.env regardless of process working directory.
# override=True so an edited .env wins over stale values inherited from a
# parent process (e.g. uvicorn's reloader), which otherwise keeps old tokens.
_BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_DIR / ".env", override=True)

logger = logging.getLogger("uvicorn.error")

GRAPH_API_VERSION = os.getenv("WHATSAPP_API_VERSION", "v20.0")

# Meta error codes that mean a plain-text retry will not help
_TEMPLATE_REQUIRED_CODES = {131047, 131051, 132015, 132016}


def normalize_phone_number(raw: str, default_cc: str = "91") -> str:
    """Normalize a phone number to digits-only E.164 format required by Meta API."""
    if not raw:
        raise ValueError("Phone number is empty")

    digits = re.sub(r"\D", "", raw)

    if digits.startswith("0"):
        digits = digits[1:]

    if len(digits) == 10:
        digits = default_cc + digits

    if not (11 <= len(digits) <= 15):
        raise ValueError(
            f"Normalized phone number '{digits}' has {len(digits)} digits - "
            f"expected 11-15. Raw input was: '{raw}'"
        )

    return digits
def get_whatsapp_token() -> str:
    return os.getenv("WHATSAPP_TOKEN") or os.getenv("WHATSAPP_PERMANENT_TOKEN") or ""

def get_whatsapp_phone_id() -> str:
    return os.getenv("WHATSAPP_PHONE_ID") or os.getenv("WHATSAPP_PHONE_NUMBER_ID") or ""

def _whatsapp_configured() -> bool:
    return bool(get_whatsapp_token() and get_whatsapp_phone_id())

def _email_configured() -> bool:
    return bool(os.getenv("SMTP_HOST") and (os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME")) and (os.getenv("SMTP_PASSWORD") or os.getenv("SMTP_PASS")))


async def send_email(to_email: str, subject: str, body: str) -> tuple[bool, str]:
    """Send an email via SMTP.
    
    Returns (sent, error_detail). error_detail is empty on success.
    """
    if not _email_configured():
        logger.warning("SMTP credentials not configured - skipping email send")
        return False, "SMTP credentials not configured"
    
    try:
        smtp_host = os.getenv("SMTP_HOST")
        smtp_port = int(os.getenv("SMTP_PORT", "587"))
        smtp_user = os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME")
        smtp_password = os.getenv("SMTP_PASSWORD") or os.getenv("SMTP_PASS")
        smtp_from = os.getenv("SMTP_FROM", smtp_user)
        
        msg = MIMEMultipart()
        msg["From"] = smtp_from
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "html"))
        
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        
        logger.info(f"[Email] Sent to {to_email}: {subject}")
        return True, ""
    except Exception as e:
        logger.error(f"Email send failed for {to_email}: {e}")
        return False, str(e)


def _build_template_payload(to_number: str, title: str, body: str) -> dict:
    template_name = os.getenv("WHATSAPP_TEMPLATE_NAME", "hello_world").strip()
    template_lang = os.getenv("WHATSAPP_TEMPLATE_LANG", "en_US").strip()
    message_text = f"{title}\n\n{body}".strip() if title else body

    payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "template",
        "template": {
            "name": template_name,
            "language": {"code": template_lang},
        },
    }

    if template_name != "hello_world":
        param_count = int(os.getenv("WHATSAPP_TEMPLATE_PARAM_COUNT", "1"))
        if param_count >= 2:
            parameters = [
                {"type": "text", "text": (title or "Notification")[:256]},
                {"type": "text", "text": body[:900]},
            ]
        else:
            parameters = [{"type": "text", "text": message_text[:1024]}]

        payload["template"]["components"] = [
            {"type": "body", "parameters": parameters}
        ]

    return payload


def _parse_meta_error(response_text: str) -> str:
    try:
        data = json.loads(response_text)
        err = data.get("error", {})
        code = err.get("code")
        message = err.get("message", response_text)
        if code == 190:
            return (
                "WhatsApp token is invalid or expired. "
                "Generate a new permanent token in Meta Business Suite "
                "(System Users -> Generate token with whatsapp_business_messaging)."
            )
        if code == 132001:
            return (
                "WhatsApp template language mismatch. "
                "Set WHATSAPP_TEMPLATE_LANG=en_US for the hello_world template."
            )
        if code in _TEMPLATE_REQUIRED_CODES:
            return (
                "WhatsApp requires an approved message template for outbound alerts. "
                "Set WHATSAPP_TEMPLATE_NAME in backend/.env to your approved template."
            )
        if code == 131030:
            return (
                "Recipient phone is not on the Meta WhatsApp test allow-list. "
                "Add the number under Meta Developer Console -> WhatsApp -> API Setup."
            )
        return f"Meta API error {code}: {message}"
    except Exception:
        return response_text


async def verify_whatsapp_credentials() -> dict:
    """Check whether Meta WhatsApp credentials are present and valid."""
    token = get_whatsapp_token()
    phone_id = get_whatsapp_phone_id()

    if not token or not phone_id:
        return {
            "configured": False,
            "valid": False,
            "message": "Set WHATSAPP_TOKEN and WHATSAPP_PHONE_ID in backend/.env",
        }

    url = f"https://graph.facebook.com/{GRAPH_API_VERSION}/{phone_id}"
    headers = {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                data = response.json()
                return {
                    "configured": True,
                    "valid": True,
                    "phone_id": phone_id,
                    "display_number": data.get("display_phone_number"),
                    "verified_name": data.get("verified_name"),
                    "template": os.getenv("WHATSAPP_TEMPLATE_NAME", "hello_world"),
                    "message": "WhatsApp credentials are valid",
                }

            detail = _parse_meta_error(response.text)
            return {
                "configured": True,
                "valid": False,
                "phone_id": phone_id,
                "status_code": response.status_code,
                "message": detail,
            }
        except Exception as e:
            return {
                "configured": True,
                "valid": False,
                "phone_id": phone_id,
                "message": f"WhatsApp credential check failed: {e}",
            }


async def _post_whatsapp_message(client: httpx.AsyncClient, payload: dict) -> httpx.Response:
    token = get_whatsapp_token()
    phone_id = get_whatsapp_phone_id()
    url = f"https://graph.facebook.com/{GRAPH_API_VERSION}/{phone_id}/messages"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    return await client.post(url, json=payload, headers=headers, timeout=10)


async def _send_whatsapp_cloud(to_number_raw: str, body: str, title: str = "") -> tuple[bool, str]:
    """Send a WhatsApp notification via Meta Cloud API.

    Returns (sent, error_detail). error_detail is empty on success.
    """
    if not _whatsapp_configured():
        logger.warning("WhatsApp Cloud API credentials not configured - skipping send")
        return False, "WhatsApp credentials not configured"

    try:
        to_number = normalize_phone_number(to_number_raw)
    except ValueError as e:
        logger.error(f"Phone normalization failed - skipping WhatsApp send: {e}")
        return False, f"Invalid phone number: {e}"

    message_text = f"*{title}*\n{body}".strip() if title else body
    text_payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "text",
        "text": {"body": message_text[:4096]},
    }
    template_payload = _build_template_payload(to_number, title, body)

    async with httpx.AsyncClient() as client:
        try:
            # Try template first (most reliable for sandbox/delivery outside 24h window)
            response = await _post_whatsapp_message(client, template_payload)
            logger.info(f"[WhatsApp] Template response {response.status_code}: {response.text}")
            if response.is_success:
                logger.info(f"[WhatsApp] Sent template to {to_number}")
                return True, ""

            template_error = _parse_meta_error(response.text)
            logger.warning(f"WhatsApp template failed for {to_number}: {template_error}")

            # Fallback to plain text
            text_response = await _post_whatsapp_message(client, text_payload)
            logger.info(f"[WhatsApp] Text response {text_response.status_code}: {text_response.text}")
            if text_response.is_success:
                logger.info(f"[WhatsApp] Sent plain text to {to_number}")
                return True, ""

            text_error = _parse_meta_error(text_response.text)
            logger.error(f"WhatsApp text send failed for {to_number}: {text_error}")
            return False, f"template: {template_error} | text: {text_error}"
        except Exception as e:
            logger.error(f"WhatsApp send failed for {to_number}: {e}")
            return False, str(e)


async def notify_user(
    db,
    user_id: str,
    notification_type: str,
    title: str,
    body: str,
    metadata: dict = None,
):
    """Store an in-app notification. WhatsApp is sent ONLY for the initial
    appointment booking (notification_type='consultation'), and only once per
    chat (deduped via the notifications_sent.log file)."""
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

    # Enrich the body with structured layout for WhatsApp notifications if possible
    if notification_type == "consultation":
        chat_id = (metadata or {}).get("chatId")
        if chat_id and ObjectId.is_valid(chat_id):
            chat = await db.chats.find_one({"_id": ObjectId(chat_id)})
            if chat:
                patient_id = chat.get("patientId")
                if patient_id and ObjectId.is_valid(patient_id):
                    patient = await db.patients.find_one({"_id": ObjectId(patient_id)})
                    if patient:
                        p_name = patient.get("fullName") or "Not Provided"
                        p_age = patient.get("age") or "Not Provided"
                        p_gender = patient.get("gender") or "Not Provided"
                        p_phone = patient.get("phone") or "Not Provided"
                        p_whatsapp = patient.get("whatsappNumber") or "Not Provided"
                        p_email = patient.get("email") or "Not Provided"
                        p_history = patient.get("medicalHistory") or "Not Provided"
                        
                        specialty = chat.get("specialty") or "Not Provided"
                        has_insurance = chat.get("hasInsurance") or "Not Provided"
                        ins_company = chat.get("insuranceCompany") or "Not Applicable"
                        
                        body = (
                            f"PATIENT INFORMATION\n"
                            f"Name: {p_name}\n"
                            f"Age/Gender: {p_age} / {p_gender}\n"
                            f"Mobile: {p_phone}\n"
                            f"WhatsApp: {p_whatsapp}\n"
                            f"Email: {p_email}\n\n"
                            f"CONSULTATION DETAILS\n"
                            f"Specialty: {specialty}\n\n"
                            f"INSURANCE INFORMATION\n"
                            f"Has Insurance: {has_insurance}\n"
                            f"Company: {ins_company}\n\n"
                            f"MEDICAL HISTORY\n"
                            f"History: {p_history}\n\n"
                            f"Please check the Second Opinion webpage for details."
                        )
    elif notification_type == "appointment":
        appt_id = (metadata or {}).get("appointmentId")
        if appt_id and ObjectId.is_valid(appt_id):
            appt = await db.appointments.find_one({"_id": ObjectId(appt_id)})
            if appt:
                patient_id = appt.get("patientId")
                if patient_id and ObjectId.is_valid(patient_id):
                    patient = await db.patients.find_one({"_id": ObjectId(patient_id)})
                    if patient:
                        p_name = patient.get("fullName") or "Not Provided"
                        p_age = patient.get("age") or "Not Provided"
                        p_gender = patient.get("gender") or "Not Provided"
                        p_phone = patient.get("phone") or "Not Provided"
                        p_whatsapp = patient.get("whatsappNumber") or "Not Provided"
                        p_email = patient.get("email") or "Not Provided"
                        p_history = patient.get("medicalHistory") or "Not Provided"
                        
                        a_date = appt.get("date") or "Not Provided"
                        a_time = appt.get("timeSlot") or "Not Provided"
                        a_reason = appt.get("reason") or "Not Provided"
                        
                        has_insurance = appt.get("hasInsurance") or "Not Provided"
                        ins_company = appt.get("insuranceCompany") or "Not Applicable"
                        
                        body = (
                            f"PATIENT INFORMATION\n"
                            f"Name: {p_name}\n"
                            f"Age/Gender: {p_age} / {p_gender}\n"
                            f"Mobile: {p_phone}\n"
                            f"WhatsApp: {p_whatsapp}\n"
                            f"Email: {p_email}\n\n"
                            f"APPOINTMENT DETAILS\n"
                            f"Date: {a_date}\n"
                            f"Time Slot: {a_time}\n"
                            f"Reason: {a_reason}\n\n"
                            f"INSURANCE INFORMATION\n"
                            f"Has Insurance: {has_insurance}\n"
                            f"Company: {ins_company}\n\n"
                            f"MEDICAL HISTORY\n"
                            f"History: {p_history}\n\n"
                            f"Please check the Second Opinion webpage for details."
                        )

    # Only send WhatsApp for the initial consultation booking or appointments — never for messages or reports,
    # except when it is the detailed second opinion request message.
    is_request_details = notification_type == "message" and (
        "NEW SECOND OPINION REQUEST" in body or "New Second Opinion Request" in body
    )
    if notification_type not in ("consultation", "appointment") and not is_request_details:
        return

    # Dedup: check if we already sent a WhatsApp for this chatId (only for consultations)
    log_file = _BACKEND_DIR / "notifications_sent.log"
    chat_id = (metadata or {}).get("chatId", "")
    if notification_type == "consultation" and chat_id:
        try:
            if log_file.exists():
                content = log_file.read_text(encoding="utf-8")
                dedup_key = f"BOOKING_WHATSAPP_SENT chatId={chat_id}"
                if dedup_key in content:
                    logger.info(f"[WhatsApp] Skipping duplicate booking notification for chatId={chat_id}")
                    return
        except Exception as e:
            logger.error(f"Failed to read dedup log: {e}")

    whatsapp_number = None
    user_key = str(user_id)
    if ObjectId.is_valid(user_key):
        patient = await db.patients.find_one({"_id": ObjectId(user_key)})
        if patient:
            whatsapp_number = patient.get("whatsappNumber") or patient.get("phone")
        else:
            doctor = await db.doctors.find_one({"_id": ObjectId(user_key)})
            if doctor:
                whatsapp_number = doctor.get("whatsappNumber") or doctor.get("phone")

    if whatsapp_number:
        sent, error_detail = await _send_whatsapp_cloud(whatsapp_number, body, title=title)
        try:
            status = "SENT" if sent else f"FAILED ({error_detail})"
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(
                    f"[{datetime.utcnow().isoformat()}] {status} WHATSAPP to "
                    f"{whatsapp_number} | Title: {title} | Body: {body}\n"
                )
                if sent and chat_id:
                    # Write dedup sentinel so we never send twice for this booking
                    f.write(f"BOOKING_WHATSAPP_SENT chatId={chat_id}\n")
        except Exception as e:
            logger.error(f"Failed to write WhatsApp log: {e}")
    else:
        logger.warning(f"No WhatsApp number found for user {user_id} - skipping WhatsApp channel")

