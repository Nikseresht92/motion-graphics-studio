import React, { useId } from 'react';
import { V2_PALETTE } from '../timings';

/**
 * Bespoke sculpted 2.5D/3D vector wireless earbud (R50i NC silhouette) with multi-stop
 * anodized graphite gradients, dynamic sweeping specular sheen (`specularPhase`),
 * studio rim lighting, brushed mic grille, and soft silicone tip.
 * 100% pure SVG — zero bitmap images.
 */
export const SculptedEarbudSvg: React.FC<{
  width?: number;
  height?: number;
  rimLeftColor?: string;
  rimRightColor?: string;
  mirror?: boolean;
  highlightTouch?: number; // 0..1 warm amber touch strip glow
  specularPhase?: number; // 0..1 optional sweeping studio light highlight across housing & stem
  style?: React.CSSProperties;
}> = ({
  width = 340,
  height = 460,
  rimLeftColor = V2_PALETTE.noiseRed,
  rimRightColor = V2_PALETTE.antiMint,
  mirror = false,
  highlightTouch = 0,
  specularPhase = 0.35,
  style,
}) => {
  const uid = useId().replace(/:/g, '');
  const sheenOffset = -120 + (specularPhase % 1) * 440;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 340 460"
      style={{
        overflow: 'visible',
        ...style,
      }}
    >
      <defs>
        <linearGradient id={`budBody-${uid}`} x1="0%" y1="12%" x2="100%" y2="88%">
          <stop offset="0%" stopColor="#4B576C" />
          <stop offset="28%" stopColor="#262F40" />
          <stop offset="68%" stopColor="#121824" />
          <stop offset="100%" stopColor="#070A10" />
        </linearGradient>
        <linearGradient id={`stemGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#414D63" />
          <stop offset="44%" stopColor="#1D2534" />
          <stop offset="86%" stopColor="#0D121D" />
          <stop offset="100%" stopColor="#06080E" />
        </linearGradient>
        <linearGradient id={`sheenGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`tipGrad-${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#58667E" />
          <stop offset="52%" stopColor="#202736" />
          <stop offset="100%" stopColor="#090C13" />
        </radialGradient>
        <clipPath id={`budSilhouetteClip-${uid}`}>
          <path d="M 76 156 C 74 96 122 62 178 70 C 224 76 246 116 242 164 C 238 214 202 238 156 236 C 106 234 78 206 76 156 Z M 102 184 L 166 192 L 204 398 C 208 420 192 436 170 436 L 154 436 C 134 436 118 420 114 400 Z" />
        </clipPath>
        <filter id={`budShadow-${uid}`} x="-32%" y="-22%" width="164%" height="156%">
          <feDropShadow dx="0" dy="24" stdDeviation="20" floodColor="#000000" floodOpacity="0.72" />
        </filter>
      </defs>

      <g
        filter={`url(#budShadow-${uid})`}
        transform={mirror ? 'translate(340 0) scale(-1 1)' : undefined}
      >
        {/* Soft Silicone Ear Tip (Right side facing ear canal) */}
        <path
          d="M 218 112 C 254 96 296 116 300 162 C 304 206 266 232 222 220 Z"
          fill={`url(#tipGrad-${uid})`}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={1.6}
        />
        <ellipse
          cx={286}
          cy={166}
          rx={14}
          ry={34}
          fill="#05080E"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1.5}
        />
        {/* Inner fine protective acoustic mesh inside tip */}
        <ellipse
          cx={284}
          cy={166}
          rx={8}
          ry={21}
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth={1.2}
          strokeDasharray="2 3"
        />

        {/* Sculpted Flat-Faceted Stem (Anker R50i NC signature silhouette) */}
        <path
          d="M 102 184 L 166 192 L 204 398 C 208 420 192 436 170 436 L 154 436 C 134 436 118 420 114 400 Z"
          fill={`url(#stemGrad-${uid})`}
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1.5}
        />
        {/* Sculpted anodized stem center ridge highlight */}
        <path
          d="M 134 218 L 162 412"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Metallic bottom charging contact collar */}
        <path
          d="M 122 418 C 142 427 178 427 196 416"
          fill="none"
          stroke="rgba(226,232,240,0.62)"
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Main Acoustic Housing Head */}
        <path
          d="M 76 156 C 74 96 122 62 178 70 C 224 76 246 116 242 164 C 238 214 202 238 156 236 C 106 234 78 206 76 156 Z"
          fill={`url(#budBody-${uid})`}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={1.8}
        />

        {/* Sweeping Volumetric Studio Light Reflection across Housing & Stem */}
        <g clipPath={`url(#budSilhouetteClip-${uid})`}>
          <rect
            x={sheenOffset}
            y={40}
            width={110}
            height={440}
            fill={`url(#sheenGrad-${uid})`}
            transform={`rotate(24 ${sheenOffset + 55} 260)`}
          />
        </g>

        {/* Crisp Specular Top Crown Highlight */}
        <path
          d="M 118 82 C 146 72 178 74 204 88"
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* Specular Left & Right Dramatic Rim Lighting Strokes */}
        <path
          d="M 80 154 C 78 102 118 72 164 72"
          fill="none"
          stroke={rimLeftColor}
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.92}
          style={{ filter: `drop-shadow(0 0 14px ${rimLeftColor})` }}
        />
        <path
          d="M 104 206 L 122 406"
          fill="none"
          stroke={rimLeftColor}
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.8}
          style={{ filter: `drop-shadow(0 0 11px ${rimLeftColor})` }}
        />
        <path
          d="M 186 74 C 226 84 242 122 238 168"
          fill="none"
          stroke={rimRightColor}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.88}
          style={{ filter: `drop-shadow(0 0 14px ${rimRightColor})` }}
        />
        <path
          d="M 176 226 L 198 398"
          fill="none"
          stroke={rimRightColor}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.78}
          style={{ filter: `drop-shadow(0 0 11px ${rimRightColor})` }}
        />

        {/* Brushed Metallic Outer Feedforward Microphone Mesh Capsule */}
        <rect
          x={96}
          y={128}
          width={28}
          height={64}
          rx={14}
          fill="#090D14"
          stroke="rgba(255,255,255,0.36)"
          strokeWidth={1.8}
        />
        {[140, 150, 160, 170, 180].map((my) => (
          <line
            key={my}
            x1={102}
            y1={my}
            x2={118}
            y2={my}
            stroke="rgba(255,255,255,0.44)"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        ))}

        {/* Precision Capacitive Touch Strip on Stem */}
        <rect
          x={146}
          y={246}
          width={18}
          height={86}
          rx={9}
          fill={highlightTouch > 0 ? V2_PALETTE.spikeAmber : 'rgba(255,255,255,0.14)'}
          stroke={highlightTouch > 0 ? '#FEF3C7' : 'rgba(255,255,255,0.12)'}
          strokeWidth={1.2}
          opacity={0.3 + highlightTouch * 0.7}
          style={
            highlightTouch > 0
              ? { filter: `drop-shadow(0 0 18px ${V2_PALETTE.spikeAmber})` }
              : undefined
          }
        />
      </g>
    </svg>
  );
};

