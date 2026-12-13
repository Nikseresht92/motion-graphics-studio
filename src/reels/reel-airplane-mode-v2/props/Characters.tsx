import React from 'react';
import { DEFAULT_FONT_FAMILY, toPersianDigits } from '../../../engine';
import { PRINT } from './Stage';

export type ComicMood = 'happy' | 'curious' | 'focused' | 'panicked' | 'dizzy' | 'sleeping';

/**
 * Ligne-Claire Expressive Cartoon Face (bold crisp ink lines + comic cheeks).
 */
export const ComicFace: React.FC<{
  mood: ComicMood;
  frame: number;
  darkBg?: boolean;
}> = ({ mood, frame, darkBg = false }) => {
  const blink = (frame % 112) > 106;
  const ink = darkBg ? PRINT.cream : PRINT.ink;
  const pupil = PRINT.ink;
  const eyeFill = '#FFFFFF';
  const cheek = PRINT.vermilion;

  if (mood === 'sleeping') {
    return (
      <g>
        <path d="M -30 -4 Q -20 6 -10 -4" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M 10 -4 Q 20 6 30 -4" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
        <ellipse cx={-34} cy={10} rx={8} ry={4.5} fill={cheek} opacity={0.45} />
        <ellipse cx={34} cy={10} rx={8} ry={4.5} fill={cheek} opacity={0.45} />
        <circle cx={0} cy={15} r={5.5} fill={ink} />
      </g>
    );
  }

  if (mood === 'dizzy') {
    const spin = frame * 18;
    return (
      <g>
        <g transform={`translate(-22, -4) rotate(${spin})`}>
          <circle cx={0} cy={0} r={14} fill={eyeFill} stroke={PRINT.ink} strokeWidth={3.5} />
          <path d="M -6 0 A 6 6 0 1 1 6 0 A 3.5 3.5 0 1 1 -1 0" fill="none" stroke={PRINT.ink} strokeWidth={3} strokeLinecap="round" />
        </g>
        <g transform={`translate(22, -4) rotate(${-spin})`}>
          <circle cx={0} cy={0} r={14} fill={eyeFill} stroke={PRINT.ink} strokeWidth={3.5} />
          <path d="M -6 0 A 6 6 0 1 1 6 0 A 3.5 3.5 0 1 1 -1 0" fill="none" stroke={PRINT.ink} strokeWidth={3} strokeLinecap="round" />
        </g>
        <ellipse cx={-36} cy={14} rx={8} ry={4.5} fill={cheek} opacity={0.55} />
        <ellipse cx={36} cy={14} rx={8} ry={4.5} fill={cheek} opacity={0.55} />
        <path d="M -16 20 Q 0 10 16 20" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
        <ellipse cx={2} cy={23} rx={6.5} ry={4.5} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={2.5} />
      </g>
    );
  }

  return (
    <g>
      <ellipse cx={-36} cy={14} rx={8} ry={4.5} fill={cheek} opacity={0.5} />
      <ellipse cx={36} cy={14} rx={8} ry={4.5} fill={cheek} opacity={0.5} />

      {blink && mood !== 'panicked' ? (
        <g stroke={ink} strokeWidth={4.5} strokeLinecap="round">
          <line x1={-32} y1={-4} x2={-12} y2={-4} />
          <line x1={12} y1={-4} x2={32} y2={-4} />
        </g>
      ) : (
        <g>
          <circle cx={-22} cy={-4} r={mood === 'panicked' ? 14 : 11.5} fill={eyeFill} stroke={PRINT.ink} strokeWidth={3.5} />
          <circle cx={22} cy={-4} r={mood === 'panicked' ? 14 : 11.5} fill={eyeFill} stroke={PRINT.ink} strokeWidth={3.5} />
          <circle cx={-20} cy={-3} r={mood === 'panicked' ? 5.2 : 6} fill={pupil} />
          <circle cx={20} cy={-3} r={mood === 'panicked' ? 5.2 : 6} fill={pupil} />
          <circle cx={-23} cy={-7} r={2.4} fill="#FFFFFF" />
          <circle cx={17} cy={-7} r={2.4} fill="#FFFFFF" />
        </g>
      )}

      {mood === 'panicked' ? (
        <g>
          <line x1={-34} y1={-22} x2={-12} y2={-27} stroke={PRINT.amber} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={12} y1={-27} x2={34} y2={-22} stroke={PRINT.amber} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M -18 22 L -9 14 L 0 22 L 9 14 L 18 22" fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : mood === 'focused' ? (
        <g>
          <line x1={-34} y1={-22} x2={-10} y2={-17} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={10} y1={-17} x2={34} y2={-22} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={-12} y1={18} x2={12} y2={18} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ) : mood === 'curious' ? (
        <circle cx={0} cy={18} r={7.5} fill="none" stroke={ink} strokeWidth={4.2} />
      ) : (
        <path d="M -14 14 Q 0 26 14 14" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
      )}
    </g>
  );
};

