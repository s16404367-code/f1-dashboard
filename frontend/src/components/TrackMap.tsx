import { useRef, useState } from 'react';
import type { Driver } from '../types';

interface Props {
  drivers: Driver[];
}

interface TooltipState {
  driver: Driver | null;
  x: number;
  y: number;
}

// Monaco approximate SVG path (normalised to 0-0 → 400-300 viewBox)
const TRACK_PATH = `
  M 200 270
  C 160 270 100 250 80 220
  C 60 190 55 160 60 140
  C 65 120 80 105 100 100
  C 120 95 145 100 160 110
  C 175 120 185 130 190 145
  C 195 155 192 170 185 178
  C 178 186 168 188 160 183
  C 152 178 148 168 152 158
  C 156 148 166 142 176 144
  C 186 146 193 155 192 165
  C 191 175 183 182 175 180
  C 185 190 210 195 230 188
  C 250 181 265 165 272 148
  C 279 131 278 112 268 98
  C 258 84 242 76 225 76
  C 208 76 193 84 184 96
  C 175 108 173 124 178 137
  C 183 150 193 159 205 162
  C 217 165 230 160 238 150
  C 246 140 248 126 242 116
  C 236 106 224 100 212 102
  C 260 95 310 105 330 130
  C 350 155 348 188 330 210
  C 312 232 285 245 258 250
  C 240 254 220 258 200 270
  Z
`;

// Convert 0–1 progress to x,y on a simplified oval approximation
function progressToXY(progress: number): { x: number; y: number } {
  // We'll walk along the SVG path conceptually using parametric ellipse
  // Monaco-inspired: irregular oval with a tight section
  const t = progress * Math.PI * 2;
  // Main oval base
  const cx = 195, cy = 175;
  const rx = 130, ry = 95;
  // Add Monaco chicane distortion
  const distort = Math.sin(t * 2) * 18;
  const x = cx + rx * Math.cos(t) + distort * Math.cos(t);
  const y = cy + ry * Math.sin(t) + Math.sin(t * 3) * 12;
  return { x, y };
}

export function TrackMap({ drivers }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ driver: null, x: 0, y: 0 });

  const sorted = [...drivers].sort((a, b) => a.position - b.position);

  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden">
      <div className="px-4 py-2 border-b border-f1-border flex items-center justify-between">
        <span className="text-purple-400 font-display text-xs font-bold tracking-widest">TRACK MAP</span>
        <span className="text-gray-600 text-xs font-mono">Monaco · Hover for info</span>
      </div>
      <div className="relative p-2">
        <svg
          ref={svgRef}
          viewBox="0 0 390 310"
          className="w-full"
          style={{ maxHeight: 280 }}
        >
          {/* Track background glow */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="trackGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e1e30" />
              <stop offset="100%" stopColor="#0a0a0f" />
            </radialGradient>
          </defs>
          <rect width="390" height="310" fill="url(#trackGrad)" rx="8" />

          {/* Track outline (wide) */}
          <path d={TRACK_PATH} fill="none" stroke="#2a2a3e" strokeWidth="18" strokeLinejoin="round" />
          {/* Track surface */}
          <path d={TRACK_PATH} fill="none" stroke="#3a3a52" strokeWidth="14" strokeLinejoin="round" />
          {/* Track centre line */}
          <path d={TRACK_PATH} fill="none" stroke="#4a4a62" strokeWidth="2" strokeLinejoin="round" strokeDasharray="6 4" />

          {/* Sector markers */}
          {[0.33, 0.66].map((p, i) => {
            const { x, y } = progressToXY(p);
            return (
              <circle key={i} cx={x} cy={y} r="4" fill={i === 0 ? '#22d3ee' : '#a78bfa'} opacity="0.8" />
            );
          })}

          {/* Start/Finish line */}
          {(() => {
            const { x, y } = progressToXY(0);
            return <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} stroke="#FFD700" strokeWidth="2.5" />;
          })()}

          {/* Circuit name */}
          <text x="195" y="175" textAnchor="middle" fill="#2a2a3e" fontSize="22" fontFamily="Orbitron" fontWeight="900" opacity="0.4">MON</text>

          {/* Driver dots */}
          {sorted.map((d) => {
            const { x, y } = progressToXY(d.lapProgress);
            return (
              <g key={d.driverNumber}
                onMouseEnter={() => setTooltip({ driver: d, x, y })}
                onMouseLeave={() => setTooltip({ driver: null, x: 0, y: 0 })}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={x} cy={y} r="7" fill={d.teamColor} filter="url(#glow)" />
                <circle cx={x} cy={y} r="5" fill={d.teamColor} />
                <text
                  x={x}
                  y={y - 10}
                  textAnchor="middle"
                  fill="white"
                  fontSize="6"
                  fontFamily="JetBrains Mono"
                  fontWeight="600"
                >
                  {d.driverCode}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {tooltip.driver && (
          <div
            className="absolute z-10 bg-f1-carbon border border-f1-border rounded p-2 text-xs font-mono pointer-events-none shadow-xl"
            style={{
              left: `${(tooltip.x / 390) * 100}%`,
              top: `${(tooltip.y / 310) * 100}%`,
              transform: 'translate(-50%, -120%)',
            }}
          >
            <div className="font-bold text-white">{tooltip.driver.fullName}</div>
            <div style={{ color: tooltip.driver.teamColor }}>{tooltip.driver.teamName}</div>
            <div className="text-gray-400">P{tooltip.driver.position} · Gap: {tooltip.driver.gap}</div>
            <div className="text-gray-400">Last: {tooltip.driver.lastLapTime}</div>
            <div className="text-gray-400">Sector {tooltip.driver.sector}</div>
          </div>
        )}

        {/* Legend */}
        <div className="flex gap-3 px-2 pb-1 flex-wrap">
          <div className="flex items-center gap-1 text-xs font-mono text-gray-500">
            <div className="w-3 h-0.5 bg-yellow-400" /> S/F Line
          </div>
          <div className="flex items-center gap-1 text-xs font-mono text-gray-500">
            <div className="w-2 h-2 rounded-full bg-cyan-400" /> S1
          </div>
          <div className="flex items-center gap-1 text-xs font-mono text-gray-500">
            <div className="w-2 h-2 rounded-full bg-violet-400" /> S2
          </div>
        </div>
      </div>
    </div>
  );
}
