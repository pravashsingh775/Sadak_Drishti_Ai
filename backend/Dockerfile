FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for geospatial calculations
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgeos-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Non-root user (Stage 8)
RUN useradd --create-home --shell /bin/bash appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD-SHELL curl -fsS "http://localhost:${PORT:-8000}/health" || exit 1

# Production: Gunicorn + Uvicorn ASGI workers (Stage 6)
CMD ["gunicorn", "app.main:app", "-c", "gunicorn.conf.py"]

