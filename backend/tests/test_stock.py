import pytest
import tempfile
import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

from backend.database import metadata, seed_db, get_engine
from backend import main as app_module

@pytest.fixture
def test_client(tmp_path):
    db_path = str(tmp_path / "test.db")
    test_engine = get_engine(db_path)
    seed_db(test_engine)
    original_engine = app_module.engine
    app_module.engine = test_engine
    client = TestClient(app_module.app)
    yield client
    app_module.engine = original_engine

def test_buy_reduces_stock(test_client):
    # MacBook Air M1 starts with stock 4
    before = test_client.get("/api/products/d01").json()
    assert before["stock"] == 4

    resp = test_client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "d01", "quantity": 2}],
    })
    assert resp.status_code == 201

    after = test_client.get("/api/products/d01").json()
    assert after["stock"] == 2

def test_cannot_buy_more_than_stock(test_client):
    # iPhone 13 Pro has stock 3
    resp = test_client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "d04", "quantity": 10}],
    })
    assert resp.status_code == 400

def test_cannot_buy_sold_out(test_client):
    # Dell XPS 13 has stock 0
    resp = test_client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "d03", "quantity": 1}],
    })
    assert resp.status_code == 400

def test_cancel_restores_stock(test_client):
    before = test_client.get("/api/products/d01").json()
    order_resp = test_client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert order_resp.status_code == 201
    order_id = order_resp.json()["id"]

    cancel_resp = test_client.patch(f"/api/orders/{order_id}/status", json={"status": "Cancelled"})
    assert cancel_resp.status_code == 200

    after = test_client.get("/api/products/d01").json()
    assert after["stock"] == before["stock"]
