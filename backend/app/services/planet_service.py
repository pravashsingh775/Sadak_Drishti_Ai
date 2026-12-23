import httpx
from typing import Dict, Any, List, Optional
from app.core.config import settings


class PlanetScopeService:
    """
    Client for interacting with Planet Labs / PlanetScope Satellite API.
    Item type: 'PSScene' (PlanetScope 3m Ortho scenes with daily revisit).
    """

    def __init__(self):
        self.api_key = settings.PLANET_API_KEY
        self.base_url = settings.PLANET_API_URL

    async def search_scenes_for_aoi(
        self,
        bbox: List[float],
        start_date: str = "2026-09-01T00:00:00Z",
        end_date: str = "2026-09-09T23:59:59Z",
        max_cloud_cover: float = 0.15,
    ) -> Dict[str, Any]:
        """
        Search for available 3m daily scenes for an Area of Interest (AOI).
        bbox: [min_lon, min_lat, max_lon, max_lat]
        """
        if not self.api_key:
            # IMPORTANT: Do NOT fabricate satellite data.
            # Return an explicit STANDBY state when PLANET_API_KEY is unconfigured.
            return {
                "status": "STANDBY",
                "provider_state": "UNCONFIGURED_KEY",
                "message": (
                    "PLANET_API_KEY not configured. "
                    "Satellite verification is BLOCKED. "
                    "Set PLANET_API_KEY in your .env file to enable live PlanetScope imagery."
                ),
                "total_scenes": 0,
                "scenes": [],
            }

        # Real Planet Data API quick-search
        geometry = {
            "type": "Polygon",
            "coordinates": [
                [
                    [bbox[0], bbox[1]],
                    [bbox[2], bbox[1]],
                    [bbox[2], bbox[3]],
                    [bbox[0], bbox[3]],
                    [bbox[0], bbox[1]],
                ]
            ],
        }

        search_filter = {
            "type": "AndFilter",
            "config": [
                {
                    "type": "GeometryFilter",
                    "field_name": "geometry",
                    "config": geometry,
                },
                {
                    "type": "DateRangeFilter",
                    "field_name": "acquired",
                    "config": {"gte": start_date, "lte": end_date},
                },
                {
                    "type": "RangeFilter",
                    "field_name": "cloud_cover",
                    "config": {"lte": max_cloud_cover},
                },
            ],
        }

        search_payload = {"item_types": ["PSScene"], "filter": search_filter}

        async with httpx.AsyncClient(auth=(self.api_key, "")) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/quick-search", json=search_payload, timeout=15.0
                )
                if response.status_code == 200:
                    data = response.json()
                    return {
                        "status": "live",
                        "total_scenes": len(data.get("features", [])),
                        "scenes": data.get("features", [])[:5],
                    }
                else:
                    return {
                        "status": "api_error",
                        "code": response.status_code,
                        "message": response.text,
                    }
            except Exception as e:
                return {"status": "connection_error", "message": str(e)}


planet_service = PlanetScopeService()
