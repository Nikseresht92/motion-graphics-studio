import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom, toPersianDigits } from '../../../engine';
import { getActiveTroubleStage, splitCaptionHighlight } from '../math';
import { CAPTION_BEATS, CUES } from '../timings';

export const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const overlaySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export type AirWorldMotif =
  | 'twilightSky'
  | 'dashboardDusk'
  | 'cockpitNight'
  | 'groundHorizon'
  | 'towerGrid'
  | 'stratosphere'
  | 'goldenHorizon'
  | 'cabinSeatback';

export interface AirWorldPalette {
  top: string;
  mid: string;
  bottom: string;
  halo: string;
  haloInner: string;
  cloudA: string;
  cloudB: string;
  moteColor: string;
}

export const AIR_PALETTES: Record<AirWorldMotif, AirWorldPalette> = {
  twilightSky: {
    top: '#0D1B4C',
    mid: '#1B4B8A',
    bottom: '#3D7EA6',
    halo: '#38BDF8',
    haloInner: '#FDE047',
    cloudA: '#2B629E',
    cloudB: '#5B98BF',
    moteColor: '#FEF08A',
  },
  dashboardDusk: {
    top: '#1C133D',
    mid: '#4C1D57',
    bottom: '#2B1136',
    halo: '#FB923C',
    haloInner: '#FDE047',
    cloudA: '#6D285E',
    cloudB: '#9D3A64',
    moteColor: '#FDBA74',
  },
  cockpitNight: {
    top: '#08102E',
    mid: '#112257',
    bottom: '#0A163D',
    halo: '#38BDF8',
    haloInner: '#FB7185',
    cloudA: '#172E6E',
    cloudB: '#1E3A8A',
    moteColor: '#7DD3FC',
  },
  groundHorizon: {
    top: '#0B3E6B',
    mid: '#0E7490',
    bottom: '#1D8B8E',
    halo: '#5EEAD4',
    haloInner: '#FDE047',
    cloudA: '#228CA3',
    cloudB: '#59B7C4',
    moteColor: '#FEF08A',
  },
  towerGrid: {
    top: '#0B2854',
    mid: '#135782',
    bottom: '#0F6B7A',
    halo: '#38BDF8',
    haloInner: '#FACC15',
    cloudA: '#1B6E99',
    cloudB: '#3B95B8',
    moteColor: '#BAE6FD',
  },
  stratosphere: {
    top: '#070924',
    mid: '#141B52',
    bottom: '#174885',
    halo: '#60A5FA',
    haloInner: '#FACC15',
    cloudA: '#1E2A70',
    cloudB: '#2563EB',
    moteColor: '#E0F2FE',
  },
  goldenHorizon: {
    top: '#0B2447',
    mid: '#155078',
    bottom: '#0C1E3E',
    halo: '#38BDF8',
    haloInner: '#FEF08A',
    cloudA: '#1E648E',
    cloudB: '#3887B0',
    moteColor: '#FEF08A',
  },
  cabinSeatback: {
    top: '#12183A',
    mid: '#1C2654',
    bottom: '#101533',
    halo: '#60A5FA',
    haloInner: '#FEF08A',
    cloudA: '#233069',
    cloudB: '#2D3E80',
    moteColor: '#BAE6FD',
  },
};

const STRATO_STARS = Array.from({ length: 28 }, (_, i) => ({
  x: 48 + seededRandom(3109 + i * 31) * 984,
  y: 72 + seededRandom(3163 + i * 29) * 860,
  r: 1.8 + seededRandom(3209 + i * 17) * 2.4,
  phase: seededRandom(3251 + i * 13) * Math.PI * 2,
}));

const SKY_CLOUDS = [
  { x: -80, y: 260, w: 360, h: 66, speed: 0.9, alt: false },
  { x: 640, y: 390, w: 420, h: 78, speed: 1.25, alt: true },
  { x: 80, y: 990, w: 340, h: 64, speed: 0.72, alt: true },
  { x: 710, y: 1120, w: 410, h: 74, speed: 1.05, alt: false },
];

const FG_EDGE_MOTES = Array.from({ length: 10 }, (_, i) => ({
  x: i % 2 === 0 ? 28 + seededRandom(4111 + i * 19) * 92 : 956 + seededRandom(4153 + i * 19) * 92,
  y: 220 + seededRandom(4207 + i * 23) * 1160,
  r: 3.5 + seededRandom(4251 + i * 13) * 5.2,
  speed: 0.7 + seededRandom(4309 + i * 11) * 1.1,
  phase: seededRandom(4351 + i * 7) * Math.PI * 2,
}));

