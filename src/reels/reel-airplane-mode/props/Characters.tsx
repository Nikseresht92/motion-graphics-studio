import React from 'react';
import { DEFAULT_FONT_FAMILY, toPersianDigits } from '../../../engine';

export type AirMood =
  | 'happy'
  | 'curious'
  | 'focused'
  | 'proud'
  | 'panicked'
  | 'annoyed'
  | 'dizzy'
  | 'sleeping'
  | 'bored';

/**
 * Expressive Kurzgesagt cartoon face (circular catchlight eyes, deterministic blinking,
 * rosy cheeks, rich comedic reactions — zero stick limbs, zero white sticker outlines).
 */
export const KurzgesagtFace: React.FC<{
  mood: AirMood;
  frame: number;
  scale?: number;
  darkSurface?: boolean;
}> = ({ mood, frame, scale = 1, darkSurface = false }) => {
  const blinkCycle = frame % 94;
  const isBlink =
    (mood === 'happy' || mood === 'curious' || mood === 'focused' || mood === 'proud') &&
    blinkCycle >= 88 &&
    blinkCycle <= 92;

  const eyeFill = darkSurface ? '#FFFFFF' : '#13103D';
  const pupilFill = darkSurface ? '#13103D' : '#FFFFFF';
  const cheekFill = mood === 'panicked' || mood === 'annoyed' ? '#FB7185' : '#F472B6';

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={-38} cy={16} rx={11} ry={6.5} fill={cheekFill} opacity={0.44} />
      <ellipse cx={38} cy={16} rx={11} ry={6.5} fill={cheekFill} opacity={0.44} />

      {mood === 'sleeping' ? (
        <g>
          <path d="M -35 -2 Q -22 10 -9 -2" fill="none" stroke={eyeFill} strokeWidth={5} strokeLinecap="round" />
          <path d="M 9 -2 Q 22 10 35 -2" fill="none" stroke={eyeFill} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : mood === 'bored' ? (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g key={`br-${idx}`} transform={`translate(${ex}, -2)`}>
              <circle cx={0} cy={0} r={12.5} fill="#FFFFFF" />
              <circle cx={Math.sin(frame * 0.04) * 3.5} cy={3.5} r={5.4} fill="#13103D" />
              {/* Heavy half-closed drooping bored eyelid */}
              <path d="M -14 -14 L 14 -14 L 14 -1 L -14 -1 Z" fill="#F7C59F" />
              <line x1={-14} y1={-1} x2={14} y2={-1} stroke="#13103D" strokeWidth={4.2} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : mood === 'dizzy' ? (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g key={`dz-${idx}`} transform={`translate(${ex}, -4) rotate(${frame * (idx === 0 ? 11 : -11)})`}>
              <circle cx={0} cy={0} r={14} fill="#FFFFFF" />
              <path
                d="M 0 0 C 3 -4 8 -3 8 2 C 8 7 1 10 -5 8 C -10 6 -11 -2 -6 -7 C -1 -12 8 -11 11 -4"
                fill="none"
                stroke="#1E1046"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : mood === 'proud' ? (
        <g>
          <path d="M -35 -2 Q -22 -16 -9 -2" fill="none" stroke={eyeFill} strokeWidth={5.5} strokeLinecap="round" />
          <path d="M 9 -2 Q 22 -16 35 -2" fill="none" stroke={eyeFill} strokeWidth={5.5} strokeLinecap="round" />
        </g>
      ) : isBlink ? (
        <g>
          <line x1={-33} y1={-4} x2={-13} y2={-4} stroke={eyeFill} strokeWidth={4.8} strokeLinecap="round" />
          <line x1={13} y1={-4} x2={33} y2={-4} stroke={eyeFill} strokeWidth={4.8} strokeLinecap="round" />
        </g>
      ) : mood === 'panicked' ? (
        <g>
          {[-24, 24].map((ex, idx) => {
            const jx = Math.sin(frame * 1.9 + idx * 2.1) * 2.4;
            const jy = Math.cos(frame * 2.2 + idx * 1.4) * 2.4;
            return (
              <g key={`pk-${idx}`} transform={`translate(${ex}, -5)`}>
                <circle cx={0} cy={0} r={14.5} fill="#FFFFFF" />
                <circle cx={jx} cy={jy} r={5.4} fill="#160C42" />
                <circle cx={jx - 2} cy={jy - 2} r={2} fill="#FFFFFF" />
              </g>
            );
          })}
          <line x1={-37} y1={-22} x2={-14} y2={-28} stroke="#FACC15" strokeWidth={4.4} strokeLinecap="round" />
          <line x1={37} y1={-22} x2={14} y2={-28} stroke="#FACC15" strokeWidth={4.4} strokeLinecap="round" />
        </g>
      ) : mood === 'annoyed' ? (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g key={`an-${idx}`} transform={`translate(${ex}, -3)`}>
              <circle cx={0} cy={0} r={11.5} fill={eyeFill} />
              {darkSurface ? (
                <>
                  <circle cx={1.8} cy={1.5} r={5.6} fill={pupilFill} />
                  <circle cx={-3.2} cy={-3.2} r={3.1} fill="#FFFFFF" />
                </>
              ) : (
                <circle cx={-3.2} cy={-3.2} r={3.5} fill="#FFFFFF" />
              )}
            </g>
          ))}
          <line x1={-38} y1={-20} x2={-10} y2={-12} stroke="#FB7185" strokeWidth={5.2} strokeLinecap="round" />
          <line x1={38} y1={-20} x2={10} y2={-12} stroke="#FB7185" strokeWidth={5.2} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g key={`ne-${idx}`} transform={`translate(${ex}, -4)`}>
              <circle cx={0} cy={0} r={11.5} fill={eyeFill} />
              {darkSurface ? (
                <>
                  <circle cx={2.2} cy={1.2} r={5.8} fill={pupilFill} />
                  <circle cx={-3.4} cy={-3.8} r={3.4} fill="#FFFFFF" />
                </>
              ) : (
                <circle cx={-3.4} cy={-3.8} r={3.8} fill="#FFFFFF" />
              )}
            </g>
          ))}
          {mood === 'focused' ? (
            <g>
              <line x1={-36} y1={-20} x2={-12} y2={-16} stroke="#38BDF8" strokeWidth={4.2} strokeLinecap="round" />
              <line x1={36} y1={-20} x2={12} y2={-16} stroke="#38BDF8" strokeWidth={4.2} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      )}

      {mood === 'happy' || mood === 'proud' ? (
        <path d="M -17 15 Q 0 32 17 15" fill="none" stroke={eyeFill} strokeWidth={5.2} strokeLinecap="round" />
      ) : mood === 'curious' ? (
        <circle cx={0} cy={20} r={6.5} fill="none" stroke={eyeFill} strokeWidth={4.6} />
      ) : mood === 'focused' || mood === 'bored' ? (
        <line x1={-14} y1={20} x2={14} y2={20} stroke={eyeFill} strokeWidth={4.6} strokeLinecap="round" />
      ) : mood === 'sleeping' ? (
        <ellipse cx={0} cy={20} rx={7} ry={5} fill="none" stroke={eyeFill} strokeWidth={4} />
      ) : mood === 'annoyed' ? (
        <path
          d="M -16 24 Q 0 13 16 24"
          fill="none"
          stroke={darkSurface ? '#FDA4AF' : '#BE123C'}
          strokeWidth={4.8}
          strokeLinecap="round"
        />
      ) : mood === 'panicked' ? (
        <path
          d="M -19 24 Q -12 13 -6 24 Q 0 13 6 24 Q 12 13 19 24"
          fill="none"
          stroke={darkSurface ? '#FEF08A' : '#E11D48'}
          strokeWidth={4.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path d="M -16 20 Q 0 10 16 20" fill="none" stroke={eyeFill} strokeWidth={4.6} strokeLinecap="round" />
          <path d="M -6 18 C -6 32 6 32 6 18 Z" fill="#FB7185" />
        </g>
      )}
    </g>
  );
};

