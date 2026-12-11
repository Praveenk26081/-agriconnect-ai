# AgriConnect AI - Enterprise Agricultural Ecosystem

AgriConnect AI is an enterprise-grade full-stack digital agricultural ecosystem connecting **Farmers**, **Buyers**, **Labourers**, **Agricultural Experts**, and **Platform Admins**.

---

## 9 System Modules

1. **Authentication & Profile**: Supabase Auth, phone/email login, multi-role context switching, universal profile management.
2. **Universal Dashboard**: Live weather telemetry, financial metrics (Revenue, Expenses, Profit), today's tasks list, government scheme alerts, and daily AI agronomic advisory.
3. **Farmer Module**: Farm landholding registry, active crop growth lifecycle tracking, farm expense ledger, historical yield logs, past AI disease scan history, and agri calendar.
4. **Marketplace**: Direct B2B crop catalog, category filtering, search, organic certification badge, product details modal, buy & price bid, UPI Escrow payment hold simulation.
5. **Labour & Equipment**: Agricultural job board, daily wage worker search directory by skill & rating, machinery rental grid (Tractors, Spraying Drones), labour welfare cards.
6. **Community Hub**: Discussion feed, short video reels carousel, upvote/comments interaction, verified agronomist experts directory with 1-on-1 consultation booking.
7. **AI Precision Suite**:
   - 🌿 **AI Plant Disease Scanner**: OpenCV preprocessing + MobileNetV3 deep learning classification with confidence score %, organic & chemical remedies.
   - 🌾 **AI Crop Recommender**: Soil NPK, pH, rainfall, temperature suitability engine.
   - 📈 **AI Harvest Yield Predictor**: Acreage and fertilizer regression model.
   - 🎙️ **AI Agri Voice Assistant**: Speech synthesis & recognition for hands-free queries.
8. **Government Services Portal**: PM-Kisan Samman Nidhi installment status tracker, PMFBY crop insurance, solar pump subsidies, Kisan Credit Card loans, 3-step Scheme Eligibility Wizard.
9. **Enterprise Admin Panel**: Global platform analytics (users, trade volume, AI scans), user verification and moderation directory, system notification broadcast generator.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Axios, Lucide React Icons.
- **Backend**: Python 3.11, FastAPI, Pydantic, OpenCV, MobileNetV3 AI Engine, Uvicorn.
- **Database**: PostgreSQL 15+, Supabase Authentication, Row Level Security (RLS) policies across 34 tables.

---

## Quick Start Guide

### 1. Database Setup
Execute the scripts in order in your Supabase SQL Editor:
```bash
database/schema.sql
database/rls_policies.sql
database/seeds.sql
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
FastAPI Swagger API docs will be available at `http://localhost:8000/docs`.

### 3. Frontend Setup (React 18 + Vite)
```bash
cd frontend
npm install
npm run dev
```
The web application will launch at `http://localhost:5173`.
