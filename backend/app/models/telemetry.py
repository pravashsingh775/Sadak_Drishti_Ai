from typing import Optional, List
from pydantic import BaseModel
from app.models.hazard import RoadHazard

class VehicleTelemetry(BaseModel):
    latitude: float
    longitude: float
    speed_kmh: float = 0.0
    heading: float = 0.0
    timestamp: Optional[str] = None

class ProximityAlertLevel(str):
    SAFE = "SAFE"
    WARNING_500M = "WARNING_500M"       # 500m Advance Warning
    CRITICAL_200M = "CRITICAL_200M"     # Immediate Danger Stop Zone

class ProximityEvaluationResult(BaseModel):
    current_location: VehicleTelemetry
    alert_triggered: bool = False
    alert_level: str = "SAFE"
    nearest_hazard: Optional[RoadHazard] = None
    distance_meters: float = 99999.0
    recommended_action: str = "Proceed at regular speed."
    voice_alert: Optional[str] = None

