import os
import secrets
from typing import List
from pydantic import ConfigDict, Field, model_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "AgriConnect AI Enterprise Backend"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENV: str = Field(default="development")
    DEBUG: bool = Field(default=False)

    # JWT Security Configuration (no hardcoded static secret defaults)
    SECRET_KEY: str = Field(default="")
    ALGORITHM: str = "HS256"
    JWT_ISSUER: str = "agriconnect-api"
    JWT_AUDIENCE: str = "agriconnect-clients"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Supabase Credentials (provided via environment / untracked .env)
    SUPABASE_URL: str = Field(default="")
    SUPABASE_SERVICE_ROLE_KEY: str = Field(default="")
    SUPABASE_ANON_KEY: str = Field(default="")
    SUPABASE_JWT_SECRET: str = Field(default="")
    DATABASE_URL: str = Field(default="")

    # Internal AI Microservice Authentication
    AI_SERVICE_URL: str = Field(default="http://127.0.0.1:8001")
    AI_SERVICE_INTERNAL_KEY: str = Field(default="")

    # Storage Buckets
    STORAGE_BUCKET_CROPS: str = "crop-disease-images"
    STORAGE_BUCKET_PRODUCTS: str = "marketplace-products"
    STORAGE_BUCKET_COMMUNITY: str = "community-media"
    STORAGE_BUCKET_CARDS: str = "digital-id-cards"
    STORAGE_BUCKET_AVATARS: str = "profile-avatars"
    MAX_UPLOAD_BYTES: int = 5 * 1024 * 1024  # 5 MB

    # Weather & Payment Integrations (must be injected at runtime)
    OPENWEATHER_API_KEY: str = Field(default="")
    PAYMENT_KEY: str = Field(default="")
    PAYMENT_SECRET: str = Field(default="")
    PAYMENT_MODE: str = Field(default="TEST")

    # Explicit CORS Origins (wildcard '*' disallowed with credentials)
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "https://praveenk26081.github.io",
    ]

    model_config = ConfigDict(
        case_sensitive=True,
        env_file=".env",
        extra="ignore",
    )

    @property
    def allowed_upload_buckets(self) -> tuple[str, ...]:
        return (
            self.STORAGE_BUCKET_CROPS,
            self.STORAGE_BUCKET_PRODUCTS,
            self.STORAGE_BUCKET_COMMUNITY,
            self.STORAGE_BUCKET_CARDS,
            self.STORAGE_BUCKET_AVATARS,
        )

    @model_validator(mode="after")
    def validate_security_settings(self) -> "Settings":
        is_prod = self.ENV.lower() == "production"
        if is_prod:
            if not self.SECRET_KEY or len(self.SECRET_KEY) < 32:
                raise ValueError("SECRET_KEY (>=32 chars) must be configured in production.")
            if not self.SUPABASE_JWT_SECRET:
                raise ValueError("SUPABASE_JWT_SECRET must be configured in production.")
            if "*" in self.CORS_ORIGINS:
                raise ValueError("Wildcard '*' is forbidden in CORS_ORIGINS in production.")
        else:
            # Generate ephemeral per-process keys in non-production if omitted (never hardcoded)
            if not self.SECRET_KEY:
                self.SECRET_KEY = secrets.token_urlsafe(32)
            if not self.AI_SERVICE_INTERNAL_KEY:
                self.AI_SERVICE_INTERNAL_KEY = secrets.token_urlsafe(32)
        if "*" in self.CORS_ORIGINS:
            self.CORS_ORIGINS = [o for o in self.CORS_ORIGINS if o != "*"]
        return self


settings = Settings()
