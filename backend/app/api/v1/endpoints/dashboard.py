import uuid
from typing import Dict, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.core.security import get_current_user
from app.models.schemas import DashboardMetricsResponse
from app.api.v1.endpoints.farmer import USER_CROPS, USER_EXPENSES
from app.api.v1.endpoints.notifications import USER_NOTIFICATIONS
from app.services.weather_service import WeatherService

router = APIRouter()

USER_TASKS: Dict[str, List[dict]] = {}


class TaskCreate(BaseModel):
    task: str = Field(..., min_length=2, max_length=200)
    time: str = Field(default="09:00 AM", max_length=40)
    priority: str = Field(default="Medium", max_length=20)


@router.get("/metrics", response_model=DashboardMetricsResponse, summary="Get Overview Dashboard Metrics")
def get_dashboard_metrics(
    city: str = "",
    current_user: dict = Depends(get_current_user),
):
    uid = current_user["id"]
    crops = USER_CROPS.get(uid, [])
    expenses = USER_EXPENSES.get(uid, [])
    tasks = USER_TASKS.get(uid, [])
    notifs = USER_NOTIFICATIONS.get(uid, [])

    total_expenses = sum(float(e.get("amount", 0)) for e in expenses)
    expected_revenue = sum(float(c.get("expected_revenue_amount", 0)) for c in crops)
    profit = expected_revenue - total_expenses

    temp = 0.0
    humidity = 0
    rain_prob = 0
    condition = "Unavailable"
    if city.strip():
        try:
            weather = WeatherService.get_weather_forecast(city=city)
            temp = float(weather.get("temperature_c", 0.0))
            humidity = int(weather.get("humidity_percent", 0))
            rain_prob = int(weather.get("rain_probability_percent", 0))
            condition = str(weather.get("weather_condition", "Unavailable"))
        except Exception:
            pass

    active_tasks = len([t for t in tasks if not t.get("completed")])
    unread = len([n for n in notifs if not n.get("is_read")])

    return DashboardMetricsResponse(
        revenue=round(expected_revenue, 2),
        expenses=round(total_expenses, 2),
        profit=round(profit, 2),
        temperature=temp,
        humidity=humidity,
        rain_probability=rain_prob,
        weather_condition=condition,
        active_tasks=active_tasks,
        unread_notifications=unread,
    )


@router.get("/tasks", summary="Get Today's Tasks")
def get_today_tasks(current_user: dict = Depends(get_current_user)):
    return USER_TASKS.get(current_user["id"], [])


@router.post("/tasks", summary="Create Dashboard Task")
def create_task(payload: TaskCreate, current_user: dict = Depends(get_current_user)):
    uid = current_user["id"]
    item = {
        "id": str(uuid.uuid4()),
        "task": payload.task,
        "time": payload.time,
        "priority": payload.priority,
        "completed": False,
    }
    USER_TASKS.setdefault(uid, []).append(item)
    return item


@router.patch("/tasks/{task_id}", summary="Toggle Task Completion")
def toggle_task(task_id: str, current_user: dict = Depends(get_current_user)):
    uid = current_user["id"]
    for t in USER_TASKS.get(uid, []):
        if t["id"] == task_id:
            t["completed"] = not t["completed"]
            return t
    raise HTTPException(status_code=404, detail="Task not found.")
