# One container serves the whole shop: FastAPI hosts the API, the photos in
# seed/images and the built React app (frontend/dist).

# ── 1. Build the frontend ─────────────────────────────────────────────────────
FROM node:22-slim AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
# --ignore-scripts skips the root postinstall (uv sync), which this stage doesn't need.
RUN npm ci --workspace=frontend --include-workspace-root=false --ignore-scripts
COPY frontend/ frontend/
RUN npm run build --workspace=frontend

# ── 2. Run the backend ────────────────────────────────────────────────────────
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv
WORKDIR /app

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH" \
    DATABASE_URL=/data/shop.db \
    REQUIRE_ADMIN_PASSWORD=1 \
    PORT=8080

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/ backend/
COPY seed/ seed/
COPY --from=frontend /app/frontend/dist frontend/dist

# Admin sign-in: set the ADMIN_PASSWORD secret on the host. Without it the
# container refuses to start (REQUIRE_ADMIN_PASSWORD=1 above).
# The SQLite file lives in /data: mount a persistent volume there, or every
# redeploy starts again from the sample data. A new database seeds itself.
VOLUME ["/data"]
EXPOSE 8080

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT}"]
