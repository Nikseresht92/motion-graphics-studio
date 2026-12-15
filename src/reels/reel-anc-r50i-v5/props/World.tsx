import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRange } from '../../../engine';
import {
  NARRATION_CAPTION_BEATS,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
} from '../timings';

export type V5WorldMotif =
  | 'twilightCafe'
  | 'microFactory'
  | 'cobaltSpeedway'
  | 'amberBlink'
  | 'anatomyRose'
  | 'sunlitStreet'
  | 'goldenTransparency'
  | 'plumSatire'
  | 'tealIsland'
  | 'cosmicBattery'
  | 'cozyCinema'
  | 'crimsonInspect'
  | 'emeraldVerify'
  | 'sunriseFinale';

export interface V5WorldPalette {
  readonly skyTop: string;
  readonly skyMid: string;
  readonly skyLow: string;
  readonly accent: string;
  readonly secondary: string;
  readonly mote: string;
}

/**
 * Vivid Kurzgesagt Color Worlds per Story Beat —
 * Distinct hue-shifted atmospheric backdrops so every narrative turn feels like
 * stepping into a fresh hand-illustrated episode!
 */
export const V5_PALETTES: Record<V5WorldMotif, V5WorldPalette> = {
  twilightCafe: {
    skyTop: '#161142',
    skyMid: '#3B236E',
    skyLow: '#8B3E6B',
    accent: '#34D399',
    secondary: '#FB7185',
    mote: '#FDE68A',
  },
  microFactory: {
    skyTop: '#0E1442',
    skyMid: '#1C2B6E',
    skyLow: '#0D465E',
    accent: '#2DD4BF',
    secondary: '#F59E0B',
    mote: '#BAE6FD',
  },
  cobaltSpeedway: {
    skyTop: '#09113B',
    skyMid: '#152E78',
    skyLow: '#0C4A6E',
    accent: '#38BDF8',
    secondary: '#FACC15',
    mote: '#FEF08A',
  },
  amberBlink: {
    skyTop: '#241136',
    skyMid: '#592350',
    skyLow: '#9A4346',
    accent: '#FACC15',
    secondary: '#34D399',
    mote: '#FDE68A',
  },
  anatomyRose: {
    skyTop: '#2A102D',
    skyMid: '#642048',
    skyLow: '#9E3A54',
    accent: '#2EE6A6',
    secondary: '#FB7185',
    mote: '#FECDD3',
  },
  sunlitStreet: {
    skyTop: '#0D3559',
    skyMid: '#1D648F',
    skyLow: '#4BA3C7',
    accent: '#FACC15',
    secondary: '#34D399',
    mote: '#FEF9C3',
  },
  goldenTransparency: {
    skyTop: '#1A3E5C',
    skyMid: '#3C767F',
    skyLow: '#D98C45',
    accent: '#FDE047',
    secondary: '#5EEAD4',
    mote: '#FEF08A',
  },
  plumSatire: {
    skyTop: '#1D0A3B',
    skyMid: '#4C1763',
    skyLow: '#7F1D5B',
    accent: '#FACC15',
    secondary: '#FB7185',
    mote: '#FDE68A',
  },
  tealIsland: {
    skyTop: '#082442',
    skyMid: '#0E526E',
    skyLow: '#117E82',
    accent: '#2EE6A6',
    secondary: '#38BDF8',
    mote: '#A7F3D0',
  },
  cosmicBattery: {
    skyTop: '#0B1038',
    skyMid: '#1C2266',
    skyLow: '#2E1F63',
    accent: '#FACC15',
    secondary: '#34D399',
    mote: '#FEF08A',
  },
  cozyCinema: {
    skyTop: '#15103B',
    skyMid: '#2D2166',
    skyLow: '#4F2D6B',
    accent: '#38BDF8',
    secondary: '#F59E0B',
    mote: '#FDE68A',
  },
  crimsonInspect: {
    skyTop: '#230824',
    skyMid: '#5C1132',
    skyLow: '#33123D',
    accent: '#FB7185',
    secondary: '#FACC15',
    mote: '#FDA4AF',
  },
  emeraldVerify: {
    skyTop: '#052936',
    skyMid: '#0B5A61',
    skyLow: '#117A6F',
    accent: '#34D399',
    secondary: '#38BDF8',
    mote: '#A7F3D0',
  },
  sunriseFinale: {
    skyTop: '#0B1648',
    skyMid: '#1C487A',
    skyLow: '#EA8D52',
    accent: '#2EE6A6',
    secondary: '#FEF08A',
    mote: '#FEF08A',
  },
};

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
 * Shared 30-degree Isometric Projection Helpers (Kurzgesagt 3D Architectural Dioramas)
 */
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;

