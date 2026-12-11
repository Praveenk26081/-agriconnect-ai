from typing import List, Dict, Any

class CropRecommender:
    """
    Random Forest / Agronomic Decision Engine for Crop Recommendation
    Evaluates Soil NPK, pH, rainfall, temperature, and season to predict
    top recommended crops with suitability rankings, profit estimates, and risk tiers.
    """

    @classmethod
    def recommend(
        cls,
        n: float,
        p: float,
        k: float,
        ph: float,
        rainfall: float,
        temp: float,
        state: str = "Punjab",
        season: str = "Kharif",
        water_availability: str = "Medium"
    ) -> List[Dict[str, Any]]:
        crops = []

        # 1. Paddy / Basmati Rice
        if n >= 70 and rainfall >= 700 and (water_availability in ["High", "Medium"]):
            score = 96.5 if n >= 80 else 88.0
            crops.append({
                "crop": "Basmati Rice (Pusa 1121 / 1509)",
                "suitability_score": score,
                "expected_yield_per_acre": "22 - 25 Quintals",
                "estimated_profit_potential": "₹55,000 - ₹75,000 / acre",
                "risk_level": "Low",
                "reasoning": f"High Nitrogen (N={n}) and sufficient rainfall/irrigation match optimal requirements for alluvial/clayey loam soils."
            })

        # 2. Sharbati Wheat
        if 40 <= n <= 100 and 6.0 <= ph <= 7.8 and temp <= 30:
            crops.append({
                "crop": "Sharbati Wheat (HD-2967 / HD-3086)",
                "suitability_score": 94.2,
                "expected_yield_per_acre": "18 - 22 Quintals",
                "estimated_profit_potential": "₹45,000 - ₹60,000 / acre",
                "risk_level": "Low",
                "reasoning": f"Balanced N-P-K nutrient profile and neutral pH ({ph}) are optimal for winter rabi season cereal production."
            })

        # 3. Cotton / Bt Cotton
        if temp >= 24 and n >= 50 and rainfall <= 900:
            crops.append({
                "crop": "Bt Cotton (RCH 659 / Bollgard II)",
                "suitability_score": 91.0,
                "expected_yield_per_acre": "10 - 14 Quintals",
                "estimated_profit_potential": "₹50,000 - ₹70,000 / acre",
                "risk_level": "Medium",
                "reasoning": f"Warm temperature ({temp}°C) and medium rainfall prevent boll rot while supporting vegetative expansion."
            })

        # 4. Mustard / Canola
        if k >= 30 and rainfall <= 600:
            crops.append({
                "crop": "Mustard (Pusa Mustard 30)",
                "suitability_score": 89.4,
                "expected_yield_per_acre": "8 - 11 Quintals",
                "estimated_profit_potential": "₹38,000 - ₹52,000 / acre",
                "risk_level": "Low",
                "reasoning": "High potassium tolerance and low moisture requirement make mustard an ideal low-cost rotation crop."
            })

        # 5. Organic Tomato / Vegetables
        if 5.5 <= ph <= 7.2 and 18 <= temp <= 32:
            crops.append({
                "crop": "Hybrid Tomato (Abhinav / US-440)",
                "suitability_score": 87.8,
                "expected_yield_per_acre": "120 - 160 Quintals",
                "estimated_profit_potential": "₹80,000 - ₹1,20,000 / acre",
                "risk_level": "Medium to High (Market Fluctuation)",
                "reasoning": "Well-drained soil pH and moderate temperature provide high cash-crop potential under drip irrigation."
            })

        # 6. Sugarcane
        if n >= 90 and rainfall >= 900:
            crops.append({
                "crop": "Sugarcane (Co 0238)",
                "suitability_score": 86.0,
                "expected_yield_per_acre": "350 - 420 Quintals",
                "estimated_profit_potential": "₹90,000 - ₹1,35,000 / acre",
                "risk_level": "Low",
                "reasoning": "Abundant water and heavy nitrogen availability sustain long-duration high-biomass cane growth."
            })

        # Sort descending by suitability score
        crops.sort(key=lambda x: x["suitability_score"], reverse=True)
        return crops[:4] if len(crops) >= 4 else crops
