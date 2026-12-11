import time
from typing import Any, Dict, Tuple
import requests
from fastapi import HTTPException
from app.core.config import settings

# Short-lived in-memory TTL cache for live upstream weather responses (prevents 100-VU rate throttling)
_WEATHER_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}
_CACHE_TTL_SECONDS = 60.0


class WeatherService:
    @staticmethod
    def get_weather_forecast(city: str = "New Delhi") -> Dict[str, Any]:
        """Fetches live agricultural weather telemetry from OpenWeatherMap or Open-Meteo."""
        clean_city = (city or "New Delhi").strip()
        cache_key = clean_city.lower()
        cached = _WEATHER_CACHE.get(cache_key)
        if cached and (time.monotonic() - cached[0]) < _CACHE_TTL_SECONDS:
            return cached[1]

        # 1. Use OpenWeatherMap if API key is configured
        if settings.OPENWEATHER_API_KEY:
            try:
                ow_res = requests.get(
                    "https://api.openweathermap.org/data/2.5/weather",
                    params={"q": clean_city, "appid": settings.OPENWEATHER_API_KEY, "units": "metric"},
                    timeout=5,
                )
                if ow_res.status_code == 200:
                    d = ow_res.json()
                    temp = round(float(d["main"]["temp"]), 1)
                    humidity = int(d["main"]["humidity"])
                    wind_kmh = round(float(d.get("wind", {}).get("speed", 0)) * 3.6, 1)
                    cond = (d.get("weather") or [{}])[0].get("description", "Clear").title()
                    rain_mm = float(d.get("rain", {}).get("1h", 0.0))
                    rain_prob = 70 if rain_mm > 0 or "rain" in cond.lower() else (35 if humidity > 75 else 10)
                    payload = {
                        "city": d.get("name", clean_city),
                        "state": d.get("sys", {}).get("country", ""),
                        "temperature_c": temp,
                        "humidity_percent": humidity,
                        "rainfall_mm": rain_mm,
                        "wind_speed_kmh": wind_kmh,
                        "weather_condition": cond,
                        "rain_probability_percent": rain_prob,
                        "agri_advisory": (
                            f"Live canopy telemetry: {temp}°C with {humidity}% humidity. "
                            + ("Elevated fungal risk; inspect foliage and spray preventatively before noon." if humidity > 70 else "Conditions favorable for field operations.")
                        ),
                    }
                    _WEATHER_CACHE[cache_key] = (time.monotonic(), payload)
                    return payload
            except requests.RequestException:
                pass

        # 2. Live Open-Meteo Geocoding + Forecast (keyless real weather API)
        try:
            geo = requests.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": clean_city, "count": 1, "language": "en", "format": "json"},
                timeout=5,
            )
            geo_data = geo.json() if geo.status_code == 200 else {}
            results = geo_data.get("results") or []
            if not results:
                raise HTTPException(status_code=404, detail=f"Location '{clean_city}' not found in geocoder.")

            loc = results[0]
            lat, lon = loc["latitude"], loc["longitude"]
            fc = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,wind_speed_10m,weather_code",
                    "timezone": "auto",
                },
                timeout=5,
            )
            if fc.status_code != 200:
                raise HTTPException(status_code=503, detail="Live weather telemetry provider unavailable.")

            cur = fc.json().get("current") or {}
            temp = round(float(cur.get("temperature_2m", 0.0)), 1)
            humidity = int(cur.get("relative_humidity_2m", 0))
            wind_kmh = round(float(cur.get("wind_speed_10m", 0.0)), 1)
            rain_prob = int(cur.get("precipitation_probability", 0))
            rain_mm = float(cur.get("precipitation", 0.0))
            code = int(cur.get("weather_code", 0))
            condition = "Rain / Showers" if code >= 51 else ("Partly Cloudy" if 1 <= code <= 3 else "Clear Sky")

            payload = {
                "city": loc.get("name", clean_city),
                "state": loc.get("admin1", ""),
                "temperature_c": temp,
                "humidity_percent": humidity,
                "rainfall_mm": rain_mm,
                "wind_speed_kmh": wind_kmh,
                "weather_condition": condition,
                "rain_probability_percent": rain_prob,
                "agri_advisory": (
                    f"Live Open-Meteo reading for {loc.get('name', clean_city)}: {temp}°C, {humidity}% RH, wind {wind_kmh} km/h. "
                    + ("Delay foliar spraying during high wind or rain." if wind_kmh > 18 or rain_prob > 50 else "Safe window for scheduled irrigation and monitoring.")
                ),
            }
            _WEATHER_CACHE[cache_key] = (time.monotonic(), payload)
            return payload
        except HTTPException:
            raise
        except requests.RequestException as exc:
            raise HTTPException(status_code=503, detail=f"Live weather telemetry unavailable: {exc}")
