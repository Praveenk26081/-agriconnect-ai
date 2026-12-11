import { supabase, isSupabaseConfigured } from './supabase';
import { api, isApiConfigured } from './api';

export interface IoTSensorMetric {
  id: string;
  name: string;
  sensor_type: 'Soil Moisture' | 'Temperature & Humidity' | 'Soil pH' | 'Water Tank Level' | 'NPK Nitrogen' | 'Light Intensity' | 'Pump Controller';
  field_name: string;
  value: string;
  numeric_value: number;
  unit: string;
  status: 'LIVE' | 'OPTIMAL' | 'WARNING' | 'OFFLINE';
  battery_level: number;
  last_updated: string;
  protocol: 'MQTT' | 'LoRaWAN' | 'ESP32 HTTP' | 'WebSocket';
}

export const getIoTSensors = async (): Promise<IoTSensorMetric[]> => {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('iot_sensors').select('*');
      if (!error && data) {
        return data as IoTSensorMetric[];
      }
    }
    if (isApiConfigured) {
      const res = await api.get('/farmer/iot/sensors');
      if (Array.isArray(res.data)) {
        return res.data as IoTSensorMetric[];
      }
    }
  } catch (err) {
    console.warn('Unable to load live IoT sensors:', err);
  }
  return [];
};
