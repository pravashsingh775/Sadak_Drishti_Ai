from fastapi import APIRouter, Query
from typing import List, Dict, Any
from app.models.telemetry import VehicleTelemetry, ProximityEvaluationResult
from app.services.proximity_engine import radar_engine

router = APIRouter()

@router.post("/evaluate", response_model=ProximityEvaluationResult)
async def evaluate_vehicle_proximity(
    telemetry: VehicleTelemetry,
    lang: str = Query("hi", description="Audio language: 'hi' for Hindi, 'en' for English")
):
    """
    Evaluates vehicle location against the 500m & 200m spatial proximity radar.
    Returns immediate alert level and audio warning string if within hazard zone.
    """
    return radar_engine.evaluate_proximity(telemetry, language=lang)

@router.get("/simulation-route")
async def get_test_highway_simulation_route() -> List[Dict[str, Any]]:
    """
    Returns a sequence of GPS coordinates representing a vehicle driving along
    a highway straight towards the Incomplete Flyover (HAZ-001 at 77.2185, 28.6250).
    Starts 2.5 km away and approaches step-by-step to test the 500m alert trigger.
    """
    # Starts at 28.6050, 77.2000 and drives towards 28.6250, 77.2185 (Bridge cut)
    waypoints = [
        {"step": 1, "lat": 28.6050, "lon": 77.2000, "speed": 75, "desc": "Smooth Highway (2.8 km away)"},
        {"step": 2, "lat": 28.6090, "lon": 77.2040, "speed": 75, "desc": "Approaching Toll Corridor (2.1 km away)"},
        {"step": 3, "lat": 28.6130, "lon": 77.2080, "speed": 70, "desc": "Expressway Stretch (1.6 km away)"},
        {"step": 4, "lat": 28.6170, "lon": 77.2115, "speed": 70, "desc": "Entering Outer Flyover Approach (1.1 km away)"},
        {"step": 5, "lat": 28.6205, "lon": 77.2145, "speed": 65, "desc": "Approaching Flyover Ramp (650m away)"},
        {"step": 6, "lat": 28.6218, "lon": 77.2158, "speed": 60, "desc": "🚨 500M PROXIMITY ZONE - STAGE 1 WARNING TRIGGERED (470m away)"},
        {"step": 7, "lat": 28.6232, "lon": 77.2170, "speed": 35, "desc": "🚨 300M HIGH DANGER - VEHICLE SLOWING (280m away)"},
        {"step": 8, "lat": 28.6242, "lon": 77.2178, "speed": 15, "desc": "🚨 200M CRITICAL EMERGENCY STOP - INCOMPLETE BRIDGE SPAN (120m away)"},
        {"step": 9, "lat": 28.6248, "lon": 77.2183, "speed": 0,  "desc": "🛑 VEHICLE STOPPED AT DIVERSION - FATAL ACCIDENT PREVENTED (30m away)"}
    ]
    return waypoints

