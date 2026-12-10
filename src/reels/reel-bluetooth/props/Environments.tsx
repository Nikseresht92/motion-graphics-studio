import React from 'react';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';

export type HumanVariant = 'hero' | 'neighborA' | 'neighborB' | 'walker';

const HUMAN_STYLES: Record<
  HumanVariant,
  {
    skin: string;
    skinShade: string;
    hair: string;
    hairHighlight: string;
    shirt: string;
    shirtShade: string;
    collar: string;
    earbud: string;
    earbudGlow: string;
  }
> = {
  hero: {
    skin: '#FDBA74',
    skinShade: '#EA580C',
    hair: '#1E1B4B',
    hairHighlight: '#4338CA',
    shirt: '#0EA5E9',
    shirtShade: '#0369A1',
    collar: '#FEF08A',
    earbud: '#F0F9FF',
    earbudGlow: '#38BDF8',
  },
  neighborA: {
    skin: '#FCD34D',
    skinShade: '#D97706',
    hair: '#4C1D95',
    hairHighlight: '#7C3AED',
    shirt: '#BE185D',
    shirtShade: '#831843',
    collar: '#FBCFE8',
    earbud: '#FBCFE8',
    earbudGlow: '#F43F5E',
  },
  neighborB: {
    skin: '#FDE68A',
    skinShade: '#CA8A04',
    hair: '#134E4A',
    hairHighlight: '#0F766E',
    shirt: '#6D28D9',
    shirtShade: '#4C1D95',
    collar: '#DDD6FE',
    earbud: '#DDD6FE',
    earbudGlow: '#A855F7',
  },
  walker: {
    skin: '#FDBA74',
    skinShade: '#EA580C',
    hair: '#0F172A',
    hairHighlight: '#334155',
    shirt: '#14B8A6',
    shirtShade: '#0F766E',
    collar: '#FEF08A',
    earbud: '#F0F9FF',
    earbudGlow: '#22D3EE',
  },
};

/**
 * Stylized Flat Cel-Shaded Kurzgesagt Geometric Human (Zero white outlines, zero stick arms!).
 * Clean spherical head, crescent cel-shading, rounded capsule shoulders/torso,
 * expressive minimalist eyes with deterministic blinking, and glowing in-ear Bluetooth bud.
 */
