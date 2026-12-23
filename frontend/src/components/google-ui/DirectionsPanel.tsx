import React, { useState } from "react";
import { CandidateRoute } from "../../services/api";
import {
  Car,
  Bike,
  Truck,
  Zap,
  ArrowUpDown,
  X,
  ShieldCheck,
  Scale,
  Navigation,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";

export interface RouteOptions {
  avoidTolls: boolean;
  avoidUnpaved: boolean;
  avoidPotholes: boolean;
  travelMode: "driving" | "two_wheeler" | "truck" | "ev";
}

interface DirectionsPanelProps {
  originName: string;
  destinationName: string;
  routes: CandidateRoute[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
  onStartNavigation: () => void;
  onStartSimulation?: () => void;
  onClose: () => void;
  onSwapPoints?: () => void;
  waypoints?: Array<{ name: string; lat: number; lon: number }>;
  onAddStop?: (name: string, lat: number, lon: number) => void;
  onRemoveStop?: (index: number) => void;
  routeOptions?: RouteOptions;
  onChangeOptions?: (options: RouteOptions) => void;
}

type TravelMode = "driving" | "two_wheeler" | "truck" | "ev";

export const DirectionsPanel: React.FC<DirectionsPanelProps> = ({
  originName,
  destinationName,
  routes,
  selectedRouteId,
  onSelectRoute,
  onStartNavigation,
  onStartSimulation,
  onClose,
  onSwapPoints,
  waypoints = [],
  onAddStop,
  onRemoveStop,
  routeOptions = {
    avoidTolls: false,
    avoidUnpaved: false,
    avoidPotholes: false,
    travelMode: "driving",
  },
  onChangeOptions,
}) => {
  const [mode, setMode] = useState<TravelMode>(routeOptions.travelMode);
  const [showOptionsModal, setShowOptionsModal] = useState<boolean>(false);
  const [showAddStopInput, setShowAddStopInput] = useState<boolean>(false);
  const [stopQuery, setStopQuery] = useState<string>("");
  const [expandedStepsRouteId, setExpandedStepsRouteId] = useState<
    string | null
  >(null);

  const travelModes: { id: TravelMode; label: string; icon: any }[] = [
    { id: "driving", label: "Car", icon: Car },
    { id: "two_wheeler", label: "2-Wheeler", icon: Bike },
    { id: "truck", label: "Truck", icon: Truck },
    { id: "ev", label: "EV", icon: Zap },
  ];

  const handleModeChange = (newMode: TravelMode) => {
    setMode(newMode);
    if (onChangeOptions) {
      onChangeOptions({ ...routeOptions, travelMode: newMode });
    }
  };

  const handleToggleOption = (key: keyof RouteOptions) => {
    if (onChangeOptions) {
      onChangeOptions({
        ...routeOptions,
        [key]: !routeOptions[key],
      });
    }
  };

  const handleAddStopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stopQuery.trim() && onAddStop) {
      // Geocode or place intermediate waypoint
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(stopQuery)}&limit=1`,
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.features && data.features.length > 0) {
            const coords = data.features[0].geometry.coordinates;
            const name = data.features[0].properties.name || stopQuery;
            onAddStop(name, coords[1], coords[0]);
          } else {
            onAddStop(stopQuery, 26.232, 78.212);
          }
          setStopQuery("");
          setShowAddStopInput(false);
        })
        .catch(() => {
          onAddStop(stopQuery, 26.232, 78.212);
          setStopQuery("");
          setShowAddStopInput(false);
        });
    }
  };

  const getProfileIcon = (profile: string) => {
    switch (profile) {
      case "SAFEST":
        return <ShieldCheck className="w-4 h-4 text-emerald-500" />;
      case "FASTEST":
        return <Zap className="w-4 h-4 text-amber-500" />;
      case "BALANCED":
      default:
        return <Scale className="w-4 h-4 text-blue-500" />;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "GREEN":
        return {
          label: "Low Risk",
          class:
            "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
        };
      case "YELLOW":
        return {
          label: "Moderate",
          class:
            "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
        };
      case "ORANGE":
      case "RED":
      case "BLACK":
        return {
          label: "Hazard Ahead",
          class: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
        };
      default:
        return {
          label: "Clear",
          class:
            "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
        };
    }
  };

  return (
    <div className="w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col max-h-[85vh] overflow-hidden pointer-events-auto animate-in fade-in zoom-in-95 duration-200">
      {/* Top Header & Inputs */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70 backdrop-blur-md">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[13px] font-extrabold text-slate-900 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-md bg-blue-600 flex items-center justify-center text-white">
              <Navigation className="w-3 h-3 fill-current rotate-45" />
            </div>
            <span>Directions & Multi-Stop Waypoints</span>
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowOptionsModal(!showOptionsModal)}
              title="Route Avoidance Options"
              className={`p-1.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1 ${
                routeOptions.avoidTolls ||
                routeOptions.avoidUnpaved ||
                routeOptions.avoidPotholes
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Options</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Travel Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl mb-3">
          {travelModes.map((m) => {
            const Icon = m.icon;
            const isSelected = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => handleModeChange(m.id)}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? "bg-white text-blue-600 shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Options Dropdown Accordion */}
        {showOptionsModal && (
          <div className="mb-3 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col gap-2 animate-in fade-in duration-150">
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
              Route Avoidance Preferences (India):
            </span>
            <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
              <span>⚡ Avoid NHAI Toll Plazas (Toll-Free)</span>
              <input
                type="checkbox"
                checked={routeOptions.avoidTolls}
                onChange={() => handleToggleOption("avoidTolls")}
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
              <span>🚜 Avoid Unpaved / Dirt (Kuccha) Roads</span>
              <input
                type="checkbox"
                checked={routeOptions.avoidUnpaved}
                onChange={() => handleToggleOption("avoidUnpaved")}
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
              <span>🕳️ Avoid Extreme Pothole Corridors</span>
              <input
                type="checkbox"
                checked={routeOptions.avoidPotholes}
                onChange={() => handleToggleOption("avoidPotholes")}
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </label>
          </div>
        )}

        {/* Multi-Waypoint Inputs */}
        <div className="flex items-start gap-2.5">
          <div className="flex flex-col items-center gap-1 py-1">
            <div className="w-3 h-3 rounded-full border-2 border-blue-600 bg-white" />
            <div className="w-0.5 h-6 bg-slate-200" />
            {waypoints.map((_, wIdx) => (
              <React.Fragment key={wIdx}>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <div className="w-0.5 h-6 bg-slate-200" />
              </React.Fragment>
            ))}
            <div className="w-3 h-3 rounded-sm bg-rose-600" />
          </div>

          <div className="flex-1 flex flex-col gap-1.5">
            {/* Origin */}
            <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 truncate shadow-xs">
              {originName || "Your Current GPS Location"}
            </div>

            {/* Waypoints */}
            {waypoints.map((wp, idx) => (
              <div
                key={idx}
                className="bg-amber-50/70 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-medium text-amber-950 flex items-center justify-between shadow-xs"
              >
                <span className="truncate">
                  Stop {idx + 1}: {wp.name}
                </span>
                {onRemoveStop && (
                  <button
                    onClick={() => onRemoveStop(idx)}
                    className="p-1 text-slate-400 hover:text-red-500 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            {/* Add Stop Input Form */}
            {showAddStopInput && (
              <form onSubmit={handleAddStopSubmit} className="flex gap-1.5">
                <input
                  type="text"
                  value={stopQuery}
                  onChange={(e) => setStopQuery(e.target.value)}
                  placeholder="Enter stop name (e.g. Petrol Pump, Dhaba)"
                  className="flex-1 bg-white border border-blue-400 rounded-xl px-2.5 py-1 text-xs text-slate-800 outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  Add
                </button>
              </form>
            )}

            {/* Destination */}
            <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 truncate shadow-xs">
              {destinationName || "Choose Destination"}
            </div>

            {/* + Add Stop Action Trigger */}
            {!showAddStopInput && (
              <button
                type="button"
                onClick={() => setShowAddStopInput(true)}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 pt-0.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Intermediate Stop</span>
              </button>
            )}
          </div>

          {onSwapPoints && (
            <button
              onClick={onSwapPoints}
              title="Reverse Starting Point and Destination"
              className="p-2 rounded-xl hover:bg-slate-200 text-slate-500 transition-colors shrink-0"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Route Cards List */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
        {routes.map((r) => {
          const isSelected = r.route_id === selectedRouteId;
          const badge = getRiskBadge(r.risk_level);
          const showSteps = expandedStepsRouteId === r.route_id;

          return (
            <div
              key={r.route_id}
              onClick={() => onSelectRoute(r.route_id)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? "bg-blue-50/70 border-blue-500 shadow-md shadow-blue-500/10 ring-1 ring-blue-500"
                  : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="text-xl font-extrabold text-slate-900 font-hud">
                    {r.duration_minutes} min
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    ({r.distance_km} km)
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.class}`}
                >
                  {badge.label}
                </span>
              </div>

              <div className="text-xs font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                {getProfileIcon(r.profile)}
                <span className="truncate">{r.name}</span>
              </div>

              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                {r.recommendation_reason}
              </p>

              {r.hazard_count > 0 && (
                <div className="mt-2 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span>{r.hazard_count} Corroborated Road Alert(s)</span>
                </div>
              )}

              {/* Turn Steps Accordion */}
              {isSelected &&
                r.turn_instructions &&
                r.turn_instructions.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-slate-200/80">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedStepsRouteId(showSteps ? null : r.route_id);
                      }}
                      className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 hover:underline"
                    >
                      <span>
                        {showSteps
                          ? "Hide Details"
                          : "View Step-by-Step Maneuvers"}
                      </span>
                      {showSteps ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {showSteps && (
                      <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {r.turn_instructions.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="text-[11px] text-slate-700 flex items-start gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100"
                          >
                            <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-800 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
                              {sIdx + 1}
                            </span>
                            <span className="flex-1 font-medium">
                              {step.instruction}
                            </span>
                            {step.distance_m > 0 && (
                              <span className="text-slate-400 font-mono text-[10px] shrink-0 font-semibold">
                                {step.distance_m}m
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
            </div>
          );
        })}
      </div>

      {/* Bottom Start Navigation Footer */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200/80 flex items-center gap-2">
        {onStartSimulation && (
          <button
            onClick={onStartSimulation}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
          >
            Demo Drive
          </button>
        )}
        <button
          onClick={onStartNavigation}
          className="flex-[2] py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Navigation className="w-4 h-4 fill-current rotate-45" />
          <span>Start Navigation (Real GPS)</span>
        </button>
      </div>
    </div>
  );
};
