import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Navigation,
  Menu,
  Fuel,
  Hospital,
  Utensils,
  Hotel,
  AlertTriangle,
  X,
  Sparkles,
  MapPin,
  Mic,
  Car,
  WifiOff,
  Share2,
} from "lucide-react";

interface GoogleSearchBarProps {
  onSearchSelect: (location: {
    name: string;
    lat: number;
    lon: number;
    description?: string;
  }) => void;
  onOpenDirections: () => void;
  onFilterCategory?: (category: string) => void;
  onOpenVoiceAssistant?: () => void;
  onOpenParkingModal?: () => void;
  onOpenOfflineMaps?: () => void;
  onOpenShareLocation?: () => void;
  isLoading?: boolean;
}

interface SearchItem {
  name: string;
  lat: number;
  lon: number;
  description: string;
  isLive?: boolean;
}

export const GoogleSearchBar: React.FC<GoogleSearchBarProps> = ({
  onSearchSelect,
  onOpenDirections,
  onFilterCategory,
  onOpenVoiceAssistant,
  onOpenParkingModal,
  onOpenOfflineMaps,
  onOpenShareLocation,
  isLoading = false,
}) => {
  const [query, setQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  const [results, setResults] = useState<SearchItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);

  // Quick Category Chips with Light Pastel Tones
  const categoryChips = [
    {
      id: "petrol",
      label: "Petrol & EV Hubs",
      icon: Fuel,
      color: "text-amber-600",
      activeBg: "bg-amber-600 text-white border-amber-600 shadow-amber-500/25",
      idleBg:
        "bg-amber-50/90 hover:bg-amber-100/90 text-amber-900 border-amber-200/90",
    },
    {
      id: "hospitals",
      label: "Hospitals 24x7",
      icon: Hospital,
      color: "text-rose-600",
      activeBg: "bg-rose-600 text-white border-rose-600 shadow-rose-500/25",
      idleBg:
        "bg-rose-50/90 hover:bg-rose-100/90 text-rose-900 border-rose-200/90",
    },
    {
      id: "food",
      label: "Dhabas & Food",
      icon: Utensils,
      color: "text-orange-600",
      activeBg:
        "bg-orange-600 text-white border-orange-600 shadow-orange-500/25",
      idleBg:
        "bg-orange-50/90 hover:bg-orange-100/90 text-orange-900 border-orange-200/90",
    },
    {
      id: "hotels",
      label: "Hotels & Stays",
      icon: Hotel,
      color: "text-sky-600",
      activeBg: "bg-sky-600 text-white border-sky-600 shadow-sky-500/25",
      idleBg: "bg-sky-50/90 hover:bg-sky-100/90 text-sky-900 border-sky-200/90",
    },
    {
      id: "hazards",
      label: "Road Hazards",
      icon: AlertTriangle,
      color: "text-yellow-600",
      activeBg:
        "bg-yellow-500 text-slate-950 border-yellow-500 shadow-yellow-500/25 font-bold",
      idleBg:
        "bg-yellow-50/90 hover:bg-yellow-100/90 text-yellow-900 border-yellow-200/90",
    },
  ];

  // Live Multi-Provider Geocoding across India (Photon + Nominatim OSM)
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      setIsSearching(true);
      let foundItems: SearchItem[] = [];

      // 1. Primary: Photon Komoot Geocoder
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`,
        );
        if (res.ok) {
          const data = await res.json();
          foundItems = (data.features || []).map((f: any) => {
            const props = f.properties || {};
            const coords = f.geometry?.coordinates || [77.2, 28.6];
            const nameParts = [
              props.name,
              props.city,
              props.state,
              props.country,
            ].filter(Boolean);
            return {
              name: props.name || query,
              lat: coords[1],
              lon: coords[0],
              description: nameParts.slice(1).join(", ") || "India Location",
              isLive: true,
            };
          });
        }
      } catch (err) {
        console.warn("Photon geocoding lookup failed, trying Nominatim:", err);
      }

      // 2. Secondary: OpenStreetMap Nominatim API Fallback
      if (foundItems.length === 0) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=in&limit=6`,
          );
          if (res.ok) {
            const nomData = await res.json();
            foundItems = nomData.map((item: any) => ({
              name: item.name || item.display_name.split(",")[0],
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon),
              description: item.display_name
                .split(",")
                .slice(1, 4)
                .join(",")
                .trim(),
              isLive: true,
            }));
          }
        } catch (nomErr) {
          console.error("Nominatim geocoding failed:", nomErr);
        }
      }

      setResults(foundItems);
      setIsSearching(false);
    }, 280);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleChipClick = (catId: string) => {
    const nextCat = activeCategory === catId ? null : catId;
    setActiveCategory(nextCat);
    if (onFilterCategory && nextCat) {
      onFilterCategory(nextCat);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full max-w-md pointer-events-auto animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Main Google Maps Floating Search Card */}
      <div className="relative bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08),0_4px_10px_-2px_rgba(0,0,0,0.03)] border border-slate-200/80 px-3.5 py-2 flex items-center gap-2.5 transition-all focus-within:ring-2 focus-within:ring-blue-500/30 focus-within:border-blue-500">
        {/* Menu Icon & Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenuDropdown(!showMenuDropdown)}
            title="Google Maps Menu & Utilities"
            className="text-slate-500 hover:text-slate-800 transition-colors p-1 rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-4 h-4" />
          </button>

          {showMenuDropdown && (
            <div className="absolute top-10 left-0 w-64 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              {/* Menu Brand Header */}
              <div className="flex items-center gap-2.5 p-2 mb-1 bg-slate-950 rounded-xl text-white border border-cyan-500/30">
                <div className="w-8 h-8 rounded-lg overflow-hidden ring-1 ring-cyan-400/40 flex-shrink-0">
                  <img
                    src="/logo.png"
                    alt="Sadak Drishti"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold tracking-tight">
                    SADAK DRISHTI
                  </div>
                  <div className="text-[9px] text-cyan-300 font-medium">
                    Road Intelligence Co-Pilot
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowMenuDropdown(false);
                  if (onOpenParkingModal) onOpenParkingModal();
                }}
                className="w-full text-left px-3 py-2 hover:bg-blue-50/80 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <Car className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div>Save Parking Spot</div>
                  <div className="text-[10px] text-slate-400 font-normal">
                    GPS car coordinates saver
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowMenuDropdown(false);
                  if (onOpenOfflineMaps) onOpenOfflineMaps();
                }}
                className="w-full text-left px-3 py-2 hover:bg-emerald-50/80 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <WifiOff className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div>Offline Maps Area</div>
                  <div className="text-[10px] text-slate-400 font-normal">
                    Download highway sectors
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowMenuDropdown(false);
                  if (onOpenShareLocation) onOpenShareLocation();
                }}
                className="w-full text-left px-3 py-2 hover:bg-purple-50/80 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                  <Share2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div>Share Live Location</div>
                  <div className="text-[10px] text-slate-400 font-normal">
                    Live trip tracking link
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Search places, highways & cities..."
          className="flex-1 bg-transparent text-[13px] font-medium text-slate-800 placeholder-slate-400 outline-none"
        />

        {query ? (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            title="Search"
            className="text-slate-400 hover:text-blue-600 p-1 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        )}

        {/* 🎙️ Voice Search Microphone Button */}
        {onOpenVoiceAssistant && (
          <button
            type="button"
            onClick={onOpenVoiceAssistant}
            title="Voice Search (Hindi & English)"
            className="p-1 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
        )}

        {(isLoading || isSearching) && (
          <div className="w-3.5 h-3.5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        )}

        <div className="h-4 w-[1px] bg-slate-200" />

        {/* Directions Action Icon (Google Blue Round Button) */}
        <button
          onClick={onOpenDirections}
          title="Get Directions"
          className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center justify-center shadow-md shadow-blue-500/25 transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Navigation className="w-3.5 h-3.5 fill-current rotate-45" />
        </button>
      </div>

      {/* Autocomplete Dropdown */}
      {showDropdown && results.length > 0 && (
        <div className="bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-80 overflow-y-auto z-50">
          <div className="p-2 px-3 text-[10px] uppercase font-bold text-slate-400 bg-slate-50 flex items-center gap-1.5 border-b border-slate-100">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>Live Results across India</span>
          </div>
          {results.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(item.name);
                setShowDropdown(false);
                onSearchSelect(item);
              }}
              className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/70 border-b border-slate-100/70 flex items-start gap-2.5 transition-colors group"
            >
              <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-blue-600 flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                <MapPin className="w-3 h-3 text-slate-500 group-hover:text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-800 truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {item.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Category Pills (Google Maps Style) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pointer-events-auto">
        {categoryChips.map((chip) => {
          const Icon = chip.icon;
          const isActive = activeCategory === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => handleChipClick(chip.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shadow-xs backdrop-blur-md transition-all border ${
                isActive ? chip.activeBg : chip.idleBg
              } hover:scale-[1.02] active:scale-[0.98]`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${isActive ? "text-current" : chip.color}`}
              />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
