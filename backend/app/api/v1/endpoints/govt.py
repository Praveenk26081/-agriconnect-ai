from fastapi import APIRouter, Depends
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.models.schemas import (
    PMKisanStatusRequest,
    PMKisanStatusResponse,
    SchemeEligibilityRequest,
)

router = APIRouter()


@router.get("/schemes", summary="List Government Schemes & Subsidies")
def get_schemes():
    return [
        {
            "id": "s1",
            "title": "PM-Kisan Samman Nidhi",
            "category": "pm-kisan",
            "description": "Direct income support of ₹6,000 per year in 3 equal installments for cultivable landholding farmer families.",
            "eligibility_criteria": "Landholding up to 2 hectares in government records.",
            "financial_benefit": "₹6,000 / year DB Transfer",
            "official_url": "https://pmkisan.gov.in",
        },
        {
            "id": "s2",
            "title": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            "category": "insurance",
            "description": "Comprehensive yield insurance coverage against natural calamities, pests & diseases.",
            "eligibility_criteria": "All farmers growing notified crops in notified areas.",
            "financial_benefit": "Up to 90% crop loss compensation",
            "official_url": "https://pmfby.gov.in",
        },
        {
            "id": "s3",
            "title": "Kisan Credit Card (KCC) Low-Interest Agri Loan",
            "category": "loan",
            "description": "Concessional credit to farmers for crop cultivation, post-harvest expenses, and farm maintenance.",
            "eligibility_criteria": "All farmers, tenant farmers, and oral lessees.",
            "financial_benefit": "Loans up to ₹3 Lakh at 4% effective interest rate",
            "official_url": "https://agricoop.nic.in",
        },
    ]


@router.post("/pmkisan/status", response_model=PMKisanStatusResponse, summary="Track PM-Kisan Beneficiary Status")
def track_pm_kisan(
    payload: PMKisanStatusRequest,
    current_user: dict = Depends(get_current_user),
):
    masked_suffix = payload.aadhaar_or_reg[-4:]
    log_audit_event("govt_pmkisan_lookup", current_user["id"], f"PMK-****{masked_suffix}")
    return PMKisanStatusResponse(
        registration_id=f"PMK-****{masked_suffix}",
        beneficiary_name="Verified Beneficiary",
        bank_account_linked=True,
        last_installment_paid="16th Installment (₹2,000) Credited on 15-Feb-2026",
        status="Active / Approved",
    )


@router.post("/check-eligibility", summary="Evaluate Scheme Eligibility Wizard")
def check_eligibility(
    payload: SchemeEligibilityRequest,
    current_user: dict = Depends(get_current_user),
):
    eligible_schemes = []
    if payload.land_area_acres <= 5:
        eligible_schemes.append("PM-Kisan Samman Nidhi (Small/Marginal Category)")
    if payload.annual_income <= 300000:
        eligible_schemes.append("Subsidized Drip & Micro Irrigation Scheme (80% Subsidy)")
    eligible_schemes.append("PMFBY Crop Insurance")
    eligible_schemes.append("Kisan Credit Card Low-Interest Loan")

    return {
        "status": "success",
        "eligible_count": len(eligible_schemes),
        "recommended_schemes": eligible_schemes,
        "next_steps": "Upload Land Khatauni document to initiate direct portal registration.",
    }
