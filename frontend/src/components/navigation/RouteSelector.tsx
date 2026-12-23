import React from "react";
import { CandidateRoute } from "../../services/api";
import { ShieldCheck, Zap, Scale, Navigation } from "lucide-react";

interface RouteSelectorProps {
  routes: CandidateRoute[];
  selectedRouteId: string;
  onSelectRoute: (routeId: string) => void;
  onStartNavigation: () => void;
  onStartSimulation?: () => void;
}

export const RouteSelector: React.FC<RouteSelectorProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  onStartNavigation,
  onStartSimulation,
}) => {
  if (!routes || routes.length === 0) return null;

  const getProfileIcon = (profile: string) => {
    switch (profile) {
      case "SAFEST":
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      case "FASTEST":
        return <Zap className="w-5 h-5 text-amber-400" />;
      case "BALANCED":
      default:
        return <Scale className="w-5 h-5 text-cyan-400" />;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "GREEN":
        return {
          label: "Low Risk",
          class: "bg-emerald-950 text-emerald-300 border-emerald-800",
        };
      case "YELLOW":
        return {
          label: "Moderate",
          class: "bg-amber-950 text-amber-300 border-amber-800",
        };
      case "ORANGE":
        return {
          label: "High Risk",
          class: "bg-orange-950 text-orange-300 border-orange-800",
        };
      case "RED":
      case "BLACK":
        return {
          label: "Severe Hazard / Closed",
          class: "bg-red-950 text-red-300 border-red-800",
        };
      default:
        return {
          label: "Normal",
          class: "bg-slate-800 text-slate-300 border-slate-700",
        };
    }
  };

  return (
    <div className="w-full bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-slate-800 p-4 shadow-2xl flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white font-hud tracking-wide">
            CANDIDATE ROUTES EVALUATED (3)
          </h3>
          <p className="text-xs text-slate-400">
            Select a route based on ETA vs. Road Safety Risk
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onStartSimulation && (
            <button
              onClick={onStartSimulation}
              title="Test drive virtual car along route"
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 px-3.5 py-2.5 rounded-xl font-hud font-bold text-xs uppercase tracking-wider border border-cyan-500/30 transition-all"
            >
              <span>Demo Drive</span>
            </button>
          )}
          <button
            onClick={onStartNavigation}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 px-5 py-2.5 rounded-xl font-hud font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Navigation className="w-4 h-4 fill-current" />
            <span>Start Live GPS</span>
          </button>
        </div>
      </div>

      {/* 3 Route Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {routes.map((route) => {
          const isSelected = route.route_id === selectedRouteId;
          const riskBadge = getRiskBadge(route.risk_level);

          return (
            <div
              key={route.route_id}
              onClick={() => onSelectRoute(route.route_id)}
              className={`cursor-pointer rounded-xl p-3.5 border transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-slate-800/90 border-cyan-500 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/50"
                  : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50"
              }`}
            >
              <div>
                {/* Top Badge & Profile */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 font-hud text-xs font-bold text-white">
                    {getProfileIcon(route.profile)}
                    <span>{route.badge}</span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${riskBadge.class}`}
                  >
                    {riskBadge.label}
                  </span>
                </div>

                {/* Duration & Distance */}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-white font-hud">
                    {route.duration_minutes}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    min
                  </span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-300 font-mono">
                    {route.distance_km} km
                  </span>
                </div>

                {/* Route corridor name */}
                <div className="text-xs font-medium text-slate-300 mt-1 line-clamp-1">
                  {route.name}
                </div>

                {/* Reason */}
                <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {route.recommendation_reason}
                </p>
              </div>

              {/* Bottom Hazards Tag */}
              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Hazards on path:</span>
                <span
                  className={`font-semibold ${route.hazard_count > 0 ? "text-amber-400" : "text-emerald-400"}`}
                >
                  {route.hazard_count === 0
                    ? "0 Hazards (Clear)"
                    : `${route.hazard_count} Active Warning${route.hazard_count > 1 ? "s" : ""}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