export const KurzgesagtHuman: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  variant?: HumanVariant;
  facing?: 'left' | 'right';
  holdingPhone?: boolean;
  showEarbudPulse?: boolean;
  opacity?: number;
  mood?: 'happy' | 'curious' | 'focused' | 'panicked';
  stipplePrefix: string;
}> = ({
  x,
  y,
  scale = 1,
  frame,
  variant = 'hero',
  facing = 'right',
  holdingPhone = false,
  showEarbudPulse = false,
  opacity = 1,
  mood = 'happy',
  stipplePrefix,
}) => {
  const s = HUMAN_STYLES[variant];
  const dir = facing === 'left' ? -1 : 1;
  const breathe = Math.sin(frame * 0.08 + x * 0.01) * 3.5;
  const blink = (frame + Math.round(x)) % 104 >= 98;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale * dir}, ${scale})`} opacity={opacity}>
      {/* Capsule Torso / Shoulders */}
      <path
        d="M -78 168 L -78 86 A 78 66 0 0 1 78 86 L 78 168 Z"
        fill={s.shirt}
      />
      {/* Hue-shifted crescent cel shadow on back side of torso */}
      <path
        d="M -78 168 L -78 86 A 78 66 0 0 1 -6 21 C -34 52 -38 118 -26 168 Z"
        fill={s.shirtShade}
      />
      <path
        d="M -78 168 L -78 86 A 78 66 0 0 1 78 86 L 78 168 Z"
        fill={`url(#${stipplePrefix}StippleDark)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
        opacity={0.55}
      />
      {/* Crisp collar accent */}
      <path d="M -26 24 Q 0 50 26 24 L 18 16 Q 0 34 -18 16 Z" fill={s.collar} />

      {/* Neck */}
      <rect x={-18} y={-2} width={36} height={36} rx={14} fill={s.skinShade} />

      {/* Spherical Kurzgesagt Head */}
      <circle cx={0} cy={-44} r={54} fill={s.skin} />
      {/* Hue-shifted crescent shadow on left/back of face */}
      <path
        d="M -48 -18 A 54 54 0 0 1 -16 -96 A 50 50 0 0 0 -10 8 A 54 54 0 0 1 -48 -18 Z"
        fill={s.skinShade}
        opacity={0.45}
      />

      {/* Fuller stylized geometric Kurzgesagt hair silhouette per variant */}
      {variant === 'neighborA' ? (
        <g>
          <circle cx={-48} cy={-64} r={22} fill={s.hair} />
          <path
            d="M -56 -40 A 56 56 0 0 1 50 -62 C 36 -58 14 -64 -6 -76 C -26 -60 -42 -48 -56 -40 Z"
            fill={s.hair}
          />
          <path
            d="M -38 -82 A 42 42 0 0 1 20 -92"
            fill="none"
            stroke={s.hairHighlight}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.78}
          />
        </g>
      ) : variant === 'neighborB' ? (
        <g>
          <path
            d="M -56 -36 A 56 56 0 0 1 54 -56 C 46 -72 30 -66 20 -72 C 8 -82 -10 -70 -24 -74 C -40 -66 -48 -50 -56 -36 Z"
            fill={s.hair}
          />
          <circle cx={-12} cy={-98} r={16} fill={s.hair} />
          <circle cx={14} cy={-94} r={14} fill={s.hair} />
          <circle cx={-34} cy={-86} r={15} fill={s.hair} />
          <path
            d="M -32 -90 A 38 38 0 0 1 14 -96"
            fill="none"
            stroke={s.hairHighlight}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
      ) : (
        <g>
          <path
            d="M -56 -34 A 56 56 0 0 1 54 -54 C 46 -68 28 -74 10 -68 C -10 -62 -28 -70 -44 -52 C -50 -45 -54 -40 -56 -34 Z"
            fill={s.hair}
          />
          <path
            d="M -46 -74 C -36 -104 10 -114 44 -90 C 56 -80 58 -64 52 -54 C 34 -68 4 -74 -22 -66 C -34 -62 -42 -66 -46 -74 Z"
            fill={s.hair}
          />
          <path
            d="M -32 -88 C -8 -100 22 -98 38 -84"
            fill="none"
            stroke={s.hairHighlight}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.78}
          />
        </g>
      )}

      {/* Ear + Glowing Wireless Earbud */}
      <circle cx={-48} cy={-40} r={14} fill={s.skin} />
      <circle cx={-48} cy={-40} r={8} fill={s.skinShade} opacity={0.45} />

      {showEarbudPulse ? (
        <g transform="translate(-44, -40)">
          <circle
            cx={0}
            cy={0}
            r={22 + Math.sin(frame * 0.22) * 6}
            fill="none"
            stroke={s.earbudGlow}
            strokeWidth={4}
            opacity={0.65}
          />
          <circle cx={0} cy={0} r={34 + Math.sin(frame * 0.22) * 8} fill={s.earbudGlow} opacity={0.18} />
        </g>
      ) : null}
      {/* Tiny detailed earbud nestled in ear */}
      <g transform="translate(-44, -40)">
        <circle cx={0} cy={0} r={10} fill={s.earbud} />
        <rect x={-3} y={2} width={6} height={18} rx={3} fill={s.earbud} />
        <circle cx={0} cy={0} r={3.5} fill={s.earbudGlow} />
      </g>

      {/* Expressive Face (facing forward/right) */}
      <g transform="translate(18, -42)">
        {/* Rosy cheek */}
        <ellipse cx={-12} cy={12} rx={8} ry={4.5} fill="#FB7185" opacity={0.42} />
        {blink ? (
          <g>
            <line x1={-14} y1={-4} x2={-2} y2={-4} stroke="#1E1B4B" strokeWidth={3.8} strokeLinecap="round" />
            <line x1={12} y1={-4} x2={24} y2={-4} stroke="#1E1B4B" strokeWidth={3.8} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx={-8} cy={-5} r={5.8} fill="#1E1B4B" />
            <circle cx={-10} cy={-7} r={2} fill="#FFFFFF" />
            <circle cx={18} cy={-5} r={5.8} fill="#1E1B4B" />
            <circle cx={16} cy={-7} r={2} fill="#FFFFFF" />
          </g>
        )}
        {mood === 'happy' ? (
          <path d="M -2 10 Q 6 19 14 10" fill="none" stroke="#1E1B4B" strokeWidth={3.5} strokeLinecap="round" />
        ) : mood === 'curious' ? (
          <circle cx={6} cy={13} r={4.2} fill="none" stroke="#1E1B4B" strokeWidth={3.2} />
        ) : mood === 'panicked' ? (
          <path d="M -4 16 Q 6 8 16 16" fill="none" stroke="#BE123C" strokeWidth={3.5} strokeLinecap="round" />
        ) : (
          <line x1={-2} y1={12} x2={12} y2={12} stroke="#1E1B4B" strokeWidth={3.4} strokeLinecap="round" />
        )}
      </g>

      {/* Optional foreground arm holding glowing smartphone */}
      {holdingPhone ? (
        <g transform="translate(36, 98)">
          <path
            d="M -26 -24 Q 18 14 58 -12"
            fill="none"
            stroke={s.shirt}
            strokeWidth={28}
            strokeLinecap="round"
          />
          <circle cx={64} cy={-16} r={14} fill={s.skin} />
          {/* Tilted miniature smartphone with glowing cyan screen */}
          <g transform="translate(78, -42) rotate(18)">
            <rect x={-18} y={-34} width={36} height={68} rx={9} fill="#0F1746" />
            <rect x={-14} y={-28} width={28} height={56} rx={6} fill="#38BDF8" />
            <rect x={-10} y={-22} width={20} height={14} rx={3} fill="#FEF08A" opacity={0.85} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Full-Bleed Kurzgesagt Twilight Metro / Café Interior for Scene 1!
 * Arched twilight skyline windows, overhead commuter hand-rails, warm geometric bench,
 * and glowing ambient city towers outside — zero sterile empty gradient void.
 */
export const KurzgesagtMetroInterior: React.FC<{ frame: number }> = ({ frame }) => {
  const trainScroll = (frame * 1.8) % 540;
  return (
    <g>
      {/* Interior upper cab wall */}
      <rect x={-40} y={470} width={1160} height={870} fill="#141E54" />
      {/* Subtle architectural trim stripes */}
      <rect x={-40} y={470} width={1160} height={24} fill="#1E3A8A" />
      <rect x={-40} y={494} width={1160} height={8} fill="#38BDF8" opacity={0.45} />

      {/* Three Wide Arched Twilight Metro Windows showing passing glowing skyline */}
      {[120, 440, 760].map((wx, idx) => (
        <g key={`mwin-${idx}`}>
          {/* Window frame recess */}
          <rect x={wx - 10} y={538} width={276} height={368} rx={48} fill="#0A1033" />
          <clipPath id={`btMetroWinClip${idx}`}>
            <rect x={wx} y={548} width={256} height={348} rx={40} />
          </clipPath>
          <g clipPath={`url(#btMetroWinClip${idx})`}>
            {/* Twilight night sky inside window */}
            <rect x={wx} y={548} width={256} height={348} fill="#0E2058" />
            <rect x={wx} y={720} width={256} height={176} fill="#164E63" opacity={0.55} />
            {/* Passing silhouetted Kurzgesagt skyline towers */}
            {[0, 1, 2, 3, 4].map((b) => {
              const bx = wx - 80 + (((b * 115 - trainScroll + idx * 140) % 540) + 540) % 540 - 110;
              const bh = 110 + ((b * 47 + idx * 31) % 130);
              return (
                <g key={`mb-${idx}-${b}`}>
                  <rect x={bx} y={896 - bh} width={76} height={bh + 12} rx={6} fill="#091236" />
                  <rect x={bx + 14} y={914 - bh} width={48} height={10} rx={5} fill="#FACC15" opacity={0.58} />
                  <rect x={bx + 14} y={938 - bh} width={32} height={10} rx={5} fill="#38BDF8" opacity={0.45} />
                </g>
              );
            })}
            {/* Diagonal flat glass specular reflection */}
            <polygon points={`${wx + 24},548 ${wx + 78},548 ${wx},770 ${wx},680`} fill="#7DD3FC" opacity={0.14} />
          </g>
        </g>
      ))}

      {/* Overhead horizontal stainless handrail + gently swaying grab handles */}
      <rect x={-40} y={526} width={1160} height={14} fill="#64748B" />
      <rect x={-40} y={526} width={1160} height={5} fill="#CBD5E1" opacity={0.7} />
      {[210, 520, 830].map((hx, i) => {
        const sway = Math.sin(frame * 0.08 + i * 1.4) * 5;
        return (
          <g key={`strap-${i}`} transform={`translate(${hx}, 534) rotate(${sway})`}>
            <rect x={-5} y={0} width={10} height={46} rx={5} fill="#334155" />
            <circle cx={0} cy={62} r={20} fill="none" stroke="#FACC15" strokeWidth={8} />
          </g>
        );
      })}

      {/* Warm geometric metro bench seat & floor platform */}
      <rect x={-40} y={1148} width={1160} height={44} rx={16} fill="#1E2B6B" />
      <rect x={-40} y={1148} width={1160} height={14} rx={7} fill="#38BDF8" opacity={0.35} />
      <rect x={-40} y={1192} width={1160} height={152} fill="#0F1746" />
      {/* Floor shadow & platform deck */}
      <rect x={-40} y={1340} width={1160} height={580} fill="#0A1136" />
      <rect x={-40} y={1340} width={1160} height={10} fill="#38BDF8" opacity={0.55} />
    </g>
  );
};

/**
 * Illustrated Kurzgesagt Jammer Appliances for Scene 7 Spectrum Lanes!
 * Replaces bare text bars with authentic cel-shaded Wi-Fi Router, Microwave, and Neighbor Speaker.
 */
export const KurzgesagtJammerAppliance: React.FC<{
  kind: 'wifi' | 'microwave' | 'neighbor';
  x: number;
  y: number;
  frame: number;
}> = ({ kind, x, y, frame }) => {
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.26);

  if (kind === 'wifi') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Dual angled antennas */}
        <line x1={-22} y1={-12} x2={-32} y2={-42} stroke="#FDA4AF" strokeWidth={6} strokeLinecap="round" />
        <line x1={22} y1={-12} x2={32} y2={-42} stroke="#FDA4AF" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-32} cy={-44} r={5} fill="#FEF08A" opacity={pulse} />
        <circle cx={32} cy={-44} r={5} fill="#FEF08A" opacity={pulse} />
        {/* Router chassis */}
        <rect x={-38} y={-16} width={76} height={32} rx={10} fill="#E11D48" />
        <rect x={-38} y={4} width={76} height={12} rx={6} fill="#9F1239" />
        {/* Blinking LEDs */}
        <circle cx={-20} cy={-2} r={4} fill="#FEF08A" opacity={pulse} />
        <circle cx={-6} cy={-2} r={4} fill="#34D399" />
        <circle cx={8} cy={-2} r={4} fill="#FDA4AF" />
        <rect x={18} y={-6} width={12} height={8} rx={4} fill="#4C0519" />
      </g>
    );
  }

  if (kind === 'microwave') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Microwave body */}
        <rect x={-42} y={-26} width={84} height={52} rx={10} fill="#EA580C" />
        <rect x={-42} y={14} width={84} height={12} rx={5} fill="#9A3412" />
        {/* Glowing cooking window */}
        <rect x={-34} y={-18} width={48} height={34} rx={6} fill="#431407" />
        <rect x={-30} y={-14} width={40} height={26} rx={4} fill="#FACC15" opacity={0.45 + pulse * 0.45} />
        {/* Internal wavy radiation lines */}
        <path d="M -22 0 Q -16 -8 -10 0 Q -4 8 2 0" fill="none" stroke="#FFF7ED" strokeWidth={3} strokeLinecap="round" />
        {/* Control dial + keypad */}
        <circle cx={27} cy={-8} r={7} fill="#FED7AA" />
        <circle cx={27} cy={-8} r={2.5} fill="#9A3412" />
        <rect x={21} y={4} width={12} height={10} rx={3} fill="#7C2D12" />
      </g>
    );
  }

  // Neighbor Bluetooth speaker / device
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-36} y={-24} width={72} height={48} rx={16} fill="#A21CAF" />
      <rect x={-36} y={10} width={72} height={14} rx={8} fill="#701A75" />
      {/* Dual speaker cones */}
      <circle cx={-15} cy={-2} r={13} fill="#4A044E" />
      <circle cx={-15} cy={-2} r={6 + pulse * 2} fill="#F0ABFC" />
      <circle cx={15} cy={-2} r={13} fill="#4A044E" />
      <circle cx={15} cy={-2} r={6 + pulse * 2} fill="#F0ABFC" />
    </g>
  );
};

