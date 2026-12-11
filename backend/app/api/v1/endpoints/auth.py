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
from app.models.schemas import LoginRequest, ProfileCreate

router = APIRouter()

# In-memory user store for local verification (replace with Supabase Auth / PostgreSQL table in production)
USER_STORE: Dict[str, dict] = {}


@router.post("/register", status_code=status.HTTP_201_CREATED, summary="Register user profile")
def register_profile(payload: ProfileCreate):
    email_key = payload.email.lower()
    if email_key in USER_STORE:
        raise HTTPException(status_code=409, detail="Email is already registered.")

    user_id = str(uuid.uuid4())
    # Server-enforced default role (never trust client-supplied role during registration)
    assigned_role = "farmer"
    USER_STORE[email_key] = {
        "id": user_id,
        "full_name": payload.full_name,
        "email": email_key,
        "phone": payload.phone,
        "role": assigned_role,
        "avatar_url": payload.avatar_url,
        "location_city": payload.location_city,
        "location_state": payload.location_state,
        "bio": payload.bio,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    log_audit_event("user_register", user_id, email_key)
    return {
        "status": "success",
        "message": "Profile created successfully",
        "profile": {
            "id": user_id,
            "full_name": payload.full_name,
            "email": email_key,
            "role": assigned_role,
        },
    }


@router.post("/login", summary="User authentication session")
def login(payload: LoginRequest):
    email_key = payload.email.lower()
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
            "role": user["role"],
            "location_city": user.get("location_city"),
            "location_state": user.get("location_state"),
        }
    return {
        "id": current_user["id"],
        "email": current_user.get("email"),
        "role": current_user.get("role"),
    }
