"""
Security hardening (Stage 9):
- Security response headers middleware
- Global exception handlers (no stack traces to clients)
- lat/lon input validation helper
"""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.core.logging_config import logger


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Adds conservative security headers to every response."""

    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        response.headers.setdefault(
            "Permissions-Policy", "geolocation=(self), microphone=(), camera=()"
        )
        if request.url.path.startswith("/docs") or request.url.path.startswith(
            "/redoc"
        ):
            return response
        response.headers.setdefault("X-XSS-Protection", "1; mode=block")
        return response


def register_exception_handlers(app: FastAPI) -> None:
    """Ensure no stack traces / internal details leak to clients."""

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception):
        request_id = getattr(request.state, "request_id", "unknown")
        logger.error(
            '"request_id": "%s", "path": "%s", "unhandled_exception": "%s"',
            request_id,
            request.url.path,
            type(exc).__name__,
        )
        return JSONResponse(
            status_code=500,
            content={
                "detail": "Internal server error.",
                "request_id": request_id,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ):
        request_id = getattr(request.state, "request_id", "unknown")
        # Only expose field-level errors, never internal payloads
        errors = [
            {
                "field": ".".join(str(loc) for loc in e.get("loc", [])),
                "msg": e.get("msg", ""),
            }
            for e in exc.errors()
        ]
        return JSONResponse(
            status_code=422,
            content={"detail": errors, "request_id": request_id},
        )


def validate_lat(lat: float, lon: float) -> None:
    """Raise ValueError for out-of-range coordinates (defense in depth)."""
    if not (-90.0 <= lat <= 90.0):
        raise ValueError(f"latitude out of range: {lat}")
    if not (-180.0 <= lon <= 180.0):
        raise ValueError(f"longitude out of range: {lon}")