/**
 * Mid-Century Ligne-Claire Jetliner with crisp ink outlines, classic airline cheatline,
 * halftone belly shadow, and expressive cartoon windshield eyes!
 */
export const PosterJet: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  frame: number;
  prefix: string;
  showFace?: boolean;
  mood?: 'happy' | 'panicked' | 'proud';
  showGear?: boolean;
  gearProgress?: number;
  showContrail?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  frame,
  prefix,
  showFace = false,
  mood = 'happy',
  showGear = false,
  gearProgress = 1,
  showContrail = true,
}) => {
  const bob = Math.sin(frame * 0.14) * 3.5;

  return (
    <g transform={`translate(${x}, ${y + bob}) rotate(${rotate}) scale(${scale})`}>
      {/* Crisp inked comic contrail lines */}
      {showContrail ? (
        <g opacity={0.78}>
          <line x1={-225} y1={-14} x2={-430 - Math.sin(frame * 0.3) * 18} y2={-14} stroke={PRINT.cream} strokeWidth={12} strokeLinecap="round" />
          <line x1={-225} y1={-14} x2={-430 - Math.sin(frame * 0.3) * 18} y2={-14} stroke={PRINT.ink} strokeWidth={3} strokeLinecap="round" strokeDasharray="34 26" />
          <line x1={-212} y1={14} x2={-365} y2={14} stroke={PRINT.cream} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        </g>
      ) : null}

      {/* Far swept wing */}
      <polygon points="-24,-24 -84,-108 -34,-108 32,-24" fill={PRINT.cobaltLight} stroke={PRINT.ink} strokeWidth={5} strokeLinejoin="round" />

      {/* Tall Retro Vermilion & Amber Tail Fin */}
      <path
        d="M -178 -12 L -234 -128 L -162 -128 L -116 -24 Z"
        fill={PRINT.vermilion}
        stroke={PRINT.ink}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      <polygon points="-206,-122 -184,-122 -150,-28 -172,-28" fill={PRINT.amber} />
      <polygon points="-178,-12 -234,-128 -162,-128 -116,-24" fill="none" stroke={PRINT.ink} strokeWidth={5.5} strokeLinejoin="round" />

      {/* Horizontal rear stabilizer */}
      <polygon points="-192,2 -230,18 -196,24 -168,12" fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={4.5} strokeLinejoin="round" />

      {/* Retractable Landing Gear */}
      {showGear && gearProgress > 0.05 ? (
        <g opacity={gearProgress}>
          <line x1={122} y1={34} x2={122} y2={34 + 46 * gearProgress} stroke={PRINT.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={122} cy={34 + 52 * gearProgress} r={11} fill={PRINT.ink} />
          <circle cx={122} cy={34 + 52 * gearProgress} r={4} fill={PRINT.cream} />

          <line x1={-12} y1={42} x2={-12} y2={42 + 44 * gearProgress} stroke={PRINT.ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={-20} cy={42 + 50 * gearProgress} r={11} fill={PRINT.ink} />
          <circle cx={-2} cy={42 + 50 * gearProgress} r={11} fill={PRINT.ink} />
        </g>
      ) : null}

      {/* Fuselage Body with crisp ink outline & halftone belly shadow */}
      <path
        d="M -212 2 C -212 -24 -172 -42 -118 -42 L 106 -42 C 166 -42 224 -18 232 10 C 236 28 216 42 174 42 L -132 42 C -186 42 -212 26 -212 2 Z"
        fill={PRINT.cream}
        stroke={PRINT.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Halftone belly shadow */}
      <path
        d="M -188 18 L 214 18 C 206 34 190 40 170 40 L -130 40 C -166 40 -184 32 -188 18 Z"
        fill={`url(#${prefix}HalftoneBlue)`}
      />
      {/* Classic Mid-Century Cobalt & Vermilion Airline Cheatline */}
      <path d="M -172 10 L 146 10" stroke={PRINT.cobalt} strokeWidth={8} strokeLinecap="round" />
      <path d="M -166 19 L 138 19" stroke={PRINT.vermilion} strokeWidth={4} strokeLinecap="round" />

      {/* Cabin Windows */}
      {[-112, -84, -56, -28, 0, 28, 56, 84].map((wx, idx) => (
        <rect
          key={`pjw-${idx}`}
          x={wx}
          y={-22}
          width={15}
          height={21}
          rx={7.5}
          fill={PRINT.skyMid}
          stroke={PRINT.ink}
          strokeWidth={3.2}
        />
      ))}

      {/* Cockpit Visor — Bold Cartoon Windshield Eyes when showFace is true! */}
      {showFace ? (
        <g>
          <path
            d="M 118 -34 C 154 -34 190 -22 206 -2 C 208 4 202 8 194 8 L 122 8 C 114 8 110 2 110 -6 L 110 -24 C 110 -30 114 -34 118 -34 Z"
            fill={PRINT.ink}
          />
          {mood === 'panicked' ? (
            <g>
              <circle cx={143} cy={-13} r={14} fill="#FFFFFF" stroke={PRINT.ink} strokeWidth={2.5} />
              <circle cx={175} cy={-11} r={13} fill="#FFFFFF" stroke={PRINT.ink} strokeWidth={2.5} />
              <circle cx={147} cy={-11} r={6} fill={PRINT.ink} />
              <circle cx={179} cy={-9} r={5.6} fill={PRINT.ink} />
              <circle cx={144} cy={-15} r={2.4} fill="#FFFFFF" />
              <circle cx={176} cy={-13} r={2.2} fill="#FFFFFF" />
              <line x1={128} y1={-31} x2={152} y2={-37} stroke={PRINT.amber} strokeWidth={4.5} strokeLinecap="round" />
              <line x1={164} y1={-36} x2={188} y2={-28} stroke={PRINT.amber} strokeWidth={4.5} strokeLinecap="round" />
              {/* Comic sweat drop */}
              <path
                d="M 164 -68 C 164 -68 154 -52 154 -44 A 10 10 0 0 0 174 -44 C 174 -52 164 -68 164 -68 Z"
                fill={PRINT.skyMid}
                stroke={PRINT.ink}
                strokeWidth={3.5}
              />
              {/* Worried wavy mouth on nose */}
              <path
                d="M 162 24 L 171 17 L 180 25 L 189 18 L 198 25"
                fill="none"
                stroke={PRINT.vermilion}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : mood === 'proud' ? (
            <g>
              <path d="M 131 -12 Q 144 -26 157 -12" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
              <path d="M 164 -10 Q 176 -24 188 -10" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={146} cy={17} rx={10} ry={4.5} fill={PRINT.vermilion} opacity={0.45} />
              <path d="M 166 20 Q 182 32 198 20" fill="none" stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <circle cx={144} cy={-13} r={12.5} fill="#FFFFFF" />
              <circle cx={175} cy={-11} r={11.5} fill="#FFFFFF" />
              <circle cx={148} cy={-12} r={6} fill={PRINT.ink} />
              <circle cx={179} cy={-10} r={5.6} fill={PRINT.ink} />
              <circle cx={145} cy={-16} r={2.3} fill="#FFFFFF" />
              <circle cx={176} cy={-14} r={2.1} fill="#FFFFFF" />
              <ellipse cx={146} cy={17} rx={9.5} ry={4.2} fill={PRINT.vermilion} opacity={0.42} />
              <path d="M 166 20 Q 182 31 198 20" fill="none" stroke={PRINT.ink} strokeWidth={4.8} strokeLinecap="round" />
            </g>
          )}
        </g>
      ) : (
        <g>
          <path d="M 140 -32 C 174 -30 198 -18 208 -4 L 146 -4 C 138 -4 134 -12 136 -26 Z" fill={PRINT.ink} />
          <path d="M 152 -24 L 188 -12" stroke={PRINT.skyMid} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />
        </g>
      )}

      {/* Near Swept Wing + Inked Turbofan Engine */}
      <polygon points="34,12 -74,98 -114,98 -38,12" fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={5.5} strokeLinejoin="round" />
      <polygon points="-98,98 -124,72 -106,72 -84,98" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />

      <g transform="translate(24, 46)">
        <rect x={-52} y={-18} width={96} height={38} rx={16} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={5} />
        <rect x={-20} y={-18} width={22} height={38} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={3.5} />
        <ellipse cx={42} cy={1} rx={9} ry={17} fill={PRINT.ink} />
        <circle cx={42} cy={1} r={4.5} fill={PRINT.amber} />
      </g>
    </g>
  );
};

/**
 * Chunky Graphic-Novel Inked Smartphone with offset print shadow, expressive ComicFace,
 * mechanical Airplane Mode switch, and optional risograph battery tube.
 */
export const PosterPhone: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  frame: number;
  mood?: ComicMood;
  airplaneModeOn?: boolean;
  showBatteryCutaway?: boolean;
  batteryPercent?: number;
  antennaGlow?: boolean;
  antennaColor?: string;
  showOffsetShadow?: boolean;
  prefix: string;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  frame,
  mood = 'curious',
  airplaneModeOn = false,
  showBatteryCutaway = false,
  batteryPercent = 82,
  antennaGlow = false,
  antennaColor = PRINT.vermilion,
  showOffsetShadow = true,
  prefix,
}) => {
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.25);
  const battColor =
    batteryPercent > 52 ? PRINT.mint : batteryPercent > 24 ? PRINT.amber : PRINT.vermilion;
  const fillH = Math.max(0, (batteryPercent / 100) * 184);

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Hard offset print shadow */}
      {showOffsetShadow ? (
        <rect x={-130} y={-232} width={284} height={488} rx={48} fill={PRINT.ink} opacity={0.28} />
      ) : null}

      {/* Top RF Antenna Pulse Dot */}
      {antennaGlow ? (
        <g transform="translate(0, -276)">
          <circle cx={0} cy={0} r={24 + pulse * 10} fill={antennaColor} opacity={0.32} />
          <circle cx={0} cy={0} r={14} fill={antennaColor} stroke={PRINT.ink} strokeWidth={4} />
        </g>
      ) : null}

      {/* Phone Chassis */}
      <rect
        x={-142}
        y={-244}
        width={284}
        height={488}
        rx={46}
        fill={PRINT.cobalt}
        stroke={PRINT.ink}
        strokeWidth={7}
      />
      {/* Side tactile buttons */}
      <rect x={-152} y={-124} width={10} height={46} rx={4} fill={PRINT.ink} />
      <rect x={-152} y={-64} width={10} height={46} rx={4} fill={PRINT.ink} />

      {/* Inner Display Screen */}
      <rect
        x={-120}
        y={-220}
        width={240}
        height={440}
        rx={32}
        fill={PRINT.nightDeep}
        stroke={PRINT.ink}
        strokeWidth={5}
      />
      {/* Subtle diagonal screen print sheen */}
      <polygon points="-110,-212 36,-212 -110,16" fill="#FFFFFF" opacity={0.05} />
      <rect x={-38} y={-204} width={76} height={14} rx={7} fill="#090D18" />

      {/* Mechanical Airplane Mode Toggle Switch */}
      {!showBatteryCutaway ? (
        <g transform="translate(0, -138)">
          <rect
            x={-72}
            y={-28}
            width={144}
            height={56}
            rx={28}
            fill={airplaneModeOn ? PRINT.mint : '#293550'}
            stroke={PRINT.ink}
            strokeWidth={4.5}
          />
          <circle
            cx={airplaneModeOn ? 40 : -40}
            cy={0}
            r={22}
            fill={airplaneModeOn ? PRINT.cream : PRINT.vermilion}
            stroke={PRINT.ink}
            strokeWidth={4}
          />
          <path
            d="M -10 0 L 10 0 M 0 -9 L 7 0 L 0 9 M -7 -5 L -2 0 L -7 5"
            transform={`translate(${airplaneModeOn ? 40 : -40}, 0)`}
            fill="none"
            stroke={airplaneModeOn ? PRINT.ink : '#FFFFFF'}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* Expressive Inked Cartoon Face */}
      <g transform={`translate(0, ${showBatteryCutaway ? -120 : 18})`}>
        <ComicFace mood={mood} frame={frame} darkBg />
      </g>

      {/* Risograph Liquid Battery Cutaway */}
      {showBatteryCutaway ? (
        <g transform="translate(0, 68)">
          <rect x={-34} y={-122} width={68} height={18} rx={6} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={4} />
          <rect
            x={-88}
            y={-106}
            width={176}
            height={216}
            rx={22}
            fill="#0A0F1D"
            stroke={PRINT.cream}
            strokeWidth={5}
          />
          <clipPath id={`${prefix}V2BattClip`}>
            <rect x={-76} y={-94} width={152} height={192} rx={14} />
          </clipPath>
          <g clipPath={`url(#${prefix}V2BattClip)`}>
            {fillH > 0 ? (
              <g>
                <rect x={-76} y={98 - fillH} width={152} height={fillH + 14} fill={battColor} />
                <rect x={-76} y={98 - fillH} width={152} height={fillH + 14} fill={`url(#${prefix}HalftoneInk)`} />
                <path
                  d={`M -76 ${98 - fillH} Q -38 ${98 - fillH + Math.sin(frame * 0.3) * 8} 0 ${98 - fillH} T 76 ${98 - fillH} L 76 ${108 - fillH} L -76 ${108 - fillH} Z`}
                  fill="#FFFFFF"
                  opacity={0.45}
                />
              </g>
            ) : null}
          </g>
          <text
            x={0}
            y={82}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={44}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`${toPersianDigits(batteryPercent)}٪`}
          </text>
        </g>
      ) : (
        <rect x={-48} y={190} width={96} height={9} rx={4.5} fill={PRINT.skyMid} opacity={0.75} />
      )}
    </g>
  );
};

