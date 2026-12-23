import React, { useState } from "react";
import {
  Satellite,
  Sliders,
  Eye,
  Key,
  Sparkles,
  Layers,
  CheckCircle2,
  X,
  ExternalLink,
} from "lucide-react";

interface PlanetScopeOverlayControlProps {
  isOpen: boolean;
  onClose: () => void;
  overlayOpacity: number;
  onOpacityChange: (val: number) => void;
  isOverlayActive: boolean;
  onToggleOverlay: () => void;
  spectralMode: "RGB" | "NIR_MOISTURE";
  onSelectSpectralMode: (mode: "RGB" | "NIR_MOISTURE") => void;
  planetApiKey: string;
  onSaveApiKey: (key: string) => void;
}

export const PlanetScopeOverlayControl: React.FC<
  PlanetScopeOverlayControlProps
> = ({
  isOpen,
  onClose,
  overlayOpacity,
  onOpacityChange,
  isOverlayActive,
  onToggleOverlay,
  spectralMode,
  onSelectSpectralMode,
  planetApiKey,
  onSaveApiKey,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState<string>(planetApiKey);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(apiKeyInput.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="fixed bottom-24 left-6 z-[1500] w-80 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3.5 backdrop-blur-2xl pointer-events-auto animate-in fade-in slide-in-from-bottom duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-200 dark:border-cyan-800">
            <Satellite className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <span>PlanetScope 3m Ortho Layer</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-100 dark:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300 font-mono">
                3.0m GSD
              </span>
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Daily Earth Observation & Road Lapping
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Toggle Live Satellite Overlay */}
      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold">
          <Eye className="w-3.5 h-3.5 text-blue-500" />
          <span>Enable Map Overlay</span>
        </div>
        <button
          onClick={onToggleOverlay}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            isOverlayActive ? "bg-cyan-600" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              isOverlayActive ? "translate-x-4.5" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* 2. Transparency / Opacity Slider for Perfect Map Lapping */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
          <span className="flex items-center gap-1">
            <Sliders className="w-3 h-3 text-cyan-500" />
            <span>Map Lapping Opacity:</span>
          </span>
          <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
            {Math.round(overlayOpacity * 100)}%
          </span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1.0"
          step="0.05"
          value={overlayOpacity}
          onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <div className="flex justify-between text-[9px] text-slate-400">
          <span>Road View (0%)</span>
          <span>50/50 Blend</span>
          <span>Satellite View (100%)</span>
        </div>
      </div>

      {/* 3. Spectral Band Mode (True Color vs NIR Moisture / Pothole Flood Scan) */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] uppercase font-bold text-slate-400">
          Spectral Imagery Mode
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSelectSpectralMode("RGB")}
            className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1 ${
              spectralMode === "RGB"
                ? "bg-cyan-600 border-cyan-500 text-white shadow-xs"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>True Color RGB</span>
          </button>
          <button
            onClick={() => onSelectSpectralMode("NIR_MOISTURE")}
            className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1 ${
              spectralMode === "NIR_MOISTURE"
                ? "bg-purple-600 border-purple-500 text-white shadow-xs"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
            }`}
            title="Near-Infrared (NIR) Band for detecting road flooding & mud stretches"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>NIR / Moisture</span>
          </button>
        </div>
      </div>

      {/* 4. Planet API Key Configuration */}
      <form
        onSubmit={handleSaveKey}
        className="flex flex-col gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800"
      >
        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold flex items-center gap-1">
            <Key className="w-3.5 h-3.5 text-amber-500" />
            <span>Planet Labs API Key</span>
          </span>
          <a
            href="https://www.planet.com/account/"
            target="_blank"
            rel="noreferrer"
            className="text-cyan-500 hover:underline flex items-center gap-0.5"
          >
            <span>Get Key</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="Paste PLAK... or leave for High-Res Demo"
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:ring-1 focus:ring-cyan-500"
          />
          <button
            type="submit"
            className="py-1.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-all shrink-0 shadow-xs"
          >
            Save
          </button>
        </div>

        {isSaved && (
          <div className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>PlanetScope credentials synced!</span>
          </div>
        )}
      </form>
    </div>
  );
};
