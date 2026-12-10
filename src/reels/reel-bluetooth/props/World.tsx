import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom } from '../../../engine';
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

export type BtWorldMotif =
  | 'twilightCity'
  | 'mythCrimson'
  | 'petrolRadio'
  | 'beaconCobalt'
  | 'cryptoVault'
  | 'emeraldTrust'
  | 'spectrumGrid'
  | 'soundStudio'
  | 'wallSection'
  | 'finaleHorizon';

export interface BtWorldPalette {
  top: string;
  mid: string;
  bottom: string;
  halo: string;
  haloInner: string;
  sunbeam: string;
  ribbonA: string;
  ribbonB: string;
  moteColor: string;
  floor?: string;
  floorRim?: string;
}

export const BT_PALETTES: Record<BtWorldMotif, BtWorldPalette> = {
  twilightCity: {
    top: '#0D133D',
    mid: '#1B2D7A',
    bottom: '#0E4878',
    halo: '#38BDF8',
    haloInner: '#FACC15',
    sunbeam: '#7DD3FC',
    ribbonA: '#312E81',
    ribbonB: '#0284C7',
    moteColor: '#FEF08A',
    floor: '#0B1B48',
    floorRim: '#38BDF8',
  },
  mythCrimson: {
    top: '#4A0827',
    mid: '#881337',
    bottom: '#3B0726',
    halo: '#FB7185',
    haloInner: '#FACC15',
    sunbeam: '#FDA4AF',
    ribbonA: '#9F1239',
    ribbonB: '#BE185D',
    moteColor: '#FDE047',
  },
  petrolRadio: {
    top: '#062642',
    mid: '#0E5B75',
    bottom: '#0D4353',
    halo: '#22D3EE',
    haloInner: '#5EEAD4',
    sunbeam: '#67E8F9',
    ribbonA: '#0891B2',
    ribbonB: '#0F766E',
    moteColor: '#A5F3FC',
  },
  beaconCobalt: {
    top: '#0B1D4A',
    mid: '#0E4C78',
    bottom: '#123363',
    halo: '#38BDF8',
    haloInner: '#FEF08A',
    sunbeam: '#FACC15',
    ribbonA: '#1D4ED8',
    ribbonB: '#0891B2',
    moteColor: '#FEF08A',
  },
  cryptoVault: {
    top: '#180B42',
    mid: '#3B167A',
    bottom: '#220E58',
    halo: '#A855F7',
    haloInner: '#FACC15',
    sunbeam: '#FDE047',
    ribbonA: '#5B21B6',
    ribbonB: '#7E22CE',
    moteColor: '#FACC15',
  },
  emeraldTrust: {
    top: '#053835',
    mid: '#0F766E',
    bottom: '#0A445C',
    halo: '#34D399',
    haloInner: '#FEF08A',
    sunbeam: '#6EE7B7',
    ribbonA: '#047857',
    ribbonB: '#0E7490',
    moteColor: '#FEF08A',
    floor: '#062C34',
    floorRim: '#34D399',
  },
  spectrumGrid: {
    top: '#08143B',
    mid: '#122E6E',
    bottom: '#0B1E4F',
    halo: '#38BDF8',
    haloInner: '#22D3EE',
    sunbeam: '#38BDF8',
    ribbonA: '#1E40AF',
    ribbonB: '#0369A1',
    moteColor: '#7DD3FC',
  },
  soundStudio: {
    top: '#240942',
    mid: '#6B186F',
    bottom: '#320B54',
    halo: '#F472B6',
    haloInner: '#FACC15',
    sunbeam: '#FB7185',
    ribbonA: '#86198F',
    ribbonB: '#BE185D',
    moteColor: '#FEF08A',
  },
  wallSection: {
    top: '#181444',
    mid: '#2E2368',
    bottom: '#3A1940',
    halo: '#FB923C',
    haloInner: '#FACC15',
    sunbeam: '#FDBA74',
    ribbonA: '#4338CA',
    ribbonB: '#7C2D12',
    moteColor: '#FDBA74',
    floor: '#1A133A',
    floorRim: '#6366F1',
  },
  finaleHorizon: {
    top: '#0B3E5E',
    mid: '#0E7490',
    bottom: '#1E1B5E',
    halo: '#5EEAD4',
    haloInner: '#FEF08A',
    sunbeam: '#FACC15',
    ribbonA: '#0284C7',
    ribbonB: '#0F766E',
    moteColor: '#FEF08A',
  },
};

