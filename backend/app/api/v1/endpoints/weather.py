from fastapi import APIRouter, Query
from app.services.weather_service import WeatherService

router = APIRouter()

@router.get("/forecast", summary="Get Agricultural Weather Forecast & Advisory")
def get_weather(city: str = Query("Ludhiana", description="City name for weather lookup")):
    return WeatherService.get_weather_forecast(city=city)
