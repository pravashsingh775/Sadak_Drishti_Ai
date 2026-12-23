import React, { useState } from "react";
import { X, PhoneCall, Copy, Check, ShieldAlert, MapPin } from "lucide-react";

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
}) => {
  const [copied, setCopied] = useState(false);

  const sosMessage = `EMERGENCY ROAD RESCUE ALERT!\nLocation: https://maps.google.com/?q=${userLat},${userLon}\nCoordinates: ${userLat.toFixed(
    5,
  )}, ${userLon.toFixed(5)}\nDispatched via Sadak Drishti Highway AI Co-Pilot.`;

  const handleCopyCoords = () => {
    navigator.clipboard.writeText(sosMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2500] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-red-500 animate-in fade-in zoom-in duration-200">
        {/* Urgent Header */}
        <div className="bg-red-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center animate-bounce">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">
                Highway Emergency SOS
              </h3>
              <p className="text-[11px] text-red-100">
                Immediate Incident & Rescue Dispatch
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SOS Body */}
        <div className="p-6 space-y-4">
          {/* Current GPS Milestone */}
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-900">
                <MapPin className="w-4 h-4 text-red-600" />
                <span>Exact GPS Coordinates:</span>
              </div>
              <button
                onClick={handleCopyCoords}
                className="flex items-center gap-1 text-[11px] font-medium text-red-700 hover:text-red-900"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Alert"}</span>
              </button>
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-red-950">
              {userLat.toFixed(5)}, {userLon.toFixed(5)}
            </div>
            <p className="text-[10px] text-red-700 mt-1">
              Share these exact coordinates with Highway Patrol or Ambulance.
            </p>
          </div>

          {/* Emergency Helpline Buttons */}
          <div className="space-y-2.5">
            {/* 1. NHAI Highway Helpline */}
            <a
              href="tel:1033"
              className="flex items-center justify-between p-3.5 bg-slate-900 hover:bg-black text-white rounded-2xl shadow-md transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold">
                    NHAI Highway Emergency (1033)
                  </h4>
                  <p className="text-[10px] text-slate-300">
                    24x7 Road Ambulance, Towing & Crane
                  </p>
                </div>
              </div>
              <span className="text-xs bg-red-500/20 text-red-300 font-bold px-2.5 py-1 rounded-full border border-red-500/40">
                CALL 1033
              </span>
            </a>

            {/* 2. National Emergency Helpline */}
            <a
              href="tel:112"
              className="flex items-center justify-between p-3.5 bg-red-700 hover:bg-red-800 text-white rounded-2xl shadow-md transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold">
                    National Emergency Police (112)
                  </h4>
                  <p className="text-[10px] text-red-100">
                    All-India Police & Disaster Response
                  </p>
                </div>
              </div>
              <span className="text-xs bg-white/20 text-white font-bold px-2.5 py-1 rounded-full">
                CALL 112
              </span>
            </a>

            {/* 3. Medical Ambulance */}
            <a
              href="tel:108"
              className="flex items-center justify-between p-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl shadow-md transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold">
                    Medical Ambulance (108 / 102)
                  </h4>
                  <p className="text-[10px] text-emerald-100">
                    Paramedic & Trauma Care
                  </p>
                </div>
              </div>
              <span className="text-xs bg-white/20 text-white font-bold px-2.5 py-1 rounded-full">
                CALL 108
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
