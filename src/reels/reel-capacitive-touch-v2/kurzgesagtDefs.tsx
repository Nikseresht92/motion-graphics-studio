import React from 'react';
import { Easing, interpolate } from 'remotion';
import { seededRandom } from '../../engine';
import { CUES } from './timings';

/**
 * Shared authentic Kurzgesagt-style SVG defs:
 * - Hue-shifted stipple / halftone patterns (violet, plum, crimson, deep cyan)
 * - Directional luminance masks so stipple concentrates ONLY along shadow/terminator edges
 * - Layered flat cosmic nebulae with nested highlight bands
 * - 4-point diamond starfield + shooting comets
 * - Signature geometric morph/iris/shutter scene transition overlay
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

interface NebulaRibbon {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  innerColor: string;
  opacity: number;
  speed: number;
}

const V2_NEBULA_RIBBONS: NebulaRibbon[] = [
  { x: -110, y: -300, w: 540, h: 112, color: '#6D28D9', innerColor: '#8B5CF6', opacity: 0.28, speed: 0.44 },
  { x: 200, y: -220, w: 450, h: 84, color: '#DB2777', innerColor: '#F472B6', opacity: 0.22, speed: -0.34 },
  { x: 520, y: -340, w: 620, h: 126, color: '#4F46E5', innerColor: '#818CF8', opacity: 0.26, speed: 0.3 },
  { x: -90, y: 90, w: 470, h: 90, color: '#0891B2', innerColor: '#22D3EE', opacity: 0.22, speed: 0.4 },
  { x: 560, y: 165, w: 580, h: 108, color: '#BE185D', innerColor: '#FB7185', opacity: 0.2, speed: -0.38 },
  { x: 110, y: 440, w: 620, h: 118, color: '#4338CA', innerColor: '#6366F1', opacity: 0.23, speed: 0.32 },
  { x: 630, y: 640, w: 510, h: 96, color: '#0284C7', innerColor: '#38BDF8', opacity: 0.22, speed: -0.42 },
  { x: -95, y: 760, w: 530, h: 102, color: '#7E22CE', innerColor: '#A855F7', opacity: 0.24, speed: 0.36 },
];

export const KurzgesagtV2Nebula: React.FC<{
  localFrame: number;
  opacity?: number;
  tint?: 'violet' | 'crimson' | 'cyan' | 'emerald';
}> = ({ localFrame, opacity = 1, tint = 'violet' }) => {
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

  return (
    <g opacity={opacity}>
      {V2_NEBULA_RIBBONS.map((r, i) => {
        const dx = Math.sin(localFrame * 0.016 + i * 1.4) * 26 * r.speed;
        const swatch = paletteOverride
          ? paletteOverride[i % paletteOverride.length]
          : { main: r.color, inner: r.innerColor };
        const innerH = r.h * 0.44;
        const innerW = r.w * 0.66;
        return (
          <g key={`v2-neb-${i}`} opacity={r.opacity}>
            {/* Outer flat pill cloud */}
            <rect
              x={r.x + dx}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={r.h / 2}
              fill={swatch.main}
            />
            {/* Nested stepped flat highlight core (signature Kurzgesagt cloud layering) */}
            <rect
              x={r.x + dx + (r.w - innerW) * 0.35}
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
  kind: 'iris' | 'dive' | 'sweep';
  primary: string;
  secondary: string;
  accent: string;
}

const SCENE_TRANSITIONS: readonly GeometricTransitionSpec[] = [
  // Scene 1 -> 2: Concentric flat iris pulse into mechanical myth
  { cutFrame: CUES.scene2Start, kind: 'iris', primary: '#E11D48', secondary: '#FB7185', accent: '#FACC15' },
  // Scene 2 -> 3: Dive rings plunging beneath cover glass into capacitive grid
  { cutFrame: CUES.scene3Start, kind: 'dive', primary: '#0284C7', secondary: '#22D3EE', accent: '#FACC15' },
  // Scene 3 -> 4: Microscopic iris dive into biological fingertip cells
  { cutFrame: CUES.scene4Start, kind: 'dive', primary: '#0D9488', secondary: '#2DD4BF', accent: '#FEF08A' },
  // Scene 4 -> 5: Diagonal geometric color-band sweep to cross-section
  { cutFrame: CUES.scene5Start, kind: 'sweep', primary: '#312E81', secondary: '#38BDF8', accent: '#FACC15' },
  // Scene 5 -> 6: High-speed signal sweep down to touch microchip
  { cutFrame: CUES.scene6Start, kind: 'sweep', primary: '#047857', secondary: '#34D399', accent: '#FACC15' },
  // Scene 6 -> 7: Hydro iris expansion into water droplet impact
  { cutFrame: CUES.scene7Start, kind: 'iris', primary: '#0284C7', secondary: '#38BDF8', accent: '#BAE6FD' },
  // Scene 7 -> 8: Crimson alert sweep into ghost-touch chip chaos
  { cutFrame: CUES.scene8Start, kind: 'sweep', primary: '#BE123C', secondary: '#FF4D6D', accent: '#FACC15' },
  // Scene 8 -> 9: Cozy violet iris wipe into winter glove
  { cutFrame: CUES.scene9Start, kind: 'iris', primary: '#5B21B6', secondary: '#A855F7', accent: '#FDE047' },
  // Scene 9 -> 10: Triumphant teal sunburst iris into finale duel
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

/**
 * Authentic Kurzgesagt flat geometric scene transition layer:
 * Renders concentric iris wipes, spatial dive rings, and diagonal stepped bands
 * right across scene cuts so transitions feel tactile & morphed rather than simple cross-fades.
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
