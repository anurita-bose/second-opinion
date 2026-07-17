from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse, Response
from bson import ObjectId

from db.mongodb import get_db, get_fs

router = APIRouter(prefix="/files", tags=["files"])


@router.get("/{file_id}")
async def serve_file(file_id: str, request: Request):
    if not ObjectId.is_valid(file_id):
        raise HTTPException(status_code=400, detail="Invalid file ID")

    fs = get_fs()

    try:
        grid_out = await fs.open_download_stream(ObjectId(file_id))
        content_type = (
            grid_out.metadata.get("contentType", "application/octet-stream")
            if grid_out.metadata
            else "application/octet-stream"
        )
        file_length = grid_out.length  # total bytes stored in GridFS

        # Read all content (GridFS stores in chunks, this is efficient enough for audio)
        contents = await grid_out.read()

        # Support Range requests so browsers can seek audio
        range_header = request.headers.get("range")
        if range_header and range_header.startswith("bytes="):
            range_val = range_header[6:]
            start_str, _, end_str = range_val.partition("-")
            start = int(start_str) if start_str else 0
            end = int(end_str) if end_str else file_length - 1
            end = min(end, file_length - 1)
            chunk = contents[start: end + 1]
            headers = {
                "Content-Range": f"bytes {start}-{end}/{file_length}",
                "Accept-Ranges": "bytes",
                "Content-Length": str(len(chunk)),
                "Content-Type": content_type,
            }
            return Response(content=chunk, status_code=206, headers=headers)

        # Full file response
        headers = {
            "Accept-Ranges": "bytes",
            "Content-Length": str(file_length),
            "Cache-Control": "public, max-age=86400",
        }
        return Response(content=contents, media_type=content_type, headers=headers)

    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
