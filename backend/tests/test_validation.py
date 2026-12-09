import pytest
from fastapi.testclient import TestClient

from backend.database import seed_db, get_engine
from backend import main as app_module


@pytest.fixture
def client(tmp_path):
    test_engine = get_engine(str(tmp_path / "test.db"))
    seed_db(test_engine)
    original_engine = app_module.engine
    app_module.engine = test_engine
    yield TestClient(app_module.app)
    app_module.engine = original_engine


VALID_CUSTOMER = {
    "customer_name": "Test User",
    "customer_phone": "0901234567",
    "customer_email": "test@example.com",
    "customer_address": "123 Test St",
}

VALID_PRODUCT = {
    "name": "Test Laptop",
    "category": "laptop",
    "grade": "A",
    "battery": 90,
    "price": 1_000_000,
    "stock": 2,
}


def order(lines, **overrides):
    return {**VALID_CUSTOMER, **overrides, "lines": lines}


# ── orders ───────────────────────────────────────────────────────────────────

@pytest.mark.parametrize("qty", [0, -5])
def test_order_rejects_non_positive_quantity_and_keeps_stock(client, qty):
    resp = client.post("/api/orders", json=order([{"product_id": "d01", "quantity": qty}]))
    assert resp.status_code == 422
    assert client.get("/api/products/d01").json()["stock"] == 4
    assert client.get("/api/orders").json() == []


def test_order_rejects_empty_lines(client):
    resp = client.post("/api/orders", json=order([]))
    assert resp.status_code == 422


def test_order_rejects_duplicate_product_lines(client):
    # Two lines of 3 would each pass the stock check of 4 on their own.
    lines = [{"product_id": "d01", "quantity": 3}, {"product_id": "d01", "quantity": 3}]
    resp = client.post("/api/orders", json=order(lines))
    assert resp.status_code == 422
    assert client.get("/api/products/d01").json()["stock"] == 4


@pytest.mark.parametrize("field", ["customer_name", "customer_phone", "customer_email", "customer_address"])
@pytest.mark.parametrize("value", ["", "   "])
def test_order_rejects_blank_customer_field(client, field, value):
    resp = client.post("/api/orders", json=order([{"product_id": "d01", "quantity": 1}], **{field: value}))
    assert resp.status_code == 422


@pytest.mark.parametrize("phone", ["901234567", "1901234567", "09012345678", "090123456a"])
def test_order_rejects_invalid_phone(client, phone):
    resp = client.post("/api/orders", json=order([{"product_id": "d01", "quantity": 1}], customer_phone=phone))
    assert resp.status_code == 422


@pytest.mark.parametrize("email", ["name", "name@domain", "@domain.com", "name @domain.com"])
def test_order_rejects_invalid_email(client, email):
    resp = client.post("/api/orders", json=order([{"product_id": "d01", "quantity": 1}], customer_email=email))
    assert resp.status_code == 422


def test_order_status_rejects_unknown_status(client):
    created = client.post("/api/orders", json=order([{"product_id": "d01", "quantity": 1}])).json()
    resp = client.patch(f"/api/orders/{created['id']}/status", json={"status": "Lost"})
    assert resp.status_code == 422


# ── products ─────────────────────────────────────────────────────────────────

def test_create_valid_product(client):
    resp = client.post("/api/products", json=VALID_PRODUCT)
    assert resp.status_code == 201


@pytest.mark.parametrize("overrides", [
    {"name": "  "},
    {"category": "Camera"},
    {"grade": "D"},
    {"battery": -1},
    {"battery": 101},
    {"battery": None},  # required for laptops
    {"price": -1},
    {"stock": -1},
])
def test_create_product_rejects_invalid_fields(client, overrides):
    resp = client.post("/api/products", json={**VALID_PRODUCT, **overrides})
    assert resp.status_code == 422


def test_accessory_has_no_battery(client):
    resp = client.post("/api/products", json={**VALID_PRODUCT, "category": "phu-kien", "battery": 50})
    assert resp.status_code == 201
    assert resp.json()["battery"] is None


def test_update_product_rejects_invalid_fields(client):
    resp = client.put("/api/products/d01", json={**VALID_PRODUCT, "stock": -3})
    assert resp.status_code == 422
    assert client.get("/api/products/d01").json()["stock"] == 4
