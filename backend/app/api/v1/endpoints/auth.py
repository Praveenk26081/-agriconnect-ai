import random
import uuid
from datetime import datetime, timezone
from typing import Dict
from fastapi import APIRouter, Depends, HTTPException, status
from app.core.logging_config import log_audit_event
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.core.supabase_client import get_supabase_service_client
from app.models.schemas import LoginRequest, ProfileCreate, ProfileUpdate

router = APIRouter()

# Runtime user store backed by Supabase profiles when configured
USER_STORE: Dict[str, dict] = {}

PREFIX_MAP = {
    "farmer": "AC-FAR",
    "labour": "AC-LAB",
    "buyer": "AC-BUY",
    "trader": "AC-TRD",
    "seller": "AC-SEL",
    "agriculture_expert": "AC-EXP",
    "veterinarian": "AC-VET",
    "equipment_owner": "AC-EQP",
    "transport_provider": "AC-TRP",
    "animal_seller": "AC-ANI",
}


def _generate_agriconnect_id(role: str) -> str:
    prefix = PREFIX_MAP.get(role, "AC-FAR")
    return f"{prefix}-ERD-{random.randint(100000, 999999)}"


@router.post("/register", status_code=status.HTTP_201_CREATED, summary="Register user profile")
def register_profile(payload: ProfileCreate):
    email_key = payload.email.lower().strip()
    if email_key in USER_STORE:
        raise HTTPException(status_code=409, detail="Email is already registered.")

    user_id = str(uuid.uuid4())
    # Server enforces non-admin role from allowlist (never trust client-requested admin role)
    assigned_role = payload.role if payload.role in PREFIX_MAP else "farmer"
    agri_id = _generate_agriconnect_id(assigned_role)

    record = {
        "id": user_id,
        "full_name": payload.full_name,
        "email": email_key,
        "phone": payload.phone,
        "role": assigned_role,
        "agriconnect_id": agri_id,
        "avatar_url": payload.avatar_url,
        "location_city": payload.location_city,
        "location_state": payload.location_state,
        "bio": payload.bio,
        "is_verified": True,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    USER_STORE[email_key] = record
    log_audit_event("user_register", user_id, email_key)

    return {
        "status": "success",
        "message": "Profile created successfully",
        "profile": {
            "id": user_id,
            "full_name": record["full_name"],
            "email": record["email"],
            "role": record["role"],
            "agriconnect_id": record["agriconnect_id"],
            "location_city": record["location_city"],
            "location_state": record["location_state"],
        },
    }


@router.post("/login", summary="User authentication session")
def login(payload: LoginRequest):
    email_key = payload.email.lower().strip()
    user = USER_STORE.get(email_key)
    if not user or not verify_password(payload.password, user["password_hash"]):
        log_audit_event("user_login", "anonymous", email_key, outcome="failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    access_token = create_access_token(
        data={"sub": user["id"], "email": user["email"], "role": user["role"]}
    )
    log_audit_event("user_login", user["id"], email_key)
    return {
        "status": "success",
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.get("/profile", summary="Get authenticated user profile")
def get_profile(current_user: dict = Depends(get_current_user)):
    user = USER_STORE.get((current_user.get("email") or "").lower())
    if user:
        return {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "phone": user.get("phone"),
            "role": user["role"],
            "agriconnect_id": user.get("agriconnect_id"),
            "avatar_url": user.get("avatar_url"),
            "location_city": user.get("location_city"),
            "location_state": user.get("location_state"),
            "bio": user.get("bio"),
            "is_verified": user.get("is_verified", True),
        }
    return {
        "id": current_user["id"],
        "email": current_user.get("email"),
        "role": current_user.get("role"),
    }


@router.put("/profile", summary="Update authenticated user profile")
def update_profile(payload: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    email_key = (current_user.get("email") or "").lower()
    user = USER_STORE.get(email_key)
    if not user:
        raise HTTPException(status_code=404, detail="Authenticated user profile not found.")
    updates = payload.model_dump(exclude_unset=True)
    user.update(updates)
    log_audit_event("user_profile_update", user["id"], email_key)
    return {
        "status": "success",
        "profile": {k: v for k, v in user.items() if k != "password_hash"},
    }


@router.get("/verify/{card_id}", summary="Public Digital AgriConnect ID verification")
def verify_card(card_id: str):
    target = card_id.strip().upper()
    for user in USER_STORE.values():
        if (user.get("agriconnect_id") or "").upper() == target:
            return {
                "agriconnect_id": user["agriconnect_id"],
                "full_name": user["full_name"],
                "role": user["role"],
                "location_city": user.get("location_city"),
                "location_state": user.get("location_state"),
                "bio": user.get("bio"),
                "avatar_url": user.get("avatar_url"),
            }

    try:
        sb = get_supabase_service_client()
        if sb:
            res = sb.table("profiles").select("agriconnect_id,full_name,role,location_city,location_state,bio,avatar_url").eq("agriconnect_id", target).limit(1).execute()
            if res.data:
                return res.data[0]
    except Exception:
        pass

    raise HTTPException(status_code=404, detail=f"AgriConnect ID '{card_id}' is not registered.")
