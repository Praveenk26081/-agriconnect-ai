-- ========================================================
-- AGRICONNECT AI - COMPLETE COMBINED SUPABASE SETUP SCRIPT
-- Contains: Schema, Digital Twin & IoT, RLS, Storage Buckets
-- ========================================================



-- >>>>>>>>>>>>> START OF schema.sql <<<<<<<<<<<<<

-- ========================================================
-- AGRICONNECT AI - ENTERPRISE DATABASE SCHEMA (POSTGRESQL 15+ / SUPABASE)
-- Fully normalized relational architecture across all 7 user roles and 15 modules.
-- ========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- -------------------------------------------------------------
-- 1. ENUMS & ROLES
-- -------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role_enum AS ENUM (
        'farmer',
        'labour',
        'buyer',
        'seller',
        'agriculture_expert',
        'animal_seller',
        'admin'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE job_status_enum AS ENUM ('open', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE app_status_enum AS ENUM ('pending', 'under_review', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE order_status_enum AS ENUM ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE payment_status_enum AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE crop_stage_enum AS ENUM (
        'Planning',
        'Seed Selection',
        'Sowing',
        'Germination',
        'Vegetative Growth',
        'Flowering',
        'Fruit/Grain Development',
        'Harvest',
        'Selling'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- -------------------------------------------------------------
-- 2. USER PROFILES & ROLES EXTENSION TABLES
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roles (
    id SERIAL PRIMARY KEY,
    name user_role_enum UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role user_role_enum NOT NULL DEFAULT 'farmer',
    avatar_url TEXT,
    date_of_birth DATE,
    gender VARCHAR(20),
    state VARCHAR(100) DEFAULT 'Punjab',
    district VARCHAR(100) DEFAULT 'Ludhiana',
    taluk VARCHAR(100),
    village VARCHAR(100),
    pincode VARCHAR(10),
    preferred_language VARCHAR(10) DEFAULT 'en', -- en, hi, ta, te
    agriconnect_id VARCHAR(50) UNIQUE,
    bio TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.farmers (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_size_acres NUMERIC(8,2) DEFAULT 0.00,
    soil_type VARCHAR(100) DEFAULT 'Alluvial Loam',
    primary_crops TEXT[] DEFAULT '{}',
    farming_experience_years INTEGER DEFAULT 0,
    irrigation_type VARCHAR(100) DEFAULT 'Drip Irrigation',
    kisan_credit_card_no VARCHAR(50),
    organic_certified BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.labours (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    skills TEXT[] DEFAULT '{}',
    daily_wage NUMERIC(10,2) DEFAULT 0.00,
    experience_years INTEGER DEFAULT 0,
    work_availability BOOLEAN DEFAULT TRUE,
    preferred_work_location VARCHAR(150),
    labour_card_no VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS public.buyers (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_name VARCHAR(150),
    gst_number VARCHAR(20),
    trade_license VARCHAR(50),
    preferred_categories TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.sellers (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_name VARCHAR(150),
    business_type VARCHAR(80) DEFAULT 'FARM_PRODUCE',
    gst_number VARCHAR(20),
    verified_seller BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.experts (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    qualification VARCHAR(150),
    specialization VARCHAR(150),
    license_no VARCHAR(50),
    rating NUMERIC(3,2) DEFAULT 5.00,
    consultation_fee NUMERIC(10,2) DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS public.animal_sellers (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_name VARCHAR(150),
    livestock_types TEXT[] DEFAULT '{}',
    license_no VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS public.admins (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    admin_level VARCHAR(50) DEFAULT 'superadmin',
    department VARCHAR(100)
);

-- -------------------------------------------------------------
-- 3. DIGITAL AGRICONNECT CARDS (QR VERIFICATION)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farmer_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    card_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., AGF-2026-000001
    qr_code_data TEXT NOT NULL,
    issued_date DATE DEFAULT CURRENT_DATE,
    government_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.labour_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    labour_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    card_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., AGL-2026-000001
    qr_code_data TEXT NOT NULL,
    welfare_board_reg_no VARCHAR(80),
    issued_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 4. FARM & CROP MANAGEMENT
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_name VARCHAR(150) NOT NULL,
    total_area_acres NUMERIC(8,2) NOT NULL CHECK (total_area_acres > 0),
    soil_type VARCHAR(100),
    irrigation_source VARCHAR(100),
    latitude NUMERIC(10,8),
    longitude NUMERIC(11,8),
    address TEXT,
    district VARCHAR(100) DEFAULT 'Ludhiana',
    state VARCHAR(100) DEFAULT 'Punjab',
    farm_image_url TEXT,
    boundary_geojson JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.farm_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_in_farm VARCHAR(50) DEFAULT 'worker',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    area_planted_acres NUMERIC(8,2) NOT NULL,
    planting_date DATE NOT NULL,
    expected_harvest_date DATE,
    growth_stage VARCHAR(50) DEFAULT 'Vegetative Growth',
    health_status VARCHAR(50) DEFAULT 'Optimal',
    crop_image_url TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crop_stages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_id UUID NOT NULL REFERENCES public.crops(id) ON DELETE CASCADE,
    stage_name crop_stage_enum NOT NULL,
    stage_order INTEGER NOT NULL,
    started_at DATE,
    completed_at DATE,
    status VARCHAR(30) DEFAULT 'pending', -- pending, in_progress, completed
    notes TEXT
);

CREATE TABLE IF NOT EXISTS public.crop_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_id UUID NOT NULL REFERENCES public.crops(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crop_expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_id UUID REFERENCES public.crops(id) ON DELETE SET NULL,
    farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category VARCHAR(80) NOT NULL, -- Seeds, Fertilizer, Labour, Irrigation, Pesticide, Equipment, Transport, Other
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crop_yields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_id UUID REFERENCES public.crops(id) ON DELETE SET NULL,
    farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    actual_yield_quantity NUMERIC(10,2) NOT NULL,
    unit VARCHAR(30) DEFAULT 'Quintals',
    quality_grade VARCHAR(30) DEFAULT 'Grade A',
    harvest_date DATE NOT NULL DEFAULT CURRENT_DATE,
    revenue_realized NUMERIC(12,2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.disease_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop_id UUID REFERENCES public.crops(id) ON DELETE SET NULL,
    image_url TEXT NOT NULL,
    detected_disease VARCHAR(150) NOT NULL,
    confidence_score NUMERIC(5,2) NOT NULL,
    severity VARCHAR(30) DEFAULT 'Moderate',
    organic_remedy TEXT,
    chemical_remedy TEXT,
    preventative_steps TEXT[],
    disclaimer TEXT DEFAULT 'AI-generated guidance. Consult a qualified agricultural expert before applying chemical treatments.',
    expert_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    prediction_type VARCHAR(50) NOT NULL, -- Disease, Crop Recommendation, Yield, Weather Advisory
    input_data JSONB NOT NULL,
    output_result JSONB NOT NULL,
    confidence_score NUMERIC(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 5. WEATHER TELEMETRY & ADVISORIES
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.weather_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_city VARCHAR(100) NOT NULL,
    location_district VARCHAR(100) DEFAULT 'Ludhiana',
    state VARCHAR(100) DEFAULT 'Punjab',
    temperature NUMERIC(5,2) NOT NULL,
    humidity INTEGER NOT NULL,
    rainfall_mm NUMERIC(6,2) DEFAULT 0.0,
    rain_probability INTEGER DEFAULT 0,
    wind_speed_kmh NUMERIC(5,2),
    forecast_summary TEXT,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.weather_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    alert_type VARCHAR(80) NOT NULL, -- Rain, Wind, Heat, Frost
    severity VARCHAR(30) DEFAULT 'warning',
    message TEXT NOT NULL,
    valid_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 6. MARKETPLACE & PAYMENTS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_name VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES public.product_categories(id) ON DELETE SET NULL,
    category VARCHAR(80) DEFAULT 'Farm Produce',
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price_per_unit NUMERIC(10,2) NOT NULL CHECK (price_per_unit >= 0),
    unit VARCHAR(30) NOT NULL DEFAULT 'kg',
    quantity_available NUMERIC(10,2) NOT NULL CHECK (quantity_available >= 0),
    location_district VARCHAR(100) DEFAULT 'Ludhiana',
    location_state VARCHAR(100) DEFAULT 'Punjab',
    image_url TEXT,
    is_organic BOOLEAN DEFAULT FALSE,
    is_verified_seller BOOLEAN DEFAULT TRUE,
    harvest_date DATE,
    rating NUMERIC(3,2) DEFAULT 5.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    seller_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
    status order_status_enum DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    payment_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
    subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0)
);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    payer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(50) DEFAULT 'UPI', -- UPI, Card, NetBanking, TestMode
    transaction_ref VARCHAR(100) UNIQUE,
    status payment_status_enum DEFAULT 'PENDING',
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_type VARCHAR(30) DEFAULT 'product', -- product, worker, farmer
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- -------------------------------------------------------------
-- 7. LABOUR MARKETPLACE & EQUIPMENT RENTALS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    work_type VARCHAR(80) DEFAULT 'Harvesting', -- Planting, Harvesting, Irrigation, Spraying, Weeding, Animal care, Equipment operation
    skills_required TEXT[] DEFAULT '{}',
    daily_wage NUMERIC(10,2) NOT NULL CHECK (daily_wage > 0),
    duration_days INTEGER DEFAULT 1,
    location_district VARCHAR(100) DEFAULT 'Ludhiana',
    location_state VARCHAR(100) DEFAULT 'Punjab',
    workers_needed INTEGER DEFAULT 1,
    start_date DATE DEFAULT CURRENT_DATE,
    status job_status_enum DEFAULT 'open',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    applicant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status app_status_enum DEFAULT 'pending',
    proposed_wage NUMERIC(10,2),
    notes TEXT,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, applicant_id)
);

CREATE TABLE IF NOT EXISTS public.equipment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    equipment_type VARCHAR(80) NOT NULL, -- Tractor, Rotavator, Harvester, Sprayer, Drone
    rate_per_day NUMERIC(10,2) NOT NULL CHECK (rate_per_day >= 0),
    rate_per_hour NUMERIC(10,2) DEFAULT 0.00,
    location_district VARCHAR(100) DEFAULT 'Ludhiana',
    location_state VARCHAR(100) DEFAULT 'Punjab',
    image_url TEXT,
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.equipment_rentals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_cost NUMERIC(12,2) NOT NULL,
    status app_status_enum DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 8. SOCIAL COMMUNITY & REALTIME MESSAGING
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    video_url TEXT,
    post_type VARCHAR(30) DEFAULT 'post', -- post, expert_tip, crop_update, question
    district VARCHAR(100),
    crop_tag VARCHAR(80),
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.followers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150),
    is_group BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    media_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 9. GOVERNMENT SERVICES & SUBSIDIES
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.government_schemes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scheme_name VARCHAR(200) NOT NULL,
    category VARCHAR(80) NOT NULL, -- Farmer Schemes, Labour Welfare, Insurance, Loans, Subsidies, Training
    description TEXT NOT NULL,
    eligibility_criteria TEXT NOT NULL,
    benefits TEXT NOT NULL,
    documents_required TEXT[] DEFAULT '{}',
    state VARCHAR(100) DEFAULT 'All India',
    district VARCHAR(100) DEFAULT 'All',
    official_url TEXT NOT NULL,
    info_source VARCHAR(150) DEFAULT 'Ministry of Agriculture & Farmers Welfare, Govt of India',
    last_verified DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subsidy_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    scheme_id UUID NOT NULL REFERENCES public.government_schemes(id) ON DELETE CASCADE,
    application_no VARCHAR(100) UNIQUE NOT NULL,
    status app_status_enum DEFAULT 'pending',
    remarks TEXT,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 10. IOT SMART FARMING ARCHITECTURE
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sensor_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    device_serial VARCHAR(100) UNIQUE NOT NULL,
    device_name VARCHAR(150) NOT NULL,
    device_type VARCHAR(80) DEFAULT 'Soil & Telemetry Station',
    battery_pct INTEGER DEFAULT 100,
    is_online BOOLEAN DEFAULT TRUE,
    last_ping_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sensor_readings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES public.sensor_devices(id) ON DELETE CASCADE,
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    soil_moisture_pct NUMERIC(5,2) NOT NULL,
    soil_temperature_c NUMERIC(5,2) NOT NULL,
    air_temperature_c NUMERIC(5,2) NOT NULL,
    air_humidity_pct INTEGER NOT NULL,
    water_level_pct NUMERIC(5,2) DEFAULT 80.0,
    battery_pct INTEGER DEFAULT 95,
    is_simulated BOOLEAN DEFAULT TRUE,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 11. FINANCE, TRANSACTIONS & NOTIFICATIONS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.income (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
    source VARCHAR(100) NOT NULL, -- Crop Sale, Equipment Rental, Govt Subsidy
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    income_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
    category VARCHAR(80) NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    transaction_type VARCHAR(50) NOT NULL, -- CREDIT, DEBIT
    category VARCHAR(80) NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    reference_id UUID,
    description TEXT,
    status VARCHAR(30) DEFAULT 'COMPLETED',
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info', -- info, success, warning, alert, order, job
    link_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    target_table VARCHAR(100),
    target_id UUID,
    ip_address VARCHAR(50),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'dark',
    language VARCHAR(10) DEFAULT 'en',
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_alerts BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 12. PERFORMANCE OPTIMIZED INDEXES
-- -------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_agriconnect_id ON public.profiles(agriconnect_id);
CREATE INDEX IF NOT EXISTS idx_farms_farmer ON public.farms(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crops_farm ON public.crops(farm_id);
CREATE INDEX IF NOT EXISTS idx_crop_expenses_farm ON public.crop_expenses(farm_id);
CREATE INDEX IF NOT EXISTS idx_crop_yields_farm ON public.crop_yields(farm_id);
CREATE INDEX IF NOT EXISTS idx_disease_reports_farmer ON public.disease_reports(farmer_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller ON public.orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_jobs_employer ON public.jobs(employer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_job_applications_job ON public.job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_author ON public.community_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON public.messages(sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_device ON public.sensor_readings(device_id);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_recorded_at ON public.sensor_readings(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_government_schemes_category ON public.government_schemes(category);


-- >>>>>>>>>>>>> END OF schema.sql <<<<<<<<<<<<<



-- >>>>>>>>>>>>> START OF 002_digital_twin_and_iot.sql <<<<<<<<<<<<<

-- ========================================================
-- AGRICONNECT AI - DIGITAL TWIN, CROP DIARY & IOT EXTENSION SCHEMA
-- Migration: 002_digital_twin_and_iot.sql
-- ========================================================

-- 1. FARM FIELDS & DIGITAL TWIN PARCELS
CREATE TABLE IF NOT EXISTS public.farm_fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_name VARCHAR(150) NOT NULL, -- e.g., Field A - North Orchard
    area_acres NUMERIC(8,2) NOT NULL CHECK (area_acres > 0),
    soil_type VARCHAR(100) DEFAULT 'Alluvial Sandy Loam',
    crop_name VARCHAR(100) NOT NULL DEFAULT 'Hybrid Tomato',
    crop_variety VARCHAR(100) DEFAULT 'Abhinav High-Yield',
    planting_date DATE NOT NULL DEFAULT CURRENT_DATE - INTERVAL '52 days',
    expected_harvest_date DATE NOT NULL DEFAULT CURRENT_DATE + INTERVAL '45 days',
    crop_stage VARCHAR(60) DEFAULT 'Fruit Formation', -- Germination, Vegetative, Flowering, Fruit/Grain Fill, Harvest
    health_status VARCHAR(50) DEFAULT 'Optimal', -- Optimal, Healthy, Needs Attention, Critical
    soil_moisture_pct NUMERIC(5,2) DEFAULT 68.0,
    temperature_c NUMERIC(5,2) DEFAULT 28.5,
    irrigation_status VARCHAR(100) DEFAULT 'Adequate • Drip Automated',
    disease_status VARCHAR(50) DEFAULT 'Low Risk • No Pathogen',
    expected_yield_qty NUMERIC(10,2) DEFAULT 140.0,
    yield_unit VARCHAR(30) DEFAULT 'Quintals',
    expenses_amount NUMERIC(12,2) DEFAULT 95000.00,
    expected_revenue_amount NUMERIC(12,2) DEFAULT 448000.00,
    profit_amount NUMERIC(12,2) DEFAULT 353000.00,
    boundary_coordinates JSONB, -- GeoJSON Polygon coordinates
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. FIELD BOUNDARIES & GIS DATA
CREATE TABLE IF NOT EXISTS public.field_boundaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID UNIQUE NOT NULL REFERENCES public.farm_fields(id) ON DELETE CASCADE,
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    geojson_polygon JSONB NOT NULL,
    centroid_lat NUMERIC(10,8) NOT NULL DEFAULT 30.9010,
    centroid_lng NUMERIC(11,8) NOT NULL DEFAULT 75.8573,
    perimeter_meters NUMERIC(10,2),
    area_sqm NUMERIC(12,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. CROP HISTORY ARCHIVE
CREATE TABLE IF NOT EXISTS public.crop_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID REFERENCES public.farm_fields(id) ON DELETE SET NULL,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    season VARCHAR(40) DEFAULT 'Rabi', -- Kharif, Rabi, Zaid
    year INTEGER NOT NULL DEFAULT 2025,
    yield_achieved NUMERIC(10,2) NOT NULL,
    yield_unit VARCHAR(30) DEFAULT 'Quintals',
    revenue_amount NUMERIC(12,2) NOT NULL,
    expenses_amount NUMERIC(12,2) NOT NULL,
    profit_amount NUMERIC(12,2) NOT NULL,
    soil_health_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. FIELD HEALTH & AGRONOMIC TELEMETRY
CREATE TABLE IF NOT EXISTS public.field_health (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID NOT NULL REFERENCES public.farm_fields(id) ON DELETE CASCADE,
    health_score INTEGER NOT NULL CHECK (health_score BETWEEN 0 AND 100),
    ndvi_index NUMERIC(4,3) DEFAULT 0.78, -- 0.0 to 1.0
    chlorophyll_index NUMERIC(4,2) DEFAULT 45.2,
    pest_risk_level VARCHAR(30) DEFAULT 'Low', -- Low, Moderate, High
    disease_risk_level VARCHAR(30) DEFAULT 'Low',
    weather_stress VARCHAR(50) DEFAULT 'None',
    recommendation TEXT,
    inspected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. FIELD IRRIGATION & WATER CONSUMPTION
CREATE TABLE IF NOT EXISTS public.field_irrigation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID NOT NULL REFERENCES public.farm_fields(id) ON DELETE CASCADE,
    irrigation_type VARCHAR(80) DEFAULT 'Drip Irrigation',
    valve_status VARCHAR(20) DEFAULT 'CLOSED', -- OPEN, CLOSED, AUTO
    flow_rate_lpm NUMERIC(8,2) DEFAULT 120.0,
    last_run_at TIMESTAMP WITH TIME ZONE,
    next_scheduled_at TIMESTAMP WITH TIME ZONE,
    total_water_litres_consumed NUMERIC(14,2) DEFAULT 0.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. FIELD FINANCIALS BREAKDOWN
CREATE TABLE IF NOT EXISTS public.field_financials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID UNIQUE NOT NULL REFERENCES public.farm_fields(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    seeds_cost NUMERIC(10,2) DEFAULT 15000.00,
    fertilizer_cost NUMERIC(10,2) DEFAULT 22500.00,
    labour_cost NUMERIC(10,2) DEFAULT 35000.00,
    machinery_rental_cost NUMERIC(10,2) DEFAULT 14000.00,
    irrigation_power_cost NUMERIC(10,2) DEFAULT 8500.00,
    total_cost NUMERIC(12,2) GENERATED ALWAYS AS (seeds_cost + fertilizer_cost + labour_cost + machinery_rental_cost + irrigation_power_cost) STORED,
    expected_revenue NUMERIC(12,2) DEFAULT 448000.00,
    actual_revenue NUMERIC(12,2) DEFAULT 0.00,
    estimated_profit NUMERIC(12,2) DEFAULT 353000.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. AI CROP DIARY & TIMELINE MONITORING
CREATE TABLE IF NOT EXISTS public.crop_diary_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.farm_fields(id) ON DELETE SET NULL,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop_name VARCHAR(100) NOT NULL,
    crop_stage VARCHAR(60) NOT NULL DEFAULT 'Vegetative Growth',
    week_number INTEGER NOT NULL DEFAULT 1, -- Week 1, Week 2, Week 3, Week 4
    photo_url TEXT NOT NULL,
    plant_height_cm NUMERIC(6,2) DEFAULT 35.0,
    health_status VARCHAR(50) DEFAULT 'Healthy',
    disease_detected VARCHAR(150) DEFAULT 'None (Clear Foliage)',
    ai_confidence_pct NUMERIC(5,2) DEFAULT 94.5,
    ai_observations TEXT DEFAULT 'Vigorous leaf growth, optimal leaf chlorophyll index, no early blight symptoms.',
    weather_summary VARCHAR(150) DEFAULT '28.5°C Partly Sunny, 62% RH',
    farmer_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. SMART IOT HARDWARE & SENSOR GATEWAYS
CREATE TABLE IF NOT EXISTS public.iot_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    device_name VARCHAR(150) NOT NULL,
    device_type VARCHAR(80) NOT NULL DEFAULT 'Soil Moisture & Telemetry Station',
    model_serial VARCHAR(100) UNIQUE NOT NULL,
    mac_address VARCHAR(50),
    lora_deveui VARCHAR(50),
    battery_level INTEGER DEFAULT 95 CHECK (battery_level BETWEEN 0 AND 100),
    is_online BOOLEAN DEFAULT TRUE,
    protocol VARCHAR(30) DEFAULT 'MQTT', -- MQTT, LoRaWAN, HTTP, WebSocket
    last_ping_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.iot_sensors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES public.iot_devices(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.farm_fields(id) ON DELETE SET NULL,
    sensor_type VARCHAR(60) NOT NULL, -- Soil Moisture, Soil pH, Temp & Humidity, Water Level, NPK, Light Intensity
    unit VARCHAR(20) NOT NULL, -- %, °C, pH, Litres, Lux, mg/kg
    last_value NUMERIC(8,2),
    min_safe_threshold NUMERIC(8,2),
    max_safe_threshold NUMERIC(8,2),
    status VARCHAR(30) DEFAULT 'ONLINE' -- ONLINE, WARNING, CRITICAL, OFFLINE
);

CREATE TABLE IF NOT EXISTS public.irrigation_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID NOT NULL REFERENCES public.farm_fields(id) ON DELETE CASCADE,
    device_id UUID REFERENCES public.iot_devices(id) ON DELETE SET NULL,
    trigger_source VARCHAR(50) DEFAULT 'AI_AUTOMATION', -- AI_AUTOMATION, MANUAL_FARMER, SCHEDULED_TIMER
    duration_minutes INTEGER NOT NULL,
    water_volume_litres NUMERIC(10,2) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS public.device_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID UNIQUE NOT NULL REFERENCES public.iot_devices(id) ON DELETE CASCADE,
    status VARCHAR(30) DEFAULT 'LIVE', -- LIVE, OFFLINE, DEGRADED, MAINTENANCE
    signal_rssi INTEGER DEFAULT -65, -- dBm
    battery_pct INTEGER DEFAULT 95,
    firmware_version VARCHAR(40) DEFAULT 'v2.1.0-esp32',
    last_heartbeat TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================================
ALTER TABLE public.farm_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_boundaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_irrigation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_financials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iot_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iot_sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.irrigation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_status ENABLE ROW LEVEL SECURITY;

-- 1. Farm Fields RLS
CREATE POLICY "Farmers can manage their own farm fields"
    ON public.farm_fields FOR ALL
    USING (auth.uid() = farmer_id)
    WITH CHECK (auth.uid() = farmer_id);

-- 2. Crop Diary Entries RLS
CREATE POLICY "Farmers can manage their own crop diary entries"
    ON public.crop_diary_entries FOR ALL
    USING (auth.uid() = farmer_id)
    WITH CHECK (auth.uid() = farmer_id);

-- 3. IoT Devices RLS
CREATE POLICY "Farmers can manage their own IoT devices"
    ON public.iot_devices FOR ALL
    USING (auth.uid() = farmer_id)
    WITH CHECK (auth.uid() = farmer_id);

-- 4. Field Boundaries, Health, Irrigation & Financials RLS
CREATE POLICY "Farmers manage own field boundaries"
    ON public.field_boundaries FOR ALL
    USING (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_boundaries.field_id AND farm_fields.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_boundaries.field_id AND farm_fields.farmer_id = auth.uid()));

CREATE POLICY "Farmers manage own crop history"
    ON public.crop_history FOR ALL
    USING (auth.uid() = farmer_id)
    WITH CHECK (auth.uid() = farmer_id);

CREATE POLICY "Farmers view and manage own field health"
    ON public.field_health FOR ALL
    USING (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_health.field_id AND farm_fields.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_health.field_id AND farm_fields.farmer_id = auth.uid()));

CREATE POLICY "Farmers manage own field irrigation"
    ON public.field_irrigation FOR ALL
    USING (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_irrigation.field_id AND farm_fields.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = field_irrigation.field_id AND farm_fields.farmer_id = auth.uid()));

CREATE POLICY "Farmers manage own field financials"
    ON public.field_financials FOR ALL
    USING (auth.uid() = farmer_id)
    WITH CHECK (auth.uid() = farmer_id);

-- 5. IoT Sensors, Irrigation Events & Device Status RLS
CREATE POLICY "Farmers manage own IoT sensors"
    ON public.iot_sensors FOR ALL
    USING (EXISTS (SELECT 1 FROM public.iot_devices WHERE iot_devices.id = iot_sensors.device_id AND iot_devices.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.iot_devices WHERE iot_devices.id = iot_sensors.device_id AND iot_devices.farmer_id = auth.uid()));

CREATE POLICY "Farmers manage own irrigation events"
    ON public.irrigation_events FOR ALL
    USING (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = irrigation_events.field_id AND farm_fields.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.farm_fields WHERE farm_fields.id = irrigation_events.field_id AND farm_fields.farmer_id = auth.uid()));

CREATE POLICY "Farmers manage own device status"
    ON public.device_status FOR ALL
    USING (EXISTS (SELECT 1 FROM public.iot_devices WHERE iot_devices.id = device_status.device_id AND iot_devices.farmer_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.iot_devices WHERE iot_devices.id = device_status.device_id AND iot_devices.farmer_id = auth.uid()));

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_farm_fields_farmer ON public.farm_fields(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farm_fields_farm ON public.farm_fields(farm_id);
CREATE INDEX IF NOT EXISTS idx_crop_diary_field ON public.crop_diary_entries(field_id);
CREATE INDEX IF NOT EXISTS idx_crop_diary_farmer ON public.crop_diary_entries(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crop_diary_week ON public.crop_diary_entries(week_number);
CREATE INDEX IF NOT EXISTS idx_iot_devices_farmer ON public.iot_devices(farmer_id);
CREATE INDEX IF NOT EXISTS idx_iot_sensors_device ON public.iot_sensors(device_id);


-- >>>>>>>>>>>>> END OF 002_digital_twin_and_iot.sql <<<<<<<<<<<<<



-- >>>>>>>>>>>>> START OF rls_policies.sql <<<<<<<<<<<<<

-- ========================================================
-- AGRICONNECT AI - ENTERPRISE ROW LEVEL SECURITY (RLS) POLICIES
-- Granular, multi-tenant security architecture ensuring data isolation
-- ========================================================

-- Helper function to check if current user is an Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- --------------------------------------------------------
-- 1. Profiles & Roles Security
-- --------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view profiles" 
ON public.profiles FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own profile upon registration" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id OR public.is_admin());

-- Role Extension Tables
ALTER TABLE public.farmers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers data viewable by authenticated users" ON public.farmers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Farmers can manage own details" ON public.farmers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.labours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Labour data viewable by authenticated users" ON public.labours FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Labourers can manage own profile" ON public.labours FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers data viewable by verified users" ON public.buyers FOR SELECT USING (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY "Buyers can manage own company details" ON public.buyers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sellers profile viewable by everyone" ON public.sellers FOR SELECT USING (true);
CREATE POLICY "Sellers can manage own store" ON public.sellers FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

ALTER TABLE public.experts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Experts viewable by everyone" ON public.experts FOR SELECT USING (true);
CREATE POLICY "Experts can manage own credentials" ON public.experts FOR ALL USING (auth.uid() = profile_id OR public.is_admin());

-- --------------------------------------------------------
-- 2. Digital AgriConnect Cards
-- --------------------------------------------------------
ALTER TABLE public.farmer_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmer ID cards viewable by owner or admin" ON public.farmer_cards FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers or Admins manage ID card" ON public.farmer_cards FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.labour_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Labour ID cards viewable by owner or admin" ON public.labour_cards FOR SELECT USING (auth.uid() = labour_id OR public.is_admin());
CREATE POLICY "Labourers or Admins manage Labour card" ON public.labour_cards FOR ALL USING (auth.uid() = labour_id OR public.is_admin());

-- --------------------------------------------------------
-- 3. Farms, Crops & Financials (Strict Isolation)
-- --------------------------------------------------------
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers can view own farms" ON public.farms FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers can create farms" ON public.farms FOR INSERT WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "Farmers can update own farms" ON public.farms FOR UPDATE USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers can delete own farms" ON public.farms FOR DELETE USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers can view own crops" ON public.crops FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Farmers can create crops" ON public.crops FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = farm_id AND farms.farmer_id = auth.uid()));
CREATE POLICY "Farmers can update own crops" ON public.crops FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Farmers can delete own crops" ON public.crops FOR DELETE 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = crops.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());

ALTER TABLE public.crop_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private expense records for owner" ON public.crop_expenses FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.crop_yields ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private yield records for owner" ON public.crop_yields FOR ALL USING (auth.uid() = farmer_id OR public.is_admin());

ALTER TABLE public.disease_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers view own disease scans" ON public.disease_reports FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "Farmers record disease scan" ON public.disease_reports FOR INSERT WITH CHECK (auth.uid() = farmer_id);

-- --------------------------------------------------------
-- 4. Marketplace & Orders
-- --------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse marketplace products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Sellers can add products" ON public.products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Sellers can update own products" ON public.products FOR UPDATE USING (auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Sellers can delete own products" ON public.products FOR DELETE USING (auth.uid() = seller_id OR public.is_admin());

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers and Sellers can view their own orders" ON public.orders FOR SELECT 
USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Buyers can place orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Sellers or Admins can update order fulfillment" ON public.orders FOR UPDATE 
USING (auth.uid() = seller_id OR public.is_admin())
WITH CHECK (auth.uid() = seller_id OR public.is_admin());
CREATE POLICY "Buyers can cancel pending orders" ON public.orders FOR UPDATE 
USING (auth.uid() = buyer_id AND status = 'pending')
WITH CHECK (auth.uid() = buyer_id AND status = 'cancelled');

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payers can view own payments" ON public.payments FOR SELECT USING (auth.uid() = payer_id OR public.is_admin());

-- --------------------------------------------------------
-- 5. Labour Marketplace & Applications
-- --------------------------------------------------------
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse jobs" ON public.jobs FOR SELECT USING (true);
CREATE POLICY "Employers can post jobs" ON public.jobs FOR INSERT WITH CHECK (auth.uid() = employer_id);
CREATE POLICY "Employers can update own jobs" ON public.jobs FOR UPDATE USING (auth.uid() = employer_id OR public.is_admin());

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants and Job posters can view applications" ON public.job_applications FOR SELECT 
USING (auth.uid() = applicant_id OR EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = job_applications.job_id AND jobs.employer_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Labourers can apply for jobs" ON public.job_applications FOR INSERT WITH CHECK (auth.uid() = applicant_id);
CREATE POLICY "Employers can update application status" ON public.job_applications FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = job_applications.job_id AND jobs.employer_id = auth.uid()) OR public.is_admin());

-- --------------------------------------------------------
-- 6. Community, Realtime Messages & Notifications
-- --------------------------------------------------------
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Community posts are public" ON public.community_posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update/delete own posts" ON public.community_posts FOR ALL USING (auth.uid() = author_id OR public.is_admin());

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only conversation participants can read messages" ON public.messages FOR SELECT 
USING (auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin());
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notification read state" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- --------------------------------------------------------
-- 7. Government Schemes & IoT Sensors
-- --------------------------------------------------------
ALTER TABLE public.government_schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Government schemes viewable by all" ON public.government_schemes FOR SELECT USING (true);
CREATE POLICY "Only Admins can modify schemes" ON public.government_schemes FOR ALL USING (public.is_admin());

ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers view own sensor readings" ON public.sensor_readings FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.farms WHERE farms.id = sensor_readings.farm_id AND farms.farmer_id = auth.uid()) OR public.is_admin());


-- >>>>>>>>>>>>> END OF rls_policies.sql <<<<<<<<<<<<<



-- >>>>>>>>>>>>> START OF storage_setup.sql <<<<<<<<<<<<<

-- ========================================================
-- AGRICONNECT AI - SUPABASE STORAGE BUCKETS & POLICIES
-- ========================================================

-- 1. Create Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('crop-disease-images', 'crop-disease-images', true),
    ('marketplace-products', 'marketplace-products', true),
    ('community-media', 'community-media', true),
    ('digital-id-cards', 'digital-id-cards', true),
    ('profile-avatars', 'profile-avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Storage Policies for Crop Disease Images
CREATE POLICY "Public Read Crop Disease Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'crop-disease-images');

CREATE POLICY "Authenticated Farmers Upload Disease Images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'crop-disease-images' AND auth.role() = 'authenticated');

-- 3. Storage Policies for Marketplace Products
CREATE POLICY "Public Read Marketplace Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'marketplace-products');

CREATE POLICY "Sellers Upload Product Images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'marketplace-products' AND auth.role() = 'authenticated');

-- 4. Storage Policies for Community Media
CREATE POLICY "Public Read Community Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-media');

CREATE POLICY "Authenticated Users Upload Community Media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'community-media' AND auth.role() = 'authenticated');

-- 5. Storage Policies for Profile Avatars
CREATE POLICY "Public Read Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-avatars');

CREATE POLICY "Users Upload Own Avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'profile-avatars' AND auth.role() = 'authenticated');


-- >>>>>>>>>>>>> END OF storage_setup.sql <<<<<<<<<<<<<

