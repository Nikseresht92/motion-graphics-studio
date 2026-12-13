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
import { getActiveTroubleStage, getSceneTone, splitCaptionHighlight } from '../math';
import { CAPTION_BEATS, CUES } from '../timings';
import type { CaptionAccent } from '../timings';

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

/**
 * V2 Signature Palette: Mid-Century Aviation Poster × Ligne-Claire Risograph Print
 */
export const PRINT = {
  ink: '#161E2E',
  inkSoft: '#2A364F',
  cream: '#F6F1E7',
  paper: '#ECE4D3',
  skyLight: '#D8EEF7',
  skyMid: '#9AD0E6',
  skyDeep: '#5CAAD0',
  vermilion: '#E8453C',
  vermilionSoft: '#F9A8A3',
  cobalt: '#1F5CA9',
  cobaltLight: '#4A89D8',
  amber: '#F4A922',
  amberSoft: '#FCE19B',
  mint: '#1FA88A',
  mintSoft: '#A7E8D8',
  coralDusk: '#F4976C',
  duskPeach: '#FBE0C3',
  nightDeep: '#121828',
  nightMid: '#1C263E',
} as const;

export type PosterMotif =
  | 'daySky'
  | 'sunsetPaper'
  | 'nightCockpit'
  | 'dayRunway'
  | 'blueprintDay'
  | 'stratospherePrint'
  | 'creamPoster'
  | 'cabinFabric';

interface MotifSpec {
  bg: string;
  clouds: boolean;
  stars: boolean;
  grid: 'none' | 'light' | 'dark';
  cloudFill: string;
  cloudShadow: string;
  tone: 'light' | 'dark';
}

const MOTIF_SPECS: Record<PosterMotif, MotifSpec> = {
  daySky: {
    bg: 'linear-gradient(180deg, #8ACAE3 0%, #CBE8F4 52%, #F6F1E7 100%)',
    clouds: true,
    stars: false,
    grid: 'none',
    cloudFill: '#FFFDF8',
    cloudShadow: '#B8DCEB',
    tone: 'light',
  },
  sunsetPaper: {
    bg: 'linear-gradient(180deg, #F5C396 0%, #FBE2C6 48%, #F6F1E7 100%)',
    clouds: false,
    stars: false,
    grid: 'none',
    cloudFill: '#FFF8ED',
    cloudShadow: '#E8AE84',
    tone: 'light',
  },
  nightCockpit: {
    bg: 'linear-gradient(180deg, #101626 0%, #19243D 55%, #111829 100%)',
    clouds: false,
    stars: true,
    grid: 'none',
    cloudFill: '#243456',
    cloudShadow: '#121A2E',
    tone: 'dark',
  },
  dayRunway: {
    bg: 'linear-gradient(180deg, #7DC2DF 0%, #C6E6F3 52%, #F3ECDD 100%)',
    clouds: true,
    stars: false,
    grid: 'none',
    cloudFill: '#FFFDF8',
    cloudShadow: '#B7DAE9',
    tone: 'light',
  },
  blueprintDay: {
    bg: 'linear-gradient(180deg, #D9EEF7 0%, #EEF6FA 48%, #F5EFE2 100%)',
    clouds: true,
    stars: false,
    grid: 'light',
    cloudFill: '#FFFFFF',
    cloudShadow: '#C2DFEE',
    tone: 'light',
  },
  stratospherePrint: {
    bg: 'linear-gradient(180deg, #0D1324 0%, #182747 46%, #2C5E96 84%, #79B7D9 100%)',
    clouds: false,
    stars: true,
    grid: 'dark',
    cloudFill: '#243B69',
    cloudShadow: '#121E3A',
    tone: 'dark',
  },
  creamPoster: {
    bg: 'linear-gradient(180deg, #F7F2E8 0%, #EFE7D6 62%, #E8DEC8 100%)',
    clouds: true,
    stars: false,
    grid: 'none',
    cloudFill: '#FFFDF9',
    cloudShadow: '#DDD2BC',
    tone: 'light',
  },
  cabinFabric: {
    bg: 'linear-gradient(180deg, #141E35 0%, #1C2B4D 56%, #11192E 100%)',
    clouds: false,
    stars: false,
    grid: 'none',
    cloudFill: '#23355E',
    cloudShadow: '#10182B',
    tone: 'dark',
  },
};

