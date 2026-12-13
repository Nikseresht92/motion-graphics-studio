import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import aerialCityBg from '../../../assets/images/v3_aerial_city_bg_1797141782812.jpg';
import airportTakeoffBg from '../../../assets/images/v3_airport_takeoff_bg_1797141780034.jpg';
import carHighwayBg from '../../../assets/images/v3_car_highway_bg_1797141777757.jpg';
import cockpitRunwayBg from '../../../assets/images/v3_cockpit_runway_bg_1797141782537.jpg';
import skyCloudsBg from '../../../assets/images/v3_sky_clouds_bg_1797141777778.jpg';
import stratosphereEarthBg from '../../../assets/images/v3_stratosphere_earth_bg_1797141780549.jpg';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import { getActiveTroubleStage, splitCaptionHighlight } from '../math';
import { CAPTION_BEATS, CUES } from '../timings';
import type { DocCaptionAccent } from '../timings';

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

export const V3_BACKDROPS = {
  skyClouds: skyCloudsBg,
  carHighway: carHighwayBg,
  cockpitRunway: cockpitRunwayBg,
  airportTakeoff: airportTakeoffBg,
  aerialCity: aerialCityBg,
  stratosphereEarth: stratosphereEarthBg,
} as const;

export type BackdropKey = keyof typeof V3_BACKDROPS | 'cabinDark';

/**
 * V3 Realistic Aviation Documentary Palette (calibrated aerospace broadcast tones)
 */
export const DOC = {
  obsidian: '#080D17',
  panel: 'rgba(10, 16, 28, 0.82)',
  panelSolid: '#0D1526',
  hairline: 'rgba(226, 232, 240, 0.22)',
  ivory: '#F8FAFC',
  muted: '#CBD5E1',
  amber: '#F59E0B',
  amberLight: '#FCD34D',
  crimson: '#EF4444',
  crimsonLight: '#FCA5A5',
  sky: '#38BDF8',
  skyLight: '#BAE6FD',
  emerald: '#10B981',
  emeraldLight: '#6EE7B7',
} as const;

const FOREGROUND_WISPS = [
  { x: 120, y: 310, rx: 240, ry: 52, speed: 1.9, opacity: 0.16 },
  { x: 760, y: 520, rx: 290, ry: 60, speed: 2.6, opacity: 0.14 },
  { x: 340, y: 1120, rx: 320, ry: 68, speed: 1.5, opacity: 0.18 },
];

/**
 * Cinematic Realistic 2D Multiplane Documentary Stage:
 * - Layer 1 (0.4x parallax): High-resolution bespoke 2D painted backdrop plate
 * - Layer 2 (1.0x): Realistic multi-shaded 2D animated vector characters & physics overlays
 * - Layer 3 (1.2x): Subtle translucent atmospheric cloud wisps + soft optical vignette
 */
