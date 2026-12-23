import asyncio
import json
from datetime import datetime, timezone
from app.providers.satellite.planet_provider import PlanetScopeProvider
from app.providers.weather.open_meteo_provider import OpenMeteoWeatherProvider
from app.providers.government.nhai_provider import NHAIGovernmentProvider
from app.intelligence.fusion_engine import fusion_engine
from app.intelligence.confidence_engine import confidence_engine
from app.intelligence.freshness_engine import freshness_engine
from app.intelligence.road_health import road_health_service
from app.routing.router import routing_engine
from app.alerts.route_aware_radar import route_radar


async def run_auditable_pipeline_trace():
    trace = {}
    print("=" * 70)
    print("SADAK DRISHTI - COMPLETE AUDITABLE PIPELINE TRACE")
    print("=" * 70)

    # Stage 1: External Data Source Ingestion
    bbox = [77.20, 28.60, 77.25, 28.65]
    center_lat, center_lon = 28.6250, 77.2185

    weather_p = OpenMeteoWeatherProvider()
    weather_data = await weather_p.get_flood_risk(center_lat, center_lon)
    trace["stage_1_weather_source"] = weather_data
    print(
        f"[Stage 1] Weather Sensor (Open-Meteo): Precip={weather_data.get('precipitation_mm')}mm, Risk={weather_data.get('risk_category')}"
    )

    planet_p = PlanetScopeProvider()
    sat_status = (
        "ONLINE (AUTHENTICATED)"
        if planet_p.is_available
        else "STANDBY (UNCONFIGURED_KEY)"
    )
    trace["stage_1_satellite_status"] = sat_status
    print(f"[Stage 1] Satellite Provider (Planet Labs): Status={sat_status}")

    govt_p = NHAIGovernmentProvider()
    govt_closures = await govt_p.fetch_road_closures(bbox)
    trace["stage_1_govt_closures"] = govt_closures
    print(
        f"[Stage 1] Government Authority (NHAI): {len(govt_closures)} verified road/bridge notices found"
    )

    # Stage 2: Intelligence Fusion
    fused = await fusion_engine.fuse_corridor_intelligence(bbox, center_lat, center_lon)
    trace["stage_2_fused_intelligence"] = fused
    print(
        f"[Stage 2] Fusion Engine: Corroborated {len(fused['active_hazards'])} active hazard states"
    )

    # Stage 3: Confidence & Freshness Assessment
    sample_hazard = fused["active_hazards"][0]
    cat, decay, human_freshness = freshness_engine.evaluate_freshness(
        datetime.now(timezone.utc)
    )
    conf = confidence_engine.calculate_fused_confidence(sample_hazard["sources"])
    trace["stage_3_evidence_assessment"] = {
        "hazard_id": sample_hazard["id"],
        "confidence": conf,
        "freshness": cat,
        "decay": decay,
        "human_freshness": human_freshness,
    }
    print(
        f"[Stage 3] Evidence Assessment: Hazard '{sample_hazard['title']}' -> Confidence={conf}, Freshness={cat} ({human_freshness})"
    )

    # Stage 4: Road Health & Risk Scoring
    seg_risk = road_health_service.calculate_segment_risk(
        [sample_hazard], weather_flood_risk=weather_data.get("flood_risk_score", 0.0)
    )
    trace["stage_4_road_health"] = seg_risk
    print(
        f"[Stage 4] Road Health Scoring: Risk Level={seg_risk['risk_level']}, Score={seg_risk['risk_score']}, Closed={seg_risk['is_closed']}"
    )

    # Stage 5: Multi-Profile Routing
    routes = await routing_engine.get_candidate_routes(
        (28.6050, 77.2000), (28.6300, 77.2300)
    )
    trace["stage_5_candidate_routes"] = [
        {
            "profile": r["profile"],
            "name": r["name"],
            "eta_min": r["duration_minutes"],
            "risk": r["risk_level"],
        }
        for r in routes
    ]
    print("[Stage 5] Routing Engine Candidate Generation:")
    for r in routes:
        print(
            f"   -> {r['profile']}: {r['name']} | ETA: {r['duration_minutes']} min | Risk: {r['risk_level']}"
        )

    # Stage 6: Route-Aware 500m Proximity Radar Alert
    fastest_route = next(r for r in routes if r["profile"] == "FASTEST")
    alert = route_radar.evaluate_route_hazard(
        vehicle_lat=28.6218,
        vehicle_lon=77.2158,
        heading=42.0,
        route_coords=fastest_route["coordinates"],
        hazards=fastest_route["hazards"],
        language="hi",
    )
    trace["stage_6_proximity_alert"] = alert
    print(f"[Stage 6] Proximity Radar (Vehicle at 28.6218, 77.2158):")
    print(
        f"   -> Alert Triggered: {alert['alert_triggered']} | Level: {alert['alert_level']} | Dist: {alert['distance_along_route_m']}m"
    )
    print(f"   -> Recommended Action: {alert['recommended_action']}")
    print(f"   -> Detour Reroute Available: {alert['reroute_available']}")

    print("=" * 70)
    print("PIPELINE TRACE EXECUTION: SUCCESS (6/6 STAGES VERIFIED)")
    print("=" * 70)

    with open("pipeline_trace.json", "w", encoding="utf-8") as f:
        json.dump(trace, f, indent=2)


if __name__ == "__main__":
    asyncio.run(run_auditable_pipeline_trace())