/**
 * Grounded Kurzgesagt Studio Desk Surface with Warm Lamp & Steaming Coffee Mug for Scene 6!
 */
export const KurzgesagtDeskProps: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {/* Solid warm emerald-slate studio desk slab */}
    <rect x={-40} y={1242} width={1160} height={42} rx={8} fill="#0F4C5C" />
    <rect x={-40} y={1242} width={1160} height={12} fill="#2DD4BF" opacity={0.5} />
    <rect x={-40} y={1284} width={1160} height={640} fill="#062936" />

    {/* Warm Architectural Desk Lamp on far-left, cleanly clear of phone bezel */}
    <g transform="translate(88, 1242)">
      {/* Base */}
      <rect x={-44} y={-18} width={88} height={18} rx={9} fill="#1E293B" />
      {/* Arm */}
      <path d="M -12 -18 L -38 -195 L 36 -285" fill="none" stroke="#94A3B8" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={-38} cy={-195} r={11} fill="#FACC15" />
      {/* Lamp Shade */}
      <path d="M 10 -308 L 76 -264 L 50 -224 L -12 -268 Z" fill="#F59E0B" />
      <path d="M 10 -308 L 76 -264 L 68 -252 L 2 -296 Z" fill="#FDE047" />
      {/* Stepped flat warm light cone onto desk */}
      <polygon points="50,-224 275,0 -30,0 -12,-268" fill="#FEF08A" opacity={0.09} />
    </g>

    {/* Cute Ceramic Coffee Mug with gentle curling vector steam on center-right background */}
    <g transform="translate(525, 1242)">
      <ellipse cx={0} cy={2} rx={44} ry={9} fill="#041D26" opacity={0.5} />
      <path d="M 28 -48 A 18 18 0 0 1 28 -14" fill="none" stroke="#F97316" strokeWidth={9} strokeLinecap="round" />
      <rect x={-32} y={-64} width={64} height={64} rx={14} fill="#FB923C" />
      <path d="M 4 -64 L 18 -64 A 14 14 0 0 1 32 -50 L 32 -14 A 14 14 0 0 1 18 0 L 4 0 Z" fill="#EA580C" />
      <rect x={-24} y={-54} width={12} height={40} rx={6} fill="#FED7AA" opacity={0.65} />
      {/* Animated curling steam */}
      {[-10, 8].map((sx, idx) => {
        const rise = Math.sin(frame * 0.1 + idx * 2.2) * 8;
        return (
          <path
            key={`stm-${idx}`}
            d={`M ${sx} -74 Q ${sx + 10} ${-92 + rise} ${sx - 4} ${-110 + rise}`}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.45}
          />
        );
      })}
    </g>
  </g>
);

