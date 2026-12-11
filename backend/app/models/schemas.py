from datetime import date, datetime
from typing import Annotated, List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, HttpUrl, field_validator


def _validate_https_url(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    val = str(value).strip()
    if not val:
        return None
    if not (val.startswith("https://") or val.startswith("http://localhost")):
        raise ValueError("URL must use https:// scheme")
    HttpUrl(val)
    return val


# --- Module 1: Auth & Profiles ---
class ProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: Optional[str] = Field(default=None, pattern=r"^\+?[0-9]{7,15}$")
    avatar_url: Optional[str] = Field(default=None, max_length=512)
    location_city: Optional[str] = Field(default=None, max_length=100)
    location_state: Optional[str] = Field(default=None, max_length=100)
    bio: Optional[str] = Field(default=None, max_length=500)

    @field_validator("avatar_url")
    @classmethod
    def check_avatar_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_https_url(v)


ALLOWED_SELF_REGISTER_ROLES = Literal[
    "farmer",
    "labour",
    "buyer",
    "trader",
    "seller",
    "agriculture_expert",
    "veterinarian",
    "equipment_owner",
    "transport_provider",
    "animal_seller",
]


class ProfileCreate(ProfileBase):
    password: str = Field(..., min_length=8, max_length=128)
    role: ALLOWED_SELF_REGISTER_ROLES = "farmer"


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, pattern=r"^\+?[0-9]{7,15}$")
    avatar_url: Optional[str] = Field(default=None, max_length=512)
    location_city: Optional[str] = Field(default=None, max_length=100)
    location_state: Optional[str] = Field(default=None, max_length=100)
    bio: Optional[str] = Field(default=None, max_length=500)

    @field_validator("avatar_url")
    @classmethod
    def check_update_avatar_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_https_url(v)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class ProfileResponse(ProfileBase):
    id: str
    role: Literal[
        "farmer",
        "labour",
        "buyer",
        "trader",
        "seller",
        "agriculture_expert",
        "veterinarian",
        "equipment_owner",
        "transport_provider",
        "animal_seller",
        "admin",
    ] = "farmer"
    agriconnect_id: Optional[str] = None
    verification_status: bool = False
    created_at: Optional[datetime] = None


# --- Module 2: Dashboard Metrics ---
class DashboardMetricsResponse(BaseModel):
    revenue: float
    expenses: float
    profit: float
    temperature: float
    humidity: int
    rain_probability: int
    weather_condition: str
    active_tasks: int
    unread_notifications: int


# --- Module 3: Farmer Module ---
class FarmCreate(BaseModel):
    farm_name: str = Field(..., min_length=2, max_length=150)
    total_area_acres: float = Field(..., gt=0, le=100000)
    soil_type: str = Field(..., min_length=2, max_length=100)
    irrigation_source: str = Field(..., min_length=2, max_length=100)
    location_address: str = Field(..., min_length=3, max_length=250)


class CropCreate(BaseModel):
    farm_id: str = Field(..., min_length=1, max_length=64)
    crop_name: str = Field(..., min_length=2, max_length=100)
    variety: Optional[str] = Field(default=None, max_length=100)
    area_planted_acres: float = Field(..., gt=0, le=100000)
    planting_date: date
    expected_harvest_date: Optional[date] = None


class ExpenseCreate(BaseModel):
    category: str = Field(..., min_length=2, max_length=80)
    amount: float = Field(..., gt=0, le=100000000)
    description: Optional[str] = Field(default=None, max_length=500)
    expense_date: date


# --- Module 4: Marketplace ---
class ProductCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    category: str = Field(..., min_length=2, max_length=80)
    description: str = Field(..., min_length=5, max_length=2000)
    price_per_unit: float = Field(..., gt=0, le=10000000)
    unit: str = Field(..., min_length=1, max_length=30)
    quantity_available: float = Field(..., gt=0, le=10000000)
    location_state: str = Field(..., min_length=2, max_length=100)
    image_url: Optional[str] = Field(default=None, max_length=512)
    is_organic: bool = False

    @field_validator("image_url")
    @classmethod
    def check_image_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_https_url(v)


class OrderCreate(BaseModel):
    product_id: str = Field(..., min_length=1, max_length=64)
    quantity: float = Field(..., gt=0, le=100000)
    shipping_address: str = Field(..., min_length=5, max_length=300)
    payment_reference: Optional[str] = Field(default=None, max_length=128)


# --- Module 5: Labour Module ---
class JobCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=180)
    description: str = Field(..., min_length=5, max_length=2000)
    skills_required: List[Annotated[str, Field(min_length=1, max_length=50)]] = Field(..., max_length=20)
    daily_wage: float = Field(..., gt=0, le=100000)
    duration_days: int = Field(default=1, ge=1, le=365)
    location: str = Field(..., min_length=2, max_length=150)
    workers_needed: int = Field(default=1, ge=1, le=1000)


# --- Module 6: Community ---
class PostCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    content: str = Field(..., min_length=5, max_length=5000)
    image_url: Optional[str] = Field(default=None, max_length=512)
    post_type: Literal["post", "expert_tip", "crop_update", "question", "reel"] = "post"

    @field_validator("image_url")
    @classmethod
    def check_post_image_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_https_url(v)


# --- Module 7: AI Module ---
class AIDiagnosisResponse(BaseModel):
    crop_name: str
    detected_disease: str
    confidence_score: float
    severity: str
    organic_remedy: str
    chemical_remedy: str
    preventative_steps: List[str]


class CropRecommendationRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=300)
    phosphorus: float = Field(..., ge=0, le=300)
    potassium: float = Field(..., ge=0, le=300)
    ph_level: float = Field(..., ge=0, le=14)
    rainfall_mm: float = Field(..., ge=0, le=5000)
    temperature_c: float = Field(..., ge=-10, le=60)
    state: str = Field(..., min_length=2, max_length=100)


class YieldPredictionRequest(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    area_acres: float = Field(..., gt=0, le=100000)
    fertilizer_used_kg: float = Field(..., ge=0, le=100000)
    irrigation_type: str = Field(..., min_length=2, max_length=80)
    region: str = Field(..., min_length=2, max_length=100)


# --- Module 8: Government Services ---
class PMKisanStatusRequest(BaseModel):
    aadhaar_or_reg: str = Field(..., pattern=r"^[A-Za-z0-9-]{6,20}$")


class PMKisanStatusResponse(BaseModel):
    registration_id: str
    beneficiary_name: str
    bank_account_linked: bool
    last_installment_paid: str
    status: str


class SchemeEligibilityRequest(BaseModel):
    land_area_acres: float = Field(..., gt=0, le=100000)
    annual_income: float = Field(..., ge=0, le=1000000000)
    category: str = Field(..., min_length=2, max_length=60)
    state: str = Field(..., min_length=2, max_length=100)


# --- Module 9: Admin Panel ---
class AdminStatsResponse(BaseModel):
    total_users: int
    farmers_count: int
    buyers_count: int
    total_marketplace_products: int
    total_trade_volume: float
    ai_scans_processed: int
    open_labour_jobs: int
