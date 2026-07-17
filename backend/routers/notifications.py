from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime
from db.mongodb import get_db
from utils.auth import get_current_user
from typing import List

router = APIRouter(prefix="/notifications", tags=["notifications"])

@router.get("")
async def get_notifications(user=Depends(get_current_user)):
    db = get_db()
    cursor = db.notifications.find({"userId": user["sub"]}).sort("createdAt", -1).limit(50)
    results = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        results.append(doc)
    return results

@router.post("/read-all")
async def read_all_notifications(user=Depends(get_current_user)):
    db = get_db()
    await db.notifications.update_many(
        {"userId": user["sub"], "read": False},
        {"$set": {"read": True}}
    )
    return {"status": "ok"}

@router.post("/{notification_id}/read")
async def read_notification(notification_id: str, user=Depends(get_current_user)):
    db = get_db()
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID")
    
    result = await db.notifications.update_one(
        {"_id": ObjectId(notification_id), "userId": user["sub"]},
        {"$set": {"read": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"status": "ok"}

@router.delete("/clear")
async def clear_notifications(user=Depends(get_current_user)):
    db = get_db()
    await db.notifications.delete_many({"userId": user["sub"]})
    return {"status": "ok"}

@router.get("/whatsapp-status")
async def whatsapp_status():
    from services.notification_service import verify_whatsapp_credentials
    return await verify_whatsapp_credentials()


@router.post("/test-whatsapp")
async def test_whatsapp(to_number: str, message: str, title: str = "Second Opinion Test"):
    from services.notification_service import _send_whatsapp_cloud, verify_whatsapp_credentials

    creds = await verify_whatsapp_credentials()
    if not creds.get("valid"):
        raise HTTPException(
            status_code=503,
            detail=creds.get("message", "WhatsApp credentials are not valid"),
        )

    sent, error_detail = await _send_whatsapp_cloud(to_number, message, title=title)
    if not sent:
        raise HTTPException(
            status_code=502,
            detail=error_detail or "WhatsApp message could not be delivered",
        )
    return {"status": "sent", "to": to_number, "title": title, "message": message}
