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
import { DEFAULT_FONT_FAMILY, clamp, seededRandom } from '../../engine';
import { CAPTION_BEATS, CUES } from './timings';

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

const BG_SPARKLES = Array.from({ length: 20 }, (_, i) => ({
  x: 65 + seededRandom(201 + i * 29) * 950,
  y: 90 + seededRandom(257 + i * 23) * 1420,
  r: 4 + seededRandom(311 + i * 17) * 6.5,
  phase: seededRandom(367 + i * 13) * Math.PI * 2,
}));

const FG_MOTES = Array.from({ length: 14 }, (_, i) => ({
  x: i % 2 === 0 ? 35 + seededRandom(419 + i * 19) * 170 : 875 + seededRandom(463 + i * 19) * 170,
  y: 160 + seededRandom(509 + i * 23) * 1380,
  r: 5 + seededRandom(557 + i * 13) * 9,
  speed: 0.9 + seededRandom(601 + i * 11) * 1.4,
  phase: seededRandom(643 + i * 7) * Math.PI * 2,
}));

const CLOUDS = [
  { x: 185, y: 315, w: 230, h: 48, speed: 0.45 },
  { x: 865, y: 425, w: 210, h: 42, speed: -0.38 },
  { x: 245, y: 610, w: 175, h: 36, speed: 0.32 },
  { x: 895, y: 740, w: 195, h: 38, speed: -0.35 },
];

export interface WorldPalette {
  top: string;
  mid: string;
  bottom: string;
  halo: string;
  sunbeam: string;
  floor?: string;
  floorRim?: string;
  moteColor?: string;
}

/**
 * Full-bleed Multiplane Vibrant Kurzgesagt World Stage!
 * Renders 3 true depth layers:
 *   Layer 1 (0.35x Parallax): Colorful gradient sky, stepped flat Kurzgesagt concentric halos, rotating geometric sunburst rays, floating pill clouds & diamond sparkles
 *   Layer 2 (1.0x Stage): Live animated transparent PNG puppets + kinetic vector props
 *   Layer 3 (1.35x Foreground): Subtle edge depth motes for authentic animated-film multiplane richness
 */
