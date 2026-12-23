import React, { useState } from "react";
import { X, MapPin, CheckCircle2, ShieldAlert } from "lucide-react";
import { api } from "../../services/api";

interface ReportHazardModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
  onHazardReported?: (hazard: any) => void;
}

export const ReportHazardModal: React.FC<ReportHazardModalProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
  onHazardReported,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("POTHOLE");
  const [severity, setSeverity] = useState<"MODERATE" | "HIGH" | "CRITICAL">(
    "HIGH",
  );
  const [customNote, setCustomNote] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  if (!isOpen) return null;

  const hazardCategories = [
    {
      id: "POTHOLE",
      title: "Dangerous Pothole",
      hindi: "गड्ढा / क्रेटर",
      icon: "🕳️",
      color: "bg-amber-500",
    },
    {
      id: "SPEED_BREAKER",
      title: "Unmarked Speed Bump",
      hindi: "स्पीड ब्रेकर",
      icon: "🚧",
      color: "bg-orange-500",
    },
    {
      id: "WATERLOGGING",
      title: "Road Waterlogging",
      hindi: "जलभराव / बाढ़",
      icon: "🌊",
      color: "bg-blue-500",
    },
    {
      id: "ACCIDENT",
      title: "Accident / Breakdown",
      hindi: "दुर्घटना / जाम",
      icon: "⚠️",
      color: "bg-rose-500",
    },
    {
      id: "POLICE",
      title: "Police Checkpoint",
      hindi: "पुलिस चेकिंग",
      icon: "👮",
      color: "bg-indigo-500",
    },
    {
      id: "CATTLE",
      title: "Cattle / Animal on Road",
      hindi: "मवेशी / रुकावट",
      icon: "🐄",
      color: "bg-emerald-500",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const cat = hazardCategories.find((c) => c.id === selectedCategory);
    const title = `${cat?.title || "Road Hazard"} (${cat?.hindi || ""})`;
    const description =
      customNote.trim() ||
      `Driver-reported ${cat?.title} near GPS ${userLat.toFixed(4)}, ${userLon.toFixed(4)}. Caution advised.`;

    const res = await api.reportHazard({
      category: selectedCategory,
      title,
      description,
      lat: userLat,
      lon: userLon,
      severity,
    });

    setIsSubmitting(false);
    setSubmitted(true);
    if (onHazardReported && res.hazard) {
      onHazardReported(res.hazard);
    }

    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-[2800] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-4 pointer-events-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Report Road Hazard
              </h3>
              <p className="text-xs text-slate-500">
                1-Tap Live Driver Community Alert (Waze Style)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 flex flex-col items-center justify-center text-center gap-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />
            <h4 className="font-bold text-slate-900 dark:text-white text-base">
              Alert Broadcasted to Nearby Drivers!
            </h4>
            <p className="text-xs text-slate-500">
              Thank you for making Indian roads safer with Sadak Drishti.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {/* 1. Category Grid */}
            <div className="grid grid-cols-2 gap-2">
              {hazardCategories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategory(c.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                    selectedCategory === c.id
                      ? "bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-xs"
                      : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-xl shrink-0">{c.icon}</span>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {c.title}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {c.hindi}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* 2. Severity Slider / Badges */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Severity Level:
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSeverity("MODERATE")}
                  className={`py-2 rounded-xl border transition-all ${
                    severity === "MODERATE"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 text-slate-600"
                  }`}
                >
                  🟡 Moderate
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity("HIGH")}
                  className={`py-2 rounded-xl border transition-all ${
                    severity === "HIGH"
                      ? "bg-orange-500 text-white border-orange-600 shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 text-slate-600"
                  }`}
                >
                  🟠 High
                </button>
                <button
                  type="button"
                  onClick={() => setSeverity("CRITICAL")}
                  className={`py-2 rounded-xl border transition-all ${
                    severity === "CRITICAL"
                      ? "bg-red-600 text-white border-red-700 shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 text-slate-600"
                  }`}
                >
                  🔴 Critical Block
                </button>
              </div>
            </div>

            {/* 3. Note Input */}
            <div>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Optional details (e.g. Left lane deep crater, water ~2ft)"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* GPS Location Tag */}
            <div className="flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-blue-500" />
                <span>Current GPS:</span>
              </span>
              <span>
                {userLat.toFixed(4)}, {userLon.toFixed(4)}
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting
                ? "Broadcasting Alert..."
                : "Broadcast Hazard Alert"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
