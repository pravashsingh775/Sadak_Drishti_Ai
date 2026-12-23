from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field

class RoadQualityLevel(str, Enum):
    SMOOTH = "SMOOTH"               # 🟢 Smooth Road
    MINOR_DAMAGE = "MINOR_DAMAGE"   # 🟡 Minor Damage
    CONSTRUCTION = "CONSTRUCTION"   # 🟠 Construction Ahead
    DANGER = "DANGER"               # 🔴 Critical Hazard (Bridge Cut, Flooded, Landslide, Potholes)

class HazardType(str, Enum):
    BRIDGE_CLOSED = "BRIDGE_CLOSED"
    INCOMPLETE_FLYOVER = "INCOMPLETE_FLYOVER"
    DANGEROUS_POTHOLES = "DANGEROUS_POTHOLES"
    FLOODED_ROAD = "FLOODED_ROAD"
    LANDSLIDE = "LANDSLIDE"
    CONSTRUCTION_AHEAD = "CONSTRUCTION_AHEAD"
    ACCIDENT_ZONE = "ACCIDENT_ZONE"
    SMOOTH_STRETCH = "SMOOTH_STRETCH"

class HazardLocation(BaseModel):
    latitude: float
    longitude: float
    address: Optional[str] = None
    highway_number: Optional[str] = None

class RoadHazard(BaseModel):
    id: str
    title: str
    description: str
    hazard_type: HazardType
    road_quality: RoadQualityLevel
    location: HazardLocation
    severity_radius_meters: float = 100.0   # How long the damage stretches
    detected_via: str = "PlanetScope Satellite (3m)"
    last_verified: str = "2026-09-09T08:00:00Z"
    recommended_speed_kmh: int = 15
    audio_warning_hi: str                   # Voice warning in Hindi
    audio_warning_en: str                   # Voice warning in English

class HazardGeoJSONFeature(BaseModel):
    type: str = "Feature"
    geometry: dict
    properties: dict

class HazardGeoJSONCollection(BaseModel):
    type: str = "FeatureCollection"
    features: List[HazardGeoJSONFeature]

