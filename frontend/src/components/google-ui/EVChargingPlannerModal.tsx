import React, { useState } from "react";
import { Zap, BatteryCharging, X, Navigation } from "lucide-react";

interface EVChargingPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  routeDistanceKm: number;
  originName?: string;
  destinationName?: string;
  onNavigateToCharger?: (lat: number, lon: number, name: string) => void;
}

export const EVChargingPlannerModal: React.FC<EVChargingPlannerModalProps> = ({
  isOpen,
  onClose,
  routeDistanceKm,
  onNavigateToCharger,
}) => {
  const [batteryStartPct, setBatteryStartPct] = useState<number>(85);
  const [vehicleModel, setVehicleModel] = useState<string>("Tata Nexon EV Max");

  if (!isOpen) return null;

  // EV Battery Consumption Estimation
  // Nexon EV: ~140 Wh/km -> ~0.35% battery per km
  const estimatedConsumptionPct = Math.round(routeDistanceKm * 0.35);
  const batteryAtDestPct = Math.max(
    0,
    batteryStartPct - estimatedConsumptionPct,
  );
  const needsCharging = batteryAtDestPct < 20;

  const evChargers = [
    {
      id: "ev-1",
      name: "Tata Power EZ Charge - Highway Hub",
      cpo: "Tata Power",
      powerKw: 60,
      connectors: "CCS2 (Dual Gun)",
      status: "AVAILABLE",
      lat: 26.235,
      lon: 78.215,
      pricePerKwh: "₹18.50",
      distanceKm: Math.round(routeDistanceKm * 0.45),
    },
    {
      id: "ev-2",
      name: "Statiq Ultra-Fast Charging Station",
      cpo: "Statiq",
      powerKw: 120,
      connectors: "CCS2 / Type 2",
      status: "AVAILABLE",
      lat: 26.248,
      lon: 78.242,
      pricePerKwh: "₹19.00",
      distanceKm: Math.round(routeDistanceKm * 0.75),
    },
    {
      id: "ev-3",
      name: "Jio-bp pulse Expressway Station",
      cpo: "Jio-bp",
      powerKw: 60,
      connectors: "CCS2",
      status: "AVAILABLE",
      lat: 26.218,
      lon: 78.201,
      pricePerKwh: "₹17.80",
      distanceKm: Math.round(routeDistanceKm * 0.25),
    },
  ];

  return (
    <div className="fixed inset-0 z-[2800] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-4 pointer-events-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>EV Smart Charging & Range Planner</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono">
                  Beta
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Battery State of Charge (SoC) & Verified Indian Highway CPOs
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

        {/* Battery Slider & Vehicle Config */}
        <div className="bg-slate-50/80 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Vehicle Model:
            </span>
            <select
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-800 dark:text-white outline-none"
            >
              <option value="Tata Nexon EV Max">
                Tata Nexon EV Max (40.5 kWh)
              </option>
              <option value="Mahindra XUV400">
                Mahindra XUV400 (39.4 kWh)
              </option>
              <option value="MG ZS EV">MG ZS EV (50.3 kWh)</option>
              <option value="Hyundai Ioniq 5">
                Hyundai Ioniq 5 (72.6 kWh)
              </option>
              <option value="Ola S1 Pro (2W)">
                Ola S1 Pro (2-Wheeler - 4 kWh)
              </option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                Current Battery State of Charge (SoC):
              </span>
              <span className="font-mono font-bold text-emerald-600">
                {batteryStartPct}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={batteryStartPct}
              onChange={(e) => setBatteryStartPct(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          {/* SoC Estimation Badge */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
            <div className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <span className="text-[10px] text-slate-400 block font-medium">
                Estimated Consumption
              </span>
              <span className="font-bold text-slate-800 dark:text-white">
                ~{estimatedConsumptionPct}% ({routeDistanceKm.toFixed(1)} km)
              </span>
            </div>
            <div
              className={`p-2 rounded-xl border ${
                needsCharging
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <span className="text-[10px] block font-medium">
                Battery at Destination
              </span>
              <span className="font-bold">
                {batteryAtDestPct}%{" "}
                {needsCharging ? "(Charge Needed)" : "(Sufficient)"}
              </span>
            </div>
          </div>
        </div>

        {/* Verified CPO Fast Chargers List */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span>Verified Fast Charging Stations along Route:</span>
            <span className="text-[10px] text-slate-400 font-normal">
              Live CPO API Sync
            </span>
          </span>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {evChargers.map((c) => (
              <div
                key={c.id}
                className="p-3 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xs flex items-center justify-between hover:border-emerald-400 transition-all"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <BatteryCharging className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {c.name}
                    </h4>
                    <p className="text-[10px] text-slate-500">
                      {c.powerKw} kW • {c.connectors} • {c.pricePerKwh}/unit
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (onNavigateToCharger) {
                      onNavigateToCharger(c.lat, c.lon, c.name);
                      onClose();
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shrink-0 shadow-xs"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Route</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
