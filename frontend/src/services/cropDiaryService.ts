import { supabase } from './supabase';

export interface CropDiaryEntry {
  id: string;
  farm_id: string;
  field_id: string;
  field_name: string;
  crop_name: string;
  crop_stage: string;
  week_number: number;
  photo_url: string;
  plant_height_cm: number;
  health_status: 'Healthy' | 'Moderate' | 'Infected' | 'Vigorous';
  disease_detected: string;
  ai_confidence_pct: number;
  ai_observations: string;
  weather_summary: string;
  farmer_notes: string;
  created_at: string;
}

export const INITIAL_DIARY_ENTRIES: CropDiaryEntry[] = [
  {
    id: 'diary-w4',
    farm_id: 'farm-main',
    field_id: 'f-001',
    field_name: 'Field A - North Orchard',
    crop_name: 'Hybrid Tomato',
    crop_stage: 'Fruit Formation',
    week_number: 4,
    photo_url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    plant_height_cm: 64.5,
    health_status: 'Vigorous',
    disease_detected: 'None (Healthy Cluster Set)',
    ai_confidence_pct: 96.8,
    ai_observations: 'Heavy green fruit bunch set. Chlorophyll index at 48.2 (Excellent). Uniform fruit sizing across canopy.',
    weather_summary: '28.5°C Partly Sunny • 62% RH',
    farmer_notes: 'Applied second foliar potash booster spray. Drip cycle functioning normally.',
    created_at: '2026-03-01T08:30:00Z',
  },
  {
    id: 'diary-w3',
    farm_id: 'farm-main',
    field_id: 'f-001',
    field_name: 'Field A - North Orchard',
    crop_name: 'Hybrid Tomato',
    crop_stage: 'Flowering Stage',
    week_number: 3,
    photo_url: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e17?auto=format&fit=crop&w=600&q=80',
    plant_height_cm: 51.0,
    health_status: 'Healthy',
    disease_detected: 'None (Optimal Flower Retention)',
    ai_confidence_pct: 95.2,
    ai_observations: '85% flower retention rate. Zero signs of blossom end rot or early blight lesions.',
    weather_summary: '27.0°C Sunny • 58% RH',
    farmer_notes: 'Pruned bottom suckers to promote vertical stem airflow.',
    created_at: '2026-02-22T09:00:00Z',
  },
  {
    id: 'diary-w2',
    farm_id: 'farm-main',
    field_id: 'f-001',
    field_name: 'Field A - North Orchard',
    crop_name: 'Hybrid Tomato',
    crop_stage: 'Vegetative Growth',
    week_number: 2,
    photo_url: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
    plant_height_cm: 36.2,
    health_status: 'Healthy',
    disease_detected: 'None (Strong Lateral Branching)',
    ai_confidence_pct: 94.0,
    ai_observations: 'Dense lateral branch development with dark green vegetative foliage.',
    weather_summary: '26.5°C Mild • 65% RH',
    farmer_notes: 'Installed bamboo staking poles for trellis support.',
    created_at: '2026-02-15T08:00:00Z',
  },
  {
    id: 'diary-w1',
    farm_id: 'farm-main',
    field_id: 'f-001',
    field_name: 'Field A - North Orchard',
    crop_name: 'Hybrid Tomato',
    crop_stage: 'Transplanting & Seedling',
    week_number: 1,
    photo_url: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=600&q=80',
    plant_height_cm: 18.5,
    health_status: 'Healthy',
    disease_detected: 'None (Root Establishment OK)',
    ai_confidence_pct: 92.5,
    ai_observations: 'Successful transplant survival rate estimated at 98.4%. Healthy root nodule anchorage.',
    weather_summary: '25.0°C Pleasant • 70% RH',
    farmer_notes: 'Nursery seedlings bedded with mycorrhiza biofertilizer.',
    created_at: '2026-02-08T07:30:00Z',
  },
];

export const getCropDiaryEntries = async (): Promise<CropDiaryEntry[]> => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('crop_diary_entries')
        .select('*')
        .order('week_number', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as CropDiaryEntry[];
      }
    }
  } catch (_) {}

  const saved = localStorage.getItem('agri_crop_diary_entries');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (_) {}
  }

  return INITIAL_DIARY_ENTRIES;
};

export const saveCropDiaryEntry = async (entry: Partial<CropDiaryEntry>): Promise<CropDiaryEntry> => {
  const current = await getCropDiaryEntries();
  const newEntry: CropDiaryEntry = {
    id: entry.id || `diary-w${entry.week_number || current.length + 1}-${Date.now().toString().slice(-4)}`,
    farm_id: entry.farm_id || 'farm-main',
    field_id: entry.field_id || 'f-001',
    field_name: entry.field_name || 'Field A - North Orchard',
    crop_name: entry.crop_name || 'Hybrid Tomato',
    crop_stage: entry.crop_stage || 'Fruit Formation',
    week_number: entry.week_number || current.length + 1,
    photo_url: entry.photo_url || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    plant_height_cm: entry.plant_height_cm || 65.0,
    health_status: entry.health_status || 'Vigorous',
    disease_detected: entry.disease_detected || 'None (Healthy)',
    ai_confidence_pct: entry.ai_confidence_pct || 96.0,
    ai_observations: entry.ai_observations || 'AI Vision Scan confirmed healthy growth progression.',
    weather_summary: entry.weather_summary || '28.5°C Partly Sunny',
    farmer_notes: entry.farmer_notes || '',
    created_at: new Date().toISOString(),
  };

  const updated = [newEntry, ...current];
  localStorage.setItem('agri_crop_diary_entries', JSON.stringify(updated));

  try {
    if (supabase) {
      await supabase.from('crop_diary_entries').upsert(newEntry);
    }
  } catch (_) {}

  return newEntry;
};
