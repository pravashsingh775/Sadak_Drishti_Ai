import React from 'react';
import { Volume2, VolumeX, AlertTriangle, AlertOctagon } from 'lucide-react';
import { RoadHazard } from '../../types/navigation';

interface AlertBannerProps {
  hazard: RoadHazard | null;
  distanceMeters: number;
  alertLevel: 'SAFE' | 'WARNING_500M' | 'CRITICAL_200M';
  isAudioMuted: boolean;
  onToggleAudio: () => void;
  language: 'hi' | 'en';
  onToggleLanguage: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  hazard,
  distanceMeters,
  alertLevel,
  isAudioMuted,
  onToggleAudio,
  language,
  onToggleLanguage,
}) => {
  if (!hazard || alertLevel === 'SAFE' || distanceMeters > 550) {
    return (
      <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-hud font-semibold text-emerald-400">ESTIMATED ROAD RISK: LOW</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">No active hazards detected within 500m radar corridor</span>
        </div>

        <div className="flex items-center gap-3 font-hud">
          <button
            onClick={onToggleLanguage}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-cyan-400 transition"
          >
            VOICE: {language === 'hi' ? 'हिंदी (HINDI)' : 'ENGLISH'}
          </button>
          <button
            onClick={onToggleAudio}
            className="text-slate-400 hover:text-white transition"
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>
    );
  }

  const isCritical = alertLevel === 'CRITICAL_200M' || distanceMeters <= 200;

  return (
    <div className={`backdrop-blur-xl px-4 py-3 rounded-xl border shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 transition-all duration-300 ${
      isCritical
        ? 'bg-red-950/90 border-red-500 shadow-red-600/30 animate-pulse-fast'
        : 'bg-orange-950/90 border-orange-500 shadow-orange-500/20'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${isCritical ? 'bg-red-500 text-white animate-bounce' : 'bg-orange-500 text-black'}`}>
          {isCritical ? <AlertOctagon className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-hud font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
              isCritical ? 'bg-red-500 text-white' : 'bg-orange-500 text-black'
            }`}>
              {isCritical ? 'CRITICAL STOP ZONE' : '500M PROXIMITY ALERT'}
            </span>
            <span className="text-xs text-slate-300 font-mono">
              Approaching in {Math.round(distanceMeters)} meters
            </span>
          </div>

          <h4 className="text-base font-bold text-white mt-0.5">
            {hazard.title}
          </h4>
          <p className="text-xs text-slate-300 max-w-xl">
            {language === 'hi' ? hazard.audio_warning_hi : hazard.audio_warning_en}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onToggleLanguage}
          className="px-2.5 py-1 rounded bg-black/40 hover:bg-black/60 border border-slate-700 text-xs font-hud text-cyan-400 transition"
        >
          {language === 'hi' ? '🗣️ HINDI' : '🗣️ ENGLISH'}
        </button>

        <button
          onClick={onToggleAudio}
          className="p-2 rounded-lg bg-black/40 hover:bg-black/60 border border-slate-700 text-slate-300 transition"
          title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isAudioMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
        </button>
      </div>
    </div>
  );
};
