from fastapi import APIRouter
from app.models.schemas import JobCreate

router = APIRouter()

@router.get("/jobs", summary="Get Farm Labour Openings")
def get_jobs():
    return [
        {
            "id": "j1",
            "employer_name": "Rajesh Patel",
            "title": "Combine Harvester Operators & Paddy Field Workers",
            "description": "Looking for 4 experienced operators for 3-day paddy harvesting season.",
            "skills_required": ["Combine Harvester", "Paddy Sowing", "Field Leveling"],
            "daily_wage": 850.00,
            "duration_days": 3,
            "location": "Ludhiana, Punjab",
            "workers_needed": 4,
            "status": "open"
        },
        {
            "id": "j2",
            "employer_name": "Verma Farms",
            "title": "Drip Irrigation Installation Technicians",
            "description": "Skilled farm hands needed for setting up drip irrigation laterals in 10-acre orchard.",
            "skills_required": ["Drip Irrigation", "Plumbing", "Pipe Fitting"],
            "daily_wage": 900.00,
            "duration_days": 2,
            "location": "Karnal, Haryana",
            "workers_needed": 2,
            "status": "open"
        }
    ]

@router.get("/equipment", summary="List Rental Farm Machinery")
def get_equipment():
    return [
        {
            "id": "eq1",
            "owner_name": "Suresh Kumar",
            "title": "John Deere 5050D 50HP Tractor",
            "equipment_type": "Tractor",
            "rate_per_day": 2500.00,
            "location": "Karnal, Haryana",
            "image_url": "https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=600&q=80",
            "available": True
        },
        {
            "id": "eq2",
            "owner_name": "AgriDrone Solutions",
            "title": "DJI Agras T40 Spraying Drone",
            "equipment_type": "Drone",
            "rate_per_day": 4000.00,
            "location": "Ludhiana, Punjab",
            "image_url": "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=600&q=80",
            "available": True
        }
    ]
