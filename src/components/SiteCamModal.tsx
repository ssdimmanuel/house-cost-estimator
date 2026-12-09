import React, { useEffect, useState } from 'react';
import {
  Camera,
  Moon,
  Radio,
  Sun,
  Video,
  Wifi,
  X,
} from 'lucide-react';
import { PROJECT_LIFECYCLE_STEPS } from '../data/projectLifecycle';
import { ProjectRequest } from '../types';

interface SiteCamModalProps {
  project: ProjectRequest | null;
  onClose: () => void;
}

interface CamAngle {
  id: string;
  code: string;
  label: string;
  zone: string;
  fps: number;
}

const CAM_ANGLES: CamAngle[] = [
  {
    id: 'cam-1',
    code: 'CAM-01',
    label: 'Main Gate & Material Yard',
    zone: 'Front Entry · East',
    fps: 25,
  },
  {
    id: 'cam-2',
    code: 'CAM-02',
    label: 'Building Elevation & Slab',
    zone: 'Tower Mast · North-East',
    fps: 30,
  },
  {
    id: 'cam-3',
    code: 'CAM-03',
    label: 'Interior & Masonry Bay',
    zone: 'Ground Floor Hall',
    fps: 24,
  },
  {
    id: 'cam-4',
    code: 'CAM-04',
    label: 'Perimeter & Water Sump',
    zone: 'Rear Setback · West',
    fps: 25,
  },
];

