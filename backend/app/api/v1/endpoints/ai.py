from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from app.core.config import settings
from app.core.security import get_current_user
from app.models.schemas import CropRecommendationRequest, YieldPredictionRequest
from app.services.ai_service import AIService
from app.services.storage_service import StorageService

router = APIRouter()
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}


@router.post("/diagnose", summary="Run OpenCV & MobileNetV3 Crop Disease Diagnosis")
async def diagnose_crop_disease(
    file: UploadFile = File(...),
    crop_hint: Optional[str] = Form("auto", max_length=40),
    current_user: dict = Depends(get_current_user),
):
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
            raise HTTPException(status_code=413, detail="Uploaded image exceeds 5 MB limit.")
        chunks.append(chunk)

    contents = b"".join(chunks)
    StorageService.validate_and_sanitize_image(contents)
    result = AIService.analyze_crop_disease(contents, crop_hint=crop_hint or "auto")
    return result


@router.post("/recommend-crop", summary="Get AI Agronomic Crop Recommendations")
def recommend_crop(
    payload: CropRecommendationRequest,
    current_user: dict = Depends(get_current_user),
):
    result = AIService.recommend_crop(
        n=payload.nitrogen,
        p=payload.phosphorus,
        k=payload.potassium,
        ph=payload.ph_level,
        rainfall=payload.rainfall_mm,
        temp=payload.temperature_c,
    )
    return {"status": "success", "recommendations": result}


@router.post("/predict-yield", summary="Predict Harvest Crop Yield with AI")
def predict_yield(
    payload: YieldPredictionRequest,
    current_user: dict = Depends(get_current_user),
):
    result = AIService.predict_yield(
        crop_name=payload.crop_name,
        area_acres=payload.area_acres,
        fertilizer_kg=payload.fertilizer_used_kg,
        irrigation=payload.irrigation_type,
    )
    return {"status": "success", "prediction": result}
