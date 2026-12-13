import React from 'react';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import type { RealisticTowerType } from '../math';
import { DOC } from './DocStage';

/**
 * Ultra-Detailed Realistic 2D Commercial Widebody Airliner (Boeing 787 / A350 silhouette):
 * Cylindrical aluminum specular shading, recessed tinted cockpit glass, 18 cabin windows,
 * swept metallic wing with navigation strobe pulse, detailed turbofan nacelle, optional landing gear.
 */
export const RealisticAirliner: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  frame: number;
  prefix: string;
  showContrail?: boolean;
  gearProgress?: number; // 0 = retracted, 1 = deployed
  nightMode?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  frame,
  prefix,
  showContrail = true,
  gearProgress = 0,
  nightMode = false,
}) => {
  // Realistic aviation dual-pulse strobe (flashes twice every 36 frames)
  const strobePhase = frame % 36;
  const strobeFlash = strobePhase < 3 || (strobePhase >= 6 && strobePhase < 9) ? 1 : 0.12;
  const fanSpin = (frame * 34) % 360;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${prefix}Fuse`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={nightMode ? '#CBD5E1' : '#FFFFFF'} />
          <stop offset="32%" stopColor={nightMode ? '#94A3B8' : '#F1F5F9'} />
          <stop offset="68%" stopColor={nightMode ? '#64748B' : '#CBD5E1'} />
          <stop offset="100%" stopColor={nightMode ? '#334155' : '#64748B'} />
        </linearGradient>
        <linearGradient id={`${prefix}Tail`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F294A" />
          <stop offset="55%" stopColor="#1D4E89" />
          <stop offset="100%" stopColor="#0B1F3A" />
        </linearGradient>
        <linearGradient id={`${prefix}Wing`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="60%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`${prefix}Engine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="45%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`${prefix}Contrail`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#E0F2FE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${prefix}Glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="52%" stopColor="#1E3A5F" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <filter id={`${prefix}SoftBlur`}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Soft translucent high-altitude vapor contrail & engine heat wash */}
      {showContrail ? (
        <g>
          <path
            d={`M -66 56 Q -210 ${54 + Math.sin(frame * 0.14) * 4} -440 ${62 + Math.sin(frame * 0.1) * 7} L -440 ${42 + Math.sin(frame * 0.1) * 5} Q -210 ${44 + Math.sin(frame * 0.14) * 3} -66 44 Z`}
            fill={`url(#${prefix}Contrail)`}
            filter={`url(#${prefix}SoftBlur)`}
          />
          <path
            d={`M -228 -4 Q -320 ${-6 + Math.cos(frame * 0.16) * 3} -430 -2`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={3}
            opacity={0.25}
          />
        </g>
      ) : null}

      {/* Far-side horizontal stabilizer & upper wing silhouette */}
      <path d="M -180 -6 L -246 -22 L -254 -14 L -194 4 Z" fill="#64748B" />
      <path d="M -28 -18 L -102 -84 L -68 -86 L 26 -18 Z" fill="#475569" opacity={0.88} />

      {/* Swept Vertical Tail Fin with realistic metallic livery accent & rudder line */}
      <path
        d="M -166 -12 L -248 -134 C -250 -138 -244 -142 -236 -142 L -196 -142 L -116 -24 Z"
        fill={`url(#${prefix}Tail)`}
        stroke="#0B192C"
        strokeWidth={1.2}
      />
      {/* Livery crimson/gold ribbon on tail */}
      <path d="M -182 -26 L -230 -128 L -212 -128 L -160 -26 Z" fill="#E11D48" opacity={0.92} />
      <path d="M -162 -26 L -206 -128 L -198 -128 L -150 -26 Z" fill="#F59E0B" opacity={0.9} />
      <line x1={-196} y1={-136} x2={-148} y2={-24} stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />

      {/* Optional Retractable Landing Gear (for Scene 4 realistic takeoff!) */}
      {gearProgress > 0.05 ? (
        <g opacity={gearProgress}>
          {/* Nose landing gear */}
          <g transform={`translate(148, 30) scale(1, ${gearProgress})`}>
            <line x1={0} y1={0} x2={-4} y2={38} stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
            <line x1={0} y1={14} x2={12} y2={0} stroke="#94A3B8" strokeWidth={2.5} />
            <circle cx={-5} cy={42} r={10} fill="#1E293B" stroke="#475569" strokeWidth={2} />
            <circle cx={-5} cy={42} r={4} fill="#CBD5E1" />
          </g>
          {/* Main bogie landing gear */}
          <g transform={`translate(-18, 32) scale(1, ${gearProgress})`}>
            <line x1={0} y1={0} x2={-6} y2={42} stroke="#CBD5E1" strokeWidth={6} strokeLinecap="round" />
            <line x1={-18} y1={44} x2={8} y2={44} stroke="#94A3B8" strokeWidth={4} />
            <circle cx={-16} cy={46} r={11} fill="#1E293B" stroke="#475569" strokeWidth={2} />
            <circle cx={6} cy={46} r={11} fill="#1E293B" stroke="#475569" strokeWidth={2} />
            <circle cx={-16} cy={46} r={4.5} fill="#CBD5E1" />
            <circle cx={6} cy={46} r={4.5} fill="#CBD5E1" />
          </g>
        </g>
      ) : null}

      {/* Aerodynamic Cylindrical Fuselage Body */}
      <path
        d="M -230 2 C -218 -14 -176 -26 -118 -28 L 132 -28 C 186 -28 228 -10 250 12 C 254 16 252 24 242 28 C 216 36 168 38 122 38 L -132 36 C -186 34 -222 18 -230 2 Z"
        fill={`url(#${prefix}Fuse)`}
        stroke="#334155"
        strokeWidth={1.2}
      />
      {/* Top sunlit crown specular highlight */}
      <path
        d="M -150 -23 L 130 -23 C 172 -23 206 -11 226 4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3}
        opacity={0.78}
        strokeLinecap="round"
      />
      {/* Subtle belly ambient occlusion & airline navy/crimson cheatline */}
      <path d="M -184 14 L 222 15" fill="none" stroke="#1E3A5F" strokeWidth={4.5} opacity={0.85} />
      <path d="M -172 19 L 210 20" fill="none" stroke="#E11D48" strokeWidth={2} opacity={0.85} />

      {/* Recessed Tinted Flight-Deck Windshield Panes + Sky Specular Glint */}
      <path
        d="M 164 -18 L 204 -10 C 218 -5 227 2 232 9 L 194 9 L 164 2 Z"
        fill={`url(#${prefix}Glass)`}
        stroke="#475569"
        strokeWidth={1.2}
      />
      {/* Windshield frame pillars & bright diagonal reflection */}
      <line x1={188} y1={-14} x2={192} y2={9} stroke="#94A3B8" strokeWidth={1.6} />
      <line x1={208} y1={-8} x2={212} y2={9} stroke="#94A3B8" strokeWidth={1.4} />
      <path d="M 170 -14 L 185 -10 L 182 -3 L 168 -7 Z" fill="#BAE6FD" opacity={0.5} />

      {/* Cabin Door Outlines */}
      <rect x={126} y={-14} width={15} height={32} rx={5} fill="none" stroke="#64748B" strokeWidth={1.2} opacity={0.65} />
      <rect x={-136} y={-14} width={14} height={30} rx={5} fill="none" stroke="#64748B" strokeWidth={1.2} opacity={0.65} />

      {/* 16 Accurately Spaced Realistic Oval Passenger Cabin Windows */}
      {Array.from({ length: 16 }, (_, idx) => {
        const wx = -114 + idx * 14.8;
        return (
          <g key={`rw-${idx}`}>
            <rect
              x={wx}
              y={-9}
              width={8.5}
              height={12.5}
              rx={4.2}
              fill={nightMode ? '#FEF3C7' : '#1E293B'}
              stroke="#94A3B8"
              strokeWidth={1}
              opacity={nightMode ? 0.85 : 0.88}
            />
            {!nightMode ? (
              <rect x={wx + 1.5} y={-7.5} width={5.5} height={4.5} rx={2} fill="#93C5FD" opacity={0.45} />
            ) : null}
          </g>
        );
      })}

      {/* Near Horizontal Stabilizer */}
      <path
        d="M -182 8 L -248 22 L -256 16 L -196 -2 Z"
        fill={`url(#${prefix}Wing)`}
        stroke="#475569"
        strokeWidth={1}
      />

      {/* Swept Metallic Near Wing + Blended Winglet + Navigation Strobe */}
      <path
        d="M 46 18 L -88 94 L -122 92 L -16 14 Z"
        fill={`url(#${prefix}Wing)`}
        stroke="#334155"
        strokeWidth={1.2}
      />
      {/* Blended vertical winglet */}
      <path d="M -88 94 L -122 92 L -136 72 L -116 74 Z" fill="#1D4E89" stroke="#0F172A" strokeWidth={1} />
      {/* Wingtip Red Nav Light & Pulsing White Aviation Strobe */}
      <circle cx={-124} cy={89} r={3.5} fill="#EF4444" />
      <circle cx={-126} cy={88} r={16 * strobeFlash} fill="#FFFFFF" opacity={strobeFlash * 0.45} />
      <circle cx={-126} cy={88} r={4.5} fill="#FFFFFF" opacity={strobeFlash} />

      {/* High-Bypass Turbofan Engine Nacelle + Pylon + Spinning Fan Shimmer */}
      <path d="M 16 24 L 30 44 L -20 44 L -26 24 Z" fill="#64748B" />
      <path
        d="M -46 38 L 42 36 C 54 36 60 44 60 54 C 60 64 54 72 42 72 L -46 68 C -56 66 -60 60 -60 53 C -60 46 -56 40 -46 38 Z"
        fill={`url(#${prefix}Engine)`}
        stroke="#334155"
        strokeWidth={1.2}
      />
      {/* Engine Exhaust Cone */}
      <path d="M -56 46 L -74 51 L -74 56 L -56 61 Z" fill="#334155" />
      {/* Polished Titanium Air Intake Lip & Fan Blades */}
      <ellipse cx={50} cy={54} rx={11} ry={17} fill="#0F172A" stroke="#E2E8F0" strokeWidth={3} />
      <g transform={`translate(50, 54) rotate(${fanSpin})`} opacity={0.45}>
        <line x1={-7} y1={0} x2={7} y2={0} stroke="#94A3B8" strokeWidth={2} />
        <line x1={0} y1={-12} x2={0} y2={12} stroke="#94A3B8" strokeWidth={2} />
      </g>
      <circle cx={50} cy={54} r={3} fill="#CBD5E1" />

      {/* Top Fuselage Red Anti-Collision Beacon */}
      <circle cx={14} cy={-30} r={12 * strobeFlash} fill="#EF4444" opacity={strobeFlash * 0.4} />
      <circle cx={14} cy={-30} r={3.5} fill="#EF4444" opacity={0.6 + strobeFlash * 0.4} />
    </g>
  );
};