/**
 * Complete Architectural Two-Room Apartment Cross-Section for Scene 10!
 * Left Living Room (armchair, potted plant, coffee table, pendant lamp) + Right Bedroom/Hallway
 * (bookshelf, framed geometric art, floor rug, night window) framed inside a sleek house cutaway.
 */
export const KurzgesagtApartmentCutaway: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {/* Exterior cutaway architectural ceiling slab & outer walls */}
    <rect x={36} y={535} width={1008} height={32} rx={10} fill="#312E81" />
    <rect x={36} y={535} width={1008} height={10} rx={5} fill="#6366F1" opacity={0.7} />

    {/* Left Room Interior (Living Room — warm indigo-slate) */}
    <rect x={54} y={567} width={470} height={688} fill="#1E1B52" />
    {/* Subtle vertical wainscoting stripes */}
    <rect x={54} y={1085} width={470} height={170} fill="#171440" />
    <rect x={54} y={1082} width={470} height={7} fill="#4338CA" opacity={0.6} />

    {/* Right Room Interior (Hallway / Bedroom — cooler deep plum-indigo) */}
    <rect x={524} y={567} width={502} height={688} fill="#25194C" />
    <rect x={524} y={1085} width={502} height={170} fill="#1B113B" />
    <rect x={524} y={1082} width={502} height={7} fill="#6D28D9" opacity={0.55} />

    {/* Left Room Pendant Lamp */}
    <g transform="translate(220, 567)">
      <line x1={0} y1={0} x2={0} y2={74} stroke="#94A3B8" strokeWidth={5} />
      <path d="M -38 106 A 38 34 0 0 1 38 106 Z" fill="#F59E0B" />
      <polygon points="-38,106 38,106 115,320 -115,320" fill="#FEF08A" opacity={0.07} />
    </g>

    {/* Left Room Potted Plant (Monstera silhouettes) */}
    <g transform="translate(115, 1255)">
      <path d="M 0 -55 C -38 -110 -46 -155 -8 -165 C 14 -130 10 -88 0 -55 Z" fill="#10B981" />
      <path d="M 4 -55 C 44 -115 58 -150 22 -168 C -2 -135 -4 -90 4 -55 Z" fill="#059669" />
      <path d="M 0 -55 C -12 -128 18 -175 0 -198 C -22 -165 -14 -105 0 -55 Z" fill="#34D399" />
      <polygon points="-28,-62 28,-62 22,0 -22,0" fill="#D97706" />
      <rect x={-32} y={-70} width={64} height={14} rx={5} fill="#F59E0B" />
    </g>

    {/* Left Room Coffee Table (Phone rests cleanly right on/above this zone) */}
    <g transform="translate(245, 1255)">
      <rect x={-82} y={-92} width={164} height={16} rx={7} fill="#B45309" />
      <rect x={-82} y={-92} width={164} height={6} rx={3} fill="#F59E0B" />
      <rect x={-66} y={-76} width={14} height={76} rx={5} fill="#78350F" />
      <rect x={52} y={-76} width={14} height={76} rx={5} fill="#78350F" />
    </g>

    {/* Right Room Night Window with Moon & Stars */}
    <g transform="translate(918, 790)">
      <rect x={-58} y={-82} width={116} height={164} rx={16} fill="#0F172A" stroke="#4C1D95" strokeWidth={8} />
      <circle cx={-16} cy={-26} r={22} fill="#FEF08A" opacity={0.85} />
      <circle cx={-8} cy={-32} r={19} fill="#0F172A" />
      <circle cx={24} cy={-38} r={4} fill="#FFFFFF" opacity={0.7 + Math.sin(frame * 0.1) * 0.25} />
      <circle cx={18} cy={22} r={3.5} fill="#7DD3FC" opacity={0.65} />
      <line x1={-58} y1={0} x2={58} y2={0} stroke="#4C1D95" strokeWidth={7} />
      <line x1={0} y1={-82} x2={0} y2={82} stroke="#4C1D95" strokeWidth={7} />
    </g>

    {/* Right Room Low Bookshelf & Geometric Books */}
    <g transform="translate(725, 1255)">
      <rect x={-64} y={-112} width={128} height={112} rx={8} fill="#3B1D5E" />
      <rect x={-54} y={-100} width={108} height={40} rx={4} fill="#1E1038" />
      <rect x={-54} y={-50} width={108} height={40} rx={4} fill="#1E1038" />
      {/* Colorful book spines */}
      <rect x={-48} y={-94} width={14} height={34} rx={3} fill="#FB7185" />
      <rect x={-31} y={-90} width={14} height={30} rx={3} fill="#FACC15" />
      <rect x={-14} y={-96} width={16} height={36} rx={3} fill="#38BDF8" />
      <rect x={8} y={-44} width={14} height={34} rx={3} fill="#34D399" />
      <rect x={25} y={-48} width={16} height={38} rx={3} fill="#C084FC" />
    </g>

    {/* Right Room Soft Rug */}
    <ellipse cx={825} cy={1256} rx={125} ry={12} fill="#7C3AED" opacity={0.45} />

    {/* Outer left & right vertical structural cutaway walls */}
    <rect x={36} y={535} width={22} height={745} rx={6} fill="#312E81" />
    <rect x={1022} y={535} width={22} height={745} rx={6} fill="#312E81" />
  </g>
);

