import React from 'react';
import { Easing, interpolate } from 'remotion';
import { seededRandom } from '../../engine';
import { CUES } from './timings';

/**
 * Shared authentic Kurzgesagt-style SVG defs & visual primitives:
 * - Hue-shifted stipple / halftone patterns + directional luminance shadow masks
 * - Multi-depth chapter-specific parallax environments (planets, gears, bio-cells, winter snow, etc.)
 * - 4-point diamond starfield + shooting comets
 * - Expressive minimalist Kurzgesagt character faces & iconic geometric bird mascot
 * - Match-Cut geometric morph / iris / circuit-drop / bio-morph scene transitions
 */
export const KurzgesagtV2Patterns: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    {/* Hue-shifted deep violet/indigo stipple for cool & dark surfaces */}
    <pattern
      id={`${prefix}StippleDark`}
      width="18"
      height="18"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="4" cy="4" r="2.6" fill="#140A3D" opacity="0.58" />
      <circle cx="13" cy="12" r="1.9" fill="#2A1666" opacity="0.44" />
      <circle cx="14" cy="4" r="1.2" fill="#140A3D" opacity="0.34" />
      <circle cx="5" cy="14" r="1.4" fill="#3B1D80" opacity="0.32" />
    </pattern>

    {/* Crisp pale periwinkle/white stipple for light rim accents */}
    <pattern
      id={`${prefix}StippleLight`}
      width="20"
      height="20"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="5" cy="6" r="2.1" fill="#FFFFFF" opacity="0.34" />
      <circle cx="15" cy="14" r="1.5" fill="#E0F2FE" opacity="0.24" />
      <circle cx="14" cy="5" r="1.05" fill="#FFFFFF" opacity="0.18" />
    </pattern>

    {/* Hue-shifted warm berry-plum stipple for skin, wool, and warm coral/orange shapes */}
    <pattern
      id={`${prefix}StippleWarm`}
      width="20"
      height="20"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="5" cy="5" r="2.4" fill="#881337" opacity="0.46" />
      <circle cx="15" cy="14" r="1.8" fill="#9A1F40" opacity="0.38" />
      <circle cx="15" cy="5" r="1.1" fill="#701A45" opacity="0.28" />
      <circle cx="6" cy="15" r="1.3" fill="#FDE047" opacity="0.16" />
    </pattern>

    {/* Deep ocean/cyan stipple for glass, water, and turquoise surfaces */}
    <pattern
      id={`${prefix}StippleCyan`}
      width="18"
      height="18"
      patternUnits="userSpaceOnUse"
    >
      <circle cx="5" cy="5" r="2.3" fill="#075985" opacity="0.44" />
      <circle cx="14" cy="13" r="1.6" fill="#0E7490" opacity="0.34" />
      <circle cx="13" cy="4" r="1.1" fill="#38BDF8" opacity="0.24" />
    </pattern>

    {/* Directional Stipple Fade Gradients + Masks (stipple concentrates along shadow edge, NOT flat wallpaper!) */}
    <linearGradient id={`${prefix}FadeBottom`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#000000" />
      <stop offset="46%" stopColor="#000000" />
      <stop offset="76%" stopColor="#999999" />
      <stop offset="100%" stopColor="#FFFFFF" />
    </linearGradient>
    <mask id={`${prefix}StippleMaskBottom`} maskContentUnits="objectBoundingBox">
      <rect x="0" y="0" width="1" height="1" fill={`url(#${prefix}FadeBottom)`} />
    </mask>

    <linearGradient id={`${prefix}FadeDiag`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#000000" />
      <stop offset="48%" stopColor="#000000" />
      <stop offset="78%" stopColor="#AAAAAA" />
      <stop offset="100%" stopColor="#FFFFFF" />
    </linearGradient>
    <mask id={`${prefix}StippleMaskDiag`} maskContentUnits="objectBoundingBox">
      <rect x="0" y="0" width="1" height="1" fill={`url(#${prefix}FadeDiag)`} />
    </mask>

    <radialGradient id={`${prefix}FadeEdge`} cx="35%" cy="30%" r="72%">
      <stop offset="0%" stopColor="#000000" />
      <stop offset="52%" stopColor="#000000" />
      <stop offset="82%" stopColor="#BBBBBB" />
      <stop offset="100%" stopColor="#FFFFFF" />
    </radialGradient>
    <mask id={`${prefix}StippleMaskEdge`} maskContentUnits="objectBoundingBox">
      <rect x="0" y="0" width="1" height="1" fill={`url(#${prefix}FadeEdge)`} />
    </mask>
  </defs>
);

export type NebulaTheme =
  | 'cosmos'
  | 'workshop'
  | 'quantum'
  | 'bio'
  | 'lab'
  | 'storm'
  | 'winter'
  | 'finale';

interface NebulaRibbon {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  innerColor: string;
  opacity: number;
  speed: number;
  depth: number;
}

const V2_NEBULA_RIBBONS: NebulaRibbon[] = [
  { x: -110, y: -300, w: 540, h: 112, color: '#6D28D9', innerColor: '#8B5CF6', opacity: 0.28, speed: 0.44, depth: 0.5 },
  { x: 200, y: -220, w: 450, h: 84, color: '#DB2777', innerColor: '#F472B6', opacity: 0.22, speed: -0.34, depth: 0.8 },
  { x: 520, y: -340, w: 620, h: 126, color: '#4F46E5', innerColor: '#818CF8', opacity: 0.26, speed: 0.3, depth: 0.45 },
  { x: -90, y: 90, w: 470, h: 90, color: '#0891B2', innerColor: '#22D3EE', opacity: 0.22, speed: 0.4, depth: 1.0 },
  { x: 560, y: 165, w: 580, h: 108, color: '#BE185D', innerColor: '#FB7185', opacity: 0.2, speed: -0.38, depth: 1.1 },
  { x: 110, y: 440, w: 620, h: 118, color: '#4338CA', innerColor: '#6366F1', opacity: 0.23, speed: 0.32, depth: 0.7 },
  { x: 630, y: 640, w: 510, h: 96, color: '#0284C7', innerColor: '#38BDF8', opacity: 0.22, speed: -0.42, depth: 1.2 },
  { x: -95, y: 760, w: 530, h: 102, color: '#7E22CE', innerColor: '#A855F7', opacity: 0.24, speed: 0.36, depth: 0.85 },
];

const BIO_BOKEH_CELLS = Array.from({ length: 10 }, (_, i) => ({
  cx: 80 + seededRandom(811 + i * 31) * 920,
  cy: -180 + seededRandom(853 + i * 23) * 1240,
  r: 34 + seededRandom(887 + i * 17) * 58,
  phase: seededRandom(919 + i * 13) * Math.PI * 2,
  speed: 0.4 + seededRandom(947 + i * 11) * 0.8,
}));

const WINTER_FLAKES = Array.from({ length: 18 }, (_, i) => ({
  x: 40 + seededRandom(1201 + i * 29) * 1000,
  y: -260 + seededRandom(1237 + i * 19) * 1340,
  r: 5 + seededRandom(1279 + i * 17) * 9,
  speedY: 1.1 + seededRandom(1301 + i * 13) * 1.6,
  swayPhase: seededRandom(1327 + i * 11) * Math.PI * 2,
  rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.4 + seededRandom(1361 + i * 7) * 0.9),
}));