export const isoPt = (
  u: number,
  v: number,
  z: number,
  ox: number,
  oy: number,
): [number, number] => [ox + (u - v) * ISO_COS, oy + (u + v) * ISO_SIN - z];

export const isoPts = (list: ReadonlyArray<readonly [number, number]>): string =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export const IsoBlock: React.FC<{
  u0: number;
  v0: number;
  du: number;
  dv: number;
  z0?: number;
  h: number;
  ox: number;
  oy: number;
  top: string;
  left: string;
  right: string;
  topRim?: string;
}> = ({ u0, v0, du, dv, z0 = 0, h, ox, oy, top, left, right, topRim }) => {
  const u1 = u0 + du;
  const v1 = v0 + dv;
  const z1 = z0 + h;
  const b01 = isoPt(u0, v1, z0, ox, oy);
  const b11 = isoPt(u1, v1, z0, ox, oy);
  const b10 = isoPt(u1, v0, z0, ox, oy);
  const t00 = isoPt(u0, v0, z1, ox, oy);
  const t10 = isoPt(u1, v0, z1, ox, oy);
  const t11 = isoPt(u1, v1, z1, ox, oy);
  const t01 = isoPt(u0, v1, z1, ox, oy);

  return (
    <g>
      <polygon points={isoPts([b01, b11, t11, t01])} fill={left} />
      <polygon points={isoPts([b11, b10, t10, t11])} fill={right} />
      <polygon points={isoPts([t00, t10, t11, t01])} fill={top} />
      {topRim ? (
        <polyline
          points={isoPts([t01, t00, t10])}
          fill="none"
          stroke={topRim}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.72}
        />
      ) : null}
    </g>
  );
};

/**
 * Shared Kurzgesagt SVG `<defs>` with unique prefix per scene:
 * Halftone stipple textures + luminance fade masks for tactile print shading.
 */
