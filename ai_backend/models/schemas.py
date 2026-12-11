from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class CropDiseaseResponse(BaseModel):
    crop_name: str
    detected_disease: str
    confidence_score: float
    severity: str
    organic_remedy: str
    chemical_remedy: str
    preventative_steps: List[str]
    disclaimer: str = "AI-generated preliminary recommendation. Consult a qualified agricultural expert before applying chemical treatments."


class CropRecommendationRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=300, description="Soil Nitrogen (mg/kg)")
    phosphorus: float = Field(..., ge=0, le=300, description="Soil Phosphorus (mg/kg)")
    potassium: float = Field(..., ge=0, le=300, description="Soil Potassium (mg/kg)")
    ph_level: float = Field(..., ge=0, le=14, description="Soil pH level")
    rainfall_mm: float = Field(..., ge=0, le=5000, description="Annual / Seasonal Rainfall in mm")
    temperature_c: float = Field(..., ge=-10, le=60, description="Temperature in Celsius")
    state: Optional[str] = Field(default="Punjab", max_length=100)
    season: Optional[str] = Field(default="Kharif", max_length=40)
    water_availability: Optional[Literal["Low", "Medium", "High"]] = "Medium"


class CropRecommendationItem(BaseModel):
    crop: str
    suitability_score: float
    expected_yield_per_acre: str
    estimated_profit_potential: str
    risk_level: str
    reasoning: str


class CropRecommendationResponse(BaseModel):
    status: str = "success"
    recommendations: List[CropRecommendationItem]


class YieldPredictionRequest(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    area_acres: float = Field(..., gt=0, le=100000)
    fertilizer_used_kg: float = Field(default=50.0, ge=0, le=100000)
    irrigation_type: str = Field(default="Drip", min_length=2, max_length=80)
    soil_type: Optional[str] = Field(default="Alluvial Loam", max_length=100)
    historical_yield: Optional[float] = Field(default=None, ge=0, le=1000000)


class YieldPredictionResponse(BaseModel):
    status: str = "success"
    crop_name: str
    farm_area_acres: float
    predicted_total_yield: str
    yield_per_acre: str
    estimated_revenue: str
    risk_level: str
    confidence_interval: str
    optimization_tip: str
    is_estimate: bool = True
    disclaimer: str = "Yield figures are AI-computed estimates based on typical regional agronomic benchmarks."


class WeatherAdvisoryRequest(BaseModel):
    city: str = Field(..., min_length=2, max_length=100)
    temperature: float = Field(..., ge=-40, le=65)
    humidity: int = Field(..., ge=0, le=100)
    rainfall_probability: int = Field(..., ge=0, le=100)
    wind_speed_kmh: float = Field(..., ge=0, le=400)
    weather_condition: Optional[str] = Field(default="Clear", max_length=60)


class WeatherAdvisoryResponse(BaseModel):
    city: str
    temperature: float
    humidity: int
    irrigation_recommendation: str
    spraying_recommendation: str
    harvest_recommendation: str
    alerts: List[str]


class VoiceQueryRequest(BaseModel):
    query_text: str = Field(..., min_length=1, max_length=500)
    language: Literal["en", "hi", "ta", "te"] = Field(
        default="en",
        description="Supported: en (English), hi (Hindi), ta (Tamil), te (Telugu)",
    )


class VoiceQueryResponse(BaseModel):
    query: str
    language: str
    intent: str
    response_text: str
    audio_hint: Optional[str] = None