const PRINT_STARS = Array.from({ length: 24 }, (_, i) => ({
  x: 56 + seededRandom(5101 + i * 37) * 968,
  y: 80 + seededRandom(5179 + i * 29) * 760,
  r: 2 + seededRandom(5227 + i * 19) * 2.5,
  phase: seededRandom(5297 + i * 13) * Math.PI * 2,
}));

const INK_CLOUDS = [
  { x: 40, y: 270, s: 1.05, speed: 0.75 },
  { x: 660, y: 390, s: 1.2, speed: 1.05 },
  { x: 140, y: 920, s: 0.92, speed: 0.65 },
  { x: 740, y: 1060, s: 1.12, speed: 0.9 },
];

/**
 * Shared Risograph & Ligne-Claire SVG `<defs>` (Ben-Day halftone dots + drafting grid).
 */
export const PrintDefs: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    <pattern id={`${prefix}HalftoneInk`} width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="2.1" fill={PRINT.ink} opacity="0.22" />
      <circle cx="9" cy="9" r="2.1" fill={PRINT.ink} opacity="0.22" />
    </pattern>
    <pattern id={`${prefix}HalftoneBlue`} width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="2.2" fill={PRINT.cobalt} opacity="0.26" />
      <circle cx="9" cy="9" r="2.2" fill={PRINT.cobalt} opacity="0.26" />
    </pattern>
    <pattern id={`${prefix}HalftoneRed`} width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="2.3" fill={PRINT.vermilion} opacity="0.3" />
      <circle cx="9" cy="9" r="2.3" fill={PRINT.vermilion} opacity="0.3" />
    </pattern>
    <pattern id={`${prefix}HalftoneAmber`} width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="2.2" fill={PRINT.amber} opacity="0.36" />
      <circle cx="9" cy="9" r="2.2" fill={PRINT.amber} opacity="0.36" />
    </pattern>
    <pattern id={`${prefix}GridLight`} width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke={PRINT.cobalt} strokeWidth="1.2" opacity="0.14" />
    </pattern>
    <pattern id={`${prefix}GridDark`} width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#8CCAE4" strokeWidth="1.2" opacity="0.1" />
    </pattern>
  </defs>
);

/**
 * Crisp Graphic-Novel Impact Burst (clean inked lines, zero AI sparkles).
 */
