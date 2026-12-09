import time
import uuid
from pathlib import Path
from datetime import datetime
from typing import Annotated, Literal, Optional
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, StringConstraints, model_validator
from sqlalchemy import select, insert, update, delete, func

from . import auth
from .database import engine, products_table, orders_table, order_lines_table, ensure_seeded

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_DIR = Path(__file__).parent.parent / "seed"
app.mount("/seed", StaticFiles(directory=str(SEED_DIR)), name="seed")

@app.on_event("startup")
def startup():
    auth.check_config()
    ensure_seeded()

# ── helpers ──────────────────────────────────────────────────────────────────

SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000

def calc_shipping(subtotal: float) -> float:
    return 0.0 if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE

def row_to_product(row) -> dict:
    return dict(row._mapping)

# ── products ─────────────────────────────────────────────────────────────────

CATEGORIES_WITH_BATTERY = {"laptop", "dien-thoai", "may-tinh-bang"}
NonEmptyStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]

class ProductIn(BaseModel):
    name: NonEmptyStr
    category: Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
    grade: Literal["A", "B", "C", "Parts"]
    battery: Optional[int] = Field(default=None, ge=0, le=100)
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    description: Optional[str] = None
    image: Optional[str] = None

    @model_validator(mode="after")
    def check_battery(self):
        if self.category in CATEGORIES_WITH_BATTERY:
            if self.battery is None:
                raise ValueError("battery is required for laptops, phones and tablets")
        else:
            self.battery = None
        return self

@app.get("/api/products")
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
):
    with engine.connect() as conn:
        q = select(products_table)
        if search:
            q = q.where(func.lower(products_table.c.name).contains(search.lower()))
        if category:
            q = q.where(products_table.c.category == category)
        if grade:
            q = q.where(products_table.c.grade == grade)
        if sort == "price_asc":
            q = q.order_by(products_table.c.price.asc())
        elif sort == "price_desc":
            q = q.order_by(products_table.c.price.desc())
        elif sort == "battery_desc":
            q = q.order_by(products_table.c.battery.desc().nulls_last())
        rows = conn.execute(q).fetchall()
    return [row_to_product(r) for r in rows]

@app.get("/api/products/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_product(row)

@app.post("/api/products", status_code=201, dependencies=[Depends(auth.require_admin)])
def create_product(product: ProductIn):
    new_id = "d" + str(uuid.uuid4())[:8]
    data = product.model_dump()
    data["id"] = new_id
    with engine.begin() as conn:
        conn.execute(insert(products_table).values(**data))
    return {"id": new_id, **data}

@app.put("/api/products/{product_id}", dependencies=[Depends(auth.require_admin)])
def update_product(product_id: str, product: ProductIn):
    with engine.begin() as conn:
        result = conn.execute(
            update(products_table)
            .where(products_table.c.id == product_id)
            .values(**product.model_dump())
        )
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"id": product_id, **product.model_dump()}

@app.delete("/api/products/{product_id}", status_code=204, dependencies=[Depends(auth.require_admin)])
def delete_product(product_id: str):
    with engine.begin() as conn:
        result = conn.execute(
            delete(products_table).where(products_table.c.id == product_id)
        )
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")

# ── orders ────────────────────────────────────────────────────────────────────

class OrderLineIn(BaseModel):
    product_id: str
    quantity: int = Field(ge=1)

class OrderIn(BaseModel):
    customer_name: NonEmptyStr
    customer_phone: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^0\d{9}$")]
    customer_email: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")]
    customer_address: NonEmptyStr
    lines: list[OrderLineIn] = Field(min_length=1)

    @model_validator(mode="after")
    def check_unique_products(self):
        ids = [line.product_id for line in self.lines]
        if len(ids) != len(set(ids)):
            raise ValueError("each product may appear only once in an order")
        return self

class OrderStatusIn(BaseModel):
    status: Literal["New", "Shipping", "Completed", "Cancelled"]

@app.post("/api/orders", status_code=201)
def create_order(order: OrderIn):
    with engine.begin() as conn:
        # validate stock and collect prices
        lines_data = []
        subtotal = 0.0
        for line in order.lines:
            row = conn.execute(
                select(products_table).where(products_table.c.id == line.product_id)
            ).fetchone()
            if not row:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
            p = row_to_product(row)
            if p["stock"] < line.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock for {p['name']}: available {p['stock']}, requested {line.quantity}"
                )
            subtotal += p["price"] * line.quantity
            lines_data.append({
                "product_id": p["id"],
                "product_name": p["name"],
                "quantity": line.quantity,
                "unit_price": p["price"],
            })

        shipping_fee = calc_shipping(subtotal)
        total = subtotal + shipping_fee
        order_id = str(uuid.uuid4())
        code = "TO-" + order_id[:8].upper()

        conn.execute(insert(orders_table).values(
            id=order_id,
            code=code,
            customer_name=order.customer_name,
            customer_phone=order.customer_phone,
            customer_email=order.customer_email,
            customer_address=order.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=datetime.now().isoformat(),
        ))

        for ld in lines_data:
            conn.execute(insert(order_lines_table).values(order_id=order_id, **ld))
            conn.execute(
                update(products_table)
                .where(products_table.c.id == ld["product_id"])
                .values(stock=products_table.c.stock - ld["quantity"])
            )

    return {"id": order_id, "code": code, "total": total, "shipping_fee": shipping_fee}

