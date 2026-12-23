import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Trash2,
  HardDrive,
  WifiOff,
  ArrowDownToLine,
} from "lucide-react";
import { voiceAnnouncer } from "../../services/voiceAnnouncer";

interface OfflineMapRegion {
  id: string;
  name: string;
  state: string;
  sizeMb: number;
  downloaded: boolean;
  expiresInDays?: number;
}

interface OfflineMapsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OfflineMapsModal: React.FC<OfflineMapsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [regions, setRegions] = useState<OfflineMapRegion[]>([
    {
      id: "gwalior-chambal",
      name: "Gwalior & Chambal Highway Zone",
      state: "Madhya Pradesh",
      sizeMb: 24,
      downloaded: true,
      expiresInDays: 29,
    },
    {
      id: "delhi-ncr",
      name: "Delhi NCR & Yamuna Expressway",
      state: "Delhi / UP",
      sizeMb: 48,
      downloaded: false,
    },
    {
      id: "nh44-corridor",
      name: "NH-44 North-South Grand Corridor",
      state: "Multi-State",
      sizeMb: 62,
      downloaded: false,
    },
    {
      id: "mumbai-pune",
      name: "Mumbai - Pune Expressway & Ghats",
      state: "Maharashtra",
      sizeMb: 36,
      downloaded: false,
    },
    {
      id: "bengaluru-tech",
      name: "Bengaluru Urban & Highway Belt",
      state: "Karnataka",
      sizeMb: 32,
      downloaded: false,
    },
  ]);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);

  if (!isOpen) return null;

  const handleDownload = (regionId: string) => {
    setDownloadingId(regionId);
    setDownloadProgress(10);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloadingId(null);
          setRegions((prevRegions) =>
            prevRegions.map((r) =>
              r.id === regionId
                ? { ...r, downloaded: true, expiresInDays: 30 }
                : r,
            ),
          );
          voiceAnnouncer.speak(
            "Offline map pack downloaded successfully.",
            "en",
          );
          return 0;
        }
        return prev + 25;
      });
    }, 400);
  };

  const handleDelete = (regionId: string) => {
    setRegions((prev) =>
      prev.map((r) => (r.id === regionId ? { ...r, downloaded: false } : r)),
    );
    voiceAnnouncer.speak("Offline map pack removed from storage.", "en");
  };

  const totalDownloadedMb = regions
    .filter((r) => r.downloaded)
    .reduce((acc, r) => acc + r.sizeMb, 0);

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-4 relative pointer-events-auto max-h-[85vh] overflow-hidden">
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
            <WifiOff className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Offline Maps Manager</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                India High-Res
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Navigate seamlessly without mobile data in remote highway sectors
            </p>
          </div>
        </div>

        {/* Storage Summary */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold">
            <HardDrive className="w-4 h-4 text-blue-500" />
            <span>Cached Offline Storage:</span>
          </div>
          <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
            {totalDownloadedMb} MB used
          </span>
        </div>

        {/* Region List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-1">
          {regions.map((region) => (
            <div
              key={region.id}
              className="py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {region.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>{region.state}</span>
                  <span>•</span>
                  <span>{region.sizeMb} MB</span>
                  {region.downloaded && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Expires in {region.expiresInDays || 30} days
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div>
                {downloadingId === region.id ? (
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full transition-all duration-300"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-blue-500 font-bold">
                      {downloadProgress}%
                    </span>
                  </div>
                ) : region.downloaded ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Ready</span>
                    </span>
                    <button
                      onClick={() => handleDelete(region.id)}
                      title="Delete Map"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleDownload(region.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-transform active:scale-95"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
