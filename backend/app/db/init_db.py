import os
import json
from datetime import datetime, timezone
from app.db.session import engine, SessionLocal, Base
from app.db.models import HazardEvent, RoadSegment


def init_and_seed_database():
    """Initializes database tables and seeds verified hazard events."""
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if already seeded
        existing = db.query(HazardEvent).count()
        if existing > 0:
            return existing

        data_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)), "data", "sample_hazards.geojson"
        )
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                geo = json.load(f)
                for feat in geo.get("features", []):
                    props = feat.get("properties", {})
                    geom = feat.get("geometry", {})
                    coords = geom.get("coordinates", [0.0, 0.0])  # [lon, lat]

                    hazard = HazardEvent(
                        id=props.get("id"),
                        title=props.get("title"),
                        description=props.get("description"),
                        hazard_type=props.get("hazard_type"),
                        severity=props.get("road_quality"),
                        latitude=coords[1],
                        longitude=coords[0],
                        radius_meters=props.get("severity_radius_meters", 100.0),
                        is_blocking=(props.get("hazard_type") == "BRIDGE_CLOSED"),
                        recommended_speed_kmh=props.get("recommended_speed_kmh", 20),
                        confidence=0.94,
                        freshness_status="FRESH",
                        observed_at=datetime.now(timezone.utc),
                        source_provider=props.get(
                            "detected_via", "PlanetScope 3m Satellite"
                        ),
                        audio_warning_hi=props.get("audio_warning_hi"),
                        audio_warning_en=props.get("audio_warning_en"),
                        status="ACTIVE",
                    )
                    db.add(hazard)
                db.commit()
        return db.query(HazardEvent).count()
    finally:
        db.close()


if __name__ == "__main__":
    count = init_and_seed_database()
    print(f"Database initialized and verified with {count} hazard records.")
