import React, { useState, useEffect, useRef } from "react";
import { Navbar } from "./components/layout/Navbar";
import { RadarMap } from "./components/map/RadarMap";
import { GoogleSearchBar } from "./components/google-ui/GoogleSearchBar";
import {
  DirectionsPanel,
  RouteOptions,
} from "./components/google-ui/DirectionsPanel";
import { PlaceDetailsCard } from "./components/google-ui/PlaceDetailsCard";
import { ActiveNavigationHUD } from "./components/navigation/ActiveNavigationHUD";
import { SatelliteIntelligenceDrawer } from "./components/satellite/SatelliteIntelligenceDrawer";
import { PlanetScopeOverlayControl } from "./components/satellite/PlanetScopeOverlayControl";
import { VoiceAssistantModal } from "./components/google-ui/VoiceAssistantModal";
import { ReportHazardModal } from "./components/google-ui/ReportHazardModal";
import { EVChargingPlannerModal } from "./components/google-ui/EVChargingPlannerModal";
import {
  NearbyPlacesDrawer,
  NearbyPlace,
} from "./components/google-ui/NearbyPlacesDrawer";
import { StreetViewModal } from "./components/google-ui/StreetViewModal";
import {
  ParkingSaverModal,
  ParkingSpot,
} from "./components/google-ui/ParkingSaverModal";
import { LocationSharingModal } from "./components/google-ui/LocationSharingModal";
import { OfflineMapsModal } from "./components/google-ui/OfflineMapsModal";

import {
  GoogleIconRail,
  IconRailPanel,
} from "./components/google-ui/GoogleIconRail";
import { AskMapsGeminiPanel } from "./components/google-ui/AskMapsGeminiPanel";
import { SavedPlacesDrawer } from "./components/google-ui/SavedPlacesDrawer";
import { RecentsDrawer } from "./components/google-ui/RecentsDrawer";
import { ViewMoreToolsModal } from "./components/google-ui/ViewMoreToolsModal";
import { HUDModeOverlay } from "./components/google-ui/HUDModeOverlay";
import { EmergencySOSModal } from "./components/google-ui/EmergencySOSModal";
import { GetAppModal } from "./components/google-ui/GetAppModal";
import { AuthModal } from "./components/google-ui/AuthModal";
import { UserProfileModal } from "./components/google-ui/UserProfileModal";
import { CameraFeed } from "./experimental/CameraFeed";

import { HazardOverlay } from "./experimental/HazardOverlay";
import { api, CandidateRoute, RouteProgressResponse } from "./services/api";
import { voiceAnnouncer } from "./services/voiceAnnouncer";
import { RoadHazard, VehicleTelemetry } from "./types/navigation";

