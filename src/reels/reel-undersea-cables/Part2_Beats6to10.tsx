import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom, toPersianDigits } from '../../engine';
import {
  KurzgesagtNebula,
  KurzgesagtPatterns,
  KurzgesagtStarfield,
} from './kurzgesagtDefs';
import { LAYOUT_ZONES } from './timings';

const STAGE_W = 1080;
const STAGE_H = LAYOUT_ZONES.middleHeight; // 1075px
const CENTER_X = STAGE_W / 2; // 540

const stageWrapperStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: STAGE_W,
  height: STAGE_H,
  overflow: 'visible',
  fontFamily: DEFAULT_FONT_FAMILY,
};

const svgFillStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
  overflow: 'visible',
};

/* ============================================================================
   BEAT 6 (local 0 - 180f | global 570 - 750f):
   Satellite Overwhelmed by Cyan Data Packets -> Red Overload, Shake & Smoke
============================================================================ */

interface DataPacketSpec {
  id: number;
  startX: number;
  ctrlOffset: number;
  speed: number;
  phase: number;
  size: number;
}

const UPLINK_PACKETS: DataPacketSpec[] = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  startX: 70 + seededRandom(1201 + i * 23) * (STAGE_W - 140),
  ctrlOffset: (seededRandom(1307 + i * 31) - 0.5) * 260,
  speed: 0.022 + seededRandom(1409 + i * 17) * 0.024,
  phase: seededRandom(1511 + i * 13),
  size: 7 + seededRandom(1607 + i * 19) * 8,
}));

interface OverloadSparkSpec {
  id: number;
  angle: number;
  dist: number;
  phase: number;
  size: number;
}

const OVERLOAD_SPARKS: OverloadSparkSpec[] = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  angle: seededRandom(1709 + i * 29) * Math.PI * 2,
  dist: 75 + seededRandom(1811 + i * 17) * 115,
  phase: seededRandom(1907 + i * 13) * 24,
  size: 6 + seededRandom(2003 + i * 11) * 8,
}));

interface SmokePuffSpec {
  id: number;
  offsetX: number;
  delay: number;
  radius: number;
  driftX: number;
}

const SMOKE_PUFFS: SmokePuffSpec[] = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  offsetX: (seededRandom(2111 + i * 19) - 0.5) * 140,
  delay: i * 9,
  radius: 34 + seededRandom(2207 + i * 23) * 28,
  driftX: (seededRandom(2311 + i * 17) - 0.5) * 90,
}));

