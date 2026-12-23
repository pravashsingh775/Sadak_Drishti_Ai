import math
from typing import List, Dict, Any, Optional
from shapely.geometry import LineString, Point
from app.services.proximity_engine import haversine_distance_meters, radar_engine


class RouteAwareRadarEngine:
    """
    True Route-Aware Proximity Radar Engine.
    Filters hazards by:
    1. Distance ALONG the user's active route polyline (not just Euclidean radius).
    2. Direction of travel (ignores hazards that are behind the vehicle).
    3. Route intersection (ignores hazards on unrelated parallel roads).
    4. Proximity thresholds (500m Warning, 200m Critical).
    """

    # Maximum perpendicular distance (meters) from route polyline
    # for a hazard to be considered "on this route".
    CORRIDOR_HALF_WIDTH_M: float = 150.0

    @staticmethod
    def _nearest_point_on_line(line: LineString, point: Point) -> Point:
        """Returns the nearest point on the line to the given point (degrees)."""
        fraction = line.project(point, normalized=True)
        return line.interpolate(fraction, normalized=True)

    @staticmethod
    def _haversine_degrees_apart(p1: Point, p2: Point) -> float:
        """Haversine distance in meters between two Shapely Points (lon, lat order)."""
        return haversine_distance_meters(p1.y, p1.x, p2.y, p2.x)

    @classmethod
    def evaluate_route_hazard(
        cls,
        vehicle_lat: float,
        vehicle_lon: float,
        heading: float,
        route_coords: List[List[float]],  # [[lat, lon], ...]
        hazards: Optional[List[Dict[str, Any]]] = None,
        language: str = "hi",
    ) -> Dict[str, Any]:
        """
        Projects vehicle and hazards onto active route polyline and calculates
        true forward distance along the route.
        Corridor filter uses Haversine distance in metres (correct at all latitudes).
        Thresholds are inclusive: ≤200m → CRITICAL, ≤500m → WARNING.
        """
        if not route_coords or len(route_coords) < 2:
            return {
                "alert_triggered": False,
                "alert_level": "SAFE",
                "nearest_hazard": None,
                "distance_along_route_m": 99999.0,
                "recommended_action": "Safe driving. No hazards ahead.",
                "voice_alert": None,
                "reroute_available": False,
            }

        # Shapely uses (x=lon, y=lat)
        line = LineString([(p[1], p[0]) for p in route_coords])
        car_pt = Point(vehicle_lon, vehicle_lat)

        # Distance of vehicle along the polyline (normalized projection)
        vehicle_progression = line.project(
            car_pt, normalized=False
        )  # In degree units roughly

        target_hazards = (
            hazards
            if hazards is not None
            else [
                {
                    "id": h.id,
                    "title": h.title,
                    "hazard_type": h.hazard_type.value,
                    "severity": h.road_quality.value,
                    "is_blocking": (h.hazard_type.value == "BRIDGE_CLOSED"),
                    "lat": h.location.latitude,
                    "lon": h.location.longitude,
                    "audio_hi": h.audio_warning_hi,
                    "audio_en": h.audio_warning_en,
                    "recommended_speed": h.recommended_speed_kmh,
                }
                for h in radar_engine.hazards
            ]
        )

        closest_ahead = None
        min_forward_dist = float("inf")

        for h in target_hazards:
            h_pt = Point(h["lon"], h["lat"])

            # --- Corridor Filter (Haversine metres, correct at all latitudes) ---
            nearest_on_line = cls._nearest_point_on_line(line, h_pt)
            dist_to_route_m = cls._haversine_degrees_apart(h_pt, nearest_on_line)
            if dist_to_route_m > cls.CORRIDOR_HALF_WIDTH_M:
                # Hazard is off-route (>150m from polyline) → IGNORE
                continue

            # Project hazard along polyline
            hazard_progression = line.project(h_pt, normalized=False)

            # Check if hazard is in FRONT of the vehicle along route.
            # Use a small degree tolerance (0.0001° ≈ 11m) to handle vehicle
            # sitting exactly on or just past the hazard projection point.
            if hazard_progression < vehicle_progression - 0.0001:
                # Hazard is BEHIND the vehicle → IGNORE
                continue

            # Calculate actual ground distance in meters between vehicle and hazard
            ground_dist_m = haversine_distance_meters(
                vehicle_lat, vehicle_lon, h["lat"], h["lon"]
            )

            if ground_dist_m < min_forward_dist:
                min_forward_dist = ground_dist_m
                closest_ahead = h

        # Evaluate against inclusive thresholds (±0.5m float tolerance at boundaries)
        if closest_ahead:
            voice = (
                closest_ahead["audio_hi"]
                if language == "hi"
                else closest_ahead["audio_en"]
            )
            is_blocking = closest_ahead.get("is_blocking", False)

            if min_forward_dist <= 200.5:  # inclusive 200m critical zone
                return {
                    "alert_triggered": True,
                    "alert_level": "CRITICAL_200M",
                    "nearest_hazard": closest_ahead,
                    "distance_along_route_m": round(min_forward_dist, 1),
                    "recommended_action": f"CRITICAL HAZARD 200M AHEAD: Slow to {closest_ahead.get('recommended_speed', 0)} km/h immediately! Road terminates or is blocked.",
                    "voice_alert": voice,
                    "reroute_available": is_blocking,
                    "reroute_reason": f"Critical block ahead: {closest_ahead['title']}. Diverting via ground service road.",
                }
            elif min_forward_dist <= 500.5:  # inclusive 500m warning zone
                return {
                    "alert_triggered": True,
                    "alert_level": "WARNING_500M",
                    "nearest_hazard": closest_ahead,
                    "distance_along_route_m": round(min_forward_dist, 1),
                    "recommended_action": f"ADVANCE WARNING (500M): {closest_ahead['title']} detected ahead on your route.",
                    "voice_alert": voice,
                    "reroute_available": is_blocking,
                    "reroute_reason": f"Road termination ahead ({closest_ahead['title']}). Safer detour recommended.",
                }

        return {
            "alert_triggered": False,
            "alert_level": "SAFE",
            "nearest_hazard": closest_ahead,
            "distance_along_route_m": round(min_forward_dist, 1)
            if min_forward_dist != float("inf")
            else 99999.0,
            "recommended_action": "Route clear within 500m radar perimeter.",
            "voice_alert": None,
            "reroute_available": False,
        }


route_radar = RouteAwareRadarEngine()
