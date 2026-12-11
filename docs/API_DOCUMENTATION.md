# AgriConnect AI - Enterprise REST API Specification

**Base URL**: `http://localhost:8000/api/v1`  
**Interactive Swagger Docs**: `http://localhost:8000/docs`

---

## 1. Authentication & Profiles (`/api/v1/auth`)
- `POST /auth/login`: Authenticate user and issue JWT token.
- `POST /auth/register`: Register new user profile with assigned role (`farmer`, `buyer`, `labour`, `expert`, `admin`).
- `GET /auth/profile`: Get current profile metadata.

---

## 2. Universal Dashboard (`/api/v1/dashboard`)
- `GET /dashboard/metrics`: Summary stats (`revenue`, `expenses`, `profit`, `weather_condition`, `active_tasks`).
- `GET /dashboard/tasks`: List today's agricultural tasks with completion status.

---

## 3. Farmer Module (`/api/v1/farmer`)
- `GET /farmer/farms`: List registered farms.
- `POST /farmer/farms`: Register a new farm landholding.
- `GET /farmer/crops`: Get active crop growth lifecycles.
- `GET /farmer/expenses`: Retrieve farm expenditure ledger.

---

## 4. Marketplace (`/api/v1/marketplace`)
- `GET /marketplace/products`: Filter products by category, state, and organic badge.
- `POST /marketplace/orders`: Place direct produce order with UPI Escrow hold.

---

## 5. Labour & Equipment (`/api/v1/labour`)
- `GET /labour/jobs`: Get active agricultural job listings.
- `GET /labour/equipment`: List available rental farm machinery (Tractors, Drones).

---

## 6. Community Hub (`/api/v1/community`)
- `GET /community/posts`: Fetch community posts & short video reels.
- `GET /community/experts`: List verified agronomist experts available for booking.

---

## 7. AI Module (`/api/v1/ai`)
- `POST /ai/diagnose`: Multipart form upload leaf image for OpenCV preprocessing & MobileNetV3 classification.
- `POST /ai/recommend-crop`: Recommend optimal crops based on soil NPK, pH, rainfall.
- `POST /ai/predict-yield`: Predict total harvest tonnage based on farm acreage and inputs.

---

## 8. Government Services (`/api/v1/govt`)
- `GET /govt/schemes`: Directory of subsidies, insurance, and loans.
- `GET /govt/pmkisan/{aadhaar}`: Track PM-Kisan installment payment status.
- `POST /govt/check-eligibility`: Evaluate 3-step scheme eligibility.

---

## 9. Admin Panel (`/api/v1/admin`)
- `GET /admin/stats`: Get enterprise platform metrics.
- `GET /admin/users`: List users for verification and moderation.