/**
 * Crisp Ligne-Claire Inked Airline Captain with aviator headset.
 */
export const PosterPilot: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  mood: 'focused' | 'annoyed' | 'panicked';
  staticShake?: number;
}> = ({ x, y, scale = 1, frame, mood, staticShake = 0 }) => {
  const sx = staticShake > 0 ? Math.sin(frame * 2.8) * staticShake : 0;
  const sy = staticShake > 0 ? Math.cos(frame * 3.1) * staticShake * 0.55 : 0;

  return (
    <g transform={`translate(${x + sx}, ${y + sy}) scale(${scale})`}>
      {/* Uniform Shoulders */}
      <path
        d="M -116 146 C -116 86 -72 64 0 64 C 72 64 116 86 116 146 Z"
        fill={PRINT.inkSoft}
        stroke={PRINT.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Crisp white collar & cobalt tie */}
      <polygon points="-28,66 28,66 0,118" fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />
      <polygon points="-10,82 10,82 14,146 -14,146" fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />

      {/* 4 Gold Captain Epaulette Stripes */}
      {[-94, 62].map((ex, idx) => (
        <g key={`pe-${idx}`} transform={`translate(${ex}, 88)`}>
          <rect x={0} y={0} width={34} height={22} rx={4} fill={PRINT.ink} />
          {[5, 13, 21, 29].map((dx) => (
            <line key={`ps-${dx}`} x1={dx} y1={4} x2={dx} y2={18} stroke={PRINT.amber} strokeWidth={3.5} />
          ))}
        </g>
      ))}

      {/* Neck & Warm Illustrated Head */}
      <rect x={-18} y={34} width={36} height={36} rx={10} fill="#F2B892" stroke={PRINT.ink} strokeWidth={5} />
      <rect x={-66} y={-76} width={132} height={124} rx={52} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={6} />

      {/* Aviation Headset Band & Vermilion Earcups */}
      <path d="M -76 -12 C -76 -92 76 -92 76 -12" fill="none" stroke={PRINT.ink} strokeWidth={11} strokeLinecap="round" />
      <rect x={-90} y={-34} width={26} height={64} rx={12} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5} />
      <rect x={64} y={-34} width={26} height={64} rx={12} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5} />

      {/* Classic Airline Captain Peaked Cap */}
      <path
        d="M -78 -56 C -78 -98 -38 -114 0 -114 C 38 -114 78 -98 78 -56 Z"
        fill={PRINT.cobalt}
        stroke={PRINT.ink}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      <rect x={-78} y={-62} width={156} height={14} rx={6} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={4} />
      <path d="M -86 -50 Q 0 -36 86 -50 L 76 -42 Q 0 -30 -76 -42 Z" fill={PRINT.ink} />
      <polygon points="0,-98 20,-86 0,-76 -20,-86" fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} />

      {/* Expressive Inked Captain Face */}
      <ellipse cx={-34} cy={6} rx={10} ry={5.5} fill={PRINT.vermilion} opacity={0.42} />
      <ellipse cx={34} cy={6} rx={10} ry={5.5} fill={PRINT.vermilion} opacity={0.42} />

      <circle cx={-24} cy={-12} r={mood === 'panicked' ? 13 : 10.5} fill="#FFFFFF" stroke={PRINT.ink} strokeWidth={3.5} />
      <circle cx={24} cy={-12} r={mood === 'panicked' ? 13 : 10.5} fill="#FFFFFF" stroke={PRINT.ink} strokeWidth={3.5} />
      <circle cx={-23} cy={-11} r={mood === 'panicked' ? 4.8 : 5.5} fill={PRINT.ink} />
      <circle cx={23} cy={-11} r={mood === 'panicked' ? 4.8 : 5.5} fill={PRINT.ink} />
      <circle cx={-26} cy={-14} r={2} fill="#FFFFFF" />
      <circle cx={20} cy={-14} r={2} fill="#FFFFFF" />

      {mood === 'annoyed' ? (
        <g>
          <line x1={-38} y1={-30} x2={-10} y2={-22} stroke={PRINT.ink} strokeWidth={5.5} strokeLinecap="round" />
          <line x1={10} y1={-22} x2={38} y2={-30} stroke={PRINT.ink} strokeWidth={5.5} strokeLinecap="round" />
          <path d="M -18 22 Q 0 10 18 22" fill="none" stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : mood === 'panicked' ? (
        <g>
          <line x1={-38} y1={-26} x2={-12} y2={-33} stroke={PRINT.ink} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={12} y1={-33} x2={38} y2={-26} stroke={PRINT.ink} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M -20 22 L -10 14 L 0 22 L 10 14 L 20 22" fill="none" stroke={PRINT.vermilion} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <path d="M -12 18 Q 0 24 12 18" fill="none" stroke={PRINT.ink} strokeWidth={4.5} strokeLinecap="round" />
      )}

      {/* Boom Mic */}
      <path d="M -78 24 Q -52 38 -14 26" fill="none" stroke={PRINT.ink} strokeWidth={5.5} strokeLinecap="round" />
      <ellipse cx={-10} cy={26} rx={9} ry={6.5} fill={PRINT.ink} />
    </g>
  );
};