/**
 * Photorealistic Shaded 2D Flagship Titanium Smartphone:
 * Brushed anodized frame, OLED screen with realistic glass sheen, Dynamic Island,
 * live Airplane Mode switch OR translucent Li-Ion battery X-ray cutaway with thermal heat glow.
 */
export const RealisticSmartphone: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  frame: number;
  prefix: string;
  airplaneModeOn?: boolean;
  showBatteryCutaway?: boolean;
  batteryPercent?: number;
  txPowerDbm?: number;
  thermalRatio?: number;
  signalLost?: boolean;
  rfEmitColor?: string;
  rfEmitIntensity?: number;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  frame,
  prefix,
  airplaneModeOn = false,
  showBatteryCutaway = false,
  batteryPercent = 84,
  txPowerDbm = 0,
  thermalRatio = 0,
  signalLost = false,
  rfEmitColor,
  rfEmitIntensity = 0,
}) => {
  const clampedBatt = Math.max(0, Math.min(100, batteryPercent));
  const isDead = clampedBatt === 0;
  const battColor =
    clampedBatt > 45 ? DOC.emerald : clampedBatt > 20 ? DOC.amber : DOC.crimson;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${prefix}TiFrame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="28%" stopColor="#475569" />
          <stop offset="62%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`${prefix}Oled`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#050912" />
        </linearGradient>
        <linearGradient id={`${prefix}GlassSheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${prefix}Thermal`} cx="50%" cy="56%" r="52%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity={thermalRatio * 0.55} />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity={thermalRatio * 0.22} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Realistic Electromagnetic Propagation Arcs from Upper Antenna Band */}
      {rfEmitColor && rfEmitIntensity > 0.05 ? (
        <g opacity={rfEmitIntensity}>
          {[0, 1, 2].map((arc) => {
            const p = ((frame * 0.055 + arc * 0.33) % 1 + 1) % 1;
            const r = 34 + p * 115;
            return (
              <path
                key={`v3rf-${arc}`}
                d={`M ${-r * 0.78} ${-205 - r * 0.36} A ${r} ${r} 0 0 1 ${r * 0.78} ${-205 - r * 0.36}`}
                fill="none"
                stroke={rfEmitColor}
                strokeWidth={3.5 * (1 - p * 0.4)}
                strokeLinecap="round"
                opacity={(1 - p) * 0.85}
              />
            );
          })}
        </g>
      ) : null}

      {/* Soft Realistic Drop Shadow */}
      <rect x={-114} y={-204} width={238} height={422} rx={44} fill="rgba(0, 0, 0, 0.48)" />

      {/* Physical Anodized Side Buttons */}
      <rect x={-124} y={-116} width={6} height={30} rx={2.5} fill="#64748B" />
      <rect x={-124} y={-72} width={6} height={46} rx={2.5} fill="#64748B" />
      <rect x={118} y={-92} width={6} height={58} rx={2.5} fill="#64748B" />

      {/* Brushed Titanium Unibody Outer Chassis */}
      <rect
        x={-118}
        y={-212}
        width={236}
        height={424}
        rx={42}
        fill={`url(#${prefix}TiFrame)`}
        stroke="#CBD5E1"
        strokeWidth={1.6}
      />

      {/* Deep Glossy OLED Screen Bezel */}
      <rect x={-107} y={-201} width={214} height={402} rx={34} fill="#020617" />
      <rect
        x={-103}
        y={-197}
        width={206}
        height={394}
        rx={31}
        fill={isDead ? '#03060C' : `url(#${prefix}Oled)`}
      />

      {/* Optional Thermal Heat Radiation Glow inside Chassis when Battery Drains */}
      {thermalRatio > 0.05 && !isDead ? (
        <rect x={-103} y={-197} width={206} height={394} rx={31} fill={`url(#${prefix}Thermal)`} />
      ) : null}

      {/* Dynamic Island + Lens */}
      <rect x={-34} y={-184} width={68} height={18} rx={9} fill="#000000" />
      <circle cx={19} cy={-175} r={4} fill="#0F1E3A" stroke="#1E3A5F" strokeWidth={1} />

      {/* Realistic iOS/Android Status Bar */}
      {!isDead ? (
        <g opacity={0.85}>
          <text
            x={-84}
            y={-170}
            fill="#F8FAFC"
            fontSize={14}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            14:20
          </text>
          {/* Signal bars */}
          {[0, 1, 2, 3].map((b) => (
            <rect
              key={`sb-${b}`}
              x={44 + b * 6}
              y={-171 - b * 2.5}
              width={4}
              height={5 + b * 2.5}
              rx={1}
              fill={signalLost || airplaneModeOn ? 'rgba(148,163,184,0.28)' : '#F8FAFC'}
            />
          ))}
          {/* Tiny status battery */}
          <rect x={72} y={-180} width={22} height={11} rx={2.5} fill="none" stroke="#CBD5E1" strokeWidth={1.3} />
          <rect x={74} y={-178} width={Math.max(2, (clampedBatt / 100) * 18)} height={7} rx={1.2} fill={battColor} />
        </g>
      ) : null}

      {/* Screen Content Mode A: Translucent Internal Li-Ion Battery Cutaway */}
      {showBatteryCutaway ? (
        <g transform="translate(0, 14)">
          <text
            x={0}
            y={-136}
            textAnchor="middle"
            fill={isDead ? '#64748B' : '#94A3B8'}
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            {isDead ? 'POWER OFF' : txPowerDbm > 0 ? `RF TX +${txPowerDbm} dBm` : 'LI-ION CELL'}
          </text>

          {/* Realistic Internal Lithium-Ion Foil Cell Housing */}
          <rect x={-26} y={-114} width={52} height={12} rx={4} fill="#64748B" />
          <rect
            x={-72}
            y={-102}
            width={144}
            height={232}
            rx={16}
            fill="#090F1E"
            stroke={isDead ? '#334155' : '#64748B'}
            strokeWidth={2.5}
          />

          {/* Glowing Metallic Charge Level Bar */}
          {clampedBatt > 0 ? (
            <g>
              <rect
                x={-63}
                y={121 - (clampedBatt / 100) * 214}
                width={126}
                height={(clampedBatt / 100) * 214}
                rx={10}
                fill={battColor}
                opacity={0.88}
              />
              {/* Bright liquid meniscus highlight */}
              <rect
                x={-61}
                y={121 - (clampedBatt / 100) * 214}
                width={122}
                height={5}
                rx={2.5}
                fill="#FFFFFF"
                opacity={0.45}
              />
            </g>
          ) : null}

          {/* Clean Tabular Monospace Percentage Readout */}
          <text
            x={0}
            y={26}
            textAnchor="middle"
            fill={isDead ? '#EF4444' : '#FFFFFF'}
            fontSize={44}
            fontWeight={900}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            {`${clampedBatt}%`}
          </text>
          {isDead ? (
            <text
              x={0}
              y={162}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize={22}
              fontWeight={800}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              شارژ تمام شد
            </text>
          ) : null}
        </g>
      ) : (
        /* Screen Content Mode B: Realistic Control Center Airplane Mode Card */
        <g transform="translate(0, -10)">
          <rect
            x={-84}
            y={-112}
            width={168}
            height={176}
            rx={22}
            fill="rgba(30, 41, 59, 0.72)"
            stroke="rgba(148, 163, 184, 0.24)"
            strokeWidth={1.4}
          />

          {/* Airplane Mode Circular Control Tile */}
          <circle
            cx={0}
            cy={-48}
            r={38}
            fill={airplaneModeOn ? DOC.amber : 'rgba(51, 65, 85, 0.8)'}
            stroke={airplaneModeOn ? '#FDE68A' : 'rgba(148, 163, 184, 0.35)'}
            strokeWidth={2}
          />
          {/* Sleek Airplane Glyph */}
          <path
            d="M 2 -68 L 8 -68 L 11 -52 L 26 -46 L 26 -41 L 11 -44 L 10 -33 L 17 -28 L 17 -24 L 5 -27 L -7 -24 L -7 -28 L 0 -33 L -1 -44 L -16 -41 L -16 -46 L -1 -52 Z"
            fill={airplaneModeOn ? '#0A0F1A' : '#CBD5E1'}
            transform="translate(-4, 0) scale(0.92)"
          />
          {!airplaneModeOn ? (
            <line
              x1={-24}
              y1={-72}
              x2={24}
              y2={-24}
              stroke={DOC.crimson}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          ) : null}

          <text
            x={0}
            y={18}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={20}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            حالت پرواز
          </text>
          <text
            x={0}
            y={46}
            textAnchor="middle"
            fill={airplaneModeOn ? DOC.amberLight : DOC.crimsonLight}
            fontSize={16}
            fontWeight={800}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            {airplaneModeOn ? 'ON' : 'OFF · TX ACTIVE'}
          </text>

          {/* Bottom live cellular status bar */}
          <rect
            x={-84}
            y={82}
            width={168}
            height={56}
            rx={14}
            fill="rgba(15, 23, 42, 0.85)"
            stroke={signalLost ? 'rgba(239, 68, 68, 0.45)' : 'rgba(56, 189, 248, 0.35)'}
            strokeWidth={1.4}
          />
          <text
            x={0}
            y={116}
            textAnchor="middle"
            fill={signalLost ? DOC.crimsonLight : DOC.skyLight}
            fontSize={17}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            {signalLost ? 'NO SERVICE...' : airplaneModeOn ? 'RF DISABLED' : 'SEARCHING 4G'}
          </text>
        </g>
      )}

      {/* Home Indicator Bar */}
      <rect x={-38} y={180} width={76} height={4.5} rx={2.2} fill="#CBD5E1" opacity={0.45} />

      {/* Diagonal Realistic Glass Specular Reflection Overlay */}
      <path
        d="M -103 -197 L 28 -197 L -103 65 Z"
        fill={`url(#${prefix}GlassSheen)`}
        pointerEvents="none"
      />
    </g>
  );
};

