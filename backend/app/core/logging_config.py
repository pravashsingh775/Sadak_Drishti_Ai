"""
Structured logging and request correlation middleware for Sadak Drishti.

Implements:
- JSON-structured logging via stdlib logging
- X-Request-ID correlation header (UUID per request)
- Per-request log: method, path, status, latency_ms, request_id
"""
import logging
import sys
import time
import uuid
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware


# ---------------------------------------------------------------------------
# Logger configuration
# ---------------------------------------------------------------------------

def configure_logging(level: str = "INFO") -> None:
    """Configure structured JSON-format logging for production."""
    log_level = getattr(logging, level.upper(), logging.INFO)

    # Root logger — outputs to stdout (Docker/container friendly)
    root = logging.getLogger()
    root.setLevel(log_level)

    # Remove default handlers to avoid duplicate output
    root.handlers.clear()

    handler = logging.StreamHandler(sys.stdout)
    handler.setLevel(log_level)

    # JSON-style formatter for structured log parsing
    formatter = logging.Formatter(
        '{"timestamp": "%(asctime)s", "level": "%(levelname)s", '
        '"logger": "%(name)s", "message": %(message)s}',
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    handler.setFormatter(formatter)
    root.addHandler(handler)


# Module-level logger for the application
logger = logging.getLogger("sadak_drishti")


# ---------------------------------------------------------------------------
# Request ID Middleware
# ---------------------------------------------------------------------------

class RequestIDMiddleware(BaseHTTPMiddleware):
    """
    Attaches a unique X-Request-ID to every request and response.
    Logs structured access log after each request completes.
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Generate or propagate request ID
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())

        # Store in request state for downstream use
        request.state.request_id = request_id

        start = time.perf_counter()

        try:
            response: Response = await call_next(request)
        except Exception as exc:
            # Log unhandled exceptions with correlation ID
            latency_ms = round((time.perf_counter() - start) * 1000, 1)
            logger.error(
                '"request_id": "%s", "method": "%s", "path": "%s", '
                '"status": 500, "latency_ms": %s, "error": "%s"',
                request_id,
                request.method,
                request.url.path,
                latency_ms,
                type(exc).__name__,
            )
            raise

        latency_ms = round((time.perf_counter() - start) * 1000, 1)

        # Add correlation header to response
        response.headers["X-Request-ID"] = request_id

        # Structured access log (skip health/ready to reduce noise)
        if request.url.path not in ("/health", "/ready"):
            logger.info(
                '"request_id": "%s", "method": "%s", "path": "%s", '
                '"status": %s, "latency_ms": %s',
                request_id,
                request.method,
                request.url.path,
                response.status_code,
                latency_ms,
            )

        return response

