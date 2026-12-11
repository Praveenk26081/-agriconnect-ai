import io
import uuid
from fastapi import HTTPException
from PIL import Image, UnidentifiedImageError
from app.core.config import settings
from app.core.logging_config import logger
from app.core.supabase_client import get_supabase_user_client

Image.MAX_IMAGE_PIXELS = 25_000_000

ALLOWED_FORMAT_TO_EXT_MIME = {
    "JPEG": ("jpg", "image/jpeg"),
    "PNG": ("png", "image/png"),
    "WEBP": ("webp", "image/webp"),
}


class StorageService:
    @staticmethod
    def validate_and_sanitize_image(file_bytes: bytes) -> tuple[str, str]:
        """Verify image magic bytes and return safe (extension, mime_type)."""
        if not file_bytes or len(file_bytes) > settings.MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail=f"File size must be between 1 byte and {settings.MAX_UPLOAD_BYTES // (1024 * 1024)} MB.",
            )
        try:
            with Image.open(io.BytesIO(file_bytes)) as img:
                fmt = img.format
                if fmt not in ALLOWED_FORMAT_TO_EXT_MIME:
                    raise HTTPException(
                        status_code=400,
                        detail="Unsupported image format. Allowed: JPEG, PNG, WebP.",
                    )
                img.verify()
            return ALLOWED_FORMAT_TO_EXT_MIME[fmt]
        except HTTPException:
            raise
        except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError):
            raise HTTPException(status_code=400, detail="Invalid or corrupted image file.")

    @staticmethod
    def upload_image(
        file_bytes: bytes,
        bucket: str = settings.STORAGE_BUCKET_CROPS,
        user_jwt: str | None = None,
    ) -> tuple[str, str]:
        """
        Validate image bytes, verify bucket allowlist, and upload to Supabase Storage
        using the caller's JWT context. Fails explicitly instead of returning fallback URLs.
        """
        if bucket not in settings.allowed_upload_buckets:
            raise HTTPException(status_code=400, detail="Invalid target storage bucket.")

        ext, verified_mime = StorageService.validate_and_sanitize_image(file_bytes)
        safe_filename = f"{uuid.uuid4()}.{ext}"

        client = get_supabase_user_client(user_jwt)
        if client is None:
            raise HTTPException(
                status_code=503,
                detail="Storage service is not configured in this environment.",
            )

        try:
            client.storage.from_(bucket).upload(
                path=safe_filename,
                file=file_bytes,
                file_options={"content-type": verified_mime},
            )
            public_url = client.storage.from_(bucket).get_public_url(safe_filename)
            logger.info("Uploaded validated image %s to bucket '%s'", safe_filename, bucket)
            return safe_filename, public_url
        except Exception:
            logger.exception("Supabase storage upload failed for bucket '%s'", bucket)
            raise HTTPException(status_code=502, detail="Failed to upload image to storage.")
