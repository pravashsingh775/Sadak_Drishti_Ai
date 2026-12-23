import React from "react";
import {
  MapPin,
  Navigation,
  ShieldCheck,
  X,
  ExternalLink,
  Eye,
  Car,
} from "lucide-react";

interface PlaceDetailsCardProps {
  place: {
    name: string;
    lat: number;
    lon: number;
    description?: string;
    roadQuality?: "GOOD" | "MODERATE" | "HAZARDOUS";
  };
  onGetDirections: () => void;
  onOpenStreetView?: () => void;
  onSaveAsParking?: () => void;
  onClose: () => void;
}

export const PlaceDetailsCard: React.FC<PlaceDetailsCardProps> = ({
  place,
  onGetDirections,
  onOpenStreetView,
  onSaveAsParking,
  onClose,
}) => {
  return (
    <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4.5 flex flex-col gap-3.5 pointer-events-auto animate-in fade-in zoom-in-95 duration-150">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
              {place.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {place.description || "Indian Road Network Sector"}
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

      {/* Road Health & Coordinates Badge */}
      <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-700/60 text-xs">
        <div>
          <span className="text-[10px] text-slate-400 font-medium block">
            Coordinates
          </span>
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
            {place.lat.toFixed(4)}, {place.lon.toFixed(4)}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-medium block">
            Road Safety (RQI)
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Passable / Safe</span>
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onGetDirections}
          className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Navigation className="w-4 h-4 fill-current rotate-45" />
          <span>Directions</span>
        </button>

        {onOpenStreetView && (
          <button
            onClick={onOpenStreetView}
            title="360° Street View Preview"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        )}

        {onSaveAsParking && (
          <button
            onClick={onSaveAsParking}
            title="Save as Parking Location"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Car className="w-4 h-4 text-blue-500" />
          </button>
        )}

        <button
          onClick={() => {
            window.open(
              `https://www.google.com/maps?q=${place.lat},${place.lon}`,
              "_blank",
            );
          }}
          title="Open in Official Google Maps"
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
