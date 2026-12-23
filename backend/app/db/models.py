import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Float,
    Integer,
    Boolean,
    DateTime,
    Text,
    ForeignKey,
    JSON,
)
from sqlalchemy.orm import relationship
from app.db.session import Base


class RoadSegment(Base):
    __tablename__ = "road_segments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    highway_number = Column(String(50), nullable=True)
    road_type = Column(
        String(50), default="primary"
    )  # motorway, trunk, primary, secondary
    direction = Column(String(20), default="two_way")  # forward, backward, two_way
    geometry_geojson = Column(
        JSON, nullable=False
    )  # LineString GeoJSON: {"type": "LineString", "coordinates": [[lon, lat], ...]}
    length_meters = Column(Float, default=0.0)
    surface_condition = Column(
        String(50), default="SMOOTH"
    )  # SMOOTH, MINOR_DAMAGE, DANGER
    base_speed_limit = Column(Integer, default=60)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hazards = relationship(
        "HazardEvent", back_populates="segment", cascade="all, delete-orphan"
    )


class HazardEvent(Base):
    __tablename__ = "hazard_events"

    id = Column(String(50), primary_key=True)  # e.g., HAZ-001
    segment_id = Column(String(36), ForeignKey("road_segments.id"), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    hazard_type = Column(
        String(50), nullable=False
    )  # BRIDGE_CLOSED, POTHOLE_ZONE, FLOODED, CONSTRUCTION, LANDSLIDE
    severity = Column(String(20), nullable=False)  # CRITICAL, HIGH, MODERATE, LOW
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    radius_meters = Column(Float, default=100.0)
    is_blocking = Column(
        Boolean, default=False
    )  # True if road terminates or is completely closed
    recommended_speed_kmh = Column(Integer, default=20)
    confidence = Column(Float, default=0.90)  # Multi-source fused confidence 0.0 - 1.0
    freshness_status = Column(
        String(20), default="FRESH"
    )  # FRESH, RECENT, AGING, STALE
    observed_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    source_provider = Column(String(50), default="PlanetScope 3m Satellite")
    scene_id = Column(String(100), nullable=True)
    audio_warning_hi = Column(Text, nullable=True)
    audio_warning_en = Column(Text, nullable=True)
    status = Column(String(20), default="ACTIVE")  # ACTIVE, RESOLVED, DISPUTED
    created_at = Column(DateTime, default=datetime.utcnow)

    segment = relationship("RoadSegment", back_populates="hazards")


class SatelliteObservation(Base):
    __tablename__ = "satellite_observations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    scene_id = Column(String(100), nullable=False, unique=True)
    provider = Column(String(50), default="PlanetScope (Planet Labs)")
    satellite_constellation = Column(String(50), default="Dove / SuperDove")
    acquired_at = Column(DateTime, nullable=False)
    processed_at = Column(DateTime, default=datetime.utcnow)
    cloud_cover_percentage = Column(Float, default=0.0)
    ground_sample_distance_meters = Column(Float, default=3.0)
    aoi_geojson = Column(JSON, nullable=True)
    detection_summary = Column(JSON, nullable=True)
    processing_status = Column(
        String(20), default="COMPLETED"
    )  # PENDING, PROCESSING, COMPLETED, FAILED
    raw_metadata = Column(JSON, nullable=True)


class RouteSession(Base):
    __tablename__ = "route_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    origin_lat = Column(Float, nullable=False)
    origin_lon = Column(Float, nullable=False)
    dest_lat = Column(Float, nullable=False)
    dest_lon = Column(Float, nullable=False)
    selected_profile = Column(
        String(20), default="BALANCED"
    )  # FASTEST, SAFEST, BALANCED
    active_route_geojson = Column(JSON, nullable=False)
    total_distance_meters = Column(Float, default=0.0)
    estimated_duration_seconds = Column(Float, default=0.0)
    composite_risk_score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)


class AlertLog(Base):
    __tablename__ = "alert_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), nullable=True)
    hazard_id = Column(String(50), nullable=False)
    alert_level = Column(String(20), nullable=False)  # WARNING_500M, CRITICAL_200M
    distance_along_route_meters = Column(Float, nullable=False)
    vehicle_lat = Column(Float, nullable=False)
    vehicle_lon = Column(Float, nullable=False)
    vehicle_speed_kmh = Column(Float, default=0.0)
    voice_spoken = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
