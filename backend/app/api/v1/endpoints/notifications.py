from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user, require_role

router = APIRouter()


class BroadcastPayload(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    message: str = Field(..., min_length=5, max_length=1000)
    target_role: Literal["all", "farmer", "buyer", "labour", "expert"] = "all"


@router.get("/", summary="Get Current User Notifications")
def get_user_notifications(current_user: dict = Depends(get_current_user)):
    return [
        {
            "id": "n1",
            "user_id": current_user["id"],
            "title": "PM-Kisan 17th Installment Credited",
            "message": "₹2,000 has been credited to your linked bank account.",
            "type": "payment",
            "is_read": False,
            "created_at": "1 hour ago",
        },
        {
            "id": "n2",
            "user_id": current_user["id"],
            "title": "Weather Warning: Morning Humidity Alert",
            "message": "65% humidity detected in Ludhiana. Spray neem oil to prevent fungal yellow rust.",
            "type": "weather",
            "is_read": True,
            "created_at": "3 hours ago",
        },
    ]


@router.post("/broadcast", summary="Publish System-Wide Broadcast Notification (Admin Only)")
def publish_broadcast(
    payload: BroadcastPayload,
    current_user: dict = Depends(require_role(["admin"])),
):
    log_audit_event("notifications_broadcast", current_user["id"], payload.target_role)
    return {
        "status": "success",
        "message": f"Broadcast alert published to {payload.target_role} users successfully.",
        "broadcast": payload.model_dump(),
    }
