import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

interface CameraFeedProps {
  isSimulatedDrive: boolean;
  children?: React.ReactNode;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ isSimulatedDrive, children }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    if (!isSimulatedDrive) {
      // Try initializing back camera (environment) or default webcam
      navigator.mediaDevices?.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
        setCameraError(null);
      })
      .catch((err) => {
        console.warn('Camera stream error:', err);
        setCameraError('Camera access not granted or unavailable. Displaying Synthetic AR Highway.');
        setCameraActive(false);
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isSimulatedDrive]);

  return (
    <div className="relative w-full h-full min-h-[320px] bg-slate-950 overflow-hidden rounded-xl border border-slate-800 shadow-2xl flex items-center justify-center">
      {/* Real Camera Feed */}
      {!isSimulatedDrive && cameraActive ? (
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        /* Synthetic 3D Road Simulator Canvas (for Desktop / Testing without Car) */
        <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-slate-900 via-slate-950 to-black flex items-center justify-center overflow-hidden">
          {/* Animated Road Perspective Lines */}
          <div className="absolute inset-0 opacity-40">
            {/* Horizon Sky */}
            <div className="h-2/5 w-full bg-gradient-to-b from-sky-950/40 via-slate-900/60 to-slate-950 border-b border-cyan-500/20" />
            
            {/* 3D Road Surface */}
            <div className="relative h-3/5 w-full bg-slate-900 overflow-hidden flex justify-center">
              {/* Road Asphalt */}
              <div 
                className="h-full w-3/4 bg-neutral-900 border-x-4 border-yellow-500/60 shadow-2xl relative"
                style={{
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)'
                }}
              >
                {/* Lane Dividers */}
                <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-dashed-white flex flex-col justify-around items-center">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-1.5 h-12 bg-white/70 my-4 shadow-sm animate-pulse" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Dashcam overlay info */}
          <div className="absolute top-3 left-4 flex items-center gap-2 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded border border-slate-700/50 text-xs font-hud text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span>LIVE AR ROAD FEED • 1080P</span>
          </div>
        </div>
      )}

      {/* Camera fallback notice */}
      {cameraError && !isSimulatedDrive && (
        <div className="absolute top-12 left-4 right-4 z-20 bg-amber-500/10 border border-amber-500/40 rounded p-2 text-xs text-amber-300 flex items-center gap-2 backdrop-blur-md">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* AR HUD Overlay Layer */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {children}
      </div>
    </div>
  );
};
