import uuid
from typing import List
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.models.schemas import JobCreate

router = APIRouter()

JOBS_STORE: List[dict] = []
EQUIPMENT_STORE: List[dict] = []


class EquipmentCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    equipment_type: str = Field(..., min_length=2, max_length=80)
    rate_per_day: float = Field(..., gt=0, le=1000000)
    location: str = Field(..., min_length=2, max_length=150)


@router.get("/jobs", summary="Get Farm Labour Openings")
def get_jobs(current_user: dict = Depends(get_current_user)):
    return JOBS_STORE


@router.post("/jobs", summary="Post Farm Labour Job Opening")
def create_job(
    payload: JobCreate,
    current_user: dict = Depends(get_current_user),
):
    job = {
        "id": str(uuid.uuid4()),
        "employer_id": current_user["id"],
        "employer_name": current_user.get("email", "Employer"),
        **payload.model_dump(),
        "status": "open",
    }
    JOBS_STORE.append(job)
    log_audit_event("labour_job_create", current_user["id"], job["id"])
    return job


@router.get("/equipment", summary="List Rental Farm Machinery")
def get_equipment(current_user: dict = Depends(get_current_user)):
    return EQUIPMENT_STORE


@router.post("/equipment", summary="List Farm Equipment For Rent")
def create_equipment(
    payload: EquipmentCreate,
    current_user: dict = Depends(get_current_user),
):
    eq = {
        "id": str(uuid.uuid4()),
        "owner_id": current_user["id"],
        "owner_name": current_user.get("email", "Owner"),
        **payload.model_dump(),
        "available": True,
    }
    EQUIPMENT_STORE.append(eq)
    log_audit_event("labour_equipment_create", current_user["id"], eq["id"])
    return eq
