import React, { useState, useEffect } from 'react';
import {
  Sun,
  RefreshCw,
} from 'lucide-react';
import { fetchCurrentWeather, WeatherData } from '../../services/weatherService';

interface WeatherForecastCardProps {
  district?: string;
  state?: string;
}

export const WeatherForecastCard: React.FC<WeatherForecastCardProps> = ({
  district = '',
  state = '',
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');

  const locationQuery = [district, state].filter(Boolean).join(', ') || 'New Delhi, India';

  const loadWeather = async () => {
    setLoading(true);
    const data = await fetchCurrentWeather(undefined, undefined, locationQuery);
    setWeather(data);
    setLoading(false);
    setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  useEffect(() => {
    loadWeather();
  }, [district, state]);

  return (
    <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
            <Sun className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#263238]">Today's Forecast & Agronomic Advisory</h3>
            <p className="text-[11px] text-[#546E7A] font-medium">
              {weather?.locationName || locationQuery}
              {lastRefreshed ? ` • Updated ${lastRefreshed}` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={loadWeather}
          disabled={loading}
          className="p-1.5 rounded-xl text-stone-500 hover:text-[#2E7D32] hover:bg-[#E8F5E9] transition-all"
          title="Refresh Live Weather Telemetry"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#2E7D32]' : ''}`} />
        </button>
      </div>

      {loading && !weather ? (
        <div className="py-6 text-center text-xs text-[#546E7A] font-medium">
          Fetching live Open-Meteo telemetry for {locationQuery}...
        </div>
      ) : !weather ? (
        <div className="py-6 text-center text-xs text-[#546E7A] font-medium">
          Live weather telemetry unavailable for {locationQuery}. Check network connectivity or retry.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 p-4 rounded-2xl bg-[#FFFDF7] border border-stone-200/80 space-y-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl sm:text-4xl font-black text-[#263238] tracking-tight">
                {weather.temperatureC}°C
              </span>
              <span className="text-xs font-bold text-[#2E7D32]">{weather.condition}</span>
            </div>
            <p className="text-xs text-[#546E7A] font-medium">{weather.forecastSummary}</p>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
              <span className="text-[10px] text-[#546E7A] font-bold block">Soil Moisture</span>
              <span className="text-base font-black text-[#2E7D32]">{weather.soilMoisturePct}%</span>
              <span className="text-[9px] text-[#546E7A] block font-medium">Live VWC</span>
            </div>

            <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
              <span className="text-[10px] text-[#546E7A] font-bold block">Humidity</span>
              <span className="text-base font-black text-[#263238]">{weather.humidityPct}%</span>
              <span className="text-[9px] text-[#546E7A] block font-medium">Relative</span>
            </div>

            <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
              <span className="text-[10px] text-[#546E7A] font-bold block">Pest Risk</span>
              <span
                className={`text-base font-black ${
                  weather.pestRiskLevel === 'Low'
                    ? 'text-[#2E7D32]'
                    : weather.pestRiskLevel === 'Moderate'
                    ? 'text-amber-600'
                    : 'text-rose-600'
                }`}
              >
                {weather.pestRiskLevel}
              </span>
              <span className="text-[9px] text-[#546E7A] block font-medium">Calculated</span>
            </div>

            <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
              <span className="text-[10px] text-[#546E7A] font-bold block">Wind Speed</span>
              <span className="text-base font-black text-[#263238]">{weather.windSpeedKmh} km/h</span>
              <span className="text-[9px] text-[#546E7A] block font-medium">Ambient</span>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <div className="p-2.5 rounded-2xl bg-[#E8F5E9]/80 border border-[#2E7D32]/25 text-[#1B5E20] font-medium flex items-start space-x-2">
              <span className="text-sm">🌿</span>
              <p className="text-[11px] leading-snug">
                <strong>Action:</strong> {weather.actionableAdvice[0]}
              </p>
            </div>

            <div className="p-2.5 rounded-2xl bg-[#FFF8E1] border border-[#F9A825]/30 text-[#6D4C41] font-medium flex items-start space-x-2">
              <span className="text-sm">⚠️</span>
              <p className="text-[11px] leading-snug">
                <strong>Spray Advisory:</strong> {weather.sprayAdvisory}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
