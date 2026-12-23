import React from "react";
import { X, CheckCircle2, QrCode } from "lucide-react";

interface GetAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GetAppModal: React.FC<GetAppModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-6 py-4 text-white flex items-center justify-between border-b border-cyan-500/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl overflow-hidden ring-2 ring-cyan-400/40 shadow-md shadow-cyan-500/20 flex-shrink-0 bg-slate-900">
              <img
                src="/logo.png"
                alt="Sadak Drishti"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">
                Get Sadak Drishti Mobile
              </h3>
              <p className="text-[11px] text-cyan-300">
                Road Intelligence • PWA Highway Co-Pilot
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-center">
          <div className="w-24 h-24 mx-auto bg-slate-100 rounded-2xl border border-slate-200 flex flex-col items-center justify-center p-2 shadow-inner">
            <QrCode className="w-16 h-16 text-slate-800" />
            <span className="text-[8px] font-mono text-slate-500 mt-0.5">
              SCAN TO OPEN
            </span>
          </div>

          <div>
            <h4 className="font-bold text-sm text-slate-900">
              Install Directly on Your Phone
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Open <strong>http://localhost:5173</strong> on your mobile Chrome
              or Safari browser and tap <strong>"Add to Home Screen"</strong>.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-2xl text-left text-xs text-blue-900 space-y-1.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>500m Real-Time Satellite & AI Radar</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Inverted HUD Windshield Night Drive Mode</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Offline Highway Map Caching in Ghats</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
