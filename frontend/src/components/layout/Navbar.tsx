import React from "react";
import {
  Satellite,
  Camera,
  Sparkles,
  Radio,
  Mic,
  Car,
  WifiOff,
  Share2,
  User as UserIcon,
} from "lucide-react";

interface NavbarProps {
  onOpenIntelligenceDrawer: () => void;
  isResearchCameraOpen: boolean;
  onToggleResearchCamera: () => void;
  satelliteStatus: string;
  onOpenVoiceAssistant?: () => void;
  onOpenParkingModal?: () => void;
  onOpenOfflineMaps?: () => void;
  onOpenShareLocation?: () => void;
  user?: any;
  onOpenAuth?: () => void;
  onOpenProfile?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenIntelligenceDrawer,
  isResearchCameraOpen,
  onToggleResearchCamera,
  satelliteStatus,
  onOpenVoiceAssistant,
  onOpenParkingModal,
  onOpenOfflineMaps,
  onOpenShareLocation,
  user,
  onOpenAuth,
  onOpenProfile,
}) => {
  return (
    <header className="w-full bg-white/90 backdrop-blur-xl border-b border-slate-200/75 px-3.5 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-50 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)] transition-all">
      {/* Brand & Mission */}
      <div className="flex items-center gap-3">
        {/* Sadak Drishti Logo Badge */}
        <div className="relative group cursor-pointer">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-md shadow-cyan-500/20 ring-2 ring-cyan-500/40 bg-slate-950 flex items-center justify-center p-0.5 transition-all group-hover:scale-105 group-hover:ring-cyan-400">
            <img
              src="/logo.png"
              alt="Sadak Drishti Logo"
              className="w-full h-full object-cover rounded-[14px]"
            />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[15px] font-black tracking-tight flex items-center gap-1.5 text-slate-900">
              <span className="bg-gradient-to-r from-slate-950 via-slate-800 to-cyan-700 bg-clip-text text-transparent">
                SADAK DRISHTI
              </span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-600 fill-cyan-500 animate-pulse" />
            </h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-50 via-sky-50 to-blue-50 text-cyan-800 border border-cyan-200/80 shadow-xs">
              सड़क दृष्टि
            </span>
          </div>
          <p className="text-[10.5px] font-medium text-slate-500 flex items-center gap-1.5">
            <span className="text-cyan-700 font-bold tracking-wider uppercase text-[8.5px] bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200/70">
              ROAD INTELLIGENCE
            </span>
            <span>• AI & Satellite Safety Co-Pilot</span>
          </p>
        </div>
      </div>

      {/* Center Live AI Safety Status Badge */}
      <div className="hidden lg:flex items-center gap-2 bg-emerald-50/90 border border-emerald-200/90 px-3.5 py-1.5 rounded-full shadow-xs">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
          <Radio className="w-3.5 h-3.5 text-emerald-600" />
          500m Real-Time AI Radar Active
        </span>
      </div>

      {/* Right Action Controls: Utilities & HUD */}
      <div className="flex items-center gap-2 text-xs">
        {/* Voice Assistant Shortcut */}
        {onOpenVoiceAssistant && (
          <button
            onClick={onOpenVoiceAssistant}
            title="Voice Assistant (Hindi / English)"
            className="flex items-center gap-1.5 bg-blue-50/80 hover:bg-blue-100/90 text-blue-700 px-3 py-1.5 rounded-xl border border-blue-200 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xs"
          >
            <Mic className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Voice Co-Pilot</span>
          </button>
        )}

        {/* Parking Saver Shortcut */}
        {onOpenParkingModal && (
          <button
            onClick={onOpenParkingModal}
            title="Save or Find Parking Location"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 transition-all hover:scale-[1.05] active:scale-[0.95]"
          >
            <Car className="w-4 h-4 text-blue-600" />
          </button>
        )}

        {/* Offline Maps Shortcut */}
        {onOpenOfflineMaps && (
          <button
            onClick={onOpenOfflineMaps}
            title="Offline Maps & Area Download"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 transition-all hover:scale-[1.05] active:scale-[0.95]"
          >
            <WifiOff className="w-4 h-4 text-emerald-600" />
          </button>
        )}

        {/* Share Location Shortcut */}
        {onOpenShareLocation && (
          <button
            onClick={onOpenShareLocation}
            title="Share Live Trip / Location"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 transition-all hover:scale-[1.05] active:scale-[0.95]"
          >
            <Share2 className="w-4 h-4 text-purple-600" />
          </button>
        )}

        {/* Satellite Intelligence Trigger Button */}
        <button
          onClick={onOpenIntelligenceDrawer}
          className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-200/80 shadow-xs text-slate-700 font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Satellite className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden md:inline text-[11px]">Satellite:</span>
          <span className="font-bold text-blue-700 bg-blue-100/80 px-1.5 py-0.5 rounded-md font-mono text-[10px]">
            {satelliteStatus}
          </span>
        </button>

        {/* AR Camera Toggle Button */}
        <button
          onClick={onToggleResearchCamera}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.02] active:scale-[0.98] ${
            isResearchCameraOpen
              ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700 shadow-xs"
          }`}
          title="Toggle AR Camera Windshield View"
        >
          <Camera className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">
            {isResearchCameraOpen ? "Close AR HUD" : "AR HUD"}
          </span>
        </button>

        {/* User Account / Sign-In Button */}
        {user ? (
          <button
            onClick={onOpenProfile}
            title="My Driver Profile & Safety Rating"
            className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-blue-50/80 hover:bg-blue-100 border border-blue-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-[11px] flex items-center justify-center shadow-xs">
              {user.avatar_initials || user.name.slice(0, 2).toUpperCase()}
            </div>
            <span className="hidden md:inline font-semibold text-xs text-slate-800">
              {user.name.split(" ")[0]}
            </span>
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-sm shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
