from typing import Dict, Any
from app.models.hazard import RoadQualityLevel

class RoadQualityService:
    """Computes Road Quality Index (RQI) and color classifications."""

    @staticmethod
    def get_color_code(quality: RoadQualityLevel) -> Dict[str, str]:
        mapping = {
            RoadQualityLevel.SMOOTH: {
                "hex": "#22c55e",
                "label": "🟢 Smooth Road",
                "bg_class": "bg-green-500",
                "text_class": "text-green-500",
                "badge": "Safe - 80 km/h+"
            },
            RoadQualityLevel.MINOR_DAMAGE: {
                "hex": "#eab308",
                "label": "🟡 Minor Damage",
                "bg_class": "bg-yellow-500",
                "text_class": "text-yellow-500",
                "badge": "Moderate - 40-50 km/h"
            },
            RoadQualityLevel.CONSTRUCTION: {
                "hex": "#f97316",
                "label": "🟠 Construction Ahead",
                "bg_class": "bg-orange-500",
                "text_class": "text-orange-500",
                "badge": "Slow Down - 20-30 km/h"
            },
            RoadQualityLevel.DANGER: {
                "hex": "#ef4444",
                "label": "🔴 Critical Hazard",
                "bg_class": "bg-red-600",
                "text_class": "text-red-600",
                "badge": "DANGER - Bridge Closed / Deep Potholes"
            },
        }
        return mapping.get(quality, mapping[RoadQualityLevel.SMOOTH])

rqi_service = RoadQualityService()

