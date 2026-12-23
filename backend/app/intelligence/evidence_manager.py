from typing import Dict, Any, List
from datetime import datetime, timezone, timedelta
from app.intelligence.freshness_engine import freshness_engine


class EvidenceProvenanceManager:
    """
    Tracks and formats strict data provenance for all road intelligence items.
    Every hazard or road assessment is completely auditable back to its raw sources.
    """

    @staticmethod
    def create_provenance_record(
        hazard_id: str,
        sources: List[str],
        observed_at: datetime,
        confidence: float,
        model_name: str = "SadakDrishti-Fusion-v1.0",
        ttl_hours: int = 48,
    ) -> Dict[str, Any]:
        processed_at = datetime.now(timezone.utc)
        expires_at = observed_at + timedelta(hours=ttl_hours)
        cat, decay, human_freshness = freshness_engine.evaluate_freshness(observed_at)

        return {
            "hazard_id": hazard_id,
            "provenance": {
                "data_sources": sources,
                "observed_at": observed_at.isoformat(),
                "processed_at": processed_at.isoformat(),
                "expires_at": expires_at.isoformat(),
                "model_version": model_name,
                "raw_confidence": confidence,
                "calibrated_confidence": round(confidence * decay, 2),
                "freshness_category": cat,
                "freshness_human": human_freshness,
                "audit_status": "VERIFIED_RECORD",
            },
        }


evidence_manager = EvidenceProvenanceManager()
