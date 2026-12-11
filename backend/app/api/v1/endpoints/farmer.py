import uuid
from typing import Any, Dict, List
from fastapi import APIRouter, Depends
from app.core.security import require_role
from app.models.schemas import CropCreate, ExpenseCreate, FarmCreate

router = APIRouter()

USER_FARMS: Dict[str, List[dict]] = {}
USER_CROPS: Dict[str, List[dict]] = {}
USER_EXPENSES: Dict[str, List[dict]] = {}
USER_DIARY: Dict[str, List[dict]] = {}
USER_SENSORS: Dict[str, List[dict]] = {}


@router.get("/farms", summary="Get Farmer Farms")
def get_farms(current_user: dict = Depends(require_role(["farmer", "admin"]))):
    return USER_FARMS.get(current_user["id"], [])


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
def get_crops(current_user: dict = Depends(require_role(["farmer", "agriculture_expert", "expert", "admin"]))):
    return USER_CROPS.get(current_user["id"], [])


@router.post("/crops", summary="Create Crop Lifecycle")
def create_crop(
    payload: Dict[str, Any],
    current_user: dict = Depends(require_role(["farmer", "admin"])),
):
    user_id = current_user["id"]
    item = {
        "id": str(payload.get("id") or uuid.uuid4()),
        "farmer_id": user_id,
        "farm_id": str(payload.get("farm_id") or "primary"),
        "crop_name": str(payload.get("crop_name") or ""),
        "variety": str(payload.get("variety") or payload.get("crop_variety") or ""),
        "area_planted_acres": float(payload.get("area_planted_acres") or payload.get("area_acres") or 0),
        "planting_date": str(payload.get("planting_date") or ""),
        "expected_harvest_date": str(payload.get("expected_harvest_date") or ""),
        "growth_stage": str(payload.get("growth_stage") or payload.get("crop_stage") or "Vegetative Growth"),
        "health_status": str(payload.get("health_status") or "Healthy"),
        "expected_revenue_amount": float(payload.get("expected_revenue_amount") or 0),
        "expenses_amount": float(payload.get("expenses_amount") or 0),
    }
    USER_CROPS.setdefault(user_id, []).append(item)
    return {"status": "success", "data": item}


@router.get("/expenses", summary="Get Farm Expenses Log")
def get_expenses(current_user: dict = Depends(require_role(["farmer", "admin"]))):
    return USER_EXPENSES.get(current_user["id"], [])


@router.post("/expenses", summary="Record Farm Expense")
def create_expense(
    payload: ExpenseCreate,
    current_user: dict = Depends(require_role(["farmer", "admin"])),
):
    user_id = current_user["id"]
    item = {
        "id": str(uuid.uuid4()),
        "farmer_id": user_id,
        **payload.model_dump(mode="json"),
    }
    USER_EXPENSES.setdefault(user_id, []).append(item)
    return {"status": "success", "data": item}


@router.get("/diary", summary="Get AI Crop Diary Entries")
def get_diary(current_user: dict = Depends(require_role(["farmer", "agriculture_expert", "expert", "admin"]))):
    return USER_DIARY.get(current_user["id"], [])


@router.post("/diary", summary="Add AI Crop Diary Entry")
def create_diary(
    payload: Dict[str, Any],
    current_user: dict = Depends(require_role(["farmer", "admin"])),
):
    user_id = current_user["id"]
    item = {**payload, "id": str(payload.get("id") or uuid.uuid4()), "farmer_id": user_id}
    USER_DIARY.setdefault(user_id, []).insert(0, item)
    return {"status": "success", "data": item}


@router.get("/iot/sensors", summary="Get Live Connected IoT Telemetry")
def get_iot_sensors(current_user: dict = Depends(require_role(["farmer", "admin"]))):
    return USER_SENSORS.get(current_user["id"], [])