const STORM_BUBBLES = Array.from({ length: 12 }, (_, i) => ({
  x: 60 + seededRandom(1511 + i * 23) * 960,
  y: -160 + seededRandom(1543 + i * 17) * 1200,
  r: 14 + seededRandom(1579 + i * 19) * 32,
  speedY: 0.65 + seededRandom(1601 + i * 13) * 1.1,
  phase: seededRandom(1627 + i * 11) * Math.PI * 2,
}));

const GearSilhouette: React.FC<{
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  rot: number;
  fill: string;
  innerFill: string;
  opacity: number;
}> = ({ cx, cy, r, teeth, rot, fill, innerFill, opacity }) => (
  <g transform={`translate(${cx}, ${cy}) rotate(${rot})`} opacity={opacity}>
    {Array.from({ length: teeth }, (_, i) => (
      <rect
        key={`gt-${i}`}
        x={-r * 0.14}
        y={-r * 1.16}
        width={r * 0.28}
        height={r * 0.34}
        rx={r * 0.06}
        fill={fill}
        transform={`rotate(${(i * 360) / teeth})`}
      />
    ))}
    <circle cx={0} cy={0} r={r} fill={fill} />
    <circle cx={0} cy={0} r={r * 0.68} fill={innerFill} />
    <circle cx={0} cy={0} r={r * 0.32} fill={fill} />
  </g>
);

