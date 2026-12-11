from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from app.core.config import settings
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.services.storage_service import StorageService

router = APIRouter()
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}


@router.post("/upload", summary="Upload Image to Supabase Storage")
async def upload_image(
    file: UploadFile = File(...),
    bucket: str = Query(default=settings.STORAGE_BUCKET_CROPS),
    current_user: dict = Depends(get_current_user),
):
    if bucket not in settings.allowed_upload_buckets:
        raise HTTPException(status_code=400, detail="Invalid target storage bucket.")

    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_MIMES:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file must be a valid image format (JPEG, PNG, WebP).",
        )

    chunks = []
    total = 0
    while chunk := await file.read(65536):
        total += len(chunk)
        if total > settings.MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Uploaded file exceeds 5 MB limit.")
        chunks.append(chunk)

    content = b"".join(chunks)
    safe_name, public_url = StorageService.upload_image(
        content,
        bucket=bucket,
        user_jwt=current_user.get("raw_token"),
    )
    log_audit_event("storage_upload", current_user["id"], f"{bucket}/{safe_name}")
    return {
        "status": "success",
        "file_name": safe_name,
        "public_url": public_url,
        "uploaded_by": current_user.get("email"),
    }