/**
 * Layered Kurzgesagt Horizon Landscape for Scene 12 Closing Outro!
 * Gives the finale genuine illustrated world-grounding instead of floating cards on a gradient.
 */
export const KurzgesagtSunriseHorizon: React.FC<{ frame: number }> = ({ frame }) => {
  const cloudShift = Math.sin(frame * 0.025) * 18;
  return (
    <g>
      {/* Distant stepped teal mountain ridge */}
      <path
        d="M -40 1650 L 140 1495 L 330 1615 L 540 1465 L 770 1605 L 950 1490 L 1120 1640 L 1120 1940 L -40 1940 Z"
        fill="#0F4C64"
        opacity={0.75}
      />
      {/* Midground layered indigo-teal hills */}
      <path
        d="M -40 1720 Q 220 1585 490 1685 T 1120 1675 L 1120 1940 L -40 1940 Z"
        fill="#0C2E52"
      />
      {/* Stylized miniature glowing futuristic skyline silhouettes */}
      {[
        { x: 110, w: 46, h: 120 },
        { x: 168, w: 36, h: 86 },
        { x: 220, w: 54, h: 145 },
        { x: 805, w: 52, h: 138 },
        { x: 870, w: 38, h: 92 },
        { x: 922, w: 48, h: 118 },
      ].map((t, i) => (
        <g key={`ftw-${i}`}>
          <rect x={t.x} y={1765 - t.h} width={t.w} height={t.h + 80} rx={8} fill="#091C3E" />
          <rect x={t.x + 10} y={1780 - t.h} width={t.w - 20} height={8} rx={4} fill="#5EEAD4" opacity={0.55} />
          <rect x={t.x + 10} y={1800 - t.h} width={t.w - 26} height={8} rx={4} fill="#FEF08A" opacity={0.5} />
        </g>
      ))}
      {/* Foreground deep midnight horizon ridge */}
      <path
        d="M -40 1810 Q 290 1715 560 1795 T 1120 1760 L 1120 1940 L -40 1940 Z"
        fill="#081338"
      />
      {/* Subtle drifting flat pill cloud ribbons near horizon */}
      <g transform={`translate(${cloudShift}, 0)`} opacity={0.28}>
        <rect x={40} y={1450} width={220} height={38} rx={19} fill="#5EEAD4" />
        <rect x={790} y={1425} width={250} height={42} rx={21} fill="#38BDF8" />
      </g>
    </g>
  );
};

