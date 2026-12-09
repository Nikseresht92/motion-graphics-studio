import React from 'react';
import { Easing, interpolate } from 'remotion';
import { seededRandom } from '../../engine';
import { CUES } from './timings';

/**
 * Shared authentic Kurzgesagt-style SVG defs & visual primitives for ReelGPSV2:
 * - Hue-shifted stipple / halftone patterns + directional luminance shadow masks
 * - Chapter-specific multi-depth parallax backdrops (desert, myth, space, atomic, storm, radar, iso, finale)
 * - 4-point diamond starfield + shooting comets
 * - Expressive minimalist Kurzgesagt character faces & iconic geometric bird mascot (explorer / astronaut)
 * - Flat cel-shaded hero KurzgesagtSatellite component with optional expressive face
 * - Match-Cut geometric scene transitions & Layer 3 foreground parallax
 */
export const KurzgesagtGpsPatterns: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    {/* Deep violet-indigo stipple for night/space & dark shadows */}
    <pattern id={`${prefix}StippleDark`} width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.6" fill="#140A3D" opacity="0.56" />
      <circle cx="13" cy="12" r="1.9" fill="#2A1666" opacity="0.44" />
      <circle cx="14" cy="4" r="1.2" fill="#140A3D" opacity="0.34" />
      <circle cx="5" cy="14" r="1.4" fill="#3B1D80" opacity="0.32" />
    </pattern>

    {/* Crisp pale periwinkle/white stipple for luminous rims */}
    <pattern id={`${prefix}StippleLight`} width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="5" cy="6" r="2.1" fill="#FFFFFF" opacity="0.34" />
      <circle cx="15" cy="14" r="1.5" fill="#E0F2FE" opacity="0.24" />
      <circle cx="14" cy="5" r="1.05" fill="#FFFFFF" opacity="0.18" />
    </pattern>

    {/* Hue-shifted warm berry-amber stipple for gold foil, desert mesas & alert shapes */}
    <pattern id={`${prefix}StippleWarm`} width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="5" cy="5" r="2.4" fill="#9A3412" opacity="0.46" />
      <circle cx="15" cy="14" r="1.8" fill="#881337" opacity="0.38" />
      <circle cx="15" cy="5" r="1.1" fill="#7C2D12" opacity="0.28" />
      <circle cx="6" cy="15" r="1.3" fill="#FDE047" opacity="0.2" />
    </pattern>

    {/* Deep ocean/cyan stipple for Earth oceans, glass & radar surfaces */}
    <pattern id={`${prefix}StippleCyan`} width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="5" cy="5" r="2.3" fill="#075985" opacity="0.44" />
      <circle cx="14" cy="13" r="1.6" fill="#0E7490" opacity="0.34" />
      <circle cx="13" cy="4" r="1.1" fill="#38BDF8" opacity="0.24" />
    </pattern>

    {/* Directional luminance stipple masks (concentrates along shadow edge) */}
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

export type GpsBackdropTheme =
  | 'desert'
  | 'myth'
  | 'space'
  | 'atomic'
  | 'storm'
  | 'radar'
  | 'iso'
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

const GPS_NEBULA_RIBBONS: NebulaRibbon[] = [
  { x: -120, y: -280, w: 540, h: 108, color: '#4338CA', innerColor: '#818CF8', opacity: 0.25, speed: 0.4, depth: 0.5 },
  { x: 240, y: -190, w: 460, h: 82, color: '#0284C7', innerColor: '#38BDF8', opacity: 0.2, speed: -0.32, depth: 0.8 },
  { x: 540, y: -320, w: 600, h: 120, color: '#6D28D9', innerColor: '#A78BFA', opacity: 0.24, speed: 0.3, depth: 0.45 },
  { x: -90, y: 120, w: 460, h: 88, color: '#0D9488', innerColor: '#2DD4BF', opacity: 0.2, speed: 0.38, depth: 1.0 },
  { x: 580, y: 210, w: 560, h: 102, color: '#D97706', innerColor: '#FBBF24', opacity: 0.16, speed: -0.35, depth: 1.1 },
  { x: 100, y: 470, w: 620, h: 112, color: '#3730A3', innerColor: '#6366F1', opacity: 0.22, speed: 0.3, depth: 0.7 },
  { x: 620, y: 690, w: 500, h: 92, color: '#0284C7', innerColor: '#38BDF8', opacity: 0.2, speed: -0.4, depth: 1.2 },
  { x: -95, y: 780, w: 530, h: 98, color: '#5B21B6', innerColor: '#A855F7', opacity: 0.22, speed: 0.34, depth: 0.85 },
];

