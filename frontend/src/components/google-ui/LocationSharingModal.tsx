import React, { useState } from "react";
import {
  X,
  Share2,
  Copy,
  Check,
  MessageCircle,
  ShieldAlert,
  MapPin,
} from "lucide-react";

interface LocationSharingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
  destinationName?: string;
  isNavigating: boolean;
  etaMinutes?: number;
}

export const LocationSharingModal: React.FC<LocationSharingModalProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
  destinationName,
  isNavigating,
  etaMinutes,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const liveUrl = `${window.location.origin}/?lat=${userLat.toFixed(5)}&lon=${userLon.toFixed(5)}${
    destinationName ? `&dest=${encodeURIComponent(destinationName)}` : ""
  }`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(liveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const shareText =
    isNavigating && destinationName
      ? `🚗 I am travelling to ${destinationName} using Sadak Drishti AI navigation. Track my live location & ETA (${etaMinutes || 25} mins): ${liveUrl}`
      : `📍 Here is my live GPS location on Sadak Drishti: ${liveUrl}`;

  const handleWhatsAppShare = () => {
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`,
      "_blank",
    );
  };

  const handleEmergencySOS = () => {
    const sosText = `🚨 EMERGENCY ALERT: I am sharing my live GPS coordinates (${userLat.toFixed(5)}, ${userLon.toFixed(5)}). Please track my location on Sadak Drishti: ${liveUrl}`;
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(sosText)}`,
      "_blank",
    );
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
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Share Live Location & Trip
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share your real-time GPS progress with friends or emergency
              contacts
            </p>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-500" />
              <span>Current GPS Fix:</span>
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">
              {userLat.toFixed(4)}, {userLon.toFixed(4)}
            </span>
          </div>

          {destinationName && (
            <div className="flex items-center justify-between text-xs border-t border-slate-200 dark:border-slate-700/60 pt-2">
              <span className="text-slate-500">Destination:</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 truncate max-w-[180px]">
                {destinationName}
              </span>
            </div>
          )}
        </div>

        {/* Link Copy Box */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <input
            type="text"
            readOnly
            value={liveUrl}
            className="flex-1 bg-transparent text-xs text-slate-700 dark:text-slate-200 font-mono outline-none px-2 truncate"
          />
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1 border border-slate-200 dark:border-slate-600 transition-colors shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Share Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={handleWhatsAppShare}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </button>

          <button
            onClick={handleEmergencySOS}
            className="w-full py-2.5 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/80 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center gap-2 border border-red-200 dark:border-red-900/60 transition-colors"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Emergency SOS Broadcast</span>
          </button>
        </div>
      </div>
    </div>
  );
};
