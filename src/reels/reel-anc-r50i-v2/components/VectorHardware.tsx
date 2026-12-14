import React, { useId } from 'react';
import { V2_PALETTE } from '../timings';

/**
 * High-precision industrial-design vector model of the Anker Soundcore R50i NC earbud.
 * Features Apple-Keynote multi-layer studio lighting, satin matte charcoal shell,
 * chamfered flat-faceted stem with subtle Soundcore mark, brushed ANC mic grille,
 * acoustic nozzle + soft silicone ear tip, metallic charging collar, and sweeping specular sheen.
 * 100% pure procedural SVG — zero bitmap images.
 */
export const SculptedEarbudSvg: React.FC<{
  width?: number;
  height?: number;
  rimLeftColor?: string;
  rimRightColor?: string;
  mirror?: boolean;
  highlightTouch?: number; // 0..1 warm amber capacitive touch illumination
  specularPhase?: number; // 0..1 sweeping studio overhead reflection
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
        <radialGradient id={`budHead-${uid}`} cx="36%" cy="22%" r="74%">
          <stop offset="0%" stopColor="#5A6982" />
          <stop offset="28%" stopColor="#2C374A" />
          <stop offset="68%" stopColor="#141B28" />
          <stop offset="100%" stopColor="#070A11" />
        </radialGradient>

        <linearGradient id={`stemBase-${uid}`} x1="0%" y1="6%" x2="100%" y2="92%">
          <stop offset="0%" stopColor="#4A5870" />
          <stop offset="32%" stopColor="#242E40" />
          <stop offset="72%" stopColor="#111724" />
          <stop offset="100%" stopColor="#070A10" />
        </linearGradient>

        <linearGradient id={`stemFacet-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.32)" />
        </linearGradient>

        <linearGradient id={`sheenGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="44%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={`tipGrad-${uid}`} cx="38%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#64748D" />
          <stop offset="46%" stopColor="#273143" />
          <stop offset="88%" stopColor="#101520" />
          <stop offset="100%" stopColor="#080B12" />
        </radialGradient>

        <linearGradient id={`nozzleGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>

        <linearGradient id={`metalRing-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="35%" stopColor="#E2E8F0" />
          <stop offset="68%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        <clipPath id={`budSilhouetteClip-${uid}`}>
          <path d="M 78 154 C 76 92 126 60 180 68 C 226 75 246 116 242 162 C 238 210 202 234 156 234 C 106 234 80 204 78 154 Z M 104 186 L 166 192 L 202 396 C 206 418 190 434 168 434 L 154 434 C 134 434 118 418 114 398 Z" />
        </clipPath>

        <filter id={`budShadow-${uid}`} x="-32%" y="-22%" width="164%" height="156%">
          <feDropShadow dx="0" dy="26" stdDeviation="22" floodColor="#000000" floodOpacity="0.74" />
        </filter>
      </defs>

      <g
        filter={`url(#budShadow-${uid})`}
        transform={mirror ? 'translate(340 0) scale(-1 1)' : undefined}
      >
        <path d="M 212 124 L 248 122 L 252 204 L 214 206 Z" fill={`url(#nozzleGrad-${uid})`} />

        <path
          d="M 226 110 C 262 94 302 118 304 164 C 306 208 270 232 228 218 C 236 184 236 144 226 110 Z"
          fill={`url(#tipGrad-${uid})`}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={1.4}
        />
        <path
          d="M 244 114 C 268 110 286 126 290 146"
          fill="none"
          stroke="rgba(255,255,255,0.26)"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <ellipse
          cx={288}
          cy={164}
          rx={13}
          ry={33}
          fill="#05080F"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1.3}
        />
        <ellipse
          cx={286}
          cy={164}
          rx={7.5}
          ry={20}
          fill="none"
          stroke="rgba(148,163,184,0.28)"
          strokeWidth={1.1}
          strokeDasharray="2 3"
        />

        <path
          d="M 104 186 L 166 192 L 202 396 C 206 418 190 434 168 434 L 154 434 C 134 434 118 418 114 398 Z"
          fill={`url(#stemBase-${uid})`}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={1.4}
        />
        <path
          d="M 118 206 L 154 210 L 184 402 C 185 412 178 418 168 418 L 156 418 C 146 418 138 412 136 402 Z"
          fill={`url(#stemFacet-${uid})`}
        />

        <path
          d="M 122 416 C 142 425 176 425 194 414"
          fill="none"
          stroke={`url(#metalRing-${uid})`}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <ellipse
          cx={162}
          cy={427}
          rx={7}
          ry={2.4}
          fill="#04070D"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={0.8}
        />

        <path
          d="M 78 154 C 76 92 126 60 180 68 C 226 75 246 116 242 162 C 238 210 202 234 156 234 C 106 234 80 204 78 154 Z"
          fill={`url(#budHead-${uid})`}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={1.6}
        />

        <path
          d="M 168 74 C 198 92 204 148 186 218"
          fill="none"
          stroke="rgba(0,0,0,0.48)"
          strokeWidth={2.2}
        />
        <path
          d="M 171 76 C 200 94 206 148 189 218"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1.2}
        />

        <g clipPath={`url(#budSilhouetteClip-${uid})`}>
          <rect
            x={sheenOffset}
            y={40}
            width={106}
            height={440}
            fill={`url(#sheenGrad-${uid})`}
            transform={`rotate(24 ${sheenOffset + 53} 260)`}
          />
        </g>

        <path
          d="M 116 79 C 146 69 178 71 206 86"
          fill="none"
          stroke="rgba(255,255,255,0.46)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />

        <path
          d="M 81 152 C 80 100 120 70 166 70"
          fill="none"
          stroke={rimLeftColor}
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.86}
          style={{ filter: `drop-shadow(0 0 10px ${rimLeftColor})` }}
        />
        <path
          d="M 106 206 L 122 404"
          fill="none"
          stroke={rimLeftColor}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.72}
          style={{ filter: `drop-shadow(0 0 8px ${rimLeftColor})` }}
        />
        <path
          d="M 188 73 C 226 84 241 122 238 166"
          fill="none"
          stroke={rimRightColor}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.84}
          style={{ filter: `drop-shadow(0 0 10px ${rimRightColor})` }}
        />
        <path
          d="M 176 226 L 197 396"
          fill="none"
          stroke={rimRightColor}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.7}
          style={{ filter: `drop-shadow(0 0 8px ${rimRightColor})` }}
        />

        <rect
          x={96}
          y={128}
          width={24}
          height={60}
          rx={12}
          fill="#070B12"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth={1.5}
        />
        {[139, 148, 157, 166, 175].map((my) => (
          <line
            key={my}
            x1={102}
            y1={my}
            x2={114}
            y2={my}
            stroke="rgba(203,213,225,0.48)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ))}

        <rect
          x={142}
          y={244}
          width={20}
          height={84}
          rx={10}
          fill={highlightTouch > 0 ? V2_PALETTE.spikeAmber : 'rgba(255,255,255,0.08)'}
          stroke={highlightTouch > 0 ? '#FEF3C7' : 'rgba(255,255,255,0.16)'}
          strokeWidth={1.1}
          opacity={0.34 + highlightTouch * 0.66}
          style={
            highlightTouch > 0
              ? { filter: `drop-shadow(0 0 16px ${V2_PALETTE.spikeAmber})` }
              : undefined
          }
        />
        <g opacity={highlightTouch > 0 ? 0.95 : 0.42} transform="translate(152 276) scale(0.72)">
          <circle
            cx={-2}
            cy={8}
            r={6.5}
            fill="none"
            stroke={highlightTouch > 0 ? '#FFFBEB' : '#E2E8F0'}
            strokeWidth={2.4}
          />
          <path
            d="M 4.5 8 L 4.5 -10 C 4.5 -10 10 -8 10 -3"
            fill="none"
            stroke={highlightTouch > 0 ? '#FFFBEB' : '#E2E8F0'}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
};

/**
 * High-precision Apple-Keynote 3D-shaded Anker Soundcore R50i NC Matte Pebble Charging Case:
 * - Sculpted dual-rim bevels, realistic hinge ambient occlusion, volumetric charging-well uplight,
 *   completely sealed flush silhouette when `lidOpen = 0`, and zero ghosting earbuds.
 */
export const AnimatedCaseAndBudsSvg: React.FC<{
  lidOpen: number; // 0 = completely sealed closed, 1 = fully open
  budsRise: number; // 0 = tucked inside wells, 1 = levitating cleanly above
  floatOffset?: number;
  specularPhase?: number;
}> = ({ lidOpen, budsRise, floatOffset = 0, specularPhase = 0.4 }) => {
  const uid = useId().replace(/:/g, '');
  const clampedLid = Math.max(0, Math.min(1, lidOpen));
  const clampedRise = Math.max(0, Math.min(1, budsRise));

  const openLidProgress = Math.max(0, (clampedLid - 0.14) / 0.86);
  const closedDomeOpacity = Math.max(0, 1 - clampedLid * 3.6);
  const openLidHeight = openLidProgress * 158;

  const budsVisibility = Math.max(0, Math.min(1, (clampedLid - 0.28) / 0.36));
  const budRisePx = clampedRise * 158;
  const sheenX = 60 + (specularPhase % 1) * 480;

  return (
    <svg width={620} height={560} viewBox="0 0 620 560" style={{ overflow: 'visible' }}>
      <defs>
        {/* Multi-stop volumetric matte charcoal body with overhead studio softbox + side bounce */}
        <radialGradient id={`casePebble-${uid}`} cx="34%" cy="14%" r="84%">
          <stop offset="0%" stopColor="#586780" />
          <stop offset="28%" stopColor="#2A3447" />
          <stop offset="68%" stopColor="#121826" />
          <stop offset="92%" stopColor="#080C14" />
          <stop offset="100%" stopColor="#172030" />
        </radialGradient>

        {/* Bottom bounce light rim under pebble curve */}
        <linearGradient id={`caseBottomRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(31,162,255,0.08)" />
          <stop offset="50%" stopColor="rgba(16,232,154,0.34)" />
          <stop offset="100%" stopColor="rgba(31,162,255,0.08)" />
        </linearGradient>

        <radialGradient id={`closedDome-${uid}`} cx="38%" cy="16%" r="76%">
          <stop offset="0%" stopColor="#63738E" />
          <stop offset="34%" stopColor="#2C374C" />
          <stop offset="78%" stopColor="#131A28" />
          <stop offset="100%" stopColor="#080C14" />
        </radialGradient>

        <linearGradient id={`caseInterior-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#04070D" />
          <stop offset="58%" stopColor="#101826" />
          <stop offset="100%" stopColor="#1C273B" />
        </linearGradient>

        {/* Volumetric emerald uplight rising out of open charging cavity */}
        <radialGradient id={`cavityUplight-${uid}`} cx="50%" cy="100%" r="75%">
          <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.42" />
          <stop offset="52%" stopColor={V2_PALETTE.soundcoreBlue} stopOpacity="0.14" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`caseSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={`floorGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.42" />
          <stop offset="52%" stopColor={V2_PALETTE.soundcoreBlue} stopOpacity="0.14" />
          <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`floorRefl-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#253247" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#060911" stopOpacity="0" />
        </linearGradient>

        <clipPath id={`caseBaseClip-${uid}`}>
          <path d="M 126 306 L 494 306 L 494 378 C 494 446 432 468 310 468 C 188 468 126 446 126 378 Z" />
        </clipPath>

        <clipPath id={`budsWellClip-${uid}`}>
          <rect x={80} y={-80} width={460} height={396} />
        </clipPath>
      </defs>

      {/* Studio Floor Underglow + Crisp Ambient Occlusion Contact Shadow + Mirror Reflection */}
      <ellipse cx={310} cy={478} rx={254} ry={36} fill={`url(#floorGlow-${uid})`} />
      <ellipse cx={310} cy={470} rx={182} ry={15} fill="#000000" opacity={0.86} />
      <path
        d="M 138 478 L 482 478 C 468 520 416 540 310 540 C 204 540 152 520 138 478 Z"
        fill={`url(#floorRefl-${uid})`}
        opacity={0.76}
      />
      <ellipse cx={310} cy={502} rx={24} ry={4.5} fill={V2_PALETTE.antiMint} opacity={0.26} />

      {/* 1. OPEN HINGED REAR LID with interior depth & rim specular */}
      {openLidProgress > 0.01 ? (
        <g opacity={Math.min(1, openLidProgress * 1.4)}>
          <path
            d={`M 132 308 L 132 ${308 - openLidHeight * 0.72} C 132 ${308 - openLidHeight * 1.18} 488 ${308 - openLidHeight * 1.18} 488 ${308 - openLidHeight * 0.72} L 488 308 Z`}
            fill={`url(#casePebble-${uid})`}
            stroke="rgba(255,255,255,0.24)"
            strokeWidth={2}
          />
          <path
            d={`M 148 304 L 148 ${304 - openLidHeight * 0.62} C 148 ${304 - openLidHeight * 1.02} 472 ${304 - openLidHeight * 1.02} 472 ${304 - openLidHeight * 0.62} L 472 304 Z`}
            fill={`url(#caseInterior-${uid})`}
            stroke="rgba(16,232,154,0.28)"
            strokeWidth={1.4}
          />
          {/* Subtle glowing uplight pool inside open lid dome */}
          <ellipse
            cx={310}
            cy={304}
            rx={152}
            ry={openLidHeight * 0.85}
            fill={`url(#cavityUplight-${uid})`}
            opacity={0.72}
          />
          {/* Hinge ambient occlusion groove */}
          <line
            x1={164}
            y1={300}
            x2={456}
            y2={300}
            stroke="rgba(0,0,0,0.75)"
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Overhead softbox specular ridge on open lid */}
          <path
            d={`M 192 ${308 - openLidHeight * 1.06} Q 310 ${308 - openLidHeight * 1.15} 428 ${308 - openLidHeight * 1.06}`}
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {/* 2. TOP CHARGING DECK & DUAL MAGNETIC WELLS */}
      {openLidProgress > 0.04 ? (
        <g opacity={Math.min(1, openLidProgress * 1.6)}>
          <ellipse
            cx={310}
            cy={306}
            rx={184}
            ry={24}
            fill="#1B2537"
            stroke="rgba(16,232,154,0.46)"
            strokeWidth={1.8}
          />
          <ellipse
            cx={232}
            cy={306}
            rx={44}
            ry={12}
            fill="#04070D"
            stroke="rgba(16,232,154,0.42)"
            strokeWidth={1.4}
          />
          <ellipse
            cx={388}
            cy={306}
            rx={44}
            ry={12}
            fill="#04070D"
            stroke="rgba(16,232,154,0.42)"
            strokeWidth={1.4}
          />
          {/* Gold pogo-pin dots glinting inside each charging well */}
          <circle cx={224} cy={306} r={2.2} fill="#FBBF24" opacity={0.75} />
          <circle cx={238} cy={306} r={2.2} fill="#FBBF24" opacity={0.75} />
          <circle cx={382} cy={306} r={2.2} fill="#FBBF24" opacity={0.75} />
          <circle cx={396} cy={306} r={2.2} fill="#FBBF24" opacity={0.75} />
        </g>
      ) : null}

      {/* 3. EARBUDS EMERGING CLEANLY FROM INSIDE CHARGING WELLS */}
      {budsVisibility > 0.01 ? (
        <g clipPath={`url(#budsWellClip-${uid})`} opacity={budsVisibility}>
          <g transform={`translate(132 ${186 - budRisePx + floatOffset * clampedRise}) scale(0.55)`}>
            <SculptedEarbudSvg
              rimLeftColor={V2_PALETTE.antiMint}
              rimRightColor="#94A3B8"
              specularPhase={specularPhase}
              mirror
            />
          </g>
          <g transform={`translate(302 ${186 - budRisePx - floatOffset * 0.85 * clampedRise}) scale(0.55)`}>
            <SculptedEarbudSvg
              rimLeftColor="#94A3B8"
              rimRightColor={V2_PALETTE.antiMint}
              specularPhase={(specularPhase + 0.3) % 1}
            />
          </g>
        </g>
      ) : null}

      {/* 4. LOWER MATTE PEBBLE CASE BASE WITH 3D STUDIO BEVEL */}
      <path
        d="M 126 306 L 494 306 L 494 378 C 494 446 432 468 310 468 C 188 468 126 446 126 378 Z"
        fill={`url(#casePebble-${uid})`}
        stroke="rgba(255,255,255,0.24)"
        strokeWidth={2}
      />

      {/* Sweeping studio sheen across lower pebble shell */}
      <g clipPath={`url(#caseBaseClip-${uid})`}>
        <rect
          x={sheenX}
          y={290}
          width={106}
          height={190}
          fill={`url(#caseSheen-${uid})`}
          transform="skewX(-18)"
        />
        {/* Soft lower ambient floor-bounce rim */}
        <path
          d="M 140 422 C 180 462 440 462 480 422"
          fill="none"
          stroke={`url(#caseBottomRim-${uid})`}
          strokeWidth={6}
          opacity={0.75}
        />
      </g>

      {/* Recessed thumb lip + parting rim */}
      <path
        d="M 126 306 Q 310 328 494 306"
        fill="none"
        stroke="rgba(255,255,255,0.26)"
        strokeWidth={1.8}
      />
      <rect
        x={272}
        y={316}
        width={76}
        height={6.5}
        rx={3.2}
        fill="#060A12"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth={1}
      />

      {/* Embossed Soundcore Mark + Status LED Dot */}
      <g opacity={0.62} transform="translate(310 392)">
        <circle cx={-3} cy={8} r={9} fill="none" stroke="#CBD5E1" strokeWidth={2.8} />
        <path
          d="M 6 8 L 6 -16 C 6 -16 14 -13 14 -6"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      </g>
      <circle
        cx={310}
        cy={346}
        r={4.4}
        fill={V2_PALETTE.antiMint}
        style={{ filter: `drop-shadow(0 0 11px ${V2_PALETTE.antiMint})` }}
      />

      {/* Subtle bottom-front pull-out stand tray seam */}
      <path
        d="M 218 456 Q 310 462 402 456"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={1.6}
        strokeLinecap="round"
      />

      {/* 5. SEALED CLOSED TOP PEBBLE DOME */}
      {closedDomeOpacity > 0.01 ? (
        <g opacity={closedDomeOpacity} transform={`translate(0 ${-clampedLid * 26})`}>
          <path
            d="M 126 306 L 126 254 C 126 196 188 176 310 176 C 432 176 494 196 494 254 L 494 306 Q 310 326 126 306 Z"
            fill={`url(#closedDome-${uid})`}
            stroke="rgba(255,255,255,0.26)"
            strokeWidth={2}
          />
          <path
            d="M 180 194 C 228 181 392 181 440 194"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path
            d="M 126 306 Q 310 326 494 306"
            fill="none"
            stroke="#04070D"
            strokeWidth={2.6}
          />
        </g>
      ) : null}
    </svg>
  );
};
