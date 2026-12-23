import React from "react";
import {
  X,
  ShieldCheck,
  Car,
  CreditCard,
  LogOut,
  MapPin,
  History,
  CheckCircle2,
} from "lucide-react";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string;
    email: string;
    avatar_initials?: string;
    vehicle_type?: string;
    vehicle_model?: string;
    safety_score?: number;
    trips_completed?: number;
    hazard_reports_contributed?: number;
    fastag_linked?: boolean;
  } | null;
  onLogout: () => void;
  onOpenSavedPlaces: () => void;
  onOpenRecents: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  onOpenSavedPlaces,
  onOpenRecents,
}) => {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[3000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200 text-slate-800">
        {/* Header Profile Card */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 text-white text-center relative border-b border-cyan-500/30">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Avatar with Logo Accent */}
          <div className="relative inline-block mx-auto">
            <div className="w-16 h-16 rounded-full bg-white text-slate-900 font-black text-xl flex items-center justify-center shadow-xl ring-4 ring-cyan-500/40 border-2 border-slate-900">
              {user.avatar_initials || user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full overflow-hidden border-2 border-slate-950 shadow-md">
              <img
                src="/logo.png"
                alt="Sadak Drishti"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <h3 className="font-bold text-base mt-2.5 tracking-tight text-white">
            {user.name}
          </h3>
          <p className="text-xs text-cyan-200">{user.email}</p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/20 border border-cyan-400/40 backdrop-blur-md rounded-full text-[11px] font-semibold mt-3 text-cyan-300">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Verified Indian Highway Driver</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <div className="text-lg font-black text-emerald-600 font-mono">
                {user.safety_score || 98}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">
                Safety Score
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <div className="text-lg font-black text-blue-600 font-mono">
                {user.trips_completed || 28}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">
                Trips
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <div className="text-lg font-black text-amber-600 font-mono">
                {user.hazard_reports_contributed || 4}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">
                Reports
              </span>
            </div>
          </div>

          {/* Vehicle & FASTag Information */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-700">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-blue-600" />
                <span className="font-semibold">Vehicle Type:</span>
              </div>
              <span className="font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold">
                {user.vehicle_type || "CAR"}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-700">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold">NHAI FASTag:</span>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                <CheckCircle2 className="w-3 h-3" />
                <span>LINKED & ACTIVE</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-1.5 pt-1">
            <button
              onClick={() => {
                onClose();
                onOpenSavedPlaces();
              }}
              className="w-full p-2.5 rounded-xl hover:bg-slate-100 flex items-center justify-between text-xs font-medium text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>My Saved Places & Parking</span>
              </div>
              <span className="text-slate-400">→</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenRecents();
              }}
              className="w-full p-2.5 rounded-xl hover:bg-slate-100 flex items-center justify-between text-xs font-medium text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4 text-blue-500" />
                <span>My Recent Trips History</span>
              </div>
              <span className="text-slate-400">→</span>
            </button>
          </div>

          {/* Logout */}
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full py-2.5 border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-600 font-semibold rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors mt-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
