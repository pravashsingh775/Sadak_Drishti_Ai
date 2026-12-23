from typing import List, Dict, Any


class ConfidenceEngine:
    """
    Computes multi-source evidence corroboration and prediction calibration.
    Independent evidence sources (Satellite, Govt notice, Incident, Weather)
    boost total confidence. Single unverified reports have lower confidence.
    """

    # Base source reliability weights
    SOURCE_WEIGHTS = {
        "GOVERNMENT_VERIFIED": 0.95,
        "PLANETSCOPE_SATELLITE": 0.90,
        "POLICE_INCIDENT_DISPATCH": 0.85,
        "WEATHER_SENSOR": 0.88,
        "COMMUNITY_REPORT": 0.60,
    }

    @classmethod
    def calculate_fused_confidence(
        cls, sources: List[str], base_confidence: float = 0.85
    ) -> float:
        """
        Combines independent probabilities using Bayesian probability accumulation:
        P_fused = 1 - product(1 - P_i) capped at 0.98.
        """
        if not sources:
            return round(base_confidence, 2)

        unreliability = 1.0
        for s in sources:
            weight = cls.SOURCE_WEIGHTS.get(s, 0.70)
            unreliability *= 1.0 - weight

        fused = 1.0 - unreliability
        # Bound between 0.50 and 0.98 (no statistical prediction is 100% infallible)
        calibrated = min(0.98, max(0.50, fused))
        return round(calibrated, 2)


confidence_engine = ConfidenceEngine()