const BG_STARS = Array.from({ length: 24 }, (_, i) => ({
  x: 55 + seededRandom(1103 + i * 29) * 970,
  y: 95 + seededRandom(1151 + i * 23) * 1280,
  r: 3.5 + seededRandom(1213 + i * 17) * 5.8,
  isDiamond: i % 3 === 0,
  phase: seededRandom(1259 + i * 13) * Math.PI * 2,
}));

const FG_EDGE_MOTES = Array.from({ length: 12 }, (_, i) => ({
  x: i % 2 === 0 ? 28 + seededRandom(2111 + i * 19) * 105 : 945 + seededRandom(2153 + i * 19) * 105,
  y: 220 + seededRandom(2207 + i * 23) * 1200,
  r: 4.5 + seededRandom(2251 + i * 13) * 7.5,
  speed: 0.75 + seededRandom(2309 + i * 11) * 1.2,
  phase: seededRandom(2351 + i * 7) * Math.PI * 2,
}));

const RIBBON_PILLS = [
  { x: -120, y: 220, w: 420, h: 74, speed: 0.34, alt: false },
  { x: 690, y: 390, w: 460, h: 86, speed: -0.28, alt: true },
  { x: -90, y: 980, w: 390, h: 72, speed: 0.25, alt: true },
  { x: 740, y: 1180, w: 440, h: 82, speed: -0.32, alt: false },
];

const CITY_BLOCKS = [
  { x: 20, w: 96, h: 250, lit: true },
  { x: 128, w: 72, h: 190, lit: false },
  { x: 212, w: 110, h: 310, lit: true },
  { x: 334, w: 84, h: 220, lit: false },
  { x: 432, w: 118, h: 270, lit: true },
  { x: 562, w: 86, h: 205, lit: false },
  { x: 660, w: 108, h: 295, lit: true },
  { x: 780, w: 78, h: 185, lit: false },
  { x: 870, w: 115, h: 265, lit: true },
  { x: 996, w: 92, h: 225, lit: false },
];

/**
 * Shared Kurzgesagt SVG `<defs>` with unique `bt` prefixes:
 * Directional stipple/halftone shading patterns + luminance edge masks.
 */
export const KurzgesagtBtDefs: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    <pattern id={`${prefix}StippleDark`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.2" fill="#0F0B3A" opacity="0.52" />
      <circle cx="12" cy="11" r="1.6" fill="#1E1B5E" opacity="0.4" />
      <circle cx="12" cy="4" r="1.1" fill="#0F0B3A" opacity="0.3" />
    </pattern>

    <pattern id={`${prefix}StippleCyan`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.1" fill="#075985" opacity="0.46" />
      <circle cx="12" cy="11" r="1.5" fill="#0E7490" opacity="0.36" />
      <circle cx="12" cy="3" r="1.0" fill="#38BDF8" opacity="0.22" />
    </pattern>

    <pattern id={`${prefix}StippleWarm`} width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="5" r="2.1" fill="#7C1D3F" opacity="0.48" />
      <circle cx="12" cy="12" r="1.6" fill="#9A1F40" opacity="0.38" />
      <circle cx="13" cy="4" r="1.0" fill="#FDE047" opacity="0.2" />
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
 * Authentic Flat Stepped Concentric Kurzgesagt Halo (zero airbrushed radial blur).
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
      <ellipse cx={cx} cy={cy} rx={rx} ry={rY} fill={color} opacity={0.09} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.74} ry={rY * 0.74} fill={color} opacity={0.12} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.5} ry={rY * 0.5} fill={inner} opacity={0.14} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.28} ry={rY * 0.28} fill={inner} opacity={0.16} />
    </g>
  );
};

/**
 * Signature Kurzgesagt Geometric PopBurst rays firing on key narrative impacts.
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
  radius = 128,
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
  const fade = interpolate(localFrame, [0, 3, duration * 0.6, duration], [0, 1, 0.94, 0], clampOpts);
  const r1 = radius * (0.24 + prog * 0.62);
  const r2 = radius * (0.5 + prog * 0.56);
  const sw = Math.max(2.5, 8 * (1 - prog * 0.6));

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.16;
        return (
          <g key={`btpb-${i}`}>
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
                cx={Math.cos(a + Math.PI / rays) * (r2 * 0.88)}
                cy={Math.sin(a + Math.PI / rays) * (r2 * 0.88)}
                r={Math.max(2, 5.2 * (1 - prog * 0.55))}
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
 * Crisp 4-point Kurzgesagt diamond sparkles positioned deliberately clear of headlines.
 */
