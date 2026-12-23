import React, { useState } from "react";
import {
  X,
  FlipHorizontal,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

interface HUDModeOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  speedKmh: number;
  currentManeuver: string;
  distanceToTurnM: number;
  etaMinutes: number;
}

export const HUDModeOverlay: React.FC<HUDModeOverlayProps> = ({
  isOpen,
  onClose,
  speedKmh,
  currentManeuver,
  distanceToTurnM,
  etaMinutes,
}) => {
  const [isMirrored, setIsMirrored] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[3000] bg-black text-emerald-400 flex flex-col justify-between p-8 select-none">
      {/* Top Controls */}
      <div className="flex items-center justify-between text-slate-400">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono tracking-widest text-emerald-500 font-bold">
            HUD WINDSHIELD MODE
          </span>
          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded">
            NIGHT DRIVE
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMirrored(!isMirrored)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-colors ${
              isMirrored
                ? "bg-emerald-500 text-black border-emerald-400 font-bold"
                : "border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <FlipHorizontal className="w-4 h-4" />
            <span>{isMirrored ? "MIRROR ON" : "MIRROR OFF"}</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main HUD Projection Body (Optionally Mirrored for Windshield Reflection) */}
      <div
        className={`flex-1 flex flex-col items-center justify-center transition-transform duration-300 ${
          isMirrored ? "-scale-x-100" : ""
        }`}
      >
        {/* Maneuver Arrow */}
        <div className="mb-6">
          {currentManeuver.toLowerCase().includes("left") ? (
            <ArrowLeft className="w-28 h-28 text-emerald-400 animate-pulse stroke-[3]" />
          ) : currentManeuver.toLowerCase().includes("right") ? (
            <ArrowRight className="w-28 h-28 text-emerald-400 animate-pulse stroke-[3]" />
          ) : (
            <ArrowUp className="w-28 h-28 text-emerald-400 animate-pulse stroke-[3]" />
          )}
        </div>

        {/* Turn Distance */}
        <div className="text-center mb-6">
          <span className="text-6xl md:text-8xl font-black font-mono tracking-tighter text-emerald-400 drop-shadow-[0_0_25px_rgba(52,211,153,0.8)]">
            {distanceToTurnM >= 1000
              ? `${(distanceToTurnM / 1000).toFixed(1)} km`
              : `${Math.round(distanceToTurnM)} m`}
          </span>
          <p className="text-lg md:text-2xl font-mono text-emerald-200 mt-2 tracking-wide font-bold">
            {currentManeuver}
          </p>
        </div>

        {/* Speedometer */}
        <div className="flex items-baseline gap-2 mt-4">
          <span className="text-5xl md:text-7xl font-mono font-black text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.7)]">
            {Math.round(speedKmh)}
          </span>
          <span className="text-xl font-mono text-cyan-300">KM/H</span>
        </div>
      </div>

      {/* Bottom Info */}
      <div className="flex items-center justify-between font-mono text-xs text-slate-500 border-t border-slate-900 pt-4">
        <span>Place phone flat on dashboard facing windshield</span>
        <span className="text-emerald-400 font-bold">
          ETA: {etaMinutes} MIN
        </span>
      </div>
    </div>
  );
};
