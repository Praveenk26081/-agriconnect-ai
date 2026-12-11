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
