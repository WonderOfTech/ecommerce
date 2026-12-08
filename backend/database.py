import os
from pathlib import Path
from sqlalchemy import create_engine, text, MetaData, Table, Column, String, Integer, Float, Text, DateTime, ForeignKey
from sqlalchemy.pool import StaticPool
import json
from datetime import datetime

DB_PATH = os.environ.get("DATABASE_URL", str(Path(__file__).parent.parent / "data" / "shop.db"))

def get_engine(db_path: str = DB_PATH):
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    return create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

engine = get_engine()
metadata = MetaData()

products_table = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Float, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String, nullable=True),
)

orders_table = Table(
    "orders", metadata,
    Column("id", String, primary_key=True),
    Column("code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", String, nullable=False),
    Column("subtotal", Float, nullable=False),
    Column("shipping_fee", Float, nullable=False),
    Column("total", Float, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines_table = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", String, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Float, nullable=False),
)

def init_db(db_engine=None):
    e = db_engine or engine
    metadata.create_all(e)

def seed_db(db_engine=None):
    e = db_engine or engine
    init_db(e)
    seed_path = Path(__file__).parent.parent / "seed" / "seed-products.json"
    with open(seed_path, encoding="utf-8") as f:
        data = json.load(f)
    with e.begin() as conn:
        conn.execute(order_lines_table.delete())
        conn.execute(orders_table.delete())
        conn.execute(products_table.delete())
        for p in data["products"]:
            conn.execute(products_table.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))

def ensure_seeded(db_engine=None):
    e = db_engine or engine
    init_db(e)
    with e.connect() as conn:
        result = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
        if result == 0:
            seed_db(e)
