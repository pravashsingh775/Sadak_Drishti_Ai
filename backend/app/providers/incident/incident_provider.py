from typing import Dict, Any, List
from datetime import datetime, timezone
from app.providers.base import IncidentProvider


class TrafficIncidentProvider(IncidentProvider):
    """
    Traffic Police and Highway Patrol Incident Provider.
    Tracks active traffic halts, accidents, and localized road hazard reports.
    """

    def __init__(self):
        self._incidents = [
            {
                "incident_id": "INC-8812",
                "type": "ACCIDENT_HAZARD",
                "severity": "HIGH",
                "coordinates": [77.2250, 28.6320],
                "description": "Multi-axle vehicle tyre blowout due to deep pothole craters. Lane 1 blocked.",
                "reported_at": datetime.now(timezone.utc).isoformat(),
                "verified": True,
            }
        ]

    @property
    def provider_name(self) -> str:
        return "Traffic Police Incident & Highway Emergency Dispatch"

    @property
    def is_available(self) -> bool:
        return True

    async def fetch_active_incidents(self, bbox: List[float]) -> List[Dict[str, Any]]:
        results = []
        for inc in self._incidents:
            lon, lat = inc["coordinates"]
            if bbox[0] <= lon <= bbox[2] and bbox[1] <= lat <= bbox[3]:
                results.append(inc)
        return results
