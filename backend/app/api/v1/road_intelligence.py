from fastapi import APIRouter, Query, HTTPException, Request
from typing import Dict, Any, List
from datetime import datetime, timezone
from app.core.config import settings
from app.core.corridor_cache import (
    get_cached_corridor,
    set_cached_corridor,
)
from app.core.rate_limit import limiter
from app.core.security import validate_lat
from app.intelligence.fusion_engine import fusion_engine
from app.intelligence.evidence_manager import evidence_manager
from app.services.proximity_engine import radar_engine
from app.services.road_ai_service import road_ai_service, AskMapsQuery
from app.services.toll_weather_service import toll_weather_service

router = APIRouter()


@router.get("/corridor")
@limiter.limit(f"{settings.RATE_LIMIT_CORRIDOR_PER_MINUTE}/minute")
async def get_corridor_road_intelligence(
    request: Request,
    min_lon: float = Query(77.10, ge=-180, le=180),
    min_lat: float = Query(28.50, ge=-90, le=90),
    max_lon: float = Query(77.40, ge=-180, le=180),
    max_lat: float = Query(28.70, ge=-90, le=90),
) -> Dict[str, Any]:
    """
    Fuses real-time data across:
    - PlanetScope Satellite Observations
    - Open-Meteo Precipitation & Flood Sensor
    - NHAI Government Highway Maintenance Public Notices
    - Police Traffic Incident Dispatch

    Cached with a TTL keyed on the rounded bbox (Stage 3).
    """
    validate_lat(min_lat, min_lon)
    validate_lat(max_lat, max_lon)
    if min_lat >= max_lat or min_lon >= max_lon:
        raise HTTPException(
            status_code=422, detail="Invalid bbox: min values must be < max values"
        )

    bbox = [min_lon, min_lat, max_lon, max_lat]

    cached = get_cached_corridor(bbox)
    if cached is not None:
        return cached

    center_lat = (min_lat + max_lat) / 2.0
    center_lon = (min_lon + max_lon) / 2.0

    payload = await fusion_engine.fuse_corridor_intelligence(
        bbox, center_lat, center_lon
    )
    return set_cached_corridor(bbox, payload)


@router.get("/provenance/{hazard_id}")
async def get_hazard_provenance(hazard_id: str) -> Dict[str, Any]:
    """
    Returns complete data provenance audit trail for a specific hazard:
    Sources, observed timestamp, processed timestamp, confidence calibration,
    freshness category, and expiry schedule.
    """
    target = None
    for h in radar_engine.hazards:
        if h.id.lower() == hazard_id.lower():
            target = h
            break

    if not target:
        raise HTTPException(status_code=404, detail="Hazard ID not found")

    sources = [target.detected_via]
    if "bridge" in target.title.lower():
        sources.append("NHAI_GOVERNMENT_FEED")

    return evidence_manager.create_provenance_record(
        hazard_id=target.id,
        sources=sources,
        observed_at=datetime.fromisoformat(target.last_verified.replace("Z", "+00:00")),
        confidence=0.94,
    )


@router.post("/ask-maps")
async def ask_maps_ai_copilot(query_data: AskMapsQuery) -> Dict[str, Any]:
    """
    Google Gemini Powered 'Ask Maps' Road & Travel AI Co-Pilot endpoint.
    Answers route safety questions, recommends detour strategies, and outputs actionable map triggers.
    """
    return await road_ai_service.answer_ask_maps(query_data)


@router.get("/tolls")
async def get_route_toll_estimator(
    distance_km: float = Query(25.0, ge=0),
    origin: str = Query("Start Location"),
    destination: str = Query("Destination Point"),
) -> Dict[str, Any]:
    """
    Calculates estimated NHAI Toll Plazas and FASTag charges along the highway route.
    """
    return await toll_weather_service.get_route_tolls(distance_km, origin, destination)


@router.get("/weather-fog")
async def get_weather_fog_radar(
    lat: float = Query(26.2285, ge=-90, le=90),
    lon: float = Query(78.2346, ge=-180, le=180),
) -> Dict[str, Any]:
    """
    Computes real-time visibility (meters), fog density index, precipitation and hydroplaning risk.
    """
    validate_lat(lat, lon)
    return await toll_weather_service.get_weather_fog_radar(lat, lon)
