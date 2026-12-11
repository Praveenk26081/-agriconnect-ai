import uuid
from fastapi import APIRouter, Depends, HTTPException
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.models.schemas import OrderCreate

router = APIRouter()

CATALOG_PRODUCTS = [
    {
        "id": "30000000-0000-0000-0000-000000000001",
        "seller_name": "Rajesh Patel",
        "title": "Premium Organic Sharbati Wheat",
        "category": "grains",
        "description": "Grade-A 100% naturally grown Sharbati Wheat, chemical-free and lab tested.",
        "price_per_unit": 42.00,
        "unit": "kg",
        "quantity_available": 5000,
        "location_state": "Punjab",
        "image_url": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80",
        "is_organic": True,
        "rating": 4.9,
    },
    {
        "id": "30000000-0000-0000-0000-000000000002",
        "seller_name": "Rajesh Patel",
        "title": "Fresh Harvest Red Tomatoes",
        "category": "vegetables",
        "description": "Firm, juicy, naturally ripened farm tomatoes.",
        "price_per_unit": 28.00,
        "unit": "kg",
        "quantity_available": 1200,
        "location_state": "Punjab",
        "image_url": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
        "is_organic": True,
        "rating": 4.7,
    },
    {
        "id": "30000000-0000-0000-0000-000000000003",
        "seller_name": "Karnal Agri Cooperatives",
        "title": "Export Grade Pusa Basmati Rice",
        "category": "grains",
        "description": "Long grain aromatic Basmati rice processed in certified mill.",
        "price_per_unit": 95.00,
        "unit": "kg",
        "quantity_available": 3000,
        "location_state": "Haryana",
        "image_url": "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
        "is_organic": False,
        "rating": 4.85,
    },
]


@router.get("/products", summary="List Marketplace Products")
def list_products(category: str = None, state: str = None):
    products = CATALOG_PRODUCTS
    if category and category != "all":
        products = [p for p in products if p["category"] == category.lower()]
    if state and state.lower() != "all":
        products = [p for p in products if p["location_state"].lower() == state.lower()]
    return products


@router.post("/orders", summary="Place Produce Order")
def create_order(
    payload: OrderCreate,
    current_user: dict = Depends(get_current_user),
):
    product = next((p for p in CATALOG_PRODUCTS if p["id"] == payload.product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Requested product not found.")
    if payload.quantity > product["quantity_available"]:
        raise HTTPException(status_code=400, detail="Requested quantity exceeds available stock.")

    # Authoritative server-side price & total calculation
    server_total = round(payload.quantity * product["price_per_unit"], 2)
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    log_audit_event("marketplace_order_create", current_user["id"], order_id)

    return {
        "status": "pending_payment",
        "order_id": order_id,
        "buyer_id": current_user["id"],
        "product_id": product["id"],
        "quantity": payload.quantity,
        "unit_price": product["price_per_unit"],
        "total_amount": server_total,
        "message": "Order created; awaiting verified payment gateway settlement.",
    }
