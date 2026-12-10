import React from 'react';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';

export type KurzgesagtMood =
  | 'happy'
  | 'curious'
  | 'focused'
  | 'proud'
  | 'shouting'
  | 'panicked'
  | 'dizzy';

/**
 * Authentic Kurzgesagt minimalist expressive face:
 * Circular eyes with specular catchlights, deterministic blinking, soft rosy cheeks,
 * and expressive comedic moods — zero stick limbs, zero sticker borders.
 */
export const KurzgesagtFace: React.FC<{
  mood: KurzgesagtMood;
  frame: number;
  scale?: number;
  darkSurface?: boolean;
}> = ({ mood, frame, scale = 1, darkSurface = false }) => {
  const blinkCycle = frame % 92;
  const isBlink =
    (mood === 'happy' || mood === 'curious' || mood === 'focused' || mood === 'proud') &&
    blinkCycle >= 86 &&
    blinkCycle <= 90;

  const eyeFill = darkSurface ? '#FFFFFF' : '#13103D';
  const pupilFill = darkSurface ? '#13103D' : '#FFFFFF';
  const cheekFill = mood === 'panicked' || mood === 'dizzy' ? '#FB7185' : '#F472B6';

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={-38} cy={16} rx={11} ry={6.5} fill={cheekFill} opacity={0.44} />
      <ellipse cx={38} cy={16} rx={11} ry={6.5} fill={cheekFill} opacity={0.44} />

      {mood === 'dizzy' ? (
        <g>
          {[-24, 24].map((ex, idx) => (
            <g key={`dz-${idx}`} transform={`translate(${ex}, -4) rotate(${frame * (idx === 0 ? 12 : -12)})`}>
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
      ) : mood === 'shouting' ? (
        <g>
          <ellipse cx={0} cy={22} rx={15} ry={17 + Math.sin(frame * 0.45) * 3} fill="#1E1046" />
          <ellipse cx={0} cy={30} rx={9} ry={5.5} fill="#FB7185" />
        </g>
      ) : mood === 'curious' ? (
        <circle cx={0} cy={20} r={6.5} fill="none" stroke={eyeFill} strokeWidth={4.6} />
      ) : mood === 'focused' ? (
        <line x1={-12} y1={18} x2={12} y2={18} stroke={eyeFill} strokeWidth={4.6} strokeLinecap="round" />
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
 * Studio Kurzgesagt Cel-Shaded Smartphone (Zero white sticker outlines, zero stick arms!).
 * Features layered bevel chassis, hue-shifted shadow band, directional stipple mask,
 * crisp specular glass reflection, and either expressive face or live custom screen content.
 */
export const KurzgesagtPhone: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  rotate?: number;
  opacity?: number;
  mood?: KurzgesagtMood;
  screen?: React.ReactNode;
  stipplePrefix: string;
  antennaGlow?: boolean;
  showFloorShadow?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  frame,
  rotate = 0,
  opacity = 1,
  mood = 'happy',
  screen,
  stipplePrefix,
  antennaGlow = false,
  showFloorShadow = true,
}) => {
  const bob = Math.sin(frame * 0.085) * 6;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      {showFloorShadow ? (
        <ellipse cx={6} cy={292} rx={152} ry={22} fill="#080828" opacity={0.42} />
      ) : null}

      {/* Optional top Bluetooth antenna pulse node */}
      {antennaGlow ? (
        <g transform="translate(0, -286)">
          <circle cx={0} cy={0} r={22 + Math.sin(frame * 0.25) * 4} fill="#38BDF8" opacity={0.28} />
          <circle cx={0} cy={0} r={11} fill="#FEF08A" />
        </g>
      ) : null}

      {/* Side hardware buttons */}
      <rect x={136} y={-130} width={11} height={64} rx={5.5} fill="#0F1746" />
      <rect x={-147} y={-148} width={11} height={48} rx={5.5} fill="#0F1746" />
      <rect x={-147} y={-84} width={11} height={48} rx={5.5} fill="#0F1746" />

      {/* 3D stepped chassis depth offset (hue-shifted deep midnight indigo) */}
      <rect x={-130} y={-262} width={274} height={536} rx={54} fill="#0B0E36" />

      {/* Primary cobalt-slate metallic body */}
      <rect x={-138} y={-268} width={276} height={536} rx={54} fill="#1E2B6B" />
      {/* Top-left bright specular bevel */}
      <path d="M -84 -268 L 84 -268 A 54 54 0 0 1 138 -214 L 138 -196 A 54 54 0 0 0 84 -250 L -84 -250 A 54 54 0 0 0 -138 -196 L -138 -214 A 54 54 0 0 1 -84 -268 Z" fill="#4F6BD9" opacity={0.62} />
      {/* Directional shadow stipple on lower-right bevel */}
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
      {/* Subtle geometric top-half glass gradient sheen (flat stepped polygon, no airbrush) */}
      <path d="M -118 -202 A 40 40 0 0 1 -78 -242 L 42 -242 L -56 242 L -78 242 A 40 40 0 0 1 -118 202 Z" fill="#1E3A8A" opacity={0.34} />
      <path d="M -86 -242 L -28 -242 L -118 46 L -118 -144 Z" fill="#38BDF8" opacity={0.14} />

      {/* Dynamic Island / speaker notch */}
      <rect x={-40} y={-228} width={80} height={18} rx={9} fill="#070B26" />
      <circle cx={22} cy={-219} r={4.5} fill="#38BDF8" opacity={0.75} />

      {/* Screen contents or Kurzgesagt Face */}
      {screen ? (
        screen
      ) : (
        <g>
          {/* Bluetooth micro-emblem at upper screen */}
          <g transform="translate(0, -142) scale(0.75)" opacity={0.85}>
            <circle cx={0} cy={0} r={34} fill="#1D4ED8" />
            <path d="M -10 -14 L 12 6 L -1 18 L -1 -18 L 12 -6 L -10 14" fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform="translate(0, 12)">
            <KurzgesagtFace mood={mood} frame={frame} scale={1.18} darkSurface />
          </g>
          {/* Crisp bottom home indicator pill */}
          <rect x={-44} y={216} width={88} height={8} rx={4} fill="#38BDF8" opacity={0.55} />
        </g>
      )}
    </g>
  );
};

/**
 * Studio Kurzgesagt Sculpted Wireless Earbud (Zero white sticker outlines, zero stick arms!).
 * Rich multi-tone flat cel shading, directional stipple mask, gold charging strip,
 * acoustic mesh grille, and optional expressive face.
 */
export const KurzgesagtEarbud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  rotate?: number;
  opacity?: number;
  mood?: KurzgesagtMood;
  bodyMain?: string;
  bodyShade?: string;
  accent?: string;
  stipplePrefix: string;
  flip?: boolean;
  hideFace?: boolean;
  showFloorShadow?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  frame,
  rotate = 0,
  opacity = 1,
  mood = 'happy',
  bodyMain = '#F0F9FF',
  bodyShade = '#BAE6FD',
  accent = '#06B6D4',
  stipplePrefix,
  flip = false,
  hideFace = false,
  showFloorShadow = true,
}) => {
  const bob = Math.cos(frame * 0.1) * 7;
  const dir = flip ? -1 : 1;

  return (
    <g
      transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${scale * dir} ${scale})`}
      opacity={opacity}
    >
      {showFloorShadow ? (
        <ellipse cx={22} cy={246} rx={114} ry={20} fill="#080828" opacity={0.38} />
      ) : null}

      {/* Ergonomic sculpted stem */}
      <rect x={32} y={-24} width={76} height={246} rx={38} fill={bodyMain} />
      {/* Hue-shifted right crescent shadow on stem */}
      <path d="M 74 -24 A 38 38 0 0 1 108 14 L 108 184 A 38 38 0 0 1 70 222 L 66 222 A 34 34 0 0 0 86 186 L 86 14 A 34 34 0 0 0 74 -24 Z" fill={bodyShade} />
      {/* Directional stipple along stem shadow */}
      <rect
        x={32}
        y={-24}
        width={76}
        height={246}
        rx={38}
        fill={`url(#${stipplePrefix}StippleCyan)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
      />
      {/* Touch-sensor groove & metallic gold charging contact cap */}
      <rect x={46} y={42} width={16} height={58} rx={8} fill={accent} opacity={0.78} />
      <rect x={42} y={194} width={56} height={16} rx={8} fill="#FACC15" />
      <rect x={42} y={204} width={56} height={6} rx={3} fill="#D97706" />

      {/* Sculpted silicone acoustic nozzle (left side) */}
      <ellipse cx={-124} cy={-86} rx={34} ry={56} fill={bodyShade} />
      <ellipse cx={-136} cy={-86} rx={22} ry={40} fill="#1E2B6B" />
      <ellipse cx={-138} cy={-86} rx={13} ry={26} fill="#0C1438" />

      {/* Main acoustic bulb head */}
      <circle cx={-12} cy={-80} r={126} fill={bodyMain} />
      {/* Stepped flat crescent shadow along lower-right of head */}
      <path
        d="M -108 -10 A 126 126 0 0 0 112 -98 A 118 118 0 0 1 -108 -10 Z"
        fill={bodyShade}
        opacity={0.95}
      />
      {/* Directional stipple mask concentrated strictly on shadow side */}
      <circle
        cx={-12}
        cy={-80}
        r={126}
        fill={`url(#${stipplePrefix}StippleCyan)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
      />
      {/* Crisp top-left Kurzgesagt specular arc highlight */}
      <path
        d="M -92 -148 A 98 98 0 0 1 18 -182"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={14}
        strokeLinecap="round"
        opacity={0.92}
      />
      {/* Acoustic vent accent dot */}
      <rect x={28} y={-146} width={38} height={15} rx={7.5} fill={accent} transform="rotate(28 47 -138)" />

      {/* Expressive face (flipped back horizontally if earbud is flipped so mouth/highlights stay clean) */}
      {!hideFace ? (
        <g transform={`translate(-14, -76) scale(${dir} 1)`}>
          <KurzgesagtFace mood={mood} frame={frame} scale={1.06} darkSurface={false} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Clean Stepped Concentric Kurzgesagt Radio Arcs (drawn BEHIND characters or outward from antenna!).
 */
export const KurzgesagtRadioArcs: React.FC<{
  x: number;
  y: number;
  frame: number;
  color?: string;
  secondary?: string;
  maxR?: number;
  direction?: 'all' | 'right' | 'left';
  opacity?: number;
}> = ({
  x,
  y,
  frame,
  color = '#38BDF8',
  secondary = '#FEF08A',
  maxR = 280,
  direction = 'all',
  opacity = 1,
}) => (
  <g transform={`translate(${x}, ${y})`} opacity={opacity}>
    {[0, 1, 2, 3].map((i) => {
      const p = ((frame * 1.45 + i * 26) % 104) / 104;
      const r = 54 + p * maxR;
      const alpha = Math.sin(p * Math.PI) * 0.9;
      const sw = Math.max(4, 14 - p * 8);
      const stroke = i % 2 === 0 ? color : secondary;

      if (direction === 'right') {
        const a1 = -0.68;
        const a2 = 0.68;
        return (
          <path
            key={`ra-${i}`}
            d={`M ${Math.cos(a1) * r} ${Math.sin(a1) * r} A ${r} ${r} 0 0 1 ${Math.cos(a2) * r} ${Math.sin(a2) * r}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            opacity={alpha}
          />
        );
      }

      if (direction === 'left') {
        const a1 = Math.PI - 0.68;
        const a2 = Math.PI + 0.68;
        return (
          <path
            key={`la-${i}`}
            d={`M ${Math.cos(a1) * r} ${Math.sin(a1) * r} A ${r} ${r} 0 0 1 ${Math.cos(a2) * r} ${Math.sin(a2) * r}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            opacity={alpha}
          />
        );
      }

      return (
        <circle
          key={`ca-${i}`}
          cx={0}
          cy={0}
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth={sw}
          strokeDasharray="24 22"
          strokeLinecap="round"
          opacity={alpha * 0.85}
        />
      );
    })}
  </g>
);

/**
 * Geometric Cel-Shaded Kurzgesagt Golden Padlock (Zero white sticker borders!).
 */
export const KurzgesagtPadlock: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  locked?: boolean;
}> = ({ x, y, scale = 1, frame, locked = true }) => {
  const bob = Math.sin(frame * 0.1) * 5;
  const shackleLift = locked ? 0 : -24;
  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale})`}>
      {/* Stepped outer medallion halo */}
      <circle cx={0} cy={4} r={112} fill="#FACC15" opacity={0.18} />
      <circle cx={0} cy={4} r={88} fill="#1E104E" />
      <circle cx={0} cy={4} r={88} fill="none" stroke="#FACC15" strokeWidth={7} />

      {/* Shackle */}
      <path
        d={`M -30 ${-6 + shackleLift} L -30 ${-32 + shackleLift} A 30 30 0 0 1 30 ${-32 + shackleLift} L 30 ${-6 + shackleLift}`}
        fill="none"
        stroke="#FEF08A"
        strokeWidth={16}
        strokeLinecap="round"
      />
      <path
        d={`M -30 ${-6 + shackleLift} L -30 ${-32 + shackleLift} A 30 30 0 0 1 30 ${-32 + shackleLift} L 30 ${-6 + shackleLift}`}
        fill="none"
        stroke="#D97706"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.45}
      />

      {/* Lock body with stepped cel shadow */}
      <rect x={-48} y={-10} width={96} height={74} rx={18} fill="#FACC15" />
      <path d="M 10 -10 L 30 -10 A 18 18 0 0 1 48 8 L 48 46 A 18 18 0 0 1 30 64 L 10 64 Z" fill="#F59E0B" />
      <rect x={-38} y={-2} width={22} height={10} rx={5} fill="#FEF9C3" />

      {/* Keyhole */}
      <circle cx={0} cy={20} r={11} fill="#1E104E" />
      <rect x={-5.5} y={24} width={11} height={22} rx={5.5} fill="#1E104E" />
    </g>
  );
};

/**
 * Geometric Cel-Shaded Half-Key / Full-Key for Scene 5 Cryptographic Handshake!
 */
export const KurzgesagtKeyHalf: React.FC<{
  x: number;
  y: number;
  side: 'left' | 'right';
  scale?: number;
  color?: string;
  shade?: string;
}> = ({ x, y, side, scale = 1, color = '#FACC15', shade = '#D97706' }) => {
  const dir = side === 'left' ? 1 : -1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * dir} ${scale})`}>
      {/* Bow ring */}
      <circle cx={-66} cy={0} r={34} fill={color} />
      <circle cx={-66} cy={0} r={15} fill="#220E58" />
      {/* Shaft */}
      <rect x={-36} y={-11} width={104} height={22} rx={8} fill={color} />
      <rect x={-36} y={2} width={104} height={9} rx={4} fill={shade} />
      {/* Key notches */}
      <rect x={16} y={10} width={14} height={22} rx={5} fill={color} />
      <rect x={42} y={10} width={14} height={16} rx={5} fill={shade} />
      {/* Specular gleam */}
      <rect x={-26} y={-8} width={54} height={5} rx={2.5} fill="#FEF9C3" opacity={0.85} />
    </g>
  );
};

/**
 * Clean Editorial Persian Headline positioned strictly inside the top safe zone (x=520)
 * with hard hue-shifted Kurzgesagt drop shadow and zero overlapping clouds/dots.
 */
export const KurzgesagtHeadline: React.FC<{
  x?: number;
  y?: number;
  text: string;
  subText?: string;
  size?: number;
  color?: string;
  shadowColor?: string;
  scale?: number;
  opacity?: number;
}> = ({
  x = 520,
  y = 350,
  text,
  subText,
  size = 76,
  color = '#FFFFFF',
  shadowColor = 'rgba(11, 10, 44, 0.94)',
  scale = 1,
  opacity = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily={DEFAULT_FONT_FAMILY}
      fontSize={size}
      fontWeight={900}
      fill={color}
      direction="rtl"
      style={{ filter: `drop-shadow(0 6px 0 ${shadowColor})` }}
    >
      {text}
    </text>
    {subText ? (
      <text
        x={0}
        y={60}
        textAnchor="middle"
        fontFamily={DEFAULT_FONT_FAMILY}
        fontSize={36}
        fontWeight={800}
        fill="#BAE6FD"
        direction="rtl"
        style={{ filter: `drop-shadow(0 4px 0 ${shadowColor})` }}
      >
        {subText}
      </text>
    ) : null}
  </g>
);

/**
 * Crisp Flat Geometric Bluetooth Emblem Badge.
 */
export const BluetoothEmblem: React.FC<{
  x: number;
  y: number;
  r?: number;
  frame: number;
}> = ({ x, y, r = 82, frame }) => (
  <g transform={`translate(${x}, ${y})`}>
    <g transform={`rotate(${frame * 0.9})`}>
      <circle cx={0} cy={0} r={r + 22} fill="none" stroke="#FEF08A" strokeWidth={5} strokeDasharray="24 18" opacity={0.85} />
    </g>
    <circle cx={0} cy={0} r={r} fill="#1D4ED8" />
    <path d={`M ${-r * 0.5} ${r * 0.65} A ${r} ${r} 0 0 0 ${r * 0.85} ${-r * 0.45} A ${r * 0.92} ${r * 0.92} 0 0 1 ${-r * 0.5} ${r * 0.65} Z`} fill="#1E3A8A" />
    <path
      d={`M ${-r * 0.28} ${-r * 0.28} L ${r * 0.3} ${r * 0.24} L ${-r * 0.02} ${r * 0.5} L ${-r * 0.02} ${-r * 0.5} L ${r * 0.3} ${-r * 0.24} L ${-r * 0.28} ${r * 0.28}`}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={r * 0.14}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

/**
 * Isolated LTR Technical Tag (e.g., `2.4 GHz`, `10 m`, `ID: 4A:9F`) with safe Bidi hygiene.
 */
export const LtrTechTag: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  bg?: string;
  size?: number;
  width?: number;
}> = ({ x, y, text, color = '#FEF08A', bg = '#0C1742', size = 28, width }) => {
  const pillW = width ?? Math.max(196, Math.round(text.length * size * 0.68 + 52));
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-pillW / 2} y={-27} width={pillW} height={54} rx={18} fill={bg} opacity={0.94} />
      <text
        x={0}
        y={9}
        textAnchor="middle"
        fontFamily={DEFAULT_MONO_FAMILY}
        fontSize={size}
        fontWeight={800}
        fill={color}
        direction="ltr"
        unicodeBidi="isolate"
      >
        {text}
      </text>
    </g>
  );
};