const Beat6SatelliteOverload: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const OVERLOAD_FRAME = 45; // 1.5s into Beat 6
  const satX = CENTER_X;
  const satY = 278;

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.9 },
  });

  const exit = interpolate(localFrame, [166, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isOverload = localFrame >= OVERLOAD_FRAME;
  const sinceOverload = Math.max(0, localFrame - OVERLOAD_FRAME);

  const overloadPop = isOverload
    ? spring({
        frame: sinceOverload,
        fps,
        config: { damping: 12, stiffness: 240, mass: 0.72 },
      })
    : 0;

  // Intense Math.sin jitter once overloaded
  const jitterStrength = isOverload
    ? interpolate(sinceOverload, [0, 12, 135], [1.4, 1, 0.85], {
        extrapolateRight: 'clamp',
      })
    : 0;
  const jitterX = Math.sin(localFrame * 2.9) * 14 * jitterStrength;
  const jitterY = Math.cos(localFrame * 3.7) * 11 * jitterStrength;
  const jitterRot = Math.sin(localFrame * 2.3) * 6.5 * jitterStrength;

  // Satellite turns bright red on overload
  const redPulse = isOverload ? 0.65 + 0.35 * Math.sin(sinceOverload * 0.45) : 0;

  const horizonY = interpolate(enter, [0, 1], [120, 0]);
  const satDropY = interpolate(enter, [0, 1], [-190, 0]);

  return (
    <g opacity={clamp(enter * exit, 0, 1)}>
      <defs>
        <radialGradient id="b6EarthGlow" cx="50%" cy="20%" r="70%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#0EA5E9" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b6EarthSurface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="55%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>
        <radialGradient id="b6RedGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b6Smoke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <clipPath id="b6EarthClip">
          <ellipse cx={CENTER_X} cy={STAGE_H + 385} rx={946} ry={506} />
        </clipPath>
      </defs>

      {/* Signature Kurzgesagt cosmic pill nebula & starfield */}
      <KurzgesagtNebula localFrame={localFrame} opacity={0.85} tintShift="violet" />
      <KurzgesagtStarfield localFrame={localFrame} showComet opacity={0.82} />

      {/* Subtle orbital grid rings in deep purple space */}
      <circle
        cx={CENTER_X}
        cy={STAGE_H + 340}
        r={840}
        fill="none"
        stroke="#A78BFA"
        strokeWidth={2}
        strokeDasharray="10 14"
        opacity={0.22}
      />
      <circle
        cx={CENTER_X}
        cy={STAGE_H + 340}
        r={1040}
        fill="none"
        stroke="#A78BFA"
        strokeWidth={2}
        strokeDasharray="6 14"
        opacity={0.16}
      />

      {/* Curved Earth Horizon at bottom */}
      <g transform={`translate(0, ${horizonY})`}>
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 340}
          rx={1020}
          ry={545}
          fill="url(#b6EarthGlow)"
        />
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 385}
          rx={950}
          ry={510}
          fill="url(#b6EarthSurface)"
          stroke="#7DD3FC"
          strokeWidth={6}
        />
        {/* Organic Kurzgesagt continent silhouettes clipped neatly inside curved Earth */}
        <g clipPath="url(#b6EarthClip)">
          <path
            d="M 40 995 C 120 932 290 924 415 980 C 495 1018 485 1140 390 1210 C 310 1270 220 1320 120 1300 C 40 1280 0 1120 40 995 Z"
            fill="#10B981"
            opacity={0.88}
          />
          <path
            d="M 560 965 C 660 912 850 920 965 990 C 1060 1050 1045 1215 935 1280 C 825 1345 645 1310 570 1220 C 505 1142 490 1002 560 965 Z"
            fill="#34D399"
            opacity={0.86}
          />
          <ellipse
            cx={510}
            cy={1245}
            rx={140}
            ry={62}
            fill="#059669"
            opacity={0.62}
          />
          {/* Drifting white Kurzgesagt cloud pills along horizon */}
          <rect
            x={210 + ((localFrame * 0.7) % 140)}
            y={998}
            width={165}
            height={22}
            rx={11}
            fill="#FFFFFF"
            opacity={0.28}
          />
          <rect
            x={710 - ((localFrame * 0.5) % 120)}
            y={1045}
            width={140}
            height={20}
            rx={10}
            fill="#FFFFFF"
            opacity={0.24}
          />
          <ellipse
            cx={CENTER_X}
            cy={STAGE_H + 385}
            rx={950}
            ry={510}
            fill="url(#p2StippleDark)"
            opacity={0.52}
          />
        </g>

        {/* Glowing city transmit beacons along horizon */}
        {[210, 345, 540, 725, 865].map((cx, i) => (
          <g key={`city-${cx}`}>
            <circle
              cx={cx}
              cy={935 + Math.abs(cx - CENTER_X) * 0.1}
              r={16 + 5 * Math.sin(localFrame * 0.25 + i)}
              fill="#22D3EE"
              opacity={0.32}
            />
            <circle
              cx={cx}
              cy={935 + Math.abs(cx - CENTER_X) * 0.1}
              r={7}
              fill="#ECFEFF"
            />
          </g>
        ))}
      </g>

      {/* DOZENS OF FAST-MOVING CYAN DATA PACKETS SHOOTING UPWARD TO SATELLITE */}
      <g>
        {UPLINK_PACKETS.map((pkt) => {
          const t = (pkt.phase + localFrame * pkt.speed) % 1;
          const p0x = pkt.startX;
          const p0y = 955;
          const p1x = (pkt.startX + satX) / 2 + pkt.ctrlOffset;
          const p1y = 610;
          const p2x = satX + jitterX * 0.4;
          const p2y = satY + 62 + satDropY;

          // Quadratic Bezier point at t
          const inv = 1 - t;
          const x = inv * inv * p0x + 2 * inv * t * p1x + t * t * p2x;
          const y = inv * inv * p0y + 2 * inv * t * p1y + t * t * p2y;

          // Tangent angle for packet stretch direction
          const dx = 2 * inv * (p1x - p0x) + 2 * t * (p2x - p1x);
          const dy = 2 * inv * (p1y - p0y) + 2 * t * (p2y - p1y);
          const deg = (Math.atan2(dy, dx) * 180) / Math.PI;

          // Fade cleanly near launch & impact
          const pktOpacity =
            interpolate(t, [0, 0.12, 0.88, 1], [0, 1, 1, 0.2]) *
            (isOverload ? 0.95 : 0.88);

          const packetColor =
            isOverload && t > 0.72 ? '#FB7185' : '#22D3EE';

          return (
            <g
              key={pkt.id}
              transform={`translate(${x}, ${y}) rotate(${deg})`}
              opacity={pktOpacity}
            >
              <rect
                x={-pkt.size * 1.9}
                y={-pkt.size * 0.42}
                width={pkt.size * 3.8}
                height={pkt.size * 0.84}
                rx={pkt.size * 0.42}
                fill={packetColor}
              />
              <rect
                x={0}
                y={-pkt.size * 0.25}
                width={pkt.size * 1.4}
                height={pkt.size * 0.5}
                rx={pkt.size * 0.25}
                fill="#FFFFFF"
              />
            </g>
          );
        })}
      </g>

      {/* CARTOON SMOKE CLOUDS RISING BEHIND OVERLOADED SATELLITE */}
      {isOverload ? (
        <g transform={`translate(${satX}, ${satY + satDropY})`}>
          {SMOKE_PUFFS.map((puff) => {
            const age = (sinceOverload - puff.delay + 120) % 72;
            if (sinceOverload < puff.delay * 0.45) {
              return null;
            }
            const progress = clamp(age / 72, 0, 1);
            const py = -18 - progress * 240;
            const px =
              puff.offsetX * 0.55 +
              puff.driftX * progress +
              Math.sin(progress * 6 + puff.id) * 14;
            const scale = interpolate(progress, [0, 0.25, 1], [0.35, 1.05, 1.55]);
            const op = interpolate(progress, [0, 0.2, 0.75, 1], [0, 0.85, 0.55, 0]);

            return (
              <g
                key={puff.id}
                transform={`translate(${px}, ${py}) scale(${scale})`}
                opacity={op}
              >
                <circle cx={0} cy={0} r={puff.radius} fill="url(#b6Smoke)" />
                <circle
                  cx={-puff.radius * 0.42}
                  cy={puff.radius * 0.14}
                  r={puff.radius * 0.68}
                  fill="#64748B"
                />
                <circle
                  cx={puff.radius * 0.36}
                  cy={-puff.radius * 0.12}
                  r={puff.radius * 0.58}
                  fill="#94A3B8"
                  opacity={0.45}
                />
              </g>
            );
          })}
        </g>
      ) : null}

      {/* SMALL VECTOR SATELLITE AT TOP-CENTER */}
      <g
        transform={`translate(${satX + jitterX}, ${satY + satDropY + jitterY}) rotate(${jitterRot})`}
      >
        {/* Overload bright red aura */}
        {isOverload ? (
          <circle
            cx={0}
            cy={0}
            r={185 + 24 * Math.sin(sinceOverload * 0.4)}
            fill="url(#b6RedGlow)"
            opacity={0.85}
          />
        ) : null}

        {/* Left Solar Wing */}
        <rect
          x={-215}
          y={-34}
          width={136}
          height={68}
          rx={10}
          fill={isOverload ? '#DC2626' : '#2563EB'}
          stroke={isOverload ? '#FCA5A5' : '#7DD3FC'}
          strokeWidth={4}
        />
        {[-180, -145, -110].map((lx) => (
          <line
            key={`l-${lx}`}
            x1={lx}
            y1={-32}
            x2={lx}
            y2={32}
            stroke={isOverload ? '#FEE2E2' : '#93C5FD'}
            strokeWidth={2.5}
            opacity={0.7}
          />
        ))}
        <rect x={-79} y={-7} width={28} height={14} fill="#CBD5E1" />

        {/* Right Solar Wing */}
        <rect
          x={79}
          y={-34}
          width={136}
          height={68}
          rx={10}
          fill={isOverload ? '#DC2626' : '#2563EB'}
          stroke={isOverload ? '#FCA5A5' : '#7DD3FC'}
          strokeWidth={4}
        />
        {[114, 149, 184].map((rx) => (
          <line
            key={`r-${rx}`}
            x1={rx}
            y1={-32}
            x2={rx}
            y2={32}
            stroke={isOverload ? '#FEE2E2' : '#93C5FD'}
            strokeWidth={2.5}
            opacity={0.7}
          />
        ))}
        <rect x={51} y={-7} width={28} height={14} fill="#CBD5E1" />

        {/* Central Satellite Bus */}
        <rect
          x={-54}
          y={-56}
          width={108}
          height={112}
          rx={18}
          fill={isOverload ? '#EF4444' : '#F59E0B'}
          stroke={isOverload ? '#FECACA' : '#FEF08A'}
          strokeWidth={4}
        />
        <rect
          x={-38}
          y={-40}
          width={32}
          height={80}
          rx={10}
          fill="#FFFFFF"
          opacity={isOverload ? 0.25 + redPulse * 0.25 : 0.28}
        />
        {/* Core Status Light */}
        <circle cx={16} cy={-14} r={14} fill="#0F172A" />
        <circle
          cx={16}
          cy={-14}
          r={8}
          fill={isOverload ? (sinceOverload % 8 < 4 ? '#FEF08A' : '#FF2D55') : '#22D3EE'}
        />

        {/* Dish pointing down toward Earth */}
        <rect x={-7} y={56} width={14} height={22} fill="#94A3B8" />
        <path d="M -46 76 C -30 108 30 108 46 76 Z" fill="#E2E8F0" />
        <circle
          cx={0}
          cy={98}
          r={7}
          fill={isOverload ? '#EF4444' : '#22D3EE'}
        />

        {/* OVERLOAD ELECTRIC SPARKS */}
        {isOverload
          ? OVERLOAD_SPARKS.map((sp) => {
              const cycle = (sinceOverload + sp.phase) % 24;
              const p = cycle / 24;
              const r = 38 + p * sp.dist;
              const sx = Math.cos(sp.angle) * r;
              const sy = Math.sin(sp.angle) * r;
              const op = interpolate(p, [0, 0.2, 0.85, 1], [0, 1, 0.9, 0]);
              const deg = (sp.angle * 180) / Math.PI;
              return (
                <rect
                  key={sp.id}
                  x={sx - sp.size}
                  y={sy - 3}
                  width={sp.size * 2.2}
                  height={6}
                  rx={3}
                  fill={sp.id % 2 === 0 ? '#FDE047' : '#FFFFFF'}
                  opacity={op}
                  transform={`rotate(${deg}, ${sx}, ${sy})`}
                />
              );
            })
          : null}
      </g>

      {/* BOLD "OVERLOAD" WARNING BADGE */}
      {isOverload ? (
        <g
          transform={`translate(${CENTER_X}, ${462}) scale(${interpolate(overloadPop, [0, 1], [0.4, 1])})`}
          opacity={clamp(overloadPop, 0, 1)}
        >
          <rect
            x={-166}
            y={-36}
            width={332}
            height={72}
            rx={36}
            fill="#EF4444"
            stroke="#FECACA"
            strokeWidth={5}
          />
          {/* Warning Triangle Icon */}
          <path
            d="M -118 14 L -100 -18 L -82 14 Z"
            fill="#FEF08A"
            stroke="#FEF08A"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <rect x={-102.5} y={-8} width={5} height={11} rx={2} fill="#7F1D1D" />
          <circle cx={-100} cy={8} r={3} fill="#7F1D1D" />
          <text
            x={22}
            y={12}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={36}
            fontWeight={900}
            letterSpacing={2.5}
          >
            OVERLOAD
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   BEAT 7 (local 180 - 330f | global 750 - 900f):
   Circular Cable Cross-Section Expanding Layer-by-Layer vs Green Garden Hose
============================================================================ */

const ARMOR_WIRES = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  return {
    id: i,
    x: Math.cos(angle) * 165,
    y: Math.sin(angle) * 165,
  };
});

const GLASS_FIBERS = [
  { id: 0, x: 0, y: 0 },
  ...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2;
    return {
      id: i + 1,
      x: Math.cos(angle) * 28,
      y: Math.sin(angle) * 28,
    };
  }),
];

