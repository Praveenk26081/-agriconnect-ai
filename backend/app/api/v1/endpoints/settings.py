import copy
from typing import Any, Dict, List, Literal, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user, revoke_all_user_tokens

router = APIRouter()


class UserPreferencesPayload(BaseModel):
    preferred_language: Optional[Literal["en", "hi", "ta", "te"]] = "en"
    theme: Optional[Literal["light", "dark"]] = "light"
    accent_color: Optional[str] = Field(default="#2E7D32", pattern=r"^#[0-9A-Fa-f]{6}$")
    font_size: Optional[Literal["small", "normal", "large"]] = "normal"
    reduce_motion: Optional[bool] = False
    high_contrast: Optional[bool] = False
    voice_navigation: Optional[bool] = False
    notifications: Optional[Dict[str, bool]] = None
    ai_preferences: Optional[Dict[str, Any]] = None
    privacy_settings: Optional[Dict[str, Any]] = None


class IoTDevicePayload(BaseModel):
    device_name: str = Field(..., min_length=2, max_length=120)
    device_type: Literal["Soil Moisture", "Weather Station", "Water Level", "RTK GPS", "Drone"]
    sensor_model: str = Field(..., min_length=2, max_length=120)
    location_field: str = Field(..., min_length=2, max_length=120)
    mac_address: Optional[str] = Field(default=None, pattern=r"^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$")
    lora_deveui: Optional[str] = Field(default=None, pattern=r"^[0-9A-Fa-f]{16}$")
    battery_level: Optional[int] = Field(default=95, ge=0, le=100)
    status: Optional[Literal["online", "offline", "maintenance"]] = "online"


DEFAULT_USER_PREFERENCES: Dict[str, Any] = {
    "preferred_language": "en",
    "theme": "light",
    "accent_color": "#2E7D32",
    "font_size": "normal",
    "notifications": {
        "weather_alerts": True,
        "disease_alerts": True,
        "market_prices": True,
        "orders": True,
        "messages": True,
        "govt_schemes": True,
        "payments": True,
        "community": True,
        "harvest_reminder": True,
        "ai_alerts": True,
    },
    "ai_preferences": {
        "preferred_ai_language": "en",
        "voice_assistant": True,
        "auto_disease_scan": True,
        "auto_crop_monitoring": True,
        "smart_irrigation_suggestions": True,
        "fertilizer_recommendations": True,
        "weather_alerts": True,
        "confidence_threshold": 90,
    },
    "privacy_settings": {
        "public_farm": False,
        "location_sharing": "district",
        "profile_visibility": "authenticated",
        "community_permissions": True,
    },
}

DEFAULT_IOT_DEVICES: List[Dict[str, Any]] = [
    {
        "id": "iot-001",
        "device_name": "Field A Soil Moisture Probe #1",
        "device_type": "Soil Moisture",
        "sensor_model": "Capacitive v2.0 (ESP32 LoRa)",
        "location_field": "Field A - Tomato",
        "mac_address": "24:6F:28:B4:89:12",
        "battery_level": 92,
        "status": "online",
        "last_reading": "72% VWC (Optimal)",
    },
]

# Per-user isolated stores (prevents cross-tenant state pollution)
USER_PREFERENCES_STORE: Dict[str, Dict[str, Any]] = {}
USER_IOT_DEVICES_STORE: Dict[str, List[Dict[str, Any]]] = {}


@router.get("/preferences")
def get_user_preferences(current_user: dict = Depends(get_current_user)):
    """Retrieve authenticated user's isolated control center preferences."""
    uid = current_user["id"]
    prefs = USER_PREFERENCES_STORE.setdefault(uid, copy.deepcopy(DEFAULT_USER_PREFERENCES))
    return {"status": "success", "preferences": prefs}


@router.post("/preferences")
def update_user_preferences(
    payload: UserPreferencesPayload,
    current_user: dict = Depends(get_current_user),
):
    """Save and update authenticated user's preferences."""
    uid = current_user["id"]
    prefs = USER_PREFERENCES_STORE.setdefault(uid, copy.deepcopy(DEFAULT_USER_PREFERENCES))
    data = payload.model_dump(exclude_unset=True)
    prefs.update(data)
    log_audit_event("settings_preferences_update", uid, "preferences")
    return {"status": "success", "message": "Settings updated successfully", "preferences": prefs}


@router.get("/iot-devices")
def get_iot_devices(current_user: dict = Depends(get_current_user)):
    """Retrieve authenticated user's IoT sensors and telemetry gateways."""
    uid = current_user["id"]
    devices = USER_IOT_DEVICES_STORE.setdefault(uid, copy.deepcopy(DEFAULT_IOT_DEVICES))
    return {"status": "success", "devices": devices}


@router.post("/iot-devices")
def register_iot_device(
    payload: IoTDevicePayload,
    current_user: dict = Depends(get_current_user),
):
    """Register a new agricultural sensor node scoped to the authenticated user."""
    uid = current_user["id"]
    devices = USER_IOT_DEVICES_STORE.setdefault(uid, copy.deepcopy(DEFAULT_IOT_DEVICES))
    device_data = payload.model_dump()
    device_data["id"] = f"iot-{len(devices) + 1:03d}"
    device_data["owner_id"] = uid
    device_data["last_reading"] = "Initial sync established"
    devices.append(device_data)
    log_audit_event("settings_iot_register", uid, device_data["id"])
    return {"status": "success", "message": "Sensor node connected", "device": device_data}


@router.get("/security-sessions")
def get_security_sessions(current_user: dict = Depends(get_current_user)):
    """List active session metadata for the authenticated user."""
    return {
        "status": "success",
        "user_id": current_user["id"],
        "current_session": {
            "jti": current_user.get("jti"),
            "is_current": True,
            "last_active": "Active now",
        },
    }


@router.post("/logout-all-devices")
def logout_all_devices(current_user: dict = Depends(get_current_user)):
    """Revoke all active JWT session tokens for the authenticated user."""
    uid = current_user["id"]
    new_version = revoke_all_user_tokens(uid)
    log_audit_event("security_logout_all_devices", uid, f"token_version={new_version}")
    return {
        "status": "success",
        "message": "All active device sessions have been revoked.",
        "token_version": new_version,
    }
