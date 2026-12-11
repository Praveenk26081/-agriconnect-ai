-- ========================================================
-- AGRICONNECT AI - COMPREHENSIVE SEED DATA (DEVELOPMENT ONLY)
-- Clearly marked DEMO DATA across all 7 user roles and 15 modules
-- ========================================================

-- 1. ROLES
INSERT INTO public.roles (id, name, description) VALUES
(1, 'farmer', 'Primary Agricultural Landowner & Producer'),
(2, 'labour', 'Skilled Farm Worker & Machinery Operator'),
(3, 'buyer', 'Wholesale Agri-Commodity Buyer & Processor'),
(4, 'seller', 'Agro-Inputs, Seeds, Fertilizers & Tools Vendor'),
(5, 'agriculture_expert', 'Certified Agronomist & Plant Pathologist'),
(6, 'animal_seller', 'Livestock, Cattle & Poultry Breeder'),
(7, 'admin', 'AgriConnect AI Enterprise System Administrator')
ON CONFLICT (name) DO NOTHING;

-- 2. DEMO PROFILES (All 7 User Roles)
INSERT INTO public.profiles (id, full_name, email, phone, role, avatar_url, date_of_birth, gender, state, district, taluk, village, pincode, preferred_language, agriconnect_id, bio, is_verified) VALUES
('00000000-0000-0000-0000-000000000001', 'Rajesh Patel', 'rajesh.farmer@agriconnect.ai', '+91 9876543210', 'farmer', 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80', '1982-05-14', 'Male', 'Punjab', 'Ludhiana', 'Samrala', 'Village GT Road', '141114', 'en', 'AGF-2026-000001', 'Progressive organic wheat and basmati rice producer cultivating 15.5 acres.', true),
('00000000-0000-0000-0000-000000000002', 'Suresh Kumar', 'suresh.labour@agriconnect.ai', '+91 9765432109', 'labour', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', '1988-11-20', 'Male', 'Haryana', 'Karnal', 'Gharaunda', 'Karnal Suburbs', '132001', 'hi', 'AGL-2026-000001', 'Certified combine harvester operator and solar drip irrigation technician.', true),
('00000000-0000-0000-0000-000000000003', 'Anita Sharma', 'anita.buyer@agriconnect.ai', '+91 9812345678', 'buyer', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80', '1985-03-22', 'Female', 'Delhi', 'New Delhi', 'Connaught Place', 'Central Delhi', '110001', 'en', 'AGB-2026-000001', 'Procurement lead for Organic Mart Supermarkets sourcing directly from farm gates.', true),
('00000000-0000-0000-0000-000000000004', 'Vikram Singh', 'vikram.seller@agriconnect.ai', '+91 9823456789', 'seller', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', '1979-08-10', 'Male', 'Punjab', 'Ludhiana', 'Ludhiana West', 'Ferozepur Road', '141001', 'en', 'AGS-2026-000001', 'Authorized distributor for certified organic bio-fertilizers and high-germination seeds.', true),
('00000000-0000-0000-0000-000000000005', 'Dr. Ramesh Verma', 'dr.verma@agriconnect.ai', '+91 9988776655', 'agriculture_expert', 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80', '1975-01-15', 'Male', 'Punjab', 'Chandigarh', 'Sector 17', 'Chandigarh Hub', '160017', 'en', 'AGE-2026-000001', 'Ph.D. in Plant Pathology with 18+ years experience in cereal rust & blast management.', true),
('00000000-0000-0000-0000-000000000006', 'Gurpreet Cattle Farm', 'gurpreet.animal@agriconnect.ai', '+91 9890123456', 'animal_seller', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80', '1984-07-19', 'Male', 'Punjab', 'Patiala', 'Nabha', 'Nabha Farm', '147201', 'en', 'AGA-2026-000001', 'Breeder of pure Murrah buffaloes and Sahiwal dairy cows with pedigree records.', true),
('00000000-0000-0000-0000-000000000007', 'System Admin', 'admin@agriconnect.ai', '+91 9000011122', 'admin', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80', '1990-12-01', 'Male', 'Karnataka', 'Bengaluru', 'Koramangala', 'Tech Park', '560034', 'en', 'ADM-2026-000001', 'Lead Platform Administrator for AgriConnect AI Enterprise Infrastructure.', true)
ON CONFLICT (id) DO NOTHING;

-- Role Extensions
INSERT INTO public.farmers (profile_id, farm_size_acres, soil_type, primary_crops, farming_experience_years, irrigation_type, kisan_credit_card_no, organic_certified) VALUES
('00000000-0000-0000-0000-000000000001', 15.50, 'Alluvial Loam', ARRAY['Sharbati Wheat', 'Basmati Rice', 'Hybrid Tomato'], 14, 'Tube Well & Drip System', 'KCC-PB-2026-88412', true)
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.labours (profile_id, skills, daily_rate, experience_years, work_availability, preferred_work_location, labour_card_no) VALUES
('00000000-0000-0000-0000-000000000002', ARRAY['Combine Harvester Operator', 'Solar Drip Irrigation Setup', 'Foliar Spraying', 'Tilling'], 850.00, 8, true, 'Karnal & Ludhiana Districts', 'LBR-HR-98412')
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.buyers (profile_id, company_name, gst_number, trade_license, preferred_categories) VALUES
('00000000-0000-0000-0000-000000000003', 'Organic Harvest Foods Ltd', '07AAAAA0000A1Z5', 'TL-DL-2024-5519', ARRAY['grains', 'vegetables', 'organic_inputs'])
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.sellers (profile_id, business_name, business_type, gst_number, verified_seller) VALUES
('00000000-0000-0000-0000-000000000004', 'Kisan Bio Agri Inputs Pvt Ltd', 'AGRO_INPUTS', '03BBBBB1111B2Z6', true)
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.experts (profile_id, qualification, specialization, license_no, rating, consultation_fee) VALUES
('00000000-0000-0000-0000-000000000005', 'Ph.D. Plant Pathology (PAU)', 'Cereal Diseases & Soil Nutrition', 'EXP-PB-2021-99', 4.95, 0.00)
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.animal_sellers (profile_id, farm_name, livestock_types, license_no) VALUES
('00000000-0000-0000-0000-000000000006', 'Royal Murrah Dairy Farm', ARRAY['Murrah Buffaloes', 'Sahiwal Cows', 'Desi Poultry'], 'ANM-PB-4402')
ON CONFLICT (profile_id) DO NOTHING;

INSERT INTO public.admins (profile_id, admin_level, department) VALUES
('00000000-0000-0000-0000-000000000007', 'superadmin', 'Platform Operations & Moderation')
ON CONFLICT (profile_id) DO NOTHING;

-- 3. DIGITAL AGRICONNECT ID CARDS (DEMO)
INSERT INTO public.farmer_cards (id, farmer_id, card_number, qr_code_data, issued_date, government_verified) VALUES
('11000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'AGF-2026-000001', 'https://agriconnect.ai/verify/AGF-2026-000001', '2026-01-15', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.labour_cards (id, labour_id, card_number, qr_code_data, welfare_board_reg_no, issued_date) VALUES
('11000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'AGL-2026-000001', 'https://agriconnect.ai/verify/AGL-2026-000001', 'WB-HR-2025-7718', '2026-02-10')
ON CONFLICT (id) DO NOTHING;

-- 4. FARMS & CROPS
INSERT INTO public.farms (id, farmer_id, farm_name, total_area_acres, soil_type, irrigation_source, latitude, longitude, address, district, state) VALUES
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Green Horizon Organic Farm', 15.50, 'Alluvial Loam', 'Tube Well & Drip System', 30.9010, 75.8573, 'Village GT Road, Samrala, Ludhiana', 'Ludhiana', 'Punjab')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.crops (id, farm_id, crop_name, variety, area_planted_acres, planting_date, expected_harvest_date, growth_stage, health_status) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Sharbati Wheat', 'HD-2967', 8.00, '2025-11-15', '2026-04-10', 'Flowering', 'Optimal'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Basmati Rice', 'Pusa 1121', 7.50, '2026-06-20', '2026-10-30', 'Vegetative Growth', 'Healthy')
ON CONFLICT (id) DO NOTHING;

-- 5. CROP EXPENSES & YIELDS
INSERT INTO public.crop_expenses (id, crop_id, farm_id, farmer_id, category, amount, description, expense_date) VALUES
('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Seeds', 24000.00, 'Certified Sharbati Wheat Seeds HD-2967 (8 bags)', '2025-11-10'),
('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Fertilizer', 38000.00, 'Organic Bio-NPK compost and vermicompost bags', '2025-11-20'),
('50000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Labour', 45000.00, 'Land preparation, ridge making and sowing daily wages', '2025-11-25')
ON CONFLICT (id) DO NOTHING;

-- 6. PRODUCT CATEGORIES & MARKETPLACE
INSERT INTO public.product_categories (id, name, slug, description, icon_name) VALUES
(1, 'Farm Produce', 'farm-produce', 'Fresh vegetables, fruits, and organic crops direct from farmers', 'Wheat'),
(2, 'Seeds & Plants', 'seeds-plants', 'High germination certified seeds and saplings', 'Sprout'),
(3, 'Fertilizers & Bio-Inputs', 'fertilizers', 'Organic fertilizers, compost, and bio-nutrients', 'FlaskConical'),
(4, 'Tools & Equipment', 'tools-equipment', 'Sprayers, drip lines, tractors, and farm implements', 'Wrench'),
(5, 'Livestock & Cattle', 'livestock', 'Pedigree dairy cattle, buffaloes, and poultry', 'Tractor')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.products (id, seller_id, category_id, category, title, description, price_per_unit, unit, quantity_available, location_district, location_state, image_url, is_organic, is_verified_seller, rating) VALUES
('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 1, 'Farm Produce', 'Premium Organic Sharbati Wheat', 'Grade-A 100% naturally grown Sharbati Wheat, chemical-free and moisture tested.', 42.00, 'kg', 5000.00, 'Ludhiana', 'Punjab', 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80', true, true, 4.90),
('30000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 1, 'Farm Produce', 'Fresh Vine Ripened Tomatoes', 'Firm, juicy, naturally grown field tomatoes harvested at peak flavor.', 28.00, 'kg', 1200.00, 'Ludhiana', 'Punjab', 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80', true, true, 4.75),
('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 1, 'Farm Produce', 'Aromatic Pusa 1121 Basmati Rice', 'Extra long grain export quality basmati paddy batch.', 95.00, 'kg', 3000.00, 'Ludhiana', 'Punjab', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80', false, true, 4.85),
('30000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 3, 'Fertilizers & Bio-Inputs', 'Certified Bio Neem Cake Fertilizer (50kg)', 'Natural neem cake providing slow-release nitrogen and protecting against root nematodes.', 1450.00, 'bag', 200.00, 'Ludhiana', 'Punjab', 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80', true, true, 4.90)
ON CONFLICT (id) DO NOTHING;

-- 7. LABOUR JOBS & EQUIPMENT
INSERT INTO public.jobs (id, employer_id, title, description, work_type, skills_required, daily_wage, duration_days, location_district, location_state, workers_needed, status) VALUES
('60000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Combine Harvester Operators Needed', 'Experienced harvester operators needed for 15-acre wheat crop harvesting.', 'Harvesting', ARRAY['Combine Harvester Operation', 'Grain Bagging'], 850.00, 3, 'Ludhiana', 'Punjab', 4, 'open'),
('60000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Micro-Drip Lateral Technicians', 'Installation and testing of drip lines and lateral emitters across tomato fields.', 'Irrigation', ARRAY['Drip Irrigation Setup', 'Filter Cleaning'], 900.00, 2, 'Ludhiana', 'Punjab', 2, 'open')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.equipment (id, owner_id, title, equipment_type, rate_per_day, rate_per_hour, location_district, location_state, image_url, available) VALUES
('70000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'John Deere 5050D 50HP 4WD Tractor', 'Tractor', 2500.00, 450.00, 'Karnal', 'Haryana', 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=600&q=80', true),
('70000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', 'DJI Agras T40 Precision Agri-Drone', 'Sprayer Drone', 4000.00, 800.00, 'Ludhiana', 'Punjab', 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=600&q=80', true)
ON CONFLICT (id) DO NOTHING;

-- 8. VERIFIED GOVERNMENT SCHEMES (OFFICIAL SOURCES)
INSERT INTO public.government_schemes (id, scheme_name, category, description, eligibility_criteria, benefits, documents_required, state, district, official_url, info_source, last_verified) VALUES
('40000000-0000-0000-0000-000000000001', 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)', 'Farmer Schemes', 'Central sector scheme providing income support to landholding farmer families across the country.', 'Small and marginal farmer families with cultivable landholding up to 2 hectares.', '₹6,000 per year in three equal 4-monthly installments of ₹2,000 directly into Aadhaar-seeded bank accounts.', ARRAY['Aadhaar Card', 'Land Ownership Record (Khatauni)', 'Aadhaar-Linked Bank Account Details'], 'All India', 'All', 'https://pmkisan.gov.in', 'Ministry of Agriculture & Farmers Welfare, Government of India', '2026-08-15'),
('40000000-0000-0000-0000-000000000002', 'Pradhan Mantri Fasal Bima Yojana (PMFBY)', 'Insurance', 'Comprehensive crop insurance against non-preventable natural risks from pre-sowing to post-harvest.', 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.', 'Comprehensive risk coverage with farmer premium limited to 2% for Kharif, 1.5% for Rabi, and 5% for commercial/horticultural crops.', ARRAY['Land Record Copy / Sowing Certificate', 'Bank Passbook', 'Aadhaar Card', 'Crop Sowing Declaration'], 'All India', 'All', 'https://pmfby.gov.in', 'Ministry of Agriculture & Farmers Welfare, Government of India', '2026-08-15'),
('40000000-0000-0000-0000-000000000003', 'PM-KUSUM Solar Agriculture Pump Scheme', 'Subsidies', 'Support for farmers to install standalone off-grid and grid-connected solar agriculture pumps.', 'Individual farmers, water user associations, and farmer producer organizations (FPOs).', 'Up to 60% capital subsidy (30% Central + 30% State) on solar pump installation; farmer contributes 10-40%.', ARRAY['Land Ownership Documents', 'Identity Proof', 'Bank Details', 'Electricity Connection Status Proof'], 'All India', 'All', 'https://pmkusum.mnre.gov.in', 'Ministry of New and Renewable Energy (MNRE), Government of India', '2026-08-01'),
('40000000-0000-0000-0000-000000000004', 'Kisan Credit Card (KCC) Scheme', 'Loans', 'Provides adequate and timely credit support from the banking system for agricultural inputs and operational expenses.', 'All farmers, individual/joint borrowers, tenant farmers, and oral lessees.', 'Concessional credit limit up to ₹3 Lakh at an effective interest rate of 4% per annum upon prompt repayment.', ARRAY['Application Form', 'Land Records / Cultivation Proof', 'ID and Address Proof (Aadhaar / Voter ID)'], 'All India', 'All', 'https://agricoop.gov.in', 'Department of Agriculture & Farmers Welfare, Govt of India', '2026-07-20'),
('40000000-0000-0000-0000-000000000005', 'Per Drop More Crop (Micro Irrigation Fund)', 'Subsidies', 'Financial assistance for installing micro-irrigation systems (Drip and Sprinkler) for efficient water use.', 'All categories of farmers, with prioritized support for small and marginal farmers.', 'Subsidy assistance of up to 55% for small/marginal farmers and 45% for other farmers on micro-irrigation setups.', ARRAY['Land Ownership Certificate', 'Soil/Water Test Report', 'Bank Passbook Copy', 'Aadhaar Card'], 'All India', 'All', 'https://pmksy.gov.in', 'Ministry of Agriculture & Farmers Welfare, Government of India', '2026-08-10')
ON CONFLICT (id) DO NOTHING;

-- 9. SOCIAL COMMUNITY POSTS
INSERT INTO public.community_posts (id, author_id, title, content, post_type, district, crop_tag, likes_count, comments_count) VALUES
('80000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', 'Expert Guidance: Preventing Yellow Rust in Sharbati Wheat', 'With morning humidity above 65% in Ludhiana, inspect lower leaf surfaces for yellow powdery pustules. If detected early, foliar spray of Propiconazole 25% EC @ 1ml/L provides excellent control.', 'expert_tip', 'Ludhiana', 'Wheat', 28, 6),
('80000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Successful 100% Organic Drip Cycle on 8 Acres', 'Completed our bio-fertigation cycle with fermented neem cake and Jeevamrutha through drip laterals. Crop vigor and leaf chlorophyll levels are excellent.', 'crop_update', 'Ludhiana', 'Wheat', 19, 3)
ON CONFLICT (id) DO NOTHING;

-- 10. IOT SENSOR DEVICE & TELEMETRY
INSERT INTO public.sensor_devices (id, farm_id, device_serial, device_name, device_type, battery_pct, is_online) VALUES
('90000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'AGRI-IOT-PB-8801', 'Field Station Alpha (Wheat Zone)', 'Soil Moisture & Telemetry Station', 98, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sensor_readings (id, device_id, farm_id, soil_moisture_pct, soil_temperature_c, air_temperature_c, air_humidity_pct, water_level_pct, battery_pct, is_simulated) VALUES
('91000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 42.50, 22.40, 28.50, 65, 82.00, 98, true)
ON CONFLICT (id) DO NOTHING;
