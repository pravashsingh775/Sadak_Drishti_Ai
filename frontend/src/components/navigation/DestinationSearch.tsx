import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Navigation, Sparkles } from "lucide-react";

interface DestinationSearchProps {
  onSelectDestination: (dest: {
    name: string;
    lat: number;
    lon: number;
  }) => void;
  isLoading: boolean;
}

interface SearchResult {
  name: string;
  lat: number;
  lon: number;
  description: string;
  isLive?: boolean;
}

export const DestinationSearch: React.FC<DestinationSearchProps> = ({
  onSelectDestination,
  isLoading,
}) => {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [liveResults, setLiveResults] = useState<SearchResult[]>([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  // Famous Real Indian Highway Hotspots & Corridors
  const indianCorridorPresets: SearchResult[] = [
    {
      name: "Bareilly – Badaun Ramganga Bridge Cut (UP)",
      lat: 28.256,
      lon: 79.284,
      description:
        "SH-33 Bareilly-Badaun corridor (Active bridge cut hazard site)",
    },
    {
      name: "Delhi to Agra (Yamuna Expressway)",
      lat: 27.1767,
      lon: 78.0081,
      description: "6-Lane high-speed expressway via Jewar & Mathura",
    },
    {
      name: "Mumbai – Pune Expressway (Khandala Ghat)",
      lat: 18.7557,
      lon: 73.4091,
      description: "NH-48 Monsoon landslide & fog risk corridor",
    },
    {
      name: "Bengaluru to Mysuru Expressway (NH-275)",
      lat: 12.2958,
      lon: 76.6394,
      description: "10-lane access-controlled expressway via Ramanagara",
    },
    {
      name: "Lucknow to Ayodhya Highway (NH-27)",
      lat: 26.7922,
      lon: 82.1998,
      description: "4-lane arterial national highway corridor",
    },
    {
      name: "Delhi CP to Cyber City Gurugram (NH-48)",
      lat: 28.49,
      lon: 77.09,
      description: "Major arterial corridor spanning expressway flyovers",
    },
  ];

  // Live Geocoding across India
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setLiveResults([]);
      setIsSearchingLive(false);
      return;
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = window.setTimeout(async () => {
      setIsSearchingLive(true);
      try {
        // Query Photon geocoder (fast, global OpenStreetMap based, works reliably across India)
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`,
        );
        if (res.ok) {
          const data = await res.json();
          const features = data.features || [];
          const parsed: SearchResult[] = features.map((f: any) => {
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
          setLiveResults(parsed);
        }
      } catch (err) {
        console.error("Geocoding lookup error:", err);
      } finally {
        setIsSearchingLive(false);
      }
    }, 350);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query]);

  const displayList =
    liveResults.length > 0 ? liveResults : indianCorridorPresets;

  return (
    <div className="relative w-full max-w-2xl px-2">
      {/* Search Input Bar (Google Maps Style) */}
      <div className="flex items-center gap-2 bg-slate-900/95 backdrop-blur-xl px-4 py-3.5 rounded-2xl border border-slate-700/80 shadow-2xl focus-within:border-cyan-500 transition-all">
        <Search className="w-5 h-5 text-cyan-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search any Indian city, highway, bridge (e.g. Bareilly, NH 44, Mumbai)..."
          className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
        />
        {isLoading || isSearchingLive ? (
          <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shrink-0" />
        ) : (
          <span className="text-[10px] bg-slate-800 text-cyan-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono hidden sm:inline">
            🇮🇳 All India
          </span>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-2 right-2 mt-2 bg-slate-900/98 backdrop-blur-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden z-[2000] max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between p-2.5 px-4 bg-slate-800/60 border-b border-slate-700/60 text-[11px] font-hud text-slate-300">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              {liveResults.length > 0 ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Live Indian Locations
                </>
              ) : (
                <>
                  <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                  Popular Indian Highway Corridors
                </>
              )}
            </span>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              Close
            </button>
          </div>

          {displayList.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(item.name);
                setShowSuggestions(false);
                onSelectDestination(item);
              }}
              className="w-full text-left px-4 py-3 hover:bg-cyan-950/40 border-b border-slate-800/60 flex items-start gap-3.5 transition-all group"
            >
              <div className="w-8 h-8 rounded-xl bg-slate-800 group-hover:bg-cyan-600 flex items-center justify-center shrink-0 transition-colors mt-0.5">
                <MapPin className="w-4 h-4 text-cyan-400 group-hover:text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  {item.name}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {item.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
