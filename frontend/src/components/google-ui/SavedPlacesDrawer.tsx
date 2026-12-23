import React, { useState, useEffect } from "react";
import { Bookmark, Heart, Car, X, Trash2, Navigation } from "lucide-react";
import { ParkingSpot } from "./ParkingSaverModal";

export interface SavedPlaceItem {
  id: string;
  type: "home" | "work" | "favorite" | "custom";
  name: string;
  address: string;
  lat: number;
  lon: number;
  addedAt: number;
}

interface SavedPlacesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedParking: ParkingSpot | null;
  onGetDirections: (lat: number, lon: number, name: string) => void;
  onNavigateToParking: (lat: number, lon: number) => void;
}

export const SavedPlacesDrawer: React.FC<SavedPlacesDrawerProps> = ({
  isOpen,
  onClose,
  savedParking,
  onGetDirections,
  onNavigateToParking,
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "favorites" | "parking">(
    "all",
  );
  const [savedPlaces, setSavedPlaces] = useState<SavedPlaceItem[]>([
    {
      id: "fav-1",
      type: "favorite",
      name: "Gwalior Fort (Maan Mandir)",
      address: "Gwalior Fort Complex, Madhya Pradesh",
      lat: 26.2285,
      lon: 78.2346,
      addedAt: Date.now() - 86400000,
    },
    {
      id: "fav-2",
      type: "favorite",
      name: "Tansen Tomb & Heritage",
      address: "Tansen Nagar, Gwalior",
      lat: 26.234,
      lon: 78.182,
      addedAt: Date.now() - 172800000,
    },
  ]);

  // Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("sadak_drishti_saved_places");
      if (stored) {
        setSavedPlaces(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to load saved places", e);
    }
  }, []);

  const handleDelete = (id: string) => {
    const updated = savedPlaces.filter((p) => p.id !== id);
    setSavedPlaces(updated);
    try {
      localStorage.setItem(
        "sadak_drishti_saved_places",
        JSON.stringify(updated),
      );
    } catch (e) {}
  };

  if (!isOpen) return null;

  return (
    <div className="w-[360px] md:w-[400px] h-full bg-white border-r border-slate-200 flex flex-col shadow-2xl z-[1050] animate-in slide-in-from-left duration-200">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
            <Bookmark className="w-4 h-4 fill-blue-600/20" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-slate-900">
              Saved Places
            </h2>
            <p className="text-[11px] text-slate-500">
              Your favorite spots & parking
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-2.5 pb-1 border-b border-slate-100 flex gap-2">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
            activeTab === "all"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          All Places
        </button>
        <button
          onClick={() => setActiveTab("favorites")}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
            activeTab === "favorites"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Favorites
        </button>
        <button
          onClick={() => setActiveTab("parking")}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
            activeTab === "parking"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Parked Car {savedParking ? "📍" : ""}
        </button>
      </div>

      {/* Content List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        {/* Parked Car Card */}
        {(activeTab === "all" || activeTab === "parking") && savedParking && (
          <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-blue-950">
                  Parked Car Location
                </h4>
                <p className="text-[11px] text-blue-700">
                  {savedParking.note || "Saved spot"}
                </p>
                <span className="text-[10px] text-blue-500">
                  {new Date(savedParking.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
            <button
              onClick={() =>
                onNavigateToParking(savedParking.lat, savedParking.lon)
              }
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-medium flex items-center gap-1 shadow-sm transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Route</span>
            </button>
          </div>
        )}

        {/* Regular Saved Places */}
        {savedPlaces.map((place) => (
          <div
            key={place.id}
            className="p-3.5 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                <Heart className="w-4 h-4 fill-rose-500" />
              </div>
              <div className="truncate">
                <h4 className="text-xs font-semibold text-slate-800 truncate">
                  {place.name}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">
                  {place.address}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() =>
                  onGetDirections(place.lat, place.lon, place.name)
                }
                title="Directions"
                className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 flex items-center justify-center transition-colors"
              >
                <Navigation className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(place.id)}
                title="Remove"
                className="w-8 h-8 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
