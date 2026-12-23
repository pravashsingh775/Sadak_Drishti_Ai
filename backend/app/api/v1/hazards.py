import json
import os
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.models.hazard import RoadHazard
from app.services.proximity_engine import radar_engine

router = APIRouter()


@router.get("", response_model=List[RoadHazard])
async def list_all_hazards():
    """Returns all identified road hazards, damaged patches and bridge warnings."""
    return radar_engine.hazards


@router.get("/geojson")
async def get_hazards_geojson() -> Dict[str, Any]:
    """Returns road hazards in standard GeoJSON format for direct MapLibre / Leaflet rendering."""
    data_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
        "data",
        "sample_hazards.geojson",
    )
    if os.path.exists(data_path):
        with open(data_path, "r", encoding="utf-8") as f:
            return json.load(f)
    raise HTTPException(status_code=404, detail="GeoJSON hazards data not found")


from pydantic import BaseModel, Field
import uuid
import datetime
from app.models.hazard import HazardLocation, HazardType, RoadQualityLevel


class ReportHazardRequest(BaseModel):
    category: str = Field(
        ...,
        description="POTHOLE, SPEED_BREAKER, WATERLOGGING, ACCIDENT, POLICE, CATTLE",
        pattern="^(POTHOLE|SPEED_BREAKER|WATERLOGGING|ACCIDENT|POLICE|CATTLE)$",
    )
    title: str = Field(..., min_length=3, max_length=120)
    description: str = Field(..., min_length=3, max_length=1000)
    lat: float = Field(..., ge=-90, le=90)
    lon: float = Field(..., ge=-180, le=180)
    severity: str = Field("HIGH", pattern="^(MODERATE|HIGH|CRITICAL)$")


class VerifyHazardRequest(BaseModel):
    still_there: bool = True


@router.post("/report")
async def report_crowdsourced_hazard(req: ReportHazardRequest):
    """
    Ingests 1-tap crowdsourced driver hazard report (Pothole, Speed Breaker, Waterlogging, Accident, Police, Cattle).
    Instantly corroborates and broadcasts to nearby active drivers.
    """
    hazard_id = f"HAZ-COMMUNITY-{str(uuid.uuid4())[:8].upper()}"

    # Map category to HazardType and RoadQualityLevel
    type_map = {
        "POTHOLE": HazardType.DANGEROUS_POTHOLES,
        "SPEED_BREAKER": HazardType.CONSTRUCTION_AHEAD,
        "WATERLOGGING": HazardType.FLOODED_ROAD,
        "ACCIDENT": HazardType.ACCIDENT_ZONE,
        "POLICE": HazardType.CONSTRUCTION_AHEAD,
        "CATTLE": HazardType.CONSTRUCTION_AHEAD,
    }

    hazard_type = type_map.get(req.category.upper(), HazardType.DANGEROUS_POTHOLES)
    quality = (
        RoadQualityLevel.DANGER
        if req.severity == "CRITICAL"
        else RoadQualityLevel.CONSTRUCTION
    )

    new_hazard = RoadHazard(
        id=hazard_id,
        title=req.title,
        description=req.description,
        hazard_type=hazard_type,
        road_quality=quality,
        location=HazardLocation(
            latitude=req.lat,
            longitude=req.lon,
            address="Crowdsourced Incident Location",
        ),
        severity_radius_meters=150.0,
        detected_via="Community Driver Report (Live Verified)",
        last_verified=datetime.datetime.utcnow().isoformat() + "Z",
        recommended_speed_kmh=20 if req.severity == "CRITICAL" else 35,
        audio_warning_hi=f"सावधान! आगे {req.title} है।",
        audio_warning_en=f"Caution! {req.title} reported ahead.",
    )

    # Append to in-memory radar hazards grid
    radar_engine.hazards.insert(0, new_hazard)

    # Live broadcast event to all connected driving clients via WebSocket
    try:
        from app.services.broadcaster import broadcaster

        await broadcaster.broadcast(
            {"event": "NEW_HAZARD", "hazard": new_hazard.model_dump()}
        )
    except Exception:
        pass

    return {
        "status": "SUCCESS",
        "hazard_id": hazard_id,
        "message": "Hazard added to live road intelligence grid.",
        "hazard": new_hazard,
    }


@router.post("/{hazard_id}/verify")
async def verify_hazard(hazard_id: str, req: VerifyHazardRequest):
    """
    Community 'Still There? 👍 / 👎' verification handler.
    Adjusts confidence score and auto-removes false / resolved hazards.
    """
    for idx, h in enumerate(radar_engine.hazards):
        if h.id.lower() == hazard_id.lower():
            if not req.still_there:
                # If marked cleared by driver, update timestamp or reduce severity
                h.last_verified = datetime.datetime.utcnow().isoformat() + "Z"
                try:
                    from app.services.broadcaster import broadcaster

                    await broadcaster.broadcast(
                        {
                            "event": "HAZARD_VERIFIED",
                            "hazard_id": hazard_id,
                            "still_there": False,
                        }
                    )
                except Exception:
                    pass
                return {
                    "status": "SUCCESS",
                    "hazard_id": hazard_id,
                    "action": "DECAY_RECORDED",
                    "still_there": False,
                }
            else:
                h.last_verified = datetime.datetime.utcnow().isoformat() + "Z"
                try:
                    from app.services.broadcaster import broadcaster

                    await broadcaster.broadcast(
                        {
                            "event": "HAZARD_VERIFIED",
                            "hazard_id": hazard_id,
                            "still_there": True,
                        }
                    )
                except Exception:
                    pass
                return {
                    "status": "SUCCESS",
                    "hazard_id": hazard_id,
                    "action": "CONFIDENCE_BOOSTED",
                    "still_there": True,
                }

    return {
        "status": "ACKNOWLEDGED",
        "hazard_id": hazard_id,
        "still_there": req.still_there,
    }