export const VibrantKurzgesagtWorld: React.FC<{
  palette: WorldPalette;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRotate?: number;
  shake?: number;
  showClouds?: boolean;
  showSunbeams?: boolean;
  floorY?: number;
  children?: React.ReactNode;
}> = ({
  palette,
  frame,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  cameraRotate = 0,
  shake = 0,
  showClouds = false,
  showSunbeams = true,
  floorY,
  children,
}) => {
  const breatheX = Math.sin(frame * 0.025) * 6;
  const breatheY = Math.cos(frame * 0.03) * 5;
  const shakeX = shake > 0 ? Math.sin(frame * 2.7) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.1) * shake * 0.7 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;
  const sunRot = frame * 0.16;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${palette.top} 0%, ${palette.mid} 56%, ${palette.bottom} 100%)`,
      }}
    >
      {/* LAYER 1: Far Background Atmospheric Flat Stepped Kurzgesagt World (0.35x Parallax) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 0.35}px, ${totalY * 0.35}px) scale(${1 + (cameraScale - 1) * 0.35})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <circle cx={540} cy={880} r={880} fill={palette.halo} opacity={0.12} />
        <circle cx={540} cy={880} r={640} fill={palette.halo} opacity={0.14} />
        <circle cx={540} cy={880} r={430} fill={palette.halo} opacity={0.16} />
        <circle cx={540} cy={880} r={240} fill={palette.halo} opacity={0.14} />

        {showSunbeams ? (
          <g transform={`translate(540, 880) rotate(${sunRot})`} opacity={0.09}>
            {Array.from({ length: 12 }, (_, idx) => (
              <polygon
                key={`ray-${idx}`}
                points="0,0 -78,-1280 78,-1280"
                fill={palette.sunbeam}
                transform={`rotate(${idx * 30})`}
              />
            ))}
          </g>
        ) : null}

        {showClouds
          ? CLOUDS.map((c, idx) => {
              const cx = (((c.x + frame * c.speed) % 1320) + 1320) % 1320 - 120;
              return (
                <g key={`cld-${idx}`} opacity={0.16}>
                  <rect x={cx} y={c.y} width={c.w} height={c.h} rx={c.h / 2} fill="#FFFFFF" />
                  <rect
                    x={cx + c.w * 0.2}
                    y={c.y - c.h * 0.42}
                    width={c.w * 0.56}
                    height={c.h * 0.85}
                    rx={c.h * 0.42}
                    fill="#FFFFFF"
                  />
                </g>
              );
            })
          : null}

        {BG_SPARKLES.map((s, idx) => {
          const tw = 0.25 + 0.75 * Math.sin(frame * 0.12 + s.phase);
          const d = s.r * (0.72 + tw * 0.45);
          const m = d * 0.24;
          return (
            <path
              key={`spk-${idx}`}
              d={`M ${s.x} ${s.y - d} L ${s.x + m} ${s.y - m} L ${s.x + d} ${s.y} L ${s.x + m} ${s.y + m} L ${s.x} ${s.y + d} L ${s.x - m} ${s.y + m} L ${s.x - d} ${s.y} L ${s.x - m} ${s.y - m} Z`}
              fill={idx % 3 === 0 ? '#FEF08A' : '#FFFFFF'}
              opacity={tw * 0.55}
            />
          );
        })}

        {floorY !== undefined && palette.floor ? (
          <g>
            <rect x={-80} y={floorY} width={1240} height={1920 - floorY + 160} fill={palette.floor} />
            {palette.floorRim ? (
              <rect x={-80} y={floorY} width={1240} height={14} fill={palette.floorRim} />
            ) : null}
          </g>
        ) : null}
      </svg>

      {/* LAYER 2: Main 1.0x Living Puppet & Kinetic Motion Stage */}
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

      {/* LAYER 3: Foreground Edge Parallax Depth Motes (1.35x Velocity) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 1.35}px, ${totalY * 1.35}px)`,
          zIndex: 18,
        }}
      >
        {FG_MOTES.map((m, idx) => {
          const my = (((m.y - frame * m.speed) % 1500) + 1500) % 1500 + 120;
          const mx = m.x + Math.sin(frame * 0.05 + m.phase) * 14;
          return (
            <circle
              key={`fgm-${idx}`}
              cx={mx}
              cy={my}
              r={m.r}
              fill={palette.moteColor ?? '#FEF08A'}
              opacity={0.22 + 0.16 * Math.sin(frame * 0.09 + m.phase)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Reusable Transparent PNG Kurzgesagt Puppet Actor with Squash-and-Stretch spring physics,
 * configurable mechanical pivot origin (transformOrigin), and hue-shifted cel cast shadow!
 */
export const PuppetActor: React.FC<{
  src: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
  shadowColor?: string;
  shadowOffsetY?: number;
  glowColor?: string;
  zIndex?: number;
  flipX?: boolean;
  transformOrigin?: string;
}> = ({
  src,
  x,
  y,
  size,
  rotate = 0,
  scaleX = 1,
  scaleY = 1,
  opacity = 1,
  shadowColor = 'rgba(13, 10, 56, 0.38)',
  shadowOffsetY = 16,
  glowColor,
  zIndex = 10,
  flipX = false,
  transformOrigin = 'center center',
}) => {
  if (opacity <= 0.01) {
    return null;
  }
  const fx = flipX ? -1 : 1;
  const filterParts: string[] = [];
  if (shadowOffsetY > 0) {
    filterParts.push(`drop-shadow(0 ${shadowOffsetY}px 0 ${shadowColor})`);
  }
  if (glowColor) {
    filterParts.push(`drop-shadow(0 0 22px ${glowColor})`);
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity,
        zIndex,
        transform: `rotate(${rotate}deg) scaleX(${scaleX * fx}) scaleY(${scaleY})`,
        transformOrigin,
        pointerEvents: 'none',
      }}
    >
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
        }}
      />
    </div>
  );
};

/**
 * Helper computing authentic Kurzgesagt Squash-and-Stretch scale pair from a spring overshoot value!
 */
export const squashFromSpring = (
  springVal: number,
  intensity = 0.22
): { sx: number; sy: number } => {
  const delta = (springVal - 1) * intensity;
  const base = clamp(springVal, 0, 1.35);
  return {
    sx: clamp(base * (1 - delta), 0, 1.45),
    sy: clamp(base * (1 + delta), 0, 1.45),
  };
};

/**
 * Crisp geometric Kurzgesagt starburst rays for impacts, landings & follows
 */
export const PopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color?: string;
  secondary?: string;
  radius?: number;
  rays?: number;
}> = ({
  x,
  y,
  localFrame,
  color = '#FACC15',
  secondary = '#38BDF8',
  radius = 125,
  rays = 10,
}) => {
  if (localFrame < 0 || localFrame > 22) {
    return null;
  }
  const prog = interpolate(localFrame, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 4, 14, 22], [0, 1, 0.92, 0], clampOpts);
  const r1 = radius * (0.24 + prog * 0.62);
  const r2 = radius * (0.5 + prog * 0.56);

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.18;
        return (
          <line
            key={`pb-${i}`}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={i % 2 === 0 ? color : secondary}
            strokeWidth={Math.max(3, 8 * (1 - prog * 0.58))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Vibrant Kurzgesagt multi-ring geometric iris wipes across our colorful worlds
 */
export const HybridTransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const cuts = [
    { at: CUES.s3Start, primary: '#4C1D95', secondary: '#38BDF8', accent: '#FACC15' },
    { at: CUES.s5Start, primary: '#0369A1', secondary: '#FB923C', accent: '#FEF08A' },
    { at: CUES.s8Start, primary: '#0284C7', secondary: '#2DD4BF', accent: '#FACC15' },
    { at: CUES.s10Start, primary: '#047857', secondary: '#34D399', accent: '#FACC15' },
    { at: CUES.s13Start, primary: '#881337', secondary: '#FB7185', accent: '#FACC15' },
    { at: CUES.s14Start, primary: '#0F766E', secondary: '#FACC15', accent: '#38BDF8' },
  ];

  const active = cuts.find((c) => frame >= c.at - 9 && frame <= c.at + 11);
  if (!active) {
    return null;
  }

  const local = frame - (active.at - 9);
  const prog = interpolate(local, [0, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const outerR = interpolate(prog, [0, 0.45, 1], [0, 1340, 1520], clampOpts);
  const holeR = interpolate(prog, [0.38, 1], [0, 1480], clampOpts);
  const bandW = Math.max(0, outerR - holeR);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
      {bandW > 2 ? (
        <circle
          cx={540}
          cy={960}
          r={holeR + bandW * 0.5}
          fill="none"
          stroke={active.primary}
          strokeWidth={bandW}
        />
      ) : null}
      {bandW > 22 ? (
        <circle
          cx={540}
          cy={960}
          r={holeR + bandW * 0.24}
          fill="none"
          stroke={active.secondary}
          strokeWidth={Math.min(96, bandW * 0.34)}
        />
      ) : null}
      <circle
        cx={540}
        cy={960}
        r={interpolate(prog, [0.1, 0.72], [0, 1360], clampOpts)}
        fill="none"
        stroke={active.accent}
        strokeWidth={16}
        strokeDasharray="46 32"
        opacity={interpolate(prog, [0.1, 0.45, 0.78], [0, 0.88, 0], clampOpts)}
      />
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
  opacity: 0.055,
  zIndex: 25,
};

export const StaticGrainOverlay: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={grainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="cc2KurzgesagtGrain">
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
    <rect x={0} y={0} width={1080} height={1920} filter="url(#cc2KurzgesagtGrain)" />
  </svg>
);

/**
 * Instagram Reels Safe-Zone Scrim + Lifted Caption Container:
 * - Bottom clearance: reserves bottom ~310px for Instagram Reel caption/audio UI
 * - Right clearance: reserves 144px on the right edge for Instagram Like/Comment/Share buttons
 */
const captionScrimStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 520,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 76,
  paddingLeft: 84,
  paddingRight: 146,
  background:
    'linear-gradient(to top, rgba(10, 8, 36, 0.82) 0%, rgba(10, 8, 36, 0.42) 55%, rgba(10, 8, 36, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const captionTextStyle: React.CSSProperties = {
  margin: 0,
  maxWidth: 850,
  textAlign: 'center',
  fontSize: 44,
  lineHeight: 1.46,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.2,
  textShadow: '0 5px 0 rgba(14, 9, 44, 0.94), 0 2px 0 rgba(14, 9, 44, 0.88)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

/**
 * Clean pure-white Persian captions — voice-synced 1-2 line chunks, zero colored underlines,
 * strictly inside Instagram Reels safe zone, auto-hides on Scene 15 Follow CTA
 */
export const CleanCaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) {
    return null;
  }

  const local = Math.max(0, frame - active.start);
  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 215 } });
  const exit = interpolate(frame, [active.end - 5, active.end], [1, 0], clampOpts);

  return (
    <div style={{ ...captionScrimStyle, opacity: exit }}>
      <p
        style={{
          ...captionTextStyle,
          opacity: clamp(enter * exit, 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
        }}
      >
        {active.caption}
      </p>
    </div>
  );
};