@app.get("/api/orders", dependencies=[Depends(auth.require_admin)])
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders_table).order_by(orders_table.c.created_at.desc())
        ).fetchall()
        result = []
        for row in rows:
            o = row_to_product(row)
            lines = conn.execute(
                select(order_lines_table).where(order_lines_table.c.order_id == o["id"])
            ).fetchall()
            o["lines"] = [row_to_product(l) for l in lines]
            result.append(o)
    return result

@app.get("/api/orders/lookup")
def lookup_orders(phone: str = Query(...)):
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders_table)
            .where(orders_table.c.customer_phone == phone)
            .order_by(orders_table.c.created_at.desc())
        ).fetchall()
        result = []
        for row in rows:
            o = row_to_product(row)
            lines = conn.execute(
                select(order_lines_table).where(order_lines_table.c.order_id == o["id"])
            ).fetchall()
            o["lines"] = [row_to_product(l) for l in lines]
            result.append(o)
    return result

@app.get("/api/orders/{order_id}", dependencies=[Depends(auth.require_admin)])
def get_order(order_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Order not found")
        o = row_to_product(row)
        lines = conn.execute(
            select(order_lines_table).where(order_lines_table.c.order_id == order_id)
        ).fetchall()
        o["lines"] = [row_to_product(l) for l in lines]
    return o

@app.patch("/api/orders/{order_id}/status", dependencies=[Depends(auth.require_admin)])
def update_order_status(order_id: str, body: OrderStatusIn):
    new_status = body.status

    with engine.begin() as conn:
        row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Order not found")
        old_status = row._mapping["status"]

        conn.execute(
            update(orders_table)
            .where(orders_table.c.id == order_id)
            .values(status=new_status)
        )

        # restore stock if cancelling
        if new_status == "Cancelled" and old_status != "Cancelled":
            lines = conn.execute(
                select(order_lines_table).where(order_lines_table.c.order_id == order_id)
            ).fetchall()
            for line in lines:
                conn.execute(
                    update(products_table)
                    .where(products_table.c.id == line._mapping["product_id"])
                    .values(stock=products_table.c.stock + line._mapping["quantity"])
                )

    return {"id": order_id, "status": new_status}

# ── admin sign-in ──────────────────────────────────────────────────────────────

class LoginIn(BaseModel):
    password: str

@app.get("/api/admin/session")
def admin_session(authorization: Optional[str] = Header(default=None)):
    """Tells the frontend whether sign-in is needed and whether it has it."""
    required = auth.admin_password() is not None
    scheme, _, token = (authorization or "").partition(" ")
    signed_in = not required or (scheme.lower() == "bearer" and auth.token_valid(token))
    return {"required": required, "signed_in": signed_in}

@app.post("/api/admin/login")
def admin_login(body: LoginIn):
    if auth.admin_password() is None:
        raise HTTPException(status_code=400, detail="Admin sign-in is not enabled")
    if not auth.password_matches(body.password):
        time.sleep(1)  # slow down password guessing
        raise HTTPException(status_code=401, detail="Wrong password")
    token, expiry = auth.issue_token()
    return {"token": token, "expires_at": expiry}

# ── admin overview ─────────────────────────────────────────────────────────────

@app.get("/api/admin/overview", dependencies=[Depends(auth.require_admin)])
def admin_overview():
    with engine.connect() as conn:
        revenue_row = conn.execute(
            select(func.sum(orders_table.c.total))
            .where(orders_table.c.status != "Cancelled")
        ).scalar()
        order_count = conn.execute(
            select(func.count()).select_from(orders_table)
        ).scalar()
        low_stock = conn.execute(
            select(products_table)
            .where(products_table.c.stock <= 3)
            .order_by(products_table.c.stock.asc())
        ).fetchall()
    return {
        "revenue": revenue_row or 0,
        "order_count": order_count,
        "low_stock": [row_to_product(r) for r in low_stock],
    }

# ── frontend (production) ─────────────────────────────────────────────────────
# After `npm run build`, serve the built React app from the same server, so one
# process hosts both the shop and its API. Any path that isn't an API route or
# a real file gets index.html, letting React Router handle it. In development
# the dist folder is absent and Vite serves the frontend instead.

FRONTEND_DIST = Path(__file__).parent.parent / "frontend" / "dist"

if FRONTEND_DIST.is_dir():
    from fastapi.responses import FileResponse

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = (FRONTEND_DIST / full_path).resolve()
        if full_path and candidate.is_file() and candidate.is_relative_to(FRONTEND_DIST.resolve()):
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")
