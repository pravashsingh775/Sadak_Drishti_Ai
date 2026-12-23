import React from 'react';
import { Gauge, Compass } from 'lucide-react';
import { RoadQualityLevel } from '../../types/navigation';

interface SpeedometerProps {
  speed: number;
  roadQuality: RoadQualityLevel;
  heading: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({
  speed,
  roadQuality,
  heading
}) => {
  const getQualityBadge = () => {
    switch (roadQuality) {
      case 'SMOOTH':
        return { label: '🟢 SMOOTH ROAD', color: 'text-green-400 border-green-500/40 bg-green-950/40' };
      case 'MINOR_DAMAGE':
        return { label: '🟡 MINOR DAMAGE', color: 'text-yellow-400 border-yellow-500/40 bg-yellow-950/40' };
      case 'CONSTRUCTION':
        return { label: '🟠 ROAD WORK', color: 'text-orange-400 border-orange-500/40 bg-orange-950/40' };
      case 'DANGER':
        return { label: '🔴 CRITICAL HAZARD', color: 'text-red-400 border-red-500/60 bg-red-950/60 animate-pulse' };
      default:
        return { label: '🟢 SMOOTH', color: 'text-green-400 border-green-500/40 bg-green-950/40' };
    }
  };

  const badge = getQualityBadge();

  return (
    <div className="flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800 shadow-xl font-hud">
      {/* Speed Dial */}
      <div className="flex items-baseline gap-1">
        <Gauge className="w-5 h-5 text-cyan-400 mr-1 self-center" />
        <span className="text-3xl font-bold text-white tracking-tight">
          {Math.round(speed)}
        </span>
        <span className="text-xs text-slate-400 font-medium">KM/H</span>
      </div>

      <div className="h-8 w-px bg-slate-700" />

      {/* Road Quality Status */}
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">ROAD QUALITY</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded border mt-0.5 ${badge.color}`}>
          {badge.label}
        </span>
      </div>

      <div className="h-8 w-px bg-slate-700" />

      {/* Compass / Heading */}
      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
        <Compass className="w-4 h-4 text-cyan-400" />
        <span>{Math.round(heading)}° NNE</span>
      </div>
    </div>
  );
};
