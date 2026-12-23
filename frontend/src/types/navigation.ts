export type RoadQualityLevel = 'SMOOTH' | 'MINOR_DAMAGE' | 'CONSTRUCTION' | 'DANGER';

export type HazardType = 
  | 'BRIDGE_CLOSED'
  | 'INCOMPLETE_FLYOVER'
  | 'DANGEROUS_POTHOLES'
  | 'FLOODED_ROAD'
  | 'LANDSLIDE'
  | 'CONSTRUCTION_AHEAD'
  | 'ACCIDENT_ZONE'
  | 'SMOOTH_STRETCH';

export interface HazardLocation {
  latitude: number;
  longitude: number;
  address?: string;
  highway_number?: string;
}

export interface RoadHazard {
  id: string;
  title: string;
  description: string;
  hazard_type: HazardType;
  road_quality: RoadQualityLevel;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
    highway_number?: string;
  };
  severity_radius_meters: number;
  detected_via: string;
  last_verified: string;
  recommended_speed_kmh: number;
  audio_warning_hi: string;
  audio_warning_en: string;
}

export interface VehicleTelemetry {
  latitude: number;
  longitude: number;
  speed_kmh: number;
  heading: number;
}

export interface ProximityEvaluationResult {
  current_location: VehicleTelemetry;
  alert_triggered: boolean;
  alert_level: 'SAFE' | 'WARNING_500M' | 'CRITICAL_200M';
  nearest_hazard: RoadHazard | null;
  distance_meters: number;
  recommended_action: string;
  voice_alert: string | null;
}

export interface SimulationWaypoint {
  step: number;
  lat: number;
  lon: number;
  speed: number;
  desc: string;
}