export const DocumentaryStage: React.FC<{
  backdrop: BackdropKey;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRotate?: number;
  shake?: number;
  bgDim?: number;
  bgFilter?: string;
  showWisps?: boolean;
  wispSpeed?: number;
  children?: React.ReactNode;
}> = ({
  backdrop,
  frame,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  cameraRotate = 0,
  shake = 0,
  bgDim = 0.14,
  bgFilter,
  showWisps = false,
  wispSpeed = 1,
  children,
}) => {
  const breatheX = Math.sin(frame * 0.018) * 3;
  const breatheY = Math.cos(frame * 0.022) * 2.5;
  const shakeX = shake > 0 ? Math.sin(frame * 3.4) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.9) * shake * 0.7 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;
  const bgScale = 1.07 + (cameraScale - 1) * 0.45;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: DOC.obsidian }}>
      {/* LAYER 1: Painted 2D Environment Plate with gentle documentary parallax */}
      {backdrop !== 'cabinDark' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${totalX * 0.4}px, ${totalY * 0.4}px) scale(${bgScale})`,
            transformOrigin: '540px 960px',
          }}
        >
          <Img
            src={V3_BACKDROPS[backdrop]}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: bgFilter,
            }}
          />
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 24%, #1A2742 0%, #0D1424 62%, #070B14 100%)',
          }}
        />
      )}

      {/* Subtle atmospheric contrast veil so animated foreground props separate cleanly */}
      {bgDim > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `rgba(6, 10, 20, ${bgDim})`,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* LAYER 2: 1.0x Realistic 2D Vector Animation Stage */}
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

      {/* LAYER 3: Optional Foreground Atmospheric Cloud Wisps (1.2x parallax depth) */}
      {showWisps ? (
        <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 18 }}>
          <defs>
            <filter id="v3WispBlur">
              <feGaussianBlur stdDeviation="22" />
            </filter>
          </defs>
          {FOREGROUND_WISPS.map((w, idx) => {
            const span = 1760;
            const rawX = w.x - frame * w.speed * wispSpeed;
            const wx = (((rawX + 340) % span) + span) % span - 340;
            return (
              <ellipse
                key={`v3w-${idx}`}
                cx={wx}
                cy={w.y}
                rx={w.rx}
                ry={w.ry}
                fill="#FFFFFF"
                opacity={w.opacity}
                filter="url(#v3WispBlur)"
              />
            );
          })}
        </svg>
      ) : null}

      {/* Subtle Cinematic Optical Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 78% at 50% 45%, rgba(0,0,0,0) 58%, rgba(4,8,18,0.42) 100%)',
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />
    </AbsoluteFill>
  );
};

const SCENE_CUTS = [
  CUES.s2Start,
  CUES.s3Start,
  CUES.s4Start,
  CUES.s5Start,
  CUES.s6Start,
  CUES.s7Start,
  CUES.s8Start,
] as const;

/**
 * Clean Cinematic Optical Flash / Soft Cross-Dip Transition between documentary scenes.
 */
export const CinematicTransition: React.FC<{ frame: number }> = ({ frame }) => {
  const activeCut = SCENE_CUTS.find((at) => frame >= at - 7 && frame <= at + 7);
  if (activeCut === undefined) {
    return null;
  }
  const dist = Math.abs(frame - activeCut);
  const darkDip = interpolate(dist, [0, 7], [0.58, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  const sweepX = interpolate(frame - (activeCut - 7), [0, 14], [1350, -350], clampOpts);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 26 }}>
      <defs>
        <linearGradient id="v3OptSweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="#050811" opacity={darkDip} />
      <rect
        x={sweepX}
        y={-200}
        width={340}
        height={2320}
        fill="url(#v3OptSweep)"
        transform="rotate(8 540 960)"
      />
    </svg>
  );
};

const filmGrainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.055,
  zIndex: 25,
};

export const CinemaFilmGrain: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={filmGrainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="airV3FilmGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="17" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#airV3FilmGrain)" />
  </svg>
);

const CHAPTERS = [
  { step: 1, label: 'کابین', cx: 650, color: DOC.crimson },
  { step: 2, label: 'دکل‌ها', cx: 540, color: DOC.amber },
  { step: 3, label: 'باتری', cx: 430, color: DOC.sky },
] as const;

/**
 * Sleek Aerospace Broadcast Progress Indicator (۱ — ۲ — ۳) — clean frosted obsidian strip, hairline border.
 */
export const DocChapterRibbon: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveTroubleStage(frame);
  if (stage === 0) {
    return null;
  }

  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 14], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s7Start - 12, CUES.s7Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      {/* Subtle dark glass backing bar */}
      <rect
        x={354}
        y={136}
        width={372}
        height={64}
        rx={12}
        fill="rgba(8, 13, 23, 0.74)"
        stroke="rgba(226, 232, 240, 0.24)"
        strokeWidth={1.5}
      />

      {/* Precision hairline rails */}
      <line x1={624} y1={168} x2={566} y2={168} stroke="rgba(248, 250, 252, 0.32)" strokeWidth={2} />
      <line x1={514} y1={168} x2={456} y2={168} stroke="rgba(248, 250, 252, 0.32)" strokeWidth={2} />
      {stage >= 2 ? <line x1={624} y1={168} x2={566} y2={168} stroke={DOC.amber} strokeWidth={2.5} /> : null}
      {stage >= 3 ? <line x1={514} y1={168} x2={456} y2={168} stroke={DOC.sky} strokeWidth={2.5} /> : null}

      {CHAPTERS.map((ch) => {
        const isActive = stage === ch.step;
        const isDone = stage > ch.step;
        const r = isActive ? 20 : 14;
        return (
          <g key={`v3ch-${ch.step}`} transform={`translate(${ch.cx}, 168)`}>
            {isActive ? (
              <circle cx={0} cy={0} r={25} fill="none" stroke={ch.color} strokeWidth={1.6} opacity={0.55} />
            ) : null}
            <circle
              cx={0}
              cy={0}
              r={r}
              fill={isActive ? ch.color : isDone ? 'rgba(248,250,252,0.9)' : 'rgba(15,23,42,0.85)'}
              stroke={isActive ? '#FFFFFF' : 'rgba(226,232,240,0.45)'}
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={isActive ? 7 : 5}
              textAnchor="middle"
              fill={isActive ? (ch.step === 2 ? '#0A0F1A' : '#FFFFFF') : isDone ? '#0A0F1A' : '#CBD5E1'}
              fontSize={isActive ? 22 : 16}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              {toPersianDigits(String(ch.step))}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Reusable Aerospace Documentary Callout Tag (hairline glass box with tabular mono telemetry).
 */
export const TelemetryReadout: React.FC<{
  x: number;
  y: number;
  title: string;
  value: string;
  accent?: string;
  width?: number;
  opacity?: number;
}> = ({ x, y, title, value, accent = DOC.sky, width = 250, opacity = 1 }) => (
  <g transform={`translate(${x}, ${y})`} opacity={opacity}>
    <rect
      x={0}
      y={0}
      width={width}
      height={76}
      rx={10}
      fill="rgba(8, 13, 23, 0.84)"
      stroke="rgba(226, 232, 240, 0.25)"
      strokeWidth={1.5}
    />
    <line x1={14} y1={14} x2={14} y2={62} stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
    <text
      x={28}
      y={30}
      fill="#94A3B8"
      fontSize={16}
      fontWeight={700}
      fontFamily={DEFAULT_MONO_FAMILY}
      direction="ltr"
    >
      {title}
    </text>
    <text
      x={28}
      y={61}
      fill={accent}
      fontSize={28}
      fontWeight={800}
      fontFamily={DEFAULT_MONO_FAMILY}
      direction="ltr"
    >
      {value}
    </text>
  </g>
);

const SUBTITLE_ACCENT_COLORS: Record<DocCaptionAccent, string> = {
  crimson: '#FF7875',
  amber: '#FCD34D',
  sky: '#7DD3FC',
  emerald: '#6EE7B7',
};

/**
 * Broadcast Documentary Persian Subtitle Bar:
 * Smooth deep cinema contrast scrim at the bottom safe zone + crisp white Vazirmatn
 * with refined color accent and subtle underline so every line is effortlessly readable
 * over both sunlit clouds and night cockpits.
 */
export const DocSubtitleBar: React.FC = () => {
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
    : spring({ frame: local, fps, config: { damping: 18, stiffness: 320 } });
  const fadeIn = isFirstFrameHook ? 1 : interpolate(local, [0, 3], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [active.end - 2, active.end], [1, 0], clampOpts);
  const parts = splitCaptionHighlight(active.caption, active.highlight);
  const accentColor = SUBTITLE_ACCENT_COLORS[active.accent ?? 'amber'];

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 490,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 88,
        paddingLeft: 80,
        paddingRight: 152,
        background:
          'linear-gradient(to top, rgba(4, 8, 16, 0.94) 0%, rgba(4, 8, 16, 0.78) 46%, rgba(4, 8, 16, 0.34) 76%, rgba(4, 8, 16, 0) 100%)',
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
          fontSize: 45,
          lineHeight: 1.52,
          fontWeight: 800,
          color: DOC.ivory,
          textShadow: '0 3px 16px rgba(0, 0, 0, 0.92), 0 1px 3px rgba(0, 0, 0, 0.95)',
          wordBreak: 'keep-all',
          textWrap: 'balance',
          opacity: clamp(Math.min(fadeIn, fadeOut), 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
        }}
      >
        {parts.match ? (
          <>
            {parts.before}
            <span
              style={{
                color: accentColor,
                borderBottom: `3.5px solid ${accentColor}`,
                paddingBottom: 3,
              }}
            >
              {parts.match}
            </span>
            {parts.after}
          </>
        ) : (
          active.caption
        )}
      </p>
    </div>
  );
};
