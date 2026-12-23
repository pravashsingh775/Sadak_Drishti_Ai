import React, { useState, useEffect } from "react";
import {
  X,
  CreditCard,
  CloudFog,
  Eye,
  AlertOctagon,
  DownloadCloud,
  Satellite,
  ChevronRight,
  Droplets,
} from "lucide-react";
import { api } from "../../services/api";

interface ViewMoreToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
  routeDistanceKm?: number;
  originName?: string;
  destinationName?: string;
  onOpenHUDMode: () => void;
  onOpenEmergencySOS: () => void;
  onOpenOfflineMaps: () => void;
  onOpenSatelliteDrawer: () => void;
}

export const ViewMoreToolsModal: React.FC<ViewMoreToolsModalProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
  routeDistanceKm = 35.0,
  originName = "Current Location",
  destinationName = "Highway Corridor",
  onOpenHUDMode,
  onOpenEmergencySOS,
  onOpenOfflineMaps,
  onOpenSatelliteDrawer,
}) => {
  const [activeTab, setActiveTab] = useState<"menu" | "tolls" | "weather">(
    "menu",
  );
  const [tollData, setTollData] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [isLoadingTolls, setIsLoadingTolls] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  // Fetch Tolls
  const fetchTolls = async () => {
    setIsLoadingTolls(true);
    const res = await api.getRouteTolls(
      routeDistanceKm,
      originName,
      destinationName,
    );
    setTollData(res);
    setIsLoadingTolls(false);
  };

  // Fetch Weather Radar
  const fetchWeather = async () => {
    setIsLoadingWeather(true);
    const res = await api.getWeatherFogRadar(userLat, userLon);
    setWeatherData(res);
    setIsLoadingWeather(false);
  };

  useEffect(() => {
    if (isOpen) {
      if (activeTab === "tolls" && !tollData) fetchTolls();
      if (activeTab === "weather" && !weatherData) fetchWeather();
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {activeTab !== "menu" ? (
              <button
                onClick={() => setActiveTab("menu")}
                className="p-1 rounded-full hover:bg-slate-800 text-slate-300"
              >
                ← Back
              </button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                •••
              </div>
            )}
            <div>
              <h3 className="font-semibold text-sm">
                {activeTab === "menu" && "Highway Safety & Innovation Tools"}
                {activeTab === "tolls" && "⚡ NHAI Toll & FASTag Estimator"}
                {activeTab === "weather" && "🌫️ Live Fog & Weather Radar"}
              </h3>
              <p className="text-[11px] text-slate-400">
                Sadak Drishti Smart Driving Suite
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {activeTab === "menu" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* 1. Toll Estimator */}
              <button
                onClick={() => {
                  setActiveTab("tolls");
                  fetchTolls();
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                      NHAI Toll & FASTag
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Calculate trip toll fees & FASTag plazas
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 mt-1" />
              </button>

              {/* 2. Fog & Weather Radar */}
              <button
                onClick={() => {
                  setActiveTab("weather");
                  fetchWeather();
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/50 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center flex-shrink-0">
                    <CloudFog className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-cyan-600">
                      Fog & Weather Radar
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Visibility meter & flood risk index
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 mt-1" />
              </button>

              {/* 3. HUD Night Mode */}
              <button
                onClick={() => {
                  onClose();
                  onOpenHUDMode();
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/50 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-purple-600">
                      HUD Windshield Mode
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Mirrored display for night dashboard projection
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 mt-1" />
              </button>

              {/* 4. Emergency SOS */}
              <button
                onClick={() => {
                  onClose();
                  onOpenEmergencySOS();
                }}
                className="p-4 rounded-2xl border border-red-200 bg-red-50/40 hover:bg-red-50 hover:border-red-500 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                    <AlertOctagon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-red-900 group-hover:text-red-700">
                      1-Tap Emergency SOS
                    </h4>
                    <p className="text-[11px] text-red-700 mt-0.5">
                      NHAI 1033, Police 112 & GPS milestone dispatch
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-red-400 group-hover:text-red-600 mt-1" />
              </button>

              {/* 5. Offline Maps */}
              <button
                onClick={() => {
                  onClose();
                  onOpenOfflineMaps();
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <DownloadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-600">
                      Offline Map Cache
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Save tiles for no-network ghat zones
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 mt-1" />
              </button>

              {/* 6. Satellite Studio */}
              <button
                onClick={() => {
                  onClose();
                  onOpenSatelliteDrawer();
                }}
                className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-left flex items-start justify-between group shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Satellite className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                      PlanetScope Studio
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Daily 3.0m SuperDove & Hydrology telemetry
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 mt-1" />
              </button>
            </div>
          )}

          {/* Tab 2: NHAI Toll Details */}
          {activeTab === "tolls" && (
            <div>
              {isLoadingTolls ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  Calculating NHAI FASTag fees along corridor...
                </div>
              ) : tollData ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 rounded-2xl text-white shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-xs text-blue-100">
                        Total FASTag Fee
                      </span>
                      <h2 className="text-2xl font-bold tracking-tight">
                        ₹{tollData.total_fastag_amount}
                      </h2>
                      <span className="text-[10px] text-blue-200">
                        Cash penalty: ₹{tollData.cash_amount} (Save ₹
                        {tollData.fastag_savings} with FASTag)
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-amber-300" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700">
                      Toll Plazas on Route ({tollData.plazas?.length || 0})
                    </h4>
                    {tollData.plazas?.map((p: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            KM {p.distance_from_origin_km} • {p.lane_count}{" "}
                            FASTag lanes • ~{p.estimated_wait_minutes} min wait
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-blue-700">
                            ₹{p.fastag_fee}
                          </div>
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">
                            FASTag OK
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Tab 3: Fog & Weather Details */}
          {activeTab === "weather" && (
            <div>
              {isLoadingWeather ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  Querying Open-Meteo Road Weather Station...
                </div>
              ) : weatherData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <Eye className="w-4 h-4 text-cyan-600" />
                        <span>Visibility Index</span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 mt-1">
                        {weatherData.visibility_meters >= 1000
                          ? `${(weatherData.visibility_meters / 1000).toFixed(
                              1,
                            )} km`
                          : `${weatherData.visibility_meters} m`}
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-600">
                        {weatherData.fog_badge}
                      </span>
                    </div>

                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <Droplets className="w-4 h-4 text-blue-600" />
                        <span>Surface Hydro</span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 mt-1">
                        {weatherData.precipitation_mm} mm
                      </div>
                      <span className="text-[10px] font-semibold text-blue-600">
                        {weatherData.flood_badge}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                    <h5 className="text-xs font-bold text-amber-900 mb-1">
                      Highway Driving Advisory
                    </h5>
                    <p className="text-xs text-amber-800">
                      {weatherData.driving_advice}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
