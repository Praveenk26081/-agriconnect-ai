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
