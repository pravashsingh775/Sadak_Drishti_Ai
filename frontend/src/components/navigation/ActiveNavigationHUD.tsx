import React, { useState } from "react";
import {
  ArrowUp,
  AlertTriangle,
  AlertOctagon,
  X,
  Volume2,
  VolumeX,
  Eye,
  ThumbsUp,
  ThumbsDown,
  ShieldAlert,
} from "lucide-react";
import { RouteProgressResponse } from "../../services/api";

interface ActiveNavigationHUDProps {
  currentManeuver: string;
  distanceToTurnM: number;
  speedKmh: number;
  speedLimitKmh?: number;
  etaMinutes: number;
  remainingDistanceKm: number;
  progressAlert: RouteProgressResponse;
  isAudioMuted: boolean;
  onToggleAudio: () => void;
  language: "hi" | "en";
  onToggleLanguage: () => void;
  onAcceptReroute: () => void;
  onExitNavigation: () => void;
  onOpenHUDMode?: () => void;
  onOpenEmergencySOS?: () => void;
  onOpenReportHazard?: () => void;
  onVerifyHazard?: (hazardId: string, stillThere: boolean) => void;
}

export const ActiveNavigationHUD: React.FC<ActiveNavigationHUDProps> = ({
  currentManeuver,
  distanceToTurnM,
  speedKmh,
  speedLimitKmh = 80,
  etaMinutes,
  remainingDistanceKm,
  progressAlert,
  isAudioMuted,
  onToggleAudio,
  language,
  onToggleLanguage,
  onAcceptReroute,
  onExitNavigation,
  onOpenHUDMode,
  onOpenEmergencySOS,
  onOpenReportHazard,
  onVerifyHazard,
}) => {
  const [hasVerifiedCurrentHazard, setHasVerifiedCurrentHazard] =
    useState<boolean>(false);

  const isCritical = progressAlert.alert_level === "CRITICAL_200M";
  const isWarning = progressAlert.alert_level === "WARNING_500M" || isCritical;
  const isOverSpeeding = speedKmh > speedLimitKmh + 5;

  const handleVerify = (stillThere: boolean) => {
    setHasVerifiedCurrentHazard(true);
    if (onVerifyHazard && progressAlert.nearest_hazard?.id) {
      onVerifyHazard(progressAlert.nearest_hazard.id, stillThere);
    }
  };

  return (
    <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none flex flex-col justify-between p-3 md:p-4 z-[1500]">
      {/* 1. Top Turn-by-Turn Card (Google Maps Style) */}
      <div className="flex flex-col gap-2 max-w-lg w-full pointer-events-auto">
        <div className="bg-emerald-700/95 backdrop-blur-xl text-white rounded-2xl p-4 shadow-2xl border border-emerald-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-900/60 border border-emerald-400/50 flex items-center justify-center shrink-0 shadow-inner">
              <ArrowUp className="w-7 h-7 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <div className="w-4 h-4 rounded overflow-hidden ring-1 ring-emerald-300/60 shadow-xs">
                  <img
                    src="/logo.png"
                    alt="Sadak Drishti"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[9px] font-extrabold text-emerald-200 tracking-wider uppercase">
                  SADAK DRISHTI CO-PILOT
                </span>
              </div>
              <div className="text-xl font-bold font-hud tracking-tight">
                {distanceToTurnM > 1000
                  ? `${(distanceToTurnM / 1000).toFixed(1)} km`
                  : `${Math.round(distanceToTurnM)} m`}
              </div>
              <div className="text-xs text-emerald-100 font-medium line-clamp-1">
                {currentManeuver}
              </div>
            </div>
          </div>

          <button
            onClick={onExitNavigation}
            className="p-2 rounded-xl bg-emerald-800/80 hover:bg-emerald-900 text-white transition shrink-0"
            title="Exit Navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Route-Aware 500m Hazard Proximity Banner */}
        {isWarning && progressAlert.nearest_hazard && (
          <div
            className={`rounded-2xl p-4 shadow-2xl border backdrop-blur-2xl transition-all duration-300 animate-slide-in ${
              isCritical
                ? "bg-red-950/95 border-red-500 shadow-red-600/30"
                : "bg-orange-950/95 border-orange-500 shadow-orange-500/20"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    isCritical
                      ? "bg-red-500 text-white animate-bounce"
                      : "bg-orange-500 text-black"
                  }`}
                >
                  {isCritical ? (
                    <AlertOctagon className="w-6 h-6" />
                  ) : (
                    <AlertTriangle className="w-6 h-6" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-hud font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        isCritical
                          ? "bg-red-500 text-white"
                          : "bg-orange-500 text-black"
                      }`}
                    >
                      {isCritical ? "CRITICAL STOP ZONE" : "500M ADVANCE ALERT"}
                    </span>
                    <span className="text-xs font-mono text-slate-300 font-bold">
                      {Math.round(progressAlert.distance_along_route_m)}m Ahead
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white mt-1">
                    {progressAlert.nearest_hazard.title}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {progressAlert.recommended_action}
                  </p>
                </div>
              </div>
            </div>

            {/* Community "Still There?" Verification Prompt */}
            {!hasVerifiedCurrentHazard && (
              <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300 font-medium">
                  Is this hazard still here?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleVerify(true)}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Yes</span>
                  </button>
                  <button
                    onClick={() => handleVerify(false)}
                    className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1 transition"
                  >
                    <ThumbsDown className="w-3 h-3" />
                    <span>Cleared</span>
                  </button>
                </div>
              </div>
            )}

            {/* Dynamic Reroute Acceptance Button */}
            {progressAlert.reroute_available &&
              progressAlert.alternative_route && (
                <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between gap-2">
                  <div className="text-xs text-amber-300 font-medium line-clamp-1">
                    💡 {progressAlert.alternative_route.name} (+
                    {progressAlert.alternative_route.additional_time_min}m)
                  </div>
                  <button
                    onClick={onAcceptReroute}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-hud font-bold text-xs uppercase tracking-wider transition shadow-md shrink-0"
                  >
                    Accept Detour
                  </button>
                </div>
              )}
          </div>
        )}
      </div>

      {/* 3. Bottom Driver Cockpit Controls */}
      <div className="w-full flex items-end justify-between gap-3 pointer-events-auto">
        {/* Speedometer & Indian Speed Limit Gauge */}
        <div className="flex items-center gap-2">
          {/* Speedometer Gauge */}
          <div
            className={`backdrop-blur-xl px-4 py-2.5 rounded-2xl border shadow-2xl flex items-baseline gap-1.5 font-hud transition-colors ${
              isOverSpeeding
                ? "bg-red-950/95 border-red-500 text-red-400 animate-pulse"
                : "bg-slate-900/90 border-slate-800 text-white"
            }`}
          >
            <span className="text-3xl font-extrabold">
              {Math.round(speedKmh)}
            </span>
            <span className="text-xs text-slate-400 font-semibold">KM/H</span>
          </div>

          {/* Official Indian Speed Limit Circle Sign */}
          <div className="w-12 h-12 rounded-full bg-white border-[3.5px] border-red-600 shadow-xl flex flex-col items-center justify-center font-sans font-extrabold text-slate-900 text-sm shrink-0">
            <span className="leading-none">{speedLimitKmh}</span>
            <span className="text-[7px] text-slate-500 font-bold leading-none">
              LIMIT
            </span>
          </div>
        </div>

        {/* Center ETA & Remaining Trip Stats */}
        <div className="bg-slate-900/90 backdrop-blur-xl px-5 py-2.5 rounded-2xl border border-slate-800 shadow-2xl flex items-center gap-4 text-center font-hud">
          <div>
            <div className="text-xl font-bold text-emerald-400">
              {Math.round(etaMinutes)} min
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {remainingDistanceKm.toFixed(1)} km remaining
            </div>
          </div>
        </div>

        {/* Quick Utility Actions (Report Hazard, Night HUD, Emergency SOS, Voice) */}
        <div className="flex items-center gap-2">
          {onOpenReportHazard && (
            <button
              onClick={onOpenReportHazard}
              className="p-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-xl transition"
              title="1-Tap Report Road Hazard"
            >
              <ShieldAlert className="w-5 h-5" />
            </button>
          )}

          {onOpenHUDMode && (
            <button
              onClick={onOpenHUDMode}
              className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 backdrop-blur-xl border border-slate-800 text-purple-400 shadow-xl transition"
              title="Open HUD Windshield Night Mode"
            >
              <Eye className="w-5 h-5" />
            </button>
          )}

          {onOpenEmergencySOS && (
            <button
              onClick={onOpenEmergencySOS}
              className="p-2.5 rounded-2xl bg-red-950/90 hover:bg-red-900 backdrop-blur-xl border border-red-800 text-red-400 shadow-xl transition animate-pulse"
              title="1-Tap Emergency Highway SOS"
            >
              <AlertOctagon className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={onToggleLanguage}
            className="px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 backdrop-blur-xl border border-slate-800 text-xs font-hud text-cyan-400 shadow-xl transition"
          >
            {language === "hi" ? "🗣️ हिंदी" : "🗣️ EN"}
          </button>
          <button
            onClick={onToggleAudio}
            className="p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 backdrop-blur-xl border border-slate-800 text-slate-200 shadow-xl transition"
            title={isAudioMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isAudioMuted ? (
              <VolumeX className="w-5 h-5 text-red-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-emerald-400" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
