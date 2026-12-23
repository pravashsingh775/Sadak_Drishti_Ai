import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { RoadHazard, VehicleTelemetry } from "../../types/navigation";
import { CandidateRoute } from "../../services/api";
import {
  GoogleMapControls,
  GoogleMapLayer,
} from "../google-ui/GoogleMapControls";
import { ParkingSpot } from "../google-ui/ParkingSaverModal";

const RecenterMap: React.FC<{
  coords: [number, number];
  isNavigating: boolean;
}> = ({ coords, isNavigating }) => {
  const map = useMap();
  useEffect(() => {
    if (isNavigating) {
      map.panTo(coords, { animate: true, duration: 1.0 });
    }
  }, [coords, isNavigating, map]);
  return null;
};

const MapClickHandler: React.FC<{
  onMapClick?: (lat: number, lon: number) => void;
}> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

// Hazard div icons with SVG Warning Symbols
const createHazardIcon = (quality: string) => {
  let color = "#10b981";
  let bgGradient = "linear-gradient(135deg, #10b981 0%, #059669 100%)";

  if (quality === "DANGER" || quality === "CRITICAL") {
    color = "#ef4444";
    bgGradient = "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
  } else if (quality === "CONSTRUCTION" || quality === "HIGH") {
    color = "#f97316";
    bgGradient = "linear-gradient(135deg, #f97316 0%, #ea580c 100%)";
  } else if (quality === "MINOR_DAMAGE" || quality === "MODERATE") {
    color = "#eab308";
    bgGradient = "linear-gradient(135deg, #eab308 0%, #ca8a04 100%)";
  }

  return L.divIcon({
    className: "custom-hazard-marker",
    html: `
      <div style="
        background: ${bgGradient};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2.5px solid #ffffff;
        box-shadow: 0 4px 14px ${color}80;
        cursor: pointer;
      ">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

// Sleek 3D Navigation Vehicle Puck with Heading Wedge & Radar Glow
const createVehicleIcon = (heading: number = 0) => {
  return L.divIcon({
    className: "custom-nav-puck",
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div style="
          position: absolute;
          inset: 2px;
          border-radius: 50%;
          background: rgba(2, 132, 199, 0.28);
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        "></div>
        <div style="
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
          border: 3px solid #ffffff;
          box-shadow: 0 4px 16px rgba(37, 99, 235, 0.5), 0 0 0 1px rgba(0,0,0,0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(${heading}deg);
          transition: transform 0.3s ease;
        ">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3L4 20L12 16.5L20 20L12 3Z" fill="#ffffff" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
};

const destIcon = L.divIcon({
  className: "custom-dest-marker",
  html: `
    <div style="
      width: 36px;
      height: 36px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      border: 2.5px solid #ffffff;
      box-shadow: 0 4px 14px rgba(220, 38, 38, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
          <line x1="4" y1="22" x2="4" y2="15"></line>
        </svg>
      </div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const parkingIcon = L.divIcon({
  className: "custom-parking-marker",
  html: `
    <div style="
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2.5px solid #ffffff;
      box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4);
      color: white;
      font-weight: 800;
      font-size: 16px;
      font-family: system-ui, -apple-system, sans-serif;
    ">
      P
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const createPOIIcon = (type: string) => {
  let emoji = "📍";
  let bg = "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)";
  let glow = "#3b82f6";

  if (type === "petrol") {
    emoji = "⛽";
    bg = "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)";
    glow = "#f59e0b";
  } else if (type === "hospitals") {
    emoji = "🏥";
    bg = "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
    glow = "#ef4444";
  } else if (type === "food") {
    emoji = "🍽️";
    bg = "linear-gradient(135deg, #f97316 0%, #ea580c 100%)";
    glow = "#f97316";
  } else if (type === "hotels") {
    emoji = "🏨";
    bg = "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)";
    glow = "#6366f1";
  }

  return L.divIcon({
    className: "custom-poi-marker",
    html: `
      <div style="
        background: ${bg};
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2.5px solid #ffffff;
        box-shadow: 0 4px 12px ${glow}60;
        font-size: 15px;
      ">
        ${emoji}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
};

const createWaypointIcon = (number: number) => {
  return L.divIcon({
    className: "custom-waypoint-marker",
    html: `
      <div style="
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2.5px solid #ffffff;
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.5);
        color: white;
        font-weight: 800;
        font-size: 13px;
        font-family: system-ui, sans-serif;
      ">
        ${number}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

interface RadarMapProps {
  vehiclePosition: VehicleTelemetry;
  hazards: RoadHazard[];
  alertLevel: "SAFE" | "WARNING_500M" | "CRITICAL_200M";
  candidateRoutes?: CandidateRoute[];
  selectedRouteId?: string;
  isNavigating?: boolean;
  savedParking?: ParkingSpot | null;
  waypoints?: Array<{ name: string; lat: number; lon: number }>;
  nearbyPlaces?: Array<{
    id: string;
    name: string;
    lat: number;
    lon: number;
    category: string;
    address?: string;
  }>;
  // PlanetScope Overlay Props
  isPlanetOverlayActive?: boolean;
  planetOverlayOpacity?: number;
  planetSpectralMode?: "RGB" | "NIR_MOISTURE";
  planetApiKey?: string;
  onOpenPlanetScopeControls?: () => void;
  onSelectMapLocation?: (lat: number, lon: number) => void;
  onSelectPOI?: (place: {
    name: string;
    lat: number;
    lon: number;
    description?: string;
  }) => void;
  onLocateMe: () => void;
}

export const RadarMap: React.FC<RadarMapProps> = ({
  vehiclePosition,
  hazards,
  alertLevel,
  candidateRoutes = [],
  selectedRouteId,
  isNavigating = false,
  savedParking,
  waypoints = [],
  nearbyPlaces = [],
  isPlanetOverlayActive = false,
  planetOverlayOpacity = 0.75,
  planetSpectralMode = "RGB",
  planetApiKey = "",
  onOpenPlanetScopeControls,
  onSelectMapLocation,
  onSelectPOI,
  onLocateMe,
}) => {
  const [currentLayer, setCurrentLayer] =
    useState<GoogleMapLayer>("google_streets");
  const [showTraffic, setShowTraffic] = useState<boolean>(true);

  // Dynamic PlanetScope / Google / Esri High-Resolution Endpoints
  const planetTileUrl = planetApiKey
    ? `https://tiles.planet.com/basemaps/v1/planet-tiles/${
        planetSpectralMode === "NIR_MOISTURE"
          ? "planet_medres_normalized_analytic_mosaic"
          : "planet_medres_visual_mosaic"
      }/gmap/{z}/{x}/{y}.png?api_key=${planetApiKey}`
    : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

  const mapLayerUrls: Record<GoogleMapLayer, string> = {
    google_streets:
      "https://mt{s}.google.com/vt/lyrs=r&hl=en-IN&gl=IN&x={x}&y={y}&z={z}",
    planetscope_3m: planetTileUrl,
    planet_ndvi: planetApiKey
      ? "https://tiles.planet.com/basemaps/v1/planet-tiles/planet_medres_normalized_analytic_mosaic/gmap/{z}/{x}/{y}.png?api_key=" +
        planetApiKey
      : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    google_hybrid:
      "https://mt{s}.google.com/vt/lyrs=y&hl=en-IN&gl=IN&x={x}&y={y}&z={z}",
    google_terrain:
      "https://mt{s}.google.com/vt/lyrs=p&hl=en-IN&gl=IN&x={x}&y={y}&z={z}",
    osm: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  };

  const carCoords: [number, number] = [
    vehiclePosition.latitude,
    vehiclePosition.longitude,
  ];

  const radarCircleColor =
    alertLevel === "CRITICAL_200M"
      ? "#ef4444"
      : alertLevel === "WARNING_500M"
        ? "#f97316"
        : "#10b981";

  return (
    <div className="relative w-full h-full min-h-[420px] overflow-hidden bg-slate-100 dark:bg-slate-950">
      <MapContainer
        center={carCoords}
        zoom={isNavigating ? 16 : 14}
        zoomControl={false}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        <RecenterMap coords={carCoords} isNavigating={isNavigating} />
        <MapClickHandler onMapClick={onSelectMapLocation} />

        {/* 1. Base Map Layer with Crisp, Legible Labels */}
        <TileLayer
          attribution="&copy; Google Maps / OpenStreetMap / Sadak Drishti"
          url={mapLayerUrls[currentLayer]}
          subdomains={["0", "1", "2", "3"]}
          maxZoom={20}
          minZoom={4}
          tileSize={256}
        />

        {/* 2. Secondary PlanetScope 3m Ortho Lapping Layer (When overlay is enabled) */}
        {isPlanetOverlayActive && currentLayer !== "planetscope_3m" && (
          <TileLayer
            attribution="&copy; Planet Labs PBC (PlanetScope 3.0m Daily)"
            url={planetTileUrl}
            opacity={planetOverlayOpacity}
            maxZoom={20}
            zIndex={250}
          />
        )}

        {/* 500m Safety Radar Circle */}
        <Circle
          center={carCoords}
          radius={500}
          pathOptions={{
            color: radarCircleColor,
            fillColor: radarCircleColor,
            fillOpacity: 0.12,
            weight: 2,
            dashArray: "6, 8",
          }}
        />

        {/* 200m Critical Boundary Circle */}
        <Circle
          center={carCoords}
          radius={200}
          pathOptions={{
            color: "#ef4444",
            fillColor: "#ef4444",
            fillOpacity: 0.08,
            weight: 1.5,
          }}
        />

        {/* Candidate Routes Polylines (Traffic Flow Segments & Alternative Greys) */}
        {candidateRoutes.map((r) => {
          const isSelected = r.route_id === selectedRouteId;
          const routeColor = isSelected
            ? r.profile === "SAFEST"
              ? "#10b981"
              : "#2563eb"
            : "#94a3b8";

          if (
            isSelected &&
            r.traffic_segments &&
            r.traffic_segments.length > 0
          ) {
            return (
              <React.Fragment key={r.route_id}>
                {/* White casing outline */}
                <Polyline
                  positions={r.coordinates}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 9,
                    opacity: 0.95,
                    lineCap: "round",
                    lineJoin: "round",
                  }}
                />
                {/* Dynamic Traffic flow segments */}
                {r.traffic_segments.map((seg, sIdx) => {
                  const segCoords = r.coordinates.slice(
                    seg.start_idx,
                    seg.end_idx + 1,
                  );
                  if (segCoords.length < 2) return null;
                  return (
                    <Polyline
                      key={`${r.route_id}-seg-${sIdx}`}
                      positions={segCoords}
                      pathOptions={{
                        color: seg.color || "#2563eb",
                        weight: 6.5,
                        opacity: 0.95,
                        lineCap: "round",
                        lineJoin: "round",
                      }}
                    />
                  );
                })}
              </React.Fragment>
            );
          }

          return (
            <Polyline
              key={r.route_id}
              positions={r.coordinates}
              pathOptions={{
                color: routeColor,
                weight: isSelected ? 7 : 4,
                opacity: isSelected ? 0.95 : 0.5,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          );
        })}

        {/* Intermediate Waypoint Markers */}
        {waypoints &&
          waypoints.map((wp, wIdx) => (
            <Marker
              key={`wp-${wIdx}`}
              position={[wp.lat, wp.lon]}
              icon={createWaypointIcon(wIdx + 1)}
            >
              <Popup>
                <div className="p-1 text-xs">
                  <span className="font-bold text-amber-600">
                    📍 Stop {wIdx + 1}: {wp.name}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Destination Flag Marker */}
        {candidateRoutes.length > 0 &&
          candidateRoutes[0].coordinates.length > 0 && (
            <Marker
              position={
                candidateRoutes[0].coordinates[
                  candidateRoutes[0].coordinates.length - 1
                ]
              }
              icon={destIcon}
            >
              <Popup>
                <div className="p-1 text-xs">
                  <span className="font-bold text-red-600">🏁 Destination</span>
                </div>
              </Popup>
            </Marker>
          )}

        {/* Vehicle Navigation Beacon Puck */}
        <Marker
          position={carCoords}
          icon={createVehicleIcon(vehiclePosition.heading || 0)}
        >
          <Popup>
            <div className="p-1 text-xs">
              <p className="font-bold text-slate-800 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                <span>Active GPS Position</span>
              </p>
              <p className="text-slate-600 mt-0.5">
                Speed: {Math.round(vehiclePosition.speed_kmh)} km/h
              </p>
            </div>
          </Popup>
        </Marker>

        {/* Saved Parking Marker */}
        {savedParking && (
          <Marker
            position={[savedParking.lat, savedParking.lon]}
            icon={parkingIcon}
          >
            <Popup>
              <div className="p-1 max-w-xs text-xs">
                <div className="font-bold text-blue-600 flex items-center gap-1">
                  <span>🅿️ Saved Parked Car</span>
                </div>
                <p className="text-slate-700 mt-1">
                  {savedParking.note || "Parked Vehicle"}
                </p>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                  {savedParking.lat.toFixed(4)}, {savedParking.lon.toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Nearby POI Markers */}
        {nearbyPlaces.map((poi) => (
          <Marker
            key={poi.id}
            position={[poi.lat, poi.lon]}
            icon={createPOIIcon(poi.category)}
            eventHandlers={{
              click: () => {
                if (onSelectPOI) {
                  onSelectPOI({
                    name: poi.name,
                    lat: poi.lat,
                    lon: poi.lon,
                    description: poi.address,
                  });
                }
              },
            }}
          >
            <Popup>
              <div className="p-1 max-w-xs text-xs">
                <div className="font-bold text-slate-900 border-b pb-1">
                  {poi.name}
                </div>
                <p className="text-slate-600 text-[11px] mt-1">
                  {poi.address || "Local Sector"}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Hazards Markers */}
        {hazards.map((hazard) => (
          <Marker
            key={hazard.id}
            position={[hazard.location.latitude, hazard.location.longitude]}
            icon={createHazardIcon(hazard.road_quality)}
          >
            <Popup>
              <div className="p-1 max-w-xs text-xs">
                <div className="font-bold text-slate-900 border-b pb-1">
                  {hazard.title}
                </div>
                <p className="text-slate-700 mt-1">{hazard.description}</p>
                <div className="mt-2 text-[10px] text-blue-800 bg-blue-50 p-1 rounded font-mono">
                  🛰️ {hazard.detected_via}
                </div>
                <div className="mt-1 font-semibold text-red-600">
                  ⚠️ Max Safe Speed: {hazard.recommended_speed_kmh} km/h
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Integrated Google Maps & PlanetScope UI Controls */}
        <GoogleMapControls
          currentLayer={currentLayer}
          onSelectLayer={setCurrentLayer}
          onLocateMe={onLocateMe}
          showTraffic={showTraffic}
          onToggleTraffic={() => setShowTraffic(!showTraffic)}
          onOpenPlanetScopeControls={onOpenPlanetScopeControls}
        />
      </MapContainer>
    </div>
  );
};
