import React from "react";
import {
  Menu,
  Sparkles,
  Bookmark,
  History,
  MoreHorizontal,
  Smartphone,
} from "lucide-react";

export type IconRailPanel =
  | null
  | "ask_maps"
  | "saved"
  | "recents"
  | "menu"
  | "view_more"
  | "get_app";

interface GoogleIconRailProps {
  activePanel: IconRailPanel;
  onSelectPanel: (panel: IconRailPanel) => void;
  isNavigating?: boolean;
}

export const GoogleIconRail: React.FC<GoogleIconRailProps> = ({
  activePanel,
  onSelectPanel,
}) => {
  const handleToggle = (panel: IconRailPanel) => {
    if (activePanel === panel) {
      onSelectPanel(null);
    } else {
      onSelectPanel(panel);
    }
  };

  return (
    <aside
      aria-label="Google Maps Navigation Rail"
      className="w-16 md:w-[68px] h-full bg-white/95 backdrop-blur-xl border-r border-slate-200/80 flex flex-col items-center py-2.5 shadow-[2px_0_15px_-4px_rgba(0,0,0,0.03)] select-none z-[1100] transition-all flex-shrink-0"
    >
      {/* 0. Brand Logo Insignia */}
      <div className="w-10 h-10 rounded-2xl overflow-hidden ring-2 ring-cyan-500/30 shadow-md mb-3 group hover:scale-105 transition-all p-0.5 bg-slate-950 flex items-center justify-center">
        <img
          src="/logo.png"
          alt="Sadak Drishti Logo"
          className="w-full h-full object-cover rounded-[14px]"
        />
      </div>

      {/* 1. Hamburger Menu Button */}
      <button
        onClick={() => handleToggle("menu")}
        title="Menu & Highway Services"
        className={`w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all mb-2 ${
          activePanel === "menu"
            ? "bg-cyan-50 text-cyan-700 font-bold border border-cyan-200"
            : ""
        }`}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* 2. Ask Maps (Gemini AI Sparkle) */}
      <button
        onClick={() => handleToggle("ask_maps")}
        title="Ask Maps (AI Co-Pilot)"
        className={`relative w-12 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all mb-2 group ${
          activePanel === "ask_maps"
            ? "bg-blue-50/90 text-blue-700"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        {activePanel === "ask_maps" && (
          <div className="absolute left-0 w-1 h-5 bg-blue-600 rounded-r-full" />
        )}
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
            activePanel === "ask_maps"
              ? "bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
              : "bg-gradient-to-tr from-blue-50 to-indigo-50 text-blue-600 group-hover:scale-105"
          }`}
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
        </div>
        <span className="text-[10px] font-semibold tracking-tight mt-1">
          Ask Maps
        </span>
      </button>

      {/* 3. Saved */}
      <button
        onClick={() => handleToggle("saved")}
        title="Saved Places"
        className={`relative w-12 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all mb-2 group ${
          activePanel === "saved"
            ? "bg-blue-50/90 text-blue-700"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        {activePanel === "saved" && (
          <div className="absolute left-0 w-1 h-5 bg-blue-600 rounded-r-full" />
        )}
        <div className="w-8 h-8 rounded-xl flex items-center justify-center group-hover:bg-slate-100 transition-colors">
          <Bookmark
            className={`w-4 h-4 ${
              activePanel === "saved" ? "text-blue-600 fill-blue-600/20" : ""
            }`}
          />
        </div>
        <span className="text-[10px] font-medium tracking-tight mt-0.5">
          Saved
        </span>
      </button>

      {/* 4. Recents */}
      <button
        onClick={() => handleToggle("recents")}
        title="Recent Trips & Searches"
        className={`relative w-12 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all mb-2 group ${
          activePanel === "recents"
            ? "bg-blue-50/90 text-blue-700"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        {activePanel === "recents" && (
          <div className="absolute left-0 w-1 h-5 bg-blue-600 rounded-r-full" />
        )}
        <div className="w-8 h-8 rounded-xl flex items-center justify-center group-hover:bg-slate-100 transition-colors">
          <History className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-medium tracking-tight mt-0.5">
          Recents
        </span>
      </button>

      {/* Divider */}
      <div className="w-8 h-px bg-slate-200/80 my-1.5" />

      {/* 5. View more (...) in light pill container */}
      <button
        onClick={() => handleToggle("view_more")}
        title="Highway Innovation & Safety Tools"
        className={`relative w-12 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all mb-2 group ${
          activePanel === "view_more"
            ? "bg-blue-50/90 text-blue-700"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        {activePanel === "view_more" && (
          <div className="absolute left-0 w-1 h-5 bg-blue-600 rounded-r-full" />
        )}
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
            activePanel === "view_more"
              ? "bg-blue-100 text-blue-700"
              : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
          }`}
        >
          <MoreHorizontal className="w-4 h-4" />
        </div>
        <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-tight text-center">
          More
        </span>
      </button>

      {/* Spacer to push Get App to bottom */}
      <div className="flex-1" />

      {/* Divider */}
      <div className="w-8 h-px bg-slate-200/80 my-1.5" />

      {/* 6. Get app icon at bottom */}
      <button
        onClick={() => handleToggle("get_app")}
        title="Get Mobile App"
        className={`w-12 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all group ${
          activePanel === "get_app"
            ? "bg-blue-50 text-blue-600"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
        }`}
      >
        <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center transition-colors">
          <Smartphone className="w-3.5 h-3.5" />
        </div>
        <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-tight text-center">
          App
        </span>
      </button>
    </aside>
  );
};
