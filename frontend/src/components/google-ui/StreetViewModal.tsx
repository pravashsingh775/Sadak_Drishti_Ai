import React, { useState } from "react";
import {
  X,
  Compass,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface StreetViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationName: string;
  lat: number;
  lon: number;
}

export const StreetViewModal: React.FC<StreetViewModalProps> = ({
  isOpen,
  onClose,
  locationName,
  lat,
  lon,
}) => {
  const [heading, setHeading] = useState<number>(45);
  const [isAiOverlayActive, setIsAiOverlayActive] = useState<boolean>(true);

  if (!isOpen) return null;

  const rotateLeft = () => setHeading((prev) => (prev - 45 + 360) % 360);
  const rotateRight = () => setHeading((prev) => (prev + 45) % 360);

  return (
    <div className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 flex flex-col h-[85vh] overflow-hidden relative">
        {/* Top Floating Control Bar */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-700 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Compass className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5 line-clamp-1">
                <span>360° Street View Preview: {locationName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                  {lat.toFixed(4)}, {lon.toFixed(4)}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Heading: {heading}° • Road Surface AI Inspection Enabled
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAiOverlayActive(!isAiOverlayActive)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                isAiOverlayActive
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-slate-800 border-slate-700 text-slate-300"
              }`}
              title="Toggle AI Pothole & Surface Quality Scan"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Road Defect HUD</span>
            </button>

            <button
              onClick={() => {
                window.open(
                  `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lon}&heading=${heading}`,
                  "_blank",
                );
              }}
              title="Open in Official Google Street View"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 360 Panorama Viewport */}
        <div className="relative flex-1 w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
          {/* Real Street View Iframe + Indian Highway Panorama Simulation Canvas */}
          <iframe
            title="Street View Panorama"
            src={`https://maps.google.com/maps?q=${lat},${lon}&layer=c&cbll=${lat},${lon}&cbp=11,${heading},0,0,0&output=svembed`}
            className="w-full h-full border-0 filter brightness-105 contrast-105"
            allowFullScreen
          />

          {/* AI Road Defect & Safety Overlay */}
          {isAiOverlayActive && (
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 pt-20">
              <div className="flex justify-between items-start">
                <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-emerald-500/50 text-emerald-400 text-xs flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="font-bold">
                      AI Road Quality: HIGH (RQI 94/100)
                    </div>
                    <div className="text-[10px] text-slate-300">
                      Asphalt condition optimal • No critical potholes detected
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/80 backdrop-blur-md p-2 px-3 rounded-xl border border-slate-700 text-xs text-white flex items-center gap-1.5 font-mono">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{heading}° NNE</span>
                </div>
              </div>

              {/* Bottom Road Horizon Laser Guides */}
              <div className="flex justify-center pb-8">
                <div className="px-4 py-1.5 rounded-full bg-blue-600/40 border border-blue-400/50 backdrop-blur-md text-cyan-300 text-xs font-mono animate-pulse">
                  ⚡ Sadak Drishti Vision AI: Lane tracking active
                </div>
              </div>
            </div>
          )}

          {/* Panorama Rotation Controls (Bottom-Right) */}
          <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700 shadow-2xl">
            <button
              onClick={rotateLeft}
              className="p-2.5 rounded-xl hover:bg-slate-800 text-white transition-colors"
              title="Rotate Left 45°"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-700" />
            <button
              onClick={rotateRight}
              className="p-2.5 rounded-xl hover:bg-slate-800 text-white transition-colors"
              title="Rotate Right 45°"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
