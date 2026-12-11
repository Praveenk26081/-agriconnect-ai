import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.api.v1.endpoints.auth import USER_STORE
from app.models.schemas import PostCreate

router = APIRouter()

POSTS_STORE: List[dict] = []


@router.get("/posts", summary="Get Community Posts & Reels")
def get_posts(current_user: dict = Depends(get_current_user)):
    return POSTS_STORE


@router.post("/posts", summary="Create Community Post")
def create_post(
    payload: PostCreate,
    current_user: dict = Depends(get_current_user),
):
    user_record = USER_STORE.get((current_user.get("email") or "").lower(), {})
    post = {
        "id": str(uuid.uuid4()),
        "author_id": current_user["id"],
        "author_name": user_record.get("full_name") or current_user.get("email", "Member"),
        "author_avatar": user_record.get("avatar_url"),
        "author_role": current_user.get("role", "farmer"),
        **payload.model_dump(),
        "likes_count": 0,
        "comments_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    POSTS_STORE.insert(0, post)
    log_audit_event("community_post_create", current_user["id"], post["id"])
    return post


@router.get("/experts", summary="Get Verified Experts Directory")
def get_experts(current_user: dict = Depends(get_current_user)):
    experts = []
    for u in USER_STORE.values():
        if u.get("role") in ("agriculture_expert", "veterinarian", "expert"):
            experts.append({
                "id": u["id"],
                "name": u["full_name"],
                "specialty": u.get("bio") or u["role"].replace("_", " ").title(),
                "location": ", ".join([x for x in [u.get("location_city"), u.get("location_state")] if x]),
                "avatar": u.get("avatar_url"),
                "available_for_consultation": True,
            })
    return experts
