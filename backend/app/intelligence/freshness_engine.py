from datetime import datetime, timezone
from typing import Tuple


class FreshnessCategory(str):
    FRESH = "FRESH"  # < 6 hours old
    RECENT = "RECENT"  # 6 to 24 hours old
    AGING = "AGING"  # 1 to 7 days old
    STALE = "STALE"  # > 7 days old
    UNKNOWN = "UNKNOWN"


class FreshnessEngine:
    """Calculates observation age and applies temporal confidence decay."""

    @staticmethod
    def evaluate_freshness(observed_at: datetime) -> Tuple[str, float, str]:
        """
        Returns (category, decay_multiplier, human_readable_freshness).
        """
        if not observed_at:
            return FreshnessCategory.UNKNOWN, 0.5, "Unknown observation time"

        now = datetime.now(timezone.utc)
        if observed_at.tzinfo is None:
            observed_at = observed_at.replace(tzinfo=timezone.utc)

        delta = now - observed_at
        seconds = max(0, delta.total_seconds())
        hours = seconds / 3600.0

        if hours < 6:
            decay = 1.0
            cat = FreshnessCategory.FRESH
            human = f"{int(hours)}h ago" if hours >= 1 else f"{int(seconds / 60)}m ago"
        elif hours < 24:
            decay = 0.90
            cat = FreshnessCategory.RECENT
            human = f"{int(hours)}h ago"
        elif hours < 168:  # 7 days
            days = int(hours / 24)
            decay = 0.70
            cat = FreshnessCategory.AGING
            human = f"{days}d ago"
        else:
            decay = 0.40
            cat = FreshnessCategory.STALE
            human = f"{int(hours / 24)}d ago (Stale)"

        return cat, decay, human


freshness_engine = FreshnessEngine()
