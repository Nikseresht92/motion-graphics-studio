import React from 'react';
import { seededRandom } from '../../engine';

/**
 * Shared Kurzgesagt-style SVG stipple / halftone patterns and cosmic atmospheric layers
 * tailored for ReelCapacitiveTouchV2 (zero bird characters, hue-shifted shadows).
 */
export const KurzgesagtV2Patterns: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    <pattern
      id={`${prefix}StippleDark`}
      width="18"
      height="18"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="4" cy="4" r="2.3" fill="#0D0829" opacity="0.34" />
      <circle cx="13" cy="12" r="1.7" fill="#1E1B4B" opacity="0.26" />
      <circle cx="14" cy="4" r="1.1" fill="#0D0829" opacity="0.18" />
      <circle cx="5" cy="14" r="1.2" fill="#1E1B4B" opacity="0.2" />
    </pattern>

    <pattern
      id={`${prefix}StippleLight`}
      width="20"
      height="20"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="5" cy="6" r="1.9" fill="#FFFFFF" opacity="0.26" />
      <circle cx="15" cy="14" r="1.4" fill="#E0F2FE" opacity="0.18" />
      <circle cx="14" cy="5" r="0.95" fill="#FFFFFF" opacity="0.14" />
    </pattern>

    <pattern
      id={`${prefix}StippleWarm`}
      width="22"
      height="22"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="6" cy="6" r="2.1" fill="#FEF08A" opacity="0.2" />
      <circle cx="16" cy="15" r="1.6" fill="#9A3412" opacity="0.24" />
      <circle cx="16" cy="5" r="1" fill="#FDE68A" opacity="0.14" />
    </pattern>

    <pattern
      id={`${prefix}StippleCyan`}
      width="20"
      height="20"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="5" cy="5" r="2" fill="#38BDF8" opacity="0.24" />
      <circle cx="15" cy="13" r="1.4" fill="#67E8F9" opacity="0.18" />
      <circle cx="13" cy="4" r="1" fill="#BAE6FD" opacity="0.14" />
    </pattern>
  </defs>
);

interface NebulaRibbon {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  opacity: number;
  speed: number;
}

const V2_NEBULA_RIBBONS: NebulaRibbon[] = [
  { x: -110, y: -300, w: 540, h: 112, color: '#7C3AED', opacity: 0.22, speed: 0.44 },
  { x: 200, y: -220, w: 450, h: 84, color: '#EC4899', opacity: 0.16, speed: -0.34 },
  { x: 520, y: -340, w: 620, h: 126, color: '#6366F1', opacity: 0.2, speed: 0.3 },
  { x: -90, y: 90, w: 470, h: 90, color: '#06B6D4', opacity: 0.16, speed: 0.4 },
  { x: 560, y: 165, w: 580, h: 108, color: '#DB2777', opacity: 0.15, speed: -0.38 },
  { x: 110, y: 440, w: 620, h: 118, color: '#4F46E5', opacity: 0.17, speed: 0.32 },
  { x: 630, y: 640, w: 510, h: 96, color: '#0EA5E9', opacity: 0.15, speed: -0.42 },
  { x: -95, y: 760, w: 530, h: 102, color: '#9333EA', opacity: 0.17, speed: 0.36 },
];

export const KurzgesagtV2Nebula: React.FC<{
  localFrame: number;
  opacity?: number;
  tint?: 'violet' | 'crimson' | 'cyan' | 'emerald';
}> = ({ localFrame, opacity = 1, tint = 'violet' }) => {
  const paletteOverride =
    tint === 'crimson'
      ? ['#FB7185', '#F43F5E', '#BE123C', '#F59E0B']
      : tint === 'cyan'
        ? ['#0EA5E9', '#22D3EE', '#6366F1', '#2DD4BF']
        : tint === 'emerald'
          ? ['#10B981', '#2DD4BF', '#0EA5E9', '#FACC15']
          : null;

  return (
    <g opacity={opacity}>
      {V2_NEBULA_RIBBONS.map((r, i) => {
        const dx = Math.sin(localFrame * 0.016 + i * 1.4) * 26 * r.speed;
        const fill = paletteOverride
          ? paletteOverride[i % paletteOverride.length]
          : r.color;
        return (
          <rect
            key={`v2-neb-${i}`}
            x={r.x + dx}
            y={r.y}
            width={r.w}
            height={r.h}
            rx={r.h / 2}
            fill={fill}
            opacity={r.opacity}
          />
        );
      })}
    </g>
  );
};

interface StarPoint {
  x: number;
  y: number;
  r: number;
  isDiamond: boolean;
  color: string;
  phase: number;
}

const STAR_COLORS = ['#FFFFFF', '#FEF08A', '#BAE6FD', '#FBCFE8'];

const V2_STARS: StarPoint[] = Array.from({ length: 30 }, (_, i) => ({
  x: 35 + seededRandom(5011 + i * 19) * 1010,
  y: -360 + seededRandom(5107 + i * 29) * 1540,
  r: 2.4 + seededRandom(5209 + i * 13) * 5.0,
  isDiamond: i % 4 === 0,
  color: STAR_COLORS[i % STAR_COLORS.length],
  phase: seededRandom(5303 + i * 11) * Math.PI * 2,
}));

export const KurzgesagtV2Starfield: React.FC<{
  localFrame: number;
  showComet?: boolean;
  opacity?: number;
}> = ({ localFrame, showComet = true, opacity = 1 }) => {
  const cometPhase = (localFrame % 115) / 115;
  const cometX = -110 + cometPhase * 1360;
  const cometY = -220 + cometPhase * 390;
  const cometOp =
    cometPhase < 0.14
      ? cometPhase / 0.14
      : cometPhase > 0.74
        ? Math.max(0, (1 - cometPhase) / 0.26)
        : 0.85;

  return (
    <g opacity={opacity}>
      {V2_STARS.map((s, i) => {
        const twinkle = 0.35 + 0.65 * Math.sin(localFrame * 0.11 + s.phase);
        if (s.isDiamond) {
          const d = s.r * 2.1;
          const mid = s.r * 0.42;
          return (
            <path
              key={`v2-ks-${i}`}
              d={`M ${s.x} ${s.y - d} L ${s.x + mid} ${s.y - mid} L ${s.x + d} ${s.y} L ${s.x + mid} ${s.y + mid} L ${s.x} ${s.y + d} L ${s.x - mid} ${s.y + mid} L ${s.x - d} ${s.y} L ${s.x - mid} ${s.y - mid} Z`}
              fill={s.color}
              opacity={twinkle}
            />
          );
        }
        return (
          <circle
            key={`v2-ks-${i}`}
            cx={s.x}
            cy={s.y}
            r={s.r * 0.65}
            fill={s.color}
            opacity={twinkle * 0.85}
          />
        );
      })}

      {showComet ? (
        <g opacity={cometOp * 0.7}>
          <line
            x1={cometX}
            y1={cometY}
            x2={cometX - 130}
            y2={cometY - 38}
            stroke="#BAE6FD"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.62}
          />
          <circle cx={cometX} cy={cometY} r={5} fill="#FFFFFF" />
          <circle cx={cometX} cy={cometY} r={11} fill="#38BDF8" opacity={0.34} />
        </g>
      ) : null}
    </g>
  );
};
