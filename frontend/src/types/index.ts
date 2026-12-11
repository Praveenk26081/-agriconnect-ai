export type UserRole = 
  | 'farmer' 
  | 'labour' 
  | 'buyer' 
  | 'trader'
  | 'seller' 
  | 'agriculture_expert' 
  | 'veterinarian'
  | 'equipment_owner'
  | 'transport_provider'
  | 'animal_seller' 
  | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: string;
  state?: string;
  district?: string;
  location_city?: string;
  location_state?: string;
  taluk?: string;
  village?: string;
  pincode?: string;
  preferred_language?: string; // en, hi, ta, te
  agriconnect_id?: string;
  bio?: string;
  is_verified: boolean;
  created_at?: string;
  updated_at?: string;

  // Role extensions
  farm_size_acres?: number;
  soil_type?: string;
  primary_crops?: string[];
  farming_experience_years?: number;
  experience_years?: number;
  irrigation_type?: string;
  skills?: string[];
  daily_wage?: number;
  work_availability?: boolean;
  preferred_work_location?: string;
  company_name?: string;
  gst_number?: string;
  business_name?: string;
  specialization?: string;
  qualification?: string;
  license_no?: string;
  livestock_types?: string[];
}

export interface Farm {
  id: string;
  farmer_id: string;
  farm_name: string;
  total_area_acres: number;
  soil_type: string;
  irrigation_source: string;
  address: string;
  district: string;
  state: string;
  latitude?: number;
  longitude?: number;
  farm_image_url?: string;
  created_at?: string;
}

export interface Crop {
  id: string;
  farm_id: string;
  crop_name: string;
  variety?: string;
  area_planted_acres: number;
  planting_date: string;
  expected_harvest_date?: string;
  growth_stage: string;
  health_status: string;
  crop_image_url?: string;
  notes?: string;
  created_at?: string;
}

export interface CropExpense {
  id: string;
  crop_id?: string;
  farm_id: string;
  farmer_id: string;
  category: string;
  amount: number;
  description?: string;
  expense_date: string;
  created_at?: string;
}

export interface CropYield {
  id: string;
  crop_id?: string;
  farm_id: string;
  farmer_id: string;
  actual_yield_quantity: number;
  unit: string;
  quality_grade: string;
  harvest_date: string;
  revenue_realized: number;
  notes?: string;
}

export interface DiseaseScanResult {
  crop_name: string;
  detected_disease: string;
  confidence_score: number;
  severity: string;
  organic_remedy: string;
  chemical_remedy: string;
  preventative_steps: string[];
  disclaimer?: string;
}

export interface MarketplaceProduct {
  id: string;
  seller_id: string;
  seller_name?: string;
  title: string;
  category: string;
  description: string;
  price_per_unit: number;
  unit: string;
  quantity_available: number;
  location_district?: string;
  location_state: string;
  image_url?: string;
  is_organic: boolean;
  is_verified_seller?: boolean;
  harvest_date?: string;
  rating: number;
  created_at?: string;
}

export interface OrderItem {
  id?: string;
  product_id: string;
  product_title?: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Order {
  id: string;
  buyer_id: string;
  buyer_name?: string;
  seller_id?: string;
  seller_name?: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: string;
  items?: OrderItem[];
  payment_status?: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  created_at?: string;
}

export interface LaborJob {
  id: string;
  employer_id?: string;
  employer_name?: string;
  title: string;
  description: string;
  work_type: string;
  skills_required: string[];
  daily_wage: number;
  duration_days: number;
  location_district?: string;
  location_state: string;
  workers_needed: number;
  start_date?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  created_at?: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  applicant_id: string;
  applicant_name?: string;
  proposed_wage?: number;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  applied_at: string;
  notes?: string;
}

export interface EquipmentRental {
  id: string;
  owner_id?: string;
  owner_name?: string;
  title: string;
  equipment_type: string;
  rate_per_day: number;
  rate_per_hour?: number;
  location_district?: string;
  location_state: string;
  image_url?: string;
  available: boolean;
}

export interface DigitalIDCard {
  id: string;
  user_id: string;
  card_number: string;
  card_type: 'farmer' | 'labour' | 'seller' | 'buyer';
  qr_code_data: string;
  issued_date: string;
  government_verified: boolean;
  welfare_board_reg_no?: string;
}

export interface CommunityPost {
  id: string;
  author_id?: string;
  author_name: string;
  author_avatar?: string;
  author_role: string;
  title: string;
  content: string;
  image_url?: string;
  video_url?: string;
  post_type: 'post' | 'expert_tip' | 'crop_update' | 'question';
  district?: string;
  crop_tag?: string;
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  created_at: string;
}

export interface GovernmentScheme {
  id: string;
  scheme_name: string;
  category: string;
  description: string;
  eligibility_criteria: string;
  benefits: string;
  documents_required: string[];
  state: string;
  district: string;
  official_url: string;
  info_source?: string;
  last_verified?: string;
}

export interface SensorReading {
  id: string;
  device_id: string;
  farm_id: string;
  soil_moisture_pct: number;
  soil_temperature_c: number;
  air_temperature_c: number;
  air_humidity_pct: number;
  water_level_pct: number;
  battery_pct: number;
  is_simulated: boolean;
  recorded_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert' | 'order' | 'job';
  link_url?: string;
  is_read: boolean;
  created_at: string;
}