const Beat7CrossSectionVsHose: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const cableCx = 325;
  const cableCy = 520;
  const hoseCx = 825;
  const hoseCy = 520;

  // Staggered spring expansions for each cable layer (outer -> inner)
  const layer1Outer = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 150, mass: 0.9 },
  });
  const layer2Steel = spring({
    frame: Math.max(0, localFrame - 12),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.85 },
  });
  const layer3Copper = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.8 },
  });
  const layer4Glass = spring({
    frame: Math.max(0, localFrame - 36),
    fps,
    config: { damping: 12, stiffness: 195, mass: 0.75 },
  });

  const eqPop = spring({
    frame: Math.max(0, localFrame - 44),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });

  const hosePop = spring({
    frame: Math.max(0, localFrame - 50),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });

  const labelsPop = spring({
    frame: Math.max(0, localFrame - 62),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });

  const exit = interpolate(localFrame, [138, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const corePulse = 1 + 0.08 * Math.sin(localFrame * 0.22);

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <radialGradient id="b7FiberHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b7CopperGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id="b7HoseGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* LEFT: UNDERSEA CABLE CIRCULAR CROSS-SECTION */}
      <g transform={`translate(${cableCx}, ${cableCy})`}>
        {/* Subtle dark backing card glow for strong contrast against purple */}
        <circle
          cx={0}
          cy={0}
          r={248 * clamp(layer1Outer, 0, 1)}
          fill="#0F172A"
          opacity={0.42}
        />

        {/* Layer 1: Outer Protective Polyethylene Jacket */}
        <g transform={`scale(${interpolate(layer1Outer, [0, 1], [0.2, 1])})`}>
          <circle
            cx={0}
            cy={0}
            r={220}
            fill="#0F172A"
            stroke="#475569"
            strokeWidth={10}
          />
          <path
            d="M -155 -130 A 202 202 0 0 1 110 -170"
            fill="none"
            stroke="#64748B"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.5}
          />
        </g>

        {/* Layer 2: Steel Armor Wire Ring */}
        <g transform={`scale(${interpolate(layer2Steel, [0, 1], [0.15, 1])})`}>
          <circle cx={0} cy={0} r={186} fill="#1E293B" />
          {ARMOR_WIRES.map((wire) => (
            <g key={wire.id} transform={`translate(${wire.x}, ${wire.y})`}>
              <circle cx={0} cy={0} r={16} fill="#94A3B8" />
              <circle cx={-4} cy={-4} r={6} fill="#F1F5F9" />
            </g>
          ))}
        </g>

        {/* Layer 3: Copper Power Core Ring */}
        <g transform={`scale(${interpolate(layer3Copper, [0, 1], [0.15, 1])})`}>
          <circle
            cx={0}
            cy={0}
            r={136}
            fill="url(#b7CopperGrad)"
            stroke="#FDE68A"
            strokeWidth={5}
          />
          <circle cx={0} cy={0} r={100} fill="#082F49" />
        </g>

        {/* Layer 4: Glowing Glass Fiber Cores */}
        <g
          transform={`scale(${interpolate(layer4Glass, [0, 1], [0.1, 1]) * corePulse})`}
        >
          <circle cx={0} cy={0} r={96} fill="url(#b7FiberHalo)" />
          <circle
            cx={0}
            cy={0}
            r={64}
            fill="#0C4A6E"
            stroke="#38BDF8"
            strokeWidth={5}
          />
          {GLASS_FIBERS.map((f) => (
            <g key={f.id} transform={`translate(${f.x}, ${f.y})`}>
              <circle cx={0} cy={0} r={11} fill="#22D3EE" />
              <circle cx={0} cy={0} r={6} fill="#FFFFFF" />
            </g>
          ))}
        </g>
      </g>

      {/* LAYER LEGEND CHIPS UNDER CABLE CROSS-SECTION */}
      <g
        opacity={clamp(labelsPop, 0, 1)}
        transform={`translate(0, ${interpolate(labelsPop, [0, 1], [28, 0])})`}
      >
        {[
          { label: 'روکش محافظ', color: '#64748B', x: 162, y: 805 },
          { label: 'زره فولادی', color: '#CBD5E1', x: 368, y: 805 },
          { label: 'هسته مسی', color: '#F59E0B', x: 162, y: 878 },
          { label: 'فیبر شیشه‌ای', color: '#22D3EE', x: 368, y: 878 },
        ].map((item) => (
          <g key={item.label} transform={`translate(${item.x}, ${item.y})`}>
            <rect
              x={-94}
              y={-26}
              width={188}
              height={52}
              rx={26}
              fill="rgba(15, 23, 42, 0.86)"
              stroke={item.color}
              strokeWidth={3}
            />
            <circle cx={72} cy={0} r={8.5} fill={item.color} />
            <text
              x={-10}
              y={8}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={22}
              fontWeight={800}
            >
              {item.label}
            </text>
          </g>
        ))}
      </g>

      {/* CENTER EQUIVALENCE SYMBOL (≈) */}
      <g
        transform={`translate(${608}, ${520}) scale(${interpolate(eqPop, [0, 1], [0.2, 1])})`}
        opacity={clamp(eqPop, 0, 1)}
      >
        <circle
          cx={0}
          cy={0}
          r={46}
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth={5}
        />
        <text
          x={0}
          y={16}
          textAnchor="middle"
          fill="#38BDF8"
          fontSize={56}
          fontWeight={900}
        >
          ≈
        </text>
      </g>

      {/* RIGHT: MINIMALIST GREEN GARDEN HOSE ON KURZGESAGT CIRCULAR MEDALLION */}
      <g
        transform={`translate(${hoseCx}, ${hoseCy}) scale(${interpolate(hosePop, [0, 1], [0.35, 1])})`}
        opacity={clamp(hosePop, 0, 1)}
      >
        {/* Soft glowing circular emerald aura + dashed ring (matching circular cable cross-section) */}
        <circle
          cx={0}
          cy={-10}
          r={204}
          fill="none"
          stroke="rgba(52, 211, 153, 0.42)"
          strokeWidth={4}
          strokeDasharray="14 14"
        />
        <circle
          cx={0}
          cy={-10}
          r={184}
          fill="rgba(6, 78, 59, 0.56)"
          stroke="#34D399"
          strokeWidth={5}
        />
        <circle
          cx={0}
          cy={-10}
          r={184}
          fill="url(#p2StippleLight)"
          opacity={0.5}
        />

        {/* Coiled Green Garden Hose */}
        <g transform="translate(0, -14)">
          {/* Outer green coil loops */}
          <circle
            cx={0}
            cy={0}
            r={118}
            fill="none"
            stroke="#059669"
            strokeWidth={34}
          />
          <circle
            cx={0}
            cy={0}
            r={118}
            fill="none"
            stroke="url(#b7HoseGreen)"
            strokeWidth={24}
          />
          <circle
            cx={0}
            cy={0}
            r={76}
            fill="none"
            stroke="#10B981"
            strokeWidth={22}
          />
          {/* Gloss highlight on hose */}
          <path
            d="M -82 -86 A 118 118 0 0 1 78 -88"
            fill="none"
            stroke="#A7F3D0"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.75}
          />

          {/* Cut hose end + Brass Spray Nozzle */}
          <path
            d="M 118 0 L 118 96 Q 118 124 88 124 L 22 124"
            fill="none"
            stroke="#10B981"
            strokeWidth={24}
            strokeLinecap="round"
          />
          {/* Brass Coupling & Nozzle */}
          <rect x={-16} y={108} width={44} height={32} rx={8} fill="#F59E0B" />
          <polygon points="-16,112 -52,118 -52,130 -16,136" fill="#FBBF24" />
          {/* Cute water droplet accent */}
          <path
            d="M -76 124 Q -64 114 -64 124 Q -64 134 -76 124 Z"
            fill="#38BDF8"
            opacity={0.85}
          />
        </g>

        {/* Floating Pill Label under Circular Garden Hose Medallion */}
        <g transform="translate(0, 224)">
          <rect
            x={-110}
            y={-28}
            width={220}
            height={56}
            rx={28}
            fill="rgba(6, 78, 59, 0.9)"
            stroke="#34D399"
            strokeWidth={3.5}
          />
          <text
            x={0}
            y={10}
            textAnchor="middle"
            fill="#A7F3D0"
            fontSize={30}
            fontWeight={900}
          >
            شلنگ حیاط
          </text>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 8 (local 330 - 450f | global 900 - 1020f):
   Two-Tier Capacity Comparison Chart: Satellites (<1%) vs Single Fiber (99%)
