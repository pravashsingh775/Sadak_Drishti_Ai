import React, { useState, useEffect } from "react";
import {
  X,
  Car,
  MapPin,
  Clock,
  Navigation,
  Trash2,
  CheckCircle2,
  FileText,
  Compass,
} from "lucide-react";
import { voiceAnnouncer } from "../../services/voiceAnnouncer";

export interface ParkingSpot {
  lat: number;
  lon: number;
  timestamp: number;
  note?: string;
  address?: string;
}

interface ParkingSaverModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
  onNavigateToParking: (lat: number, lon: number) => void;
  savedParking: ParkingSpot | null;
  onSaveParking: (spot: ParkingSpot) => void;
  onClearParking: () => void;
}

export const ParkingSaverModal: React.FC<ParkingSaverModalProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
  onNavigateToParking,
  savedParking,
  onSaveParking,
  onClearParking,
}) => {
  const [note, setNote] = useState<string>("");
  const [elapsedMinutes, setElapsedMinutes] = useState<number>(0);

  useEffect(() => {
    if (savedParking) {
      setNote(savedParking.note || "");
      const updateElapsed = () => {
        const diff = Math.floor((Date.now() - savedParking.timestamp) / 60000);
        setElapsedMinutes(diff);
      };
      updateElapsed();
      const interval = setInterval(updateElapsed, 60000);
      return () => clearInterval(interval);
    }
  }, [savedParking]);

  if (!isOpen) return null;

  const handleSaveCurrentLocation = () => {
    const newSpot: ParkingSpot = {
      lat: userLat,
      lon: userLon,
      timestamp: Date.now(),
      note: note.trim() || "Parked Vehicle Location",
      address: `Near ${userLat.toFixed(4)}, ${userLon.toFixed(4)}`,
    };
    onSaveParking(newSpot);
    voiceAnnouncer.speak("Parking location saved successfully.", "en");
  };

  const handleClear = () => {
    onClearParking();
    setNote("");
    voiceAnnouncer.speak("Saved parking location removed.", "en");
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-4 relative pointer-events-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Save Parking Location
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Never lose your parked car in busy Indian markets or lots
            </p>
          </div>
        </div>

        {savedParking ? (
          /* Active Saved Parking Card */
          <div className="flex flex-col gap-4 mt-2">
            <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Vehicle Parked & Pinned
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-500" />
                  {elapsedMinutes} mins ago
                </span>
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-200 font-medium">
                {savedParking.note || "Parked spot"}
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-500" />
                <span>
                  {savedParking.lat.toFixed(5)}, {savedParking.lon.toFixed(5)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onNavigateToParking(savedParking.lat, savedParking.lon);
                  onClose();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Navigation className="w-4 h-4 fill-current rotate-45" />
                <span>Walk Back to My Car</span>
              </button>

              <button
                onClick={handleClear}
                title="Remove Saved Spot"
                className="p-3 rounded-xl border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Form to Save Current Location */
          <div className="flex flex-col gap-4 mt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
                Parking Spot Notes (Level / Pillar / Landmark)
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Underground P-2, Near Lift B"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-500 shrink-0" />
              <span>
                Current GPS: <b>{userLat.toFixed(4)}</b>,{" "}
                <b>{userLon.toFixed(4)}</b>
              </span>
            </div>

            <button
              onClick={handleSaveCurrentLocation}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Car className="w-4 h-4" />
              <span>Save Current Location as Parking</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