export const ComicBurst: React.FC<{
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
  color = PRINT.vermilion,
  secondary = PRINT.ink,
  radius = 115,
  rays = 8,
  duration = 18,
}) => {
  if (localFrame < 0 || localFrame > duration) {
    return null;
  }
  const prog = interpolate(localFrame, [0, duration], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 3, duration * 0.65, duration], [0, 1, 0.9, 0], clampOpts);
  const r1 = radius * (0.28 + prog * 0.52);
  const r2 = radius * (0.58 + prog * 0.48);

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.22;
        return (
          <line
            key={`cb-${i}`}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={i % 2 === 0 ? color : secondary}
            strokeWidth={Math.max(3, 7 * (1 - prog * 0.45))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Full-bleed Multiplane Editorial Poster Stage (V2).
 * Zero concentric bullseye halos — clean mid-century sky, crisp inked flat-bottom clouds,
 * architectural drafting grids, and subtle print registration marks.
 */
export const PosterStage: React.FC<{
  motif: PosterMotif;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRotate?: number;
  shake?: number;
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
  cloudDriftSpeed = 1,
  children,
}) => {
  const spec = MOTIF_SPECS[motif];
  const breatheX = Math.sin(frame * 0.02) * 3.5;
  const breatheY = Math.cos(frame * 0.025) * 3;
  const shakeX = shake > 0 ? Math.sin(frame * 3.2) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.6) * shake * 0.7 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: spec.bg }}>
      {/* LAYER 1: Far Parallax Editorial Paper / Sky Backdrop (0.35x) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 0.35}px, ${totalY * 0.35}px) scale(${1 + (cameraScale - 1) * 0.35})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <PrintDefs prefix={`stg-${motif}`} />

        {spec.grid !== 'none' ? (
          <rect
            x={-60}
            y={-60}
            width={1200}
            height={2040}
            fill={spec.grid === 'light' ? `url(#stg-${motif}GridLight)` : `url(#stg-${motif}GridDark)`}
          />
        ) : null}

        {spec.stars
          ? PRINT_STARS.map((s, idx) => {
              const tw = 0.4 + 0.6 * Math.sin(frame * 0.08 + s.phase);
              return (
                <circle
                  key={`pst-${idx}`}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill={PRINT.cream}
                  opacity={motif === 'stratospherePrint' ? tw * 0.65 : tw * 0.35}
                />
              );
            })
          : null}

        {/* Authentic Mid-Century Flat-Bottom Inked Clouds */}
        {spec.clouds
          ? INK_CLOUDS.map((c, idx) => {
              const span = 1560;
              const rawX = c.x - frame * c.speed * cloudDriftSpeed * 1.25;
              const wx = (((rawX + 360) % span) + span) % span - 360;
              return (
                <g key={`icl-${idx}`} transform={`translate(${wx}, ${c.y}) scale(${c.s})`} opacity={0.82}>
                  {/* Offset subtle riso shadow */}
                  <path
                    d="M 10 48 L 228 48 C 242 48 250 38 250 26 C 250 11 236 2 220 4 C 212 -18 188 -32 162 -28 C 148 -52 108 -56 88 -32 C 66 -38 42 -22 38 2 C 18 2 4 14 4 28 C 4 40 12 48 24 48 Z"
                    transform="translate(8, 8)"
                    fill={spec.cloudShadow}
                    opacity={0.75}
                  />
                  {/* Crisp cream cloud body with thin editorial ink line */}
                  <path
                    d="M 10 48 L 228 48 C 242 48 250 38 250 26 C 250 11 236 2 220 4 C 212 -18 188 -32 162 -28 C 148 -52 108 -56 88 -32 C 66 -38 42 -22 38 2 C 18 2 4 14 4 28 C 4 40 12 48 24 48 Z"
                    fill={spec.cloudFill}
                    stroke={PRINT.ink}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })
          : null}
      </svg>

      {/* LAYER 2: Main 1.0x Ligne-Claire Hero Stage */}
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
    </AbsoluteFill>
  );
};

interface WipeSpec {
  at: number;
  dir: 'left' | 'down' | 'up';
  bandA: string;
  bandB: string;
  bandC: string;
}

const V2_WIPES: readonly WipeSpec[] = [
  { at: CUES.s2Start, dir: 'left', bandA: PRINT.ink, bandB: PRINT.amber, bandC: PRINT.cream },
  { at: CUES.s3Start, dir: 'down', bandA: PRINT.ink, bandB: PRINT.vermilion, bandC: PRINT.cobalt },
  { at: CUES.s4Start, dir: 'up', bandA: PRINT.cobalt, bandB: PRINT.cream, bandC: PRINT.amber },
  { at: CUES.s5Start, dir: 'left', bandA: PRINT.ink, bandB: PRINT.cobalt, bandC: PRINT.cream },
  { at: CUES.s6Start, dir: 'up', bandA: PRINT.ink, bandB: PRINT.cobalt, bandC: PRINT.amber },
  { at: CUES.s7Start, dir: 'down', bandA: PRINT.cream, bandB: PRINT.mint, bandC: PRINT.ink },
  { at: CUES.s8Start, dir: 'left', bandA: PRINT.ink, bandB: PRINT.vermilion, bandC: PRINT.cream },
];

/**
 * Tactile Editorial Paper-Sheet Diagonal Band Wipes between scenes.
 */