============================================================================ */

const MINI_SATELLITES = [
  { id: 0, x: 165, y: 235, scale: 0.72, rot: -14 },
  { id: 1, x: 315, y: 205, scale: 0.85, rot: -6 },
  { id: 2, x: 475, y: 192, scale: 0.92, rot: 4 },
  { id: 3, x: 635, y: 205, scale: 0.85, rot: 12 },
  { id: 4, x: 785, y: 232, scale: 0.75, rot: -8 },
  { id: 5, x: 915, y: 256, scale: 0.68, rot: 15 },
];

const Beat8BandwidthChart: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const topCardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });

  const bottomCardEnter = spring({
    frame: Math.max(0, localFrame - 14),
    fps,
    config: { damping: 13, stiffness: 145, mass: 0.9 },
  });

  // Massive fiber bar blasts smoothly to full width
  const fiberBlast = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 13, stiffness: 115, mass: 0.95 },
  });

  const exit = interpolate(localFrame, [108, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tiny stuttering orange bar for satellites (nervous twitching around 34px..56px)
  const satBarBase = interpolate(topCardEnter, [0, 1], [0, 48]);
  const satStutter =
    Math.sin(localFrame * 1.4) * 7 + Math.cos(localFrame * 2.7) * 4;
  const satBarWidth = Math.max(24, satBarBase + satStutter);

  const trackW = 836;
  const fiberBarWidth = clamp(fiberBlast, 0, 1) * trackW;
  const fiberPct = Math.round(clamp(fiberBlast, 0, 1) * 99);

  // Moving optical gleam across the neon fiber bar
  const gleamX = ((localFrame * 18) % (trackW + 240)) - 120;

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <linearGradient id="b8SatBar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>
        <linearGradient id="b8FiberBar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="55%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <clipPath id="b8FiberBarClip">
          <rect
            x={122}
            y={748}
            width={Math.max(1, fiberBarWidth)}
            height={78}
            rx={39}
          />
        </clipPath>
      </defs>

      {/* ================================================================
          TOP TIER: THOUSANDS OF SATELLITES IN OPEN ORBIT (< 1% CAPACITY)
      ================================================================ */}
      <g
        transform={`translate(0, ${interpolate(topCardEnter, [0, 1], [-80, 0])})`}
        opacity={clamp(topCardEnter, 0, 1)}
      >
        {/* Curved Kurzgesagt orbital trajectory arc (no boxy card!) */}
        <path
          d="M 40 278 Q 540 120 1040 278"
          fill="none"
          stroke="rgba(251, 146, 60, 0.42)"
          strokeWidth={4}
          strokeDasharray="14 16"
        />
        <path
          d="M 70 302 Q 540 165 1010 302"
          fill="none"
          stroke="rgba(196, 181, 253, 0.2)"
          strokeWidth={3}
        />

        {/* Cluster of mini vector satellites */}
        {MINI_SATELLITES.map((s) => {
          const bob = Math.sin(localFrame * 0.14 + s.id * 1.3) * 6;
          return (
            <g
              key={s.id}
              transform={`translate(${s.x}, ${s.y + bob}) scale(${s.scale}) rotate(${s.rot})`}
            >
              <rect x={-48} y={-10} width={30} height={20} rx={3} fill="#3B82F6" />
              <rect x={18} y={-10} width={30} height={20} rx={3} fill="#3B82F6" />
              <rect x={-16} y={-16} width={32} height={32} rx={6} fill="#F59E0B" />
              <circle cx={0} cy={0} r={5} fill="#0F172A" />
            </g>
          );
        })}

        {/* Row Title + Stuttering Orange Badge */}
        <text
          x={950}
          y={334}
          direction="rtl"
          textAnchor="start"
          fill="#F8FAFC"
          fontSize={36}
          fontWeight={900}
        >
          هزاران ماهواره در فضا
        </text>
        <g transform="translate(262, 322)">
          <rect
            x={-140}
            y={-28}
            width={280}
            height={56}
            rx={28}
            fill="#F97316"
          />
          <text
            x={0}
            y={10}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={29}
            fontWeight={900}
          >
            کمتر از ۱٪ ظرفیت
          </text>
        </g>

        {/* Progress Track + Tiny Stuttering Orange Bar */}
        <rect
          x={122}
          y={374}
          width={trackW}
          height={64}
          rx={32}
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(251, 146, 60, 0.45)"
          strokeWidth={3.5}
        />
        <rect
          x={122}
          y={374}
          width={satBarWidth}
          height={64}
          rx={32}
          fill="url(#b8SatBar)"
        />
        {/* Stutter sparks at tip of tiny bar */}
        <circle
          cx={122 + satBarWidth}
          cy={406}
          r={7 + 3 * Math.sin(localFrame * 1.9)}
          fill="#FED7AA"
          opacity={0.85}
        />
      </g>

      {/* Stylized Kurzgesagt VS Divider Horizon Wave */}
      <path
        d="M -20 510 Q 270 478 540 510 T 1100 510"
        fill="none"
        stroke="rgba(196, 181, 253, 0.28)"
        strokeWidth={3}
        strokeDasharray="12 16"
      />

      {/* ================================================================
          BOTTOM TIER: SINGLE UNDERSEA FIBER CABLE — OPEN ENERGY BEAM (99%)
      ================================================================ */}
      <g
        transform={`translate(0, ${interpolate(bottomCardEnter, [0, 1], [110, 0])})`}
        opacity={clamp(bottomCardEnter, 0, 1)}
      >
        {/* Luminous cyan-teal energy aura behind fiber tier (replaces boxy card!) */}
        <ellipse
          cx={CENTER_X}
          cy={760}
          rx={490}
          ry={215}
          fill="#06B6D4"
          opacity={0.18}
        />
        <ellipse
          cx={CENTER_X}
          cy={760}
          rx={490}
          ry={215}
          fill="url(#p2StippleLight)"
          opacity={0.42}
        />

        {/* Single Glowing Fiber Cable Graphic */}
        <g transform="translate(540, 620)">
          <rect x={-440} y={-20} width={880} height={40} rx={20} fill="#082F49" stroke="#22D3EE" strokeWidth={3} />
          <rect x={-425} y={-10} width={850} height={20} rx={10} fill="#22D3EE" />
          <line
            x1={-370}
            y1={0}
            x2={370}
            y2={0}
            stroke="#ECFEFF"
            strokeWidth={6}
            strokeDasharray="36 52"
            strokeDashoffset={-localFrame * 18}
            strokeLinecap="round"
          />
          {/* Left & Right Brass Cable Caps */}
          <rect x={-404} y={-24} width={44} height={48} rx={10} fill="#F59E0B" />
          <rect x={360} y={-24} width={44} height={48} rx={10} fill="#F59E0B" />
        </g>

        {/* Row Title + Massive Neon Badge */}
        <text
          x={950}
          y={712}
          direction="rtl"
          textAnchor="start"
          fill="#FFFFFF"
          fontSize={36}
          fontWeight={900}
        >
          فقط یک کابل زیردریایی
        </text>
        <g transform="translate(262, 698)">
          <rect
            x={-140}
            y={-30}
            width={280}
            height={60}
            rx={30}
            fill="#10B981"
          />
          <text
            x={0}
            y={11}
            textAnchor="middle"
            fill="#04261C"
            fontSize={31}
            fontWeight={900}
          >
            {toPersianDigits(fiberPct)}٪ ظرفیت دنیا
          </text>
        </g>

        {/* Full-Width Blasting Neon-Cyan/Green Bandwidth Bar */}
        <rect
          x={122}
          y={748}
          width={trackW}
          height={78}
          rx={39}
          fill="#061428"
          stroke="rgba(34, 211, 238, 0.4)"
          strokeWidth={3}
        />
        <rect
          x={122}
          y={748}
          width={fiberBarWidth}
          height={78}
          rx={39}
          fill="url(#b8FiberBar)"
        />
        {/* Animated Diagonal Light Gleam sweeping across bar */}
        <g clipPath="url(#b8FiberBarClip)">
          <polygon
            points={`${122 + gleamX},740 ${186 + gleamX},740 ${136 + gleamX},834 ${72 + gleamX},834`}
            fill="#FFFFFF"
            opacity={0.42}
          />
        </g>

        {/* Impact flare when bar reaches full width */}
        {fiberBlast > 0.85 ? (
          <circle
            cx={122 + trackW - 22}
            cy={787}
            r={interpolate(fiberBlast, [0.85, 1], [12, 58])}
            fill="#A7F3D0"
            opacity={interpolate(fiberBlast, [0.85, 1], [0.85, 0])}
          />
        ) : null}

        {/* Crisp sub-caption */}
        <text
          x={CENTER_X}
          y={892}
          textAnchor="middle"
          fill="#67E8F9"
          fontSize={28}
          fontWeight={800}
        >
          سرعت نور در فیبر نوری · صدها ترابیت در ثانیه
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 9 (local 450 - 630f | global 1020 - 1200f):
   Warning Crimson BG -> Floating Social/Chat/Video UI Cards Spin -> Freeze & Crack
============================================================================ */

interface SmallPadlockProps {
  cx: number;
  cy: number;
  pop: number;
}

const MiniPadlock: React.FC<SmallPadlockProps> = ({ cx, cy, pop }) => {
  if (pop <= 0.01) {
    return null;
  }
  const s = interpolate(pop, [0, 1], [0.1, 1]);
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
      <circle
        cx={0}
        cy={0}
        r={54}
        fill="#0F172A"
        stroke="#FB7185"
        strokeWidth={6}
      />
      <path
        d="M -18 -6 L -18 -20 A 18 18 0 0 1 18 -20 L 18 -6"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={9}
        strokeLinecap="round"
      />
      <rect x={-26} y={-8} width={52} height={42} rx={10} fill="#EF4444" />
      <circle cx={0} cy={10} r={6} fill="#450A0A" />
      <rect x={-3} y={13} width={6} height={12} rx={2} fill="#450A0A" />
    </g>
  );
};

const Beat9SocialAppsCrack: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const FREEZE_FRAME = 48;

  const card1Enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });
  const card2Enter = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });
  const card3Enter = spring({
    frame: Math.max(0, localFrame - 16),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });

  const isFrozen = localFrame >= FREEZE_FRAME;
  const sinceFreeze = Math.max(0, localFrame - FREEZE_FRAME);

  const crackReveal = isFrozen
    ? spring({
        frame: sinceFreeze,
        fps,
        config: { damping: 14, stiffness: 260, mass: 0.7 },
      })
    : 0;

  const lock1Pop = isFrozen
    ? spring({
        frame: Math.max(0, sinceFreeze - 6),
        fps,
        config: { damping: 12, stiffness: 240, mass: 0.7 },
      })
    : 0;
  const lock2Pop = isFrozen
    ? spring({
        frame: Math.max(0, sinceFreeze - 14),
        fps,
        config: { damping: 12, stiffness: 240, mass: 0.7 },
      })
    : 0;
  const lock3Pop = isFrozen
    ? spring({
        frame: Math.max(0, sinceFreeze - 22),
        fps,
        config: { damping: 12, stiffness: 240, mass: 0.7 },
      })
    : 0;

  const exit = interpolate(localFrame, [166, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brief impact shake on freeze
  const freezeShakeDecay =
    isFrozen && sinceFreeze < 16
      ? Math.exp(-sinceFreeze * 0.22) * (1 - sinceFreeze / 16)
      : 0;
  const shakeX = Math.sin(sinceFreeze * 3.4) * 16 * freezeShakeDecay;
  const shakeY = Math.cos(sinceFreeze * 2.9) * 12 * freezeShakeDecay;

  const spinAngle = isFrozen ? FREEZE_FRAME * 12 : localFrame * 12;
  const loaderOpacity = isFrozen
    ? interpolate(sinceFreeze, [0, 8], [1, 0], { extrapolateRight: 'clamp' })
    : 1;

  const dimAmount = isFrozen
    ? interpolate(sinceFreeze, [0, 14], [1, 0.36], {
        extrapolateRight: 'clamp',
      })
    : 1;

  const drift1 = isFrozen ? 0 : Math.sin(localFrame * 0.11) * 12;
  const drift2 = isFrozen ? 0 : Math.cos(localFrame * 0.12 + 1) * 12;
  const drift3 = isFrozen ? 0 : Math.sin(localFrame * 0.1 + 2.4) * 12;

  const crackDash = (len: number) => len * (1 - clamp(crackReveal, 0, 1));
  const beamDashOffset = -localFrame * 8;

  const CITY_TOWERS = [
    { x: -10, w: 92, h: 290 },
    { x: 92, w: 78, h: 220 },
    { x: 184, w: 105, h: 355 },
    { x: 304, w: 86, h: 260 },
    { x: 405, w: 118, h: 390 },
    { x: 538, w: 82, h: 255 },
    { x: 634, w: 114, h: 370 },
    { x: 762, w: 90, h: 280 },
    { x: 868, w: 106, h: 340 },
    { x: 988, w: 110, h: 260 },
  ];

  return (
    <g
      opacity={clamp(exit, 0, 1)}
      transform={`translate(${shakeX}, ${shakeY})`}
    >
      <defs>
        <radialGradient id="b9SignalAura" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#881337" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#881337" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b9CityGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C0519" />
          <stop offset="100%" stopColor="#1B030C" />
        </linearGradient>
      </defs>

      {/* Atmospheric Crimson Kurzgesagt Nebula + Concentric Signal Rings */}
      <KurzgesagtNebula localFrame={localFrame} opacity={0.55} tintShift="crimson" />
      <circle cx={CENTER_X} cy={500} r={490} fill="url(#b9SignalAura)" />
      {[210, 325, 445].map((r, i) => (
        <circle
          key={`b9-ring-${r}`}
          cx={CENTER_X}
          cy={500}
          r={r}
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#FDE68A'}
          strokeWidth={3}
          strokeDasharray={i === 1 ? '12 18' : '18 22'}
          opacity={isFrozen ? 0.18 : 0.34}
        />
      ))}

      {/* Full-Bleed Stylized Kurzgesagt City Skyline at Bottom (lights go dark on freeze) */}
      <g>
        {CITY_TOWERS.map((t, idx) => {
          const topY = 1090 - t.h;
          const lit = !isFrozen || (idx % 3 === 0 && sinceFreeze < 10);
          return (
            <g key={`b9-tower-${idx}`}>
              <rect
                x={t.x}
                y={topY}
                width={t.w}
                height={t.h + 520}
                rx={10}
                fill="url(#b9CityGrad)"
                opacity={0.86}
              />
              {/* Hue-shifted crimson rim light on left edge of tower */}
              <rect
                x={t.x}
                y={topY}
                width={8}
                height={t.h}
                rx={4}
                fill="#FB7185"
                opacity={0.22}
              />
              {/* Tiny glowing city windows */}
              {[0, 1, 2, 3].map((row) => (
                <g key={`win-${idx}-${row}`}>
                  <rect
                    x={t.x + 18}
                    y={topY + 26 + row * 36}
                    width={16}
                    height={16}
                    rx={3}
                    fill={lit ? '#FDE68A' : '#3F0A1B'}
                    opacity={lit ? 0.65 : 0.4}
                  />
                  <rect
                    x={t.x + t.w - 34}
                    y={topY + 26 + row * 36}
                    width={16}
                    height={16}
                    rx={3}
                    fill={lit && (idx + row) % 2 === 0 ? '#7DD3FC' : '#3F0A1B'}
                    opacity={lit ? 0.55 : 0.35}
                  />
                </g>
              ))}
            </g>
          );
        })}
        <rect
          x={-40}
          y={840}
          width={STAGE_W + 80}
          height={760}
          fill="url(#p2StippleDark)"
          opacity={0.5}
        />
      </g>

      {/* Glowing Connecting Signal Beams Between Social Orbs (snap when frozen) */}
      <g opacity={isFrozen ? 0.25 : 0.85}>
        <path
          d="M 730 275 Q 520 340 315 485"
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#38BDF8'}
          strokeWidth={6}
          strokeDasharray="16 14"
          strokeDashoffset={isFrozen ? 0 : beamDashOffset}
          strokeLinecap="round"
        />
        <path
          d="M 315 485 Q 515 620 715 715"
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#2DD4BF'}
          strokeWidth={6}
          strokeDasharray="16 14"
          strokeDashoffset={isFrozen ? 0 : beamDashOffset}
          strokeLinecap="round"
        />
        <path
          d="M 730 275 Q 845 500 715 715"
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#FBBF24'}
          strokeWidth={6}
          strokeDasharray="16 14"
          strokeDashoffset={isFrozen ? 0 : beamDashOffset}
          strokeLinecap="round"
        />
      </g>

      {/* ================================================================
          ORB 1 (TOP-RIGHT): SOCIAL PHOTO / HEART MEDALLION
      ================================================================ */}
      <g
        transform={`translate(730, ${275 + drift1 + interpolate(card1Enter, [0, 1], [150, 0])}) scale(${interpolate(card1Enter, [0, 1], [0.62, 1])})`}
        opacity={clamp(card1Enter, 0, 1)}
      >
        {/* Outer glowing orbit ring */}
        <circle
          cx={0}
          cy={0}
          r={164}
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#F472B6'}
          strokeWidth={4}
          strokeDasharray="12 12"
          opacity={0.62}
        />
        {/* Drop shadow + main vibrant coral-magenta disc */}
        <circle cx={8} cy={12} r={142} fill="#2A0410" opacity={0.45} />
        <circle cx={0} cy={0} r={142} fill="#DB2777" />
        {/* 45-degree Kurzgesagt diagonal cel-shadow half */}
        <path
          d="M 100 -100 A 142 142 0 0 1 -100 100 Z"
          fill="#9D174D"
          opacity={0.72}
        />
        <circle cx={0} cy={0} r={142} fill="url(#p2StippleLight)" opacity={0.45} />
        {/* Crisp top-left rim light */}
        <path
          d="M -112 -74 A 136 136 0 0 1 74 -112"
          fill="none"
          stroke="#FBCFE8"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.8}
        />

        {/* Stylized Camera / Photo Emblem */}
        <g opacity={dimAmount}>
          <rect
            x={-66}
            y={-56}
            width={132}
            height={112}
            rx={32}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={12}
          />
          <circle
            cx={0}
            cy={0}
            r={30}
            fill="#FDE047"
            stroke="#FFFFFF"
            strokeWidth={10}
          />
          <circle cx={42} cy={-34} r={8} fill="#FFFFFF" />
        </g>

        {loaderOpacity > 0.01 ? (
          <g transform={`rotate(${spinAngle})`} opacity={loaderOpacity}>
            <circle
              cx={0}
              cy={0}
              r={72}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={10}
              strokeDasharray="110 220"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {isFrozen ? (
          <g>
            <path
              d="M -112 -84 L -26 -18 L 32 14 L 108 88"
              fill="none"
              stroke="#FFE4E6"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={380}
              strokeDashoffset={crackDash(380)}
            />
            <path
              d="M -26 -18 L -84 62"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={140}
              strokeDashoffset={crackDash(140)}
            />
          </g>
        ) : null}

        <MiniPadlock cx={0} cy={4} pop={lock1Pop} />
      </g>

      {/* ================================================================
          ORB 2 (MIDDLE-LEFT): MESSENGER CHAT MEDALLION
      ================================================================ */}
      <g
        transform={`translate(315, ${485 + drift2 + interpolate(card2Enter, [0, 1], [150, 0])}) scale(${interpolate(card2Enter, [0, 1], [0.62, 1])})`}
        opacity={clamp(card2Enter, 0, 1)}
      >
        <circle
          cx={0}
          cy={0}
          r={168}
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#34D399'}
          strokeWidth={4}
          strokeDasharray="12 12"
          opacity={0.62}
        />
        <circle cx={8} cy={12} r={146} fill="#2A0410" opacity={0.45} />
        <circle cx={0} cy={0} r={146} fill="#10B981" />
        <path
          d="M 103 -103 A 146 146 0 0 1 -103 103 Z"
          fill="#047857"
          opacity={0.74}
        />
        <circle cx={0} cy={0} r={146} fill="url(#p2StippleLight)" opacity={0.42} />
        <path
          d="M -116 -76 A 140 140 0 0 1 76 -116"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.85}
        />

        {/* Bold Chat Speech Bubble Emblem */}
        <g opacity={dimAmount}>
          <path
            d="M -68 -48 L 68 -48 C 82 -48 92 -38 92 -24 L 92 26 C 92 40 82 50 68 50 L -18 50 L -56 80 L -48 50 L -68 50 C -82 50 -92 40 -92 26 L -92 -24 C -92 -38 -82 -48 -68 -48 Z"
            fill="#FFFFFF"
          />
          <circle cx={-34} cy={2} r={12} fill="#047857" />
          <circle cx={0} cy={2} r={12} fill="#047857" />
          <circle cx={34} cy={2} r={12} fill="#047857" />
        </g>

        {loaderOpacity > 0.01 ? (
          <g transform={`rotate(${-spinAngle})`} opacity={loaderOpacity}>
            <circle
              cx={0}
              cy={0}
              r={76}
              fill="none"
              stroke="#ECFDF5"
              strokeWidth={10}
              strokeDasharray="115 225"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {isFrozen ? (
          <g>
            <path
              d="M 108 -96 L 28 -16 L -34 22 L -114 96"
              fill="none"
              stroke="#FFE4E6"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={380}
              strokeDashoffset={crackDash(380)}
            />
            <path
              d="M 28 -16 L 96 42"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={140}
              strokeDashoffset={crackDash(140)}
            />
          </g>
        ) : null}

        <MiniPadlock cx={0} cy={0} pop={lock2Pop} />
      </g>

      {/* ================================================================
          ORB 3 (BOTTOM-RIGHT): VIDEO STREAMING MEDALLION
      ================================================================ */}
      <g
        transform={`translate(715, ${715 + drift3 + interpolate(card3Enter, [0, 1], [150, 0])}) scale(${interpolate(card3Enter, [0, 1], [0.62, 1])})`}
        opacity={clamp(card3Enter, 0, 1)}
      >
        <circle
          cx={0}
          cy={0}
          r={156}
          fill="none"
          stroke={isFrozen ? '#FDA4AF' : '#FBBF24'}
          strokeWidth={4}
          strokeDasharray="12 12"
          opacity={0.62}
        />
        <circle cx={8} cy={12} r={134} fill="#2A0410" opacity={0.45} />
        <circle cx={0} cy={0} r={134} fill="#F59E0B" />
        <path
          d="M 95 -95 A 134 134 0 0 1 -95 95 Z"
          fill="#B45309"
          opacity={0.72}
        />
        <circle cx={0} cy={0} r={134} fill="url(#p2StippleLight)" opacity={0.42} />
        <path
          d="M -104 -70 A 128 128 0 0 1 70 -104"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.88}
        />

        {/* Play Triangle Emblem */}
        <g opacity={dimAmount}>
          <polygon points="-32,-52 56,0 -32,52" fill="#FFFFFF" />
        </g>

        {loaderOpacity > 0.01 ? (
          <g transform={`rotate(${spinAngle})`} opacity={loaderOpacity}>
            <circle
              cx={0}
              cy={0}
              r={70}
              fill="none"
              stroke="#FEF9C3"
              strokeWidth={10}
              strokeDasharray="108 215"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {isFrozen ? (
          <g>
            <path
              d="M -102 82 L -20 12 L 42 -26 L 106 -84"
              fill="none"
              stroke="#FFE4E6"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={360}
              strokeDashoffset={crackDash(360)}
            />
          </g>
        ) : null}

        <MiniPadlock cx={0} cy={0} pop={lock3Pop} />
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 10 (local 630 - 780f | global 1200 - 1350f):
   Transparent Glowing Pipe of Gold Coins/$ -> Red Blockade + $10T Counter Slam
============================================================================ */

interface CoinSpec {
  id: number;
  offset: number;
  laneY: number;
  isDollar: boolean;
  scale: number;
}

const PIPE_COINS: CoinSpec[] = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  offset: i * 68,
  laneY: ((i % 3) - 1) * 34,
  isDollar: i % 3 === 1,
  scale: 0.88 + (i % 3) * 0.09,
}));

const Beat10TrillionPipe: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const BLOCK_FRAME = 26; // Barrier slams shut shortly after beat entry

  // Impact shake right at localFrame = 0 (global 1200f, synced to `boom` SFX!)
  const boomDecay =
    localFrame < 22 ? Math.exp(-localFrame * 0.19) * (1 - localFrame / 22) : 0;
  const boomShakeX = Math.sin(localFrame * 3.2) * 20 * boomDecay;
  const boomShakeY = Math.cos(localFrame * 2.8) * 16 * boomDecay;

  // Counter slams in immediately at localFrame 0
  const counterSlam = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.78 },
  });

  // Smooth camera pan across the pipeline
  const pipePan = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 90, mass: 1.0 },
  });

  // Hydraulic red blockade barrier slams down at BLOCK_FRAME
  const isBlocked = localFrame >= BLOCK_FRAME;
  const sinceBlock = Math.max(0, localFrame - BLOCK_FRAME);
  const barrierSlam = isBlocked
    ? spring({
        frame: sinceBlock,
        fps,
        config: { damping: 12, stiffness: 280, mass: 0.72 },
      })
    : 0;

  // Secondary micro-shake when blockade hits the pipe
  const blockShakeDecay =
    isBlocked && sinceBlock < 14
      ? Math.exp(-sinceBlock * 0.25) * (1 - sinceBlock / 14)
      : 0;
  const blockShakeY = Math.sin(sinceBlock * 3.6) * 14 * blockShakeDecay;

  const exit = interpolate(localFrame, [138, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated count-up 1 -> 10 trillion
  const counterVal = Math.max(
    1,
    Math.min(10, Math.round(interpolate(counterSlam, [0, 0.92], [1, 10], { extrapolateRight: 'clamp' })))
  );

  const pipeY = 690;
  const barrierX = 685;
  const barrierDropY = interpolate(barrierSlam, [0, 1], [-270, 0]);
  const panShiftX = interpolate(pipePan, [0, 1], [-110, 0]);

  return (
    <g
      opacity={clamp(exit, 0, 1)}
      transform={`translate(${boomShakeX}, ${boomShakeY + blockShakeY})`}
    >
      <defs>
        <linearGradient id="b10GlassPipe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.46" />
          <stop offset="35%" stopColor="#38BDF8" stopOpacity="0.16" />
          <stop offset="80%" stopColor="#0F172A" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="b10GoldCoin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id="b10Barrier" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF3B5C" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <clipPath id="b10PipeClip">
          <rect x={-40} y={pipeY - 96} width={STAGE_W + 80} height={192} />
        </clipPath>
      </defs>

      {/* ================================================================
          KURZGESAGT GOLDEN VAULT SUNBURST + FLOATING HERO TYPOGRAPHY (NO UI BOX!)
      ================================================================ */}
      {/* Stylized Financial District Vault / Bank Silhouette rising behind conduit */}
      <g opacity={0.34}>
        <polygon points="540,-120 260,640 820,640" fill="#FDE047" opacity={0.22} />
        <polygon points="540,-120 40,640 1040,640" fill="#FACC15" opacity={0.1} />
        {/* Classical Central Bank Pediment + Columns Silhouette */}
        <polygon points="270,390 540,260 810,390" fill="#4C0519" />
        {[310, 405, 500, 595, 690].map((colX) => (
          <rect
            key={`bank-col-${colX}`}
            x={colX}
            y={395}
            width={46}
            height={210}
            rx={8}
            fill="#4C0519"
          />
        ))}
      </g>

      <g
        transform={`translate(${CENTER_X}, ${295}) scale(${interpolate(counterSlam, [0, 1], [1.75, 1])})`}
        opacity={clamp(counterSlam * 1.4, 0, 1)}
      >
        {/* Radiant circular Kurzgesagt golden stipple aura behind floating headline */}
        <circle cx={0} cy={-8} r={240} fill="#FACC15" opacity={0.14} />
        <circle
          cx={0}
          cy={-8}
          r={205}
          fill="none"
          stroke="#FDE047"
          strokeWidth={3}
          strokeDasharray="12 16"
          opacity={0.42}
        />
        <circle cx={0} cy={-8} r={195} fill="url(#p2StippleWarm)" opacity={0.7} />

        {/* Shadowed Giant Floating Persian Counter (Zero rectangular box!) */}
        <text
          x={0}
          y={4}
          textAnchor="middle"
          fill="#2E0312"
          fontSize={96}
          fontWeight={900}
          opacity={0.62}
        >
          {toPersianDigits(counterVal)} تریلیون دلار
        </text>
        <text
          x={0}
          y={-4}
          textAnchor="middle"
          fill="#FEF08A"
          fontSize={96}
          fontWeight={900}
        >
          {toPersianDigits(counterVal)} تریلیون دلار
        </text>

        {/* Sub-badge: $10T روزانه */}
        <g transform="translate(0, 72)">
          <rect
            x={-174}
            y={-28}
            width={348}
            height={58}
            rx={29}
            fill="#FACC15"
            stroke="#FEF9C3"
            strokeWidth={3}
          />
          <text
            x={0}
            y={12}
            textAnchor="middle"
            fill="#2E0312"
            fontSize={33}
            fontWeight={900}
          >
            $10T روزانه
          </text>
        </g>
      </g>

      {/* ================================================================
          TRANSPARENT GLOWING PIPE WITH FLOWING GOLD COINS & BLOCKADE
      ================================================================ */}
      <g transform={`translate(${panShiftX}, 0)`}>
        {/* Pipe inner dark channel */}
        <rect
          x={-60}
          y={pipeY - 96}
          width={STAGE_W + 240}
          height={192}
          fill="#091326"
          opacity={0.78}
        />

        {/* Flowing -> Backing-Up Gold Coins & $ Symbols inside pipe */}
        <g clipPath="url(#b10PipeClip)">
          {PIPE_COINS.map((coin, idx) => {
            const freeX = ((localFrame * 14 + coin.offset) % 1240) - 120;

            let cx = freeX;
            let cy = pipeY + coin.laneY;
            let rot = localFrame * 4 + idx * 24;

            if (isBlocked) {
              // Coins already past the barrier keep flowing off-screen to the right
              const posAtBlock = ((BLOCK_FRAME * 14 + coin.offset) % 1240) - 120;
              if (posAtBlock > barrierX + 46) {
                cx = posAtBlock + sinceBlock * 14;
              } else {
                // Coins on the left hit the blockade and pile up densely behind barrierX!
                const stackSlot = idx % 12;
                const col = Math.floor(stackSlot / 3);
                const row = (stackSlot % 3) - 1;
                const targetX = barrierX - 66 - col * 62;
                const approach = clamp(sinceBlock / 22, 0, 1);
                const eased = 1 - Math.pow(1 - approach, 3);
                const jamX =
                  Math.min(posAtBlock + sinceBlock * 11, targetX);
                cx =
                  jamX * (1 - eased) +
                  targetX * eased +
                  Math.sin(sinceBlock * 1.4 + idx) * 4;
                cy =
                  pipeY +
                  row * 44 +
                  Math.cos(sinceBlock * 1.7 + idx) * 3;
                rot = Math.sin(sinceBlock * 0.6 + idx) * 14;
              }
            }

            return (
              <g
                key={coin.id}
                transform={`translate(${cx}, ${cy}) scale(${coin.scale}) rotate(${rot})`}
              >
                {coin.isDollar ? (
                  <g>
                    <circle
                      cx={0}
                      cy={0}
                      r={30}
                      fill="#0F172A"
                      stroke="#FACC15"
                      strokeWidth={5}
                    />
                    <text
                      x={0}
                      y={13}
                      textAnchor="middle"
                      fill="#FDE047"
                      fontSize={38}
                      fontWeight={900}
                    >
                      $
                    </text>
                  </g>
                ) : (
                  <g>
                    <circle
                      cx={0}
                      cy={0}
                      r={28}
                      fill="url(#b10GoldCoin)"
                      stroke="#FEF9C3"
                      strokeWidth={4}
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={19}
                      fill="none"
                      stroke="#A16207"
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                    />
                    <text
                      x={0}
                      y={10}
                      textAnchor="middle"
                      fill="#713F12"
                      fontSize={28}
                      fontWeight={900}
                    >
                      $
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* Transparent Glass Pipe Casing & Specular Highlights */}
        <rect
          x={-60}
          y={pipeY - 96}
          width={STAGE_W + 240}
          height={192}
          fill="url(#b10GlassPipe)"
        />
        {/* Top & bottom glass tube rims */}
        <line
          x1={-60}
          y1={pipeY - 96}
          x2={STAGE_W + 180}
          y2={pipeY - 96}
          stroke="#BAE6FD"
          strokeWidth={8}
        />
        <line
          x1={-60}
          y1={pipeY - 68}
          x2={STAGE_W + 180}
          y2={pipeY - 68}
          stroke="#FFFFFF"
          strokeWidth={10}
          opacity={0.32}
        />
        <line
          x1={-60}
          y1={pipeY + 96}
          x2={STAGE_W + 180}
          y2={pipeY + 96}
          stroke="#7DD3FC"
          strokeWidth={8}
        />

        {/* Metallic End Flanges */}
        <rect x={85} y={pipeY - 114} width={34} height={228} rx={10} fill="#1E293B" stroke="#64748B" strokeWidth={4} />
        <rect x={960} y={pipeY - 114} width={34} height={228} rx={10} fill="#1E293B" stroke="#64748B" strokeWidth={4} />

        {/* HEAVY RED BLOCKADE BARRIER SLAMMING ACROSS PIPE */}
        {isBlocked ? (
          <g transform={`translate(${barrierX}, ${pipeY + barrierDropY})`}>
            {/* Impact flash ring on barrier arrival */}
            <circle
              cx={0}
              cy={0}
              r={interpolate(sinceBlock, [0, 16], [24, 175], {
                extrapolateRight: 'clamp',
              })}
              fill="none"
              stroke="#FEF08A"
              strokeWidth={8}
              opacity={interpolate(sinceBlock, [0, 16], [0.9, 0], {
                extrapolateRight: 'clamp',
              })}
            />

            {/* Main Red Hydraulic Gate */}
            <rect
              x={-28}
              y={-136}
              width={56}
              height={272}
              rx={16}
              fill="url(#b10Barrier)"
              stroke="#FECACA"
              strokeWidth={6}
            />
            {/* Hazard diagonal stripes */}
            {[-92, -46, 0, 46, 92].map((sy) => (
              <line
                key={`hz-${sy}`}
                x1={-20}
                y1={sy - 14}
                x2={20}
                y2={sy + 14}
                stroke="#0F172A"
                strokeWidth={12}
                opacity={0.42}
              />
            ))}
            {/* Flashing top warning beacon */}
            <circle
              cx={0}
              cy={-158}
              r={24}
              fill={sinceBlock % 10 < 5 ? '#FEF08A' : '#EF4444'}
              stroke="#FFFFFF"
              strokeWidth={4}
            />
            {/* Blocked label pill */}
            <g transform="translate(0, 174)">
              <rect
                x={-110}
                y={-26}
                width={220}
                height={52}
                rx={26}
                fill="#0F172A"
                stroke="#EF4444"
                strokeWidth={4}
              />
              <text
                x={0}
                y={9}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={27}
                fontWeight={900}
              >
                مسدود شد!
              </text>
            </g>
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ============================================================================
   MAIN PART 2 SCENE DIRECTOR (local 0 - 780f | global 570 - 1350f)
============================================================================ */

export const Part2_Beats6to10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={stageWrapperStyle}>
      <svg
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        style={svgFillStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <KurzgesagtPatterns prefix="p2" />

        {/* Beat 6: local 0 - 180f (global 570 - 750f) */}
        {frame >= 0 && frame < 180 ? (
          <Beat6SatelliteOverload localFrame={frame} fps={fps} />
        ) : null}

        {/* Beat 7: local 180 - 330f (global 750 - 900f) */}
        {frame >= 180 && frame < 330 ? (
          <Beat7CrossSectionVsHose localFrame={frame - 180} fps={fps} />
        ) : null}

        {/* Beat 8: local 330 - 450f (global 900 - 1020f) */}
        {frame >= 330 && frame < 450 ? (
          <Beat8BandwidthChart localFrame={frame - 330} fps={fps} />
        ) : null}

        {/* Beat 9: local 450 - 630f (global 1020 - 1200f) */}
        {frame >= 450 && frame < 630 ? (
          <Beat9SocialAppsCrack localFrame={frame - 450} fps={fps} />
        ) : null}

        {/* Beat 10: local 630 - 780f (global 1200 - 1350f) */}
        {frame >= 630 && frame < 780 ? (
          <Beat10TrillionPipe localFrame={frame - 630} fps={fps} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
