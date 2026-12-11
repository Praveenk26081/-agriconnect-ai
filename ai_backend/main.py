import hmac
import os
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional
import jwt
from jwt.exceptions import InvalidTokenError
import uvicorn
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from starlette.middleware.base import BaseHTTPMiddleware

from ai_backend.ml_engine.crop_recommender import CropRecommender
from ai_backend.ml_engine.disease_classifier import DiseaseClassifier
from ai_backend.ml_engine.voice_processor import VoiceProcessor
from ai_backend.ml_engine.weather_advisor import WeatherAdvisor
from ai_backend.ml_engine.yield_predictor import YieldPredictor
from ai_backend.models.schemas import (
    CropDiseaseResponse,
    CropRecommendationItem,
    CropRecommendationRequest,
    CropRecommendationResponse,
    VoiceQueryRequest,
    VoiceQueryResponse,
    WeatherAdvisoryRequest,
    WeatherAdvisoryResponse,
    YieldPredictionRequest,
    YieldPredictionResponse,
)

ENV = os.getenv("ENV", "development").lower()
DEBUG = os.getenv("DEBUG", "false").lower() == "true"
IS_PRODUCTION = ENV == "production"
MAX_UPLOAD_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip() and origin.strip() != "*"
]

bearer_scheme = HTTPBearer(auto_error=False)


class AISecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cache-Control"] = "no-store"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        return response


class AIRateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limit: int = 30, window_seconds: int = 60):
        super().__init__(app)
        self.limit = limit
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        q = self._hits[client_ip]
        cutoff = now - self.window_seconds
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= self.limit:
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please retry later."},
                headers={"Retry-After": str(self.window_seconds)},
            )
        q.append(now)
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(self.limit)
        response.headers["X-RateLimit-Remaining"] = str(max(0, self.limit - len(q)))
        return response


def verify_ai_caller(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    x_service_key: Optional[str] = Header(default=None, alias="X-Service-Key"),
) -> dict:
    """Authenticate caller via internal service key or valid Bearer JWT."""
    internal_key = os.getenv("AI_SERVICE_INTERNAL_KEY", "")
    if internal_key and x_service_key and hmac.compare_digest(x_service_key, internal_key):
        return {"id": "internal-backend", "role": "service"}

    if credentials and credentials.credentials:
        jwt_secret = os.getenv("SECRET_KEY") or os.getenv("SUPABASE_JWT_SECRET")
        if not jwt_secret:
            raise HTTPException(status_code=503, detail="JWT verification secret not configured.")
        try:
            payload = jwt.decode(
                credentials.credentials,
                jwt_secret,
                algorithms=["HS256"],
                options={"require": ["sub", "exp"]},
            )
            return {"id": str(payload["sub"]), "role": payload.get("role", "farmer")}
        except InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid authentication token.")

    raise HTTPException(status_code=401, detail="Authentication required for AI endpoints.")


app = FastAPI(
    title="AgriConnect AI - Machine Learning & Agronomy Engine",
    description="Dedicated AI/ML Microservice for Disease Detection, Crop Recommendation, Yield Prediction, Weather Advisory, and Multilingual Agronomy Voice Assistant.",
    version="1.0.0",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Service-Key"],
)
app.add_middleware(AISecurityHeadersMiddleware)
app.add_middleware(AIRateLimitMiddleware)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "service": "AgriConnect AI Engine",
        "version": "1.0.0",
    }


@app.post("/api/ai/disease/predict", response_model=CropDiseaseResponse, tags=["Disease Detection"])
async def predict_disease(
    file: UploadFile = File(...),
    crop_hint: Optional[str] = Form("auto", max_length=40),
    caller: dict = Depends(verify_ai_caller),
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
        if total > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Uploaded image exceeds 5 MB limit.")
        chunks.append(chunk)

    contents = b"".join(chunks)
    result = DiseaseClassifier.predict(contents, crop_hint=crop_hint or "auto")
    return result


@app.post("/api/ai/crop/recommend", response_model=CropRecommendationResponse, tags=["Crop Recommendation"])
def recommend_crop(
    payload: CropRecommendationRequest,
    caller: dict = Depends(verify_ai_caller),
):
    recs = CropRecommender.recommend(
        n=payload.nitrogen,
        p=payload.phosphorus,
        k=payload.potassium,
        ph=payload.ph_level,
        rainfall=payload.rainfall_mm,
        temp=payload.temperature_c,
        state=payload.state or "Punjab",
        season=payload.season or "Kharif",
        water_availability=payload.water_availability or "Medium",
    )
    items = [CropRecommendationItem(**r) for r in recs]
    return CropRecommendationResponse(status="success", recommendations=items)


@app.post("/api/ai/yield/predict", response_model=YieldPredictionResponse, tags=["Yield Prediction"])
def predict_yield(
    payload: YieldPredictionRequest,
    caller: dict = Depends(verify_ai_caller),
):
    result = YieldPredictor.predict(
        crop_name=payload.crop_name,
        area_acres=payload.area_acres,
        fertilizer_kg=payload.fertilizer_used_kg,
        irrigation_type=payload.irrigation_type,
        soil_type=payload.soil_type or "Alluvial Loam",
        historical_yield=payload.historical_yield,
    )
    return YieldPredictionResponse(**result)


@app.post("/api/ai/weather/advice", response_model=WeatherAdvisoryResponse, tags=["Weather Intelligence"])
def get_weather_advisory(
    payload: WeatherAdvisoryRequest,
    caller: dict = Depends(verify_ai_caller),
):
    result = WeatherAdvisor.generate_advisory(
        city=payload.city,
        temperature=payload.temperature,
        humidity=payload.humidity,
        rainfall_probability=payload.rainfall_probability,
        wind_speed_kmh=payload.wind_speed_kmh,
        weather_condition=payload.weather_condition or "Clear",
    )
    return WeatherAdvisoryResponse(**result)


@app.post("/api/ai/voice/process", response_model=VoiceQueryResponse, tags=["Voice Assistant"])
def process_voice_query(
    payload: VoiceQueryRequest,
    caller: dict = Depends(verify_ai_caller),
):
    result = VoiceProcessor.process_query(
        query_text=payload.query_text,
        language=payload.language,
    )
    return VoiceQueryResponse(**result)


if __name__ == "__main__":
    uvicorn.run("ai_backend.main:app", host="0.0.0.0", port=8001, reload=DEBUG)
