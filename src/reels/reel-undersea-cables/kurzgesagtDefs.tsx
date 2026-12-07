import React from 'react';
import { seededRandom } from '../../engine';

/**
 * Shared Kurzgesagt-style SVG stipple / halftone shading patterns
 * with hue-shifted shadow tones (indigo/violet/cyan/amber — never muddy gray).
 */
export const KurzgesagtPatterns: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    {/* Deep indigo hue-shifted stipple dots for planetary & object shadow terminators */}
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

    {/* Crisp bright stipple highlight dots for glowing rims & sunlit surfaces */}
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

    {/* Warm amber stipple grain for wooden / golden / cozy flat surfaces */}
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

    {/* Luminous cyan halftone stipple for underwater glow & energy fields */}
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

const COSMIC_NEBULA_RIBBONS: NebulaRibbon[] = [
  { x: -120, y: -320, w: 560, h: 118, color: '#7C3AED', opacity: 0.22, speed: 0.45 },
  { x: 180, y: -240, w: 460, h: 86, color: '#EC4899', opacity: 0.17, speed: -0.35 },
  { x: 540, y: -360, w: 620, h: 130, color: '#6366F1', opacity: 0.2, speed: 0.3 },
  { x: -80, y: 80, w: 480, h: 92, color: '#06B6D4', opacity: 0.16, speed: 0.4 },
  { x: 560, y: 150, w: 590, h: 112, color: '#DB2777', opacity: 0.16, speed: -0.38 },
  { x: 120, y: 420, w: 640, h: 124, color: '#4F46E5', opacity: 0.18, speed: 0.32 },
  { x: 640, y: 610, w: 520, h: 98, color: '#0EA5E9', opacity: 0.15, speed: -0.42 },
  { x: -100, y: 740, w: 540, h: 106, color: '#9333EA', opacity: 0.18, speed: 0.36 },
];

/**
 * Signature Kurzgesagt pill-shaped cosmic nebula ribbons with subtle parallax drift
 */
export const KurzgesagtNebula: React.FC<{
  localFrame: number;
  opacity?: number;
  tintShift?: 'violet' | 'crimson' | 'cyan';
}> = ({ localFrame, opacity = 1, tintShift = 'violet' }) => {
  const paletteOverride =
    tintShift === 'crimson'
      ? ['#FB7185', '#F43F5E', '#BE123C', '#F59E0B']
      : tintShift === 'cyan'
        ? ['#0EA5E9', '#22D3EE', '#6366F1', '#2DD4BF']
        : null;

  return (
    <g opacity={opacity}>
      {COSMIC_NEBULA_RIBBONS.map((r, i) => {
        const dx = Math.sin(localFrame * 0.015 + i * 1.3) * 28 * r.speed;
        const fill = paletteOverride
          ? paletteOverride[i % paletteOverride.length]
          : r.color;
        return (
          <rect
            key={`neb-${i}`}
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

const KURZ_STARS: StarPoint[] = Array.from({ length: 34 }, (_, i) => ({
  x: 30 + seededRandom(3001 + i * 19) * 1020,
  y: -380 + seededRandom(3109 + i * 29) * 1580,
  r: 2.5 + seededRandom(3203 + i * 13) * 5.2,
  isDiamond: i % 4 === 0,
  color: STAR_COLORS[i % STAR_COLORS.length],
  phase: seededRandom(3307 + i * 11) * Math.PI * 2,
}));

/**
 * Crisp 4-point diamond stars + twinkling starlight + angled shooting comet
 */
export const KurzgesagtStarfield: React.FC<{
  localFrame: number;
  showComet?: boolean;
  opacity?: number;
}> = ({ localFrame, showComet = true, opacity = 1 }) => {
  const cometPhase = (localFrame % 110) / 110;
  const cometX = -120 + cometPhase * 1380;
  const cometY = -240 + cometPhase * 420;
  const cometOp =
    cometPhase < 0.15
      ? cometPhase / 0.15
      : cometPhase > 0.72
        ? Math.max(0, (1 - cometPhase) / 0.28)
        : 0.9;

  return (
    <g opacity={opacity}>
      {KURZ_STARS.map((s, i) => {
        const twinkle = 0.35 + 0.65 * Math.sin(localFrame * 0.11 + s.phase);
        if (s.isDiamond) {
          const d = s.r * 2.1;
          const mid = s.r * 0.42;
          return (
            <path
              key={`ks-${i}`}
              d={`M ${s.x} ${s.y - d} L ${s.x + mid} ${s.y - mid} L ${s.x + d} ${s.y} L ${s.x + mid} ${s.y + mid} L ${s.x} ${s.y + d} L ${s.x - mid} ${s.y + mid} L ${s.x - d} ${s.y} L ${s.x - mid} ${s.y - mid} Z`}
              fill={s.color}
              opacity={twinkle}
            />
          );
        }
        return (
          <circle
            key={`ks-${i}`}
            cx={s.x}
            cy={s.y}
            r={s.r * 0.65}
            fill={s.color}
            opacity={twinkle * 0.85}
          />
        );
      })}

      {showComet ? (
        <g opacity={cometOp * 0.72}>
          <line
            x1={cometX}
            y1={cometY}
            x2={cometX - 135}
            y2={cometY - 42}
            stroke="#BAE6FD"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.65}
          />
          <circle cx={cometX} cy={cometY} r={5.5} fill="#FFFFFF" />
          <circle cx={cometX} cy={cometY} r={12} fill="#38BDF8" opacity={0.35} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Gently swaying stylized Kurzgesagt underwater kelp ribbon with rounded frond leaves
 */
export const KurzgesagtKelp: React.FC<{
  x: number;
  baseY: number;
  height: number;
  color: string;
  accentColor: string;
  localFrame: number;
  phaseOffset?: number;
  opacity?: number;
}> = ({
  x,
  baseY,
  height,
  color,
  accentColor,
  localFrame,
  phaseOffset = 0,
  opacity = 0.85,
}) => {
  const sway = Math.sin(localFrame * 0.065 + phaseOffset) * 16;
  const topY = baseY - height;
  const midY = baseY - height * 0.52;

  return (
    <g opacity={opacity}>
      <path
        d={`M ${x} ${baseY} Q ${x - sway * 0.6} ${midY} ${x + sway} ${topY}`}
        fill="none"
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <ellipse
        cx={x - 14 + sway * 0.25}
        cy={baseY - height * 0.34}
        rx={16}
        ry={7}
        transform={`rotate(-26, ${x - 14 + sway * 0.25}, ${baseY - height * 0.34})`}
        fill={accentColor}
      />
      <ellipse
        cx={x + 15 + sway * 0.55}
        cy={baseY - height * 0.62}
        rx={15}
        ry={7}
        transform={`rotate(24, ${x + 15 + sway * 0.55}, ${baseY - height * 0.62})`}
        fill={color}
      />
      <ellipse
        cx={x - 10 + sway * 0.85}
        cy={baseY - height * 0.86}
        rx={12}
        ry={6}
        transform={`rotate(-18, ${x - 10 + sway * 0.85}, ${baseY - height * 0.86})`}
        fill={accentColor}
      />
    </g>
  );
};