/**
 * Sculpted Cel-Shaded Kurzgesagt Commercial Jetliner.
 * Pure geometry, hue-shifted underbelly shading, directional stipple mask,
 * coral-orange tail livery, underwing turbine, and optional retractable gear.
 */
export const KurzgesagtJet: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  frame: number;
  stipplePrefix: string;
  showGear?: boolean;
  gearProgress?: number; // 0 = retracted, 1 = deployed
  showContrail?: boolean;
  mood?: AirMood;
  showFace?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  frame,
  stipplePrefix,
  showGear = false,
  gearProgress = 1,
  showContrail = true,
  mood = 'happy',
  showFace = false,
}) => {
  const pulse = Math.sin(frame * 0.25) * 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Crisp stepped atmospheric contrail ribbons */}
      {showContrail ? (
        <g opacity={0.42}>
          <rect x={-480 - pulse} y={24} width={220} height={14} rx={7} fill="#E0F2FE" />
          <rect x={-560 + pulse} y={30} width={110} height={8} rx={4} fill="#BAE6FD" opacity={0.6} />
          <rect x={-410} y={-8} width={160} height={9} rx={4.5} fill="#E0F2FE" opacity={0.5} />
        </g>
      ) : null}

      {/* Far background wing (darker hue-shifted cobalt) */}
      <path d="M 10 -12 L -56 -112 L -94 -112 L -44 -12 Z" fill="#6482B5" />

      {/* Vertical tailfin (vibrant Kurzgesagt coral-red with gold stripe) */}
      <path d="M -182 -24 L -246 -128 L -198 -128 L -126 -24 Z" fill="#F43F5E" />
      <path d="M -212 -74 L -230 -104 L -198 -104 L -178 -74 Z" fill="#FB7185" />
      <path d="M -178 -36 L -226 -112 L -212 -112 L -162 -36 Z" fill="#FACC15" opacity={0.9} />

      {/* Horizontal rear stabilizer */}
      <path d="M -192 6 L -248 22 L -236 30 L -166 18 Z" fill="#94B3D8" />

      {/* Optional landing gear */}
      {showGear && gearProgress > 0.05 ? (
        <g opacity={gearProgress} transform={`translate(0, ${(1 - gearProgress) * -28})`}>
          <rect x={148} y={34} width={8} height={36} rx={4} fill="#1E2959" />
          <circle cx={152} cy={72} r={11} fill="#0F173D" />
          <circle cx={152} cy={72} r={5} fill="#64748B" />
          <rect x={-14} y={36} width={10} height={38} rx={4} fill="#1E2959" />
          <circle cx={-16} cy={76} r={12} fill="#0F173D" />
          <circle cx={-2} cy={76} r={12} fill="#0F173D" />
          <circle cx={-16} cy={76} r={5} fill="#64748B" />
          <circle cx={-2} cy={76} r={5} fill="#64748B" />
        </g>
      ) : null}

      {/* Fuselage primary cream-white body */}
      <path
        d="M -226 10 C -226 -14 -194 -34 -136 -36 L 138 -36 C 194 -36 244 -8 248 16 C 250 32 222 44 166 44 L -152 44 C -196 44 -226 28 -226 10 Z"
        fill="#F1F7FE"
      />
      {/* Hue-shifted periwinkle-indigo underbelly cel-shadow */}
      <path
        d="M -218 18 C -192 34 -152 44 -120 44 L 166 44 C 218 44 246 32 248 18 C 220 26 176 24 128 24 L -154 24 C -186 24 -206 22 -218 18 Z"
        fill="#9CB7E0"
      />
      {/* Directional stipple along bottom curve */}
      <path
        d="M -226 10 C -226 -14 -194 -34 -136 -36 L 138 -36 C 194 -36 244 -8 248 16 C 250 32 222 44 166 44 L -152 44 C -196 44 -226 28 -226 10 Z"
        fill={`url(#${stipplePrefix}StippleCyan)`}
        mask={`url(#${stipplePrefix}StippleMaskBottom)`}
        opacity={0.75}
      />
      {/* Top specular highlight bar */}
      <path d="M -132 -29 L 126 -29 C 154 -29 180 -21 196 -12 L 120 -22 L -136 -22 Z" fill="#FFFFFF" opacity={0.82} />

      {/* Coral accent cheatline */}
      <rect x={-166} y={9} width={332} height={7} rx={3.5} fill="#F43F5E" />

      {/* Cockpit windshield glass — transforms into expressive readable cartoon eyes when showFace is true */}
      {showFace ? (
        <g>
          {/* Oversized dark sapphire visor frame */}
          <path
            d="M 142 -28 L 214 -12 C 224 -8 225 4 214 8 L 146 8 C 134 8 132 -28 142 -28 Z"
            fill="#0F2654"
          />
          {mood === 'panicked' ? (
            <g>
              {/* Big wide panicked cartoon eyes right inside windshield */}
              <circle cx={166} cy={-10} r={13.5} fill="#FFFFFF" />
              <circle cx={197} cy={-5} r={12.5} fill="#FFFFFF" />
              <circle cx={168 + Math.sin(frame * 1.9) * 2.2} cy={-9 + Math.cos(frame * 2.2) * 2} r={5.2} fill="#13103D" />
              <circle cx={199 + Math.sin(frame * 1.9 + 1.5) * 2.2} cy={-4 + Math.cos(frame * 2.2 + 1) * 2} r={4.8} fill="#13103D" />
              <circle cx={165} cy={-12} r={2.2} fill="#FFFFFF" />
              <circle cx={196} cy={-7} r={2.0} fill="#FFFFFF" />
              {/* Worried golden brows */}
              <line x1={152} y1={-25} x2={176} y2={-28} stroke="#FACC15" strokeWidth={4.2} strokeLinecap="round" />
              <line x1={188} y1={-22} x2={210} y2={-15} stroke="#FACC15" strokeWidth={4.2} strokeLinecap="round" />
              {/* Wavy panicked nose mouth */}
              <path
                d="M 184 26 Q 192 18 200 26 Q 208 18 216 26"
                fill="none"
                stroke="#E11D48"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : mood === 'proud' ? (
            <g>
              {/* Happy curved proud eyes inside windshield */}
              <path d="M 154 -8 Q 167 -22 180 -8" fill="none" stroke="#FFFFFF" strokeWidth={5.2} strokeLinecap="round" />
              <path d="M 188 -4 Q 199 -17 210 -4" fill="none" stroke="#FFFFFF" strokeWidth={5.2} strokeLinecap="round" />
              {/* Big cheerful nose smile */}
              <path d="M 184 22 Q 200 35 216 22" fill="none" stroke="#13103D" strokeWidth={4.8} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* Cheerful catchlight eyes inside windshield */}
              <circle cx={167} cy={-9} r={11.5} fill="#FFFFFF" />
              <circle cx={197} cy={-5} r={10.5} fill="#FFFFFF" />
              <circle cx={170} cy={-8} r={5.4} fill="#13103D" />
              <circle cx={200} cy={-4} r={5.0} fill="#13103D" />
              <circle cx={166} cy={-12} r={2.8} fill="#FFFFFF" />
              <circle cx={196} cy={-8} r={2.5} fill="#FFFFFF" />
              <path d="M 184 21 Q 200 34 216 21" fill="none" stroke="#13103D" strokeWidth={4.6} strokeLinecap="round" />
            </g>
          )}
          {/* Rosy cheek blush below windshield */}
          <ellipse cx={162} cy={19} rx={11} ry={6} fill="#FB7185" opacity={0.48} />
        </g>
      ) : (
        <g>
          <path
            d="M 164 -24 L 210 -12 C 218 -8 220 0 212 4 L 164 4 C 156 4 156 -24 164 -24 Z"
            fill="#0F2654"
          />
          <path d="M 170 -20 L 200 -11 L 194 -4 L 168 -10 Z" fill="#38BDF8" opacity={0.55} />
        </g>
      )}

      {/* Cabin passenger windows */}
      {Array.from({ length: showFace ? 9 : 10 }, (_, idx) => (
        <rect
          key={`jw-${idx}`}
          x={-122 + idx * 26}
          y={-14}
          width={14}
          height={17}
          rx={7}
          fill="#15326B"
        />
      ))}
      {Array.from({ length: showFace ? 9 : 10 }, (_, idx) => (
        <rect
          key={`jwg-${idx}`}
          x={-119 + idx * 26}
          y={-11}
          width={8}
          height={11}
          rx={4}
          fill="#FEF08A"
          opacity={0.78}
        />
      ))}

      {/* Near foreground swept wing */}
      <path d="M 48 16 L -54 96 L -102 96 L -38 16 Z" fill="#D5E4F7" />
      <path d="M -54 96 L -102 96 L -74 64 L -26 64 Z" fill="#8EA9D6" />
      {/* Wingtip coral sharklet */}
      <path d="M -94 96 L -112 78 L -96 76 L -82 96 Z" fill="#F43F5E" />

      {/* Underwing turbofan engine nacelle */}
      <g transform="translate(16, 46)">
        <rect x={-34} y={-14} width={72} height={32} rx={14} fill="#C6D9F2" />
        <rect x={-34} y={4} width={72} height={14} rx={7} fill="#7B98C7" />
        <ellipse cx={36} cy={2} rx={9} ry={16} fill="#162A5A" />
        <ellipse cx={37} cy={2} rx={5} ry={10} fill="#38BDF8" opacity={0.45} />
        <rect x={-20} y={-14} width={12} height={32} fill="#F43F5E" />
      </g>
    </g>
  );
};