export const DiamondSparkles: React.FC<{
  frame: number;
  points: ReadonlyArray<readonly [number, number]>;
  color?: string;
}> = ({ frame, points, color = '#FEF08A' }) => (
  <g>
    {points.map(([x, y], i) => {
      const s = 0.62 + 0.44 * Math.sin(frame * 0.15 + i * 1.9);
      const r = 20 * s;
      const m = r * 0.26;
      return (
        <path
          key={`dsp-${i}`}
          d={`M ${x} ${y - r} L ${x + m} ${y - m} L ${x + r} ${y} L ${x + m} ${y + m} L ${x} ${y + r} L ${x - m} ${y + m} L ${x - r} ${y} L ${x - m} ${y - m} Z`}
          fill={i % 2 === 0 ? color : '#FFFFFF'}
          opacity={0.9}
        />
      );
    })}
  </g>
);

/**
 * Full-bleed 3-Layer Multiplane Kurzgesagt World Stage (0.35x Far / 1.0x Stage / 1.32x Foreground).
 * Shifts color worlds and geometric far-layer art cleanly per narrative beat.
 */
export const KurzgesagtWorldStage: React.FC<{
  motif: BtWorldMotif;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRotate?: number;
  shake?: number;
  haloY?: number;
  showSunbeams?: boolean;
  floorY?: number;
  children?: React.ReactNode;
}> = ({
  motif,
  frame,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  cameraRotate = 0,
  shake = 0,
  haloY = 890,
  showSunbeams = true,
  floorY,
  children,
}) => {
  const palette = BT_PALETTES[motif];
  const breatheX = Math.sin(frame * 0.022) * 5.5;
  const breatheY = Math.cos(frame * 0.028) * 4.5;
  const shakeX = shake > 0 ? Math.sin(frame * 2.9) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.3) * shake * 0.72 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${palette.top} 0%, ${palette.mid} 56%, ${palette.bottom} 100%)`,
      }}
    >
      {/* LAYER 1: Far Parallax Atmosphere & Motif Silhouette (0.35x) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 0.35}px, ${totalY * 0.35}px) scale(${1 + (cameraScale - 1) * 0.35})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <SteppedHalo
          cx={540}
          cy={haloY}
          rx={840}
          ry={840}
          color={palette.halo}
          innerColor={palette.haloInner}
          opacity={0.95}
        />

        {showSunbeams ? (
          <g transform={`translate(540, ${haloY}) rotate(${frame * 0.14})`} opacity={0.075}>
            {Array.from({ length: 12 }, (_, idx) => (
              <polygon
                key={`btray-${idx}`}
                points="0,0 -74,-1280 74,-1280"
                fill={palette.sunbeam}
                transform={`rotate(${idx * 30})`}
              />
            ))}
          </g>
        ) : null}

        {/* Stepped flat pill nebula ribbons kept away from top headline zone */}
        {RIBBON_PILLS.map((r, idx) => {
          const dx = Math.sin(frame * 0.014 + idx * 1.6) * 28 * r.speed;
          return (
            <g key={`btrib-${idx}`} transform={`translate(${dx}, 0)`} opacity={0.22}>
              <rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                rx={r.h / 2}
                fill={r.alt ? palette.ribbonB : palette.ribbonA}
              />
              <rect
                x={r.x + r.w * 0.18}
                y={r.y + r.h * 0.16}
                width={r.w * 0.62}
                height={r.h * 0.42}
                rx={r.h * 0.21}
                fill={palette.halo}
                opacity={0.34}
              />
            </g>
          );
        })}

        {/* Motif-specific geometric architectural/world silhouettes */}
        {motif === 'twilightCity' ? (
          <g opacity={0.42}>
            {CITY_BLOCKS.map((b, idx) => (
              <g key={`cty-${idx}`}>
                <rect x={b.x} y={1365 - b.h} width={b.w} height={b.h + 180} rx={10} fill="#0A1438" />
                {b.lit
                  ? [0, 1, 2, 3].map((row) => (
                      <rect
                        key={`cw-${idx}-${row}`}
                        x={b.x + 18}
                        y={1390 - b.h + row * 42}
                        width={b.w - 36}
                        height={14}
                        rx={7}
                        fill={row % 2 === 0 ? '#FACC15' : '#38BDF8'}
                        opacity={0.32 + 0.18 * Math.sin(frame * 0.06 + idx + row)}
                      />
                    ))
                  : null}
              </g>
            ))}
          </g>
        ) : null}

        {motif === 'cryptoVault' ? (
          <g transform={`translate(540, 880)`} opacity={0.2}>
            <g transform={`rotate(${frame * 0.35})`}>
              <circle cx={0} cy={0} r={430} fill="none" stroke="#C084FC" strokeWidth={8} strokeDasharray="48 28" />
            </g>
            <g transform={`rotate(${-frame * 0.28})`}>
              <circle cx={0} cy={0} r={340} fill="none" stroke="#FACC15" strokeWidth={5} strokeDasharray="18 24" />
            </g>
          </g>
        ) : null}

        {motif === 'spectrumGrid' ? (
          <g opacity={0.14}>
            {Array.from({ length: 9 }, (_, col) => (
              <line
                key={`sgv-${col}`}
                x1={100 + col * 110}
                y1={240}
                x2={100 + col * 110}
                y2={1440}
                stroke="#38BDF8"
                strokeWidth={2}
              />
            ))}
          </g>
        ) : null}

        {motif === 'soundStudio' ? (
          <g opacity={0.16}>
            {[560, 890, 1180].map((wy, idx) => {
              const s = Math.sin(frame * 0.05 + idx * 1.7) * 32;
              return (
                <path
                  key={`ssw-${idx}`}
                  d={`M -40 ${wy} Q 260 ${wy - 70 + s} 540 ${wy} T 1120 ${wy}`}
                  fill="none"
                  stroke={idx === 1 ? '#FACC15' : '#F472B6'}
                  strokeWidth={idx === 1 ? 7 : 4.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}

        {/* Twinkling 4-point diamond stars & tiny cosmos specks (avoiding headline band y 270..470 center) */}
        {BG_STARS.map((s, idx) => {
          if (s.y > 260 && s.y < 485 && s.x > 160 && s.x < 920) {
            return null;
          }
          const tw = 0.3 + 0.7 * Math.sin(frame * 0.11 + s.phase);
          if (s.isDiamond) {
            const d = s.r * (0.85 + tw * 0.45);
            const m = d * 0.25;
            return (
              <path
                key={`btst-${idx}`}
                d={`M ${s.x} ${s.y - d} L ${s.x + m} ${s.y - m} L ${s.x + d} ${s.y} L ${s.x + m} ${s.y + m} L ${s.x} ${s.y + d} L ${s.x - m} ${s.y + m} L ${s.x - d} ${s.y} L ${s.x - m} ${s.y - m} Z`}
                fill={idx % 2 === 0 ? '#FEF08A' : '#FFFFFF'}
                opacity={tw * 0.62}
              />
            );
          }
          return (
            <circle
              key={`btst-${idx}`}
              cx={s.x}
              cy={s.y}
              r={s.r * 0.55}
              fill="#FFFFFF"
              opacity={tw * 0.48}
            />
          );
        })}

        {floorY !== undefined && palette.floor ? (
          <g>
            <rect x={-90} y={floorY} width={1260} height={1920 - floorY + 180} fill={palette.floor} />
            {palette.floorRim ? (
              <rect x={-90} y={floorY} width={1260} height={10} fill={palette.floorRim} opacity={0.75} />
            ) : null}
          </g>
        ) : null}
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

      {/* LAYER 3: Foreground Edge Parallax Depth Motes (1.32x — strictly in left/right edge margins) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...overlaySvgStyle,
          transform: `translate(${totalX * 1.32}px, ${totalY * 1.32}px)`,
          zIndex: 18,
        }}
      >
        {FG_EDGE_MOTES.map((m, idx) => {
          const my = (((m.y - frame * m.speed) % 1260) + 1260) % 1260 + 180;
          const mx = m.x + Math.sin(frame * 0.045 + m.phase) * 12;
          return (
            <circle
              key={`btfgm-${idx}`}
              cx={mx}
              cy={my}
              r={m.r}
              fill={palette.moteColor}
              opacity={0.2 + 0.14 * Math.sin(frame * 0.08 + m.phase)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

interface TransitionSpec {
  at: number;
  kind: 'iris' | 'sweep' | 'radar';
  primary: string;
  secondary: string;
  accent: string;
}

const BT_TRANSITIONS: readonly TransitionSpec[] = [
  { at: CUES.s2Start, kind: 'iris', primary: '#881337', secondary: '#FB7185', accent: '#FACC15' },
  { at: CUES.s3Start, kind: 'radar', primary: '#0E5B75', secondary: '#22D3EE', accent: '#FEF08A' },
  { at: CUES.s5Start, kind: 'iris', primary: '#3B167A', secondary: '#A855F7', accent: '#FACC15' },
  { at: CUES.s6Start, kind: 'radar', primary: '#0F766E', secondary: '#34D399', accent: '#FEF08A' },
  { at: CUES.s7Start, kind: 'sweep', primary: '#122E6E', secondary: '#38BDF8', accent: '#FACC15' },
  { at: CUES.s9Start, kind: 'iris', primary: '#6B186F', secondary: '#F472B6', accent: '#FACC15' },
  { at: CUES.s10Start, kind: 'sweep', primary: '#2E2368', secondary: '#FB923C', accent: '#FEF08A' },
  { at: CUES.s11Start, kind: 'radar', primary: '#0E7490', secondary: '#5EEAD4', accent: '#FACC15' },
  { at: CUES.s12Start, kind: 'iris', primary: '#0F766E', secondary: '#38BDF8', accent: '#FEF08A' },
];

/**
 * Story-Matched Kurzgesagt Geometric Transition Overlay (Radar Rings, Iris Wipes, Diagonal Sweeps).
 */
export const BluetoothTransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const active = BT_TRANSITIONS.find((tr) => frame >= tr.at - 9 && frame <= tr.at + 11);
  if (!active) {
    return null;
  }

  const local = frame - (active.at - 9);
  const prog = interpolate(local, [0, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  if (active.kind === 'sweep') {
    const sweepY = interpolate(prog, [0, 1], [-1100, 2400], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
        <g transform={`translate(540, ${sweepY}) rotate(-10) translate(-540, 0)`}>
          <rect x={-320} y={-220} width={1720} height={440} fill={active.primary} />
          <rect x={-320} y={135} width={1720} height={120} fill={active.secondary} />
          <rect x={-320} y={236} width={1720} height={28} fill={active.accent} />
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
        <circle cx={540} cy={920} r={r1} fill="none" stroke={active.primary} strokeWidth={230 * envOp} opacity={envOp} />
        <circle cx={540} cy={920} r={r2} fill="none" stroke={active.secondary} strokeWidth={82 * envOp} opacity={envOp} />
        <circle
          cx={540}
          cy={920}
          r={r2 * 0.88}
          fill="none"
          stroke={active.accent}
          strokeWidth={18 * envOp}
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
          strokeWidth={Math.min(92, bandW * 0.34)}
        />
      ) : null}
      <circle
        cx={540}
        cy={920}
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
  opacity: 0.065,
  zIndex: 25,
};

/**
 * Subtle Fixed-Seed Static Paper Grain unifying all flat Kurzgesagt vectors.
 */
export const StaticGrainOverlay: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={grainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="btPaperGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.72"
          numOctaves="3"
          seed="17"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#btPaperGrain)" />
  </svg>
);

const captionScrimStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 515,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 84,
  paddingLeft: 80,
  paddingRight: 146,
  background:
    'linear-gradient(to top, rgba(10, 8, 36, 0.88) 0%, rgba(10, 8, 36, 0.48) 54%, rgba(10, 8, 36, 0) 100%)',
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
  lineHeight: 1.48,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.2,
  textShadow: '0 5px 0 rgba(12, 10, 44, 0.96), 0 2px 0 rgba(12, 10, 44, 0.9)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

/**
 * Clean Pure-White Persian Captions strictly inside Instagram Reels safe zone.
 * Zero colored keyword underlines, zero translucent boxes, auto-hidden on CTA.
 */
export const CaptionOverlay: React.FC = () => {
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