export const KurzgesagtV2Nebula: React.FC<{
  localFrame: number;
  opacity?: number;
  tint?: 'violet' | 'crimson' | 'cyan' | 'emerald';
  theme?: NebulaTheme;
}> = ({ localFrame, opacity = 1, tint = 'violet', theme }) => {
  const resolvedTheme: NebulaTheme =
    theme ??
    (tint === 'crimson'
      ? 'workshop'
      : tint === 'cyan'
        ? 'quantum'
        : tint === 'emerald'
          ? 'bio'
          : 'cosmos');

  const paletteOverride =
    tint === 'crimson'
      ? [
          { main: '#E11D48', inner: '#FB7185' },
          { main: '#BE123C', inner: '#F43F5E' },
          { main: '#9F1239', inner: '#F59E0B' },
          { main: '#C2410C', inner: '#FBBF24' },
        ]
      : tint === 'cyan'
        ? [
            { main: '#0284C7', inner: '#38BDF8' },
            { main: '#0891B2', inner: '#22D3EE' },
            { main: '#3730A3', inner: '#6366F1' },
            { main: '#0D9488', inner: '#2DD4BF' },
          ]
        : tint === 'emerald'
          ? [
              { main: '#059669', inner: '#34D399' },
              { main: '#0D9488', inner: '#2DD4BF' },
              { main: '#0284C7', inner: '#38BDF8' },
              { main: '#CA8A04', inner: '#FACC15' },
            ]
          : null;

  const farParallaxX = Math.sin(localFrame * 0.011) * 14;
  const farParallaxY = Math.cos(localFrame * 0.009) * 10;

  return (
    <g opacity={opacity}>
      {/* ---- LAYER 1 (FAR PARALLAX): CHAPTER-SPECIFIC KURZGESAGT BACKDROP WORLD ---- */}
      <g transform={`translate(${farParallaxX * 0.5}, ${farParallaxY * 0.5})`}>
        {resolvedTheme === 'cosmos' || resolvedTheme === 'finale' ? (
          <g>
            {/* Iconic Kurzgesagt Ringed Pastel Planet in upper-right cosmos */}
            <g transform="translate(892, 118) rotate(-18)" opacity={resolvedTheme === 'finale' ? 0.55 : 0.42}>
              <ellipse cx={0} cy={0} rx={124} ry={28} fill="none" stroke="#FACC15" strokeWidth={12} opacity={0.45} />
              <circle cx={0} cy={0} r={66} fill={resolvedTheme === 'finale' ? '#14B8A6' : '#7C3AED'} />
              <path
                d="M -42 -48 A 66 66 0 0 1 56 36 A 66 66 0 0 1 -58 -22 Z"
                fill={resolvedTheme === 'finale' ? '#0F766E' : '#4C1D95'}
                opacity={0.55}
              />
              <path d="M -124 0 A 124 28 0 0 0 124 0" fill="none" stroke="#FEF08A" strokeWidth={12} strokeLinecap="round" />
            </g>
            {/* Distant Crescent Moon in lower-left */}
            <g transform="translate(132, 810)" opacity={0.34}>
              <circle cx={0} cy={0} r={42} fill="#F472B6" />
              <circle cx={14} cy={-10} r={36} fill={resolvedTheme === 'finale' ? '#082E3A' : '#1E114B'} />
            </g>
          </g>
        ) : null}

        {resolvedTheme === 'workshop' ? (
          <g>
            {/* Giant slow-turning stepped mechanical gears in deep crimson background */}
            <GearSilhouette
              cx={140}
              cy={150}
              r={132}
              teeth={12}
              rot={localFrame * 0.25}
              fill="#6B1035"
              innerFill="#4B0B2A"
              opacity={0.36}
            />
            <GearSilhouette
              cx={945}
              cy={790}
              r={156}
              teeth={14}
              rot={-localFrame * 0.2}
              fill="#7A143B"
              innerFill="#4B0B2A"
              opacity={0.32}
            />
            <GearSilhouette
              cx={910}
              cy={175}
              r={78}
              teeth={8}
              rot={localFrame * 0.42}
              fill="#9A2A3B"
              innerFill="#58122E"
              opacity={0.28}
            />
          </g>
        ) : null}

        {resolvedTheme === 'quantum' ? (
          <g opacity={0.22}>
            {/* Distant tilted quantum lattice diamond planes */}
            {[-1, 0, 1].map((row) =>
              [-1, 0, 1, 2].map((col) => {
                const qx = 240 + col * 220 + (row % 2) * 110;
                const qy = 140 + row * 290;
                const pulse = 0.65 + 0.35 * Math.sin(localFrame * 0.05 + row * 1.7 + col);
                return (
                  <polygon
                    key={`qhex-${row}-${col}`}
                    points={`${qx},${qy - 58} ${qx + 76},${qy} ${qx},${qy + 58} ${qx - 76},${qy}`}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth={3.5}
                    opacity={pulse}
                  />
                );
              })
            )}
          </g>
        ) : null}

        {resolvedTheme === 'bio' ? (
          <g>
            {/* Layered flat cellular bokeh membranes drifting through dermis soup */}
            {BIO_BOKEH_CELLS.map((cell, i) => {
              const driftX = Math.sin(localFrame * 0.02 + cell.phase) * 20 * cell.speed;
              const driftY = Math.cos(localFrame * 0.018 + cell.phase) * 16 * cell.speed;
              const breathe = 1 + Math.sin(localFrame * 0.05 + cell.phase) * 0.06;
              return (
                <g
                  key={`biob-${i}`}
                  transform={`translate(${cell.cx + driftX}, ${cell.cy + driftY}) scale(${breathe})`}
                  opacity={0.18}
                >
                  <circle cx={0} cy={0} r={cell.r} fill="#0D9488" />
                  <circle cx={-cell.r * 0.14} cy={-cell.r * 0.12} r={cell.r * 0.56} fill="#5EEAD4" opacity={0.55} />
                  <circle cx={cell.r * 0.18} cy={cell.r * 0.12} r={cell.r * 0.18} fill="#FEF08A" opacity={0.65} />
                </g>
              );
            })}
          </g>
        ) : null}

        {resolvedTheme === 'lab' ? (
          <g opacity={0.2}>
            {/* Harmonic electric field sine wave ribbons behind precision lab scenes */}
            {[160, 420, 740].map((wy, idx) => {
              const shift = Math.sin(localFrame * 0.04 + idx * 1.4) * 26;
              return (
                <path
                  key={`labw-${idx}`}
                  d={`M -60 ${wy} Q 240 ${wy - 70 + shift} 540 ${wy} T 1140 ${wy}`}
                  fill="none"
                  stroke={idx === 1 ? '#5EEAD4' : '#38BDF8'}
                  strokeWidth={idx === 1 ? 8 : 5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}

        {resolvedTheme === 'storm' ? (
          <g>
            {/* Refractive floating water-droplet bokeh spheres */}
            {STORM_BUBBLES.map((b, i) => {
              const by = (((b.y - localFrame * b.speedY) % 1220) + 1220) % 1220 - 160;
              const bx = b.x + Math.sin(localFrame * 0.03 + b.phase) * 14;
              return (
                <g key={`sb-${i}`} transform={`translate(${bx}, ${by})`} opacity={0.18}>
                  <circle cx={0} cy={0} r={b.r} fill={tint === 'crimson' ? '#FB7185' : '#38BDF8'} />
                  <circle cx={-b.r * 0.3} cy={-b.r * 0.3} r={b.r * 0.24} fill="#FFFFFF" opacity={0.8} />
                </g>
              );
            })}
          </g>
        ) : null}

        {resolvedTheme === 'winter' ? (
          <g>
            {/* Cozy distant indigo mountain / snow-cloud horizon silhouettes */}
            <path
              d="M -60 980 Q 180 760 410 890 Q 670 720 900 860 Q 1030 780 1160 880 L 1160 1120 L -60 1120 Z"
              fill="#2E1065"
              opacity={0.48}
            />
            <path
              d="M -60 1030 Q 250 860 540 960 Q 820 840 1140 970 L 1140 1140 L -60 1140 Z"
              fill="#3B0764"
              opacity={0.42}
            />
            {/* Gently falling flat geometric Kurzgesagt winter snowflakes */}
            {WINTER_FLAKES.map((fl, i) => {
              const fy = (((fl.y + localFrame * fl.speedY) % 1340) + 1340) % 1340 - 260;
              const fx = fl.x + Math.sin(localFrame * 0.035 + fl.swayPhase) * 24;
              const rot = localFrame * fl.rotSpeed;
              return (
                <g
                  key={`wfl-${i}`}
                  transform={`translate(${fx}, ${fy}) rotate(${rot})`}
                  opacity={0.34 + (i % 3) * 0.14}
                >
                  <line x1={-fl.r} y1={0} x2={fl.r} y2={0} stroke="#E9D5FF" strokeWidth={2.4} strokeLinecap="round" />
                  <line x1={0} y1={-fl.r} x2={0} y2={fl.r} stroke="#E9D5FF" strokeWidth={2.4} strokeLinecap="round" />
                  <line
                    x1={-fl.r * 0.7}
                    y1={-fl.r * 0.7}
                    x2={fl.r * 0.7}
                    y2={fl.r * 0.7}
                    stroke="#DDD6FE"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <line
                    x1={fl.r * 0.7}
                    y1={-fl.r * 0.7}
                    x2={-fl.r * 0.7}
                    y2={fl.r * 0.7}
                    stroke="#DDD6FE"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <circle cx={0} cy={0} r={fl.r * 0.25} fill="#FFFFFF" />
                </g>
              );
            })}
          </g>
        ) : null}
      </g>

      {/* ---- LAYER 2 (MID PARALLAX): STEPPED FLAT KURZGESAGT NEBULA RIBBONS ---- */}
      {V2_NEBULA_RIBBONS.map((r, i) => {
        const dx = Math.sin(localFrame * 0.016 + i * 1.4) * 28 * r.speed * r.depth;
        const dy = Math.cos(localFrame * 0.012 + i * 1.1) * 8 * r.depth;
        const swatch = paletteOverride
          ? paletteOverride[i % paletteOverride.length]
          : { main: r.color, inner: r.innerColor };
        const innerH = r.h * 0.44;
        const innerW = r.w * 0.66;
        return (
          <g key={`v2-neb-${i}`} opacity={r.opacity} transform={`translate(${dx}, ${dy})`}>
            {/* Outer flat pill cloud */}
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={r.h / 2}
              fill={swatch.main}
            />
            {/* Nested stepped flat highlight core (signature Kurzgesagt cloud layering) */}
            <rect
              x={r.x + (r.w - innerW) * 0.35}
              y={r.y + r.h * 0.14}
              width={innerW}
              height={innerH}
              rx={innerH / 2}
              fill={swatch.inner}
              opacity={0.55}
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Signature Kurzgesagt Minimalist Character Face:
 * Clean circular eyes with specular catchlights, deterministic blinks, rosy cheeks,
 * and expressive comedic moods (focused, proud, happy, curious, panicked, dizzy, sleepy).
 */
export const KurzgesagtFace: React.FC<{
  mood: 'happy' | 'curious' | 'focused' | 'panicked' | 'dizzy' | 'sleepy' | 'proud';
  frame: number;
  scale?: number;
  darkSurface?: boolean;
}> = ({ mood, frame, scale = 1, darkSurface = true }) => {
  const blinkCycle = frame % 96;
  const isBlinking =
    (mood === 'happy' || mood === 'curious' || mood === 'focused' || mood === 'proud') &&
    blinkCycle >= 89 &&
    blinkCycle <= 93;
  const eyeColor = darkSurface ? '#FFFFFF' : '#1B1248';
  const pupilColor = darkSurface ? '#140A3D' : '#FFFFFF';
  const cheekColor = mood === 'panicked' || mood === 'dizzy' ? '#FB7185' : '#F472B6';

  return (
    <g transform={`scale(${scale})`}>
      {/* Soft rosy cheeks */}
      <ellipse cx={-34} cy={12} rx={10} ry={6} fill={cheekColor} opacity={0.42} />
      <ellipse cx={34} cy={12} rx={10} ry={6} fill={cheekColor} opacity={0.42} />

      {/* EYES */}
      {mood === 'dizzy' ? (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g
              key={`dz-${idx}`}
              transform={`translate(${ex}, -4) rotate(${frame * (idx === 0 ? 14 : -14)})`}
            >
              <circle cx={0} cy={0} r={14} fill="#FFFFFF" />
              <path
                d="M 0 0 C 3 -4 8 -3 8 2 C 8 7 1 10 -5 8 C -10 6 -11 -2 -6 -7 C -1 -12 8 -11 11 -4"
                fill="none"
                stroke="#1E1046"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : mood === 'sleepy' ? (
        <g>
          <path d="M -32 -4 Q -22 4 -12 -4" fill="none" stroke={eyeColor} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M 12 -4 Q 22 4 32 -4" fill="none" stroke={eyeColor} strokeWidth={4.2} strokeLinecap="round" />
        </g>
      ) : mood === 'proud' ? (
        <g>
          {/* Happy squinting crescent eyes */}
          <path d="M -34 -2 Q -22 -14 -10 -2" fill="none" stroke={eyeColor} strokeWidth={5} strokeLinecap="round" />
          <path d="M 10 -2 Q 22 -14 34 -2" fill="none" stroke={eyeColor} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : isBlinking ? (
        <g>
          <line x1={-32} y1={-4} x2={-14} y2={-4} stroke={eyeColor} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={14} y1={-4} x2={32} y2={-4} stroke={eyeColor} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ) : mood === 'panicked' ? (
        <g>
          {[-24, 24].map((ex, idx) => {
            const jx = Math.sin(frame * 1.9 + idx * 2.1) * 2.5;
            const jy = Math.cos(frame * 2.3 + idx * 1.4) * 2.5;
            return (
              <g key={`pe-${idx}`} transform={`translate(${ex}, -5)`}>
                <circle cx={0} cy={0} r={14.5} fill="#FFFFFF" />
                <circle cx={jx} cy={jy} r={5.2} fill="#1E1046" />
                <circle cx={jx - 2} cy={jy - 2} r={2} fill="#FFFFFF" />
              </g>
            );
          })}
          {/* Worried raised angled brows */}
          <line x1={-36} y1={-22} x2={-14} y2={-28} stroke="#FEF08A" strokeWidth={4.2} strokeLinecap="round" />
          <line x1={36} y1={-22} x2={14} y2={-28} stroke="#FEF08A" strokeWidth={4.2} strokeLinecap="round" />
          {/* Flying comedic cyan sweat drop */}
          <path
            d={`M 48 ${-24 + ((frame * 1.5) % 18)} C 54 ${-15 + ((frame * 1.5) % 18)} 56 ${-9 + ((frame * 1.5) % 18)} 48 ${-6 + ((frame * 1.5) % 18)} C 40 ${-9 + ((frame * 1.5) % 18)} 42 ${-15 + ((frame * 1.5) % 18)} 48 ${-24 + ((frame * 1.5) % 18)} Z`}
            fill="#38BDF8"
            opacity={0.92}
          />
        </g>
      ) : (
        <g>
          {[-22, 22].map((ex, idx) => (
            <g key={`ne-${idx}`} transform={`translate(${ex}, -4)`}>
              <circle cx={0} cy={0} r={10.5} fill={eyeColor} />
              {darkSurface ? (
                <>
                  <circle cx={2.2} cy={1.2} r={5.6} fill={pupilColor} />
                  <circle cx={-3.2} cy={-3.4} r={3.2} fill="#FFFFFF" />
                </>
              ) : (
                <circle cx={-3.2} cy={-3.2} r={3.4} fill="#FFFFFF" />
              )}
            </g>
          ))}
          {mood === 'focused' ? (
            <g>
              <line x1={-34} y1={-19} x2={-12} y2={-15} stroke="#5EEAD4" strokeWidth={4} strokeLinecap="round" />
              <line x1={34} y1={-19} x2={12} y2={-15} stroke="#5EEAD4" strokeWidth={4} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      )}

      {/* MOUTH */}
      {mood === 'happy' || mood === 'proud' ? (
        <path
          d="M -14 12 Q 0 26 14 12"
          fill="none"
          stroke={eyeColor}
          strokeWidth={4.6}
          strokeLinecap="round"
        />
      ) : mood === 'curious' ? (
        <circle cx={0} cy={15} r={5.5} fill="none" stroke={eyeColor} strokeWidth={4.2} />
      ) : mood === 'focused' ? (
        <line x1={-10} y1={14} x2={10} y2={14} stroke={eyeColor} strokeWidth={4.2} strokeLinecap="round" />
      ) : mood === 'sleepy' ? (
        <path d="M -8 14 Q 0 10 8 14" fill="none" stroke={eyeColor} strokeWidth={3.6} strokeLinecap="round" />
      ) : mood === 'panicked' ? (
        <path
          d="M -18 20 Q -12 10 -6 20 Q 0 10 6 20 Q 12 10 18 20"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        /* Dizzy comical wavy mouth + tiny pink tongue */
        <g>
          <path d="M -16 16 Q 0 6 16 16" fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" />
          <path d="M -6 14 C -6 28 6 28 6 14 Z" fill="#FB7185" />
        </g>
      )}
    </g>
  );
};

/**
 * Iconic Kurzgesagt Flat Geometric Bird Mascot:
 * Round cel-shaded cerulean-teal bird with crisp golden beak, flapping wing,
 * expressive moods ('happy' | 'surprised' | 'shiver'), and optional winter beanie + scarf!
 */
export const KurzgesagtBird: React.FC<{
  frame: number;
  scale?: number;
  facingLeft?: boolean;
  mood?: 'happy' | 'surprised' | 'shiver';
  accessory?: 'none' | 'winter-hat';
}> = ({ frame, scale = 1, facingLeft = false, mood = 'happy', accessory = 'none' }) => {
  const shiverX = mood === 'shiver' ? Math.sin(frame * 1.45) * 2.4 : 0;
  const bob = mood === 'surprised' ? -Math.abs(Math.sin(frame * 0.35)) * 7 : Math.sin(frame * 0.14) * 4;
  const wingFlap =
    mood === 'surprised'
      ? -28 + Math.sin(frame * 0.55) * 18
      : mood === 'shiver'
        ? 8 + Math.sin(frame * 1.2) * 5
        : Math.sin(frame * 0.28) * 14;
  const isBlink = mood === 'happy' && frame % 78 >= 73;

  return (
    <g
      transform={`translate(${shiverX}, ${bob}) scale(${facingLeft ? -scale : scale}, ${scale})`}
    >
      {/* Cute orange stick feet */}
      <line x1={-12} y1={32} x2={-16} y2={48} stroke="#F59E0B" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={-16} y1={48} x2={-6} y2={48} stroke="#F59E0B" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={12} y1={32} x2={10} y2={48} stroke="#D97706" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={10} y1={48} x2={22} y2={48} stroke="#D97706" strokeWidth={5.5} strokeLinecap="round" />

      {/* Plump flat stepped cerulean body */}
      <ellipse cx={-6} cy={14} rx={36} ry={28} fill="#0284C7" />
      <path d="M -42 14 A 36 28 0 0 0 30 14 A 36 24 0 0 1 -42 14 Z" fill="#0369A1" />
      {/* Tail feathers */}
      <path d="M -38 8 L -58 -4 L -46 18 L -58 26 L -34 24 Z" fill="#0EA5E9" />

      {/* Flapping stepped turquoise wing */}
      <g transform={`translate(-8, 12) rotate(${wingFlap})`}>
        <path d="M 0 -8 C -18 -6 -28 14 -14 24 C -2 30 16 18 14 2 C 12 -6 6 -8 0 -8 Z" fill="#38BDF8" />
        <path d="M -16 14 C -6 24 10 18 12 6 C 4 14 -8 16 -16 14 Z" fill="#0EA5E9" />
      </g>

      {/* Cozy striped winter scarf around neck if winter-hat accessory active */}
      {accessory === 'winter-hat' ? (
        <g>
          <rect x={-12} y={-2} width={44} height={13} rx={6.5} fill="#EC4899" />
          <rect x={-4} y={-2} width={10} height={13} fill="#FACC15" />
          <rect x={14} y={-2} width={10} height={13} fill="#FACC15" />
          <path d="M -6 8 L -18 28 L -6 31 L 4 10 Z" fill="#DB2777" />
          <path d="M -14 20 L -4 23" stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Round bright sky-blue head */}
      <circle cx={14} cy={-18} r={26} fill="#38BDF8" />
      <path d="M -10 -14 A 26 26 0 0 0 38 -14 A 24 18 0 0 1 -10 -14 Z" fill="#0EA5E9" opacity={0.6} />

      {/* Top feather tuft (hidden under winter hat) */}
      {accessory === 'none' ? (
        <path d="M 8 -42 Q 12 -56 22 -48 Q 18 -40 16 -42 Z" fill="#7DD3FC" />
      ) : (
        /* Cute knitted magenta & gold Kurzgesagt winter beanie with fluffy pom-pom */
        <g>
          <path d="M -12 -32 C -10 -58 34 -60 36 -32 Z" fill="#EC4899" />
          <path d="M -6 -44 C 4 -50 22 -50 31 -44 L 33 -37 C 20 -42 4 -42 -9 -37 Z" fill="#FACC15" />
          <rect x={-14} y={-36} width={52} height={11} rx={5.5} fill="#F472B6" />
          <rect x={-14} y={-30} width={52} height={5} rx={2.5} fill="#BE185D" opacity={0.45} />
          <circle cx={12} cy={-60} r={9} fill="#FEF08A" />
          <circle cx={14} cy={-58} r={5} fill="#FACC15" opacity={0.6} />
        </g>
      )}

      {/* Crisp flat marigold beak (opens wide when surprised!) */}
      {mood === 'surprised' ? (
        <g>
          <path d="M 35 -25 L 58 -22 L 36 -15 Z" fill="#FACC15" />
          <path d="M 35 -14 L 56 -6 L 34 -7 Z" fill="#F59E0B" />
          <circle cx={41} cy={-15} r={4} fill="#881337" />
        </g>
      ) : (
        <g>
          <path d="M 36 -22 L 58 -15 L 36 -8 Z" fill="#FACC15" />
          <path d="M 36 -15 L 54 -15 L 36 -8 Z" fill="#F59E0B" />
        </g>
      )}

      {/* Big expressive Kurzgesagt eye */}
      {isBlink ? (
        <path d="M 16 -22 Q 22 -28 28 -22" fill="none" stroke="#1E1448" strokeWidth={4} strokeLinecap="round" />
      ) : mood === 'surprised' ? (
        <g transform="translate(22, -22)">
          <circle cx={0} cy={0} r={10.5} fill="#FFFFFF" />
          <circle cx={2.6} cy={-0.6} r={3.6} fill="#140A3D" />
          <circle cx={1.4} cy={-2.2} r={1.6} fill="#FFFFFF" />
        </g>
      ) : (
        <g transform="translate(22, -22)">
          <circle cx={0} cy={0} r={8.5} fill="#FFFFFF" />
          <circle cx={2.2} cy={0} r={4.6} fill="#140A3D" />
          <circle cx={0.6} cy={-2.2} r={2.2} fill="#FFFFFF" />
        </g>
      )}
      {/* Rosy cheek dot */}
      <circle cx={14} cy={-9} r={4.5} fill="#F472B6" opacity={0.55} />

      {/* Surprised shock ticks above head */}
      {mood === 'surprised' ? (
        <g stroke="#FACC15" strokeWidth={4.2} strokeLinecap="round">
          <line x1={26} y1={-52} x2={34} y2={-66} />
          <line x1={38} y1={-44} x2={52} y2={-52} />
          <line x1={12} y1={-55} x2={12} y2={-68} />
        </g>
      ) : null}

      {/* Cold frost breath puff when shivering in Scene 9 */}
      {mood === 'shiver' ? (
        <g opacity={0.4 + 0.45 * Math.sin(frame * 0.14)}>
          <circle cx={64 + ((frame * 0.8) % 18)} cy={-16 - ((frame * 0.35) % 8)} r={5.5} fill="#E0F2FE" />
          <circle cx={75 + ((frame * 0.9) % 20)} cy={-21 - ((frame * 0.4) % 10)} r={7.5} fill="#BAE6FD" opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Authentic Flat Stepped Kurzgesagt Concentric Light Halo:
 * Replaces soft airbrushed radial gradients with 4 razor-sharp flat concentric rings.
 */
export const KurzgesagtSteppedHalo: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  color: string;
  accentColor?: string;
  opacity?: number;
}> = ({ cx, cy, rx, ry, color, accentColor, opacity = 1 }) => {
  const rY = ry ?? rx;
  const inner = accentColor ?? color;
  return (
    <g opacity={opacity}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={rY} fill={color} opacity={0.07} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.74} ry={rY * 0.74} fill={color} opacity={0.11} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.5} ry={rY * 0.5} fill={inner} opacity={0.14} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.28} ry={rY * 0.28} fill={inner} opacity={0.17} />
    </g>
  );
};

/**
 * Iconic Kurzgesagt Geometric Pop-Burst / Action Ticks:
 * Crisp radiating vector ticks + tiny 4-point sparkles firing on key impact beats.
 */
export const KurzgesagtPopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color?: string;
  secondaryColor?: string;
  radius?: number;
  count?: number;
  duration?: number;
}> = ({
  x,
  y,
  localFrame,
  color = '#FACC15',
  secondaryColor = '#38BDF8',
  radius = 120,
  count = 8,
  duration = 20,
}) => {
  if (localFrame < 0 || localFrame > duration) {
    return null;
  }
  const prog = interpolate(localFrame, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 3, duration * 0.55, duration], [0, 1, 0.95, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const innerR = radius * (0.24 + prog * 0.68);
  const outerR = radius * (0.48 + prog * 0.58);
  const strokeW = Math.max(2, 7.5 * (1 - prog * 0.65));

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.22;
        const x1 = Math.cos(angle) * innerR;
        const y1 = Math.sin(angle) * innerR;
        const x2 = Math.cos(angle) * outerR;
        const y2 = Math.sin(angle) * outerR;
        const isAlt = i % 2 === 1;
        return (
          <g key={`pb-${i}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isAlt ? secondaryColor : color}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
            {isAlt ? (
              <circle
                cx={Math.cos(angle + Math.PI / count) * (outerR * 0.88)}
                cy={Math.sin(angle + Math.PI / count) * (outerR * 0.88)}
                r={Math.max(1.8, 5.5 * (1 - prog * 0.5))}
                fill={color}
              />
            ) : null}
          </g>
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
        <g opacity={cometOp * 0.78}>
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

interface GeometricTransitionSpec {
  cutFrame: number;
  kind: 'iris' | 'dive' | 'sweep' | 'bio-morph' | 'circuit-drop' | 'winter-wipe';
  primary: string;
  secondary: string;
  accent: string;
}

const SCENE_TRANSITIONS: readonly GeometricTransitionSpec[] = [
  // Scene 1 -> 2: Concentric flat iris pulse into mechanical myth
  { cutFrame: CUES.scene2Start, kind: 'iris', primary: '#E11D48', secondary: '#FB7185', accent: '#FACC15' },
  // Scene 2 -> 3: Dive rings plunging beneath cover glass into capacitive grid
  { cutFrame: CUES.scene3Start, kind: 'dive', primary: '#0284C7', secondary: '#22D3EE', accent: '#FACC15' },
  // Scene 3 -> 4: Match-Cut microscopic emerald bio-bubble morph into fingertip cells!
  { cutFrame: CUES.scene4Start, kind: 'bio-morph', primary: '#0D9488', secondary: '#2DD4BF', accent: '#FEF08A' },
  // Scene 4 -> 5: Diagonal geometric color-band sweep to cross-section
  { cutFrame: CUES.scene5Start, kind: 'sweep', primary: '#312E81', secondary: '#38BDF8', accent: '#FACC15' },
  // Scene 5 -> 6: Match-Cut vertical PCB data-bus drop straight down into microchip!
  { cutFrame: CUES.scene6Start, kind: 'circuit-drop', primary: '#047857', secondary: '#34D399', accent: '#FACC15' },
  // Scene 6 -> 7: Hydro iris expansion into water droplet impact
  { cutFrame: CUES.scene7Start, kind: 'iris', primary: '#0284C7', secondary: '#38BDF8', accent: '#BAE6FD' },
  // Scene 7 -> 8: Match-Cut crimson circuit-drop plunge straight into panicking chip!
  { cutFrame: CUES.scene8Start, kind: 'circuit-drop', primary: '#BE123C', secondary: '#FF4D6D', accent: '#FACC15' },
  // Scene 8 -> 9: Cozy stepped winter snowflake curtain clearing chaos into violet night
  { cutFrame: CUES.scene9Start, kind: 'winter-wipe', primary: '#5B21B6', secondary: '#A855F7', accent: '#FDE047' },
  // Scene 9 -> 10: Triumphant teal sunburst dive into finale duel
  { cutFrame: CUES.scene10Start, kind: 'dive', primary: '#0F766E', secondary: '#2DD4BF', accent: '#FACC15' },
];

const transitionOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  zIndex: 22,
};

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const BIO_MORPH_CLUSTERS = [
  { x: 540, y: 960, delay: 0, maxR: 1320 },
  { x: 260, y: 740, delay: 0.06, maxR: 780 },
  { x: 830, y: 1180, delay: 0.08, maxR: 760 },
  { x: 780, y: 690, delay: 0.12, maxR: 620 },
  { x: 310, y: 1220, delay: 0.14, maxR: 640 },
];

/**
 * Authentic Kurzgesagt Match-Cut geometric scene transition layer:
 * Renders concentric iris wipes, bio-bubble morphs, vertical PCB circuit drops,
 * winter snowflake wipes, and diagonal stepped sweeps synced with camera momentum.
 */
export const KurzgesagtSceneTransition: React.FC<{ frame: number }> = ({ frame }) => {
  const active = SCENE_TRANSITIONS.find(
    (tr) => frame >= tr.cutFrame - 11 && frame <= tr.cutFrame + 13
  );
  if (!active) {
    return null;
  }

  const local = frame - (active.cutFrame - 11); // 0..24f (peak right at 11f = cutFrame)
  const prog = interpolate(local, [0, 24], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  if (active.kind === 'bio-morph') {
    const holeR = interpolate(prog, [0.42, 1], [0, 1480], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        {BIO_MORPH_CLUSTERS.map((b, i) => {
          const r = interpolate(prog, [b.delay, 0.52, 1], [0, b.maxR, b.maxR + 180], clampOpts);
          const sw = Math.max(0, r - holeR * 0.85);
          if (sw <= 2) return null;
          return (
            <g key={`bm-${i}`}>
              <circle
                cx={b.x}
                cy={b.y}
                r={holeR * 0.85 + sw * 0.5}
                fill="none"
                stroke={i === 0 ? active.primary : active.secondary}
                strokeWidth={sw}
                opacity={i === 0 ? 1 : 0.85}
              />
              {i > 0 && prog < 0.72 ? (
                <circle
                  cx={b.x}
                  cy={b.y}
                  r={r * 0.45}
                  fill="none"
                  stroke={active.accent}
                  strokeWidth={12}
                  opacity={interpolate(prog, [0.1, 0.45, 0.72], [0, 0.75, 0], clampOpts)}
                />
              ) : null}
            </g>
          );
        })}
      </svg>
    );
  }

  if (active.kind === 'circuit-drop') {
    const laneOffset = interpolate(prog, [0, 1], [-1450, 2450], clampOpts);
    const lanes = [140, 340, 540, 740, 940];
    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        {lanes.map((lx, idx) => {
          const stagger = (idx % 2 === 0 ? 0 : -180) + (idx === 2 ? 120 : 0);
          const ly = laneOffset + stagger;
          return (
            <g key={`cd-${idx}`}>
              <rect
                x={lx - 105}
                y={ly - 420}
                width={210}
                height={780}
                rx={105}
                fill={idx % 2 === 0 ? active.primary : active.secondary}
              />
              <line
                x1={lx}
                y1={ly - 320}
                x2={lx}
                y2={ly + 260}
                stroke={active.accent}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray="64 42"
              />
              <circle cx={lx} cy={ly + 290} r={24} fill={active.accent} />
            </g>
          );
        })}
      </svg>
    );
  }

  if (active.kind === 'winter-wipe') {
    const sweepX = interpolate(prog, [0, 1], [1560, -1560], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        <g transform={`translate(${sweepX}, 960) rotate(-14) translate(0, -960)`}>
          <rect x={-260} y={-320} width={540} height={2560} fill={active.primary} />
          <rect x={220} y={-320} width={150} height={2560} fill={active.secondary} />
          <rect x={356} y={-320} width={34} height={2560} fill={active.accent} />
          {/* Geometric snowflake emblems riding on the winter curtain */}
          {[320, 720, 1140, 1520].map((sy, idx) => (
            <g key={`wws-${idx}`} transform={`translate(10, ${sy}) rotate(${prog * 140 + idx * 30})`}>
              <line x1={-44} y1={0} x2={44} y2={0} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
              <line x1={0} y1={-44} x2={0} y2={44} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
              <line x1={-31} y1={-31} x2={31} y2={31} stroke="#FEF08A" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
              <line x1={31} y1={-31} x2={-31} y2={31} stroke="#FEF08A" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (active.kind === 'iris') {
    const outerR = interpolate(prog, [0, 0.46, 1], [0, 1320, 1520], clampOpts);
    const holeR = interpolate(prog, [0.38, 1], [0, 1460], clampOpts);
    const bandWidth = Math.max(0, outerR - holeR);
    const accentR = interpolate(prog, [0.1, 0.72], [0, 1360], clampOpts);
    const accentOp = interpolate(prog, [0.1, 0.45, 0.78], [0, 0.85, 0], clampOpts);

    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        {bandWidth > 1 ? (
          <circle
            cx={540}
            cy={960}
            r={holeR + bandWidth / 2}
            fill="none"
            stroke={active.primary}
            strokeWidth={bandWidth}
          />
        ) : null}
        {bandWidth > 20 ? (
          <circle
            cx={540}
            cy={960}
            r={holeR + bandWidth * 0.24}
            fill="none"
            stroke={active.secondary}
            strokeWidth={Math.min(110, bandWidth * 0.34)}
          />
        ) : null}
        <circle
          cx={540}
          cy={960}
          r={accentR}
          fill="none"
          stroke={active.accent}
          strokeWidth={18}
          strokeDasharray="48 34"
          opacity={accentOp}
        />
      </svg>
    );
  }

  if (active.kind === 'dive') {
    const ring1 = interpolate(prog, [0, 1], [80, 1480], clampOpts);
    const ring2 = interpolate(prog, [0.08, 1], [40, 1360], clampOpts);
    const ring3 = interpolate(prog, [0.16, 1], [20, 1220], clampOpts);
    const envOp = interpolate(prog, [0, 0.35, 0.55, 1], [0, 0.96, 0.96, 0], clampOpts);

    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        <circle
          cx={540}
          cy={960}
          r={ring1}
          fill="none"
          stroke={active.primary}
          strokeWidth={240 * envOp}
          opacity={envOp}
        />
        <circle
          cx={540}
          cy={960}
          r={ring2}
          fill="none"
          stroke={active.secondary}
          strokeWidth={92 * envOp}
          opacity={envOp}
        />
        <circle
          cx={540}
          cy={960}
          r={ring3}
          fill="none"
          stroke={active.accent}
          strokeWidth={24 * envOp}
          strokeDasharray="64 40"
          opacity={envOp}
        />
      </svg>
    );
  }

  // Diagonal flat stepped Kurzgesagt color-band sweep
  const sweepY = interpolate(prog, [0, 1], [-1150, 2450], clampOpts);
  return (
    <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
      <g transform={`translate(540, ${sweepY}) rotate(-11) translate(-540, 0)`}>
        <rect x={-300} y={-220} width={1680} height={460} fill={active.primary} />
        <rect x={-300} y={140} width={1680} height={140} fill={active.secondary} />
        <rect x={-300} y={248} width={1680} height={34} fill={active.accent} />
      </g>
    </svg>
  );
};

interface FgParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  sway: number;
  phase: number;
  side: 'left' | 'right';
}

const FG_EDGE_PARTICLES: FgParticle[] = Array.from({ length: 14 }, (_, i) => {
  const isLeft = i % 2 === 0;
  return {
    x: isLeft
      ? 24 + seededRandom(3101 + i * 19) * 115
      : 940 + seededRandom(3167 + i * 23) * 115,
    y: 260 + seededRandom(3217 + i * 29) * 1400,
    r: 6 + seededRandom(3259 + i * 17) * 12,
    speedY: 0.7 + seededRandom(3301 + i * 13) * 1.45,
    sway: 10 + seededRandom(3343 + i * 11) * 16,
    phase: seededRandom(3391 + i * 7) * Math.PI * 2,
    side: isLeft ? 'left' : 'right',
  };
});

const fgParallaxStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  zIndex: 16,
};

/**
 * Layer 3 (Foreground Multiplane Parallax at 1.32x camera velocity):
 * Keeps elements strictly in left/right edge margins so center hero & captions remain 100% clear,
 * adapting flat Kurzgesagt motifs per chapter (snowflakes in winter, bio bubbles in dermis, sparks, confetti).
 */
export const KurzgesagtForegroundParallax: React.FC<{
  frame: number;
  camera: { scale: number; translateX: number; translateY: number; rotate: number };
}> = ({ frame, camera }) => {
  const isWinter = frame >= CUES.scene9Start && frame < CUES.scene10Start;
  const isBio = frame >= CUES.scene4Start && frame < CUES.scene5Start;
  const isStorm = frame >= CUES.scene7Start && frame < CUES.scene9Start;
  const isFinale = frame >= CUES.scene10Start;

  const accentA = isWinter
    ? '#E9D5FF'
    : isBio
      ? '#5EEAD4'
      : isStorm
        ? frame >= CUES.scene8Start
          ? '#FB7185'
          : '#38BDF8'
        : isFinale
          ? '#FACC15'
          : '#7DD3FC';

  const accentB = isWinter
    ? '#FFFFFF'
    : isBio
      ? '#FEF08A'
      : isStorm
        ? '#FACC15'
        : isFinale
          ? '#5EEAD4'
          : '#C084FC';

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        ...fgParallaxStyle,
        transform: `translate(${camera.translateX * 1.34}px, ${camera.translateY * 1.34}px) scale(${1 + (camera.scale - 1) * 1.28})`,
        transformOrigin: '540px 960px',
      }}
    >
      {FG_EDGE_PARTICLES.map((p, i) => {
        const dir = isWinter ? 1 : -1;
        const py = (((p.y + frame * p.speedY * dir) % 1560) + 1560) % 1560 + 180;
        const px = p.x + Math.sin(frame * 0.03 + p.phase) * p.sway;
        const col = i % 2 === 0 ? accentA : accentB;
        const op = 0.22 + 0.16 * Math.sin(frame * 0.07 + p.phase);

        if (isWinter) {
          const rot = frame * (i % 2 === 0 ? 0.9 : -0.8) + i * 25;
          const sr = p.r * 1.15;
          return (
            <g key={`fg-${i}`} transform={`translate(${px}, ${py}) rotate(${rot})`} opacity={op + 0.14}>
              <line x1={-sr} y1={0} x2={sr} y2={0} stroke={col} strokeWidth={3.2} strokeLinecap="round" />
              <line x1={0} y1={-sr} x2={0} y2={sr} stroke={col} strokeWidth={3.2} strokeLinecap="round" />
              <line x1={-sr * 0.7} y1={-sr * 0.7} x2={sr * 0.7} y2={sr * 0.7} stroke={col} strokeWidth={2.4} strokeLinecap="round" />
              <line x1={sr * 0.7} y1={-sr * 0.7} x2={-sr * 0.7} y2={sr * 0.7} stroke={col} strokeWidth={2.4} strokeLinecap="round" />
              <circle cx={0} cy={0} r={sr * 0.26} fill="#FFFFFF" />
            </g>
          );
        }

        if (isBio) {
          return (
            <g key={`fg-${i}`} transform={`translate(${px}, ${py})`} opacity={op + 0.06}>
              <circle cx={0} cy={0} r={p.r * 1.25} fill={col} opacity={0.55} />
              <circle cx={-p.r * 0.35} cy={-p.r * 0.35} r={p.r * 0.34} fill="#FFFFFF" opacity={0.8} />
            </g>
          );
        }

        if (isFinale) {
          const rot = frame * 1.8 + i * 40;
          return (
            <rect
              key={`fg-${i}`}
              x={-p.r * 0.7}
              y={-p.r * 0.35}
              width={p.r * 1.4}
              height={p.r * 0.7}
              rx={p.r * 0.25}
              fill={col}
              opacity={op + 0.12}
              transform={`translate(${px}, ${py}) rotate(${rot})`}
            />
          );
        }

        // Crisp 4-point cosmic diamond / water-droplet micro motes for other chapters
        if (i % 3 === 0) {
          const d = p.r * 1.2;
          const m = p.r * 0.3;
          return (
            <path
              key={`fg-${i}`}
              d={`M ${px} ${py - d} L ${px + m} ${py - m} L ${px + d} ${py} L ${px + m} ${py + m} L ${px} ${py + d} L ${px - m} ${py + m} L ${px - d} ${py} L ${px - m} ${py - m} Z`}
              fill={col}
              opacity={op + 0.1}
            />
          );
        }

        return (
          <circle
            key={`fg-${i}`}
            cx={px}
            cy={py}
            r={p.r * 0.58}
            fill={col}
            opacity={op}
          />
        );
      })}
    </svg>
  );
};