export const KurzgesagtV5Defs: React.FC<{ prefix?: string }> = ({ prefix = 'v5' }) => (
  <defs>
    <pattern id={`${prefix}StippleDark`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2.5" cy="2.5" r="1.45" fill="#0B0926" opacity="0.28" />
      <circle cx="7.5" cy="7.5" r="1.15" fill="#0B0926" opacity="0.2" />
    </pattern>
    <pattern id={`${prefix}StippleTeal`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.5" fill="#083344" opacity="0.28" />
      <circle cx="8" cy="8" r="1.15" fill="#083344" opacity="0.2" />
    </pattern>
    <pattern id={`${prefix}StippleWarm`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.5" fill="#9A3412" opacity="0.25" />
      <circle cx="8" cy="8" r="1.1" fill="#9A3412" opacity="0.18" />
    </pattern>

    <linearGradient id={`${prefix}MaskGradDiag`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#000000" stopOpacity="0" />
      <stop offset="46%" stopColor="#000000" stopOpacity="0" />
      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
    </linearGradient>
    <mask id={`${prefix}StippleMaskDiag`}>
      <rect x="-1200" y="-1200" width="2400" height="2400" fill={`url(#${prefix}MaskGradDiag)`} />
    </mask>
  </defs>
);

/**
 * Stepped flat concentric Kurzgesagt halo (zero blurry radial airbrush).
 */
export const SteppedHalo: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  color: string;
  innerColor?: string;
  opacity?: number;
}> = ({ cx, cy, rx, ry = rx, color, innerColor, opacity = 1 }) => (
  <g opacity={opacity}>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={0.14} />
    <ellipse cx={cx} cy={cy} rx={rx * 0.72} ry={ry * 0.72} fill={color} opacity={0.22} />
    <ellipse cx={cx} cy={cy} rx={rx * 0.45} ry={ry * 0.45} fill={innerColor ?? color} opacity={0.32} />
  </g>
);

/**
 * Crisp geometric Kurzgesagt PopBurst for collisions, taps, and locks.
 */
export const PopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color: string;
  secondary?: string;
  radius?: number;
  rays?: number;
}> = ({ x, y, localFrame, color, secondary = '#FEF08A', radius = 155, rays = 10 }) => {
  if (localFrame < 0 || localFrame > 24) return null;
  const p = clamp(localFrame / 24, 0, 1);
  const eased = Easing.out(Easing.cubic)(p);
  const alpha = interpolate(p, [0, 0.14, 0.78, 1], [0, 1, 0.85, 0], clampOpts);

  return (
    <g transform={`translate(${x}, ${y})`} opacity={alpha}>
      <circle cx={0} cy={0} r={14 + eased * radius * 0.86} fill="none" stroke={color} strokeWidth={Math.max(1.5, 9 * (1 - p))} />
      <circle
        cx={0}
        cy={0}
        r={8 + eased * radius * 0.56}
        fill="none"
        stroke={secondary}
        strokeWidth={Math.max(1, 5.5 * (1 - p))}
        opacity={0.8}
      />
      {Array.from({ length: rays }, (_, i) => {
        const ang = (i / rays) * Math.PI * 2 + 0.14;
        const inner = 20 + eased * radius * 0.48;
        const outer = inner + (1 - p) * 34 + 6;
        return (
          <line
            key={`v5ray-${i}`}
            x1={Math.cos(ang) * inner}
            y1={Math.sin(ang) * inner}
            x2={Math.cos(ang) * outer}
            y2={Math.sin(ang) * outer}
            stroke={i % 2 === 0 ? color : secondary}
            strokeWidth={Math.max(2, 7.5 * (1 - p))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

interface MoteSpec {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly speed: number;
  readonly phase: number;
  readonly layer: 'far' | 'near';
}

const V5_MOTES: MoteSpec[] = Array.from({ length: 18 }, (_, i) => {
  const isNear = i >= 13;
  const onLeft = i % 2 === 0;
  return {
    x: isNear ? (onLeft ? seededRange(i * 19 + 3, 28, 130) : seededRange(i * 19 + 5, 910, 1045)) : seededRange(i * 23 + 7, 50, 1030),
    y: seededRange(i * 29 + 11, 210, 1520),
    r: isNear ? seededRange(i * 31 + 13, 3.2, 5.8) : seededRange(i * 31 + 17, 2.2, 4.4),
    speed: seededRange(i * 37 + 19, 0.025, 0.06),
    phase: seededRange(i * 41 + 23, 0, Math.PI * 2),
    layer: isNear ? 'near' : 'far',
  };
});

/**
 * 3-Layer Multiplane Kurzgesagt World Stage:
 * - Far atmospheric silhouettes + floating stars/motes (0.35x parallax)
 * - Hero illustrated stage (1.0x camera)
 * - Subtle edge foreground motes (1.32x parallax)
 */
export const AncV5WorldStage: React.FC<{
  motif: V5WorldMotif;
  frame: number;
  cameraX?: number;
  cameraY?: number;
  cameraScale?: number;
  shake?: number;
  children: React.ReactNode;
}> = ({ motif, frame, cameraX = 0, cameraY = 0, cameraScale = 1.02, shake = 0, children }) => {
  const pal = V5_PALETTES[motif];
  const driftX = Math.sin(frame * 0.015) * 6;
  const driftY = Math.cos(frame * 0.012) * 5;
  const shakeX = shake > 0.05 ? Math.sin(frame * 2.5) * shake : 0;
  const shakeY = shake > 0.05 ? Math.cos(frame * 3.1) * shake * 0.7 : 0;

  const camX = cameraX + driftX + shakeX;
  const camY = cameraY + driftY + shakeY;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: pal.skyTop }}>
      {/* Layer 1: Multi-stop Kurzgesagt sky backdrop */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${pal.skyTop} 0%, ${pal.skyMid} 54%, ${pal.skyLow} 100%)`,
        }}
      />

      {/* Layer 2: Far atmospheric parallax layer (0.35x) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${(camX * 0.35).toFixed(1)}px, ${(camY * 0.35).toFixed(1)}px, 0) scale(${(
            1 +
            (cameraScale - 1) * 0.4
          ).toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          {V5_MOTES.filter((m) => m.layer === 'far').map((m, idx) => {
            const oy = Math.sin(frame * m.speed + m.phase) * 14;
            const op = 0.2 + 0.16 * Math.sin(frame * 0.06 + m.phase);
            return <circle key={`v5fm-${idx}`} cx={m.x} cy={m.y + oy} r={m.r} fill={pal.mote} opacity={op} />;
          })}
        </svg>
      </AbsoluteFill>

      {/* Layer 3: Hero mid-ground stage (1.0x) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${cameraScale.toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Layer 4: Edge foreground dust motes (1.32x) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translate3d(${(camX * 1.32).toFixed(1)}px, ${(camY * 1.32).toFixed(1)}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          {V5_MOTES.filter((m) => m.layer === 'near').map((m, idx) => {
            const oy = Math.cos(frame * m.speed * 1.25 + m.phase) * 18;
            return <circle key={`v5nm-${idx}`} cx={m.x} cy={m.y + oy} r={m.r} fill={pal.mote} opacity={0.26} />;
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

interface TransitionSpec {
  readonly at: number;
  readonly kind: 'iris' | 'radar' | 'sweep';
  readonly color: string;
  readonly accent: string;
}

const V5_TRANSITIONS: readonly TransitionSpec[] = [
  { at: TIMELINE.scene2.from, kind: 'iris', color: '#0E1442', accent: '#2DD4BF' },
  { at: TIMELINE.scene3.from, kind: 'sweep', color: '#09113B', accent: '#38BDF8' },
  { at: TIMELINE.scene4.from, kind: 'radar', color: '#0D3559', accent: '#FACC15' },
  { at: TIMELINE.scene5.from, kind: 'sweep', color: '#1D0A3B', accent: '#FACC15' },
  { at: TIMELINE.scene6.from, kind: 'iris', color: '#230824', accent: '#FB7185' },
  { at: TIMELINE.s6B.from, kind: 'radar', color: '#0B1648', accent: '#2EE6A6' },
];

/**
 * Story-matched Kurzgesagt Geometric Transitions (Iris, Radar, Diagonal Sweep).
 */
export const AncV5TransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const half = 8;
  const active = V5_TRANSITIONS.find((tr) => Math.abs(frame - tr.at) <= half);
  if (!active) return null;

  const t = (frame - (active.at - half)) / (half * 2);
  const peak = 1 - Math.abs(t - 0.5) * 2;
  const eased = Easing.out(Easing.cubic)(clamp(peak, 0, 1));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 40 }}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {active.kind === 'iris' ? (
          <g>
            <circle cx={520} cy={920} r={eased * 1360} fill={active.color} opacity={0.96} />
            <circle
              cx={520}
              cy={920}
              r={Math.max(0, eased * 1360 - 44)}
              fill="none"
              stroke={active.accent}
              strokeWidth={18 * eased}
              opacity={0.85}
            />
          </g>
        ) : active.kind === 'radar' ? (
          <g>
            <circle cx={520} cy={940} r={eased * 1320} fill={active.color} opacity={0.94} />
            {[0.45, 0.72, 0.92].map((f, i) => (
              <circle
                key={`v5tr-${i}`}
                cx={520}
                cy={940}
                r={eased * 1320 * f}
                fill="none"
                stroke={active.accent}
                strokeWidth={7 * eased}
                opacity={0.75}
              />
            ))}
          </g>
        ) : (
          <g transform={`translate(${interpolate(t, [0, 1], [-1460, 1460], clampOpts)}, 0)`}>
            <polygon points="0,0 1320,0 1040,1920 -280,1920" fill={active.color} opacity={0.97} />
            <polygon points="1220,0 1340,0 1060,1920 940,1920" fill={active.accent} opacity={0.9} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Fixed-seed SVG paper grain unifying all flat cel-shaded vector layers (zero jitter).
 */
export const StaticGrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: 'overlay', zIndex: 55 }}>
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      <defs>
        <filter id="v5PaperGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="17" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="1080" height="1920" filter="url(#v5PaperGrain)" />
    </svg>
  </AbsoluteFill>
);

/**
 * Clean Unboxed Pure-White Persian Captions inside Instagram Safe Zone:
 * - Honors right-hand Reels UI rail (paddingRight: 152px)
 * - Auto-hides during Scene 6B (1410..1500) so the Sunrise Horizon Comment CTA shines unobstructed
 */
export const AncV5CaptionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= TIMELINE.s6B.from) return null;

  const syncedFrame = frame - NARRATION_SYNC_OFFSET_FRAMES;
  const active = NARRATION_CAPTION_BEATS.find((c) => syncedFrame >= c.start && syncedFrame < c.end);
  if (!active) return null;

  const local = syncedFrame - active.start;
  const dur = active.end - active.start;
  const fadeIn = interpolate(local, [0, 5], [0, 1], clampOpts);
  const fadeOut = interpolate(local, [Math.max(5, dur - 5), dur], [1, 0], clampOpts);
  const opacity = Math.min(fadeIn, fadeOut);
  const slideY = interpolate(local, [0, 6], [10, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 60,
        justifyContent: 'flex-end',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 365,
          height: 225,
          background:
            'linear-gradient(180deg, rgba(6, 10, 28, 0) 0%, rgba(6, 10, 28, 0.54) 55%, rgba(6, 10, 28, 0) 100%)',
          opacity,
        }}
      />

      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: 60,
          right: 152,
          bottom: 446,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          opacity,
          transform: `translateY(${slideY.toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: DEFAULT_FONT_FAMILY,
            fontSize: 40,
            fontWeight: 900,
            lineHeight: 1.38,
            textAlign: 'center',
            color: '#FFFFFF',
            textShadow: '0 3px 0 rgba(7, 11, 34, 0.94), 0 6px 18px rgba(4, 8, 26, 0.72)',
            letterSpacing: '-0.01em',
          }}
        >
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
