import io
import math
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from bson import ObjectId
from PIL import Image

from db.mongodb import get_db, get_fs
from utils.auth import decode_token, require_doctor

router = APIRouter(prefix="/highlights", tags=["highlights"])

bearer_scheme_opt = HTTPBearer(auto_error=False)

def get_optional_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme_opt)):
    if not credentials:
        return None
    try:
        return decode_token(credentials.credentials)
    except Exception:
        return None

class HighlightCreate(BaseModel):
    title: str
    summary: str
    content: str
    featuredImage: str
    additionalImages: Optional[List[str]] = []
    category: str
    status: str  # "draft" | "published"
    isFeatured: Optional[bool] = False

class HighlightUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    featuredImage: Optional[str] = None
    additionalImages: Optional[List[str]] = None
    category: Optional[str] = None
    status: Optional[str] = None
    isFeatured: Optional[bool] = None

def _serialize(doc: dict) -> dict:
    out = doc.copy()
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    for field in ("createdAt", "updatedAt", "publishDate"):
        if field in out and hasattr(out[field], "isoformat"):
            out[field] = out[field].isoformat()
    return out

def calculate_reading_time(content: str) -> int:
    words = len(content.split()) if content else 0
    return max(1, math.ceil(words / 200))

def optimize_image(image_bytes: bytes, max_width: int = 1200, quality: int = 80) -> tuple[bytes, str]:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            format_to_save = "WEBP"
            content_type = "image/webp"
        else:
            format_to_save = "JPEG"
            content_type = "image/jpeg"

        if img.width > max_width:
            w_percent = (max_width / float(img.width))
            h_size = int((float(img.height) * float(w_percent)))
            img = img.resize((max_width, h_size), Image.Resampling.LANCZOS)

        out_io = io.BytesIO()
        img.save(out_io, format=format_to_save, quality=quality, optimize=True)
        return out_io.getvalue(), content_type
    except Exception:
        return image_bytes, "application/octet-stream"

@router.post("/upload-image")
async def upload_highlight_image(
    file: UploadFile = File(...),
    user=Depends(require_doctor)
):
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image exceeds 10 MB limit")

    optimized_bytes, content_type = optimize_image(contents)

    fs = get_fs()
    file_id = await fs.upload_from_stream(
        file.filename or f"highlight_img",
        optimized_bytes,
        metadata={"contentType": content_type}
    )
    return {"imageUrl": f"/files/{str(file_id)}"}

@router.post("")
async def create_highlight(data: HighlightCreate, user=Depends(require_doctor)):
    db = get_db()
    
    if data.isFeatured:
        await db.highlights.update_many({}, {"$set": {"isFeatured": False}})

    now = datetime.now(timezone.utc)
    publish_date = now if data.status == "published" else None
    reading_time = calculate_reading_time(data.content)

    doc = {
        "title": data.title,
        "summary": data.summary,
        "content": data.content,
        "featuredImage": data.featuredImage,
        "additionalImages": data.additionalImages or [],
        "category": data.category,
        "status": data.status,
        "isFeatured": data.isFeatured,
        "readingTime": reading_time,
        "publishDate": publish_date,
        "createdAt": now,
        "updatedAt": now
    }

    result = await db.highlights.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return _serialize(doc)

@router.put("/{id}")
async def update_highlight(id: str, data: HighlightUpdate, user=Depends(require_doctor)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid highlight ID")

    db = get_db()
    existing = await db.highlights.find_one({"_id": ObjectId(id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Highlight not found")

    update_fields = {}
    now = datetime.now(timezone.utc)
    update_fields["updatedAt"] = now

    if data.title is not None:
        update_fields["title"] = data.title
    if data.summary is not None:
        update_fields["summary"] = data.summary
    if data.content is not None:
        update_fields["content"] = data.content
        update_fields["readingTime"] = calculate_reading_time(data.content)
    if data.featuredImage is not None:
        update_fields["featuredImage"] = data.featuredImage
    if data.additionalImages is not None:
        update_fields["additionalImages"] = data.additionalImages
    if data.category is not None:
        update_fields["category"] = data.category
    
    if data.status is not None:
        update_fields["status"] = data.status
        if data.status == "published" and existing.get("status") != "published":
            update_fields["publishDate"] = now

    if data.isFeatured is not None:
        update_fields["isFeatured"] = data.isFeatured
        if data.isFeatured:
            await db.highlights.update_many({}, {"$set": {"isFeatured": False}})

    await db.highlights.update_one({"_id": ObjectId(id)}, {"$set": update_fields})
    updated = await db.highlights.find_one({"_id": ObjectId(id)})
    return _serialize(updated)

@router.delete("/{id}")
async def delete_highlight(id: str, user=Depends(require_doctor)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid highlight ID")

    db = get_db()
    res = await db.highlights.delete_one({"_id": ObjectId(id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Highlight not found")
    return {"message": "Highlight deleted successfully"}

@router.get("")
async def list_highlights(
    search: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    sort: Optional[str] = "newest",
    token_user=Depends(get_optional_user)
):
    db = get_db()
    query = {}

    is_doctor = False
    if token_user and token_user.get("role") == "doctor":
        is_doctor = True

    if not is_doctor:
        query["status"] = "published"
    elif status:
        query["status"] = status

    if category:
        query["category"] = category

    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"summary": {"$regex": search, "$options": "i"}}
        ]

    sort_order = -1 if sort == "newest" else 1
    sort_field = "publishDate" if not is_doctor else "createdAt"

    cursor = db.highlights.find(query).sort(sort_field, sort_order)
    results = await cursor.to_list(length=100)
    return [_serialize(r) for r in results]

@router.get("/featured")
async def get_featured_highlight():
    db = get_db()
    featured = await db.highlights.find_one({"isFeatured": True, "status": "published"})
    if not featured:
        featured = await db.highlights.find_one({"status": "published"}, sort=[("publishDate", -1)])
    if not featured:
        raise HTTPException(status_code=404, detail="No featured highlights found")
    return _serialize(featured)



@router.get("/{id}")
async def get_highlight_detail(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid highlight ID")

    db = get_db()
    highlight = await db.highlights.find_one({"_id": ObjectId(id)})
    if not highlight:
        raise HTTPException(status_code=404, detail="Highlight not found")
    return _serialize(highlight)
