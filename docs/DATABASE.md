# AgriConnect AI - Database Architecture & Schema Reference

AgriConnect AI utilizes **PostgreSQL 15+** managed via **Supabase** with full **Row Level Security (RLS)**, automated triggers, JSONB telemetry support, and 38 relational tables organized across 10 functional modules.

---

## 1. Entity-Relationship Overview

```
+----------------------------------------------------------------------------------------+
|                                    PROFILES & ROLES                                    |
|  profiles (id, full_name, email, role, agriconnect_id, state, district, bio)          |
|    ├── farmers (farm_size_acres, soil_type, primary_crops, kisan_credit_card_no)        |
|    ├── labours (skills, daily_wage, experience_years, work_availability, labour_card_no)|
|    ├── buyers (company_name, gst_number, trade_license, preferred_categories)          |
|    ├── sellers (business_name, business_type, gst_number, verified_seller)            |
|    ├── experts (qualification, specialization, license_no, rating, consultation_fee)  |
|    ├── animal_sellers (farm_name, livestock_types, license_no)                        |
|    └── admins (admin_level, department)                                               |
+----------------------------------------------------------------------------------------+
       |                                      |                                   |
       v                                      v                                   v
+------------------+                 +------------------+               +-------------------+
|  FARM & CROPS    |                 |   MARKETPLACE    |               |  LABOUR & JOBS    |
|  farms           |                 |  products        |               |  jobs             |
|  crops           |                 |  orders          |               |  job_applications |
|  crop_stages     |                 |  order_items     |               |  equipment        |
|  crop_expenses   |                 |  payments        |               |  equipment_rentals|
|  crop_yields     |                 |  reviews         |               +-------------------+
|  disease_reports |                 |  wishlists       |                         |
|  sensor_readings |                 +------------------+                         |
+------------------+                          |                                   |
       |                                      v                                   v
       +----------------------------> +---------------------------------------------------+
                                      |            DIGITAL CARDS & COMMUNITY             |
                                      |  farmer_cards (AGF-2026-000001, QR Code)          |
                                      |  labour_cards (AGL-2026-000001, QR Code)          |
                                      |  community_posts, post_comments, post_likes       |
                                      |  messages, conversations, notifications           |
                                      |  government_schemes, subsidy_applications         |
                                      +---------------------------------------------------+
```

---

## 2. Table Specifications

### 2.1 Profiles & Identity
- `profiles`: Core user records linked to Supabase Auth (`auth.users.id`). Stores full name, phone, district, state, preferred language (`en`, `hi`, `ta`, `te`), role, and unique `agriconnect_id`.
- `farmer_cards`: Stores verified digital ID card data (`AGF-YYYY-XXXXXX`), QR verification URL, issue date, and verification seal.
- `labour_cards`: Stores digital labour card data (`AGL-YYYY-XXXXXX`), welfare board registration, skills array, and daily wage benchmarks.

### 2.2 Farm & Crop Management
- `farms`: Multi-acre agricultural holdings with GPS coordinates, soil type, and irrigation source.
- `crops`: Plantings tracked across 9 lifecycle stages (Planning → Sowing → Harvest → Selling).
- `crop_expenses`: Itemized input costs (Seeds, Fertilizer, Labour, Irrigation, Pesticide, Equipment, Transport).
- `crop_yields`: Harvested quantities, realized market revenue, and quality grading.
- `disease_reports`: OpenCV lesion ratios, MobileNetV3 diagnostic predictions, confidence scores, organic remedies, and chemical protection recommendations.

### 2.3 Marketplace & Payments
- `products`: Agricultural produce, seeds, bio-fertilizers, machinery, and livestock listings.
- `orders`: Transaction tracking between buyers and sellers.
- `order_items`: Line-item breakdown of quantity and price per unit.
- `payments`: Payment gateway audit trail (UPI, Card, Test Mode) with status (`PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`).

### 2.4 Labour & Equipment
- `jobs`: Farm labour listings with required skills, duration, wage per day, and worker quota.
- `job_applications`: Applications submitted by registered labourers.
- `equipment`: Machinery available for rent (Tractors, Drones, Harvesters, Rotavators) with hourly/daily rates.

### 2.5 Government Services & IoT
- `government_schemes`: Official welfare schemes (PM-Kisan, PMFBY, KUSUM, KCC) with verified eligibility rules and official application portals.
- `subsidy_applications`: In-app subsidy eligibility submissions and status tracking.
- `sensor_devices`: IoT telemetry nodes installed on farms.
- `sensor_readings`: Real-time and simulated telemetry (Soil Moisture %, Soil Temp, Air Temp, Humidity %, Water Level %).

---

## 3. Row Level Security (RLS) Policy Matrix

| Table | SELECT | INSERT | UPDATE | DELETE |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | Public | Auth Owner (`auth.uid() = id`) | Auth Owner / Admin | Admin only |
| `farms` | Farm Owner / Admin | Farm Owner | Farm Owner / Admin | Farm Owner / Admin |
| `crops` | Farm Owner / Admin | Farm Owner | Farm Owner / Admin | Farm Owner / Admin |
| `crop_expenses` | Farm Owner / Admin | Farm Owner | Farm Owner / Admin | Farm Owner / Admin |
| `products` | Public | Seller (`auth.uid() = seller_id`) | Seller / Admin | Seller / Admin |
| `orders` | Buyer & Seller / Admin | Buyer | Buyer & Seller / Admin | Admin only |
| `jobs` | Public | Employer | Employer / Admin | Employer / Admin |
| `job_applications`| Applicant & Employer | Applicant | Employer / Admin | Applicant / Admin |
| `community_posts` | Public | Auth User | Author / Admin | Author / Admin |
| `messages` | Sender & Receiver | Sender | Sender | Admin only |
| `government_schemes`| Public | Admin only | Admin only | Admin only |
