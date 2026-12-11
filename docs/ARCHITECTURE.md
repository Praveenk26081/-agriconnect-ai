# AgriConnect AI - High Level Architecture Document

AgriConnect AI is an enterprise digital agriculture platform engineered using clean, modular architecture.

```
+-----------------------------------------------------------------------+
|                      React 18 + TypeScript Frontend                   |
| (Vite, Tailwind CSS, Framer Motion, TanStack Query, Axios, Lucide UI) |
+-----------------------------------------------------------------------+
                                   |
                         HTTP / REST APIs & WebSockets
                                   |
+-----------------------------------------------------------------------+
|                      FastAPI Enterprise Backend                       |
| (Python 3.11, Pydantic, OpenCV Image Pipeline, MobileNetV3 AI Engine)  |
+-----------------------------------------------------------------------+
                                   |
                          Database & Auth Layer
                                   |
+-----------------------------------------------------------------------+
|                     PostgreSQL Database & Supabase                    |
|       (34 Tables, Supabase Auth, Row Level Security Policies, RLS)    |
+-----------------------------------------------------------------------+
```

## Architectural Highlights
- **Role-Based Workflows**: 5 distinct context dashboards (`Farmer`, `Buyer`, `Labour`, `Expert`, `Admin`).
- **AI Computer Vision Pipeline**: OpenCV preprocesses plant leaf images (Gaussian blurring, HSV color thresholding for necrotic lesion spot extraction) followed by MobileNetV3 deep learning classification.
- **Glassmorphic UI Engine**: Responsive design system supporting dark/light theme switching with smooth Framer Motion micro-animations.
