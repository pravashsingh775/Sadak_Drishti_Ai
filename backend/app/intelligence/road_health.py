from typing import Dict, Any, List
from pydantic import BaseModel


class RiskWeights(BaseModel):
    alpha_travel_time: float = 1.0  # Weight for travel time (minutes)
    beta_safety_risk: float = 15.0  # Weight for safety risk (0.0 - 1.0)
    gamma_hazard_severity: float = (
        25.0  # Weight for severe hazards (potholes, waterlogging)
    )
    delta_uncertainty: float = 5.0  # Weight for low freshness / missing data
    epsilon_closure_penalty: float = 5000.0  # Heavy penalty for impassable/closed road


class RoadHealthService:
    """
    Computes transparent Road Health Scores, segment risk levels, and route cost ranking.
    Risk Levels:
    - GREEN:  Low estimated risk (< 20.0)
    - YELLOW: Moderate estimated risk (20.0 - 45.0)
    - ORANGE: High estimated risk (45.0 - 80.0)
    - RED:    Severe estimated risk (80.0 - 150.0)
    - BLACK:  Road closed / impassable (>= 150.0 or has blocking hazard)
    """

    def __init__(self, weights: RiskWeights = RiskWeights()):
        self.weights = weights

    def calculate_segment_risk(
        self, hazards: List[Dict[str, Any]], weather_flood_risk: float = 0.0
    ) -> Dict[str, Any]:
        """Calculates risk score for an individual road segment."""
        if not hazards and weather_flood_risk < 0.2:
            return {
                "risk_score": 5.0,
                "risk_level": "GREEN",
                "label": "Low estimated risk",
                "is_closed": False,
            }

        score = 0.0
        is_closed = False

        for h in hazards:
            severity = h.get("severity", "LOW")
            is_blocking = h.get("is_blocking", False)

            if is_blocking:
                is_closed = True
                score += 200.0
            elif severity == "CRITICAL":
                score += 85.0
            elif severity == "HIGH":
                score += 50.0
            elif severity == "MODERATE":
                score += 25.0
            else:
                score += 10.0

        # Incorporate weather hydroplaning risk
        score += weather_flood_risk * 30.0

        if is_closed or score >= 150.0:
            level = "BLACK"
            label = "Road closed / unusable"
        elif score >= 80.0:
            level = "RED"
            label = "Severe estimated risk"
        elif score >= 45.0:
            level = "ORANGE"
            label = "High estimated risk"
        elif score >= 20.0:
            level = "YELLOW"
            label = "Moderate estimated risk"
        else:
            level = "GREEN"
            label = "Low estimated risk"

        return {
            "risk_score": round(score, 1),
            "risk_level": level,
            "label": label,
            "is_closed": is_closed,
        }

    def compute_composite_route_cost(
        self,
        travel_time_minutes: float,
        segment_risks: List[Dict[str, Any]],
        average_confidence: float = 0.90,
    ) -> Dict[str, Any]:
        """
        Computes composite route cost function:
        RouteCost = α * TravelTime + β * SafetyRisk + γ * HazardSeverity + δ * Uncertainty + ε * ClosurePenalty
        """
        w = self.weights
        total_risk_points = sum(r["risk_score"] for r in segment_risks)
        has_closure = any(r["is_closed"] for r in segment_risks)
        uncertainty = max(0.0, 1.0 - average_confidence)

        closure_penalty = w.epsilon_closure_penalty if has_closure else 0.0

        cost = (
            (w.alpha_travel_time * travel_time_minutes)
            + (w.beta_safety_risk * (total_risk_points / 50.0))
            + (w.delta_uncertainty * uncertainty)
            + closure_penalty
        )

        overall_level = "GREEN"
        if has_closure:
            overall_level = "BLACK"
        elif total_risk_points >= 80:
            overall_level = "RED"
        elif total_risk_points >= 40:
            overall_level = "ORANGE"
        elif total_risk_points >= 15:
            overall_level = "YELLOW"

        return {
            "composite_cost": round(cost, 2),
            "overall_risk_level": overall_level,
            "total_risk_points": round(total_risk_points, 1),
            "is_passable": not has_closure,
        }


road_health_service = RoadHealthService()
