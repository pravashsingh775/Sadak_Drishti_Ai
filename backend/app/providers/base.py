from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from datetime import datetime


class BaseProvider(ABC):
    @property
    @abstractmethod
    def provider_name(self) -> str:
        pass

    @property
    @abstractmethod
    def is_available(self) -> bool:
        pass


class SatelliteProvider(BaseProvider):
    @abstractmethod
    async def search_scenes(
        self,
        bbox: List[float],
        start_time: datetime,
        end_time: datetime,
        max_cloud_cover: float = 0.20,
    ) -> List[Dict[str, Any]]:
        """Search available scenes for an Area of Interest."""
        pass

    @abstractmethod
    async def get_latest_scene(
        self, bbox: List[float], max_cloud_cover: float = 0.20
    ) -> Optional[Dict[str, Any]]:
        """Retrieve the newest scene matching quality parameters."""
        pass

    @abstractmethod
    async def process_scene(self, scene_id: str) -> Dict[str, Any]:
        """Process satellite scene for road structural anomalies."""
        pass

    @abstractmethod
    async def get_metadata(self, scene_id: str) -> Dict[str, Any]:
        """Retrieve ground sample distance, cloud cover, acquisition timestamp."""
        pass


class WeatherProvider(BaseProvider):
    @abstractmethod
    async def get_weather(self, lat: float, lon: float) -> Dict[str, Any]:
        """Fetch current precipitation, visibility, and surface rain."""
        pass

    @abstractmethod
    async def get_flood_risk(self, lat: float, lon: float) -> Dict[str, Any]:
        """Calculate flood risk score (0.0 to 1.0) based on real-time precipitation."""
        pass


class GovernmentDataProvider(BaseProvider):
    @abstractmethod
    async def fetch_road_closures(self, bbox: List[float]) -> List[Dict[str, Any]]:
        """Fetch official government highway closures & bridge maintenance alerts."""
        pass

    @abstractmethod
    async def fetch_construction(self, bbox: List[float]) -> List[Dict[str, Any]]:
        """Fetch highway expansion, flyover construction, and utility work zones."""
        pass


class IncidentProvider(BaseProvider):
    @abstractmethod
    async def fetch_active_incidents(self, bbox: List[float]) -> List[Dict[str, Any]]:
        """Fetch accident zones, vehicle breakdowns, and emergency blockages."""
        pass
