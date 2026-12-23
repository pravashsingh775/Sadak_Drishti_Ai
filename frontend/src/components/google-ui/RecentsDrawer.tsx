import React, { useState } from "react";
import { History, Clock, X, ArrowUpRight } from "lucide-react";

export interface RecentTripItem {
  id: string;
  name: string;
  lat: number;
  lon: number;
  timestamp: number;
}

interface RecentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRecent: (lat: number, lon: number, name: string) => void;
}

export const RecentsDrawer: React.FC<RecentsDrawerProps> = ({
  isOpen,
  onClose,
  onSelectRecent,
}) => {
  const [recents, setRecents] = useState<RecentTripItem[]>([
    {
      id: "rec-1",
      name: "Gwalior Fort Main Gate",
      lat: 26.2285,
      lon: 78.2346,
      timestamp: Date.now() - 3600000,
    },
    {
      id: "rec-2",
      name: "Morar Highway Intersection",
      lat: 26.231,
      lon: 78.225,
      timestamp: Date.now() - 14400000,
    },
    {
      id: "rec-3",
      name: "Pinto Park Roundabout",
      lat: 26.242,
      lon: 78.239,
      timestamp: Date.now() - 86400000,
    },
  ]);

  const handleClearAll = () => {
    setRecents([]);
    try {
      localStorage.removeItem("sadak_drishti_recents");
    } catch (e) {}
  };

  if (!isOpen) return null;

  return (
    <div className="w-[360px] md:w-[400px] h-full bg-white border-r border-slate-200 flex flex-col shadow-2xl z-[1050] animate-in slide-in-from-left duration-200">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-slate-900">
              Recent Activity
            </h2>
            <p className="text-[11px] text-slate-500">
              Searches & recent navigation trips
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {recents.length > 0 && (
            <button
              onClick={handleClearAll}
              title="Clear all history"
              className="text-[11px] text-slate-500 hover:text-red-600 px-2 py-1 rounded-md hover:bg-slate-100 transition-colors"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Recents List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50/50">
        {recents.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No recent activity found.
          </div>
        ) : (
          recents.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectRecent(item.lat, item.lon, item.name)}
              className="w-full text-left p-3 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:border-blue-400 hover:shadow-sm transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 truncate">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                    {item.name}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {new Date(item.timestamp).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors flex-shrink-0" />
            </button>
          ))
        )}
      </div>
    </div>
  );
};
