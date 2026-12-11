import { supabase } from './supabase';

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

export const INITIAL_IOT_SENSORS: IoTSensorMetric[] = [
  {
    id: 's-01',
    name: 'North Acre Soil Moisture Probe #1',
    sensor_type: 'Soil Moisture',
    field_name: 'Field A - Tomato',
    value: '68%',
    numeric_value: 68,
    unit: '% VWC',
    status: 'OPTIMAL',
    battery_level: 94,
    last_updated: '2 mins ago',
    protocol: 'MQTT',
  },
  {
    id: 's-02',
    name: 'Canopy Micro-Climate Node',
    sensor_type: 'Temperature & Humidity',
    field_name: 'Field B - Wheat',
    value: '28.5°C • 62%',
    numeric_value: 28.5,
    unit: '°C / % RH',
    status: 'LIVE',
    battery_level: 89,
    last_updated: 'Just now',
    protocol: 'LoRaWAN',
  },
  {
    id: 's-03',
    name: 'Field Precision pH Sensor',
    sensor_type: 'Soil pH',
    field_name: 'Field A - Tomato',
    value: '6.7 pH',
    numeric_value: 6.7,
    unit: 'pH',
    status: 'OPTIMAL',
    battery_level: 96,
    last_updated: '5 mins ago',
    protocol: 'ESP32 HTTP',
  },
  {
    id: 's-04',
    name: 'Main Borewell Water Level',
    sensor_type: 'Water Tank Level',
    field_name: 'Central Pump House',
    value: '84% (4,200 L)',
    numeric_value: 84,
    unit: 'Litres',
    status: 'LIVE',
    battery_level: 100,
    last_updated: '1 min ago',
    protocol: 'MQTT',
  },
  {
    id: 's-05',
    name: 'Soil NPK Telemetry Probe',
    sensor_type: 'NPK Nitrogen',
    field_name: 'Field B - Wheat',
    value: '185 mg/kg (Adequate)',
    numeric_value: 185,
    unit: 'mg/kg',
    status: 'LIVE',
    battery_level: 91,
    last_updated: '12 mins ago',
    protocol: 'LoRaWAN',
  },
  {
    id: 's-06',
    name: 'Solar Par Radiation Sensor',
    sensor_type: 'Light Intensity',
    field_name: 'Open Weather Mast',
    value: '82,400 Lux',
    numeric_value: 82400,
    unit: 'Lux',
    status: 'LIVE',
    battery_level: 98,
    last_updated: 'Just now',
    protocol: 'ESP32 HTTP',
  },
  {
    id: 's-07',
    name: 'Central Drip Automated Pump Valve',
    sensor_type: 'Pump Controller',
    field_name: 'Pump Station #1',
    value: 'RUNNING (Auto Schedule)',
    numeric_value: 1,
    unit: 'Status',
    status: 'OPTIMAL',
    battery_level: 100,
    last_updated: 'Live Stream',
    protocol: 'WebSocket',
  },
];

export const getIoTSensors = async (): Promise<IoTSensorMetric[]> => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('iot_sensors').select('*');
      if (!error && data && data.length > 0) {
        return data as IoTSensorMetric[];
      }
    }
  } catch (_) {}

  const saved = localStorage.getItem('agri_iot_sensors');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (_) {}
  }

  return INITIAL_IOT_SENSORS;
};
