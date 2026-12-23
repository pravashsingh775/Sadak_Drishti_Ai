import pytest
from datetime import datetime, timezone, timedelta
from app.intelligence.freshness_engine import freshness_engine, FreshnessCategory
from app.intelligence.confidence_engine import confidence_engine
from app.intelligence.evidence_manager import evidence_manager


def test_freshness_engine_fresh_status():
    now = datetime.now(timezone.utc)
    # 30 minutes old
    cat, decay, human = freshness_engine.evaluate_freshness(now - timedelta(minutes=30))
    assert cat == FreshnessCategory.FRESH
    assert decay == 1.0
    assert "m ago" in human


def test_freshness_engine_stale_status():
    now = datetime.now(timezone.utc)
    # 10 days old
    cat, decay, human = freshness_engine.evaluate_freshness(now - timedelta(days=10))
    assert cat == FreshnessCategory.STALE
    assert decay <= 0.50
    assert "d ago (Stale)" in human


def test_confidence_multi_source_corroboration():
    # Single unverified source vs multi-source corroboration
    single_source = ["COMMUNITY_REPORT"]
    conf_single = confidence_engine.calculate_fused_confidence(single_source)

    multi_source = [
        "GOVERNMENT_VERIFIED",
        "PLANETSCOPE_SATELLITE",
        "POLICE_INCIDENT_DISPATCH",
    ]
    conf_multi = confidence_engine.calculate_fused_confidence(multi_source)

    assert conf_multi > conf_single
    assert conf_multi >= 0.95


def test_evidence_provenance_audit_record():
    now = datetime.now(timezone.utc)
    rec = evidence_manager.create_provenance_record(
        hazard_id="HAZ-001",
        sources=["PlanetScope 3m Satellite", "NHAI_GOVERNMENT_NOTICE"],
        observed_at=now,
        confidence=0.92,
    )
    assert rec["hazard_id"] == "HAZ-001"
    prov = rec["provenance"]
    assert len(prov["data_sources"]) == 2
    assert prov["freshness_category"] == "FRESH"
    assert prov["audit_status"] == "VERIFIED_RECORD"
