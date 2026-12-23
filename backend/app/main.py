from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.logging_config import configure_logging, RequestIDMiddleware
from app.core.rate_limit import limiter, rate_limit_exceeded_handler
from app.core.security import SecurityHeadersMiddleware, register_exception_handlers
from app.api.v1.hazards import router as hazards_router
from app.api.v1.satellite import router as satellite_router
from app.api.v1.telemetry import router as telemetry_router
from app.api.v1.routes import router as routes_router
from app.api.v1.road_intelligence import router as road_intel_router
from app.api.v1.auth import router as auth_router
from app.api.v1.health import router as health_router


# Structured JSON logging (Stage 2)
configure_logging(settings.LOG_LEVEL)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Stage 7: fail fast if the configured database is unreachable."""
    from sqlalchemy import text
    from app.db.session import engine
    from app.db.init_db import init_and_seed_database

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        init_and_seed_database()
    except Exception as exc:  # pragma: no cover - only hit on real misconfig
        raise RuntimeError(
            f"Startup failed: database unreachable ({type(exc).__name__}). "
            f"Check DATABASE_URL (currently: {settings.DATABASE_URL})."
        ) from exc
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Production-grade AI, Satellite & Risk-Aware Road Intelligence Navigation Platform.",
    lifespan=lifespan,
)

# CORS — environment-driven, wildcard forbidden in production (Stage 1 fix)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security headers (Stage 9)
app.add_middleware(SecurityHeadersMiddleware)

# X-Request-ID correlation + structured access log (Stage 2)
app.add_middleware(RequestIDMiddleware)

# Rate limiting infrastructure (Stage 5)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# Global exception handlers — no stack traces to clients (Stage 9)
register_exception_handlers(app)

# Register versioned API routers
app.include_router(
    routes_router, prefix=f"{settings.API_V1_STR}/routes", tags=["Routing & Rerouting"]
)
app.include_router(
    road_intel_router,
    prefix=f"{settings.API_V1_STR}/road-intelligence",
    tags=["Road Intelligence & Fusion"],
)
app.include_router(
    hazards_router, prefix=f"{settings.API_V1_STR}/hazards", tags=["Hazards"]
)
app.include_router(
    satellite_router,
    prefix=f"{settings.API_V1_STR}/satellite",
    tags=["Satellite (PlanetScope)"],
)
app.include_router(
    telemetry_router, prefix=f"{settings.API_V1_STR}/telemetry", tags=["Telemetry"]
)
app.include_router(
    auth_router,
    prefix=f"{settings.API_V1_STR}/auth",
    tags=["User Authentication & Profile"],
)
app.include_router(health_router, prefix="", tags=["Observability & Health"])


@app.websocket("/ws/hazards")
async def websocket_hazards_endpoint(websocket: WebSocket):
    """
    Live real-time WebSocket connection for streaming new road hazards,
    community verifications, and road closures directly to connected drivers.
    """
    from fastapi import WebSocketDisconnect
    from app.services.broadcaster import broadcaster

    await broadcaster.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        broadcaster.disconnect(websocket)
    except Exception:
        broadcaster.disconnect(websocket)


@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "ONLINE",
        "docs_url": "/docs",
        "health_url": "/health",
        "ready_url": "/ready",
        "ws_url": "/ws/hazards",
    }