/**
 * Animated 2.5D/3D Vector Anker R50i NC Pebble Charging Case with controllable `lidOpen` (0..1),
 * two sculpted earbuds levitating symmetrically out of the magnetic wells (`budsRise`),
 * sweeping studio specular sheen, and subtle mirrored obsidian studio floor reflection!
 */
export const AnimatedCaseAndBudsSvg: React.FC<{
  lidOpen: number; // 0 = closed, 1 = fully open
  budsRise: number; // 0 = seated in case, 1 = floating above
  floatOffset?: number;
  specularPhase?: number;
}> = ({ lidOpen, budsRise, floatOffset = 0, specularPhase = 0.4 }) => {
  const uid = useId().replace(/:/g, '');
  const lidScaleY = 0.25 + lidOpen * 0.75;
  const lidYShift = -lidOpen * 18;
  const budRisePx = budsRise * 155;
  const sheenX = 80 + (specularPhase % 1) * 460;

  return (
    <svg width={620} height={560} viewBox="0 0 620 560" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`caseOuter-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3C485D" />
          <stop offset="38%" stopColor="#1B2332" />
          <stop offset="82%" stopColor="#0D121C" />
          <stop offset="100%" stopColor="#070A11" />
        </linearGradient>
        <linearGradient id={`caseInterior-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#070A11" />
          <stop offset="100%" stopColor="#182233" />
        </linearGradient>
        <linearGradient id={`caseSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`floorGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.48" />
          <stop offset="58%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.12" />
          <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`floorRefl-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#060911" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`caseBaseClip-${uid}`}>
          <path d="M 122 326 L 498 326 L 498 378 C 498 446 436 468 310 468 C 184 468 122 446 122 378 Z" />
        </clipPath>
      </defs>

      {/* Reflective emerald underglow + soft mirrored case reflection on obsidian studio plane */}
      <ellipse cx={310} cy={476} rx={255} ry={36} fill={`url(#floorGlow-${uid})`} />
      <path
        d="M 134 480 L 486 480 C 472 522 418 542 310 542 C 202 542 148 522 134 480 Z"
        fill={`url(#floorRefl-${uid})`}
        opacity={0.78}
      />
      {/* Reflected LED slit blur on obsidian floor */}
      <ellipse cx={310} cy={504} rx={26} ry={5} fill={V2_PALETTE.antiMint} opacity={0.28} />

      {/* Hinged Back Lid (smoothly unfolds open) */}
      <g transform={`translate(0 ${lidYShift})`} opacity={0.35 + lidOpen * 0.65}>
        <path
          d={`M 134 328 L 134 ${328 - 140 * lidScaleY} C 134 ${152 - 20 * lidScaleY} 486 ${152 - 20 * lidScaleY} 486 ${328 - 140 * lidScaleY} L 486 328 Z`}
          fill={`url(#caseOuter-${uid})`}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={2}
        />
        <path
          d={`M 154 322 L 154 ${322 - 118 * lidScaleY} C 154 ${176 - 16 * lidScaleY} 466 ${176 - 16 * lidScaleY} 466 ${322 - 118 * lidScaleY} L 466 322 Z`}
          fill={`url(#caseInterior-${uid})`}
          stroke="rgba(29,242,168,0.22)"
          strokeWidth={1.6}
        />
      </g>

      {/* Levitating Left & Right Sculpted Earbuds rising symmetrically out of slots */}
      <g
        transform={`translate(128 ${112 - budRisePx + floatOffset}) scale(0.56)`}
        opacity={0.25 + budsRise * 0.75}
      >
        <SculptedEarbudSvg
          rimLeftColor={V2_PALETTE.antiMint}
          rimRightColor="#94A3B8"
          specularPhase={specularPhase}
          mirror
        />
      </g>
      <g
        transform={`translate(302 ${112 - budRisePx - floatOffset * 0.85}) scale(0.56)`}
        opacity={0.25 + budsRise * 0.75}
      >
        <SculptedEarbudSvg
          rimLeftColor="#94A3B8"
          rimRightColor={V2_PALETTE.antiMint}
          specularPhase={(specularPhase + 0.3) % 1}
        />
      </g>

      {/* Lower Pebble Case Base (Overlaps lower stems cleanly when seated) */}
      <path
        d="M 122 326 L 498 326 L 498 378 C 498 446 436 468 310 468 C 184 468 122 446 122 378 Z"
        fill={`url(#caseOuter-${uid})`}
        stroke="rgba(255,255,255,0.26)"
        strokeWidth={2}
      />
      {/* Dynamic sweeping specular studio reflection across lower pebble case */}
      <g clipPath={`url(#caseBaseClip-${uid})`}>
        <rect
          x={sheenX}
          y={310}
          width={110}
          height={180}
          fill={`url(#caseSheen-${uid})`}
          transform={`skewX(-18)`}
        />
      </g>

      {/* Top interior charging deck rim */}
      <ellipse
        cx={310}
        cy={326}
        rx={188}
        ry={24}
        fill="#1E2736"
        stroke="rgba(29,242,168,0.46)"
        strokeWidth={2}
      />
      {/* Left & Right magnetic charging wells with glowing interior ring */}
      <ellipse
        cx={230}
        cy={326}
        rx={42}
        ry={11}
        fill="#060910"
        stroke="rgba(29,242,168,0.32)"
        strokeWidth={1.2}
      />
      <ellipse
        cx={390}
        cy={326}
        rx={42}
        ry={11}
        fill="#060910"
        stroke="rgba(29,242,168,0.32)"
        strokeWidth={1.2}
      />

      {/* Crisp emerald power LED slit on front of case */}
      <rect
        x={288}
        y={368}
        width={44}
        height={6}
        rx={3}
        fill={V2_PALETTE.antiMint}
        style={{ filter: `drop-shadow(0 0 14px ${V2_PALETTE.antiMint})` }}
      />
    </svg>
  );
};
