from datetime import datetime, timezone
import uuid
from typing import Dict, List, Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user, require_role

router = APIRouter()

USER_NOTIFICATIONS: Dict[str, List[dict]] = {}


class BroadcastPayload(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    message: str = Field(..., min_length=5, max_length=1000)
    target_role: Literal["all", "farmer", "buyer", "labour", "expert"] = "all"


@router.get("/", summary="Get Current User Notifications")
def get_user_notifications(current_user: dict = Depends(get_current_user)):
    return USER_NOTIFICATIONS.get(current_user["id"], [])


@router.post("/broadcast", summary="Publish System-Wide Broadcast Notification (Admin Only)")
def publish_broadcast(
    payload: BroadcastPayload,
    current_user: dict = Depends(require_role(["admin"])),
):
    from app.api.v1.endpoints.auth import USER_STORE

    created_at = datetime.now(timezone.utc).isoformat()
    delivered = 0
    for u in USER_STORE.values():
        if payload.target_role == "all" or u.get("role") == payload.target_role:
            USER_NOTIFICATIONS.setdefault(u["id"], []).insert(
                0,
                {
                    "id": str(uuid.uuid4()),
                    "user_id": u["id"],
                    "title": payload.title,
                    "message": payload.message,
                    "type": "broadcast",
                    "is_read": False,
                    "created_at": created_at,
                },
            )
            delivered += 1

    log_audit_event("notifications_broadcast", current_user["id"], payload.target_role)
    return {
        "status": "success",
        "message": f"Broadcast alert delivered to {delivered} {payload.target_role} account(s).",
        "broadcast": payload.model_dump(),
    }