/**
 * Shared Kurzgesagt SVG `<defs>` with unique `air` prefixes:
 * Directional stipple/halftone shading patterns + luminance edge masks.
 */
export const KurzgesagtAirDefs: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    <pattern id={`${prefix}StippleDark`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.2" fill="#0B1038" opacity="0.5" />
      <circle cx="12" cy="11" r="1.6" fill="#17205C" opacity="0.38" />
      <circle cx="12" cy="4" r="1.1" fill="#0B1038" opacity="0.28" />
    </pattern>

    <pattern id={`${prefix}StippleCyan`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.0" fill="#0C4A6E" opacity="0.44" />
      <circle cx="12" cy="11" r="1.5" fill="#0E7490" opacity="0.34" />
      <circle cx="12" cy="3" r="1.0" fill="#38BDF8" opacity="0.22" />
    </pattern>

    <pattern id={`${prefix}StippleWarm`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="5" r="2.1" fill="#7C1D3F" opacity="0.46" />
      <circle cx="12" cy="12" r="1.6" fill="#9A1F40" opacity="0.36" />
      <circle cx="13" cy="4" r="1.0" fill="#FDBA74" opacity="0.2" />
    </pattern>

    <linearGradient id={`${prefix}MaskGradDiag`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#000000" />
      <stop offset="48%" stopColor="#000000" />
      <stop offset="78%" stopColor="#999999" />
      <stop offset="100%" stopColor="#FFFFFF" />
    </linearGradient>
    <mask id={`${prefix}StippleMaskDiag`} maskContentUnits="objectBoundingBox">
      <rect x="0" y="0" width="1" height="1" fill={`url(#${prefix}MaskGradDiag)`} />
    </mask>

    <linearGradient id={`${prefix}MaskGradBottom`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#000000" />
      <stop offset="52%" stopColor="#000000" />
      <stop offset="80%" stopColor="#999999" />
      <stop offset="100%" stopColor="#FFFFFF" />
    </linearGradient>
    <mask id={`${prefix}StippleMaskBottom`} maskContentUnits="objectBoundingBox">
      <rect x="0" y="0" width="1" height="1" fill={`url(#${prefix}MaskGradBottom)`} />
    </mask>
  </defs>
);

/**
 * Authentic Flat Stepped Concentric Kurzgesagt Halo (zero airbrushed blur).
 */
export const SteppedHalo: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  color: string;
  innerColor?: string;
  opacity?: number;
}> = ({ cx, cy, rx, ry, color, innerColor, opacity = 1 }) => {
  const rY = ry ?? rx;
  const inner = innerColor ?? color;
  return (
    <g opacity={opacity}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={rY} fill={color} opacity={0.08} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.72} ry={rY * 0.72} fill={color} opacity={0.11} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.48} ry={rY * 0.48} fill={inner} opacity={0.13} />
    </g>
  );
};

/**
 * Signature Kurzgesagt Geometric PopBurst ticks firing on key narrative impacts.
 */
export const PopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color?: string;
  secondary?: string;
  radius?: number;
  rays?: number;
  duration?: number;
}> = ({
  x,
  y,
  localFrame,
  color = '#FACC15',
  secondary = '#38BDF8',
  radius = 122,
  rays = 10,
  duration = 20,
}) => {
  if (localFrame < 0 || localFrame > duration) {
    return null;
  }
  const prog = interpolate(localFrame, [0, duration], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 3, duration * 0.62, duration], [0, 1, 0.92, 0], clampOpts);
  const r1 = radius * (0.24 + prog * 0.62);
  const r2 = radius * (0.52 + prog * 0.54);
  const sw = Math.max(2.5, 7.5 * (1 - prog * 0.6));

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.14;
        return (
          <g key={`airpb-${i}`}>
            <line
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * r2}
              y2={Math.sin(a) * r2}
              stroke={i % 2 === 0 ? color : secondary}
              strokeWidth={sw}
              strokeLinecap="round"
            />
            {i % 2 === 1 ? (
              <circle
                cx={Math.cos(a + Math.PI / rays) * (r2 * 0.86)}
                cy={Math.sin(a + Math.PI / rays) * (r2 * 0.86)}
                r={Math.max(2, 4.8 * (1 - prog * 0.55))}
                fill={color}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Full-bleed 3-Layer Multiplane Kurzgesagt Aviation World Stage.
 * Zero spinning sunbursts, zero 4-point AI sparkles — clean atmospheric depth.
 */
export const AirplaneWorldStage: React.FC<{
  motif: AirWorldMotif;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRotate?: number;
  shake?: number;
  haloY?: number;
  showHalo?: boolean;
  cloudDriftSpeed?: number;
  children?: React.ReactNode;
}> = ({
  motif,
  frame,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  cameraRotate = 0,
  shake = 0,
  haloY = 760,
  showHalo = true,
  cloudDriftSpeed = 1,
  children,
}) => {
  const palette = AIR_PALETTES[motif];
  const breatheX = Math.sin(frame * 0.022) * 5;
  const breatheY = Math.cos(frame * 0.027) * 4;
  const shakeX = shake > 0 ? Math.sin(frame * 3.1) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.5) * shake * 0.72 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;

  const isOpenSky =
    motif === 'twilightSky' ||
    motif === 'groundHorizon' ||
    motif === 'towerGrid' ||
    motif === 'goldenHorizon';
  const showStars = motif === 'stratosphere' || motif === 'twilightSky';

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${palette.top} 0%, ${palette.mid} 55%, ${palette.bottom} 100%)`,
      }}
    >
      {/* LAYER 1: Far Parallax Sky & Atmospheric Horizon (0.35x) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 0.35}px, ${totalY * 0.35}px) scale(${1 + (cameraScale - 1) * 0.35})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id={`airAtmoWash-${motif}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.haloInner} stopOpacity={0.14} />
            <stop offset="45%" stopColor={palette.halo} stopOpacity={0.1} />
            <stop offset="100%" stopColor={palette.halo} stopOpacity={0} />
          </radialGradient>
        </defs>
        {showHalo ? (
          <ellipse
            cx={540}
            cy={haloY}
            rx={680}
            ry={620}
            fill={`url(#airAtmoWash-${motif})`}
          />
        ) : null}

        {/* Subtle pinpoint night/stratosphere stars (strictly crisp circles, zero 4-point AI sparkles) */}
        {showStars
          ? STRATO_STARS.map((s, idx) => {
              const tw = 0.35 + 0.65 * Math.sin(frame * 0.08 + s.phase);
              return (
                <circle
                  key={`airst-${idx}`}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill="#FFFFFF"
                  opacity={motif === 'stratosphere' ? tw * 0.62 : tw * 0.28}
                />
              );
            })
          : null}

        {/* Smooth Kurzgesagt cloud pills drifting horizontally across open-sky scenes */}
        {isOpenSky
          ? SKY_CLOUDS.map((c, idx) => {
              const span = 1600;
              const rawX = c.x - frame * c.speed * cloudDriftSpeed * 1.4;
              const wrappedX = (((rawX + 460) % span) + span) % span - 460;
              return (
                <g key={`aircl-${idx}`} transform={`translate(${wrappedX}, ${c.y})`} opacity={0.2}>
                  <rect
                    x={0}
                    y={0}
                    width={c.w}
                    height={c.h}
                    rx={c.h / 2}
                    fill={c.alt ? palette.cloudB : palette.cloudA}
                  />
                  <rect
                    x={c.w * 0.18}
                    y={-c.h * 0.42}
                    width={c.w * 0.52}
                    height={c.h * 0.72}
                    rx={c.h * 0.36}
                    fill={c.alt ? palette.cloudB : palette.cloudA}
                  />
                </g>
              );
            })
          : null}
      </svg>

      {/* LAYER 2: Main 1.0x Hero Storytelling Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${totalX}px, ${totalY}px) rotate(${cameraRotate}deg) scale(${cameraScale})`,
          transformOrigin: '540px 920px',
        }}
      >
        {children}
      </div>

      {/* LAYER 3: Subtle Foreground Edge Parallax Motes (1.3x — strictly outside center hero) */}
      {motif !== 'cabinSeatback' ? (
        <svg
          viewBox="0 0 1080 1920"
          style={{
            ...overlaySvgStyle,
            transform: `translate(${totalX * 1.3}px, ${totalY * 1.3}px)`,
            zIndex: 18,
          }}
        >
          {FG_EDGE_MOTES.map((m, idx) => {
            const my = (((m.y - frame * m.speed) % 1240) + 1240) % 1240 + 180;
            const mx = m.x + Math.sin(frame * 0.045 + m.phase) * 10;
            return (
              <circle
                key={`airfgm-${idx}`}
                cx={mx}
                cy={my}
                r={m.r}
                fill={palette.moteColor}
                opacity={0.18 + 0.12 * Math.sin(frame * 0.08 + m.phase)}
              />
            );
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

interface AirTransitionSpec {
  at: number;
  kind: 'iris' | 'sweepDown' | 'radar' | 'sweepUp';
  primary: string;
  secondary: string;
  accent: string;
}

const AIR_TRANSITIONS: readonly AirTransitionSpec[] = [
  { at: CUES.s2Start, kind: 'iris', primary: '#4C1D57', secondary: '#FB923C', accent: '#FDE047' },
  { at: CUES.s3Start, kind: 'radar', primary: '#112257', secondary: '#38BDF8', accent: '#FB7185' },
  { at: CUES.s4Start, kind: 'sweepDown', primary: '#0E7490', secondary: '#5EEAD4', accent: '#FDE047' },
  { at: CUES.s5Start, kind: 'radar', primary: '#135782', secondary: '#38BDF8', accent: '#FACC15' },
  { at: CUES.s6Start, kind: 'sweepUp', primary: '#141B52', secondary: '#60A5FA', accent: '#FACC15' },
  { at: CUES.s7Start, kind: 'iris', primary: '#1B6B7F', secondary: '#FDBA74', accent: '#FEF08A' },
  { at: CUES.s8Start, kind: 'sweepDown', primary: '#1C2654', secondary: '#60A5FA', accent: '#FACC15' },
];

/**
 * Story-matched geometric transitions (dive down to ground, climb up to stratosphere, radar pulse).
 */
export const AirplaneTransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const active = AIR_TRANSITIONS.find((tr) => frame >= tr.at - 9 && frame <= tr.at + 11);
  if (!active) {
    return null;
  }

  const local = frame - (active.at - 9);
  const prog = interpolate(local, [0, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  if (active.kind === 'sweepDown' || active.kind === 'sweepUp') {
    const startY = active.kind === 'sweepDown' ? -1100 : 2400;
    const endY = active.kind === 'sweepDown' ? 2400 : -1100;
    const sweepY = interpolate(prog, [0, 1], [startY, endY], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
        <g transform={`translate(540, ${sweepY}) rotate(-8) translate(-540, 0)`}>
          <rect x={-320} y={-220} width={1720} height={440} fill={active.primary} />
          <rect x={-320} y={135} width={1720} height={115} fill={active.secondary} />
          <rect x={-320} y={232} width={1720} height={26} fill={active.accent} />
        </g>
      </svg>
    );
  }

  if (active.kind === 'radar') {
    const r1 = interpolate(prog, [0, 1], [60, 1480], clampOpts);
    const r2 = interpolate(prog, [0.1, 1], [30, 1340], clampOpts);
    const envOp = interpolate(prog, [0, 0.35, 0.58, 1], [0, 0.96, 0.96, 0], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
        <circle cx={540} cy={920} r={r1} fill="none" stroke={active.primary} strokeWidth={225 * envOp} opacity={envOp} />
        <circle cx={540} cy={920} r={r2} fill="none" stroke={active.secondary} strokeWidth={78 * envOp} opacity={envOp} />
        <circle
          cx={540}
          cy={920}
          r={r2 * 0.88}
          fill="none"
          stroke={active.accent}
          strokeWidth={16 * envOp}
          strokeDasharray="48 30"
          opacity={envOp}
        />
      </svg>
    );
  }

  const outerR = interpolate(prog, [0, 0.46, 1], [0, 1340, 1520], clampOpts);
  const holeR = interpolate(prog, [0.38, 1], [0, 1480], clampOpts);
  const bandW = Math.max(0, outerR - holeR);
  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
      {bandW > 2 ? (
        <circle cx={540} cy={920} r={holeR + bandW * 0.5} fill="none" stroke={active.primary} strokeWidth={bandW} />
      ) : null}
      {bandW > 20 ? (
        <circle
          cx={540}
          cy={920}
          r={holeR + bandW * 0.24}
          fill="none"
          stroke={active.secondary}
          strokeWidth={Math.min(90, bandW * 0.34)}
        />
      ) : null}
    </svg>
  );
};

const grainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.06,
  zIndex: 25,
};

/**
 * Fixed-seed tactile paper grain unifying all flat Kurzgesagt cel-shaded vectors.
 */
export const StaticGrainOverlay: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={grainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="airPaperGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.72"
          numOctaves="3"
          seed="29"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#airPaperGrain)" />
  </svg>
);

/**
 * Subtle unboxed 3-step Trouble Progress Notch (۱ · ۲ · ۳) tucked neatly in top safe zone.
 * Only appears during Troubles 1, 2, 3 (00:12 - 01:01) to drive Reels watch-to-end retention.
 */
const TROUBLE_NODES = [
  { step: 1, cx: 636, color: '#FB7185' },
  { step: 2, cx: 540, color: '#FACC15' },
  { step: 3, cx: 444, color: '#38BDF8' },
] as const;

export const TroubleProgressBar: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveTroubleStage(frame);
  if (stage === 0) {
    return null;
  }

  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 14], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s7Start - 12, CUES.s7Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      {/* Connecting subtle hairlines (RTL progression: right 1 -> center 2 -> left 3) */}
      <line
        x1={614}
        y1={178}
        x2={562}
        y2={178}
        stroke={stage >= 2 ? '#FACC15' : '#94A3B8'}
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={stage >= 2 ? 0.85 : 0.3}
      />
      <line
        x1={518}
        y1={178}
        x2={466}
        y2={178}
        stroke={stage >= 3 ? '#38BDF8' : '#94A3B8'}
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={stage >= 3 ? 0.85 : 0.3}
      />

      {TROUBLE_NODES.map((node) => {
        const isActive = stage === node.step;
        const isDone = stage > node.step;
        const r = isActive ? 22 : 15;
        return (
          <g key={`tp-${node.step}`} transform={`translate(${node.cx}, 178)`}>
            {isActive ? (
              <circle
                cx={0}
                cy={0}
                r={28 + Math.sin(frame * 0.18) * 3}
                fill={node.color}
                opacity={0.22}
              />
            ) : null}
            <circle
              cx={0}
              cy={0}
              r={r}
              fill={isActive ? node.color : isDone ? '#1E3A8A' : '#0F1B44'}
              stroke={isActive || isDone ? node.color : '#64748B'}
              strokeWidth={isActive ? 0 : 3}
              opacity={isActive ? 1 : isDone ? 0.92 : 0.55}
            />
            <text
              x={0}
              y={isActive ? 9 : 7}
              textAnchor="middle"
              fill={isActive ? '#09102E' : isDone ? node.color : '#94A3B8'}
              fontSize={isActive ? 26 : 19}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              {toPersianDigits(String(node.step))}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const captionScrimStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 500,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 86,
  paddingLeft: 80,
  paddingRight: 152,
  background:
    'linear-gradient(to top, rgba(8, 12, 42, 0.9) 0%, rgba(8, 12, 42, 0.52) 54%, rgba(8, 12, 42, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const captionTextStyle: React.CSSProperties = {
  margin: 0,
  maxWidth: 840,
  textAlign: 'center',
  fontSize: 44,
  lineHeight: 1.46,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.2,
  textShadow: '0 5px 0 rgba(9, 12, 46, 0.96), 0 2px 0 rgba(9, 12, 46, 0.9)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

/**
 * Crisp Persian captions inside Instagram Reels safe zone with punch-word color highlighting
 * and snappy spring pop-in (Frame 0 renders immediately legible for Reels cover thumbnails).
 */
export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) {
    return null;
  }
  const local = Math.max(0, frame - active.start);
  const isFirstFrameHook = active.start === 0 && frame < 4;
  const enter = isFirstFrameHook
    ? 1
    : spring({ frame: local, fps, config: { damping: 16, stiffness: 360 } });
  const textFadeIn = isFirstFrameHook ? 1 : interpolate(local, [0, 3], [0, 1], clampOpts);
  const textFadeOut = interpolate(frame, [active.end - 2, active.end], [1, 0], clampOpts);
  const popScale = interpolate(enter, [0, 1], [0.94, 1], clampOpts);
  const parts = splitCaptionHighlight(active.caption, active.highlight);

  return (
    <div style={captionScrimStyle}>
      <p
        style={{
          ...captionTextStyle,
          opacity: clamp(Math.min(textFadeIn, textFadeOut), 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px) scale(${popScale})`,
        }}
      >
        {parts.match ? (
          <>
            {parts.before}
            <span style={{ color: active.highlightColor ?? '#FDE047' }}>{parts.match}</span>
            {parts.after}
          </>
        ) : (
          active.caption
        )}
      </p>
    </div>
  );
};