/**
 * Realistic 2D Illustrated Airline Captain (Documentary / Anime Proportions):
 * Human anatomy, shaded skin & uniform folds, 4-stripe gold epaulettes,
 * detailed over-ear aviation headset with boom mic, dynamic cockpit bounce lighting.
 */
export const RealisticPilot: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  prefix: string;
  mood?: 'focused' | 'strained' | 'stressed';
  shake?: number;
}> = ({ x, y, scale = 1, frame, prefix, mood = 'focused', shake = 0 }) => {
  const sx = shake > 0 ? Math.sin(frame * 2.9) * shake : 0;
  const sy = shake > 0 ? Math.cos(frame * 3.4) * shake * 0.45 : 0;
  const blink = frame % 115 >= 111;
  const browTilt = mood === 'stressed' ? 7 : mood === 'strained' ? 4 : 1;

  return (
    <g transform={`translate(${x + sx}, ${y + sy}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${prefix}Skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2C6A5" />
          <stop offset="65%" stopColor="#D9A37E" />
          <stop offset="100%" stopColor="#A67456" />
        </linearGradient>
        <linearGradient id={`${prefix}Suit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B1120" />
        </linearGradient>
        <linearGradient id={`${prefix}Gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Captain Shoulders & Tailored Dark-Navy Uniform Jacket */}
      <path
        d="M -134 148 C -128 84 -86 58 0 58 C 86 58 128 84 134 148 Z"
        fill={`url(#${prefix}Suit)`}
        stroke="#060A14"
        strokeWidth={2}
      />
      {/* Jacket Lapels */}
      <path d="M -38 58 L 0 132 L 38 58 Z" fill="#E2E8F0" />
      <path d="M -44 58 L -14 128 L -54 114 Z" fill="#0F172A" />
      <path d="M 44 58 L 14 128 L 54 114 Z" fill="#0F172A" />
      {/* Navy Airline Tie */}
      <polygon points="-9,66 9,66 13,144 -13,144" fill="#1E3A5F" />
      <polygon points="-10,64 10,64 6,78 -6,78" fill="#0F294A" />

      {/* Authentic 4-Stripe Gold Captain Epaulettes */}
      <g transform="translate(-88, 76) rotate(-14)">
        <rect x={-26} y={-9} width={52} height={24} rx={4} fill="#0F172A" stroke="#334155" strokeWidth={1.2} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={`ep-l-${i}`} x={-18 + i * 10} y={-6} width={5} height={18} fill={`url(#${prefix}Gold)`} />
        ))}
      </g>
      <g transform="translate(88, 76) rotate(14)">
        <rect x={-26} y={-9} width={52} height={24} rx={4} fill="#0F172A" stroke="#334155" strokeWidth={1.2} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={`ep-r-${i}`} x={-18 + i * 10} y={-6} width={5} height={18} fill={`url(#${prefix}Gold)`} />
        ))}
      </g>

      {/* Neck with realistic chin shadow */}
      <path d="M -22 34 L 22 34 L 26 68 L -26 68 Z" fill="#C48F6C" />
      <path d="M -22 34 Q 0 54 22 34 L 22 48 Q 0 64 -22 48 Z" fill="#8C5D42" opacity={0.55} />

      {/* Over-Ear Aviation Headset Stainless Band */}
      <path
        d="M -78 -36 C -78 -114 78 -114 78 -36"
        fill="none"
        stroke="#475569"
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d="M -76 -38 C -76 -110 76 -110 76 -38"
        fill="none"
        stroke="#94A3B8"
        strokeWidth={3}
        strokeLinecap="round"
      />

      {/* Realistic Human Head Contour (subtle angled jawline & cheekbones) */}
      <path
        d="M -56 -48 C -56 -96 56 -96 56 -48 C 56 -8 46 24 22 40 C 8 49 -8 49 -22 40 C -46 24 -56 -8 -56 -48 Z"
        fill={`url(#${prefix}Skin)`}
        stroke="#432818"
        strokeWidth={1.4}
      />
      {/* Subtle Cockpit Instrument Bounce Rim Light on Lower Jaw */}
      <path
        d="M -46 6 C -38 28 -18 42 0 44 C 18 42 38 28 46 6"
        fill="none"
        stroke={mood === 'stressed' ? '#EF4444' : '#38BDF8'}
        strokeWidth={3}
        opacity={0.38}
      />

      {/* Neatly Trimmed Short Dark Hair & Sideburns */}
      <path
        d="M -56 -46 C -54 -84 -32 -98 0 -98 C 32 -98 54 -84 56 -46 L 49 -44 C 46 -62 34 -72 0 -72 C -34 -72 -46 -62 -49 -44 Z"
        fill="#1E2430"
      />

      {/* Airline Captain Peaked Cap with Gold Visor Emblem */}
      <path d="M -68 -74 C -56 -114 56 -114 68 -74 Z" fill="#0F1D33" stroke="#060A14" strokeWidth={1.6} />
      <rect x={-62} y={-78} width={124} height={14} rx={3} fill="#091120" />
      <rect x={-62} y={-68} width={124} height={5} fill={`url(#${prefix}Gold)`} />
      {/* Glossy dark visor bill */}
      <path d="M -60 -64 Q 0 -48 60 -64 Q 0 -55 -60 -64 Z" fill="#020617" />
      {/* Metallic Winged Captain Cap Badge */}
      <path d="M -18 -90 L 0 -96 L 18 -90 L 12 -84 L 0 -86 L -12 -84 Z" fill={`url(#${prefix}Gold)`} />

      {/* Realistic Human Eyes & Furrowed Eyebrows */}
      <g>
        {/* Eyebrows */}
        <path
          d={`M -36 ${-38 - browTilt * 0.4} Q -22 ${-44 + browTilt * 0.3} -10 ${-36 + browTilt}`}
          fill="none"
          stroke="#1E2430"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d={`M 36 ${-38 - browTilt * 0.4} Q 22 ${-44 + browTilt * 0.3} 10 ${-36 + browTilt}`}
          fill="none"
          stroke="#1E2430"
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Realistic Almond Eyes */}
        {blink ? (
          <>
            <path d="M -33 -24 Q -22 -21 -12 -24" fill="none" stroke="#1E2430" strokeWidth={2.5} strokeLinecap="round" />
            <path d="M 12 -24 Q 22 -21 33 -24" fill="none" stroke="#1E2430" strokeWidth={2.5} strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M -34 -24 Q -23 -31 -11 -24 Q -23 -18 -34 -24 Z" fill="#F8FAFC" />
            <circle cx={-22} cy={-24} r={4.8} fill="#1E293B" />
            <circle cx={-20.5} cy={-25.5} r={1.6} fill="#FFFFFF" />
            <path d="M -35 -25 Q -23 -32 -11 -25" fill="none" stroke="#1E2430" strokeWidth={2.2} />

            <path d="M 11 -24 Q 23 -31 34 -24 Q 23 -18 11 -24 Z" fill="#F8FAFC" />
            <circle cx={22} cy={-24} r={4.8} fill="#1E293B" />
            <circle cx={23.5} cy={-25.5} r={1.6} fill="#FFFFFF" />
            <path d="M 11 -25 Q 23 -32 35 -25" fill="none" stroke="#1E2430" strokeWidth={2.2} />
          </>
        )}

        {/* Nose bridge & realistic shadow */}
        <path d="M 0 -22 L -4 2 L 5 5" fill="none" stroke="#9C6B4E" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />

        {/* Expressive Realistic Mouth (tightened tension when stressed/strained) */}
        {mood === 'stressed' ? (
          <path d="M -16 20 Q 0 14 16 20" fill="none" stroke="#5C3424" strokeWidth={3} strokeLinecap="round" />
        ) : mood === 'strained' ? (
          <path d="M -14 19 L 14 17" fill="none" stroke="#5C3424" strokeWidth={2.8} strokeLinecap="round" />
        ) : (
          <path d="M -13 18 Q 0 22 13 18" fill="none" stroke="#5C3424" strokeWidth={2.6} strokeLinecap="round" />
        )}
      </g>

      {/* Detailed Acoustic Aviation Headset Earcups (Bose A20 style) */}
      <g>
        <rect x={-76} y={-44} width={22} height={54} rx={10} fill="#1E293B" stroke="#475569" strokeWidth={2} />
        <rect x={-72} y={-36} width={12} height={38} rx={5} fill="#0F172A" />
        <circle cx={-66} cy={-17} r={3.5} fill={mood === 'stressed' ? DOC.crimson : DOC.emerald} />

        <rect x={54} y={-44} width={22} height={54} rx={10} fill="#1E293B" stroke="#475569" strokeWidth={2} />
        <rect x={60} y={-36} width={12} height={38} rx={5} fill="#0F172A" />
        <circle cx={66} cy={-17} r={3.5} fill={mood === 'stressed' ? DOC.crimson : DOC.emerald} />

        {/* Flexible Boom Microphone curving cleanly to Captain's lips */}
        <path
          d="M -64 4 C -58 26 -30 28 -8 24"
          fill="none"
          stroke="#0F172A"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <ellipse cx={-6} cy={24} rx={9} ry={5.5} fill="#1E293B" stroke="#475569" strokeWidth={1.2} />
      </g>
    </g>
  );
};

