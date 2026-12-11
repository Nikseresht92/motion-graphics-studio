import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { DEFAULT_MONO_FAMILY, clamp } from '../../../engine';
import { KurzgesagtHeadline } from '../props/Characters';
import {
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

// True 30-degree Isometric Projection Engine for exact architectural & hardware geometry
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;

const iso = (u: number, v: number, z = 0, ox = 540, oy = 1030): [number, number] => [
  ox + (u - v) * ISO_COS,
  oy + (u + v) * ISO_SIN - z,
];

const polyPts = (pts: ReadonlyArray<readonly [number, number]>): string =>
  pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/**
 * Helper: Renders a true 3-face Kurzgesagt cel-shaded isometric rectangular prism
 * with optional roof rim highlight and crisp street cast shadow.
 */
const IsoBox: React.FC<{
  u0: number;
  v0: number;
  du: number;
  dv: number;
  z0?: number;
  h: number;
  ox?: number;
  oy?: number;
  top: string;
  left: string;
  right: string;
  topRim?: string;
  castShadow?: boolean;
  shadowColor?: string;
}> = ({
  u0,
  v0,
  du,
  dv,
  z0 = 0,
  h,
  ox = 540,
  oy = 1030,
  top,
  left,
  right,
  topRim,
  castShadow = false,
  shadowColor = '#061529',
}) => {
  const u1 = u0 + du;
  const v1 = v0 + dv;
  const z1 = z0 + h;

  // 4 bottom vertices & 4 top vertices
  const b01 = iso(u0, v1, z0, ox, oy);
  const b11 = iso(u1, v1, z0, ox, oy);
  const b10 = iso(u1, v0, z0, ox, oy);

  const t00 = iso(u0, v0, z1, ox, oy);
  const t10 = iso(u1, v0, z1, ox, oy);
  const t11 = iso(u1, v1, z1, ox, oy);
  const t01 = iso(u0, v1, z1, ox, oy);

  // Diagonal ground cast shadow offset (+u, +v*0.35)
  const shShiftU = h * 0.48;
  const shShiftV = h * 0.16;

  return (
    <g>
      {castShadow ? (
        <polygon
          points={polyPts([
            b10,
            b11,
            iso(u1 + shShiftU, v1 + shShiftV, z0, ox, oy),
            iso(u1 + shShiftU, v0 + shShiftV, z0, ox, oy),
          ])}
          fill={shadowColor}
          opacity={0.44}
        />
      ) : null}
      {/* Left-front sunlit face (v = v1) */}
      <polygon points={polyPts([b01, b11, t11, t01])} fill={left} />
      {/* Right-front hue-shifted shadow face (u = u1) */}
      <polygon points={polyPts([b11, b10, t10, t11])} fill={right} />
      {/* Top horizontal roof face (z = z1) */}
      <polygon points={polyPts([t00, t10, t11, t01])} fill={top} />
      {topRim ? (
        <polyline
          points={polyPts([t01, t00, t10])}
          fill="none"
          stroke={topRim}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.65}
        />
      ) : null}
    </g>
  );
};

/**
 * Dedicated Studio SVG Defs for Scene 2 (unique `s2v` prefix).
 * Features authentic Kurzgesagt multi-stop hue-shifted gradients, hardware metallic bevels,
 * volumetric photon slash glow, and subtle print-grain stipple shading.
 */
const Scene2VectorDefs: React.FC = () => (
  <defs>
    {/* Phase A: Deep Editorial Ruby-Plum Lab Stage */}
    <radialGradient id="s2vMythStageGlow" cx="50%" cy="48%" r="58%">
      <stop offset="0%" stopColor="#9F1239" stopOpacity="0.58" />
      <stop offset="48%" stopColor="#4C0519" stopOpacity="0.34" />
      <stop offset="100%" stopColor="#14041A" stopOpacity="0" />
    </radialGradient>

    {/* Isometric Flagship Smartphone Screen Gradient */}
    <linearGradient id="s2vPhoneScreen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#172B6E" />
      <stop offset="50%" stopColor="#0C1742" />
      <stop offset="100%" stopColor="#070C29" />
    </linearGradient>

    {/* Brushed Metallic Machined Connector Gradient */}
    <linearGradient id="s2vMachinedMetal" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#F8FAFC" />
      <stop offset="42%" stopColor="#94A3B8" />
      <stop offset="100%" stopColor="#334155" />
    </linearGradient>

    {/* Industrial-Design Sculpted Ceramic Earbud Gradients */}
    <linearGradient id="s2vCeramicMain" x1="12%" y1="8%" x2="88%" y2="92%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="56%" stopColor="#E2E8F0" />
      <stop offset="100%" stopColor="#94A3B8" />
    </linearGradient>
    <linearGradient id="s2vCeramicStem" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#F8FAFC" />
      <stop offset="58%" stopColor="#CBD5E1" />
      <stop offset="100%" stopColor="#64748B" />
    </linearGradient>
    <linearGradient id="s2vGoldContact" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FEF08A" />
      <stop offset="55%" stopColor="#F59E0B" />
      <stop offset="100%" stopColor="#B45309" />
    </linearGradient>

    {/* Luminous Photon Slash Blade */}
    <linearGradient id="s2vSlashBlade" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="45%" stopColor="#FEF08A" />
      <stop offset="100%" stopColor="#F59E0B" />
    </linearGradient>

    {/* Phase B: Deep Cosmic Petrol-Indigo Diorama Space Backdrop */}
    <linearGradient id="s2vSpaceVoid" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#040A1E" />
      <stop offset="44%" stopColor="#071C3A" />
      <stop offset="78%" stopColor="#0A2E4C" />
      <stop offset="100%" stopColor="#040C20" />
    </linearGradient>

    {/* Phase B: 3D Translucent Electromagnetic Hemisphere Dome Shell */}
    <radialGradient id="s2vDomeGlass" cx="38%" cy="28%" r="68%">
      <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.28" />
      <stop offset="42%" stopColor="#22D3EE" stopOpacity="0.16" />
      <stop offset="82%" stopColor="#06B6D4" stopOpacity="0.24" />
      <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0.4" />
    </radialGradient>

    {/* Ground plaza glow directly underneath the 10m personal bubble */}
    <radialGradient id="s2vPlazaGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.46" />
      <stop offset="56%" stopColor="#22D3EE" stopOpacity="0.2" />
      <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
    </radialGradient>

    {/* Exact Isometric Hemisphere Clip Path (radius=184, isometric ground ellipse ry=106) */}
    <clipPath id="s2vHemiClip">
      <path d="M -184 0 A 184 184 0 0 1 184 0 A 184 106 0 0 1 -184 0 Z" />
    </clipPath>
  </defs>
);

/**
 * Phase A — Left Hero: True 3D Isometric Flagship Smartphone (Industrial Editorial Illustration).
 * Zero cartoon faces! Features 3-face metallic bevel chassis, machined side keys, live RF spectrum UI,
 * subtle gold RF chip telemetry badge, and crisp specular glass bars.
 */