/**
 * Isolated LTR Ground Distance Ruler (`~10 m`) for Scene 2 Personal Bubble Scale-Jump!
 */
export const PersonalRangeRuler: React.FC<{ cx: number; y: number; radius: number }> = ({
  cx,
  y,
  radius,
}) => (
  <g>
    <line x1={cx - radius} y1={y} x2={cx + radius} y2={y} stroke="#5EEAD4" strokeWidth={5} strokeDasharray="14 12" />
    <line x1={cx - radius} y1={y - 16} x2={cx - radius} y2={y + 16} stroke="#5EEAD4" strokeWidth={6} strokeLinecap="round" />
    <line x1={cx + radius} y1={y - 16} x2={cx + radius} y2={y + 16} stroke="#5EEAD4" strokeWidth={6} strokeLinecap="round" />
    <rect x={cx - 154} y={y - 28} width={308} height={56} rx={20} fill="#062E46" stroke="#5EEAD4" strokeWidth={4} />
    <text
      x={cx}
      y={y + 10}
      textAnchor="middle"
      fontFamily={DEFAULT_MONO_FAMILY}
      fontSize={27}
      fontWeight={800}
      fill="#FEF08A"
      direction="ltr"
      unicodeBidi="isolate"
    >
      2.4 GHz · ~10 m
    </text>
  </g>
);

/**
 * Clean Persian Topic Tag Pill for inline environment callouts.
 */
export const KurzgesagtMiniTag: React.FC<{
  x: number;
  y: number;
  text: string;
  bg?: string;
  color?: string;
  stroke?: string;
  width?: number;
}> = ({ x, y, text, bg = '#0C1742', color = '#FFFFFF', stroke = '#38BDF8', width = 220 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-width / 2} y={-24} width={width} height={48} rx={20} fill={bg} stroke={stroke} strokeWidth={4} />
    <text
      x={0}
      y={9}
      textAnchor="middle"
      fontFamily={DEFAULT_FONT_FAMILY}
      fontSize={25}
      fontWeight={900}
      fill={color}
      direction="rtl"
    >
      {text}
    </text>
  </g>
);
