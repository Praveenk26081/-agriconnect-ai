import { supabase, isSupabaseConfigured } from './supabase';
import { api, isApiConfigured } from './api';

export interface FarmField {
  id: string;
  farm_id: string;
  farmer_id: string;
  field_name: string;
  area_acres: number;
  soil_type: string;
  crop_name: string;
  crop_variety: string;
  planting_date: string;
  expected_harvest_date: string;
  crop_stage: 'Germination' | 'Vegetative Growth' | 'Flowering' | 'Fruit/Grain Development' | 'Harvest' | 'Selling';
  health_status: 'Optimal' | 'Healthy' | 'Needs Attention' | 'Critical';
  soil_moisture_pct: number;
  temperature_c: number;
  irrigation_status: string;
  disease_status: string;
  expected_yield_qty: number;
  yield_unit: string;
  expenses_amount: number;
  expected_revenue_amount: number;
  profit_amount: number;
  coordinates?: { lat: number; lng: number }[];
}

export const getFarmerFields = async (farmerId?: string): Promise<FarmField[]> => {
  try {
    if (isSupabaseConfigured && supabase && farmerId) {
      const { data, error } = await supabase
        .from('farm_fields')
        .select('*')
        .eq('farmer_id', farmerId);
      if (!error && data) {
        return data as FarmField[];
      }
    }

    if (isApiConfigured) {
      const res = await api.get('/farmer/crops');
      if (Array.isArray(res.data)) {
        return res.data.map((c: any) => ({
          id: c.id,
          farm_id: c.farm_id || 'primary',
          farmer_id: farmerId || '',
          field_name: c.field_name || c.crop_name,
          area_acres: Number(c.area_acres || c.area_planted_acres || 0),
          soil_type: c.soil_type || 'Unspecified',
          crop_name: c.crop_name,
          crop_variety: c.variety || '',
          planting_date: c.planting_date || '',
          expected_harvest_date: c.expected_harvest_date || '',
          crop_stage: c.growth_stage || 'Vegetative Growth',
          health_status: c.health_status || 'Healthy',
          soil_moisture_pct: Number(c.soil_moisture_pct || 0),
          temperature_c: Number(c.temperature_c || 0),
          irrigation_status: c.irrigation_status || 'Standard',
          disease_status: c.disease_status || 'None reported',
          expected_yield_qty: Number(c.expected_yield_qty || 0),
          yield_unit: c.yield_unit || 'Quintals',
          expenses_amount: Number(c.expenses_amount || 0),
          expected_revenue_amount: Number(c.expected_revenue_amount || 0),
          profit_amount: Number(c.expected_revenue_amount || 0) - Number(c.expenses_amount || 0),
        }));
      }
    }

    if (!isSupabaseConfigured && !isApiConfigured && farmerId) {
      const raw = localStorage.getItem(`agri_user_fields_${farmerId}`);
      return raw ? (JSON.parse(raw) as FarmField[]) : [];
    }
  } catch (err) {
    console.warn('Unable to fetch live farm fields:', err);
  }
  return [];
};

export const saveFarmerField = async (field: Partial<FarmField>): Promise<FarmField> => {
  const newField: FarmField = {
    id: field.id || `f-${Date.now()}`,
    farm_id: field.farm_id || 'primary',
    farmer_id: field.farmer_id || '',
    field_name: field.field_name || '',
    area_acres: Number(field.area_acres || 0),
    soil_type: field.soil_type || '',
    crop_name: field.crop_name || '',
    crop_variety: field.crop_variety || '',
    planting_date: field.planting_date || new Date().toISOString().split('T')[0],
    expected_harvest_date: field.expected_harvest_date || '',
    crop_stage: field.crop_stage || 'Vegetative Growth',
    health_status: field.health_status || 'Healthy',
    soil_moisture_pct: Number(field.soil_moisture_pct || 0),
    temperature_c: Number(field.temperature_c || 0),
    irrigation_status: field.irrigation_status || '',
    disease_status: field.disease_status || '',
    expected_yield_qty: Number(field.expected_yield_qty || 0),
    yield_unit: field.yield_unit || 'Quintals',
    expenses_amount: Number(field.expenses_amount || 0),
    expected_revenue_amount: Number(field.expected_revenue_amount || 0),
    profit_amount: Number(field.expected_revenue_amount || 0) - Number(field.expenses_amount || 0),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('farm_fields').upsert(newField);
    if (error) throw new Error(error.message);
  } else if (isApiConfigured) {
    await api.post('/farmer/crops', newField);
  } else if (newField.farmer_id) {
    const key = `agri_user_fields_${newField.farmer_id}`;
    const existing: FarmField[] = JSON.parse(localStorage.getItem(key) || '[]');
    const updated = [...existing.filter((f) => f.id !== newField.id), newField];
    localStorage.setItem(key, JSON.stringify(updated));
  }

  return newField;
};

export const calculateFarmHealthScore = (fields: FarmField[]): number => {
  if (!fields.length) return 0;
  let totalScore = 0;

  for (const f of fields) {
    let fieldScore = 80;
    if (f.health_status === 'Optimal') fieldScore += 15;
    else if (f.health_status === 'Healthy') fieldScore += 10;
    else if (f.health_status === 'Needs Attention') fieldScore -= 10;
    else if (f.health_status === 'Critical') fieldScore -= 25;

    if (f.soil_moisture_pct >= 60 && f.soil_moisture_pct <= 80) fieldScore += 5;
    totalScore += Math.min(100, Math.max(20, fieldScore));
  }

  return Math.round(totalScore / fields.length);
};
