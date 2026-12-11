from fastapi import APIRouter, Depends, HTTPException
from app.core.logging_config import log_audit_event
from app.core.security import require_role
from app.models.schemas import AdminStatsResponse
from app.api.v1.endpoints.auth import USER_STORE
from app.api.v1.endpoints.marketplace import ORDERS_STORE, PRODUCTS_STORE
from app.api.v1.endpoints.labour import JOBS_STORE
from app.api.v1.endpoints.farmer import USER_DIARY

router = APIRouter()


@router.get("/stats", response_model=AdminStatsResponse, summary="Get Platform Enterprise Analytics")
def get_admin_stats(current_user: dict = Depends(require_role(["admin"]))):
    log_audit_event("admin_view_stats", current_user["id"], "admin/stats")
    users = list(USER_STORE.values())
    farmers_count = sum(1 for u in users if u.get("role") == "farmer")
    buyers_count = sum(1 for u in users if u.get("role") in ("buyer", "trader"))
    trade_volume = sum(float(o.get("total_amount", 0)) for o in ORDERS_STORE)
    ai_scans = sum(len(entries) for entries in USER_DIARY.values())

    return AdminStatsResponse(
        total_users=len(users),
        farmers_count=farmers_count,
        buyers_count=buyers_count,
        total_marketplace_products=len(PRODUCTS_STORE),
        total_trade_volume=round(trade_volume, 2),
        ai_scans_processed=ai_scans,
        open_labour_jobs=len([j for j in JOBS_STORE if j.get("status") == "open"]),
    )


@router.get("/users", summary="Admin User Moderation Directory")
def list_users(current_user: dict = Depends(require_role(["admin"]))):
    log_audit_event("admin_list_users", current_user["id"], "admin/users")
    return [
        {
            "id": u["id"],
            "name": u["full_name"],
            "email": u["email"],
            "role": u["role"],
            "status": "Verified" if u.get("is_verified") else "Pending Verification",
            "joined": u.get("created_at", "")[:10],
        }
        for u in USER_STORE.values()
    ]


@router.patch("/users/{user_id}/verify", summary="Verify Registered Account")
def verify_user_account(user_id: str, current_user: dict = Depends(require_role(["admin"]))):
    for u in USER_STORE.values():
        if u["id"] == user_id:
            u["is_verified"] = True
            log_audit_event("admin_verify_user", current_user["id"], user_id)
            return {"status": "success", "user_id": user_id, "verified": True}
    raise HTTPException(status_code=404, detail="User not found.")
