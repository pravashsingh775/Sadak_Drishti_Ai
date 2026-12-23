import os
import json
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()


def _parse_cors_origins(raw: str) -> list[str]:
    """Parse CORS origins from env var. Supports JSON array or comma-separated."""
    if not raw:
        return ["http://localhost:5173", "http://localhost:3000"]
    raw = raw.strip()
    if raw.startswith("["):
        try:
            return json.loads(raw)
        except Exception:
            pass
    return [o.strip() for o in raw.split(",") if o.strip()]


class Settings(BaseModel):
    def __init__(self, **data):
        super().__init__(**data)
        # Hard safety guard: wildcard CORS must never survive into production.
        if self.ENVIRONMENT == "production" and "*" in self.BACKEND_CORS_ORIGINS:
            raise ValueError(
                "BACKEND_CORS_ORIGINS=['*'] is forbidden in production. "
                "Set explicit origins via the BACKEND_CORS_ORIGINS env var."
            )
    PROJECT_NAME: str = "Sadak Drishti (सड़क दृष्टि)"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./sadak_drishti.db")

    # PlanetScope Configuration (optional — system degrades gracefully without it)
    PLANET_API_KEY: str = os.getenv("PLANET_API_KEY", "")
    PLANET_API_URL: str = os.getenv("PLANET_API_URL", "https://api.planet.com/data/v1")

    # Proximity Alert Radar Thresholds (Meters)
    STAGE_1_WARNING_METERS: float = float(os.getenv("STAGE_1_WARNING_METERS", 500.0))
    STAGE_2_CRITICAL_METERS: float = float(os.getenv("STAGE_2_CRITICAL_METERS", 200.0))

    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # CORS — NEVER use wildcard in production (set via env var)
    # Production example: BACKEND_CORS_ORIGINS=["https://yourdomain.com"]
    BACKEND_CORS_ORIGINS: list[str] = _parse_cors_origins(
        os.getenv("BACKEND_CORS_ORIGINS", "")
    )

    # Database connection pool (PostgreSQL production settings)
    DB_POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", 10))
    DB_MAX_OVERFLOW: int = int(os.getenv("DB_MAX_OVERFLOW", 20))
    DB_POOL_RECYCLE_SECONDS: int = int(os.getenv("DB_POOL_RECYCLE_SECONDS", 1800))
    DB_POOL_PRE_PING: bool = os.getenv("DB_POOL_PRE_PING", "true").lower() == "true"

    # Rate limiting (requests per minute per IP)
    RATE_LIMIT_ROUTES_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_ROUTES_PER_MINUTE", 30))
    RATE_LIMIT_CORRIDOR_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_CORRIDOR_PER_MINUTE", 20))
    RATE_LIMIT_ENABLED: bool = os.getenv("RATE_LIMIT_ENABLED", "true").lower() == "true"

    # Provider resilience
    PROVIDER_MAX_RETRIES: int = int(os.getenv("PROVIDER_MAX_RETRIES", 2))
    PROVIDER_RETRY_BACKOFF_SECONDS: float = float(
        os.getenv("PROVIDER_RETRY_BACKOFF_SECONDS", 0.5)
    )

    # Cache TTL (seconds) for corridor intelligence
    CORRIDOR_CACHE_TTL_SECONDS: int = int(os.getenv("CORRIDOR_CACHE_TTL_SECONDS", 300))
    CORRIDOR_CACHE_MAX_SIZE: int = int(os.getenv("CORRIDOR_CACHE_MAX_SIZE", 256))

    # Provider timeouts
    WEATHER_PROVIDER_TIMEOUT_SECONDS: float = float(
        os.getenv("WEATHER_PROVIDER_TIMEOUT_SECONDS", 6.0)
    )
    PLANET_PROVIDER_TIMEOUT_SECONDS: float = float(
        os.getenv("PLANET_PROVIDER_TIMEOUT_SECONDS", 15.0)
    )

    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")


settings = Settings()
