import uuid
from typing import Dict, List
from fastapi import APIRouter, Depends
from app.core.security import require_role
from app.models.schemas import FarmCreate

router = APIRouter()

USER_FARMS: Dict[str, List[dict]] = {}


@router.get("/farms", summary="Get Farmer Farms")
def get_farms(current_user: dict = Depends(require_role(["farmer", "admin"]))):
    user_id = current_user["id"]
    if user_id in USER_FARMS:
        return USER_FARMS[user_id]
    return [
        {
            "id": "10000000-0000-0000-0000-000000000001",
            "farmer_id": user_id,
            "farm_name": "Green Horizon Organic Farm",
            "total_area_acres": 15.5,
            "soil_type": "Alluvial Loam",
            "irrigation_source": "Tube Well & Drip Irrigation",
            "location_address": "Village GT Road, Ludhiana, Punjab",
        }
    ]


@router.post("/farms", summary="Create New Farm")
def create_farm(
    payload: FarmCreate,
    current_user: dict = Depends(require_role(["farmer", "admin"])),
):
    user_id = current_user["id"]
    farm = {
        "id": str(uuid.uuid4()),
        "farmer_id": user_id,
        **payload.model_dump(),
    }
    USER_FARMS.setdefault(user_id, []).append(farm)
    return {"status": "success", "message": "Farm registered successfully", "data": farm}


@router.get("/crops", summary="Get Active Crop Lifecycles")
def get_crops(current_user: dict = Depends(require_role(["farmer", "expert", "admin"]))):
    return [
        {
            "id": "c1",
            "crop_name": "Sharbati Wheat",
            "variety": "HD-2967",
            "area_planted_acres": 8.0,
            "planting_date": "2025-11-15",
            "expected_harvest_date": "2026-04-10",
            "growth_stage": "Flowering & Grain Filling",
            "health_status": "Optimal",
        },
        {
            "id": "c2",
            "crop_name": "Basmati Rice",
            "variety": "Pusa 1121",
            "area_planted_acres": 7.5,
            "planting_date": "2026-06-20",
            "expected_harvest_date": "2026-10-30",
            "growth_stage": "Vegetative Growth",
            "health_status": "Healthy",
        },
    ]


@router.get("/expenses", summary="Get Farm Expenses Log")
def get_expenses(current_user: dict = Depends(require_role(["farmer", "admin"]))):
    return [
        {"id": "e1", "category": "Seeds", "amount": 24000.00, "description": "Certificated Sharbati Wheat Seeds (8 bags)", "expense_date": "2025-11-10"},
        {"id": "e2", "category": "Fertilizers", "amount": 38000.00, "description": "Organic Neem Cake & Bio-N P K Packs", "expense_date": "2025-11-20"},
        {"id": "e3", "category": "Labour", "amount": 45000.00, "description": "Field preparation & sowing team daily wages", "expense_date": "2025-11-25"},
    ]
