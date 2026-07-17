import os
import logging
from fastapi import APIRouter, Request, Response, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List
from services.notification_service import verify_whatsapp_credentials

logger = logging.getLogger("uvicorn.error")

router = APIRouter(prefix="/whatsapp", tags=["WhatsApp"])

VERIFY_TOKEN = os.getenv("WHATSAPP_VERIFY_TOKEN")


class WhatsAppMessage(BaseModel):
    id: str
    type: str
    from_: str = Field(..., alias="from")
    text: Optional[dict] = None
    timestamp: str
    interactive: Optional[dict] = None


class WhatsAppContact(BaseModel):
    profile: Optional[dict] = None
    wa_id: str


class WhatsAppValue(BaseModel):
    messaging_product: str
    metadata: dict
    contacts: List[WhatsAppContact]
    messages: List[WhatsAppMessage]
    statuses: Optional[List[dict]] = None


class WhatsAppEntry(BaseModel):
    id: str
    changes: List[dict]


class WhatsAppWebhookPayload(BaseModel):
    object: str
    entry: List[WhatsAppEntry]


@router.get("")
async def verify_webhook(
    hub_mode: str = Query(..., alias="hub.mode"),
    hub_challenge: str = Query(..., alias="hub.challenge"),
    hub_verify_token: str = Query(..., alias="hub.verify_token"),
):
    if hub_mode == "subscribe" and hub_verify_token == VERIFY_TOKEN:
        logger.info("WhatsApp webhook verified successfully")
        return Response(content=hub_challenge, media_type="text/plain")
    logger.warning("WhatsApp webhook verification failed")
    raise HTTPException(status_code=403, detail="Verification failed")


@router.post("")
async def receive_webhook(request: Request, payload: WhatsAppWebhookPayload):
    try:
        for entry in payload.entry:
            for change in entry.changes:
                value = change.get("value", {})
                
                if "messages" in value:
                    await handle_incoming_messages(value)
                
                if "statuses" in value:
                    await handle_status_updates(value)
        
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"WhatsApp webhook error: {e}")
        raise HTTPException(status_code=500, detail="Webhook processing failed")


async def handle_incoming_messages(value: dict):
    contacts = value.get("contacts", [])
    messages = value.get("messages", [])
    
    for contact in contacts:
        wa_id = contact.get("wa_id")
        profile = contact.get("profile", {})
        name = profile.get("name", "Unknown")
        
        for msg in messages:
            msg_id = msg.get("id")
            msg_type = msg.get("type")
            text_body = msg.get("text", {}).get("body", "") if msg_type == "text" else ""
            timestamp = msg.get("timestamp")
            
            logger.info(f"[WhatsApp] Incoming from {wa_id} ({name}): {text_body[:100]}")
            
            # TODO: Process incoming message
            # - Match wa_id to user in DB (patient or doctor)
            # - Create chat message if conversation exists
            # - Trigger notifications if doctor is offline
            # - Handle media (images, documents) if msg_type != "text"


async def handle_status_updates(value: dict):
    statuses = value.get("statuses", [])
    
    for status in statuses:
        msg_id = status.get("id")
        status_type = status.get("status")  # sent, delivered, read, failed
        timestamp = status.get("timestamp")
        recipient_id = status.get("recipient_id")
        
        logger.info(f"[WhatsApp] Status update: {msg_id} -> {status_type} for {recipient_id}")
        
        # TODO: Update message delivery status in DB
        # - Mark message as delivered/read
        # - Handle failed messages (log, retry, fallback to email)


@router.get("/verify-credentials")
async def check_credentials():
    result = await verify_whatsapp_credentials()
    return result