export const PrintTransitionWipe: React.FC<{ frame: number }> = ({ frame }) => {
  const active = V2_WIPES.find((w) => frame >= w.at - 8 && frame <= w.at + 10);
  if (!active) {
    return null;
  }
  const prog = interpolate(frame - (active.at - 8), [0, 18], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  if (active.dir === 'left') {
    const x = interpolate(prog, [0, 1], [1480, -1480], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
        <g transform={`translate(${x}, 960) rotate(10) translate(0, -1200)`}>
          <rect x={0} y={0} width={520} height={2400} fill={active.bandA} />
          <rect x={460} y={0} width={160} height={2400} fill={active.bandB} />
          <rect x={600} y={0} width={76} height={2400} fill={active.bandC} />
        </g>
      </svg>
    );
  }

  const startY = active.dir === 'down' ? -1050 : 2350;
  const endY = active.dir === 'down' ? 2350 : -1050;
  const y = interpolate(prog, [0, 1], [startY, endY], clampOpts);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
      <g transform={`translate(540, ${y}) rotate(-6) translate(-860, 0)`}>
        <rect x={0} y={-220} width={1720} height={420} fill={active.bandA} />
        <rect x={0} y={140} width={1720} height={110} fill={active.bandB} />
        <rect x={0} y={230} width={1720} height={36} fill={active.bandC} />
      </g>
    </svg>
  );
};

const paperGrainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'multiply',
  opacity: 0.08,
  zIndex: 25,
};

export const ArchivalPaperGrain: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={paperGrainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="airV2PaperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="41" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#airV2PaperGrain)" />
  </svg>
);

const STEP_NODES = [
  { step: 1, cx: 634, color: PRINT.vermilion },
  { step: 2, cx: 540, color: PRINT.amber },
  { step: 3, cx: 446, color: PRINT.cobalt },
] as const;

/**
 * Swiss Boarding-Pass Perforated Progress Strip (۱ — ۲ — ۳) adapting to light/dark scenes.
 */
