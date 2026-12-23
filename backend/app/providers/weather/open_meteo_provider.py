import asyncio
import enum

import httpx
from typing import Dict, Any
from app.providers.base import WeatherProvider


class ProviderState(str, enum.Enum):
    """Explicit provider lifecycle states (Stage 4)."""

    SUCCESS = "SUCCESS"
    UNAVAILABLE = "UNAVAILABLE"
    DEGRADED = "DEGRADED"
    STANDBY = "STANDBY"


class OpenMeteoWeatherProvider(WeatherProvider):
    """
    Real-time global weather and precipitation provider powered by Open-Meteo API.
    Zero-key public API with high reliability.
    """

    def __init__(self):
        from app.core.config import settings

        self.base_url = "https://api.open-meteo.com/v1/forecast"
        self.timeout = settings.WEATHER_PROVIDER_TIMEOUT_SECONDS
        self.max_retries = settings.PROVIDER_MAX_RETRIES
        self.backoff = settings.PROVIDER_RETRY_BACKOFF_SECONDS

    @property
    def provider_name(self) -> str:
        return "Open-Meteo Real-Time Weather & Surface Precipitation Service"

    @property
    def is_available(self) -> bool:
        return True

    async def get_weather(self, lat: float, lon: float) -> Dict[str, Any]:
        """Fetch precipitation, rain, visibility, and surface wind."""
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m",
            "timezone": "auto",
        }
        last_error: Exception | None = None
        async with httpx.AsyncClient() as client:
            for attempt in range(self.max_retries + 1):
                try:
                    res = await client.get(self.base_url, params=params, timeout=self.timeout)
                    if res.status_code == 200:
                        data = res.json()
                        current = data.get("current", {})
                        rain_mm = current.get("rain", 0.0)
                        precip_mm = current.get("precipitation", 0.0)

                        return {
                            "status": ProviderState.SUCCESS.value,
                            "provider": self.provider_name,
                            "provider_state": ProviderState.SUCCESS.value,
                            "attempts": attempt + 1,
                            "temperature_c": current.get("temperature_2m", 25.0),
                            "rain_mm": rain_mm,
                            "precipitation_mm": precip_mm,
                            "wind_speed_kmh": current.get("wind_speed_10m", 10.0),
                            "weather_code": current.get("weather_code", 0),
                            "is_raining": (rain_mm > 0.1 or precip_mm > 0.1),
                        }
                    last_error = httpx.HTTPStatusError(
                        f"Open-Meteo HTTP {res.status_code}", request=res.request, response=res
                    )
                except Exception as e:
                    last_error = e
                # Bounded exponential backoff before retry (do not sleep after last attempt)
                if attempt < self.max_retries:
                    await asyncio.sleep(self.backoff * (2**attempt))

        # IMPORTANT: Do NOT convert provider failure to "no rain / dry conditions".
        # Return explicit UNAVAILABLE so fusion engine reduces confidence.
        return {
            "status": ProviderState.UNAVAILABLE.value,
            "provider_state": ProviderState.UNAVAILABLE.value,
            "data_available": False,
            "reason": f"Open-Meteo failed after {self.max_retries + 1} attempts: {type(last_error).__name__}",
            "temperature_c": None,
            "rain_mm": None,
            "precipitation_mm": None,
            "is_raining": None,  # None = unknown, not False = confirmed dry
        }

    async def get_flood_risk(self, lat: float, lon: float) -> Dict[str, Any]:
        """Calculates road flood & hydroplaning risk score (0.0 - 1.0)."""
        weather = await self.get_weather(lat, lon)

        # If weather provider is unavailable, return explicit unknown state.
        # Do NOT treat None precipitation as 0mm (that would falsely imply dry road).
        if (
            not weather.get("data_available", True)
            or weather.get("precipitation_mm") is None
        ):
            return {
                "flood_risk_score": None,
                "risk_category": "WEATHER_UNAVAILABLE",
                "precipitation_mm": None,
                "provider": self.provider_name,
                "provider_status": weather.get("status", "UNAVAILABLE"),
                "data_available": False,
                "reason": weather.get("reason", "Provider not responding"),
            }

        precip = weather.get("precipitation_mm", 0.0) or 0.0

        # Risk thresholds: 0mm -> 0.0, 5mm -> 0.3, 15mm -> 0.7, 30mm+ -> 1.0 (Critical Waterlogging)
        if precip >= 25.0:
            score = 1.0
            category = "CRITICAL_FLOOD_RISK"
        elif precip >= 12.0:
            score = 0.75
            category = "HIGH_WATERLOGGING_RISK"
        elif precip >= 4.0:
            score = 0.40
            category = "MODERATE_WET_ROAD"
        else:
            score = 0.05
            category = "DRY_SURFACE"

        return {
            "flood_risk_score": score,
            "risk_category": category,
            "precipitation_mm": precip,
            "provider": self.provider_name,
            "data_available": True,
        }