/**
 * Architecturally Varied Mid-Century Inked Cell Tower (lattice, monopole, or rooftop mast).
 */
export const PosterTower: React.FC<{
  x: number;
  groundY: number;
  height?: number;
  variant?: 'lattice' | 'monopole' | 'rooftop';
  frame: number;
  active?: boolean;
  overload?: number;
}> = ({
  x,
  groundY,
  height = 195,
  variant = 'lattice',
  frame,
  active = false,
  overload = 0,
}) => {
  const signalColor = overload > 0.5 ? PRINT.vermilion : active ? PRINT.amber : PRINT.cobalt;
  const topY = -height;

  return (
    <g transform={`translate(${x}, ${groundY})`}>
      {variant === 'rooftop' ? (
        <g>
          {/* Mid-century architectural apartment block base */}
          <rect x={-40} y={-76} width={80} height={82} rx={4} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={4.5} />
          <rect x={-26} y={-60} width={16} height={18} rx={2} fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={2.5} />
          <rect x={10} y={-60} width={16} height={18} rx={2} fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={2.5} />
          <rect x={-26} y={-32} width={16} height={18} rx={2} fill={PRINT.amberSoft} stroke={PRINT.ink} strokeWidth={2.5} />
          <rect x={10} y={-32} width={16} height={18} rx={2} fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={2.5} />
          {/* Rooftop mast */}
          <line x1={-16} y1={-76} x2={-6} y2={topY} stroke={PRINT.ink} strokeWidth={4.5} />
          <line x1={16} y1={-76} x2={6} y2={topY} stroke={PRINT.ink} strokeWidth={4.5} />
          <line x1={-13} y1={-110} x2={13} y2={-110} stroke={PRINT.ink} strokeWidth={3.5} />
          <line x1={-9} y1={-140} x2={9} y2={-140} stroke={PRINT.ink} strokeWidth={3.5} />
        </g>
      ) : variant === 'monopole' ? (
        <g>
          <polygon points="-14,4 14,4 7,-196 -7,-196" fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={4.5} strokeLinejoin="round" />
          <rect x={-26} y={topY + 12} width={52} height={12} rx={4} fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={3.5} />
          <rect x={-22} y={topY - 6} width={10} height={30} rx={4} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3.5} />
          <rect x={12} y={topY - 6} width={10} height={30} rx={4} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3.5} />
        </g>
      ) : (
        <g>
          <rect x={-32} y={-8} width={64} height={14} rx={5} fill={PRINT.ink} />
          <line x1={-26} y1={-4} x2={-6} y2={topY} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
          <line x1={26} y1={-4} x2={6} y2={topY} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
          {[0.24, 0.5, 0.76].map((r, idx) => {
            const y1 = -height * r;
            const y2 = -height * (r - 0.24);
            const w1 = 26 * (1 - r * 0.74);
            const w2 = 26 * (1 - (r - 0.24) * 0.74);
            return (
              <g key={`ptr-${idx}`} stroke={PRINT.ink} strokeWidth={3.2}>
                <line x1={-w1} y1={y1} x2={w1} y2={y1} />
                <line x1={-w2} y1={y2} x2={w1} y2={y1} />
                <line x1={w2} y1={y2} x2={-w1} y2={y1} />
              </g>
            );
          })}
          <rect x={-16} y={topY - 10} width={8} height={28} rx={4} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
          <rect x={8} y={topY - 10} width={8} height={28} rx={4} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
        </g>
      )}

      {/* Top Signal Spire & Beacon */}
      <line x1={0} y1={topY} x2={0} y2={topY - 22} stroke={PRINT.ink} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={0} cy={topY - 24} r={active ? 10 : 8} fill={signalColor} stroke={PRINT.ink} strokeWidth={3.5} />

      {/* Animated Crisp Signal Rings */}
      {active
        ? [0, 1].map((idx) => {
            const prog = ((frame * (0.055 + overload * 0.045) + idx * 0.5) % 1 + 1) % 1;
            return (
              <circle
                key={`tw-${idx}`}
                cx={0}
                cy={topY - 24}
                r={18 + prog * (68 + overload * 48)}
                fill="none"
                stroke={signalColor}
                strokeWidth={5 * (1 - prog)}
                strokeDasharray="10 8"
                opacity={(1 - prog) * 0.92}
              />
            );
          })
        : null}
    </g>
  );
};
