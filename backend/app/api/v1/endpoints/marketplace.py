import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from app.core.logging_config import log_audit_event
from app.core.security import get_current_user
from app.models.schemas import OrderCreate, ProductCreate

router = APIRouter()

PRODUCTS_STORE: List[dict] = []
ORDERS_STORE: List[dict] = []


@router.get("/products", summary="List Marketplace Products")
def list_products(
    category: str = None,
    state: str = None,
    current_user: dict = Depends(get_current_user),
):
    products = PRODUCTS_STORE
    if category and category != "all":
        products = [p for p in products if p["category"] == category.lower()]
    if state and state.lower() != "all":
        products = [p for p in products if p["location_state"].lower() == state.lower()]
    return products


@router.post("/products", summary="Create Marketplace Listing")
def create_product(
    payload: ProductCreate,
    current_user: dict = Depends(get_current_user),
):
    item = {
        "id": str(uuid.uuid4()),
        "seller_id": current_user["id"],
        "seller_name": current_user.get("email", "Verified Seller"),
        **payload.model_dump(),
        "rating": 5.0,
    }
    PRODUCTS_STORE.append(item)
    log_audit_event("marketplace_product_create", current_user["id"], item["id"])
    return item


@router.post("/orders", summary="Place Produce Order")
def create_order(
    payload: OrderCreate,
    current_user: dict = Depends(get_current_user),
):
    product = next((p for p in PRODUCTS_STORE if p["id"] == payload.product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Requested product not found.")
    if payload.quantity > product["quantity_available"]:
        raise HTTPException(status_code=400, detail="Requested quantity exceeds available stock.")

    server_total = round(payload.quantity * product["price_per_unit"], 2)
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    order = {
        "id": order_id,
        "buyer_id": current_user["id"],
        "product_id": payload.product_id,
        "quantity": payload.quantity,
        "unit_price": product["price_per_unit"],
        "total_amount": server_total,
        "shipping_address": payload.shipping_address,
        "status": "placed",
    }
    product["quantity_available"] -= payload.quantity
    ORDERS_STORE.append(order)
    log_audit_event("marketplace_order_create", current_user["id"], order_id)
    return {
        "status": "success",
        "message": "Order placed successfully.",
        "order": order,
    }
