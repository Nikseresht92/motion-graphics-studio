import React from 'react';
import { interpolate } from 'remotion';
import { V3_PALETTE } from '../timings';

/**
 * Museum-Grade Daylight Industrial-Design Earbud SVG (Anker Soundcore R50i NC)
 * Upgraded with:
 * - Soft-blurred multi-layer gallery cast shadow on warm paper
 * - Overhead studio softbox specular sheen + warm alabaster bottom bounce reflection
 * - Brushed metallic Soundcore emblem ring, precision dual-mic grilles & gold pogo contacts
 */
export const DaylightR50iEarbudSvg: React.FC<{
  size?: number;
  accentColor?: string;
  mirror?: boolean;
  showMicGlow?: number;
  touchPulse?: number;
  idSuffix?: string;
}> = ({
  size = 240,
  accentColor = V3_PALETTE.cobalt,
  mirror = false,
  showMicGlow = 0,
  touchPulse = 0,
  idSuffix = 'bud',
}) => {
  const bodyId = `v3-bud-body-${idSuffix}`;
  const stemId = `v3-bud-stem-${idSuffix}`;
  const tipId = `v3-bud-tip-${idSuffix}`;
  const shadowId = `v3-bud-shadow-${idSuffix}`;

  return (
    <svg
      width={size}
      height={size * 1.32}
      viewBox="0 0 220 294"
      style={{
        overflow: 'visible',
        transform: mirror ? 'scaleX(-1)' : undefined,
      }}
    >
      <defs>
        <linearGradient id={bodyId} x1="10%" y1="6%" x2="90%" y2="94%">
          <stop offset="0%" stopColor="#586175" />
          <stop offset="22%" stopColor="#313744" />
          <stop offset="68%" stopColor="#161921" />
          <stop offset="92%" stopColor="#262B35" />
          <stop offset="100%" stopColor="#4A453B" />
        </linearGradient>
        <linearGradient id={stemId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#555E70" />
          <stop offset="22%" stopColor="#2A2F3B" />
          <stop offset="76%" stopColor="#13161C" />
          <stop offset="94%" stopColor="#2B313D" />
          <stop offset="100%" stopColor="#46423A" />
        </linearGradient>
        <radialGradient id={tipId} cx="32%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#6D768A" />
          <stop offset="50%" stopColor="#2E3340" />
          <stop offset="100%" stopColor="#12151C" />
        </radialGradient>
        <filter id={shadowId} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Soft-blurred studio daylight ground shadow */}
      <ellipse
        cx="118"
        cy="275"
        rx="54"
        ry="12"
        fill="rgba(20, 22, 26, 0.22)"
        filter={`url(#${shadowId})`}
      />
      <ellipse cx="122" cy="272" rx="34" ry="6" fill="rgba(20, 22, 26, 0.24)" />

      {/* Ergonomic Silicone Ear Tip (left) */}
      <g transform="translate(20, 46) rotate(-14)">
        <ellipse cx="31" cy="40" rx="29" ry="39" fill={`url(#${tipId})`} />
        <ellipse cx="22" cy="36" rx="14" ry="22" fill="#0E1015" />
        <ellipse
          cx="22"
          cy="36"
          rx="10"
          ry="16"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.2"
        />
        <path
          d="M 15 13 C 25 6, 42 9, 50 19"
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>

      {/* Acoustic Nozzle Bridge */}
      <rect x="62" y="64" width="34" height="44" rx="12" fill="#181C24" />

      {/* Main Sculpted Bulb Housing */}
      <path
        d="M 88 36 C 134 28, 176 52, 176 96 C 176 135, 148 159, 114 156 C 84 154, 71 128, 71 94 C 71 64, 75 41, 88 36 Z"
        fill={`url(#${bodyId})`}
        stroke="#0D0F14"
        strokeWidth="1.4"
      />
      {/* Crisp studio overhead softbox crescent highlight */}
      <path
        d="M 94 46 C 124 38, 155 52, 163 76"
        fill="none"
        stroke="rgba(255,255,255,0.38)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Subtle warm paper bounce light along bottom-left curve */}
      <path
        d="M 86 138 C 98 148, 116 151, 132 148"
        fill="none"
        stroke="rgba(244, 240, 232, 0.22)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Sculpted Flat-Face Stem (Anker R50i NC signature geometry) */}
      <path
        d="M 118 112 L 154 112 C 160 112, 164 117, 163 124 L 154 250 C 153 260, 145 266, 134 266 C 124 266, 117 260, 116 250 L 114 124 C 114 117, 115 112, 118 112 Z"
        fill={`url(#${stemId})`}
        stroke="#0D0F14"
        strokeWidth="1.4"
      />
      {/* Sharp vertical metallic chamfer sheen */}
      <line
        x1="122"
        y1="122"
        x2="123"
        y2="248"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Brushed Metallic Tactile Capacitive Pad */}
      <rect
        x="127"
        y="128"
        width="22"
        height="50"
        rx="11"
        fill="#1E232D"
        stroke="rgba(255,255,255,0.24)"
        strokeWidth="1.2"
      />
      {/* Iconic minimal soundcore emblem */}
      <path
        d="M 134 147 C 134 141, 143 141, 143 147 L 143 160 C 143 164, 134 164, 134 159"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Precision Feedforward ANC Microphone Grille */}
      <rect
        x="107"
        y="74"
        width="28"
        height="11.5"
        rx="5.75"
        fill="#080A0E"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.2"
      />
      <circle cx="114.5" cy="79.8" r="1.5" fill="#94A3B8" />
      <circle cx="121" cy="79.8" r="1.5" fill="#94A3B8" />
      <circle cx="127.5" cy="79.8" r="1.5" fill="#94A3B8" />

      {/* Bottom Voice Mic & Brushed Brass Charging Contacts */}
      <rect x="127" y="255" width="14" height="4.5" rx="2.2" fill="#E0B84C" />
      <circle cx="136" cy="243" r="2.4" fill="#080A0E" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />

      {/* Optional live ANC mic pickup halo */}
      {showMicGlow > 0.02 && (
        <g opacity={showMicGlow}>
          <circle
            cx="121"
            cy="80"
            r={18 + showMicGlow * 14}
            fill="none"
            stroke={accentColor}
            strokeWidth="2.4"
            strokeDasharray="5 4"
          />
          <circle cx="121" cy="80" r={8 + showMicGlow * 5} fill={accentColor} opacity={0.22} />
        </g>
      )}

      {/* Optional capacitive touch reticle pulse */}
      {touchPulse > 0.01 && (
        <g opacity={1 - touchPulse * 0.78}>
          <circle
            cx="138"
            cy="153"
            r={16 + touchPulse * 42}
            fill="none"
            stroke={accentColor}
            strokeWidth="3.2"
          />
          <circle
            cx="138"
            cy="153"
            r={10 + touchPulse * 24}
            fill={accentColor}
            opacity={0.24 * (1 - touchPulse)}
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Museum-Grade Daylight Industrial-Design Charging Case + Rising Earbuds (Anker Soundcore R50i NC)
 * Upgraded with:
 * - Soft-blurred contact + ambient studio shadow on warm alabaster paper
 * - Overhead softbox specular dome reflection + warm paper bounce along bottom bezel
 * - Subtle illuminated charging cavity rim + brass pogo pins + clean closed dome (zero ghosting)
 */
export const DaylightR50iCaseSvg: React.FC<{
  width?: number;
  lidOpen?: number;
  budsLift?: number;
  idSuffix?: string;
}> = ({ width = 340, lidOpen = 0, budsLift = 0, idSuffix = 'case' }) => {
  const clampedLid = Math.max(0, Math.min(1, lidOpen));
  const clampedLift = Math.max(0, Math.min(1, budsLift));
  const lidY = interpolate(clampedLid, [0, 1], [0, -88]);
  const lidScaleY = interpolate(clampedLid, [0, 1], [1, 0.76]);
  const cavityAlpha = interpolate(clampedLid, [0.12, 0.42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const budRiseY = interpolate(clampedLift, [0, 1], [34, -56]);

  return (
    <svg width={width} height={width * 1.05} viewBox="0 0 360 382" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`v3-case-body-${idSuffix}`} x1="12%" y1="6%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#485061" />
          <stop offset="24%" stopColor="#282D38" />
          <stop offset="72%" stopColor="#14171E" />
          <stop offset="92%" stopColor="#232833" />
          <stop offset="100%" stopColor="#474238" />
        </linearGradient>
        <linearGradient id={`v3-case-lid-${idSuffix}`} x1="16%" y1="0%" x2="84%" y2="100%">
          <stop offset="0%" stopColor="#586175" />
          <stop offset="32%" stopColor="#2C323F" />
          <stop offset="100%" stopColor="#161A22" />
        </linearGradient>
        <radialGradient id={`v3-case-softbox-${idSuffix}`} cx="32%" cy="22%" r="55%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <linearGradient id={`v3-case-well-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#090B0F" />
          <stop offset="100%" stopColor="#1D232E" />
        </linearGradient>
        <filter id={`v3-case-blur-${idSuffix}`} x="-30%" y="-40%" width="160%" height="180%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>

      {/* Multi-layer realistic studio daylight cast shadow */}
      <ellipse
        cx="188"
        cy="346"
        rx="144"
        ry="24"
        fill="rgba(20, 22, 26, 0.22)"
        filter={`url(#v3-case-blur-${idSuffix})`}
      />
      <ellipse cx="182" cy="342" rx="102" ry="12" fill="rgba(20, 22, 26, 0.24)" />

      {/* Back open lid shell (when hinged open) */}
      <g transform={`translate(0, ${lidY.toFixed(1)})`} opacity={clampedLid > 0.05 ? 1 : 0}>
        <path
          d="M 56 178 C 56 108, 102 82, 180 82 C 258 82, 304 108, 304 178 Z"
          fill={`url(#v3-case-lid-${idSuffix})`}
          stroke="#0D0F14"
          strokeWidth="2"
          transform={`translate(0, ${(1 - lidScaleY) * 90}) scale(1, ${lidScaleY})`}
        />
        <path
          d="M 74 176 C 74 122, 114 102, 180 102 C 246 102, 286 122, 286 176 Z"
          fill="#0E1117"
          opacity={cavityAlpha * 0.88}
          transform={`translate(0, ${(1 - lidScaleY) * 90}) scale(1, ${lidScaleY})`}
        />
      </g>

      {/* Recessed charging cavity + rising earbuds (only visible once lid starts opening) */}
      {cavityAlpha > 0.01 && (
        <g opacity={cavityAlpha}>
          <ellipse
            cx="180"
            cy="182"
            rx="116"
            ry="24"
            fill={`url(#v3-case-well-${idSuffix})`}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
          />
          {/* Subtle brass pogo pins */}
          <circle cx="132" cy="184" r="3" fill="#E0B84C" />
          <circle cx="144" cy="184" r="3" fill="#E0B84C" />
          <circle cx="216" cy="184" r="3" fill="#E0B84C" />
          <circle cx="228" cy="184" r="3" fill="#E0B84C" />

          {/* Left rising earbud */}
          <g transform={`translate(76, ${(78 + budRiseY).toFixed(1)}) scale(0.46)`}>
            <DaylightR50iEarbudSvg size={200} idSuffix={`${idSuffix}-L`} />
          </g>
          {/* Right rising earbud */}
          <g transform={`translate(184, ${(78 + budRiseY).toFixed(1)}) scale(0.46)`}>
            <DaylightR50iEarbudSvg size={200} mirror idSuffix={`${idSuffix}-R`} />
          </g>
        </g>
      )}

      {/* Lower Pebble Chassis */}
      <path
        d="M 52 182 L 308 182 L 308 242 C 308 308, 260 336, 180 336 C 100 336, 52 308, 52 242 Z"
        fill={`url(#v3-case-body-${idSuffix})`}
        stroke="#0D0F14"
        strokeWidth="2"
      />
      {/* Overhead studio softbox sheen overlay */}
      <path
        d="M 52 182 L 308 182 L 308 242 C 308 308, 260 336, 180 336 C 100 336, 52 308, 52 242 Z"
        fill={`url(#v3-case-softbox-${idSuffix})`}
      />
      {/* Subtle warm paper bounce rim along lower pebble curve */}
      <path
        d="M 92 312 C 128 330, 232 330, 268 312"
        fill="none"
        stroke="rgba(244, 240, 232, 0.22)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Closed lid dome (seamless when closed) */}
      {clampedLid < 0.16 && (
        <g opacity={1 - clampedLid / 0.16}>
          <path
            d="M 52 182 C 52 110, 98 84, 180 84 C 262 84, 308 110, 308 182 Z"
            fill={`url(#v3-case-lid-${idSuffix})`}
            stroke="#0D0F14"
            strokeWidth="2"
          />
          <path
            d="M 76 146 C 96 102, 136 92, 186 92"
            fill="none"
            stroke="rgba(255,255,255,0.36)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Precision Lid Seam Groove + Finger Opening Notch */}
      <line x1="54" y1="183" x2="306" y2="183" stroke="rgba(0,0,0,0.72)" strokeWidth="3.2" />
      <rect x="150" y="179.5" width="60" height="7.5" rx="3.75" fill="#090B0F" />
      <line
        x1="154"
        y1="188.5"
        x2="206"
        y2="188.5"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.2"
      />

      {/* Front Status LED (Crisp daylight pinpoint with delicate cobalt aura) */}
      <circle cx="180" cy="212" r="9" fill={V3_PALETTE.cobalt} opacity="0.24" />
      <circle cx="180" cy="212" r="4.5" fill="#FFFFFF" />

      {/* Minimal Soundcore Engraved Wordmark */}
      <text
        x="180"
        y="264"
        textAnchor="middle"
        fill="rgba(248, 250, 252, 0.64)"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.16em"
      >
        soundcore
      </text>

      {/* Bottom integrated pull-out stand drawer hairline seam */}
      <rect
        x="104"
        y="314"
        width="152"
        height="10"
        rx="5"
        fill="#0D1015"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      <line
        x1="156"
        y1="319"
        x2="204"
        y2="319"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
