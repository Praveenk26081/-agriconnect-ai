from typing import Dict, Any, List

class WeatherAdvisor:
    """
    Agricultural Weather Intelligence & Decision Engine
    Generates actionable farm advisories for irrigation scheduling, pesticide spraying,
    harvest timing, and climate alert warnings based on real-time and forecast telemetry.
    """

    @classmethod
    def generate_advisory(
        cls,
        city: str,
        temperature: float,
        humidity: int,
        rainfall_probability: int,
        wind_speed_kmh: float,
        weather_condition: str = "Clear"
    ) -> Dict[str, Any]:
        alerts = []

        # 1. Spraying recommendation
        if wind_speed_kmh > 18:
            spraying_advice = f"High wind speed ({wind_speed_kmh} km/h) causes spray drift and poor chemical adhesion. Postpone foliar spraying."
            alerts.append(f"⚠️ Wind Warning: {wind_speed_kmh} km/h gusts. Spraying suspended.")
        elif rainfall_probability > 50:
            spraying_advice = f"High rain probability ({rainfall_probability}%). Avoid spraying to prevent chemical wash-off."
            alerts.append(f"🌧️ Rain Warning: {rainfall_probability}% precipitation probability within 24 hours.")
        elif temperature > 34:
            spraying_advice = f"High ambient temperature ({temperature}°C). Spray only during early morning (6-9 AM) or late evening to prevent phytotoxicity."
        else:
            spraying_advice = "Weather conditions optimal for foliar nutrient and organic bio-pesticide spraying."

        # 2. Irrigation recommendation
        if rainfall_probability > 60:
            irrigation_advice = "Heavy rainfall predicted. Pause active irrigation cycles to prevent soil waterlogging and root rot."
        elif humidity < 40 and temperature > 30:
            irrigation_advice = "High evapotranspiration rate. Apply light drip irrigation during early morning hours to conserve root moisture."
        else:
            irrigation_advice = "Soil moisture adequate. Maintain standard drip irrigation cycle according to crop phenological stage."

        # 3. Harvest recommendation
        if rainfall_probability > 40:
            harvest_advice = "Cover harvested produce in field with waterproof tarpaulins and expedite transit to dry storage/mandi."
        elif humidity > 80:
            harvest_advice = "High atmospheric humidity may slow crop drying. Delay morning combine harvesting until dews evaporate."
        else:
            harvest_advice = "Dry sunny weather optimal for field grain harvesting, threshing, and sun drying."

        # 4. Thermal and frost alerts
        if temperature >= 38:
            alerts.append(f"🔥 Heat Stress Warning: Peak temperature {temperature}°C. Ensure mulch layer and midday misting for sensitive horticulture.")
        elif temperature <= 4:
            alerts.append(f"❄️ Frost Warning: Overnight low {temperature}°C. Run light night sprinkler irrigation to protect tender crop canopies.")

        return {
            "city": city,
            "temperature": temperature,
            "humidity": humidity,
            "irrigation_recommendation": irrigation_advice,
            "spraying_recommendation": spraying_advice,
            "harvest_recommendation": harvest_advice,
            "alerts": alerts if alerts else ["✅ No critical weather warnings active. Normal agronomic practices apply."]
        }
