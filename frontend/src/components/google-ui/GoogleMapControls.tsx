import React, { useState } from "react";
import {
  Plus,
  Minus,
  Crosshair,
  Layers,
  TrafficCone,
  Satellite,
  Sliders,
} from "lucide-react";
import { useMap } from "react-leaflet";

export type GoogleMapLayer =
  | "google_streets"
  | "google_hybrid"
  | "planetscope_3m"
  | "planet_ndvi"
  | "google_terrain"
  | "osm"
  | "dark";

interface GoogleMapControlsProps {
  currentLayer: GoogleMapLayer;
  onSelectLayer: (layer: GoogleMapLayer) => void;
  onLocateMe: () => void;
  showTraffic?: boolean;
  onToggleTraffic?: () => void;
  onOpenPlanetScopeControls?: () => void;
}

export const GoogleMapControls: React.FC<GoogleMapControlsProps> = ({
  currentLayer,
  onSelectLayer,
  onLocateMe,
  showTraffic = true,
  onToggleTraffic,
  onOpenPlanetScopeControls,
}) => {
  const map = useMap();
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const layersList: {
    id: GoogleMapLayer;
    label: string;
    previewColor: string;
  }[] = [
    {
      id: "google_streets",
      label: "Default Roads",
      previewColor: "bg-blue-100 border-blue-500",
    },
    {
      id: "planetscope_3m",
      label: "PlanetScope 3m Ortho",
      previewColor: "bg-cyan-900 border-cyan-400",
    },
    {
      id: "google_hybrid",
      label: "Satellite Hybrid",
      previewColor: "bg-emerald-900 border-emerald-500",
    },
    {
      id: "planet_ndvi",
      label: "NIR Moisture Scan",
      previewColor: "bg-purple-950 border-purple-500",
    },
    {
      id: "google_terrain",
      label: "Terrain",
      previewColor: "bg-amber-100 border-amber-500",
    },
    {
      id: "dark",
      label: "Dark Navigation",
      previewColor: "bg-slate-950 border-cyan-500",
    },
    {
      id: "osm",
      label: "OpenStreetMap",
      previewColor: "bg-orange-50 border-orange-500",
    },
  ];

  return (
    <>
      {/* Bottom-Left Google Maps Miniature Layers Button */}
      <div className="absolute bottom-6 left-6 z-[1000] pointer-events-auto">
        <div className="relative">
          <button
            onClick={() => setShowLayerMenu(!showLayerMenu)}
            className="group flex flex-col items-center bg-white/95 backdrop-blur-xl rounded-2xl p-1.5 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] border border-slate-200/90 hover:scale-105 transition-all"
            title="Map Layers & PlanetScope Satellite"
          >
            <div className="w-11 h-11 rounded-xl bg-slate-800 overflow-hidden relative flex items-center justify-center border border-slate-300 shadow-inner">
              <img
                src="https://mt1.google.com/vt/lyrs=y&x=11757&y=6940&z=14"
                alt="Layers"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-800 mt-1">
              Layers
            </span>
          </button>

          {/* Expanded Layer Selection Drawer */}
          {showLayerMenu && (
            <div className="absolute bottom-full left-0 mb-3 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200 p-3 w-72 flex flex-col gap-2.5">
              <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center justify-between">
                <span>Map Type & Satellite Feeds</span>
                <button
                  onClick={() => setShowLayerMenu(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {layersList.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      onSelectLayer(l.id);
                      setShowLayerMenu(false);
                    }}
                    className={`p-2 rounded-xl text-left text-xs font-semibold border transition-all flex flex-col gap-1 ${
                      currentLayer === l.id
                        ? "border-blue-500 bg-blue-50/80 text-blue-700 font-bold shadow-xs"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div
                      className={`w-full h-7 rounded-lg ${l.previewColor} border`}
                    />
                    <span className="truncate text-[11px]">{l.label}</span>
                  </button>
                ))}
              </div>

              {/* PlanetScope 3m Overlay Tuning Trigger */}
              {onOpenPlanetScopeControls && (
                <button
                  onClick={() => {
                    setShowLayerMenu(false);
                    onOpenPlanetScopeControls();
                  }}
                  className="w-full py-1.5 px-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-bold flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Satellite className="w-3.5 h-3.5 text-cyan-600" />
                    <span>Tune PlanetScope Lapping</span>
                  </span>
                  <Sliders className="w-3.5 h-3.5" />
                </button>
              )}

              {onToggleTraffic && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-700 flex items-center gap-1.5 font-medium">
                    <TrafficCone className="w-3.5 h-3.5 text-amber-500" />
                    Live Traffic Congestion
                  </span>
                  <input
                    type="checkbox"
                    checked={showTraffic}
                    onChange={onToggleTraffic}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Right Google Map Zoom & Location Widget Stack */}
      <div className="absolute bottom-6 right-6 z-[1000] flex flex-col items-center gap-2 pointer-events-auto">
        {/* GPS Locate Me (Crosshair) */}
        <button
          onClick={onLocateMe}
          title="Re-center on My Current GPS Location"
          className="w-10 h-10 rounded-2xl bg-white/95 backdrop-blur-xl shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all shadow-[0_8px_20px_-4px_rgba(0,0,0,0.08)]"
        >
          <Crosshair className="w-5 h-5 text-blue-600" />
        </button>

        {/* Zoom Controls (+ / -) */}
        <div className="flex flex-col bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/80 overflow-hidden shadow-[0_8px_20px_-4px_rgba(0,0,0,0.08)]">
          <button
            onClick={() => map.zoomIn()}
            title="Zoom In"
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => map.zoomOut()}
            title="Zoom Out"
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
};
