import axios from 'axios';

export interface WeatherData {
  temperatureC: number;
  condition: string;
  humidityPct: number;
  windSpeedKmh: number;
  rainProbabilityPct: number;
  soilMoisturePct: number;
  pestRiskLevel: 'Low' | 'Moderate' | 'High';
  forecastSummary: string;
  actionableAdvice: string[];
  sprayAdvisory: string;
  isRealtime: boolean;
  locationName: string;
}

export const geocodeLocation = async (locationQuery: string): Promise<{ lat: number; lng: number; label: string } | null> => {
  const clean = locationQuery.trim();
  if (!clean) return null;
  try {
    const geoRes = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=1&language=en&format=json`,
      { timeout: 4000 }
    );
    const first = geoRes.data?.results?.[0];
    if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
      return {
        lat: first.latitude,
        lng: first.longitude,
        label: [first.name, first.admin1].filter(Boolean).join(', '),
      };
    }
  } catch {
    // Geocoding failed
  }
  return null;
};

export const fetchCurrentWeather = async (
  lat?: number,
  lng?: number,
  locationName = 'India'
): Promise<WeatherData | null> => {
  try {
    let targetLat = lat;
    let targetLng = lng;
    let resolvedLabel = locationName;

    if (targetLat === undefined || targetLng === undefined) {
      const coords = await geocodeLocation(locationName);
      if (!coords) return null;
      targetLat = coords.lat;
      targetLng = coords.lng;
      resolvedLabel = coords.label;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLng}&current=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code&hourly=soil_moisture_0_to_1cm&timezone=auto`;
    const res = await axios.get(url, { timeout: 5000 });

    if (res.data && res.data.current) {
      const cur = res.data.current;
      const hourly = res.data.hourly;
      const rawMoisture = hourly?.soil_moisture_0_to_1cm?.[0];
      const soilMoisture = typeof rawMoisture === 'number' ? Math.round(rawMoisture * 100) : 0;

      let condition = 'Clear Sky';
      if (cur.weather_code >= 51) condition = 'Rain / Showers';
      else if (cur.weather_code >= 1 && cur.weather_code <= 3) condition = 'Partly Cloudy';

      const temp = Math.round(cur.temperature_2m * 10) / 10;
      const humidity = cur.relative_humidity_2m ?? 0;
      const wind = Math.round(cur.wind_speed_10m ?? 0);
      const rainProb = cur.precipitation_probability ?? 0;

      const pestRisk: WeatherData['pestRiskLevel'] =
        humidity > 75 && temp > 28 ? 'High' : humidity > 60 ? 'Moderate' : 'Low';

      return {
        temperatureC: temp,
        condition,
        humidityPct: humidity,
        windSpeedKmh: wind,
        rainProbabilityPct: rainProb,
        soilMoisturePct: soilMoisture,
        pestRiskLevel: pestRisk,
        forecastSummary: `Wind ${wind} km/h • ${rainProb > 40 ? 'Rain expected soon' : 'Dry window expected'}`,
        actionableAdvice: [
          rainProb > 40 ? 'Hold off heavy irrigation; rain expected soon.' : 'Safe window for drip irrigation and nutrient application.',
          `Canopy humidity is ${humidity}%. Inspect leaves for early fungal spores.`,
        ],
        sprayAdvisory:
          wind > 18
            ? 'High wind alert: Delay foliar spraying to prevent drift.'
            : 'Normal wind speeds: Good window for morning spraying.',
        isRealtime: true,
        locationName: resolvedLabel,
      };
    }
  } catch (err) {
    console.warn('Live weather fetch failed:', err);
  }
  return null;
};
