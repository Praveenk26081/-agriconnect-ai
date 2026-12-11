from fastapi import APIRouter, Depends
from app.api.v1.endpoints import (
    admin,
    ai,
    auth,
    community,
    dashboard,
    farmer,
    govt,
    labour,
    marketplace,
    notifications,
    settings,
    storage,
    weather,
)
from app.core.security import require_role

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Module (MobileNetV3 + OpenCV)"])
api_router.include_router(storage.router, prefix="/storage", tags=["Supabase Storage"])
api_router.include_router(weather.router, prefix="/weather", tags=["Weather Telemetry"])
api_router.include_router(farmer.router, prefix="/farmer", tags=["Farmer Module"])
api_router.include_router(marketplace.router, prefix="/marketplace", tags=["Marketplace"])
api_router.include_router(labour.router, prefix="/labour", tags=["Labour & Equipment"])
api_router.include_router(community.router, prefix="/community", tags=["Community Hub"])
api_router.include_router(govt.router, prefix="/govt", tags=["Government Services"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(
    admin.router,
    prefix="/admin",
    tags=["Enterprise Admin"],
    dependencies=[Depends(require_role(["admin"]))],
)
api_router.include_router(settings.router, prefix="/settings", tags=["Settings & Activity"])
