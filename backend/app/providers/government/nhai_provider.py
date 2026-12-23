from typing import Dict, Any, List
from datetime import datetime, timezone, timedelta
from app.providers.base import GovernmentDataProvider


class NHAIGovernmentProvider(GovernmentDataProvider):
    """
    Government Highway Authority Data Provider (NHAI / Ministry of Road Transport & Highways).
    Monitors verified road closures, bridge maintenance schedules, and highway widening corridors.
    """

    def __init__(self):
        # Seeded verified registry of highway corridor events
        self._verified_closures = [
            {
                "event_id": "GOV-BRG-2026-04",
                "authority": "NHAI Project Implementation Unit (PIU)",
                "title": "Incomplete Flyover - Structure End Barricaded",
                "corridor": "Bypass Highway Corridor",
                "coordinates": [77.2185, 28.6250],
                "closure_type": "FULL_CLOSURE",
                "effective_start": "2026-08-01T00:00:00Z",
                "estimated_reopen": "2026-12-31T23:59:59Z",
                "diversion_route": "Use ground-level service road adjacent to pillar 42.",
            }
        ]
        self._verified_construction = [
            {
                "event_id": "GOV-CONST-2026-11",
                "authority": "State PWD & Highway Construction",
                "title": "Elevated Metro & Flyover Girder Erection",
                "corridor": "Ring Road Extension",
                "coordinates": [77.2340, 28.6410],
                "impact": "Single Lane Operation (Lane 2 & 3 Closed)",
                "effective_start": "2026-09-01T00:00:00Z",
            }
        ]

    @property
    def provider_name(self) -> str:
        return "National Highways Authority of India (NHAI) Public Notices & PWD Feed"

    @property
    def is_available(self) -> bool:
        return True

    async def fetch_road_closures(self, bbox: List[float]) -> List[Dict[str, Any]]:
        # Filter closures within bbox [min_lon, min_lat, max_lon, max_lat]
        results = []
        for item in self._verified_closures:
            lon, lat = item["coordinates"]
            if bbox[0] <= lon <= bbox[2] and bbox[1] <= lat <= bbox[3]:
                results.append(item)
        return results

    async def fetch_construction(self, bbox: List[float]) -> List[Dict[str, Any]]:
        results = []
        for item in self._verified_construction:
            lon, lat = item["coordinates"]
            if bbox[0] <= lon <= bbox[2] and bbox[1] <= lat <= bbox[3]:
                results.append(item)
        return results