/**
 * Sculpted Cel-Shaded Kurzgesagt Smartphone with 3 versatile modes:
 * 1) `face` (default): Expressive cartoon phone with Airplane Mode switch badge at top
 * 2) `battery`: Mechanical cutaway exposing draining cel-shaded liquid battery core
 * 3) `custom`: Arbitrary custom SVG screen content
 */
export const KurzgesagtPhone: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  rotate?: number;
  opacity?: number;
  mood?: AirMood;
  airplaneModeOn?: boolean;
  showBatteryCutaway?: boolean;
  batteryPercent?: number;
  screen?: React.ReactNode;
  stipplePrefix: string;
  antennaGlow?: boolean;
  antennaColor?: string;
  showFloorShadow?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  frame,
  rotate = 0,
  opacity = 1,
  mood = 'happy',
  airplaneModeOn = false,
  showBatteryCutaway = false,
  batteryPercent = 82,
  screen,
  stipplePrefix,
  antennaGlow = false,
  antennaColor = '#FB923C',
  showFloorShadow = true,
}) => {
  const bob = Math.sin(frame * 0.085) * 5;
  const pct = Math.max(0, Math.min(100, Math.round(batteryPercent)));
  const batFill =
    pct <= 18 ? '#F43F5E' : pct <= 48 ? '#FACC15' : '#34D399';
  const batShade =
    pct <= 18 ? '#BE123C' : pct <= 48 ? '#CA8A04' : '#059669';
  const fillH = Math.round((pct / 100) * 184);

  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      {showFloorShadow ? (
        <ellipse cx={6} cy={286} rx={142} ry={20} fill="#070B2B" opacity={0.42} />
      ) : null}

      {/* Top antenna transmission beacon */}
      {antennaGlow ? (
        <g transform="translate(0, -284)">
          <circle cx={0} cy={0} r={22 + Math.sin(frame * 0.35) * 5} fill={antennaColor} opacity={0.32} />
          <circle cx={0} cy={0} r={11} fill="#FEF08A" />
        </g>
      ) : null}

      {/* Side hardware buttons */}
      <rect x={136} y={-130} width={11} height={64} rx={5.5} fill="#0F1746" />
      <rect x={-147} y={-148} width={11} height={48} rx={5.5} fill="#0F1746" />
      <rect x={-147} y={-84} width={11} height={48} rx={5.5} fill="#0F1746" />

      {/* 3D stepped chassis depth */}
      <rect x={-130} y={-262} width={274} height={536} rx={54} fill="#0B0E36" />

      {/* Cobalt-slate metallic frame */}
      <rect x={-138} y={-268} width={276} height={536} rx={54} fill="#1E2B6B" />
      <path
        d="M -84 -268 L 84 -268 A 54 54 0 0 1 138 -214 L 138 -196 A 54 54 0 0 0 84 -250 L -84 -250 A 54 54 0 0 0 -138 -196 L -138 -214 A 54 54 0 0 1 -84 -268 Z"
        fill="#4F6BD9"
        opacity={0.62}
      />
      <rect
        x={-138}
        y={-268}
        width={276}
        height={536}
        rx={54}
        fill={`url(#${stipplePrefix}StippleDark)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
      />

      {/* Recessed deep sapphire screen */}
      <rect x={-118} y={-242} width={236} height={484} rx={40} fill="#0C1742" />
      <path
        d="M -118 -202 A 40 40 0 0 1 -78 -242 L 42 -242 L -56 242 L -78 242 A 40 40 0 0 1 -118 202 Z"
        fill="#1E3A8A"
        opacity={0.32}
      />

      {/* Speaker notch */}
      <rect x={-38} y={-228} width={76} height={16} rx={8} fill="#070B26" />

      {screen ? (
        screen
      ) : showBatteryCutaway ? (
        <g>
          {/* Expressive cartoon face above the cutaway battery core */}
          <g transform="translate(0, -132) scale(0.86)">
            <KurzgesagtFace mood={mood} frame={frame} darkSurface />
          </g>

          {/* Cutaway chassis bay revealing the battery */}
          <rect x={-86} y={-52} width={172} height={246} rx={24} fill="#091130" stroke="#334185" strokeWidth={4} />
          {/* Battery terminal cap */}
          <rect x={-34} y={-66} width={68} height={16} rx={6} fill="#64748B" />
          {/* Empty inner well */}
          <rect x={-70} y={-36} width={140} height={192} rx={16} fill="#141E4A" />

          {/* Animated sloshing "like drinking water" liquid + fizz bubbles + drain vortex */}
          {fillH > 4 ? (
            <g>
              <defs>
                <clipPath id={`${stipplePrefix}BatWellClip`}>
                  <rect x={-66} y={-32} width={132} height={184} rx={12} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${stipplePrefix}BatWellClip)`}>
                {/* Sloshing sine-crest liquid body */}
                <path
                  d={`M -72 ${152 - fillH} Q -33 ${152 - fillH - Math.sin(frame * 0.28) * 10} 0 ${152 - fillH} T 72 ${152 - fillH} L 72 160 L -72 160 Z`}
                  fill={batFill}
                />
                {/* Hue-shifted right side shadow */}
                <rect
                  x={26}
                  y={152 - fillH - 8}
                  width={44}
                  height={fillH + 14}
                  fill={batShade}
                  opacity={0.55}
                />
                {/* Crisp white sloshing surface highlight ribbon */}
                <path
                  d={`M -66 ${152 - fillH + 3} Q -33 ${152 - fillH - Math.sin(frame * 0.28) * 10 + 3} 0 ${152 - fillH + 3} T 66 ${152 - fillH + 3}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={5}
                  opacity={0.55}
                />
                {/* Rising fizz bubbles & swirling drain funnel when actively draining */}
                {fillH > 22
                  ? [0, 1, 2, 3].map((b) => {
                      const prog = ((frame * 0.065 + b * 0.27) % 1 + 1) % 1;
                      const bx = -40 + b * 27 + Math.sin(frame * 0.18 + b) * 6;
                      const by = 146 - prog * Math.max(18, fillH - 14);
                      return (
                        <circle
                          key={`bbl-${b}`}
                          cx={bx}
                          cy={by}
                          r={4 + (b % 2) * 2.5}
                          fill="#FFFFFF"
                          opacity={0.48 * (1 - prog * 0.6)}
                        />
                      );
                    })
                  : null}
                {/* Bottom liquid drain vortex whirl */}
                <ellipse
                  cx={0}
                  cy={146}
                  rx={24 + Math.sin(frame * 0.5) * 6}
                  ry={5.5}
                  fill="#091130"
                  opacity={0.48}
                />
              </g>
            </g>
          ) : null}

          {/* Dripping energy droplets falling out the bottom of the battery cell when low/draining */}
          {pct > 2 && pct < 75 ? (
            <g>
              {[0, 1].map((dr) => {
                const prog = ((frame * 0.08 + dr * 0.5) % 1 + 1) % 1;
                const dy = 196 + prog * 48;
                return (
                  <path
                    key={`drip-${dr}`}
                    d={`M 0 ${dy - 10} Q 8 ${dy + 2} 0 ${dy + 10} Q -8 ${dy + 2} 0 ${dy - 10} Z`}
                    fill={batFill}
                    opacity={Math.sin(prog * Math.PI) * 0.9}
                  />
                );
              })}
            </g>
          ) : null}

          {/* Big readable Persian battery percentage */}
          <text
            x={0}
            y={186}
            textAnchor="middle"
            fill={pct <= 18 ? '#FDA4AF' : '#FFFFFF'}
            fontSize={46}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`${toPersianDigits(pct)}٪`}
          </text>
        </g>
      ) : (
        <g>
          {/* Minimal Airplane Mode toggle track at upper screen */}
          <g transform="translate(0, -148)">
            <rect
              x={-54}
              y={-22}
              width={108}
              height={44}
              rx={22}
              fill={airplaneModeOn ? '#10B981' : '#334175'}
            />
            <circle
              cx={airplaneModeOn ? 30 : -30}
              cy={0}
              r={17}
              fill={airplaneModeOn ? '#FEF08A' : '#FB7185'}
            />
            {/* Crisp mini airplane glyph */}
            <path
              d="M -4 -8 L 4 0 L -4 8 L -2 2 L -10 2 L -10 -2 L -2 -2 Z"
              fill="#0B1236"
              transform={`translate(${airplaneModeOn ? 30 : -30}, 0)`}
            />
          </g>

          {/* Expressive cartoon face */}
          <g transform="translate(0, 14)">
            <KurzgesagtFace mood={mood} frame={frame} scale={1.16} darkSurface />
          </g>

          {/* Home indicator */}
          <rect x={-44} y={214} width={88} height={8} rx={4} fill="#38BDF8" opacity={0.5} />
        </g>
      )}
    </g>
  );
};

/**
 * Stylized Geometric Kurzgesagt Airline Pilot with Aviator Cap, Captain Uniform,
 * and Chunky Cel-Shaded Aviation Headset + Boom Mic.
 */
export const KurzgesagtPilot: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  mood?: AirMood;
  staticShake?: number;
  stipplePrefix: string;
}> = ({
  x,
  y,
  scale = 1,
  frame,
  mood = 'focused',
  staticShake = 0,
  stipplePrefix,
}) => {
  const sx = staticShake > 0 ? Math.sin(frame * 3.4) * staticShake : 0;
  const sy = staticShake > 0 ? Math.cos(frame * 2.9) * staticShake * 0.6 : 0;
  const bob = Math.sin(frame * 0.06) * 3.5;

  return (
    <g transform={`translate(${x + sx} ${y + bob + sy}) scale(${scale})`}>
      {/* Captain shoulders & navy jacket */}
      <path
        d="M -126 178 C -126 112 -82 86 0 86 C 82 86 126 112 126 178 L 126 226 L -126 226 Z"
        fill="#172554"
      />
      <path
        d="M 10 86 C 84 88 126 114 126 178 L 126 226 L 34 226 L 34 94 Z"
        fill="#0F173D"
      />
      {/* Crisp white collar & navy tie */}
      <polygon points="-28,86 28,86 0,148" fill="#F8FAFC" />
      <polygon points="-9,102 9,102 14,168 0,186 -14,168" fill="#1E3A8A" />
      {/* Gold captain epaulettes (4 stripes) */}
      <rect x={-114} y={108} width={44} height={18} rx={5} fill="#0F173D" />
      <rect x={70} y={108} width={44} height={18} rx={5} fill="#0F173D" />
      {[0, 9, 18, 27].map((dx) => (
        <React.Fragment key={`ep-${dx}`}>
          <rect x={-108 + dx} y={110} width={5} height={14} rx={2} fill="#FACC15" />
          <rect x={76 + dx} y={110} width={5} height={14} rx={2} fill="#FACC15" />
        </React.Fragment>
      ))}

      {/* Neck */}
      <rect x={-24} y={58} width={48} height={38} rx={18} fill="#E7A97C" />
      <rect x={-24} y={58} width={48} height={16} rx={8} fill="#C98359" />

      {/* Headset headband arch behind cap */}
      <path
        d="M -88 -8 C -92 -98 92 -98 88 -8"
        fill="none"
        stroke="#334155"
        strokeWidth={14}
        strokeLinecap="round"
      />

      {/* Round Kurzgesagt head */}
      <circle cx={0} cy={-2} r={74} fill="#F7C59F" />
      {/* Hue-shifted warm peach-terracotta crescent shadow */}
      <path
        d="M 18 -72 A 74 74 0 0 1 18 70 A 62 74 0 0 0 18 -72 Z"
        fill="#DE996F"
        opacity={0.78}
      />
      <circle
        cx={0}
        cy={-2}
        r={74}
        fill={`url(#${stipplePrefix}StippleWarm)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
        opacity={0.35}
      />

      {/* Expressive cartoon face */}
      <g transform="translate(0, 8) scale(0.95)">
        <KurzgesagtFace mood={mood} frame={frame} darkSurface={false} />
      </g>

      {/* Captain aviator peaked cap */}
      <path d="M -82 -44 C -80 -106 80 -106 82 -44 Z" fill="#1E2F6E" />
      <path d="M -78 -44 L 78 -44 L 84 -32 L -84 -32 Z" fill="#0B1338" />
      {/* Gold cap band & wings emblem */}
      <rect x={-76} y={-50} width={152} height={8} rx={4} fill="#FACC15" />
      <polygon points="0,-78 24,-68 0,-60 -24,-68" fill="#FACC15" />
      <circle cx={0} cy={-68} r={6} fill="#FEF08A" />

      {/* Chunky aviation headset earcups */}
      <g transform="translate(-76, -2)">
        <rect x={-16} y={-32} width={28} height={64} rx={14} fill="#0F173D" />
        <rect x={-22} y={-24} width={20} height={48} rx={10} fill={staticShake > 0 ? '#F43F5E' : '#38BDF8'} />
        <rect x={-18} y={-16} width={6} height={32} rx={3} fill="#FFFFFF" opacity={0.45} />
      </g>
      <g transform="translate(76, -2)">
        <rect x={-12} y={-32} width={28} height={64} rx={14} fill="#0F173D" />
        <rect x={2} y={-24} width={20} height={48} rx={10} fill={staticShake > 0 ? '#F43F5E' : '#38BDF8'} />
      </g>

      {/* Curved boom microphone */}
      <path
        d="M -78 24 C -68 54 -34 52 -14 42"
        fill="none"
        stroke="#1E293B"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <ellipse cx={-10} cy={40} rx={11} ry={7.5} fill="#0F172A" />
    </g>
  );
};

/**
 * Sculpted Cel-Shaded Cellular Telecom Lattice Tower.
 */
export const CellTower: React.FC<{
  x: number;
  groundY: number;
  height: number;
  frame: number;
  active: boolean;
  overload?: number; // 0..1
}> = ({ x, groundY, height, frame, active, overload = 0 }) => {
  const topY = groundY - height;
  const baseHalf = height * 0.2;
  const topHalf = height * 0.055;
  const beaconColor = active ? (overload > 0.45 ? '#F43F5E' : '#FACC15') : '#38BDF8';
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35 + x * 0.05);

  return (
    <g>
      {/* Ground concrete pad */}
      <ellipse cx={x} cy={groundY + 4} rx={baseHalf * 1.45} ry={10} fill="#092138" opacity={0.55} />
      <rect x={x - baseHalf * 1.15} y={groundY - 8} width={baseHalf * 2.3} height={14} rx={5} fill="#334E73" />

      {/* Expanding active/overload rings at tower tip */}
      {active ? (
        <g>
          {[0, 1].map((ringIdx) => {
            const prog = ((frame * 0.045 + ringIdx * 0.5) % 1 + 1) % 1;
            const r = 18 + prog * (72 + overload * 48);
            return (
              <circle
                key={`tr-${x}-${ringIdx}`}
                cx={x}
                cy={topY - 8}
                r={r}
                fill="none"
                stroke={beaconColor}
                strokeWidth={5 * (1 - prog)}
                opacity={(1 - prog) * 0.85}
              />
            );
          })}
        </g>
      ) : null}

      {/* Lattice main steel legs */}
      <line
        x1={x - baseHalf}
        y1={groundY - 6}
        x2={x - topHalf}
        y2={topY}
        stroke="#CBD5E1"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <line
        x1={x + baseHalf}
        y1={groundY - 6}
        x2={x + topHalf}
        y2={topY}
        stroke="#94A3B8"
        strokeWidth={6}
        strokeLinecap="round"
      />

      {/* Lattice cross-braces */}
      {[0.2, 0.44, 0.68, 0.88].map((t, idx) => {
        const y1 = groundY - 6 - t * (height - 6);
        const y0 = groundY - 6 - Math.max(0, t - 0.22) * (height - 6);
        const w1 = baseHalf + (topHalf - baseHalf) * t;
        const w0 = baseHalf + (topHalf - baseHalf) * Math.max(0, t - 0.22);
        return (
          <g key={`tb-${x}-${idx}`} stroke="#94A3B8" strokeWidth={3.5} opacity={0.85}>
            <line x1={x - w1} y1={y1} x2={x + w1} y2={y1} />
            <line x1={x - w0} y1={y0} x2={x + w1} y2={y1} />
            <line x1={x + w0} y1={y0} x2={x - w1} y2={y1} />
          </g>
        );
      })}

      {/* Sector panel antennas */}
      <rect x={x - topHalf - 12} y={topY + 4} width={10} height={28} rx={4} fill="#E2E8F0" />
      <rect x={x + topHalf + 2} y={topY + 4} width={10} height={28} rx={4} fill="#CBD5E1" />

      {/* Top spire & status beacon */}
      <line x1={x} y1={topY} x2={x} y2={topY - 22} stroke="#E2E8F0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={topY - 22} r={10 + (active ? pulse * 5 : 0)} fill={beaconColor} opacity={0.3} />
      <circle cx={x} cy={topY - 22} r={7.5} fill={beaconColor} />
    </g>
  );
};