export const SiteCamModal: React.FC<SiteCamModalProps> = ({
  project,
  onClose,
}) => {
  const [selectedCamId, setSelectedCamId] = useState<string>('cam-1');
  const [nightVision, setNightVision] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [snapshotToast, setSnapshotToast] = useState<boolean>(false);

  useEffect(() => {
    if (!project) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [project]);

  if (!project) return null;

  const activeCam =
    CAM_ANGLES.find((c) => c.id === selectedCamId) ?? CAM_ANGLES[0];
  const stepTitle =
    PROJECT_LIFECYCLE_STEPS[project.currentStepIndex]?.title ?? 'In Progress';

  const timestamp = now.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const handleSnapshot = () => {
    setSnapshotToast(true);
    window.setTimeout(() => setSnapshotToast(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-stone-700 bg-stone-950 text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-stone-900 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/20 text-red-400">
              <Video className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                  Live Site CCTV — {project.projectSnapshot.name || 'My New Home'}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-600/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400 ring-1 ring-inset ring-red-500/40">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                {project.referenceCode} · {project.customer.siteAddress} · Stage:{' '}
                <span className="text-stone-200">{stepTitle}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close site cam"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Camera Angle Selector Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 bg-stone-900/60 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {CAM_ANGLES.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setSelectedCamId(cam.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  selectedCamId === cam.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <span className="font-mono-num font-bold mr-1">{cam.code}</span>
                <span className="hidden sm:inline">{cam.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNightVision((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                nightVision
                  ? 'border-green-500/50 bg-green-950 text-green-300'
                  : 'border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
              title="Toggle Infrared Night Vision"
            >
              {nightVision ? (
                <Moon className="h-3 w-3" />
              ) : (
                <Sun className="h-3 w-3" />
              )}
              <span>{nightVision ? 'IR On' : 'Day'}</span>
            </button>
            <button
              type="button"
              onClick={handleSnapshot}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1.5 text-[11px] font-semibold text-stone-200 hover:bg-stone-700 transition cursor-pointer"
            >
              <Camera className="h-3 w-3 text-orange-400" />
              <span>Snapshot</span>
            </button>
          </div>
        </div>

        {/* Simulated Live CCTV Feed Viewport */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
          <svg
            viewBox="0 0 800 450"
            className={`h-full w-full object-cover transition duration-300 ${
              nightVision ? 'hue-rotate-90 saturate-150 brightness-90 contrast-125' : ''
            }`}
            role="img"
            aria-label={`Live CCTV feed from ${activeCam.label}`}
          >
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={nightVision ? '#061B0D' : '#1E293B'}
                />
                <stop
                  offset="100%"
                  stopColor={nightVision ? '#0E3A1C' : '#475569'}
                />
              </linearGradient>
              <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={nightVision ? '#0B2B15' : '#57534E'}
                />
                <stop
                  offset="100%"
                  stopColor={nightVision ? '#061A0C' : '#292524'}
                />
              </linearGradient>
              <pattern
                id="scanlines"
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="4"
                  y2="0"
                  stroke="rgba(0,0,0,0.28)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Sky & Ground */}
            <rect width="800" height="270" fill="url(#skyGrad)" />
            <rect y="270" width="800" height="180" fill="url(#groundGrad)" />

            {/* Distant trees / skyline */}
            <circle cx="90" cy="255" r="34" fill="#1C2E24" opacity="0.7" />
            <circle cx="135" cy="260" r="26" fill="#1C2E24" opacity="0.6" />
            <circle cx="705" cy="252" r="38" fill="#1C2E24" opacity="0.7" />

            {/* Construction Structure under progress */}
            {selectedCamId === 'cam-1' && (
              <g>
                {/* Compound wall & site gate */}
                <rect x="40" y="250" width="210" height="55" fill="#78716C" stroke="#44403C" strokeWidth="2" />
                <rect x="550" y="250" width="210" height="55" fill="#78716C" stroke="#44403C" strokeWidth="2" />
                {/* Building frame behind */}
                <rect x="260" y="120" width="280" height="165" fill="#A8A29E" stroke="#44403C" strokeWidth="3" />
                <rect x="260" y="185" width="280" height="10" fill="#57534E" />
                <rect x="260" y="120" width="280" height="10" fill="#57534E" />
                {/* Columns */}
                {[275, 350, 445, 520].map((cx) => (
                  <rect key={cx} x={cx} y="92" width="12" height="193" fill="#78716C" />
                ))}
                {/* Brick wall bays */}
                <rect x="292" y="198" width="54" height="82" fill="#9A3412" opacity="0.75" />
                <rect x="462" y="198" width="54" height="82" fill="#9A3412" opacity="0.75" />
                {/* Sand & Cement material pile */}
                <polygon points="105,365 180,315 260,365" fill="#D6B88A" opacity="0.85" />
                <rect x="545" y="325" width="95" height="36" rx="3" fill="#CBD5E1" stroke="#64748B" />
                <line x1="545" y1="337" x2="640" y2="337" stroke="#64748B" />
                <line x1="545" y1="349" x2="640" y2="349" stroke="#64748B" />
                {/* Workers in helmets */}
                <circle cx="385" cy="296" r="6" fill="#F97316" />
                <rect x="379" y="303" width="12" height="22" rx="3" fill="#E2E8F0" />
                <circle cx="425" cy="300" r="6" fill="#FACC15" />
                <rect x="419" y="307" width="12" height="20" rx="3" fill="#94A3B8" />
              </g>
            )}

            {selectedCamId === 'cam-2' && (
              <g>
                {/* Wide elevation + scaffolding */}
                <rect x="180" y="90" width="440" height="215" fill="#A8A29E" stroke="#44403C" strokeWidth="3" />
                <rect x="180" y="160" width="440" height="12" fill="#44403C" />
                <rect x="180" y="230" width="440" height="12" fill="#44403C" />
                {/* Scaffolding poles */}
                {[210, 290, 370, 450, 530, 595].map((sx) => (
                  <line key={sx} x1={sx} y1="75" x2={sx} y2="315" stroke="#EAB308" strokeWidth="2.5" opacity="0.75" />
                ))}
                {[120, 190, 260].map((sy) => (
                  <line key={sy} x1="200" y1={sy} x2="605" y2={sy} stroke="#EAB308" strokeWidth="2" opacity="0.75" />
                ))}
                {/* Window openings */}
                {[235, 395, 515].map((wx) => (
                  <rect key={wx} x={wx} y="180" width="48" height="36" fill="#1E293B" />
                ))}
              </g>
            )}

            {selectedCamId === 'cam-3' && (
              <g>
                {/* Interior hall masonry perspective */}
                <polygon points="0,0 200,110 200,340 0,450" fill="#78716C" />
                <polygon points="800,0 600,110 600,340 800,450" fill="#6B6560" />
                <rect x="200" y="110" width="400" height="230" fill="#9A3412" opacity="0.65" />
                {/* Door cutout */}
                <rect x="355" y="185" width="90" height="155" fill="#1C1917" />
                {/* Stacked tiles & ladder */}
                <rect x="235" y="295" width="60" height="45" fill="#E7E5E4" stroke="#78716C" />
                <line x1="520" y1="160" x2="550" y2="340" stroke="#F59E0B" strokeWidth="4" />
                <line x1="548" y1="160" x2="578" y2="340" stroke="#F59E0B" strokeWidth="4" />
              </g>
            )}

            {selectedCamId === 'cam-4' && (
              <g>
                {/* Rear perimeter & RCC water sump */}
                <rect x="90" y="165" width="620" height="115" fill="#78716C" stroke="#44403C" strokeWidth="2" />
                {/* Underground sump pit outline */}
                <rect x="260" y="305" width="240" height="85" rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
                <rect x="275" y="320" width="210" height="55" fill="#0F766E" opacity="0.55" />
                <text x="380" y="352" textAnchor="middle" fill="#E2E8F0" style={{ fontSize: '13px', fontWeight: 700 }}>
                  RCC WATER SUMP ZONE
                </text>
              </g>
            )}

            {/* Scanlines overlay */}
            <rect width="800" height="450" fill="url(#scanlines)" />
          </svg>

          {/* CCTV HUD Top-Left */}
          <div className="pointer-events-none absolute left-4 top-3 flex items-center gap-2 rounded-md bg-black/65 px-2.5 py-1 font-mono-num text-[11px] font-bold text-white backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span>REC</span>
            <span className="text-stone-400">|</span>
            <span className="text-orange-300">{activeCam.code}</span>
            <span className="hidden sm:inline text-stone-300 font-normal">
              {activeCam.label}
            </span>
          </div>

          {/* CCTV HUD Top-Right (Live Clock) */}
          <div className="pointer-events-none absolute right-4 top-3 rounded-md bg-black/65 px-2.5 py-1 font-mono-num text-[11px] font-semibold text-stone-200 backdrop-blur-xs">
            {timestamp}
          </div>

          {/* CCTV HUD Bottom-Left */}
          <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-3 rounded-md bg-black/65 px-2.5 py-1 font-mono-num text-[10px] text-stone-300 backdrop-blur-xs">
            <span className="inline-flex items-center gap-1 text-green-400">
              <Wifi className="h-3 w-3" />
              1080p HD
            </span>
            <span>{activeCam.fps} FPS</span>
            <span>{activeCam.zone}</span>
          </div>

          {/* CCTV HUD Bottom-Right */}
          <div className="pointer-events-none absolute bottom-3 right-4 inline-flex items-center gap-1.5 rounded-md bg-black/65 px-2.5 py-1 font-mono-num text-[10px] text-stone-300 backdrop-blur-xs">
            <Radio className="h-3 w-3 text-teal-400" />
            <span>SPACE DESIGNERS SITE CAM</span>
          </div>

          {/* Snapshot Toast */}
          {snapshotToast && (
            <div className="absolute inset-x-0 bottom-12 mx-auto w-fit rounded-full bg-teal-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
              Snapshot captured for {activeCam.code} ({timestamp})
            </div>
          )}
        </div>

        {/* Footer Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900 px-5 py-3 text-[11px] text-stone-400">
          <div>
            Site Engineer:{' '}
            <strong className="text-stone-200">
              {project.resourceAllocation?.siteEngineerName || 'Unassigned'}
            </strong>{' '}
            · Crew:{' '}
            <strong className="text-stone-200">
              {project.resourceAllocation?.workersCount ?? 10} Workers
            </strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-stone-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-700 transition cursor-pointer"
          >
            Close Feed
          </button>
        </div>
      </div>
    </div>
  );
};