export const BoardingProgressStrip: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveTroubleStage(frame);
  if (stage === 0) {
    return null;
  }

  const tone = getSceneTone(frame);
  const isLight = tone === 'light';
  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 14], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s7Start - 12, CUES.s7Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);

  const lineStroke = isLight ? PRINT.ink : PRINT.cream;

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      {/* Perforated boarding-pass dashed connector */}
      <line
        x1={608}
        y1={172}
        x2={566}
        y2={172}
        stroke={lineStroke}
        strokeWidth={3.5}
        strokeDasharray="6 6"
        opacity={stage >= 2 ? 0.85 : 0.35}
      />
      <line
        x1={514}
        y1={172}
        x2={472}
        y2={172}
        stroke={lineStroke}
        strokeWidth={3.5}
        strokeDasharray="6 6"
        opacity={stage >= 3 ? 0.85 : 0.35}
      />

      {STEP_NODES.map((node) => {
        const isActive = stage === node.step;
        const isDone = stage > node.step;
        const size = isActive ? 44 : 32;
        const half = size / 2;
        const fill = isActive
          ? node.color
          : isDone
            ? isLight
              ? PRINT.ink
              : PRINT.cream
            : isLight
              ? PRINT.cream
              : PRINT.nightMid;
        const textFill = isActive
          ? node.step === 2
            ? PRINT.ink
            : '#FFFFFF'
          : isDone
            ? isLight
              ? PRINT.cream
              : PRINT.ink
            : isLight
              ? PRINT.ink
              : PRINT.cream;
        return (
          <g key={`bp-${node.step}`} transform={`translate(${node.cx}, 172)`}>
            {isActive ? (
              <rect
                x={-half + 4}
                y={-half + 4}
                width={size}
                height={size}
                rx={9}
                fill={isLight ? PRINT.ink : '#070B16'}
                opacity={0.85}
              />
            ) : null}
            <rect
              x={-half}
              y={-half}
              width={size}
              height={size}
              rx={9}
              fill={fill}
              stroke={isLight ? PRINT.ink : PRINT.cream}
              strokeWidth={3.5}
              opacity={isActive || isDone ? 1 : 0.65}
            />
            <text
              x={0}
              y={isActive ? 9 : 7}
              textAnchor="middle"
              fill={textFill}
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

const ACCENT_LIGHT_BG: Record<CaptionAccent, { bg: string; fg: string }> = {
  vermilion: { bg: PRINT.vermilion, fg: '#FFFFFF' },
  amber: { bg: PRINT.amber, fg: PRINT.ink },
  cobalt: { bg: PRINT.cobalt, fg: '#FFFFFF' },
  mint: { bg: PRINT.mint, fg: '#FFFFFF' },
};

const ACCENT_DARK_FG: Record<CaptionAccent, string> = {
  vermilion: '#FF7B73',
  amber: '#FCD34D',
  cobalt: '#7DD3FC',
  mint: '#5EEAD4',
};

/**
 * Editorial Risograph Marker Captions:
 * Adapts automatically between daylight ink-on-paper (with crisp risograph highlighter block!)
 * and night cream-on-charcoal so every single line pops cleanly inside Instagram Reels safe zone.
 */
export const EditorialCaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) {
    return null;
  }

  const tone = getSceneTone(frame);
  const isLight = tone === 'light';
  const local = Math.max(0, frame - active.start);
  const isFirstFrameHook = active.start === 0 && frame < 4;
  const enter = isFirstFrameHook
    ? 1
    : spring({ frame: local, fps, config: { damping: 16, stiffness: 360 } });
  const fadeIn = isFirstFrameHook ? 1 : interpolate(local, [0, 3], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [active.end - 2, active.end], [1, 0], clampOpts);
  const parts = splitCaptionHighlight(active.caption, active.highlight);
  const accent: CaptionAccent = active.accent ?? 'amber';

  const scrimBg = isLight
    ? 'linear-gradient(to top, rgba(246, 241, 231, 0.94) 0%, rgba(246, 241, 231, 0.72) 56%, rgba(246, 241, 231, 0) 100%)'
    : 'linear-gradient(to top, rgba(16, 22, 38, 0.94) 0%, rgba(16, 22, 38, 0.65) 56%, rgba(16, 22, 38, 0) 100%)';

  const lightChip = ACCENT_LIGHT_BG[accent];

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 495,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 86,
        paddingLeft: 80,
        paddingRight: 152,
        background: scrimBg,
        direction: 'rtl',
        fontFamily: DEFAULT_FONT_FAMILY,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <p
        style={{
          margin: 0,
          maxWidth: 840,
          textAlign: 'center',
          fontSize: 44,
          lineHeight: 1.54,
          fontWeight: 900,
          color: isLight ? PRINT.ink : PRINT.cream,
          textShadow: isLight
            ? '0 2px 0 rgba(255, 253, 248, 0.85)'
            : '0 4px 0 rgba(10, 14, 26, 0.95)',
          wordBreak: 'keep-all',
          textWrap: 'balance',
          opacity: clamp(Math.min(fadeIn, fadeOut), 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1], clampOpts)})`,
        }}
      >
        {parts.match ? (
          <>
            {parts.before}
            {isLight ? (
              <span
                style={{
                  backgroundColor: lightChip.bg,
                  color: lightChip.fg,
                  padding: '2px 12px 4px',
                  marginInline: 8,
                  borderRadius: 8,
                  border: `3px solid ${PRINT.ink}`,
                  boxShadow: `4px 4px 0 ${PRINT.ink}`,
                  textShadow: 'none',
                  display: 'inline-block',
                  lineHeight: 1.25,
                }}
              >
                {parts.match}
              </span>
            ) : (
              <span
                style={{
                  color: ACCENT_DARK_FG[accent],
                  borderBottom: `4px solid ${ACCENT_DARK_FG[accent]}`,
                  paddingBottom: 2,
                }}
              >
                {parts.match}
              </span>
            )}
            {parts.after}
          </>
        ) : (
          active.caption
        )}
      </p>
    </div>
  );
};