/**
 * Realistic Galvanized Steel Telecom Base Station Tower (3 Architectural Variants):
 * Self-supporting lattice truss, sleek tapered monopole, and rooftop MIMO array,
 * complete with microwave relay dishes, blinking crimson FAA beacon, and RF radiation arcs.
 */
export const RealisticCellTower: React.FC<{
  x: number;
  baseY: number;
  height: number;
  kind: RealisticTowerType;
  active: boolean;
  overloaded: boolean;
  frame: number;
  id: number;
}> = ({ x, baseY, height, kind, active, overloaded, frame, id }) => {
  const topY = baseY - height;
  const beaconPulse = 0.45 + 0.55 * Math.sin(frame * 0.22 + id * 1.4);
  const rfColor = overloaded ? DOC.crimson : active ? DOC.amber : DOC.sky;

  return (
    <g>
      {/* Active Electromagnetic Radiation Pattern Arcs */}
      {active ? (
        <g>
          {[0, 1].map((idx) => {
            const p = ((frame * (overloaded ? 0.09 : 0.05) + idx * 0.5 + id * 0.17) % 1 + 1) % 1;
            const r = 20 + p * (overloaded ? 88 : 58);
            return (
              <circle
                key={`v3trf-${id}-${idx}`}
                cx={x}
                cy={topY + 12}
                r={r}
                fill="none"
                stroke={rfColor}
                strokeWidth={overloaded ? 3 : 2}
                strokeDasharray="8 6"
                opacity={(1 - p) * 0.85}
              />
            );
          })}
        </g>
      ) : null}

      {kind === 'lattice' ? (
        <g>
          {/* Tapered Galvanized Steel Lattice Truss */}
          <line x1={x - 24} y1={baseY} x2={x - 7} y2={topY + 16} stroke="#334155" strokeWidth={4} />
          <line x1={x + 24} y1={baseY} x2={x + 7} y2={topY + 16} stroke="#475569" strokeWidth={4} />
          <line x1={x - 21} y1={baseY - height * 0.15} x2={x + 17} y2={baseY - height * 0.36} stroke="#64748B" strokeWidth={2} />
          <line x1={x + 21} y1={baseY - height * 0.15} x2={x - 17} y2={baseY - height * 0.36} stroke="#64748B" strokeWidth={2} />
          <line x1={x - 17} y1={baseY - height * 0.38} x2={x + 13} y2={baseY - height * 0.58} stroke="#64748B" strokeWidth={2} />
          <line x1={x + 17} y1={baseY - height * 0.38} x2={x - 13} y2={baseY - height * 0.58} stroke="#64748B" strokeWidth={2} />
          <line x1={x - 13} y1={baseY - height * 0.6} x2={x + 9} y2={baseY - height * 0.8} stroke="#64748B" strokeWidth={1.8} />
          <line x1={x + 13} y1={baseY - height * 0.6} x2={x - 9} y2={baseY - height * 0.8} stroke="#64748B" strokeWidth={1.8} />
          {/* Sector Maintenance Platform */}
          <rect x={x - 24} y={topY + 18} width={48} height={6} rx={2} fill="#1E293B" />
          {/* 3 Directional LTE/5G MIMO Sector Panel Antennas */}
          <rect x={x - 22} y={topY + 4} width={7} height={24} rx={2} fill="#E2E8F0" stroke="#334155" strokeWidth={1} />
          <rect x={x - 3.5} y={topY + 2} width={7} height={26} rx={2} fill="#F8FAFC" stroke="#334155" strokeWidth={1} />
          <rect x={x + 15} y={topY + 4} width={7} height={24} rx={2} fill="#CBD5E1" stroke="#334155" strokeWidth={1} />
          {/* Microwave Relay Drum Dish */}
          <ellipse cx={x + 14} cy={topY + 48} rx={10} ry={7} fill="#E2E8F0" stroke="#475569" strokeWidth={1.5} />
        </g>
      ) : kind === 'monopole' ? (
        <g>
          {/* Tapered Galvanized Steel Monopole */}
          <polygon
            points={`${x - 11},${baseY} ${x + 11},${baseY} ${x + 5},${topY + 14} ${x - 5},${topY + 14}`}
            fill="#64748B"
            stroke="#1E293B"
            strokeWidth={1.4}
          />
          <line x1={x - 3} y1={baseY} x2={x - 1} y2={topY + 16} stroke="#CBD5E1" strokeWidth={2} opacity={0.55} />
          {/* Upper Antenna Crown Ring */}
          <rect x={x - 22} y={topY + 14} width={44} height={6} rx={2} fill="#1E293B" />
          <rect x={x - 20} y={topY + 2} width={8} height={26} rx={2} fill="#F8FAFC" stroke="#334155" strokeWidth={1} />
          <rect x={x - 4} y={topY + 2} width={8} height={26} rx={2} fill="#E2E8F0" stroke="#334155" strokeWidth={1} />
          <rect x={x + 12} y={topY + 2} width={8} height={26} rx={2} fill="#CBD5E1" stroke="#334155" strokeWidth={1} />
        </g>
      ) : (
        <g>
          {/* Rooftop Equipment Penthouse & Steel Mast */}
          <rect x={x - 26} y={baseY - 46} width={52} height={46} rx={3} fill="#334155" stroke="#0F172A" strokeWidth={1.5} />
          <rect x={x - 18} y={baseY - 36} width={14} height={10} fill="#94A3B8" opacity={0.45} />
          <rect x={x + 4} y={baseY - 36} width={14} height={10} fill="#94A3B8" opacity={0.45} />
          <line x1={x} y1={baseY - 46} x2={x} y2={topY + 12} stroke="#475569" strokeWidth={5} />
          <line x1={x - 18} y1={topY + 22} x2={x + 18} y2={topY + 22} stroke="#1E293B" strokeWidth={4} />
          <rect x={x - 18} y={topY + 8} width={7} height={24} rx={2} fill="#F8FAFC" stroke="#334155" strokeWidth={1} />
          <rect x={x + 11} y={topY + 8} width={7} height={24} rx={2} fill="#E2E8F0" stroke="#334155" strokeWidth={1} />
        </g>
      )}

      {/* Lightning Rod + Blinking Red Aviation Obstruction Beacon */}
      <line x1={x} y1={topY + 4} x2={x} y2={topY - 12} stroke="#CBD5E1" strokeWidth={2} />
      <circle cx={x} cy={topY - 14} r={12} fill={rfColor} opacity={beaconPulse * (active ? 0.45 : 0.22)} />
      <circle cx={x} cy={topY - 14} r={4} fill={overloaded ? '#FF7875' : active ? '#FCD34D' : '#EF4444'} />
    </g>
  );
};
