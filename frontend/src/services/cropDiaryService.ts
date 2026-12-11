import { supabase, isSupabaseConfigured } from './supabase';
import { api, isApiConfigured } from './api';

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

export const getCropDiaryEntries = async (): Promise<CropDiaryEntry[]> => {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('crop_diary_entries')
        .select('*')
        .order('week_number', { ascending: false });
      if (!error && data) {
        return data as CropDiaryEntry[];
      }
    }
    if (isApiConfigured) {
      const res = await api.get('/farmer/diary');
      if (Array.isArray(res.data)) {
        return res.data as CropDiaryEntry[];
      }
    }
    if (!isSupabaseConfigured && !isApiConfigured) {
      const raw = localStorage.getItem('agri_user_diary_entries');
      return raw ? (JSON.parse(raw) as CropDiaryEntry[]) : [];
    }
  } catch (err) {
    console.warn('Unable to load live crop diary entries:', err);
  }
  return [];
};

export const saveCropDiaryEntry = async (entry: Partial<CropDiaryEntry>): Promise<CropDiaryEntry> => {
  const newEntry: CropDiaryEntry = {
    id: entry.id || `diary-${Date.now()}`,
    farm_id: entry.farm_id || 'primary',
    field_id: entry.field_id || '',
    field_name: entry.field_name || '',
    crop_name: entry.crop_name || '',
    crop_stage: entry.crop_stage || 'Vegetative Growth',
    week_number: Number(entry.week_number || 1),
    photo_url: entry.photo_url || '',
    plant_height_cm: Number(entry.plant_height_cm || 0),
    health_status: entry.health_status || 'Healthy',
    disease_detected: entry.disease_detected || 'None',
    ai_confidence_pct: Number(entry.ai_confidence_pct || 0),
    ai_observations: entry.ai_observations || '',
    weather_summary: entry.weather_summary || '',
    farmer_notes: entry.farmer_notes || '',
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('crop_diary_entries').upsert(newEntry);
    if (error) throw new Error(error.message);
  } else if (isApiConfigured) {
    await api.post('/farmer/diary', newEntry);
  } else {
    const existing: CropDiaryEntry[] = JSON.parse(localStorage.getItem('agri_user_diary_entries') || '[]');
    localStorage.setItem('agri_user_diary_entries', JSON.stringify([newEntry, ...existing]));
  }

  return newEntry;
};