const IsometricFlagshipPhone: React.FC<{
  x: number;
  y: number;
  frame: number;
  enter: number;
  recoil: number;
}> = ({ x, y, frame, enter, recoil }) => {
  const bob = Math.sin(frame * 0.085) * 6;
  const s = clamp(enter, 0, 1.03);
  const barPhase = frame * 0.16;

  return (
    <g transform={`translate(${x - recoil * 18}, ${y + bob}) scale(${s})`}>
      {/* Floating Grounded Isometric Drop Shadow */}
      <ellipse cx={6} cy={222} rx={128} ry={34} fill="#140212" opacity={0.58} />

      {/* True 3D Angled Isometric Unibody Slab (tilted cleanly in 3/4 isometric perspective) */}
      <g transform="rotate(-11) skewY(12)">
        {/* Thick brushed obsidian-indigo 3D extruded aluminum chassis */}
        <rect x={-96} y={-194} width={206} height={384} rx={36} fill="#0F1742" />
        {/* Side machined metallic chamfer */}
        <rect x={-106} y={-198} width={206} height={384} rx={36} fill="#1E2E6E" />
        {/* Crisp top-left cerulean metallic rim bevel */}
        <path
          d="M -70 -198 L 64 -198 A 36 36 0 0 1 100 -162 L 100 -148 A 36 36 0 0 0 64 -184 L -70 -184 A 36 36 0 0 0 -106 -148 L -106 -162 A 36 36 0 0 1 -70 -198 Z"
          fill="#60A5FA"
          opacity={0.72}
        />
        {/* Side hardware power & volume buttons */}
        <rect x={98} y={-92} width={11} height={46} rx={4} fill="#38BDF8" opacity={0.65} />
        <rect x={-114} y={-104} width={9} height={36} rx={4} fill="#0B1136" />
        <rect x={-114} y={-56} width={9} height={36} rx={4} fill="#0B1136" />

        {/* Recessed Sapphire OLED Display */}
        <rect x={-92} y={-180} width={178} height={352} rx={26} fill="url(#s2vPhoneScreen)" />
        {/* Crisp editorial diagonal glass reflection stripes */}
        <polygon points="-92,-120 12,-180 56,-180 -92,-76" fill="#7DD3FC" opacity={0.13} />
        <polygon points="-92,-56 76,-180 86,-168 -92,-38" fill="#FFFFFF" opacity={0.07} />

        {/* Dynamic Island / front sensor capsule */}
        <rect x={-32} y={-166} width={64} height={13} rx={6.5} fill="#05081F" />
        <circle cx={18} cy={-159.5} r={3.5} fill="#38BDF8" opacity={0.85} />

        {/* Clean Kurzgesagt Technical Bluetooth Emblem (ZERO cartoon face!) */}
        <g transform="translate(-3, -64)">
          <circle cx={0} cy={0} r={54} fill="#1D4ED8" opacity={0.18} />
          <circle cx={0} cy={0} r={40} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="10 8" opacity={0.7} />
          <circle cx={0} cy={0} r={28} fill="#1D4ED8" />
          <path
            d="M -8 -12 L 10 5 L -1 15 L -1 -15 L 10 -5 L -8 12"
            fill="none"
            stroke="#FEF08A"
            strokeWidth={3.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Expressive Reactive Face on Phone Display (matches user's favorite Kurzgesagt charm) */}
        <g transform="translate(-3, 52)">
          <circle cx={-32} cy={-6} r={10} fill="#FFFFFF" />
          <circle cx={-30} cy={-6} r={5.5} fill="#090D24" />
          <circle cx={-33} cy={-9} r={2.2} fill="#FFFFFF" />
          <circle cx={32} cy={-6} r={10} fill="#FFFFFF" />
          <circle cx={34} cy={-6} r={5.5} fill="#090D24" />
          <circle cx={31} cy={-9} r={2.2} fill="#FFFFFF" />
          <ellipse cx={-48} cy={8} rx={9} ry={5} fill="#FB7185" opacity={0.45} />
          <ellipse cx={48} cy={8} rx={9} ry={5} fill="#FB7185" opacity={0.45} />
          {recoil > 0.15 ? (
            <ellipse cx={0} cy={14} rx={11} ry={13} fill="#FB7185" stroke="#090D24" strokeWidth={3.5} />
          ) : (
            <path d="M -16 10 Q 0 24 16 10" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          )}
        </g>

        {/* Live Animated Digital Audio / RF Waveform Visualizer Strip */}
        <g transform="translate(-3, 118)">
          {[-44, -28, -12, 4, 20, 36].map((bx, i) => {
            const h = 10 + Math.abs(Math.sin(barPhase + i * 0.9)) * 22;
            return (
              <rect
                key={`wf-${i}`}
                x={bx}
                y={-h / 2}
                width={8}
                height={h}
                rx={4}
                fill={i % 2 === 0 ? '#38BDF8' : '#FEF08A'}
                opacity={0.9}
              />
            );
          })}
        </g>

        {/* Subtle home bar indicator */}
        <rect x={-28} y={154} width={56} height={5} rx={2.5} fill="#60A5FA" opacity={0.5} />

        {/* Directional stipple shadow along right bevel */}
        <rect
          x={-106}
          y={-198}
          width={206}
          height={384}
          rx={36}
          fill="url(#btS2StippleDark)"
          mask="url(#btS2StippleMaskDiag)"
          opacity={0.45}
        />
      </g>
    </g>
  );
};

/**
 * Phase A — Right Hero: Sculpted Industrial-Design Wireless Earbud (ZERO Cartoon Face!).
 * Pure Kurzgesagt product engineering craft: ceramic multi-stop shading, directional shadow stipple,
 * matte charcoal silicone ear-tip, recessed acoustic mesh grille, silver touch-capacitive groove,
 * metallic gold charging ring, and pulsing turquoise pairing LED.
 */
const SculptedStudioEarbud: React.FC<{
  x: number;
  y: number;
  frame: number;
  enter: number;
  recoil: number;
}> = ({ x, y, frame, enter, recoil }) => {
  const bob = Math.cos(frame * 0.095) * 6.5;
  const s = clamp(enter, 0, 1.03);
  const ledPulse = 0.6 + 0.4 * Math.sin(frame * 0.24);

  return (
    <g transform={`translate(${x + recoil * 18}, ${y + bob}) rotate(${10 + recoil * 6}) scale(${s})`}>
      {/* Floating Grounded Shadow */}
      <ellipse cx={16} cy={218} rx={104} ry={28} fill="#140212" opacity={0.55} />

      {/* Sculpted Tapered Ergonomic Stem */}
      <path
        d="M 18 -34 L 78 -34 C 82 54 78 144 68 184 C 62 198 34 198 28 184 C 20 140 16 54 18 -34 Z"
        fill="url(#s2vCeramicStem)"
      />
      {/* Hue-shifted right-edge shadow contour on stem */}
      <path
        d="M 56 -34 L 78 -34 C 82 54 78 144 68 184 C 65 192 56 196 48 196 C 56 144 60 54 56 -34 Z"
        fill="#64748B"
        opacity={0.52}
      />
      {/* Metallic Gold Charging Contact Collar + Bottom Mic Mesh */}
      <path d="M 27 166 L 69 166 L 67 180 L 29 180 Z" fill="url(#s2vGoldContact)" />
      <ellipse cx={48} cy={186} rx={15} ry={6} fill="#1E293B" />
      {/* Recessed Capacitive Force-Sensor Groove + Micro Status LED */}
      <rect x={28} y={32} width={11} height={54} rx={5.5} fill="#0F172A" opacity={0.22} />
      <rect x={30} y={34} width={7} height={50} rx={3.5} fill="#38BDF8" opacity={0.42} />
      <circle cx={48} cy={118} r={9} fill="#22D3EE" opacity={0.22 * ledPulse} />
      <circle cx={48} cy={118} r={4} fill="#38BDF8" opacity={ledPulse} />

      {/* Matte Graphite Silicone Ear-Tip & Acoustic Nozzle (Left Side) */}
      <g transform="translate(-96, -78) rotate(-8)">
        <ellipse cx={-12} cy={0} rx={28} ry={56} fill="#334155" />
        <ellipse cx={-20} cy={0} rx={20} ry={44} fill="#1E293B" />
        <ellipse cx={-24} cy={0} rx={11} ry={28} fill="#090D24" />
        {/* Crisp top silicone specular highlight */}
        <path d="M -14 -46 Q 2 -44 10 -24" fill="none" stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      </g>

      {/* Main Sculpted Ceramic Acoustic Bulb Chamber */}
      <path
        d="M -92 -82 C -94 -152 -42 -192 22 -184 C 78 -176 112 -128 104 -68 C 98 -18 68 18 14 22 C -46 26 -90 -18 -92 -82 Z"
        fill="url(#s2vCeramicMain)"
      />
      {/* Hard-edged hue-shifted lower-right cel crescent shadow */}
      <path
        d="M -70 -16 C -22 20 52 10 88 -38 C 102 -58 106 -86 102 -114 C 110 -80 106 -34 78 0 C 44 36 -38 36 -70 -16 Z"
        fill="#64748B"
        opacity={0.44}
      />
      {/* Directional shadow-side fine stipple */}
      <circle
        cx={8}
        cy={-82}
        r={98}
        fill="url(#btS2StippleCyan)"
        mask="url(#btS2StippleMaskDiag)"
        opacity={0.48}
      />

      {/* Crisp Kurzgesagt Glossy Ceramic Specular Highlight Arc */}
      <path
        d="M -62 -136 A 76 76 0 0 1 28 -164"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={13}
        strokeLinecap="round"
        opacity={0.92}
      />
      <circle cx={48} cy={-152} r={6} fill="#FFFFFF" opacity={0.85} />

      {/* Precision Recessed Acoustic Pressure-Relief Vent along Upper Contour */}
      <g transform="translate(46, -128) rotate(36)">
        <rect x={-22} y={-5.5} width={44} height={11} rx={5.5} fill="#475569" />
        <rect x={-18} y={-3} width={36} height={6} rx={3} fill="#1E293B" />
      </g>
      {/* Expressive Kurzgesagt Face on Sculpted Ceramic Earbud */}
      <g transform="translate(4, -76)">
        <circle cx={-26} cy={-6} r={10} fill="#0F172A" />
        <circle cx={-29} cy={-9} r={3.5} fill="#FFFFFF" />
        <circle cx={26} cy={-6} r={10} fill="#0F172A" />
        <circle cx={23} cy={-9} r={3.5} fill="#FFFFFF" />
        <ellipse cx={-40} cy={9} rx={9} ry={5} fill="#FB7185" opacity={0.48} />
        <ellipse cx={40} cy={9} rx={9} ry={5} fill="#FB7185" opacity={0.48} />
        {recoil > 0.15 ? (
          <ellipse cx={0} cy={14} rx={10} ry={12} fill="#FB7185" stroke="#0F172A" strokeWidth={3.5} />
        ) : (
          <path d="M -14 10 Q 0 22 14 10" fill="none" stroke="#0F172A" strokeWidth={4.8} strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

/**
 * Phase A — Center: Sleek Translucent Holographic Coaxial Cable with Machined Connectors
 * that snaps physically at `slashStart` via a luminous golden-white photon slice + bold geometric X seal!
 */
const HolographicCableBreak: React.FC<{
  localFrame: number;
  slashStart: number;
  slashPop: number;
}> = ({ localFrame, slashStart, slashPop }) => {
  const isSnapped = localFrame >= slashStart;
  const sinceSlash = Math.max(0, localFrame - slashStart);
  const recoil = clamp(slashPop, 0, 1.15);
  const whip = isSnapped ? Math.sin(sinceSlash * 0.45) * Math.exp(-sinceSlash * 0.065) * 24 : 0;
  const slashFlash = interpolate(localFrame, [slashStart - 2, slashStart + 3, slashStart + 13], [0, 1, 0], clampOpts);
  const shockP = interpolate(localFrame, [slashStart, slashStart + 22], [0, 1], clampOpts);

  // Flowing energy packet along unbroken cable before slash
  const t = (localFrame * 0.045) % 1;
  const inv = 1 - t;
  const dotX = inv * inv * 382 + 2 * inv * t * 536 + t * t * 690;
  const dotY = inv * inv * 928 + 2 * inv * t * 832 + t * t * 904;

  const leftEndX = 516 - recoil * 60;
  const leftEndY = 890 + recoil * 52 + whip;
  const rightStartX = 560 + recoil * 60;
  const rightStartY = 890 + recoil * 44 - whip;

  return (
    <g>
      {/* Left Machined USB-C Connector Plug */}
      <g transform={`translate(${346 - (isSnapped ? recoil * 14 : 0)}, 934) rotate(-9)`}>
        <rect x={-10} y={-15} width={22} height={30} rx={5} fill="#0F172A" />
        <rect x={8} y={-12} width={26} height={24} rx={4} fill="url(#s2vMachinedMetal)" />
        <rect x={16} y={-12} width={5} height={24} fill="#F43F5E" />
        <rect x={32} y={-8} width={14} height={16} rx={3} fill="#FB7185" />
      </g>

      {/* Right Machined Acoustic Jack Collar */}
      <g transform={`translate(${724 + (isSnapped ? recoil * 14 : 0)}, 908) rotate(11)`}>
        <rect x={-12} y={-15} width={22} height={30} rx={5} fill="#0F172A" />
        <rect x={-34} y={-12} width={26} height={24} rx={4} fill="url(#s2vMachinedMetal)" />
        <rect x={-21} y={-12} width={5} height={24} fill="#F43F5E" />
        <rect x={-46} y={-8} width={14} height={16} rx={3} fill="#FB7185" />
      </g>

      {!isSnapped ? (
        <g>
          {/* Single sleek continuous translucent holographic cable */}
          <path d="M 382 928 Q 536 832 690 904" fill="none" stroke="#FDA4AF" strokeWidth={28} strokeLinecap="round" opacity={0.18} />
          <path d="M 382 928 Q 536 832 690 904" fill="none" stroke="#FFE4E6" strokeWidth={11} strokeDasharray="20 14" strokeLinecap="round" opacity={0.94} />
          <path d="M 382 928 Q 536 832 690 904" fill="none" stroke="#F43F5E" strokeWidth={4.2} strokeDasharray="10 14" strokeLinecap="round" />
          {/* Luminous energy pulse traveling along wire */}
          <g transform={`translate(${dotX}, ${dotY})`}>
            <circle cx={0} cy={0} r={20} fill="#FB7185" opacity={0.32} />
            <circle cx={0} cy={0} r={9} fill="#FEF08A" />
          </g>
        </g>
      ) : (
        <g>
          {/* Expanding clean geometric shockwave ring */}
          {shockP < 1 ? (
            <circle
              cx={538}
              cy={892}
              r={58 + shockP * 145}
              fill="none"
              stroke="#FEF08A"
              strokeWidth={6 * (1 - shockP)}
              opacity={(1 - shockP) * 0.78}
            />
          ) : null}

          {/* Recoiling left snapped cable half */}
          <path d={`M ${380 - recoil * 14} 928 Q 444 ${842 + recoil * 28} ${leftEndX} ${leftEndY}`} fill="none" stroke="#FDA4AF" strokeWidth={24} strokeLinecap="round" opacity={0.2} />
          <path d={`M ${380 - recoil * 14} 928 Q 444 ${842 + recoil * 28} ${leftEndX} ${leftEndY}`} fill="none" stroke="#FFE4E6" strokeWidth={10} strokeDasharray="18 14" strokeLinecap="round" opacity={0.92} />
          <path d={`M ${380 - recoil * 14} 928 Q 444 ${842 + recoil * 28} ${leftEndX} ${leftEndY}`} fill="none" stroke="#F43F5E" strokeWidth={4} strokeDasharray="10 14" strokeLinecap="round" />

          {/* Recoiling right snapped cable half */}
          <path d={`M ${rightStartX} ${rightStartY} Q 628 ${840 + recoil * 26} ${690 + recoil * 14} 904`} fill="none" stroke="#FDA4AF" strokeWidth={24} strokeLinecap="round" opacity={0.2} />
          <path d={`M ${rightStartX} ${rightStartY} Q 628 ${840 + recoil * 26} ${690 + recoil * 14} 904`} fill="none" stroke="#FFE4E6" strokeWidth={10} strokeDasharray="18 14" strokeLinecap="round" opacity={0.92} />
          <path d={`M ${rightStartX} ${rightStartY} Q 628 ${840 + recoil * 26} ${690 + recoil * 14} 904`} fill="none" stroke="#F43F5E" strokeWidth={4} strokeDasharray="10 14" strokeLinecap="round" />

          {/* Frayed copper strands */}
          <g transform={`translate(${leftEndX}, ${leftEndY})`}>
            <line x1={0} y1={0} x2={16} y2={-14} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={19} y2={5} stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={11} y2={16} stroke="#FEF08A" strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <g transform={`translate(${rightStartX}, ${rightStartY})`}>
            <line x1={0} y1={0} x2={-16} y2={-12} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-19} y2={6} stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-10} y2={16} stroke="#FEF08A" strokeWidth={3.5} strokeLinecap="round" />
          </g>

          {/* Geometric flying shard sparks */}
          {[
            { dx: -52, dy: -74, r: 7, c: '#FEF08A' },
            { dx: 58, dy: -66, r: 6, c: '#FACC15' },
            { dx: -72, dy: 52, r: 5.5, c: '#FB7185' },
            { dx: 70, dy: 54, r: 6.5, c: '#FDE047' },
            { dx: 10, dy: -96, r: 5, c: '#FFFFFF' },
          ].map((sp, i) => {
            const p = clamp(sinceSlash / 28, 0, 1);
            const alpha = Math.sin(p * Math.PI);
            const cx = 538 + sp.dx * p * 1.45;
            const cy = 892 + sp.dy * p * 1.45 + p * p * 28;
            return (
              <rect
                key={`shrd-${i}`}
                x={cx - sp.r / 2}
                y={cy - sp.r / 2}
                width={sp.r}
                height={sp.r}
                rx={1.5}
                fill={sp.c}
                opacity={alpha}
                transform={`rotate(${i * 38 + sinceSlash * 9} ${cx} ${cy})`}
              />
            );
          })}
        </g>
      )}

      {/* Luminous Diagonal Photon Slash Blade at f=36 */}
      {slashFlash > 0.02 ? (
        <g transform="translate(538, 892) rotate(-32)" opacity={slashFlash}>
          <path d="M -16 -205 Q 12 0 -16 205 Q -2 0 -16 -205 Z" fill="url(#s2vSlashBlade)" transform="scale(1.5, 1)" />
          <line x1={0} y1={-190} x2={0} y2={190} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Authoritative Editorial Crimson-Gold Geometric "✕" Prohibition Seal */}
      {isSnapped ? (
        <g transform={`translate(538, 895) scale(${clamp(slashPop, 0, 1.1)})`}>
          <circle cx={0} cy={10} r={80} fill="#140212" opacity={0.58} />
          <circle cx={0} cy={0} r={80} fill="#36051E" stroke="#FACC15" strokeWidth={8.5} />
          <circle cx={0} cy={0} r={66} fill="none" stroke="#FB7185" strokeWidth={3} strokeDasharray="10 10" opacity={0.72} />
          <path d="M -30 -30 L 30 30 M 30 -30 L -30 30" stroke="#FB7185" strokeWidth={16} strokeLinecap="round" />
          <path d="M -30 -30 L 30 30 M 30 -30 L -30 30" stroke="#FFE4E6" strokeWidth={5.5} strokeLinecap="round" opacity={0.74} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Helper: Renders illuminated isometric windows on either the Left (v = v1) or Right (u = u1) face of a building!
 */
const IsoWindowGrid: React.FC<{
  face: 'left' | 'right';
  u0: number;
  v0: number;
  du: number;
  dv: number;
  zStart: number;
  rows: number;
  cols: number;
  rowStep: number;
  winW: number;
  winH: number;
  colorA: string;
  colorB: string;
  seed: number;
}> = ({ face, u0, v0, du, dv, zStart, rows, cols, rowStep, winW, winH, colorA, colorB, seed }) => {
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows; r += 1) {
    const z = zStart + r * rowStep;
    for (let c = 0; c < cols; c += 1) {
      const lit = (r * 3 + c * 5 + seed) % 4 !== 0;
      const fill = !lit ? '#071429' : (r + c + seed) % 3 === 0 ? colorA : colorB;
      const opacity = lit ? 0.88 : 0.45;
      if (face === 'left') {
        const span = du - 16;
        const step = span / cols;
        const ua = u0 + 8 + c * step + (step - winW) * 0.5;
        const ub = ua + winW;
        const vf = v0 + dv + 0.4;
        items.push(
          <polygon
            key={`wl-${seed}-${r}-${c}`}
            points={polyPts([iso(ua, vf, z), iso(ub, vf, z), iso(ub, vf, z + winH), iso(ua, vf, z + winH)])}
            fill={fill}
            opacity={opacity}
          />,
        );
      } else {
        const span = dv - 16;
        const step = span / cols;
        const va = v0 + 8 + c * step + (step - winW) * 0.5;
        const vb = va + winW;
        const uf = u0 + du + 0.4;
        items.push(
          <polygon
            key={`wr-${seed}-${r}-${c}`}
            points={polyPts([iso(uf, va, z), iso(uf, vb, z), iso(uf, vb, z + winH), iso(uf, va, z + winH)])}
            fill={fill}
            opacity={opacity * 0.78}
          />,
        );
      }
    }
  }
  return <g>{items}</g>;
};

/**
 * Stylized Isometric Kurzgesagt Tree (clean geometric trunk + 2-tone cel-shaded canopy + isometric shadow).
 */
const IsoTree: React.FC<{ u: number; v: number; scale?: number; light?: string; dark?: string }> = ({
  u,
  v,
  scale = 1,
  light = '#2DD4BF',
  dark = '#0D9488',
}) => {
  const [x, y] = iso(u, v, 0);
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={7} cy={2} rx={16} ry={9} fill="#061529" opacity={0.48} />
      <rect x={-3} y={-28} width={6} height={28} rx={3} fill="#1E293B" />
      <circle cx={0} cy={-38} r={18} fill={light} />
      <path d="M 2 -56 A 18 18 0 0 1 2 -20 A 14 18 0 0 0 2 -56 Z" fill={dark} />
      <circle cx={-6} cy={-44} r={4} fill="#CCFBF1" opacity={0.42} />
    </g>
  );
};

/**
 * Stylized Isometric Warm Dusk Streetlamp casting a subtle glowing pool onto the plaza sidewalk.
 */
const IsoLamp: React.FC<{ u: number; v: number }> = ({ u, v }) => {
  const [x, y] = iso(u, v, 0);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={2} rx={22} ry={12} fill="#FEF08A" opacity={0.14} />
      <rect x={-2} y={-44} width={4} height={44} rx={2} fill="#475569" />
      <circle cx={0} cy={-46} r={5.5} fill="#FEF08A" />
      <circle cx={0} cy={-46} r={12} fill="#FEF08A" opacity={0.22} />
    </g>
  );
};

/**
 * Phase B Masterpiece: Floating 3D Isometric Kurzgesagt City-Block Diorama!
 * - Floating diamond earth/concrete cutaway block with subterranean metro arch & colored utility conduits
 * - Paved isometric avenues, crosswalks, corner pocket park, and central stone plaza
 * - 6 multi-story hue-shifted isometric buildings surrounding the outer perimeter (STRICTLY outside the 10m bubble!)
 * - Animated miniature isometric shuttle gliding along the outer avenue
 * - Architectural-scale minimalist commuter figure at the exact plaza center `(0, 0)`
 * - Exact 3D mathematical translucent personal ~10m electromagnetic dome rising cleanly over the courtyard
 *   showing visually how Bluetooth's weak 2.4 GHz radio wave circulates only around you!
 */
const IsometricCityRadioDiorama: React.FC<{
  localFrame: number;
  dioramaEnter: number;
  domeEnter: number;
}> = ({ localFrame, dioramaEnter, domeEnter }) => {
  const S = 274; // Half-extent of the isometric island (exact fit inside 65..1015 horizontally)
  const SLAB_H = 68;
  const floatBob = Math.sin(localFrame * 0.065) * 5;
  const enterY = (1 - clamp(dioramaEnter, 0, 1)) * 75;
  const beaconBlink = 0.4 + 0.6 * Math.sin(localFrame * 0.25);

  // Miniature isometric electric car smoothly cruising along the front-left avenue (`v = 192`)
  const carU = interpolate((localFrame * 2.1) % 440, [0, 440], [-220, 220], clampOpts);
  const carOp = interpolate(Math.abs(carU), [185, 220], [1, 0], clampOpts);

  // Exact analytic 3D hemisphere radius matching the central courtyard ellipse (R_iso = 144 -> rx=176, ry=102)
  const domeRx = 176;
  const domeRy = 102;
  const domeScale = clamp(domeEnter, 0, 1.03);
  const [cx, cy] = iso(0, 0, 0);

  return (
    <g transform={`translate(0, ${floatBob + enterY})`}>
      {/* Ambient floating shadow underneath the entire isometric island */}
      <polygon
        points={polyPts([
          iso(-S + 14, -S + 14, -SLAB_H - 36),
          iso(S - 14, -S + 14, -SLAB_H - 36),
          iso(S - 14, S - 14, -SLAB_H - 36),
          iso(-S + 14, S - 14, -SLAB_H - 36),
        ])}
        fill="#020617"
        opacity={0.55}
      />

      {/* 1. FLOATING ISOMETRIC EARTH / CONCRETE CUTAWAY FOUNDATION SLAB */}
      {/* Deep subsoil bottom layer */}
      <IsoBox
        u0={-S}
        v0={-S}
        du={S * 2}
        dv={S * 2}
        z0={-SLAB_H}
        h={38}
        top="#112A4A"
        left="#0F2242"
        right="#08142B"
      />
      {/* Upper concrete & asphalt foundation slab */}
      <IsoBox
        u0={-S}
        v0={-S}
        du={S * 2}
        dv={S * 2}
        z0={-30}
        h={30}
        top="#143A59"
        left="#1C4266"
        right="#0F2845"
        topRim="#5EEAD4"
      />

      {/* Signature Kurzgesagt Underground Utility Cutaway Details on Left & Right Slab Walls */}
      {/* Subtle geological strata seam along lower left & right cutaway foundation walls */}
      <polygon
        points={polyPts([
          iso(-S, S + 0.3, -52),
          iso(S, S + 0.3, -52),
          iso(S, S + 0.3, -44),
          iso(-S, S + 0.3, -44),
        ])}
        fill="#1E3A5F"
        opacity={0.48}
      />
      <polygon
        points={polyPts([
          iso(S + 0.3, -S, -52),
          iso(S + 0.3, S, -52),
          iso(S + 0.3, S, -44),
          iso(S + 0.3, -S, -44),
        ])}
        fill="#132948"
        opacity={0.48}
      />
      {/* Glowing amber subterranean arched metro tunnel peeking from left cutaway wall (v = S) */}
      <path
        d={`M ${iso(-122, S + 0.5, -58).join(' ')} L ${iso(-122, S + 0.5, -34).join(' ')} Q ${iso(-88, S + 0.5, -14).join(' ')} ${iso(-54, S + 0.5, -34).join(' ')} L ${iso(-54, S + 0.5, -58).join(' ')} Z`}
        fill="#060D21"
      />
      <path
        d={`M ${iso(-113, S + 0.8, -54).join(' ')} L ${iso(-113, S + 0.8, -36).join(' ')} Q ${iso(-88, S + 0.8, -21).join(' ')} ${iso(-63, S + 0.8, -36).join(' ')} L ${iso(-63, S + 0.8, -54).join(' ')} Z`}
        fill="#F59E0B"
        opacity={0.78}
      />
      <path
        d={`M ${iso(-106, S + 1.0, -51).join(' ')} L ${iso(-106, S + 1.0, -39).join(' ')} Q ${iso(-88, S + 1.0, -29).join(' ')} ${iso(-70, S + 1.0, -39).join(' ')} L ${iso(-70, S + 1.0, -51).join(' ')} Z`}
        fill="#FEF08A"
        opacity={0.45}
      />
      {/* Color-coded underground fiber & water conduits on right cutaway wall (u = S) */}
      {[-150, -90, 85, 145].map((pv, i) => {
        const [px, py] = iso(S + 1, pv, -24 - (i % 2) * 16);
        return (
          <g key={`pipe-${i}`}>
            <circle cx={px} cy={py} r={7.5} fill="#040B1C" />
            <circle cx={px} cy={py} r={4.8} fill={i % 2 === 0 ? '#22D3EE' : '#FB7185'} />
          </g>
        );
      })}

      {/* 2. TOP SURFACE: ISOMETRIC STREETS, CROSSWALKS, SIDEWALKS & CENTRAL COURTYARD */}
      {/* Street Ave A (along u, front-left band v in [156..228]) */}
      <polygon
        points={polyPts([iso(-S, 158, 0.5), iso(S, 158, 0.5), iso(S, 224, 0.5), iso(-S, 224, 0.5)])}
        fill="#0C2038"
      />
      {/* Street Ave B (along v, front-right band u in [156..228]) */}
      <polygon
        points={polyPts([iso(158, -S, 0.5), iso(224, -S, 0.5), iso(224, S, 0.5), iso(158, S, 0.5)])}
        fill="#0C2038"
      />
      {/* Dashed teal-cyan avenue centerlines */}
      {[-210, -140, -70, 0, 70, 120].map((pos, i) => (
        <g key={`cl-${i}`} opacity={0.45}>
          <line
            x1={iso(pos, 191, 0.8)[0]}
            y1={iso(pos, 191, 0.8)[1]}
            x2={iso(pos + 34, 191, 0.8)[0]}
            y2={iso(pos + 34, 191, 0.8)[1]}
            stroke="#5EEAD4"
            strokeWidth={2.5}
          />
          <line
            x1={iso(191, pos, 0.8)[0]}
            y1={iso(191, pos, 0.8)[1]}
            x2={iso(191, pos + 34, 0.8)[0]}
            y2={iso(191, pos + 34, 0.8)[1]}
            stroke="#5EEAD4"
            strokeWidth={2.5}
          />
        </g>
      ))}
      {/* Crisp isometric pedestrian crosswalk stripes at avenue intersection */}
      {[166, 180, 194, 208].map((cw, i) => (
        <line
          key={`cw-${i}`}
          x1={iso(124, cw, 1)[0]}
          y1={iso(124, cw, 1)[1]}
          x2={iso(148, cw, 1)[0]}
          y2={iso(148, cw, 1)[1]}
          stroke="#E2E8F0"
          strokeWidth={4}
          opacity={0.7}
        />
      ))}

      {/* Elevated Central Stone Courtyard Pad surrounding Hero */}
      <polygon
        points={polyPts([iso(-138, -138, 1), iso(138, -138, 1), iso(138, 138, 1), iso(-138, 138, 1)])}
        fill="#154764"
      />
      <polygon
        points={polyPts([iso(-126, -126, 1.4), iso(126, -126, 1.4), iso(126, 126, 1.4), iso(-126, 126, 1.4)])}
        fill="#1A5575"
      />
      {/* Corner lush pocket park grass diamond (back-right outside courtyard) */}
      <polygon
        points={polyPts([iso(-254, 48, 1.2), iso(-154, 48, 1.2), iso(-154, 144, 1.2), iso(-254, 144, 1.2)])}
        fill="#0F766E"
      />

      {/* 3. BACK-TO-FRONT PAINTER-SORTED ISOMETRIC KURZGESAGT BUILDINGS (OUTSIDE THE 10m BUBBLE!) */}
      {/* Building 1 (Far Back Apex — Tall Cerulean Tech Tower with Blinking Red Radio Mast!) */}
      <IsoBox
        u0={-255}
        v0={-255}
        du={96}
        dv={96}
        h={210}
        top="#38BDF8"
        left="#0284C7"
        right="#0C4A6E"
        topRim="#BAE6FD"
        castShadow
      />
      <IsoWindowGrid face="left" u0={-255} v0={-255} du={96} dv={96} zStart={28} rows={5} cols={3} rowStep={32} winW={16} winH={16} colorA="#FEF08A" colorB="#BAE6FD" seed={1} />
      <IsoWindowGrid face="right" u0={-255} v0={-255} du={96} dv={96} zStart={28} rows={5} cols={3} rowStep={32} winW={16} winH={16} colorA="#FEF08A" colorB="#7DD3FC" seed={2} />
      {/* Rooftop mechanical penthouse + blinking red broadcast mast */}
      <IsoBox u0={-232} v0={-232} du={44} dv={44} z0={210} h={22} top="#7DD3FC" left="#0369A1" right="#082F49" />
      <line
        x1={iso(-210, -210, 232)[0]}
        y1={iso(-210, -210, 232)[1]}
        x2={iso(-210, -210, 276)[0]}
        y2={iso(-210, -210, 276)[1]}
        stroke="#E2E8F0"
        strokeWidth={3}
      />
      <circle cx={iso(-210, -210, 278)[0]} cy={iso(-210, -210, 278)[1]} r={5.5} fill="#FB7185" opacity={beaconBlink} />
      <circle cx={iso(-210, -210, 278)[0]} cy={iso(-210, -210, 278)[1]} r={12} fill="#FB7185" opacity={beaconBlink * 0.28} />

      {/* Building 2 (Back-Left — Terracotta Coral Mid-Century Apartment Block with Rooftop Tank) */}
      <IsoBox
        u0={-255}
        v0={-136}
        du={90}
        dv={148}
        h={146}
        top="#FB7185"
        left="#E11D48"
        right="#881337"
        topRim="#FFE4E6"
        castShadow
      />
      <IsoWindowGrid face="left" u0={-255} v0={-136} du={90} dv={148} zStart={24} rows={4} cols={3} rowStep={28} winW={15} winH={14} colorA="#FEF08A" colorB="#FDA4AF" seed={4} />
      <IsoWindowGrid face="right" u0={-255} v0={-136} du={90} dv={148} zStart={24} rows={4} cols={4} rowStep={28} winW={15} winH={14} colorA="#FEF08A" colorB="#FDE047" seed={5} />
      <IsoBox u0={-236} v0={-96} du={32} dv={32} z0={146} h={18} top="#FDE68A" left="#D97706" right="#92400E" />

      {/* Building 3 (Back-Right — Deep Violet Modern Loft with Rooftop Garden Strip) */}
      <IsoBox
        u0={-136}
        v0={-255}
        du={148}
        dv={90}
        h={162}
        top="#A78BFA"
        left="#7C3AED"
        right="#4C1D95"
        topRim="#EDE9FE"
        castShadow
      />
      <IsoWindowGrid face="left" u0={-136} v0={-255} du={148} dv={90} zStart={26} rows={4} cols={4} rowStep={30} winW={16} winH={15} colorA="#FEF08A" colorB="#DDD6FE" seed={7} />
      <IsoWindowGrid face="right" u0={-136} v0={-255} du={148} dv={90} zStart={26} rows={4} cols={3} rowStep={30} winW={16} winH={15} colorA="#5EEAD4" colorB="#C4B5FD" seed={8} />
      {/* Rooftop garden terrace */}
      <IsoBox u0={-120} v0={-240} du={116} dv={58} z0={162} h={7} top="#34D399" left="#059669" right="#065F46" />

      {/* Building 4 (Far-Right Corner — Warm Amber-Mustard Corner Café) */}
      <IsoBox
        u0={32}
        v0={-255}
        du={106}
        dv={92}
        h={108}
        top="#FBBF24"
        left="#D97706"
        right="#92400E"
        topRim="#FEF3C7"
        castShadow
      />
      <IsoWindowGrid face="left" u0={32} v0={-255} du={106} dv={92} zStart={22} rows={3} cols={3} rowStep={26} winW={16} winH={14} colorA="#FFFBEB" colorB="#FEF08A" seed={11} />
      <IsoWindowGrid face="right" u0={32} v0={-255} du={106} dv={92} zStart={22} rows={3} cols={2} rowStep={26} winW={18} winH={14} colorA="#FEF08A" colorB="#FDE68A" seed={12} />

      {/* Pocket Park Isometric Trees (Far-Left Green Patch — outside the 10m dome) */}
      <IsoTree u={-224} v={76} scale={1.08} light="#34D399" dark="#059669" />
      <IsoTree u={-182} v={118} scale={0.86} light="#2DD4BF" dark="#0F766E" />
      <IsoTree u={-226} v={126} scale={0.72} light="#5EEAD4" dark="#0D9488" />
      {/* Boulevard Trees along Far-Right Outer Corner */}
      <IsoTree u={248} v={-180} scale={0.84} light="#2DD4BF" dark="#0F766E" />
      <IsoTree u={248} v={-110} scale={0.72} light="#34D399" dark="#059669" />

      {/* Warm Isometric Streetlamps lining the boulevard curbs */}
      <IsoLamp u={-148} v={148} />
      <IsoLamp u={148} v={-148} />

      {/* 4. GROUNDED ISOMETRIC RADIO FLOOR FOOTPRINT AT CENTER COURTYARD (0, 0) */}
      <g transform={`translate(${cx}, ${cy}) scale(${domeScale})`}>
        <ellipse cx={0} cy={0} rx={domeRx + 24} ry={domeRy + 14} fill="url(#s2vPlazaGlow)" />
        {/* Exact isometric outer perimeter ring */}
        <ellipse cx={0} cy={0} rx={domeRx} ry={domeRy} fill="none" stroke="#5EEAD4" strokeWidth={4.5} opacity={0.92} />
        <ellipse cx={0} cy={0} rx={domeRx * 0.66} ry={domeRy * 0.66} fill="none" stroke="#22D3EE" strokeWidth={2.5} strokeDasharray="10 10" opacity={0.62} />
        <ellipse cx={0} cy={0} rx={domeRx * 0.34} ry={domeRy * 0.34} fill="none" stroke="#FEF08A" strokeWidth={2.5} opacity={0.55} />
      </g>

      {/* 5. ARCHITECTURAL-SCALE MINIMALIST COMMUTER AT EXACT COURTYARD CENTER (0, 0) */}
      {/* Crisp, graceful Kurzgesagt architectural-diorama figure (zero stiff paper-doll look!) */}
      <g transform={`translate(${cx}, ${cy}) scale(${clamp(dioramaEnter, 0, 1)})`}>
        {/* Soft cast shadow on stone courtyard */}
        <ellipse cx={8} cy={2} rx={18} ry={9} fill="#041526" opacity={0.62} />
        {/* Tapered dark-navy lower silhouette */}
        <path d="M -8 -2 L -5 -30 L 5 -30 L 8 -2 Z" fill="#1E3A8A" />
        {/* Cerulean bomber jacket capsule */}
        <rect x={-11} y={-56} width={22} height={30} rx={10} fill="#0EA5E9" />
        <path d="M -11 -46 A 11 11 0 0 1 0 -56 L 0 -26 L -11 -26 Z" fill="#0369A1" opacity={0.6} />
        {/* Tiny glowing cyan phone point held out */}
        <rect x={12} y={-46} width={6} height={11} rx={2} fill="#FEF08A" transform="rotate(14 15 -40)" />
        <circle cx={15} cy={-41} r={10} fill="#38BDF8" opacity={0.32} />
        {/* Clean Kurzgesagt head + swept dark hair + pulsing earbud dot */}
        <circle cx={0} cy={-68} r={10.5} fill="#FDBA8C" />
        <path d="M -10.5 -69 A 10.5 10.5 0 0 1 10.5 -70 C 4 -74 -5 -73 -10.5 -69 Z" fill="#1E1B4B" />
        <circle cx={-8.5} cy={-67} r={3.2} fill="#FFFFFF" />
        <circle cx={-8.5} cy={-67} r={8 + Math.sin(localFrame * 0.24) * 2.5} fill="none" stroke="#FEF08A" strokeWidth={2} opacity={0.85} />
      </g>

      {/* 6. EXACT 3D MATHEMATICAL HEMISPHERICAL ~10m PERSONAL RADIO DOME OVER THE COURTYARD */}
      <g transform={`translate(${cx}, ${cy}) scale(${domeScale})`}>
        {/* Smooth translucent glass hemisphere shell */}
        <path
          d={`M ${-domeRx} 0 A ${domeRx} ${domeRx} 0 0 1 ${domeRx} 0 A ${domeRx} ${domeRy} 0 0 1 ${-domeRx} 0 Z`}
          fill="url(#s2vDomeGlass)"
        />
        {/* Live attenuating 2.4 GHz radio wave ripples clipped cleanly inside the 3D hemisphere */}
        <g clipPath="url(#s2vHemiClip)">
          {[0, 1, 2, 3].map((i) => {
            const p = ((localFrame * 1.35 + i * 26) % 104) / 104;
            const r = 24 + p * (domeRx - 26);
            const alpha = Math.sin(p * Math.PI) * (1 - p * 0.35) * 0.92;
            return (
              <g key={`dwave-${i}`}>
                {/* Isometric ground ripple expanding horizontally across courtyard */}
                <ellipse
                  cx={0}
                  cy={0}
                  rx={r}
                  ry={r * (domeRy / domeRx)}
                  fill="none"
                  stroke={i % 2 === 0 ? '#38BDF8' : '#FEF08A'}
                  strokeWidth={Math.max(2, 5.5 - p * 3.2)}
                  opacity={alpha * 0.85}
                />
                {/* Spherical vertical dome pulse wave */}
                <circle
                  cx={0}
                  cy={-36}
                  r={r * 0.88}
                  fill="none"
                  stroke={i % 2 === 0 ? '#5EEAD4' : '#FEF08A'}
                  strokeWidth={Math.max(2, 5 - p * 3)}
                  strokeDasharray="16 14"
                  opacity={alpha * 0.72}
                />
              </g>
            );
          })}
          {/* Crisp Kurzgesagt curved specular glass highlight arc along upper-left of hemisphere */}
          <path
            d={`M ${-domeRx * 0.78} ${-domeRx * 0.34} A ${domeRx * 0.86} ${domeRx * 0.86} 0 0 1 ${domeRx * 0.22} ${-domeRx * 0.83}`}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={8.5}
            strokeLinecap="round"
            opacity={0.52}
          />
          <path
            d={`M ${-domeRx * 0.86} ${-domeRx * 0.04} A ${domeRx * 0.86} ${domeRx * 0.86} 0 0 1 ${-domeRx * 0.78} ${-domeRx * 0.32}`}
            fill="none"
            stroke="#A5F3FC"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.36}
          />
        </g>

        {/* Crisp dashed outer hemisphere meridian arch */}
        <path
          d={`M ${-domeRx} 0 A ${domeRx} ${domeRx} 0 0 1 ${domeRx} 0`}
          fill="none"
          stroke="#5EEAD4"
          strokeWidth={4.5}
          strokeDasharray="16 12"
          strokeLinecap="round"
          opacity={0.95}
        />
      </g>

      {/* 7. FOREGROUND AVENUE MINIATURE ISOMETRIC ELECTRIC CAR (cruising cleanly OUTSIDE the 10m dome!) */}
      <g opacity={carOp}>
        <IsoBox
          u0={carU - 22}
          v0={180}
          du={44}
          dv={20}
          z0={2}
          h={11}
          top="#FACC15"
          left="#EAB308"
          right="#B45309"
          castShadow
        />
        <IsoBox
          u0={carU - 12}
          v0={182}
          du={24}
          dv={16}
          z0={13}
          h={9}
          top="#BAE6FD"
          left="#38BDF8"
          right="#0369A1"
        />
        {/* Warm headlight glow cone ahead of car */}
        <polygon
          points={polyPts([
            iso(carU + 22, 184, 5),
            iso(carU + 22, 196, 5),
            iso(carU + 64, 206, 2),
            iso(carU + 64, 174, 2),
          ])}
          fill="#FEF08A"
          opacity={0.22}
        />
      </g>

      {/* Outer avenue streetlamps placed cleanly outside the front dome rim */}
      <IsoLamp u={242} v={148} />
      <IsoLamp u={148} v={242} />

      {/* 8. CRISP ARCHITECTURAL DIMENSION BAR (Unboxed — zero pill enclosure!) */}
      <g transform="translate(540, 1412)" opacity={clamp(domeEnter, 0, 1)}>
        <line x1={-268} y1={0} x2={-150} y2={0} stroke="#5EEAD4" strokeWidth={3.5} strokeDasharray="10 8" opacity={0.82} />
        <line x1={150} y1={0} x2={268} y2={0} stroke="#5EEAD4" strokeWidth={3.5} strokeDasharray="10 8" opacity={0.82} />
        <line x1={-268} y1={-14} x2={-268} y2={14} stroke="#5EEAD4" strokeWidth={4.5} strokeLinecap="round" />
        <line x1={268} y1={-14} x2={268} y2={14} stroke="#5EEAD4" strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={-268} cy={0} r={5} fill="#FEF08A" />
        <circle cx={268} cy={0} r={5} fill="#FEF08A" />

        <text
          x={0}
          y={9}
          textAnchor="middle"
          fontFamily={DEFAULT_MONO_FAMILY}
          fontSize={27}
          fontWeight={800}
          fill="#FEF08A"
          direction="ltr"
          unicodeBidi="isolate"
          style={{ filter: 'drop-shadow(0 4px 0 rgba(4, 12, 32, 0.95))' }}
        >
          2.4 GHz · ~10 m
        </text>
      </g>
    </g>
  );
};

/**
 * Scene 2 (187..373f) — Pure-Vector Studio-Grade Kurzgesagt Redesign (Option 2):
 * - Phase A (0..82f): True 3D isometric flagship smartphone & sculpted ceramic studio earbud (ZERO cartoon faces!)
 *   linked by a translucent holographic cable that fractures cleanly on frame 36 (`bt-s2-slash`).
 * - Phase B (76..186f): Floating 3D isometric Kurzgesagt city-block diorama with underground utility cutaway,
 *   hue-shifted architecture, moving miniature electric car, and an exact mathematical 3D ~10m personal
 *   electromagnetic hemisphere surrounding only the central courtyard!
 */
export const Scene2MythAndWave: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const slashStart = 36;
  const shiftStart = 76;

  const enterA = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 160 } });
  const slashPop = spring({ frame: Math.max(0, localFrame - slashStart), fps, config: { damping: 9, stiffness: 215 } });
  const waveShift = interpolate(localFrame, [shiftStart, shiftStart + 24], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const dioramaEnter = spring({
    frame: Math.max(0, localFrame - (shiftStart + 6)),
    fps,
    config: { damping: 13, stiffness: 135 },
  });
  const domeEnter = spring({
    frame: Math.max(0, localFrame - (shiftStart + 14)),
    fps,
    config: { damping: 11, stiffness: 155 },
  });
  const slashShake =
    localFrame >= slashStart && localFrame <= slashStart + 14 ? (slashStart + 14 - localFrame) * 0.9 : 0;

  // Always keep cameraScale >= 1.02 so WorldStage's subtle camera drift never exposes a 1px edge sliver!
  const camScale =
    waveShift < 0.5
      ? 1.02 + interpolate(localFrame, [0, shiftStart], [0, 0.05], clampOpts)
      : interpolate(waveShift, [0.5, 1], [1.08, 1.02], {
          ...clampOpts,
          easing: Easing.out(Easing.quad),
        });

  const recoilAmt = localFrame >= slashStart ? clamp(slashPop, 0, 1) : 0;

  return (
    <KurzgesagtWorldStage
      motif={waveShift < 0.5 ? 'mythCrimson' : 'petrolRadio'}
      frame={localFrame + CUES.s2Start}
      cameraScale={camScale}
      shake={slashShake}
      haloY={920}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS2" />
        <Scene2VectorDefs />

        {/* PHASE A: Editorial 3D Isometric Hardware Myth-Buster (Zero Cartoon Faces!) */}
        {waveShift < 0.58 ? (
          <g opacity={1 - interpolate(waveShift, [0.14, 0.58], [0, 1], clampOpts)}>
            {/* Dramatic crimson radial spotlight & technical drafting rings */}
            <circle cx={540} cy={920} r={540} fill="url(#s2vMythStageGlow)" />
            <g opacity={0.14}>
              <circle cx={540} cy={920} r={220} fill="none" stroke="#FDA4AF" strokeWidth={2.5} strokeDasharray="10 14" />
              <circle cx={540} cy={920} r={375} fill="none" stroke="#FDA4AF" strokeWidth={2} strokeDasharray="16 18" />
              <line x1={70} y1={920} x2={1010} y2={920} stroke="#FB7185" strokeWidth={2} strokeDasharray="8 16" />
              <line x1={540} y1={520} x2={540} y2={1320} stroke="#FB7185" strokeWidth={2} strokeDasharray="8 16" />
            </g>

            {/* Holographic coaxial wire fracturing cleanly at frame 36 */}
            <HolographicCableBreak localFrame={localFrame} slashStart={slashStart} slashPop={slashPop} />

            {/* Left Hero: True 3D Isometric Flagship Smartphone */}
            <IsometricFlagshipPhone
              x={236}
              y={952}
              frame={localFrame + CUES.s2Start}
              enter={enterA}
              recoil={recoilAmt}
            />

            {/* Right Hero: Sculpted Ceramic Industrial-Design Wireless Earbud */}
            <SculptedStudioEarbud
              x={826}
              y={958}
              frame={localFrame + CUES.s2Start}
              enter={enterA}
              recoil={recoilAmt}
            />
          </g>
        ) : null}

        {/* PHASE B: Floating 3D Isometric Kurzgesagt City-Block Diorama + 10m Personal Radio Hemisphere */}
        {waveShift > 0.34 ? (
          <g opacity={interpolate(waveShift, [0.34, 0.84], [0, 1], clampOpts)}>
            {/* Full-bleed deep cosmic petrol-indigo void framing the floating isometric island */}
            <rect x={-90} y={-90} width={1260} height={2100} fill="url(#s2vSpaceVoid)" />

            {/* Stepped atmospheric cosmic halo behind the floating city island */}
            <SteppedHalo cx={540} cy={960} rx={520} ry={460} color="#22D3EE" innerColor="#5EEAD4" opacity={0.78} />

            {/* Subtle twinkling cosmos stars & drifting flat pill nebula clouds */}
            {[
              [125, 455],
              [278, 520],
              [792, 468],
              [935, 540],
              [162, 625],
              [915, 650],
              [105, 1345],
              [972, 1330],
            ].map(([sx, sy], i) => (
              <circle
                key={`s2vst-${i}`}
                cx={sx}
                cy={sy}
                r={i % 2 === 0 ? 3.2 : 2.2}
                fill="#FEF9C3"
                opacity={0.38 + 0.45 * Math.sin(localFrame * 0.1 + i * 1.5)}
              />
            ))}
            <g opacity={0.18}>
              <rect x={42 + Math.sin(localFrame * 0.02) * 18} y={548} width={220} height={30} rx={15} fill="#5EEAD4" />
              <rect x={815 - Math.sin(localFrame * 0.02) * 16} y={592} width={215} height={28} rx={14} fill="#38BDF8" />
            </g>

            {/* The Floating 3D Isometric City-Block Diorama & Exact 3D 10m Radio Hemisphere */}
            <IsometricCityRadioDiorama
              localFrame={localFrame}
              dioramaEnter={dioramaEnter}
              domeEnter={domeEnter}
            />
          </g>
        ) : null}

        <PopBurst x={538} y={895} localFrame={localFrame - slashStart} color="#FACC15" secondary="#FB7185" radius={185} />
        <PopBurst x={540} y={1020} localFrame={localFrame - (shiftStart + 14)} color="#5EEAD4" secondary="#FEF08A" radius={235} />

        {/* Crisp Editorial Top Headline synced cleanly to Beat 2A & Beat 2B */}
        {waveShift < 0.5 ? (
          <KurzgesagtHeadline
            text="سیم نامرئی نیست!"
            size={82}
            y={324}
            color="#FFE4E6"
            opacity={1 - waveShift * 2}
          />
        ) : (
          <KurzgesagtHeadline
            text="حبابِ رادیوییِ کوتاه‌برد"
            size={74}
            y={324}
            color="#FFFFFF"
            opacity={(waveShift - 0.5) * 2}
          />
        )}
      </svg>
    </KurzgesagtWorldStage>
  );
};