/**
 * Hilarious Bored Kurzgesagt Passenger peeking over the Safety Card with drooping eyelids.
 */
export const KurzgesagtBoredPassenger: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  stipplePrefix: string;
}> = ({ x, y, scale = 1, frame, stipplePrefix }) => {
  const sigh = Math.sin(frame * 0.05) * 4;
  return (
    <g transform={`translate(${x} ${y + sigh}) scale(${scale})`}>
      {/* Cozy travel hoodie shoulders */}
      <path d="M -88 106 C -88 58 -54 42 0 42 C 54 42 88 58 88 106 Z" fill="#0E7490" />
      <path d="M -52 48 Q 0 72 52 48" fill="none" stroke="#22D3EE" strokeWidth={12} strokeLinecap="round" opacity={0.65} />
      {/* Round Kurzgesagt head */}
      <circle cx={0} cy={-6} r={58} fill="#F7C59F" />
      <path d="M 14 -62 A 58 58 0 0 1 14 50 A 48 58 0 0 0 14 -62 Z" fill="#DE996F" opacity={0.75} />
      <circle
        cx={0}
        cy={-6}
        r={58}
        fill={`url(#${stipplePrefix}StippleWarm)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
        opacity={0.28}
      />
      {/* Stylized hair swoop */}
      <path d="M -56 -24 C -54 -76 54 -76 56 -24 C 34 -42 -26 -42 -56 -24 Z" fill="#1E1B4B" />
      {/* Deadpan bored cartoon face */}
      <g transform="translate(0, 4) scale(0.84)">
        <KurzgesagtFace mood="bored" frame={frame} darkSurface={false} />
      </g>
    </g>
  );
};
