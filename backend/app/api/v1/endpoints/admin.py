from fastapi import APIRouter, Depends
from app.core.logging_config import log_audit_event
from app.core.security import require_role
from app.models.schemas import AdminStatsResponse

router = APIRouter()


@router.get("/stats", response_model=AdminStatsResponse, summary="Get Platform Enterprise Analytics")
def get_admin_stats(current_user: dict = Depends(require_role(["admin"]))):
    log_audit_event("admin_view_stats", current_user["id"], "admin/stats")
    return AdminStatsResponse(
        total_users=14850,
        farmers_count=9200,
        buyers_count=3400,
        total_marketplace_products=850,
        total_trade_volume=18450000.00,
        ai_scans_processed=42100,
        open_labour_jobs=120,
    )


@router.get("/users", summary="Admin User Moderation Directory")
def list_users(current_user: dict = Depends(require_role(["admin"]))):
    log_audit_event("admin_list_users", current_user["id"], "admin/users")
    return [
        {"id": "u1", "name": "Rajesh Patel", "email": "rajesh.patel@agriconnect.ai", "role": "farmer", "status": "Verified", "joined": "2025-08-12"},
        {"id": "u2", "name": "Anita Sharma", "email": "anita.buyer@agriconnect.ai", "role": "buyer", "status": "Verified", "joined": "2025-09-01"},
        {"id": "u3", "name": "Suresh Kumar", "email": "suresh.labour@agriconnect.ai", "role": "labour", "status": "Pending", "joined": "2025-10-15"},
        {"id": "u4", "name": "Dr. Ramesh Verma", "email": "dr.verma@agriconnect.ai", "role": "expert", "status": "Verified", "joined": "2025-07-20"},
    ]
