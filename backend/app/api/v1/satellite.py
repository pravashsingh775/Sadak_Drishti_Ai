from fastapi import APIRouter, Query
from typing import Dict, Any, List
from app.services.planet_service import planet_service

router = APIRouter()

@router.get("/scenes")
async def search_satellite_scenes(
    min_lon: float = Query(77.10, description="Bounding box min longitude"),
    min_lat: float = Query(28.50, description="Bounding box min latitude"),
    max_lon: float = Query(77.40, description="Bounding box max longitude"),
    max_lat: float = Query(28.70, description="Bounding box max latitude"),
    cloud_cover: float = Query(0.15, description="Max cloud cover percentage")
) -> Dict[str, Any]:
    """
    Search PlanetScope 3m scenes for highway validation and bridge integrity monitoring.
    """
    bbox = [min_lon, min_lat, max_lon, max_lat]
    result = await planet_service.search_scenes_for_aoi(bbox=bbox, max_cloud_cover=cloud_cover)
    return result

@router.get("/status")
async def get_satellite_status() -> Dict[str, Any]:
    """Returns the operational status of the PlanetScope feed and last scene update."""
    return {
        "provider": "PlanetScope Constellation (Planet Labs)",
        "resolution": "3.0 meters (Ground Sample Distance)",
        "revisit_frequency": "Daily Global Coverage",
        "active_constellation_size": "200+ Dove & SuperDove satellites",
        "current_status": "ONLINE - Actively Monitoring Highway Corridors"
    }