const STORM_RAINDROPS = Array.from({ length: 16 }, (_, i) => ({
  x: 60 + seededRandom(2101 + i * 29) * 960,
  y: -180 + seededRandom(2143 + i * 19) * 1240,
  len: 26 + seededRandom(2179 + i * 17) * 32,
  speed: 8 + seededRandom(2207 + i * 13) * 7,
}));

export const KurzgesagtGpsBackdrop: React.FC<{
  localFrame: number;
  theme: GpsBackdropTheme;
  opacity?: number;
}> = ({ localFrame, theme, opacity = 1 }) => {
  const paletteOverride =
    theme === 'myth'
      ? [
          { main: '#E11D48', inner: '#FB7185' },
          { main: '#BE123C', inner: '#F43F5E' },
          { main: '#9F1239', inner: '#F59E0B' },
          { main: '#C2410C', inner: '#FBBF24' },
        ]
      : theme === 'atomic' || theme === 'radar'
        ? [
            { main: '#0284C7', inner: '#38BDF8' },
            { main: '#0D9488', inner: '#2DD4BF' },
            { main: '#0369A1', inner: '#7DD3FC' },
            { main: '#155E75', inner: '#22D3EE' },
          ]
        : theme === 'iso' || theme === 'finale'
          ? [
              { main: '#059669', inner: '#34D399' },
              { main: '#0284C7', inner: '#38BDF8' },
              { main: '#4F46E5', inner: '#818CF8' },
              { main: '#CA8A04', inner: '#FACC15' },
            ]
          : null;

  const farX = Math.sin(localFrame * 0.011) * 14;
  const farY = Math.cos(localFrame * 0.009) * 10;

  return (
    <g opacity={opacity}>
      {/* Layer 1 Far Parallax World Motif */}
      <g transform={`translate(${farX * 0.5}, ${farY * 0.5})`}>
        {theme === 'space' || theme === 'finale' ? (
          <g>
            {/* Iconic Kurzgesagt Ringed Pastel Planet */}
            <g transform="translate(895, 110) rotate(-18)" opacity={theme === 'finale' ? 0.58 : 0.44}>
              <ellipse cx={0} cy={0} rx={120} ry={26} fill="none" stroke="#FACC15" strokeWidth={11} opacity={0.48} />
              <circle cx={0} cy={0} r={62} fill={theme === 'finale' ? '#14B8A6' : '#7C3AED'} />
              <path
                d="M -38 -46 A 62 62 0 0 1 52 34 A 62 62 0 0 1 -54 -20 Z"
                fill={theme === 'finale' ? '#0F766E' : '#4C1D95'}
                opacity={0.55}
              />
              <path d="M -120 0 A 120 26 0 0 0 120 0" fill="none" stroke="#FEF08A" strokeWidth={11} strokeLinecap="round" />
            </g>
            {/* Distant Coral-Rose Moon */}
            <g transform="translate(128, 790)" opacity={0.36}>
              <circle cx={0} cy={0} r={40} fill="#F472B6" />
              <circle cx={14} cy={-10} r={34} fill={theme === 'finale' ? '#0D4B59' : '#0A1E46'} />
            </g>
          </g>
        ) : null}

        {theme === 'desert' ? (
          <g>
            {/* Warm Midnight Crescent Moon */}
            <g transform="translate(875, 115)" opacity={0.78}>
              <circle cx={0} cy={0} r={54} fill="#FEF08A" />
              <circle cx={18} cy={-12} r={48} fill="#14123D" />
            </g>
            {/* Distant stepped flat desert mesa ridges */}
            <path
              d="M -60 880 L 140 730 L 290 730 L 380 845 L 540 845 L 670 710 L 840 710 L 950 820 L 1140 790 L 1140 1120 L -60 1120 Z"
              fill="#261A5E"
              opacity={0.58}
            />
          </g>
        ) : null}

        {theme === 'myth' ? (
          <g opacity={0.26}>
            {/* Concentric flat alert radar pulses */}
            {[220, 380, 540].map((r, idx) => (
              <circle
                key={`mr-${idx}`}
                cx={540}
                cy={520}
                r={r + ((localFrame * 1.4 + idx * 45) % 120)}
                fill="none"
                stroke="#FB7185"
                strokeWidth={5}
                strokeDasharray="24 22"
                opacity={0.55 - idx * 0.14}
              />
            ))}
          </g>
        ) : null}

        {theme === 'atomic' ? (
          <g opacity={0.2}>
            {/* Giant rotating Cesium atomic orbital rings */}
            <g transform={`translate(540, 520) rotate(${localFrame * 0.28})`}>
              <ellipse cx={0} cy={0} rx={420} ry={145} fill="none" stroke="#5EEAD4" strokeWidth={4} strokeDasharray="18 22" />
              <ellipse cx={0} cy={0} rx={420} ry={145} fill="none" stroke="#FACC15" strokeWidth={4} transform="rotate(60)" strokeDasharray="18 22" />
              <ellipse cx={0} cy={0} rx={420} ry={145} fill="none" stroke="#38BDF8" strokeWidth={4} transform="rotate(120)" strokeDasharray="18 22" />
            </g>
          </g>
        ) : null}

        {theme === 'storm' ? (
          <g opacity={0.26}>
            {/* Slanted flat geometric Kurzgesagt rain streaks */}
            {STORM_RAINDROPS.map((d, i) => {
              const ry = (((d.y + localFrame * d.speed) % 1280) + 1280) % 1280 - 180;
              return (
                <line
                  key={`sr-${i}`}
                  x1={d.x}
                  y1={ry}
                  x2={d.x - d.len * 0.25}
                  y2={ry + d.len}
                  stroke="#7DD3FC"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}

        {theme === 'radar' ? (
          <g opacity={0.2}>
            {/* Flat latitude/longitude radar polar rings */}
            <g transform="translate(540, 535)">
              {[180, 320, 460].map((r, i) => (
                <circle
                  key={`rr-${i}`}
                  cx={0}
                  cy={0}
                  r={r}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={2.5}
                  strokeDasharray="10 18"
                />
              ))}
              <line x1={-500} y1={0} x2={500} y2={0} stroke="#38BDF8" strokeWidth={2} />
              <line x1={0} y1={-500} x2={0} y2={500} stroke="#38BDF8" strokeWidth={2} />
            </g>
          </g>
        ) : null}

        {theme === 'iso' ? (
          <g opacity={0.18}>
            {/* Subtle tilted isometric blueprint grid lines */}
            {[-2, -1, 0, 1, 2, 3].map((k) => (
              <g key={`ig-${k}`}>
                <line x1={-100} y1={240 + k * 140} x2={1180} y2={620 + k * 140} stroke="#7DD3FC" strokeWidth={2.5} />
                <line x1={-100} y1={620 + k * 140} x2={1180} y2={240 + k * 140} stroke="#7DD3FC" strokeWidth={2.5} />
              </g>
            ))}
          </g>
        ) : null}
      </g>

      {/* Layer 2 Mid Parallax: Stepped Flat Kurzgesagt Nebula Ribbons */}
      {GPS_NEBULA_RIBBONS.map((r, i) => {
        const dx = Math.sin(localFrame * 0.016 + i * 1.4) * 26 * r.speed * r.depth;
        const dy = Math.cos(localFrame * 0.012 + i * 1.1) * 8 * r.depth;
        const swatch = paletteOverride
          ? paletteOverride[i % paletteOverride.length]
          : { main: r.color, inner: r.innerColor };
        const innerH = r.h * 0.44;
        const innerW = r.w * 0.66;
        return (
          <g key={`gps-neb-${i}`} opacity={r.opacity} transform={`translate(${dx}, ${dy})`}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={swatch.main} />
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
 * Signature Kurzgesagt Minimalist Character Face
 */
export const KurzgesagtFace: React.FC<{
  mood: 'happy' | 'curious' | 'focused' | 'panicked' | 'proud';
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
  const cheekColor = mood === 'panicked' ? '#FB7185' : '#F472B6';

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={-32} cy={12} rx={9} ry={5.5} fill={cheekColor} opacity={0.44} />
      <ellipse cx={32} cy={12} rx={9} ry={5.5} fill={cheekColor} opacity={0.44} />

      {mood === 'proud' ? (
        <g>
          <path d="M -32 -2 Q -21 -13 -10 -2" fill="none" stroke={eyeColor} strokeWidth={5} strokeLinecap="round" />
          <path d="M 10 -2 Q 21 -13 32 -2" fill="none" stroke={eyeColor} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : isBlinking ? (
        <g>
          <line x1={-30} y1={-4} x2={-13} y2={-4} stroke={eyeColor} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={13} y1={-4} x2={30} y2={-4} stroke={eyeColor} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ) : mood === 'panicked' ? (
        <g>
          {[-22, 22].map((ex, idx) => {
            const jx = Math.sin(frame * 1.9 + idx * 2.1) * 2.2;
            const jy = Math.cos(frame * 2.3 + idx * 1.4) * 2.2;
            return (
              <g key={`pe-${idx}`} transform={`translate(${ex}, -4)`}>
                <circle cx={0} cy={0} r={13.5} fill="#FFFFFF" />
                <circle cx={jx} cy={jy} r={5} fill="#1E1046" />
                <circle cx={jx - 2} cy={jy - 2} r={2} fill="#FFFFFF" />
              </g>
            );
          })}
          <line x1={-34} y1={-21} x2={-12} y2={-26} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
          <line x1={34} y1={-21} x2={12} y2={-26} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[-21, 21].map((ex, idx) => (
            <g key={`ne-${idx}`} transform={`translate(${ex}, -4)`}>
              <circle cx={0} cy={0} r={10} fill={eyeColor} />
              {darkSurface ? (
                <>
                  <circle cx={2} cy={1} r={5.4} fill={pupilColor} />
                  <circle cx={-3} cy={-3.2} r={3} fill="#FFFFFF" />
                </>
              ) : (
                <circle cx={-3} cy={-3} r={3.2} fill="#FFFFFF" />
              )}
            </g>
          ))}
          {mood === 'focused' ? (
            <g>
              <line x1={-32} y1={-18} x2={-11} y2={-14} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
              <line x1={32} y1={-18} x2={11} y2={-14} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      )}

      {mood === 'happy' || mood === 'proud' ? (
        <path d="M -13 12 Q 0 25 13 12" fill="none" stroke={eyeColor} strokeWidth={4.5} strokeLinecap="round" />
      ) : mood === 'curious' ? (
        <circle cx={0} cy={15} r={5.2} fill="none" stroke={eyeColor} strokeWidth={4} />
      ) : mood === 'focused' ? (
        <line x1={-10} y1={14} x2={10} y2={14} stroke={eyeColor} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <path
          d="M -16 18 Q -10 10 -4 18 Q 2 10 8 18 Q 14 10 18 18"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * Iconic Kurzgesagt Geometric Bird Mascot with GPS Explorer Cap or Space Astronaut Helmet!
 */
export const KurzgesagtBird: React.FC<{
  frame: number;
  scale?: number;
  facingLeft?: boolean;
  mood?: 'happy' | 'surprised' | 'curious';
  accessory?: 'none' | 'explorer' | 'astronaut';
}> = ({ frame, scale = 1, facingLeft = false, mood = 'happy', accessory = 'none' }) => {
  const bob =
    accessory === 'astronaut'
      ? Math.sin(frame * 0.09) * 8
      : mood === 'surprised'
        ? -Math.abs(Math.sin(frame * 0.35)) * 7
        : Math.sin(frame * 0.14) * 4;
  const wingFlap =
    mood === 'surprised'
      ? -28 + Math.sin(frame * 0.55) * 18
      : Math.sin(frame * 0.28) * 14;
  const isBlink = mood === 'happy' && frame % 78 >= 73;

  return (
    <g transform={`translate(0, ${bob}) scale(${facingLeft ? -scale : scale}, ${scale})`}>
      {/* Feet */}
      <line x1={-12} y1={32} x2={-16} y2={48} stroke="#F59E0B" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={-16} y1={48} x2={-6} y2={48} stroke="#F59E0B" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={12} y1={32} x2={10} y2={48} stroke="#D97706" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={10} y1={48} x2={22} y2={48} stroke="#D97706" strokeWidth={5.5} strokeLinecap="round" />

      {/* Plump stepped cerulean body */}
      <ellipse cx={-6} cy={14} rx={36} ry={28} fill="#0284C7" />
      <path d="M -42 14 A 36 28 0 0 0 30 14 A 36 24 0 0 1 -42 14 Z" fill="#0369A1" />
      {/* Tail feathers */}
      <path d="M -38 8 L -58 -4 L -46 18 L -58 26 L -34 24 Z" fill="#0EA5E9" />

      {/* White space suit collar & chest pack for astronaut bird */}
      {accessory === 'astronaut' ? (
        <g>
          <ellipse cx={-4} cy={14} rx={32} ry={24} fill="#F8FAFC" />
          <path d="M -36 14 A 32 24 0 0 0 28 14 A 32 20 0 0 1 -36 14 Z" fill="#CBD5E1" />
          <rect x={-12} y={5} width={22} height={15} rx={5} fill="#38BDF8" />
          <circle cx={-4} cy={12.5} r={3} fill="#FACC15" />
          <circle cx={4} cy={12.5} r={3} fill="#34D399" />
          <rect x={-10} y={-2} width={44} height={9} rx={4.5} fill="#F59E0B" />
        </g>
      ) : null}

      {/* Wing */}
      <g transform={`translate(-8, 12) rotate(${wingFlap})`}>
        <path
          d="M 0 -8 C -18 -6 -28 14 -14 24 C -2 30 16 18 14 2 C 12 -6 6 -8 0 -8 Z"
          fill={accessory === 'astronaut' ? '#E2E8F0' : '#38BDF8'}
        />
        <path
          d="M -16 14 C -6 24 10 18 12 6 C 4 14 -8 16 -16 14 Z"
          fill={accessory === 'astronaut' ? '#94A3B8' : '#0EA5E9'}
        />
      </g>

      {/* Head */}
      <circle cx={14} cy={-18} r={26} fill="#38BDF8" />
      <path d="M -10 -14 A 26 26 0 0 0 38 -14 A 24 18 0 0 1 -10 -14 Z" fill="#0EA5E9" opacity={0.6} />

      {/* Head tuft or Explorer sun hat */}
      {accessory === 'explorer' ? (
        <g>
          <ellipse cx={14} cy={-38} rx={36} ry={7} fill="#D97706" />
          <path d="M -10 -38 C -8 -58 36 -58 38 -38 Z" fill="#F59E0B" />
          <rect x={-10} y={-43} width={48} height={6} rx={3} fill="#14B8A6" />
        </g>
      ) : accessory === 'none' ? (
        <path d="M 8 -42 Q 12 -56 22 -48 Q 18 -40 16 -42 Z" fill="#7DD3FC" />
      ) : null}

      {/* Beak */}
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

      {/* Expressive Eye */}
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

      <circle cx={14} cy={-9} r={4.5} fill="#F472B6" opacity={0.55} />

      {/* Bubble Astronaut Helmet Glass Dome */}
      {accessory === 'astronaut' ? (
        <g>
          <circle
            cx={18}
            cy={-18}
            r={42}
            fill="#BAE6FD"
            fillOpacity={0.22}
            stroke="#E0F2FE"
            strokeWidth={4.5}
          />
          <path
            d="M -6 -42 A 34 34 0 0 1 28 -50"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={5.5}
            strokeLinecap="round"
            opacity={0.78}
          />
          {/* Mini radio antenna on helmet */}
          <line x1={-16} y1={-40} x2={-28} y2={-62} stroke="#F8FAFC" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={-28} cy={-64} r={6} fill="#FACC15" />
        </g>
      ) : null}

      {mood === 'surprised' ? (
        <g stroke="#FACC15" strokeWidth={4.2} strokeLinecap="round">
          <line x1={26} y1={-52} x2={34} y2={-66} />
          <line x1={38} y1={-44} x2={52} y2={-52} />
          <line x1={12} y1={-55} x2={12} y2={-68} />
        </g>
      ) : null}

      {mood === 'curious' ? (
        <text x={32} y={-50} fontSize={28} fontWeight={900} fill="#FACC15">
          ؟
        </text>
      ) : null}
    </g>
  );
};

/**
 * Signature Flat Cel-Shaded Kurzgesagt GPS Satellite
 */
export const KurzgesagtSatellite: React.FC<{
  frame?: number;
  scale?: number;
  rotation?: number;
  accentColor?: string;
  showFace?: boolean;
  mood?: 'happy' | 'curious' | 'focused' | 'proud';
}> = ({
  frame = 0,
  scale = 1,
  rotation = 0,
  accentColor = '#FACC15',
  showFace = false,
  mood = 'happy',
}) => {
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.22);
  return (
    <g transform={`rotate(${rotation}) scale(${scale})`}>
      {/* Solar Wing Connectors */}
      <rect x={-136} y={-6} width={272} height={12} rx={6} fill="#94A3B8" />

      {/* Left Solar Wing (Flat Stepped Cobalt + Grid) */}
      <g transform="translate(-148, -32)">
        <rect x={0} y={0} width={96} height={64} rx={12} fill="#0284C7" />
        <rect x={0} y={42} width={96} height={22} rx={10} fill="#0369A1" />
        <rect x={8} y={8} width={80} height={48} rx={6} fill="#0EA5E9" />
        <line x1={34} y1={8} x2={34} y2={56} stroke="#0369A1" strokeWidth={3} />
        <line x1={62} y1={8} x2={62} y2={56} stroke="#0369A1" strokeWidth={3} />
        <line x1={8} y1={32} x2={88} y2={32} stroke="#0369A1" strokeWidth={3} />
        {/* Crisp top specular bar */}
        <rect x={14} y={12} width={50} height={6} rx={3} fill="#BAE6FD" opacity={0.65} />
      </g>

      {/* Right Solar Wing */}
      <g transform="translate(52, -32)">
        <rect x={0} y={0} width={96} height={64} rx={12} fill="#0284C7" />
        <rect x={0} y={42} width={96} height={22} rx={10} fill="#0369A1" />
        <rect x={8} y={8} width={80} height={48} rx={6} fill="#0EA5E9" />
        <line x1={34} y1={8} x2={34} y2={56} stroke="#0369A1" strokeWidth={3} />
        <line x1={62} y1={8} x2={62} y2={56} stroke="#0369A1" strokeWidth={3} />
        <line x1={8} y1={32} x2={88} y2={32} stroke="#0369A1" strokeWidth={3} />
        <rect x={14} y={12} width={50} height={6} rx={3} fill="#BAE6FD" opacity={0.65} />
      </g>

      {/* Bottom Broadcast Dish */}
      <path d="M -22 38 L 22 38 L 12 58 L -12 58 Z" fill="#CBD5E1" />
      <path d="M -26 56 Q 0 74 26 56 Z" fill={accentColor} />
      <circle cx={0} cy={67} r={7} fill="#FFFFFF" opacity={pulse} />

      {/* Central Gold-Foil Hex/Rounded Bus Chassis */}
      <rect x={-44} y={-44} width={88} height={88} rx={22} fill="#F59E0B" />
      <path d="M -44 10 L 44 10 L 44 22 Q 44 44 22 44 L -22 44 Q -44 44 -44 22 Z" fill="#D97706" />
      <rect x={-34} y={-34} width={68} height={68} rx={16} fill="#FACC15" />

      {showFace ? (
        <g transform="translate(0, 2)">
          <KurzgesagtFace mood={mood} frame={frame} scale={0.72} darkSurface={false} />
        </g>
      ) : (
        <g>
          <rect x={-22} y={-18} width={44} height={22} rx={8} fill="#1E1B4B" />
          <circle cx={-10} cy={-7} r={5} fill={accentColor} opacity={pulse} />
          <circle cx={8} cy={-7} r={5} fill="#38BDF8" />
          <rect x={-20} y={12} width={40} height={8} rx={4} fill="#D97706" />
        </g>
      )}
    </g>
  );
};

/**
 * Authentic Flat Stepped Kurzgesagt Concentric Light Halo (4 razor-sharp flat rings)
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
 * Iconic Kurzgesagt Geometric Pop-Burst / Action Ticks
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

const GPS_STARS: StarPoint[] = Array.from({ length: 32 }, (_, i) => ({
  x: 35 + seededRandom(6011 + i * 19) * 1010,
  y: -360 + seededRandom(6107 + i * 29) * 1540,
  r: 2.4 + seededRandom(6209 + i * 13) * 4.8,
  isDiamond: i % 4 === 0,
  color: STAR_COLORS[i % STAR_COLORS.length],
  phase: seededRandom(6303 + i * 11) * Math.PI * 2,
}));

export const KurzgesagtGpsStarfield: React.FC<{
  localFrame: number;
  showComet?: boolean;
  opacity?: number;
}> = ({ localFrame, showComet = true, opacity = 1 }) => {
  const cometPhase = (localFrame % 120) / 120;
  const cometX = -110 + cometPhase * 1360;
  const cometY = -200 + cometPhase * 360;
  const cometOp =
    cometPhase < 0.14
      ? cometPhase / 0.14
      : cometPhase > 0.74
        ? Math.max(0, (1 - cometPhase) / 0.26)
        : 0.85;

  return (
    <g opacity={opacity}>
      {GPS_STARS.map((s, i) => {
        const twinkle = 0.35 + 0.65 * Math.sin(localFrame * 0.1 + s.phase);
        if (s.isDiamond) {
          const d = s.r * 2.1;
          const mid = s.r * 0.42;
          return (
            <path
              key={`gps-st-${i}`}
              d={`M ${s.x} ${s.y - d} L ${s.x + mid} ${s.y - mid} L ${s.x + d} ${s.y} L ${s.x + mid} ${s.y + mid} L ${s.x} ${s.y + d} L ${s.x - mid} ${s.y + mid} L ${s.x - d} ${s.y} L ${s.x - mid} ${s.y - mid} Z`}
              fill={s.color}
              opacity={twinkle}
            />
          );
        }
        return (
          <circle
            key={`gps-st-${i}`}
            cx={s.x}
            cy={s.y}
            r={s.r * 0.65}
            fill={s.color}
            opacity={twinkle * 0.85}
          />
        );
      })}

      {showComet ? (
        <g opacity={cometOp * 0.75}>
          <line
            x1={cometX}
            y1={cometY}
            x2={cometX - 130}
            y2={cometY - 36}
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
  kind: 'iris' | 'dive' | 'sweep' | 'radar-wipe' | 'beam-drop';
  primary: string;
  secondary: string;
  accent: string;
}

const GPS_TRANSITIONS: readonly GeometricTransitionSpec[] = [
  // Act 1 -> 2 (Scene 3 -> 4): Crimson iris into myth
  { cutFrame: CUES.scene4Start, kind: 'iris', primary: '#E11D48', secondary: '#FB7185', accent: '#FACC15' },
  // Myth bust -> Truth listen (Scene 5 -> 6): Golden beam drop
  { cutFrame: CUES.scene6Start, kind: 'beam-drop', primary: '#F59E0B', secondary: '#FACC15', accent: '#38BDF8' },
  // Truth -> Space Orbit (Scene 6 -> 7): Deep orbital zoom dive
  { cutFrame: CUES.scene7Start, kind: 'dive', primary: '#0284C7', secondary: '#38BDF8', accent: '#FACC15' },
  // Orbit -> Atomic Clock macro (Scene 7 -> 8): Turquoise iris
  { cutFrame: CUES.scene8Start, kind: 'iris', primary: '#0D9488', secondary: '#2DD4BF', accent: '#FEF08A' },
  // Delay -> Lightning Storm (Scene 9 -> 10): Diagonal thunder sweep
  { cutFrame: CUES.scene10Start, kind: 'sweep', primary: '#312E81', secondary: '#FACC15', accent: '#38BDF8' },
  // Formula -> Trilateration Map (Scene 11 -> 12): Radar wipe!
  { cutFrame: CUES.scene12Start, kind: 'radar-wipe', primary: '#0284C7', secondary: '#2DD4BF', accent: '#FACC15' },
  // Trilateration -> Raw Coords Isometric (Scene 15 -> 16): Stepped sweep
  { cutFrame: CUES.scene16Start, kind: 'sweep', primary: '#4C1D95', secondary: '#A855F7', accent: '#38BDF8' },
  // Offline Route -> Grand Cosmic Space Link (Scene 18 -> 19): Orbital dive!
  { cutFrame: CUES.scene19Start, kind: 'dive', primary: '#0F766E', secondary: '#2DD4BF', accent: '#FACC15' },
  // Space Link -> Astronaut CTA (Scene 19 -> 20): Golden iris
  { cutFrame: CUES.scene20Start, kind: 'iris', primary: '#0D9488', secondary: '#34D399', accent: '#FACC15' },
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

export const KurzgesagtGpsTransition: React.FC<{ frame: number }> = ({ frame }) => {
  const active = GPS_TRANSITIONS.find(
    (tr) => frame >= tr.cutFrame - 10 && frame <= tr.cutFrame + 12
  );
  if (!active) {
    return null;
  }

  const local = frame - (active.cutFrame - 10); // 0..22f
  const prog = interpolate(local, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  if (active.kind === 'beam-drop') {
    const laneOffset = interpolate(prog, [0, 1], [-1450, 2450], clampOpts);
    const lanes = [140, 340, 540, 740, 940];
    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
        {lanes.map((lx, idx) => {
          const stagger = (idx % 2 === 0 ? 0 : -180) + (idx === 2 ? 120 : 0);
          const ly = laneOffset + stagger;
          return (
            <g key={`bd-${idx}`}>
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
                y1={ly - 300}
                x2={lx}
                y2={ly + 240}
                stroke={active.accent}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray="60 40"
              />
            </g>
          );
        })}
      </svg>
    );
  }

  if (active.kind === 'radar-wipe') {
    const outerR = interpolate(prog, [0, 0.45, 1], [0, 1340, 1520], clampOpts);
    const holeR = interpolate(prog, [0.4, 1], [0, 1480], clampOpts);
    const bandW = Math.max(0, outerR - holeR);
    const sweepDeg = interpolate(prog, [0, 1], [-90, 270], clampOpts);
    return (
      <svg viewBox="0 0 1080 1920" style={transitionOverlayStyle}>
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
        <g transform={`translate(540, 960) rotate(${sweepDeg})`} opacity={interpolate(prog, [0, 0.35, 0.75, 1], [0, 0.9, 0.9, 0], clampOpts)}>
          <line x1={0} y1={0} x2={0} y2={-980} stroke={active.accent} strokeWidth={18} strokeLinecap="round" />
          <circle cx={0} cy={0} r={34} fill={active.secondary} />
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
          <circle cx={540} cy={960} r={holeR + bandWidth / 2} fill="none" stroke={active.primary} strokeWidth={bandWidth} />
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
        <circle cx={540} cy={960} r={ring1} fill="none" stroke={active.primary} strokeWidth={240 * envOp} opacity={envOp} />
        <circle cx={540} cy={960} r={ring2} fill="none" stroke={active.secondary} strokeWidth={92 * envOp} opacity={envOp} />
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

  // Diagonal flat stepped Kurzgesagt sweep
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
}

const FG_EDGE_PARTICLES: FgParticle[] = Array.from({ length: 14 }, (_, i) => {
  const isLeft = i % 2 === 0;
  return {
    x: isLeft
      ? 24 + seededRandom(4101 + i * 19) * 110
      : 946 + seededRandom(4167 + i * 23) * 110,
    y: 260 + seededRandom(4217 + i * 29) * 1400,
    r: 5 + seededRandom(4259 + i * 17) * 10,
    speedY: 0.7 + seededRandom(4301 + i * 13) * 1.4,
    sway: 10 + seededRandom(4343 + i * 11) * 14,
    phase: seededRandom(4391 + i * 7) * Math.PI * 2,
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
 * Layer 3 (Foreground Multiplane Parallax at 1.34x camera velocity)
 */
export const KurzgesagtGpsForegroundParallax: React.FC<{
  frame: number;
  camera: { scale: number; translateX: number; translateY: number; rotate: number };
}> = ({ frame, camera }) => {
  const isMyth = frame >= CUES.scene4Start && frame < CUES.scene6Start;
  const isTrilat = frame >= CUES.scene12Start && frame < CUES.scene16Start;
  const isFinale = frame >= CUES.scene19Start;

  const accentA = isMyth ? '#FB7185' : isTrilat ? '#2DD4BF' : isFinale ? '#FACC15' : '#38BDF8';
  const accentB = isMyth ? '#FACC15' : isTrilat ? '#F59E0B' : isFinale ? '#34D399' : '#A855F7';

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        ...fgParallaxStyle,
        transform: `translate(${camera.translateX * 1.34}px, ${camera.translateY * 1.34}px) scale(${1 + (camera.scale - 1) * 1.18})`,
        transformOrigin: '540px 960px',
      }}
    >
      {FG_EDGE_PARTICLES.map((p, i) => {
        const py = (((p.y - frame * p.speedY) % 1460) + 1460) % 1460 + 230;
        const px = p.x + Math.sin(frame * 0.032 + p.phase) * p.sway;
        const col = i % 2 === 0 ? accentA : accentB;
        const op = 0.2 + 0.14 * Math.sin(frame * 0.06 + p.phase);

        if (i % 3 === 0) {
          const d = p.r * 1.5;
          const m = p.r * 0.38;
          return (
            <path
              key={`fgp-${i}`}
              d={`M ${px} ${py - d} L ${px + m} ${py - m} L ${px + d} ${py} L ${px + m} ${py + m} L ${px} ${py + d} L ${px - m} ${py + m} L ${px - d} ${py} L ${px - m} ${py - m} Z`}
              fill={col}
              opacity={op}
            />
          );
        }
        return (
          <circle
            key={`fgp-${i}`}
            cx={px}
            cy={py}
            r={p.r * 0.72}
            fill={col}
            opacity={op}
          />
        );
      })}
    </svg>
  );
};
