from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.models.schemas import DashboardMetricsResponse

router = APIRouter()


@router.get("/metrics", response_model=DashboardMetricsResponse, summary="Get Overview Dashboard Metrics")
def get_dashboard_metrics(current_user: dict = Depends(get_current_user)):
    return DashboardMetricsResponse(
        revenue=425000.00,
        expenses=132000.00,
        profit=293000.00,
        temperature=28.5,
        humidity=65,
        rain_probability=20,
        weather_condition="Partly Cloudy",
        active_tasks=5,
        unread_notifications=3,
    )


@router.get("/tasks", summary="Get Today's Tasks")
def get_today_tasks(current_user: dict = Depends(get_current_user)):
    return [
        {"id": "t1", "task": "Spray organic neem oil on Tomato Block B", "time": "08:00 AM", "priority": "High", "completed": False},
        {"id": "t2", "task": "Check soil moisture sensor levels in Wheat Field", "time": "11:30 AM", "priority": "Medium", "completed": True},
        {"id": "t3", "task": "Confirm Labour booking for paddy harvesting", "time": "03:00 PM", "priority": "High", "completed": False},
        {"id": "t4", "task": "Review buyer order payment status from Delhi Trader", "time": "05:00 PM", "priority": "Low", "completed": False},
    ]
