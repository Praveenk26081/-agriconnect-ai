import { supabase } from './supabase';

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

export const INITIAL_FIELDS: FarmField[] = [
  {
    id: 'f-001',
    farm_id: 'farm-main',
    farmer_id: 'u-farmer-01',
    field_name: 'Field A - North Orchard',
    area_acres: 4.0,
    soil_type: 'Alluvial Sandy Loam',
    crop_name: 'Hybrid Tomato',
    crop_variety: 'Abhinav High-Yield',
    planting_date: '2026-01-10',
    expected_harvest_date: '2026-05-15',
    crop_stage: 'Fruit/Grain Development',
    health_status: 'Optimal',
    soil_moisture_pct: 68,
    temperature_c: 28.5,
    irrigation_status: 'Adequate • Drip Automated (Next 08:00 AM)',
    disease_status: 'Low Risk • No Pathogen',
    expected_yield_qty: 140,
    yield_unit: 'Quintals',
    expenses_amount: 95000,
    expected_revenue_amount: 448000,
    profit_amount: 353000,
    coordinates: [
      { lat: 30.9020, lng: 75.8560 },
      { lat: 30.9035, lng: 75.8585 },
      { lat: 30.9015, lng: 75.8595 },
      { lat: 30.9005, lng: 75.8570 },
    ],
  },
  {
    id: 'f-002',
    farm_id: 'farm-main',
    farmer_id: 'u-farmer-01',
    field_name: 'Field B - Central Basin',
    area_acres: 8.0,
    soil_type: 'Deep Alluvial Clay Loam',
    crop_name: 'Sharbati Wheat',
    crop_variety: 'HD-2967 Rust Resistant',
    planting_date: '2025-11-20',
    expected_harvest_date: '2026-04-10',
    crop_stage: 'Flowering',
    health_status: 'Optimal',
    soil_moisture_pct: 72,
    temperature_c: 27.8,
    irrigation_status: 'Optimal • Tube Well Drip System',
    disease_status: 'Low Risk • Leaf Rust Checked',
    expected_yield_qty: 165,
    yield_unit: 'Quintals',
    expenses_amount: 119500,
    expected_revenue_amount: 400125,
    profit_amount: 280625,
    coordinates: [
      { lat: 30.8990, lng: 75.8550 },
      { lat: 30.9010, lng: 75.8570 },
      { lat: 30.8995, lng: 75.8590 },
      { lat: 30.8975, lng: 75.8565 },
    ],
  },
  {
    id: 'f-003',
    farm_id: 'farm-main',
    farmer_id: 'u-farmer-01',
    field_name: 'Field C - East Wetland',
    area_acres: 3.5,
    soil_type: 'Alluvial Clayey Loam',
    crop_name: 'Basmati Rice',
    crop_variety: 'Pusa 1121 Extra Long',
    planting_date: '2026-02-15',
    expected_harvest_date: '2026-10-30',
    crop_stage: 'Vegetative Growth',
    health_status: 'Healthy',
    soil_moisture_pct: 85,
    temperature_c: 29.2,
    irrigation_status: 'Submerged • Alternate Wetting & Drying',
    disease_status: 'Moderate • Mild Leaf Streak Monitor',
    expected_yield_qty: 75,
    yield_unit: 'Quintals',
    expenses_amount: 62000,
    expected_revenue_amount: 288750,
    profit_amount: 226750,
    coordinates: [
      { lat: 30.9015, lng: 75.8600 },
      { lat: 30.9030, lng: 75.8625 },
      { lat: 30.9010, lng: 75.8635 },
      { lat: 30.8995, lng: 75.8610 },
    ],
  },
];

export const getFarmerFields = async (farmerId?: string): Promise<FarmField[]> => {
  try {
    if (farmerId && supabase) {
      const { data, error } = await supabase
        .from('farm_fields')
        .select('*')
        .eq('farmer_id', farmerId);
      
      if (!error && data && data.length > 0) {
        return data as FarmField[];
      }
    }
  } catch (err) {
    console.warn('Falling back to local digital twin field state:', err);
  }

  // Load from local storage or fallback
  const saved = localStorage.getItem('agri_digital_twin_fields');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (_) {}
  }

  return INITIAL_FIELDS;
};

export const saveFarmerField = async (field: Partial<FarmField>): Promise<FarmField> => {
  const current = await getFarmerFields();
  const newField: FarmField = {
    id: field.id || `f-${Date.now().toString().slice(-4)}`,
    farm_id: field.farm_id || 'farm-main',
    farmer_id: field.farmer_id || 'u-farmer-01',
    field_name: field.field_name || 'New Field Parcel',
    area_acres: field.area_acres || 2.5,
    soil_type: field.soil_type || 'Alluvial Loam',
    crop_name: field.crop_name || 'Maize',
    crop_variety: field.crop_variety || 'Hybrid Pioneer',
    planting_date: field.planting_date || new Date().toISOString().split('T')[0],
    expected_harvest_date: field.expected_harvest_date || '2026-07-20',
    crop_stage: field.crop_stage || 'Vegetative Growth',
    health_status: field.health_status || 'Healthy',
    soil_moisture_pct: field.soil_moisture_pct || 70,
    temperature_c: field.temperature_c || 28.5,
    irrigation_status: field.irrigation_status || 'Automated Drip',
    disease_status: field.disease_status || 'Low Risk',
    expected_yield_qty: field.expected_yield_qty || 50,
    yield_unit: field.yield_unit || 'Quintals',
    expenses_amount: field.expenses_amount || 30000,
    expected_revenue_amount: field.expected_revenue_amount || 120000,
    profit_amount: (field.expected_revenue_amount || 120000) - (field.expenses_amount || 30000),
  };

  const updated = [...current.filter((f) => f.id !== newField.id), newField];
  localStorage.setItem('agri_digital_twin_fields', JSON.stringify(updated));

  try {
    if (supabase) {
      await supabase.from('farm_fields').upsert(newField);
    }
  } catch (_) {}

  return newField;
};

export const calculateFarmHealthScore = (fields: FarmField[], weatherSoilMoisture = 68): number => {
  if (!fields.length) return 85;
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
