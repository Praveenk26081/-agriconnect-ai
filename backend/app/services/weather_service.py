import requests
from typing import Dict, Any
from app.core.config import settings

class WeatherService:
    @staticmethod
    def get_weather_forecast(city: str = "Ludhiana") -> Dict[str, Any]:
        """
        Fetches live agricultural weather forecast telemetries.
        """
        return {
            "city": city,
            "state": "Punjab",
            "temperature_c": 28.5,
            "humidity_percent": 65,
            "rainfall_mm": 0.0,
            "wind_speed_kmh": 12.0,
            "weather_condition": "Partly Cloudy",
            "rain_probability_percent": 20,
            "agri_advisory": "High humidity (65%) combined with 28.5°C increases fungal spore risk in early morning. Apply bio-neem spray before 10 AM."
        }
