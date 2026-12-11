import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Radio,
  RefreshCw,
  Sparkles,
  Droplets,
  Thermometer,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { IoTSensorMetric, getIoTSensors } from '../../services/iotService';

export const SmartIoTDashboard: React.FC = () => {
  const [sensors, setSensors] = useState<IoTSensorMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastPing, setLastPing] = useState('Just now');

  useEffect(() => {
    loadSensors();
  }, []);

  const loadSensors = async () => {
    setLoading(true);
    const data = await getIoTSensors();
    setSensors(data);
    setLoading(false);
    setLastPing(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  const onlineCount = sensors.filter((s) => s.status !== 'OFFLINE').length;

  return (
    <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
            <Cpu className="w-5 h-5 text-[#2E7D32]" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#263238] flex items-center space-x-2">
              <span>Smart IoT Telemetry & Precision Sensor Grid</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#E8F5E9] text-[#1B5E20] flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse"></span>
                <span>{onlineCount} Sensors LIVE</span>
              </span>
            </h3>
            <p className="text-[11px] text-[#546E7A] font-medium">
              Hardware-ready LoRaWAN, MQTT & ESP32 mesh nodes • Ping: {lastPing}
            </p>
          </div>
        </div>

        <button
          onClick={loadSensors}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 flex items-center space-x-1 w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Telemetry</span>
        </button>
      </div>

      {/* Sensor Metrics Grid */}
      {sensors.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#546E7A] bg-[#FFFDF7] rounded-2xl border border-stone-200">
          No IoT sensors connected yet. Connect a hardware sensor in Settings to stream live telemetry.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {sensors.map((s) => (
            <div
              key={s.id}
              className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-stone-200/90 space-y-2 hover:border-[#2E7D32] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#546E7A] truncate">{s.field_name}</span>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-[#1B5E20]">
                  {s.protocol}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#263238] block truncate">{s.name}</span>
                <span className="text-base font-black text-[#2E7D32] block tracking-tight mt-0.5">{s.value}</span>
              </div>

              <div className="pt-1.5 border-t border-stone-100 flex items-center justify-between text-[10px] text-[#546E7A]">
                <span>{s.battery_level}%</span>
                <span>{s.last_updated}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
