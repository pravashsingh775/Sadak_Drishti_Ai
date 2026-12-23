import React from 'react';
import { RoadHazard } from '../../types/navigation';
import { AlertOctagon, ShieldAlert } from 'lucide-react';

interface HazardOverlayProps {
  hazard: RoadHazard | null;
  distanceMeters: number;
  alertLevel: 'SAFE' | 'WARNING_500M' | 'CRITICAL_200M';
}

export const HazardOverlay: React.FC<HazardOverlayProps> = ({
  hazard,
  distanceMeters,
  alertLevel,
}) => {
  if (!hazard || alertLevel === 'SAFE' || distanceMeters > 600) {
    // Normal Safe Driving Reticle
    return (
      <div className="w-full h-full relative flex items-center justify-center pointer-events-none">
        {/* Subtle Central Navigation Reticle */}
        <div className="relative w-48 h-24 border-t-2 border-b-2 border-emerald-500/40 rounded flex items-center justify-between px-2 text-[10px] font-hud text-emerald-400">
          <span>SAFE ROAD</span>
          <div className="w-2 h-2 rounded-full bg-emerald-500/60" />
          <span>RADAR ACTIVE</span>
        </div>
      </div>
    );
  }

  const isCritical = alertLevel === 'CRITICAL_200M' || distanceMeters <= 200;

  return (
    <div className="w-full h-full relative flex flex-col items-center justify-center pointer-events-none p-4">
      {/* Flashing Vignette for Critical Danger */}
      {isCritical && (
        <div className="absolute inset-0 bg-red-600/20 animate-pulse border-4 border-red-500/80 rounded-xl" />
      )}

      {/* Holographic AR Road Barricade / Reticle */}
      <div className={`relative flex flex-col items-center transition-all duration-300 ${
        isCritical ? 'scale-110' : 'scale-100'
      }`}>
        {/* AR Target Bracket */}
        <div className={`relative px-6 py-4 rounded-xl backdrop-blur-md border shadow-2xl flex flex-col items-center gap-2 ${
          isCritical 
            ? 'bg-red-950/80 border-red-500 shadow-red-500/50' 
            : 'bg-orange-950/80 border-orange-500 shadow-orange-500/40'
        }`}>
          {/* Top Alert Header */}
          <div className="flex items-center gap-2">
            {isCritical ? (
              <AlertOctagon className="w-7 h-7 text-red-500 animate-bounce" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-orange-400 animate-pulse" />
            )}
            <span className={`font-hud font-bold tracking-wider text-base uppercase ${
              isCritical ? 'text-red-400 animate-pulse' : 'text-orange-400'
            }`}>
              {isCritical ? '🚨 CRITICAL ROAD TERMINATION' : '⚠️ ADVANCE PROXIMITY ALERT'}
            </span>
          </div>

          {/* Hazard Title & Satellite Detection Badge */}
          <div className="text-center">
            <h3 className="text-lg font-bold text-white tracking-wide">
              {hazard.title}
            </h3>
            <p className="text-xs text-slate-300 max-w-sm mt-0.5 line-clamp-2">
              {hazard.description}
            </p>
          </div>

          {/* Distance Counter HUD */}
          <div className="mt-1 flex items-baseline gap-2 bg-black/60 px-4 py-1.5 rounded-lg border border-slate-700/80 font-hud">
            <span className="text-xs text-slate-400">DISTANCE TO HAZARD:</span>
            <span className={`text-2xl font-bold tracking-tight ${
              isCritical ? 'text-red-400' : 'text-yellow-400'
            }`}>
              {Math.round(distanceMeters)}m
            </span>
          </div>

          {/* Recommended Driver Action */}
          <div className={`w-full text-center py-1 px-3 rounded font-hud text-xs font-semibold ${
            isCritical ? 'bg-red-500 text-white' : 'bg-orange-500/30 text-orange-200 border border-orange-500/50'
          }`}>
            {isCritical 
              ? `STOP / DIVERSION AHEAD • MAX ${hazard.recommended_speed_kmh} KM/H` 
              : `REDUCE SPEED TO ${hazard.recommended_speed_kmh} KM/H NOW`}
          </div>
        </div>

        {/* Downward AR Projection Marker pointing to the road ahead */}
        <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[14px] border-t-red-500/80 -mt-0.5 animate-bounce" />
      </div>

      {/* Satellite Verification Tag */}
      <div className="absolute bottom-3 right-4 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded border border-slate-800 text-[11px] font-hud text-slate-400 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        <span>Verified by {hazard.detected_via}</span>
      </div>
    </div>
  );
};
