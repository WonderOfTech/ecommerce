import pytest
from fastapi.testclient import TestClient

from backend import auth
from backend import main as app_module
from backend.database import get_engine, seed_db

PASSWORD = "s3cret-test-password"

NEW_PRODUCT = {"name": "Test", "category": "phu-kien", "grade": "A", "price": 1000, "stock": 1}
ORDER = {
    "customer_name": "Test User",
    "customer_phone": "0901234567",
    "customer_email": "test@example.com",
    "customer_address": "123 Test St",
    "lines": [{"product_id": "d09", "quantity": 1}],
}


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ADMIN_PASSWORD", PASSWORD)
    test_engine = get_engine(str(tmp_path / "test.db"))
    seed_db(test_engine)
    monkeypatch.setattr(app_module, "engine", test_engine)
    monkeypatch.setattr(app_module.time, "sleep", lambda _: None)
    return TestClient(app_module.app)


def login(client) -> dict:
    token = client.post("/api/admin/login", json={"password": PASSWORD}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


ADMIN_REQUESTS = [
    ("post", "/api/products", NEW_PRODUCT),
    ("put", "/api/products/d01", {**NEW_PRODUCT, "category": "laptop", "battery": 90}),
    ("delete", "/api/products/d01", None),
    ("get", "/api/orders", None),
    ("get", "/api/admin/overview", None),
]


@pytest.mark.parametrize("method,url,body", ADMIN_REQUESTS)
def test_admin_endpoints_refuse_without_token(client, method, url, body):
    resp = client.request(method, url, json=body)
    assert resp.status_code == 401


@pytest.mark.parametrize("method,url,body", ADMIN_REQUESTS)
def test_admin_endpoints_allow_with_token(client, method, url, body):
    resp = client.request(method, url, json=body, headers=login(client))
    assert resp.status_code < 300


def test_order_status_and_detail_need_token(client):
    order_id = client.post("/api/orders", json=ORDER).json()["id"]
    assert client.get(f"/api/orders/{order_id}").status_code == 401
    assert client.patch(f"/api/orders/{order_id}/status", json={"status": "Shipping"}).status_code == 401
    headers = login(client)
    assert client.get(f"/api/orders/{order_id}", headers=headers).status_code == 200
    assert client.patch(f"/api/orders/{order_id}/status", json={"status": "Shipping"}, headers=headers).status_code == 200


def test_store_stays_public(client):
    assert client.get("/api/products").status_code == 200
    assert client.get("/api/products/d01").status_code == 200
    assert client.post("/api/orders", json=ORDER).status_code == 201
    assert client.get("/api/orders/lookup", params={"phone": "0901234567"}).status_code == 200


def test_wrong_password_is_refused(client):
    assert client.post("/api/admin/login", json={"password": "nope"}).status_code == 401


@pytest.mark.parametrize("token", ["garbage", "123.abc", "", "9999999999.deadbeef"])
def test_bad_tokens_are_refused(client, token):
    assert client.get("/api/orders", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_expired_token_is_refused(client, monkeypatch):
    headers = login(client)
    monkeypatch.setattr(auth.time, "time", lambda: 10**12)
    assert client.get("/api/orders", headers=headers).status_code == 401


def test_changing_password_signs_everyone_out(client, monkeypatch):
    headers = login(client)
    monkeypatch.setenv("ADMIN_PASSWORD", "a-new-password")
    assert client.get("/api/orders", headers=headers).status_code == 401


def test_session_endpoint(client):
    assert client.get("/api/admin/session").json() == {"required": True, "signed_in": False}
    assert client.get("/api/admin/session", headers=login(client)).json() == {"required": True, "signed_in": True}


def test_admin_open_without_password(client, monkeypatch):
    monkeypatch.delenv("ADMIN_PASSWORD")
    assert client.get("/api/orders").status_code == 200
    assert client.get("/api/admin/session").json() == {"required": False, "signed_in": True}
    assert client.post("/api/admin/login", json={"password": "x"}).status_code == 400


def test_required_password_blocks_startup(monkeypatch):
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    monkeypatch.setenv("REQUIRE_ADMIN_PASSWORD", "1")
    with pytest.raises(RuntimeError):
        auth.check_config()
