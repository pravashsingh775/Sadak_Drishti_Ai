import pytest
from app.providers.satellite.planet_provider import PlanetScopeProvider
from app.providers.weather.open_meteo_provider import OpenMeteoWeatherProvider
from app.routing.router import routing_engine


@pytest.mark.asyncio
async def test_planet_unconfigured_key_handling():
    # When key is absent, provider reports is_available=False, never fakes data
    provider = PlanetScopeProvider(api_key="")
    assert provider.is_available is False
    assert provider.provider_name.startswith("PlanetScope")

    scenes = await provider.search_scenes(
        [77.1, 28.5, 77.4, 28.7], start_time=None, end_time=None
    )
    assert scenes == []

    latest = await provider.get_latest_scene([77.1, 28.5, 77.4, 28.7])
    assert latest is None


@pytest.mark.asyncio
async def test_weather_api_failure_fallback():
    provider = OpenMeteoWeatherProvider()
    # Point with invalid coordinates (e.g. 999.0)
    data = await provider.get_weather(999.0, 999.0)
    # Must degrade gracefully, return dict with status, never raise uncaught exception
    assert "status" in data
    assert "temperature_c" in data


@pytest.mark.asyncio
async def test_routing_fallback_corridors():
    # Force fallback by generating corridors directly
    corridors = await routing_engine._fetch_multi_corridors(
        28.6050, 77.2000, 28.6300, 77.2300
    )
    assert len(corridors) == 3
    for c in corridors:
        assert len(c["coordinates"]) >= 4
        assert c["distance_meters"] > 0
        assert c["duration_seconds"] > 0
