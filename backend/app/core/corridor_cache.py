"""
TTL corridor cache (Stage 3).

Caches /corridor fusion results keyed by a rounded bounding box so that
repeated identical queries hit the cache instead of re-fetching all providers.
"""

import time
from datetime import datetime, timezone
from typing import Any, Dict, Optional, Tuple

from cachetools import TTLCache

from app.core.config import settings

logger = __import__("logging").getLogger("sadak_drishti.cache")

_CACHE_BBOX_ROUND_DECIMALS = 3  # ~110 m grid — identical corridors collapse to one key

_corridor_cache: TTLCache = TTLCache(
    maxsize=settings.CORRIDOR_CACHE_MAX_SIZE,
    ttl=settings.CORRIDOR_CACHE_TTL_SECONDS,
)


def make_corridor_cache_key(bbox: list) -> Tuple:
    """Cache key = bbox rounded to 3 decimals (~110m grid)."""
    return tuple(round(float(v), _CACHE_BBOX_ROUND_DECIMALS) for v in bbox)


def get_cached_corridor(bbox: list) -> Optional[Dict[str, Any]]:
    """Return a copy of the cached payload for this bbox, or None."""
    key = make_corridor_cache_key(bbox)
    entry = _corridor_cache.get(key)
    if entry is None:
        return None
    payload, cached_at_ts = entry
    result = dict(payload)
    result["cache_hit"] = True
    result["cached_at"] = payload.get("cached_at")
    result["cache_age_seconds"] = round(time.time() - cached_at_ts, 1)
    return result


def set_cached_corridor(bbox: list, payload: Dict[str, Any]) -> Dict[str, Any]:
    """Store corridor payload with a server timestamp; returns the stored copy."""
    cached = dict(payload)
    cached["cache_hit"] = False
    cached["cached_at"] = datetime.now(timezone.utc).isoformat()
    _corridor_cache[make_corridor_cache_key(bbox)] = (cached, time.time())
    return dict(cached)


def clear_corridor_cache() -> None:
    _corridor_cache.clear()


def cache_stats() -> Dict[str, Any]:
    return {
        "size": _corridor_cache.currsize,
        "max_size": _corridor_cache.maxsize,
        "ttl_seconds": _corridor_cache.ttl,
    }
