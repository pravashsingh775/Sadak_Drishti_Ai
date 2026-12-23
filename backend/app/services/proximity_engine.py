import math
import json
import os
from typing import List, Optional, Tuple
from app.models.hazard import RoadHazard, HazardLocation, HazardType, RoadQualityLevel
from app.models.telemetry import VehicleTelemetry, ProximityEvaluationResult
from app.core.config import settings


def haversine_distance_meters(
    lat1: float, lon1: float, lat2: float, lon2: float
) -> float:
    """Calculate the great circle distance in meters between two points on the earth."""
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return R * c


class ProximityRadarEngine:
    def __init__(self):
        self.hazards: List[RoadHazard] = []
        self.load_default_hazards()

    def load_default_hazards(self):
        # First attempt querying from Database
        try:
            from app.db.session import SessionLocal
            from app.db.models import HazardEvent

            db = SessionLocal()
            db_hazards = (
                db.query(HazardEvent).filter(HazardEvent.status == "ACTIVE").all()
            )
            if db_hazards:
                loaded = []
                for dh in db_hazards:
                    hazard = RoadHazard(
                        id=dh.id,
                        title=dh.title,
                        description=dh.description or "",
                        hazard_type=HazardType(dh.hazard_type),
                        road_quality=RoadQualityLevel(dh.severity),
                        location=HazardLocation(
                            latitude=dh.latitude,
                            longitude=dh.longitude,
                            address=None,
                            highway_number=None,
                        ),
                        severity_radius_meters=dh.radius_meters,
                        detected_via=dh.source_provider,
                        last_verified=dh.observed_at.isoformat()
                        if dh.observed_at
                        else "",
                        recommended_speed_kmh=dh.recommended_speed_kmh,
                        audio_warning_hi=dh.audio_warning_hi or "",
                        audio_warning_en=dh.audio_warning_en or "",
                    )
                    loaded.append(hazard)
                self.hazards = loaded
                db.close()
                return
            db.close()
        except Exception:
            pass

        # Fallback to local GeoJSON if DB is empty
        data_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)), "data", "sample_hazards.geojson"
        )
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                loaded = []
                for feat in data.get("features", []):
                    props = feat.get("properties", {})
                    geom = feat.get("geometry", {})
                    coords = geom.get("coordinates", [0.0, 0.0])
                    hazard = RoadHazard(
                        id=props.get("id"),
                        title=props.get("title"),
                        description=props.get("description"),
                        hazard_type=HazardType(props.get("hazard_type")),
                        road_quality=RoadQualityLevel(props.get("road_quality")),
                        location=HazardLocation(
                            latitude=coords[1],
                            longitude=coords[0],
                            address=props.get("address"),
                            highway_number=props.get("highway_number"),
                        ),
                        severity_radius_meters=props.get(
                            "severity_radius_meters", 100.0
                        ),
                        detected_via=props.get(
                            "detected_via", "PlanetScope 3m Satellite"
                        ),
                        last_verified=props.get("last_verified", ""),
                        recommended_speed_kmh=props.get("recommended_speed_kmh", 20),
                        audio_warning_hi=props.get("audio_warning_hi", ""),
                        audio_warning_en=props.get("audio_warning_en", ""),
                    )
                    loaded.append(hazard)
                self.hazards = loaded

    def evaluate_proximity(
        self, telemetry: VehicleTelemetry, language: str = "hi"
    ) -> ProximityEvaluationResult:
        """
        Evaluates the vehicle position against all active hazards in the database.
        Triggers 500m Stage-1 Warning and 200m Stage-2 Critical alerts.
        """
        if not self.hazards:
            return ProximityEvaluationResult(current_location=telemetry)

        closest_hazard: Optional[RoadHazard] = None
        min_dist = float("inf")

        for h in self.hazards:
            dist = haversine_distance_meters(
                telemetry.latitude,
                telemetry.longitude,
                h.location.latitude,
                h.location.longitude,
            )
            if dist < min_dist:
                min_dist = dist
                closest_hazard = h

        # Check proximity thresholds
        if closest_hazard and min_dist <= settings.STAGE_2_CRITICAL_METERS:
            voice = (
                closest_hazard.audio_warning_hi
                if language == "hi"
                else closest_hazard.audio_warning_en
            )
            return ProximityEvaluationResult(
                current_location=telemetry,
                alert_triggered=True,
                alert_level="CRITICAL_200M",
                nearest_hazard=closest_hazard,
                distance_meters=round(min_dist, 1),
                recommended_action=f"CRITICAL STOP/SLOW: Reduce speed immediately to {closest_hazard.recommended_speed_kmh} km/h!",
                voice_alert=voice,
            )
        elif closest_hazard and min_dist <= settings.STAGE_1_WARNING_METERS:
            voice = (
                closest_hazard.audio_warning_hi
                if language == "hi"
                else closest_hazard.audio_warning_en
            )
            return ProximityEvaluationResult(
                current_location=telemetry,
                alert_triggered=True,
                alert_level="WARNING_500M",
                nearest_hazard=closest_hazard,
                distance_meters=round(min_dist, 1),
                recommended_action=f"500m PROXIMITY ALERT: Approach with caution. Reduce speed to {closest_hazard.recommended_speed_kmh} km/h.",
                voice_alert=voice,
            )

        return ProximityEvaluationResult(
            current_location=telemetry,
            alert_triggered=False,
            alert_level="SAFE",
            nearest_hazard=closest_hazard,
            distance_meters=round(min_dist, 1) if min_dist != float("inf") else 99999.0,
            recommended_action="Road condition clear within radar range.",
            voice_alert=None,
        )


radar_engine = ProximityRadarEngine()
