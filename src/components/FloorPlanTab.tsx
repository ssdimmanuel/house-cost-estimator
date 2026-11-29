import React, { useMemo, useRef, useState } from 'react';
import {
  Compass,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { CalculationResult, ProjectConfig } from '../types';
import {
  BHKChoice,
  FloorPlanRoom,
  generateFloorPlan,
  LayoutStyle,
  PlotFacing,
  ROOM_COLORS,
} from '../utils/floorPlanGenerator';
import { formatNumberIN } from '../utils/formatters';

interface FloorPlanTabProps {
  project: ProjectConfig;
  result: CalculationResult;
  onBackToEstimator: () => void;
}

const FACING_OPTIONS: { id: PlotFacing; label: string; compassRot: number }[] =
  [
    { id: 'east', label: 'East', compassRot: -90 },
    { id: 'north', label: 'North', compassRot: 0 },
    { id: 'west', label: 'West', compassRot: 90 },
    { id: 'south', label: 'South', compassRot: 180 },
  ];

const BHK_OPTIONS: { id: BHKChoice; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: '1bhk', label: '1 BHK' },
  { id: '2bhk', label: '2 BHK' },
  { id: '3bhk', label: '3 BHK' },
  { id: '4bhk', label: '4 BHK' },
];

function renderRoomFurniture(
  room: FloorPlanRoom,
  rx: number,
  ry: number,
  rw: number,
  rh: number
) {
  // Subtle architectural furniture glyphs placed cleanly around room edges so text stays readable
  const stroke = 'rgba(68, 64, 60, 0.28)';
  const fill = 'rgba(255, 255, 255, 0.55)';

  if (room.category === 'bedroom' && rw >= 65 && rh >= 55) {
    const bw = Math.min(40, rw * 0.36);
    const bh = Math.min(30, rh * 0.34);
    const bx = rx + 6;
    const by = ry + 6;
    return (
      <g pointerEvents="none">
        {/* Bed frame */}
        <rect x={bx} y={by} width={bw} height={bh} rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
        {/* 2 Pillows */}
        <rect x={bx + 3} y={by + 2.5} width={bw * 0.38} height={6} rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.9" />
        <rect x={bx + bw - bw * 0.38 - 3} y={by + 2.5} width={bw * 0.38} height={6} rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.9" />
        {/* Blanket fold */}
        <line x1={bx} y1={by + bh * 0.55} x2={bx + bw} y2={by + bh * 0.55} stroke={stroke} strokeWidth="0.8" />
        {/* Wardrobe strip on opposite wall */}
        <rect x={rx + rw - 10} y={ry + 6} width={5} height={Math.min(34, rh * 0.45)} fill={fill} stroke={stroke} strokeWidth="0.9" />
      </g>
    );
  }

  if (room.category === 'living' && rw >= 80 && rh >= 65) {
    const sx = rx + 7;
    const sy = ry + rh - 22;
    return (
      <g pointerEvents="none">
        {/* Sofa */}
        <rect x={sx} y={sy} width={Math.min(48, rw * 0.38)} height={14} rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
        <rect x={sx + 10} y={sy - 11} width={22} height={7} rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.8" />
        {/* Dining table top-right */}
        <rect x={rx + rw - 34} y={ry + 7} width={26} height={15} rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
        <circle cx={rx + rw - 27} cy={ry + 4.5} r="2" fill={stroke} />
        <circle cx={rx + rw - 15} cy={ry + 4.5} r="2" fill={stroke} />
        <circle cx={rx + rw - 27} cy={ry + 24.5} r="2" fill={stroke} />
        <circle cx={rx + rw - 15} cy={ry + 24.5} r="2" fill={stroke} />
      </g>
    );
  }

  if (room.category === 'kitchen' && rw >= 55 && rh >= 45) {
    return (
      <g pointerEvents="none">
        {/* L-shaped counter */}
        <path
          d={`M ${rx + 4} ${ry + 4} H ${rx + rw - 4} V ${ry + 14} H ${rx + 15} V ${ry + Math.min(rh - 6, 44)} H ${rx + 4} Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth="1"
        />
        {/* Stove burners */}
        <circle cx={rx + rw - 16} cy={ry + 9} r="2.6" fill="none" stroke={stroke} strokeWidth="0.9" />
        <circle cx={rx + rw - 24} cy={ry + 9} r="2.6" fill="none" stroke={stroke} strokeWidth="0.9" />
        {/* Sink */}
        <rect x={rx + 6.5} y={ry + 19} width={6} height={10} rx="1" fill="none" stroke={stroke} strokeWidth="0.8" />
      </g>
    );
  }

  if (room.category === 'bath' && rw >= 38 && rh >= 36) {
    return (
      <g pointerEvents="none">
        {/* Washbasin */}
        <rect x={rx + 5} y={ry + 4} width={11} height={7} rx="2" fill={fill} stroke={stroke} strokeWidth="0.9" />
        {/* WC */}
        <ellipse cx={rx + rw - 10} cy={ry + rh - 10} rx="4.5" ry="6" fill={fill} stroke={stroke} strokeWidth="0.9" />
      </g>
    );
  }

  if (room.category === 'parking' && rw >= 90 && rh >= 45) {
    const cw = Math.min(64, rw * 0.42);
    const ch = Math.min(30, rh * 0.52);
    const cx = rx + rw - cw - 10;
    const cy = ry + (rh - ch) / 2;
    return (
      <g pointerEvents="none">
        {/* Top-down car outline */}
        <rect x={cx} y={cy} width={cw} height={ch} rx="7" fill={fill} stroke={stroke} strokeWidth="1.1" />
        <rect x={cx + cw * 0.22} y={cy + 4} width={cw * 0.52} height={ch - 8} rx="3" fill="none" stroke={stroke} strokeWidth="0.9" />
      </g>
    );
  }

  if (room.category === 'balcony' && rw >= 70 && rh >= 26) {
    return (
      <g pointerEvents="none">
        <circle cx={rx + 12} cy={ry + rh - 10} r="4.5" fill="rgba(16,185,129,0.22)" stroke={stroke} strokeWidth="0.9" />
        <circle cx={rx + rw - 12} cy={ry + rh - 10} r="4.5" fill="rgba(16,185,129,0.22)" stroke={stroke} strokeWidth="0.9" />
      </g>
    );
  }

  return null;
}

export const FloorPlanTab: React.FC<FloorPlanTabProps> = ({
  project,
  result,
  onBackToEstimator,
}) => {
  const [facing, setFacing] = useState<PlotFacing>('east');
  const [style, setStyle] = useState<LayoutStyle>('vastu');
  const [bhkChoice, setBhkChoice] = useState<BHKChoice>('auto');
  const [showFurniture, setShowFurniture] = useState<boolean>(true);
  const [selectedFloorIndex, setSelectedFloorIndex] = useState<number>(0);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const safeFloorIndex = Math.min(
    selectedFloorIndex,
    Math.max(0, project.floors - 1)
  );
  const perFloorArea = Math.round(
    result.totalBuiltUpArea / Math.max(1, project.floors)
  );

  const plan = useMemo(
    () =>
      generateFloorPlan({
        perFloorArea,
        floors: project.floors,
        parkingArea: project.parkingArea,
        selectedFloorIndex: safeFloorIndex,
        facing,
        style,
        bhkChoice,
      }),
    [
      perFloorArea,
      project.floors,
      project.parkingArea,
      safeFloorIndex,
      facing,
      style,
      bhkChoice,
    ]
  );

  const activeRoom =
    plan.rooms.find((r) => r.id === activeRoomId) ?? plan.rooms[0];

  const compassRot =
    FACING_OPTIONS.find((f) => f.id === facing)?.compassRot ?? 0;

  // SVG dimensions
  const svgW = 580;
  const svgH = 450;
  const pad = 36;
  const innerW = svgW - pad * 2;
  const innerH = svgH - pad * 2;

  const getSafeFilePrefix = () =>
    (project.name || 'home-floor-plan')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'home-floor-plan';

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgRef.current);
    if (!source.includes('xmlns=')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${getSafeFilePrefix()}-${plan.resolvedBhk}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPNG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgRef.current);
    if (!source.includes('xmlns=')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new window.Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = svgW * scale;
      canvas.height = svgH * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FCFBF8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `${getSafeFilePrefix()}-${plan.resolvedBhk}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-50/90 via-amber-50/60 to-white px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-lg sm:text-xl font-extrabold text-stone-900">
              Suggested Floor Plan
            </h1>
            <span className="rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {plan.bhkLabel}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            Interactive 2D concept layout for your{' '}
            <strong className="font-mono-num text-stone-900">
              {formatNumberIN(perFloorArea)} sq. ft.
            </strong>{' '}
            floor size — switch BHKs, facing, furniture view, or download as PNG.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToEstimator}
          className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
        >
          ← Change Home Size
        </button>
      </div>

      {/* Controls Strip */}
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* BHK Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-stone-600 mr-1">
              Layout:
            </span>
            {BHK_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setBhkChoice(opt.id);
                  setActiveRoomId(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  bhkChoice === opt.id
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Facing selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-xs font-semibold text-stone-600 mr-1">
              <Compass className="h-3.5 w-3.5 text-orange-600" />
              Facing:
            </span>
            {FACING_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFacing(opt.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  facing === opt.id
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
          {/* Style + Furniture toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl bg-stone-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setStyle('vastu')}
                className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                  style === 'vastu'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Vastu Friendly
              </button>
              <button
                type="button"
                onClick={() => setStyle('modern')}
                className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                  style === 'modern'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Open Modern
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowFurniture((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                showFurniture
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              {showFurniture ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              <span>Furniture</span>
            </button>
          </div>

          {/* Floor switcher + Download PNG / SVG */}
          <div className="flex flex-wrap items-center gap-2">
            {project.floors > 1 && (
              <div className="flex items-center gap-1 mr-1">
                <Layers className="h-3.5 w-3.5 text-stone-400" />
                {Array.from({ length: project.floors }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedFloorIndex(idx);
                      setActiveRoomId(null);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      safeFloorIndex === idx
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    {idx === 0 ? 'Ground' : `Floor ${idx + 1}`}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPNG}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-orange-700 transition cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSVG}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
              title="Download scalable SVG blueprint"
            >
              <Download className="h-3.5 w-3.5 text-stone-500" />
              <span>SVG</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Blueprint + Room Breakdown Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive 2D Blueprint SVG */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4 text-orange-600" />
                  {plan.title}
                </h2>
                <p className="text-xs text-stone-500">{plan.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-stone-50 px-3 py-1.5 border border-stone-200 text-xs">
                <span className="font-mono-num font-bold text-stone-800">
                  ~{plan.approxWidthFt} ft × {plan.approxDepthFt} ft
                </span>
                <span className="text-stone-400">|</span>
                <span className="font-semibold text-teal-700 capitalize">
                  {facing} Entry
                </span>
              </div>
            </div>

            {/* Interactive Architectural SVG */}
            <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-[#FCFBF8] p-2 sm:p-4">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label={`${plan.title} 2D floor plan`}
              >
                <defs>
                  <pattern
                    id="bp-grid"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="#E7E5E4"
                      strokeWidth="0.6"
                    />
                  </pattern>
                </defs>
                <rect width={svgW} height={svgH} fill="#FCFBF8" />
                <rect width={svgW} height={svgH} fill="url(#bp-grid)" />

                {/* Top Dimension Line (Width) */}
                <line
                  x1={pad}
                  y1={17}
                  x2={pad + innerW}
                  y2={17}
                  stroke="#78716C"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <rect
                  x={svgW / 2 - 44}
                  y={7}
                  width="88"
                  height="18"
                  rx="4"
                  fill="#FCFBF8"
                />
                <text
                  x={svgW / 2}
                  y={20}
                  textAnchor="middle"
                  fill="#57534E"
                  style={{ fontSize: '11px', fontWeight: 600 }}
                >
                  ~{plan.approxWidthFt} ft wide
                </text>

                {/* Left Dimension Line (Depth) */}
                <line
                  x1={17}
                  y1={pad}
                  x2={17}
                  y2={pad + innerH}
                  stroke="#78716C"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={14}
                  y={svgH / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 14 ${svgH / 2})`}
                  fill="#57534E"
                  style={{ fontSize: '11px', fontWeight: 600 }}
                >
                  ~{plan.approxDepthFt} ft deep
                </text>

                {/* Rooms */}
                {plan.rooms.map((room) => {
                  const rx = pad + (room.x / 100) * innerW;
                  const ry = pad + (room.y / 100) * innerH;
                  const rw = (room.w / 100) * innerW;
                  const rh = (room.h / 100) * innerH;
                  const isSelected = activeRoom?.id === room.id;
                  const palette = ROOM_COLORS[room.category];
                  const isSmall = rw < 85 || rh < 55;

                  return (
                    <g
                      key={room.id}
                      onClick={() => setActiveRoomId(room.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rh}
                        fill={isSelected ? palette.activeFill : palette.fill}
                        stroke={isSelected ? '#EA580C' : '#44403C'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />

                      {/* Architectural Furniture Overlay */}
                      {showFurniture &&
                        renderRoomFurniture(room, rx, ry, rw, rh)}

                      {/* Staircase tread lines & UP arrow */}
                      {room.category === 'stairs' && (
                        <g pointerEvents="none">
                          {Array.from({ length: 6 }).map((_, i) => {
                            const stepX = rx + ((i + 1) * rw) / 7;
                            return (
                              <line
                                key={i}
                                x1={stepX}
                                y1={ry + 3}
                                x2={stepX}
                                y2={ry + rh - 3}
                                stroke="#A8A29E"
                                strokeWidth="1"
                                strokeDasharray="2 2"
                              />
                            );
                          })}
                        </g>
                      )}

                      {/* Room Label */}
                      <text
                        x={rx + rw / 2}
                        y={ry + rh / 2 - (isSmall ? 2 : 4)}
                        textAnchor="middle"
                        fill={palette.text}
                        style={{
                          fontSize: isSmall ? '9.5px' : '12px',
                          fontWeight: 700,
                        }}
                      >
                        {isSmall ? room.shortName : room.name}
                      </text>

                      {/* Dimensions */}
                      <text
                        x={rx + rw / 2}
                        y={ry + rh / 2 + (isSmall ? 9.5 : 11)}
                        textAnchor="middle"
                        fill="#57534E"
                        style={{
                          fontSize: isSmall ? '8.5px' : '10.5px',
                          fontWeight: 500,
                        }}
                      >
                        {room.widthFt}&apos; × {room.lengthFt}&apos;
                      </text>
                    </g>
                  );
                })}

                {/* Outer Architectural Wall Frame */}
                <rect
                  x={pad}
                  y={pad}
                  width={innerW}
                  height={innerH}
                  fill="none"
                  stroke="#1C1917"
                  strokeWidth="4.5"
                  pointerEvents="none"
                />

                {/* Subtle Window Ticks on Top & Side Outer Walls */}
                <line
                  x1={pad + innerW * 0.18}
                  y1={pad}
                  x2={pad + innerW * 0.34}
                  y2={pad}
                  stroke="#0EA5E9"
                  strokeWidth="3"
                />
                <line
                  x1={pad + innerW * 0.66}
                  y1={pad}
                  x2={pad + innerW * 0.82}
                  y2={pad}
                  stroke="#0EA5E9"
                  strokeWidth="3"
                />
                <line
                  x1={pad + innerW}
                  y1={pad + innerH * 0.42}
                  x2={pad + innerW}
                  y2={pad + innerH * 0.58}
                  stroke="#0EA5E9"
                  strokeWidth="3"
                />

                {/* Main Entry Indicator (Bottom Road Side) */}
                <g transform={`translate(${svgW / 2}, ${pad + innerH})`}>
                  <rect
                    x="-48"
                    y="-4"
                    width="96"
                    height="8"
                    fill="#EA580C"
                    rx="2"
                  />
                  <text
                    x="0"
                    y="21"
                    textAnchor="middle"
                    fill="#C2410C"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                    }}
                  >
                    ▲ MAIN ROAD / ENTRY ({facing.toUpperCase()})
                  </text>
                </g>

                {/* Compass Badge (Top Right) */}
                <g transform={`translate(${svgW - 22}, 22)`}>
                  <circle
                    r="14"
                    fill="#FFFFFF"
                    stroke="#D6D3D1"
                    strokeWidth="1.2"
                  />
                  <g transform={`rotate(${compassRot})`}>
                    <polygon points="0,-9 3.5,2 0,0 -3.5,2" fill="#EA580C" />
                    <polygon points="0,9 3.5,2 0,0 -3.5,2" fill="#A8A29E" />
                  </g>
                  <text
                    y="-15"
                    textAnchor="middle"
                    fill="#78716C"
                    style={{ fontSize: '8px', fontWeight: 700 }}
                  >
                    N
                  </text>
                </g>
              </svg>
            </div>

            {/* Color Legend */}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-stone-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-stone-300 bg-[#FFF7ED]" />
                Living
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-stone-300 bg-[#F0FDFA]" />
                Bedrooms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-stone-300 bg-[#FEFCE8]" />
                Kitchen
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-stone-300 bg-[#EFF6FF]" />
                Bathrooms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-3.5 rounded-full bg-sky-500" />
                Windows
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-3.5 rounded-full bg-orange-600" />
                Main Entry
              </span>
            </div>

            {/* Vastu & Design Note */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-teal-50/70 border border-teal-200/70 p-3.5 text-xs text-teal-900">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <div>
                <strong>Layout & Vastu Note:</strong> {plan.vastuSummary}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Selected Room Details + Room List */}
        <div className="space-y-5 lg:col-span-5 xl:col-span-4">
          {/* Active Room Highlight Card */}
          {activeRoom && (
            <div className="rounded-2xl bg-stone-900 p-5 text-white shadow-md">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Selected Room
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono-num text-xs font-bold text-orange-300">
                  ~{activeRoom.areaSqFt} sq. ft.
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-extrabold text-white">
                {activeRoom.name}
              </h3>
              <div className="mt-1 font-mono-num text-sm text-stone-300">
                Approx. {activeRoom.widthFt} ft × {activeRoom.lengthFt} ft
              </div>
              <p className="mt-3 rounded-xl bg-white/8 p-3 text-xs text-stone-200 leading-relaxed">
                {activeRoom.tip}
              </p>
            </div>
          )}

          {/* Room-by-Room Dimensions List */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-stone-900 mb-3">
              Room-by-Room Sizes ({plan.rooms.length} Spaces)
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {plan.rooms.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                const badgeClass = ROOM_COLORS[room.category].badge;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveRoomId(room.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/60'
                        : 'border-stone-100 bg-stone-50/60 hover:border-stone-200 hover:bg-stone-100/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {room.name}
                      </div>
                      <span
                        className={`mt-0.5 inline-block rounded px-1.5 py-0.5 font-mono-num text-[10px] font-semibold ${badgeClass}`}
                      >
                        {room.widthFt}&apos; × {room.lengthFt}&apos;
                      </span>
                    </div>
                    <div className="font-mono-num text-xs font-bold text-stone-700 shrink-0">
                      ~{room.areaSqFt} sq.ft.
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Highlights & Disclaimer */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-stone-900 mb-2.5">
              Why this plan works well
            </h3>
            <ul className="space-y-2 text-xs text-stone-600">
              {plan.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-1.5 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span>
                This is a concept floor plan for early visualization. Always
                consult a local architect for final municipal & structural
                drawings.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