export const App: React.FC = () => {
  // Vehicle location state
  const [vehicle, setVehicle] = useState<VehicleTelemetry>({
    latitude: 26.2285,
    longitude: 78.2346, // Centered in Gwalior / Real India
    speed_kmh: 0.0,
    heading: 0.0,
  });

  const [destination, setDestination] = useState<{
    name: string;
    lat: number;
    lon: number;
    description?: string;
  } | null>(null);

  const [selectedPlace, setSelectedPlace] = useState<{
    name: string;
    lat: number;
    lon: number;
    description?: string;
  } | null>(null);

  const [showDirections, setShowDirections] = useState<boolean>(false);
  const [hazards, setHazards] = useState<RoadHazard[]>([]);
  const [candidateRoutes, setCandidateRoutes] = useState<CandidateRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("ROUTE-2");
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [corridorData, setCorridorData] = useState<any>(null);
  const [isIntelligenceOpen, setIsIntelligenceOpen] = useState<boolean>(false);
  const [isResearchCameraOpen, setIsResearchCameraOpen] =
    useState<boolean>(false);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState<boolean>(false);

  // PlanetScope Satellite Overlay State (default off for clean road labels, toggleable in Layers)
  const [isPlanetOverlayActive, setIsPlanetOverlayActive] =
    useState<boolean>(false);
  const [planetOverlayOpacity, setPlanetOverlayOpacity] =
    useState<number>(0.75);
  const [planetSpectralMode, setPlanetSpectralMode] = useState<
    "RGB" | "NIR_MOISTURE"
  >("RGB");
  const [planetApiKey, setPlanetApiKey] = useState<string>("");
  const [isPlanetOverlayControlOpen, setIsPlanetOverlayControlOpen] =
    useState<boolean>(false);

  // Nearby Exploration POIs state
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);

  // Modals & Google Feature State
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] =
    useState<boolean>(false);
  const [isNearbyDrawerOpen, setIsNearbyDrawerOpen] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isStreetViewOpen, setIsStreetViewOpen] = useState<boolean>(false);
  const [streetViewTarget, setStreetViewTarget] = useState<{
    name: string;
    lat: number;
    lon: number;
  }>({ name: "Gwalior Fort", lat: 26.2285, lon: 78.2346 });

  const [isParkingModalOpen, setIsParkingModalOpen] = useState<boolean>(false);
  const [savedParking, setSavedParking] = useState<ParkingSpot | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isOfflineMapsOpen, setIsOfflineMapsOpen] = useState<boolean>(false);

  // Google Maps Left Icon Rail & Highway Innovation State
  const [activeRailPanel, setActiveRailPanel] = useState<IconRailPanel>(null);
  const [isViewMoreOpen, setIsViewMoreOpen] = useState<boolean>(false);
  const [isHUDModeOpen, setIsHUDModeOpen] = useState<boolean>(false);
  const [isEmergencySOSOpen, setIsEmergencySOSOpen] = useState<boolean>(false);
  const [isGetAppOpen, setIsGetAppOpen] = useState<boolean>(false);

  // User Profile & Authentication State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  // Multi-Stop Waypoints & Indian Route Options
  const [waypoints, setWaypoints] = useState<
    Array<{ name: string; lat: number; lon: number }>
  >([]);
  const [routeOptions, setRouteOptions] = useState<RouteOptions>({
    avoidTolls: false,
    avoidUnpaved: false,
    avoidPotholes: false,
    travelMode: "driving",
  });
  const [isReportHazardModalOpen, setIsReportHazardModalOpen] =
    useState<boolean>(false);
  const [isEVPlannerModalOpen, setIsEVPlannerModalOpen] =
    useState<boolean>(false);

  // Audio & Language
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [language, setLanguage] = useState<"hi" | "en">("hi");

  // Navigation Progress & 500m Hazard Alert
  const [progressAlert, setProgressAlert] = useState<RouteProgressResponse>({
    alert_triggered: false,
    alert_level: "SAFE",
    nearest_hazard: null,
    distance_along_route_m: 99999,
    recommended_action: "Road safety status: Clear within radar corridor",
    voice_alert: null,
    reroute_available: false,
  });

  const navIntervalRef = useRef<number | null>(null);
  const gpsWatchIdRef = useRef<number | null>(null);
  const currentStepRef = useRef<number>(0);
  const wsRef = useRef<WebSocket | null>(null);

  // 1. Initial Load: Load hazards, user profile, saved parking & planet key from localStorage, and auto-detect GPS
  useEffect(() => {
    async function init() {
      const fetchedHazards = await api.getHazards();
      setHazards(fetchedHazards);

      const corridor = await api.getCorridorIntelligence();
      setCorridorData(corridor);

      setCurrentUser(null);
      localStorage.removeItem("sadak_drishti_user");
      localStorage.removeItem("sadak_drishti_token");

      // Load saved parking
      try {
        const storedParking = localStorage.getItem("sadak_drishti_parking");
        if (storedParking) {
          setSavedParking(JSON.parse(storedParking));
        }
        const storedPlanetKey = localStorage.getItem(
          "sadak_drishti_planet_key",
        );
        if (storedPlanetKey) {
          setPlanetApiKey(storedPlanetKey);
        }
      } catch (e) {
        console.warn("Could not load from localStorage", e);
      }

      // Check URL parameters for shared trips
      const params = new URLSearchParams(window.location.search);
      const urlLat = params.get("lat");
      const urlLon = params.get("lon");
      const urlDest = params.get("dest");

      if (urlLat && urlLon) {
        const pLat = parseFloat(urlLat);
        const pLon = parseFloat(urlLon);
        if (!isNaN(pLat) && !isNaN(pLon)) {
          if (urlDest) {
            fetchRoutesForDestination(pLat, pLon, decodeURIComponent(urlDest));
          } else {
            setSelectedPlace({
              name: "Shared Location",
              lat: pLat,
              lon: pLon,
              description: "Location shared via link",
            });
          }
        }
      }

      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const userPos = {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              speed_kmh: 0.0,
              heading: pos.coords.heading || 0.0,
            };
            setVehicle(userPos);
          },
          (err) => {
            console.warn("GPS init error:", err);
          },
          { enableHighAccuracy: true, timeout: 5000 },
        );
      }

      // Connect to live real-time WebSocket for hazards broadcasting
      try {
        const wsProtocol =
          window.location.protocol === "https:" ? "wss:" : "ws:";
        const baseUrl =
          (import.meta.env.VITE_API_BASE_URL as string) ||
          "http://localhost:8000/api/v1";
        const wsHost = baseUrl
          .replace(/^https?:\/\//, "")
          .replace(/\/api\/v1\/?$/, "");
        const wsUrl = `${wsProtocol}//${wsHost}/ws/hazards`;
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log(
            "[Sadak Drishti Live] WebSocket connected to real-time hazard grid.",
          );
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.event === "NEW_HAZARD" && data.hazard) {
              setHazards((prev) => [
                data.hazard,
                ...prev.filter((h) => h.id !== data.hazard.id),
              ]);
            }
          } catch (err) {
            // Ignore keepalive or non-json
          }
        };

        wsRef.current = ws;
      } catch (err) {
        console.warn("WebSocket init skipped:", err);
      }
    }
    init();

    return () => {
      if (gpsWatchIdRef.current)
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      if (navIntervalRef.current) clearInterval(navIntervalRef.current);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Fetch Candidate Routes between vehicle location, optional waypoints and destination
  const fetchRoutesForDestination = async (
    destLat: number,
    destLon: number,
    destName: string = "Destination Point",
    origLat?: number,
    origLon?: number,
    waypointsList?: Array<{ name: string; lat: number; lon: number }>,
    options?: RouteOptions,
  ) => {
    setIsLoadingRoutes(true);
    const startLat = origLat !== undefined ? origLat : vehicle.latitude;
    const startLon = origLon !== undefined ? origLon : vehicle.longitude;
    const activeWaypoints =
      waypointsList !== undefined ? waypointsList : waypoints;
    const activeOptions = options !== undefined ? options : routeOptions;

    setDestination({ name: destName, lat: destLat, lon: destLon });
    setShowDirections(true);
    setSelectedPlace(null);
    setIsNearbyDrawerOpen(false);

    const wpCoords = activeWaypoints.map(
      (w) => [w.lat, w.lon] as [number, number],
    );

    const routes = await api.calculateRoutes(
      startLat,
      startLon,
      destLat,
      destLon,
      wpCoords.length > 0 ? wpCoords : undefined,
      {
        avoid_tolls: activeOptions.avoidTolls,
        avoid_unpaved: activeOptions.avoidUnpaved,
        avoid_potholes: activeOptions.avoidPotholes,
        travel_mode: activeOptions.travelMode,
      },
    );
    setCandidateRoutes(routes);
    if (routes.length > 0) {
      const safest = routes.find((r) => r.profile === "SAFEST") || routes[0];
      setSelectedRouteId(safest.route_id);
    }
    setIsLoadingRoutes(false);
  };

  const handleAddWaypoint = (name: string, lat: number, lon: number) => {
    const updated = [...waypoints, { name, lat, lon }];
    setWaypoints(updated);
    if (destination) {
      fetchRoutesForDestination(
        destination.lat,
        destination.lon,
        destination.name,
        undefined,
        undefined,
        updated,
        routeOptions,
      );
    }
  };

  const handleRemoveWaypoint = (index: number) => {
    const updated = waypoints.filter((_, i) => i !== index);
    setWaypoints(updated);
    if (destination) {
      fetchRoutesForDestination(
        destination.lat,
        destination.lon,
        destination.name,
        undefined,
        undefined,
        updated,
        routeOptions,
      );
    }
  };

  const handleChangeRouteOptions = (newOptions: RouteOptions) => {
    setRouteOptions(newOptions);
    if (destination) {
      fetchRoutesForDestination(
        destination.lat,
        destination.lon,
        destination.name,
        undefined,
        undefined,
        waypoints,
        newOptions,
      );
    }
  };

  // 1. GPS Locate Button Handler
  const handleLocateMe = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            speed_kmh: 0.0,
            heading: pos.coords.heading || 0.0,
          };
          setVehicle(newPos);
          voiceAnnouncer.speak(
            "GPS position centered on your location.",
            language,
            false,
          );

          if (destination) {
            fetchRoutesForDestination(
              destination.lat,
              destination.lon,
              destination.name,
              newPos.latitude,
              newPos.longitude,
            );
          }
        },
        (err) => {
          console.warn("GPS error:", err);
          voiceAnnouncer.speak(
            "Could not access GPS. Please check browser permissions.",
            language,
            false,
          );
        },
        { enableHighAccuracy: true, timeout: 8000 },
      );
    }
  };

  // 2. Map Click Handler (Google Maps Place Selection with Live Indian Reverse Geocoding)
  const handleMapClick = async (lat: number, lon: number) => {
    if (isNavigating) return;

    // Show immediate place details card with locating status
    setSelectedPlace({
      name: "Locating address...",
      lat,
      lon,
      description: `Sector coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}`,
    });
    setStreetViewTarget({
      name: `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
      lat,
      lon,
    });

    try {
      // 1. Try OSM Nominatim reverse geocoding with detailed address breakdown
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
        {
          headers: {
            "Accept-Language": "en,hi",
          },
        },
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const primary =
          addr.road ||
          addr.amenity ||
          addr.suburb ||
          addr.neighbourhood ||
          addr.residential ||
          addr.village ||
          addr.town ||
          addr.city ||
          data.name ||
          "Indian Road Sector";

        const secondaryParts = [
          addr.suburb || addr.neighbourhood,
          addr.city || addr.town || addr.district,
          addr.state,
        ].filter(Boolean);

        const secondary = secondaryParts.join(", ") || data.display_name;

        setSelectedPlace({
          name: primary,
          lat,
          lon,
          description:
            secondary ||
            `Sector coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        });
        setStreetViewTarget({
          name: primary,
          lat,
          lon,
        });
        return;
      }
    } catch (e) {
      console.warn("Nominatim reverse geocode error:", e);
    }

    // Fallback: Photon Komoot reverse geocoding
    try {
      const res = await fetch(
        `https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`,
      );
      if (res.ok) {
        const data = await res.json();
        if (data.features && data.features.length > 0) {
          const props = data.features[0].properties;
          const name =
            props.name ||
            props.street ||
            props.district ||
            props.city ||
            "Road Corridor";
          const desc = [props.street, props.city, props.state]
            .filter(Boolean)
            .join(", ");
          setSelectedPlace({
            name,
            lat,
            lon,
            description: desc || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
          });
          setStreetViewTarget({
            name,
            lat,
            lon,
          });
          return;
        }
      }
    } catch (e) {
      console.warn("Photon reverse geocode error:", e);
    }

    // Final fallback
    setSelectedPlace({
      name: `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
      lat,
      lon,
      description: "Indian Highway & Road Network",
    });
  };

  // 3. Search Bar Selection Handler
  const handleSearchSelect = (item: {
    name: string;
    lat: number;
    lon: number;
    description?: string;
  }) => {
    setSelectedPlace({
      name: item.name,
      lat: item.lat,
      lon: item.lon,
      description: item.description,
    });
    setStreetViewTarget({
      name: item.name,
      lat: item.lat,
      lon: item.lon,
    });
    fetchRoutesForDestination(item.lat, item.lon, item.name);
  };

  // 4. Category Filter Trigger
  const handleFilterCategory = (category: string) => {
    setActiveCategory(category);
    setIsNearbyDrawerOpen(true);
  };

  // 5. Voice Assistant Command Execution
  const handleVoiceCommand = (intent: {
    type: "SEARCH" | "DIRECTIONS" | "CATEGORY" | "PARKING" | "NAVIGATE";
    query?: string;
    category?: string;
  }) => {
    if (intent.type === "CATEGORY" && intent.category) {
      handleFilterCategory(intent.category);
    } else if (intent.type === "PARKING") {
      setIsParkingModalOpen(true);
    } else if (intent.type === "DIRECTIONS" && intent.query) {
      // Auto geocode voice destination
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(
          intent.query,
        )}&limit=1`,
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.features && data.features.length > 0) {
            const coords = data.features[0].geometry.coordinates;
            const name = data.features[0].properties.name || intent.query;
            fetchRoutesForDestination(coords[1], coords[0], name);
          } else {
            voiceAnnouncer.speak(
              "Destination not found. Please try again.",
              language,
            );
          }
        })
        .catch(() => {
          voiceAnnouncer.speak("Could not reach location service.", language);
        });
    }
  };

  // Parking Storage Handlers
  const handleSaveParking = (spot: ParkingSpot) => {
    setSavedParking(spot);
    try {
      localStorage.setItem("sadak_drishti_parking", JSON.stringify(spot));
    } catch (e) {
      console.warn("Could not save parking", e);
    }
  };

  const handleClearParking = () => {
    setSavedParking(null);
    try {
      localStorage.removeItem("sadak_drishti_parking");
    } catch (e) {
      console.warn("Could not clear parking", e);
    }
  };

  const handleNavigateToParking = (lat: number, lon: number) => {
    fetchRoutesForDestination(lat, lon, "My Parked Car");
  };

  // Save Planet API Key
  const handleSavePlanetApiKey = (key: string) => {
    setPlanetApiKey(key);
    try {
      localStorage.setItem("sadak_drishti_planet_key", key);
    } catch (e) {
      console.warn("Could not save Planet key", e);
    }
  };

  const activeRoute =
    candidateRoutes.find((r) => r.route_id === selectedRouteId) ||
    candidateRoutes[0];

  // 6. Continuous Route-Aware Progress Evaluation Loop
  useEffect(() => {
    if (!isNavigating || !activeRoute) return;

    async function evaluateProgress() {
      const result = await api.evaluateRouteProgress(
        vehicle.latitude,
        vehicle.longitude,
        vehicle.heading,
        vehicle.speed_kmh,
        activeRoute.coordinates,
        activeRoute.profile,
        language,
      );

      setProgressAlert(result);

      if (result.alert_triggered && result.voice_alert && !isAudioMuted) {
        const isCritical = result.alert_level === "CRITICAL_200M";
        voiceAnnouncer.speak(result.voice_alert, language, isCritical);
      }
    }

    evaluateProgress();
  }, [vehicle, isNavigating, activeRoute, language, isAudioMuted]);

  // 7. Live GPS Navigation Mode
  const startLiveGPSNavigation = () => {
    setIsNavigating(true);
    setShowDirections(false);
    setSelectedPlace(null);
    setIsNearbyDrawerOpen(false);

    if (navIntervalRef.current) clearInterval(navIntervalRef.current);
    if (gpsWatchIdRef.current)
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);

    voiceAnnouncer.speak(
      "Navigation started. Safe journey with Sadak Drishti.",
      language,
      false,
    );

    if ("geolocation" in navigator) {
      gpsWatchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const speed =
            pos.coords.speed !== null && pos.coords.speed !== undefined
              ? Math.round(pos.coords.speed * 3.6)
              : 0;
          setVehicle((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            speed_kmh: speed,
            heading: pos.coords.heading || prev.heading,
          }));
        },
        (err) => {
          console.warn("GPS tracking error:", err);
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 },
      );
    }
  };

  // 8. Simulation Demo Drive Mode
  const startSimulationDrive = () => {
    setIsNavigating(true);
    setShowDirections(false);
    setSelectedPlace(null);
    setIsNearbyDrawerOpen(false);
    currentStepRef.current = 0;

    if (gpsWatchIdRef.current)
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
    if (navIntervalRef.current) clearInterval(navIntervalRef.current);

    voiceAnnouncer.speak(
      "Demo drive active. Simulating route approach.",
      language,
      false,
    );

    navIntervalRef.current = window.setInterval(() => {
      if (!activeRoute || !activeRoute.coordinates) return;

      const nextStep = currentStepRef.current + 1;
      if (nextStep >= activeRoute.coordinates.length) {
        if (navIntervalRef.current) clearInterval(navIntervalRef.current);
        setIsNavigating(false);
        voiceAnnouncer.speak(
          "You have arrived safely at your destination.",
          language,
          false,
        );
        return;
      }

      currentStepRef.current = nextStep;
      const point = activeRoute.coordinates[nextStep];

      setVehicle((prev) => ({
        ...prev,
        latitude: point[0],
        longitude: point[1],
        speed_kmh: nextStep === activeRoute.coordinates.length - 1 ? 0 : 50,
      }));
    }, 2800);
  };

  const stopNavigation = () => {
    if (navIntervalRef.current) clearInterval(navIntervalRef.current);
    if (gpsWatchIdRef.current)
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
    setIsNavigating(false);
    currentStepRef.current = 0;
    setVehicle((prev) => ({ ...prev, speed_kmh: 0 }));
  };

  // 9. Accept Detour Reroute
  const handleAcceptReroute = () => {
    if (progressAlert.alternative_route && activeRoute) {
      const detour = progressAlert.alternative_route;
      const updatedRoute: CandidateRoute = {
        ...activeRoute,
        name: detour.name,
        coordinates: detour.detour_coordinates,
        duration_minutes:
          activeRoute.duration_minutes + detour.additional_time_min,
        risk_level: "GREEN",
        is_passable: true,
        recommendation_reason: detour.safety_benefit,
      };

      setCandidateRoutes((prev) => [
        updatedRoute,
        ...prev.filter((r) => r.route_id !== activeRoute.route_id),
      ]);
      setSelectedRouteId(updatedRoute.route_id);
      currentStepRef.current = 0;

      voiceAnnouncer.speak(
        "Rerouting accepted. Diverting safely around the hazard.",
        language,
        false,
      );
    }
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        onOpenIntelligenceDrawer={() => setIsIntelligenceOpen(true)}
        isResearchCameraOpen={isResearchCameraOpen}
        onToggleResearchCamera={() =>
          setIsResearchCameraOpen(!isResearchCameraOpen)
        }
        satelliteStatus={corridorData?.satellite_metadata?.status || "ONLINE"}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
        onOpenParkingModal={() => setIsParkingModalOpen(true)}
        onOpenOfflineMaps={() => setIsOfflineMapsOpen(true)}
        onOpenShareLocation={() => setIsShareModalOpen(true)}
        user={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      {/* Main Fullscreen Map Canvas with Left Google Icon Rail */}
      <div className="relative flex-1 w-full h-full flex overflow-hidden">
        {/* Google Maps Left Icon Rail (Matches User Reference) */}
        {!isNavigating && (
          <GoogleIconRail
            activePanel={activeRailPanel}
            onSelectPanel={(panel) => {
              if (panel === "menu") {
                setIsIntelligenceOpen(true);
                setActiveRailPanel(null);
              } else if (panel === "view_more") {
                setIsViewMoreOpen(true);
                setActiveRailPanel(null);
              } else if (panel === "get_app") {
                setIsGetAppOpen(true);
                setActiveRailPanel(null);
              } else {
                setActiveRailPanel(panel);
              }
            }}
            isNavigating={isNavigating}
          />
        )}

        {/* Side Panel 1: Ask Maps (Gemini AI Chatbot) */}
        <AskMapsGeminiPanel
          isOpen={activeRailPanel === "ask_maps" && !isNavigating}
          onClose={() => setActiveRailPanel(null)}
          userLat={vehicle.latitude}
          userLon={vehicle.longitude}
          onNavigateToDestination={(lat, lon, name) =>
            fetchRoutesForDestination(lat, lon, name)
          }
          onFilterCategory={handleFilterCategory}
          onOpenTolls={() => setIsViewMoreOpen(true)}
          onOpenWeather={() => setIsViewMoreOpen(true)}
          onSearchPlace={(query) => {
            fetch(
              `https://photon.komoot.io/api/?q=${encodeURIComponent(
                query,
              )}&limit=1`,
            )
              .then((res) => res.json())
              .then((data) => {
                if (data.features && data.features.length > 0) {
                  const coords = data.features[0].geometry.coordinates;
                  const name = data.features[0].properties.name || query;
                  fetchRoutesForDestination(coords[1], coords[0], name);
                } else {
                  handleSearchSelect({
                    name: query,
                    lat: 26.2285,
                    lon: 78.2346,
                    description: query,
                  });
                }
              })
              .catch(() => {
                handleSearchSelect({
                  name: query,
                  lat: 26.2285,
                  lon: 78.2346,
                  description: query,
                });
              });
          }}
        />

        {/* Side Panel 2: Saved Places & Parking */}
        <SavedPlacesDrawer
          isOpen={activeRailPanel === "saved" && !isNavigating}
          onClose={() => setActiveRailPanel(null)}
          savedParking={savedParking}
          onGetDirections={(lat, lon, name) =>
            fetchRoutesForDestination(lat, lon, name)
          }
          onNavigateToParking={handleNavigateToParking}
        />

        {/* Side Panel 3: Recents Activity */}
        <RecentsDrawer
          isOpen={activeRailPanel === "recents" && !isNavigating}
          onClose={() => setActiveRailPanel(null)}
          onSelectRecent={(lat, lon, name) =>
            fetchRoutesForDestination(lat, lon, name)
          }
        />

        {/* Main Fullscreen Map Canvas */}
        <div className="relative flex-1 h-full overflow-hidden">
          <RadarMap
            vehiclePosition={vehicle}
            hazards={hazards}
            alertLevel={progressAlert.alert_level}
            candidateRoutes={candidateRoutes}
            selectedRouteId={selectedRouteId}
            isNavigating={isNavigating}
            savedParking={savedParking}
            waypoints={waypoints}
            nearbyPlaces={nearbyPlaces}
            isPlanetOverlayActive={isPlanetOverlayActive}
            planetOverlayOpacity={planetOverlayOpacity}
            planetSpectralMode={planetSpectralMode}
            planetApiKey={planetApiKey}
            onOpenPlanetScopeControls={() =>
              setIsPlanetOverlayControlOpen(!isPlanetOverlayControlOpen)
            }
            onLocateMe={handleLocateMe}
            onSelectMapLocation={handleMapClick}
            onSelectPOI={(poi) => {
              setSelectedPlace(poi);
              setStreetViewTarget(poi);
            }}
          />

          {/* Top-Left Floating Google Maps UI (Search Bar / Directions / Place Details / Nearby Explorer) */}
          {!isNavigating && activeRailPanel === null && (
            <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-3 pointer-events-none">
              {/* 1. Directions Panel (When Active) */}
              {showDirections && candidateRoutes.length > 0 ? (
                <DirectionsPanel
                  originName="Your Location"
                  destinationName={destination?.name || "Selected Destination"}
                  routes={candidateRoutes}
                  selectedRouteId={selectedRouteId}
                  onSelectRoute={(id) => setSelectedRouteId(id)}
                  onStartNavigation={startLiveGPSNavigation}
                  onStartSimulation={startSimulationDrive}
                  waypoints={waypoints}
                  onAddStop={handleAddWaypoint}
                  onRemoveStop={handleRemoveWaypoint}
                  routeOptions={routeOptions}
                  onChangeOptions={handleChangeRouteOptions}
                  onClose={() => {
                    setShowDirections(false);
                    setCandidateRoutes([]);
                    setDestination(null);
                    setWaypoints([]);
                  }}
                />
              ) : isNearbyDrawerOpen ? (
                /* 2. Nearby Exploration POI Drawer */
                <NearbyPlacesDrawer
                  isOpen={isNearbyDrawerOpen}
                  category={activeCategory}
                  userLat={vehicle.latitude}
                  userLon={vehicle.longitude}
                  onClose={() => {
                    setIsNearbyDrawerOpen(false);
                    setActiveCategory(null);
                  }}
                  onSelectPlace={(p) => {
                    setSelectedPlace(p);
                    setStreetViewTarget(p);
                  }}
                  onGetDirections={(dLat, dLon, dName) =>
                    fetchRoutesForDestination(dLat, dLon, dName)
                  }
                  onOpenStreetView={(sLat, sLon, sName) => {
                    setStreetViewTarget({ name: sName, lat: sLat, lon: sLon });
                    setIsStreetViewOpen(true);
                  }}
                  onPlacesLoaded={(places) => setNearbyPlaces(places)}
                />
              ) : selectedPlace ? (
                /* 3. Place Details Card (When Map/Search Clicked) */
                <PlaceDetailsCard
                  place={selectedPlace}
                  onGetDirections={() => {
                    fetchRoutesForDestination(
                      selectedPlace.lat,
                      selectedPlace.lon,
                      selectedPlace.name,
                    );
                  }}
                  onOpenStreetView={() => {
                    setStreetViewTarget({
                      name: selectedPlace.name,
                      lat: selectedPlace.lat,
                      lon: selectedPlace.lon,
                    });
                    setIsStreetViewOpen(true);
                  }}
                  onSaveAsParking={() => {
                    handleSaveParking({
                      lat: selectedPlace.lat,
                      lon: selectedPlace.lon,
                      timestamp: Date.now(),
                      note: `Parked near ${selectedPlace.name}`,
                    });
                  }}
                  onClose={() => setSelectedPlace(null)}
                />
              ) : (
                /* 4. Default Floating Search Bar & Category Chips */
                <GoogleSearchBar
                  onSearchSelect={handleSearchSelect}
                  onOpenDirections={() => setShowDirections(true)}
                  onFilterCategory={handleFilterCategory}
                  onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
                  onOpenParkingModal={() => setIsParkingModalOpen(true)}
                  onOpenOfflineMaps={() => setIsOfflineMapsOpen(true)}
                  onOpenShareLocation={() => setIsShareModalOpen(true)}
                  isLoading={isLoadingRoutes}
                />
              )}
            </div>
          )}

          {/* Active Turn-by-Turn Google Navigation HUD */}
          {isNavigating && activeRoute && (
            <ActiveNavigationHUD
              currentManeuver={
                activeRoute.turn_instructions[0]?.instruction ||
                "Follow highway corridor"
              }
              distanceToTurnM={progressAlert.distance_along_route_m}
              speedKmh={vehicle.speed_kmh}
              speedLimitKmh={activeRoute.speed_limit_kmh || 80}
              etaMinutes={activeRoute.duration_minutes}
              remainingDistanceKm={activeRoute.distance_km}
              progressAlert={progressAlert}
              isAudioMuted={isAudioMuted}
              onToggleAudio={() => setIsAudioMuted(!isAudioMuted)}
              language={language}
              onToggleLanguage={() =>
                setLanguage(language === "hi" ? "en" : "hi")
              }
              onAcceptReroute={handleAcceptReroute}
              onExitNavigation={stopNavigation}
              onOpenHUDMode={() => setIsHUDModeOpen(true)}
              onOpenEmergencySOS={() => setIsEmergencySOSOpen(true)}
              onOpenReportHazard={() => setIsReportHazardModalOpen(true)}
              onVerifyHazard={async (hazardId, stillThere) => {
                await api.verifyHazard(hazardId, stillThere);
              }}
            />
          )}

          {/* Optional AR Camera Floating Windshield Feed */}
          {isResearchCameraOpen && (
            <div className="absolute top-20 right-4 w-80 h-52 z-[1600] rounded-3xl overflow-hidden border-2 border-cyan-500 shadow-2xl bg-black">
              <CameraFeed isSimulatedDrive={true}>
                <HazardOverlay
                  hazard={progressAlert.nearest_hazard}
                  distanceMeters={progressAlert.distance_along_route_m}
                  alertLevel={progressAlert.alert_level}
                />
              </CameraFeed>
            </div>
          )}

          {/* Satellite Intelligence Inspection Drawer */}
          <SatelliteIntelligenceDrawer
            isOpen={isIntelligenceOpen}
            onClose={() => setIsIntelligenceOpen(false)}
            corridorData={corridorData}
          />

          {/* 🛰️ PlanetScope 3m Ortho Lapping & Tuning Widget */}
          <PlanetScopeOverlayControl
            isOpen={isPlanetOverlayControlOpen}
            onClose={() => setIsPlanetOverlayControlOpen(false)}
            isOverlayActive={isPlanetOverlayActive}
            onToggleOverlay={() =>
              setIsPlanetOverlayActive(!isPlanetOverlayActive)
            }
            overlayOpacity={planetOverlayOpacity}
            onOpacityChange={setPlanetOverlayOpacity}
            spectralMode={planetSpectralMode}
            onSelectSpectralMode={setPlanetSpectralMode}
            planetApiKey={planetApiKey}
            onSaveApiKey={handleSavePlanetApiKey}
          />

          {/* 🎙️ Voice Assistant Modal */}
          <VoiceAssistantModal
            isOpen={isVoiceAssistantOpen}
            onClose={() => setIsVoiceAssistantOpen(false)}
            onExecuteCommand={handleVoiceCommand}
            language={language}
          />

          {/* 👁️ 360° Street View Modal */}
          <StreetViewModal
            isOpen={isStreetViewOpen}
            onClose={() => setIsStreetViewOpen(false)}
            locationName={streetViewTarget.name}
            lat={streetViewTarget.lat}
            lon={streetViewTarget.lon}
          />

          {/* 🅿️ Parking Saver Modal */}
          <ParkingSaverModal
            isOpen={isParkingModalOpen}
            onClose={() => setIsParkingModalOpen(false)}
            userLat={vehicle.latitude}
            userLon={vehicle.longitude}
            savedParking={savedParking}
            onSaveParking={handleSaveParking}
            onClearParking={handleClearParking}
            onNavigateToParking={handleNavigateToParking}
          />

          {/* 🔗 Live Location & Trip Sharing Modal */}
          <LocationSharingModal
            isOpen={isShareModalOpen}
            onClose={() => setIsShareModalOpen(false)}
            userLat={vehicle.latitude}
            userLon={vehicle.longitude}
            destinationName={destination?.name}
            isNavigating={isNavigating}
            etaMinutes={activeRoute?.duration_minutes}
          />

          {/* 📥 Offline Maps Manager Modal */}
          <OfflineMapsModal
            isOpen={isOfflineMapsOpen}
            onClose={() => setIsOfflineMapsOpen(false)}
          />

          {/* ⚡ Innovation Hub: NHAI Tolls, Weather Fog, HUD, SOS Modal */}
          <ViewMoreToolsModal
            isOpen={isViewMoreOpen}
            onClose={() => setIsViewMoreOpen(false)}
            userLat={vehicle.latitude}
            userLon={vehicle.longitude}
            routeDistanceKm={activeRoute?.distance_km || 35.0}
            originName="Your Location"
            destinationName={destination?.name || "Selected Corridor"}
            onOpenHUDMode={() => setIsHUDModeOpen(true)}
            onOpenEmergencySOS={() => setIsEmergencySOSOpen(true)}
            onOpenOfflineMaps={() => setIsOfflineMapsOpen(true)}
            onOpenSatelliteDrawer={() => setIsIntelligenceOpen(true)}
          />

          {/* 🚘 Night HUD Windshield Reflection Mode */}
          <HUDModeOverlay
            isOpen={isHUDModeOpen}
            onClose={() => setIsHUDModeOpen(false)}
            speedKmh={vehicle.speed_kmh}
            currentManeuver={
              activeRoute?.turn_instructions[0]?.instruction ||
              "Follow Highway Corridor"
            }
            distanceToTurnM={progressAlert.distance_along_route_m}
            etaMinutes={activeRoute?.duration_minutes || 25}
          />

          {/* 🚨 Emergency Highway SOS Modal */}
          <EmergencySOSModal
            isOpen={isEmergencySOSOpen}
            onClose={() => setIsEmergencySOSOpen(false)}
            userLat={vehicle.latitude}
            userLon={vehicle.longitude}
          />

          {/* 📱 Get App Modal */}
          <GetAppModal
            isOpen={isGetAppOpen}
            onClose={() => setIsGetAppOpen(false)}
          />

          {/* 🕳️ 1-Tap Crowdsourced Road Hazard Reporter Modal */}
          <ReportHazardModal
            isOpen={isReportHazardModalOpen}
            onClose={() => setIsReportHazardModalOpen(false)}
            userLat={vehicle.latitude}
            userLon={vehicle.longitude}
            onHazardReported={(newHaz) => {
              setHazards((prev) => [newHaz, ...prev]);
            }}
          />

          {/* ⚡ EV Smart Range & Charger Allocation Modal */}
          <EVChargingPlannerModal
            isOpen={isEVPlannerModalOpen}
            onClose={() => setIsEVPlannerModalOpen(false)}
            routeDistanceKm={activeRoute?.distance_km || 35.0}
            originName="Your Location"
            destinationName={destination?.name || "Selected Corridor"}
            onNavigateToCharger={(cLat, cLon, cName) => {
              fetchRoutesForDestination(cLat, cLon, cName);
            }}
          />

          {/* 🔐 User Authentication Modal */}
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={(user) => setCurrentUser(user)}
          />

          {/* 👤 User Profile Drawer */}
          <UserProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            user={currentUser}
            onLogout={() => {
              setCurrentUser(null);
              localStorage.removeItem("sadak_drishti_user");
              localStorage.removeItem("sadak_drishti_token");
            }}
            onOpenSavedPlaces={() => setActiveRailPanel("saved")}
            onOpenRecents={() => setActiveRailPanel("recents")}
          />
        </div>
      </div>
    </div>
  );
};
