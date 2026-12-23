import React from "react";
import {
  X,
  ShieldCheck,
  AlertTriangle,
  CloudRain,
  Activity,
  Sparkles,
} from "lucide-react";

interface SatelliteIntelligenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  corridorData: any;
}

export const SatelliteIntelligenceDrawer: React.FC<
  SatelliteIntelligenceDrawerProps
> = ({ isOpen, onClose, corridorData }) => {
  if (!isOpen) return null;

  const sat = corridorData?.satellite_metadata || {};
  const weather = corridorData?.weather_status || {};
  const activeHazards = corridorData?.active_hazards || [];

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white/95 backdrop-blur-2xl border-l border-slate-200/90 shadow-2xl p-5 z-[2500] flex flex-col justify-between overflow-y-auto font-sans animate-in slide-in-from-right duration-200 text-slate-800">
      <div>
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl overflow-hidden ring-2 ring-cyan-500/30 bg-slate-950 p-0.5 shadow-sm shrink-0">
              <img
                src="/logo.png"
                alt="Sadak Drishti"
                className="w-full h-full object-cover rounded-[14px]"
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-hud tracking-wide flex items-center gap-1.5">
                <span>SATELLITE & ROAD INTELLIGENCE</span>
              </h3>
              <p className="text-xs text-slate-500">
                Multi-source Evidence & Constellation Audit
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Satellite Constellation Section */}
        <div className="mt-5 bg-slate-50/90 rounded-2xl p-4 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-hud font-bold text-cyan-700 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>PRIMARY SATELLITE PROVIDER</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 border border-cyan-300 font-mono font-bold">
              3.0m GSD
            </span>
          </div>

          <div className="text-sm font-bold text-slate-900">
            {sat.provider || "PlanetScope (Planet Labs PBC)"}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Constellation: 200+ Dove & SuperDove satellites providing daily
            sub-meter Earth observation across Indian highway corridors.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[10px] text-slate-500 font-semibold uppercase">
                Cloud Cover
              </div>
              <div className="font-bold text-slate-800 mt-0.5">
                {sat.cloud_cover
                  ? `${(sat.cloud_cover * 100).toFixed(1)}%`
                  : "0.0%"}
              </div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[10px] text-slate-500 font-semibold uppercase">
                Sensor Link
              </div>
              <div className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{sat.status || "AUTHENTICATED"}</span>
              </div>
            </div>
          </div>

          {sat.message && (
            <div className="mt-2.5 text-[11px] text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{sat.message}</span>
            </div>
          )}
        </div>

        {/* 2. Real-Time Weather & Surface Precipitation */}
        <div className="mt-4 bg-blue-50/70 rounded-2xl p-4 border border-blue-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-hud font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1">
              <CloudRain className="w-3.5 h-3.5 text-blue-600" />
              <span>SURFACE HYDROLOGY SENSORS</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 font-mono font-bold">
              Open-Meteo
            </span>
          </div>

          <div className="flex items-center justify-between text-xs py-1 border-b border-blue-100">
            <span className="text-slate-600">Precipitation (Last 3h):</span>
            <span className="font-bold text-slate-900 font-mono">
              {weather.precipitation_mm ?? 0.0} mm
            </span>
          </div>
          <div className="flex items-center justify-between text-xs pt-1.5">
            <span className="text-slate-600">Flood / Hydroplaning Risk:</span>
            <span
              className={`font-bold px-2 py-0.5 rounded-full text-[11px] border ${
                weather.flood_risk_score > 0.4
                  ? "bg-rose-100 text-rose-800 border-rose-300"
                  : "bg-emerald-100 text-emerald-800 border-emerald-300"
              }`}
            >
              {weather.risk_category || "DRY_SURFACE"}
            </span>
          </div>
        </div>

        {/* 3. Fused Hazard Evidence Feed */}
        <div className="mt-4">
          <h4 className="text-xs font-hud font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span>CORROBORATED ROAD HAZARDS ({activeHazards.length})</span>
          </h4>
          <div className="flex flex-col gap-2.5">
            {activeHazards.length === 0 ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>No severe hazards reported on this sector.</span>
              </div>
            ) : (
              activeHazards.map((h: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-xs text-xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{h.title}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        h.severity === "CRITICAL"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-amber-100 text-amber-800 border-amber-300"
                      }`}
                    >
                      {h.severity}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] mt-1">
                    {h.evidence_summary}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-1.5 font-mono">
                    <span>Confidence: {(h.confidence * 100).toFixed(0)}%</span>
                    <span>Freshness: {h.freshness}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 pt-4 border-t border-slate-200 text-center text-[11px] text-slate-400 font-hud">
        Sadak Drishti • Evidence Provenance Engine v1.0
      </div>
    </div>
  );
};
