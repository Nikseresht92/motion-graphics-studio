import React from 'react';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';

export type V5Mood = 'stressed' | 'peaceful' | 'curious' | 'surprised' | 'happy' | 'proud';

/**
 * Clean Unboxed Kurzgesagt Editorial Persian Headline
 * Positioned cleanly inside Instagram Reels safe zone (x=510 clears right 152px rail).
 */
export const KurzgesagtHeadline: React.FC<{
  text: string;
  subText?: string;
  y?: number;
  size?: number;
  color?: string;
  subColor?: string;
}> = ({ text, subText, y = 338, size = 72, color = '#FFFFFF', subColor = '#FEF08A' }) => (
  <g transform={`translate(510, ${y})`}>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily={DEFAULT_FONT_FAMILY}
      fontSize={size}
      fontWeight={900}
      fill={color}
      direction="rtl"
      style={{ filter: 'drop-shadow(0 6px 0 rgba(9, 10, 38, 0.94))' }}
    >
      {text}
    </text>
    {subText ? (
      <text
        x={0}
        y={58}
        textAnchor="middle"
        fontFamily={DEFAULT_FONT_FAMILY}
        fontSize={34}
        fontWeight={800}
        fill={subColor}
        direction="rtl"
        style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 10, 38, 0.9))' }}
      >
        {subText}
      </text>
    ) : null}
  </g>
);

/**
 * Isolated LTR technical callout (prevents RTL bidi reversal on μs, dB, R50i NC).
 */
export const LtrMetricText: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
}> = ({ x, y, text, size = 34, color = '#5EEAD4', anchor = 'middle' }) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={DEFAULT_MONO_FAMILY}
    fontSize={size}
    fontWeight={900}
    fill={color}
    direction="ltr"
    unicodeBidi="isolate"
    style={{ filter: 'drop-shadow(0 4px 0 rgba(8, 12, 36, 0.92))' }}
  >
    {text}
  </text>
);

/**
 * Authentic Minimalist Soundcore "d" Musical-Note Emblem (used on real R50i NC / P30i stem & case).
 */
const SoundcoreEmblem: React.FC<{ x?: number; y?: number; scale?: number; color?: string }> = ({
  x = 0,
  y = 0,
  scale = 1,
  color = '#CBD5E1',
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M 6 -13 L 6 7 C 6 12 2 15 -3 15 C -8 15 -11 11 -11 7 C -11 2 -7 -1 -2 -1 C 1 -1 4 0 6 2"
      fill="none"
      stroke={color}
      strokeWidth={3.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 6 -13 Q 13 -11 13 -5" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
  </g>
);

/**
 * True-to-Life Anker Soundcore R50i NC (P30i) Earbud!
 * Modeled faithfully on the physical industrial design:
 * - Matte charcoal-black sculpted teardrop acoustic chamber
 * - Slender, slightly forward-angled flat-edged stem (NO chunky toy cylinders or neon stripes)
 * - Satin graphite outer touch bevel plate with the authentic Soundcore 'd' emblem
 * - Recessed dark oval feedforward ANC mic grille on the upper stem shoulder
 * - Subtle brushed metallic silver-graphite bottom charging ring
 * - Ergonomically scaled matte charcoal silicone mushroom ear tip on short angled oval nozzle
 */
export const KurzgesagtR50iBud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  frame?: number;
  accentGlow?: string;
  stipplePrefix?: string;
  showMicMesh?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  flipX = false,
  frame = 0,
  accentGlow,
  stipplePrefix = 'v5',
  showMicMesh = true,
}) => {
  const bob = Math.sin(frame * 0.09) * 3.8;
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.22);

  return (
    <g transform={`translate(${x}, ${y + bob}) rotate(${rotate}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* 1. ANGLED ACOUSTIC NOZZLE & AUTHENTIC MATTE SILICONE MUSHROOM EAR TIP */}
      <g transform="translate(-54, -22) rotate(-16)">
        {/* Short black acoustic spout */}
        <path d="M -18 -17 L 14 -21 L 14 21 L -18 17 Z" fill="#0F131A" />
        {/* Plush matte charcoal silicone ear tip (realistic proportions) */}
        <path
          d="M -12 -28 C -28 -32 -42 -18 -42 0 C -42 18 -28 32 -12 28 C -4 25 -2 14 -2 0 C -2 -14 -4 -25 -12 -28 Z"
          fill="#2D3545"
        />
        <path
          d="M -16 -24 C -28 -26 -37 -14 -37 0 C -37 8 -33 14 -26 17 C -22 6 -20 -10 -16 -24 Z"
          fill="#475368"
          opacity={0.75}
        />
        {/* Recessed dark inner acoustic mesh oval */}
        <ellipse cx={-35} cy={0} rx={6.5} ry={13.5} fill="#0B0E14" />
        <ellipse cx={-35} cy={0} rx={3.5} ry={8.5} fill="#1E2634" />
      </g>

      {/* 2. MAIN SCULPTED ACOUSTIC CHAMBER (Matte Obsidian Bean Body) */}
      <path
        d="M -52 -42 C -50 -92 4 -108 42 -86 C 64 -72 68 -36 58 2 C 50 32 10 42 -26 24 C -50 12 -54 -14 -52 -42 Z"
        fill="#191F29"
      />
      {/* Upper soft satin directional light plane */}
      <path
        d="M -42 -48 C -36 -84 6 -96 36 -78 C 52 -68 56 -42 46 -18 C 22 -34 -14 -32 -42 -48 Z"
        fill="#2B3445"
      />
      <path
        d="M -52 -42 C -50 -92 4 -108 42 -86 C 64 -72 68 -36 58 2 C 50 32 10 42 -26 24 C -50 12 -54 -14 -52 -42 Z"
        fill={`url(#${stipplePrefix}StippleDark)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
      />
      {/* Subtle contoured top-shoulder satin sheen */}
      <path d="M -26 -72 Q 10 -86 38 -66" fill="none" stroke="#64748B" strokeWidth={5} strokeLinecap="round" opacity={0.42} />
      {/* Inner proximity/vent pinhole */}
      <ellipse cx={-12} cy={-6} rx={7} ry={4.5} fill="#090C12" />

      {/* 3. AUTHENTIC SLENDER FLAT-SIDED R50i NC STEM (Gently angled, sleek silhouette) */}
      <path
        d="M 16 -46 C 36 -48 52 -36 54 -12 L 48 156 C 47 170 36 177 26 177 C 15 177 7 169 7 154 L 11 10 C 11 -14 12 -34 16 -46 Z"
        fill="#171C26"
      />
      {/* Outer sculpted flat-bevel touch face (signature P30i / R50i NC satin panel) */}
      <path
        d="M 22 -38 C 34 -40 44 -30 45 -12 L 41 148 C 40 158 34 163 27 163 C 20 163 15 158 15 148 L 17 -12 C 17 -26 18 -36 22 -38 Z"
        fill="#273040"
      />
      {/* Crisp vertical chamfer highlight along stem edge */}
      <line x1={21} y1={-24} x2={19} y2={146} stroke="#64748B" strokeWidth={2.8} strokeLinecap="round" opacity={0.55} />

      {/* Top-shoulder recessed Feed-Forward ANC Microphone Grille */}
      {showMicMesh ? (
        <g transform="translate(31, -24)">
          <rect x={-9} y={-4.5} width={18} height={9} rx={4.5} fill="#090C12" stroke="#475569" strokeWidth={1.6} />
          <line x1={-4.5} y1={0} x2={4.5} y2={0} stroke="#64748B" strokeWidth={1.8} strokeLinecap="round" />
          {accentGlow ? (
            <circle cx={0} cy={0} r={2.2} fill={accentGlow} opacity={pulse * 0.85} />
          ) : null}
        </g>
      ) : null}

      {/* Authentic Silver-Gray Soundcore 'd' Emblem on the upper-mid flat stem touch pad */}
      <g transform={`translate(30, 24) scale(${flipX ? -0.76 : 0.76}, 0.76)`}>
        <SoundcoreEmblem color="#CBD5E1" />
      </g>

      {/* Subtle touch-zone glow ring ONLY when explicitly highlighted (e.g. Scene 4B tap) */}
      {accentGlow ? (
        <rect
          x={18}
          y={2}
          width={24}
          height={46}
          rx={12}
          fill="none"
          stroke={accentGlow}
          strokeWidth={2.2}
          opacity={0.42 + pulse * 0.35}
        />
      ) : null}

      {/* Refined brushed silver-graphite bottom charging contact ring & mic pinhole */}
      <path d="M 11 158 C 16 164 38 164 44 158 L 43 166 C 37 173 17 173 12 166 Z" fill="#64748B" />
      <ellipse cx={27} cy={173} rx={10} ry={3.2} fill="#94A3B8" opacity={0.8} />
    </g>
  );
};

/**
 * True-to-Life Anker Soundcore R50i NC (P30i) Charging Case!
 * Modeled faithfully on the physical industrial product:
 * - Authentic horizontal rounded-rectangle squircle pebble (width ~248, height ~184, aspect 1.35:1)
 * - Matte obsidian-charcoal shell with subtle chamfered split seam & center horizontal thumb recess
 * - Authentic minimalist Soundcore 'd' emblem + clean `soundcore` wordmark debossed on lower front face
 * - Crisp single pinpoint white status LED below the thumb notch (real R50i NC spec!)
 * - Realistic clamshell open lid revealing dark inner bud wells with L/R dividers & recessed gold pins
 * - Authentic 2-in-1 flip-out bottom phone-stand panel (`standOpen`) extending flat forward with U-channel lip!
 */
export const KurzgesagtR50iCase: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lidOpenDeg?: number;
  standOpen?: number; // 0..1 deploys the real built-in flip-out front-bottom phone stand flap!
  ledColor?: string;
  stipplePrefix?: string;
}> = ({
  x,
  y,
  scale = 1,
  lidOpenDeg = 0,
  standOpen = 0,
  ledColor = '#F8FAFC',
  stipplePrefix = 'v5',
}) => {
  const lidP = Math.max(0, Math.min(1, lidOpenDeg / 108));
  const lidLiftY = lidP * 58;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* 1. OPEN HINGED SQUIRCLE CLAMSHELL LID (Drawn behind charging deck when open) */}
      {lidP > 0.04 ? (
        <g transform={`translate(0, ${-34 - lidLiftY})`}>
          {/* Outer rounded-rectangle lid shell */}
          <rect x={-124} y={-68} width={248} height={96} rx={38} fill="#11161F" />
          <rect x={-118} y={-62} width={236} height={86} rx={34} fill="#212836" />
          {/* Deep recessed inner acoustic dome */}
          <rect x={-106} y={-36} width={212} height={54} rx={24} fill="#0A0E17" stroke="#334155" strokeWidth={3} />
          {/* Twin subtle molded earbud head pockets inside lid */}
          <ellipse cx={-48} cy={-8} rx={34} ry={16} fill="#05070D" />
          <ellipse cx={48} cy={-8} rx={34} ry={16} fill="#05070D" />
          {/* Subtle top edge highlight */}
          <path d="M -86 -54 L 86 -54" stroke="#64748B" strokeWidth={4} strokeLinecap="round" opacity={0.48} />
          {/* Rear precision hinge bar */}
          <rect x={-52} y={14} width={104} height={13} rx={6.5} fill="#334155" />
          <rect x={-40} y={17} width={80} height={4.5} rx={2.2} fill="#64748B" opacity={0.7} />
        </g>
      ) : null}

      {/* 2. INTERIOR CHARGING DECK (Visible when lid opens) */}
      {lidP > 0.04 ? (
        <g>
          <rect x={-122} y={-50} width={244} height={44} rx={22} fill="#11161F" stroke="#334155" strokeWidth={2.5} />
          {/* Sculpted L / R recessed vertical earbud stem slots */}
          <rect x={-96} y={-41} width={84} height={26} rx={13} fill="#06090F" stroke="#2D3748" strokeWidth={2} />
          <rect x={12} y={-41} width={84} height={26} rx={13} fill="#06090F" stroke="#2D3748" strokeWidth={2} />
          {/* Recessed gold charging pogo pins inside wells */}
          <circle cx={-62} cy={-28} r={2.8} fill="#EAB308" />
          <circle cx={-46} cy={-28} r={2.8} fill="#EAB308" />
          <circle cx={46} cy={-28} r={2.8} fill="#EAB308" />
          <circle cx={62} cy={-28} r={2.8} fill="#EAB308" />
          {/* Center matte divider ridge */}
          <rect x={-8} y={-40} width={16} height={24} rx={6} fill="#1F2633" />
        </g>
      ) : (
        /* CLOSED AUTHENTIC R50i NC HORIZONTAL SQUIRCLE TOP LID */
        <g>
          <path
            d="M -124 -32 L -124 -54 C -124 -78 -106 -92 -82 -92 L 82 -92 C 106 -92 124 -78 124 -54 L 124 -32 Z"
            fill="#121720"
          />
          <path
            d="M -118 -32 L -118 -52 C -118 -73 -102 -86 -80 -86 L 80 -86 C 102 -86 118 -73 118 -52 L 118 -32 Z"
            fill="#242C3B"
          />
          {/* Subtle right-side matte curvature shading */}
          <path
            d="M 48 -86 L 80 -86 C 102 -86 118 -73 118 -52 L 118 -32 L 56 -32 Z"
            fill="#1A202C"
            opacity={0.7}
          />
          {/* Crisp horizontal satin highlight near top crown */}
          <line x1={-84} y1={-76} x2={72} y2={-76} stroke="#64748B" strokeWidth={4} strokeLinecap="round" opacity={0.48} />
        </g>
      )}

      {/* 3. AUTHENTIC R50i NC HORIZONTAL SQUIRCLE LOWER CHASSIS */}
      <path
        d="M -124 -32 L 124 -32 L 124 44 C 124 76 102 92 72 92 L -72 92 C -102 92 -124 76 -124 44 Z"
        fill="#11161F"
      />
      <path
        d="M -118 -32 L 118 -32 L 118 40 C 118 70 98 86 70 86 L -70 86 C -98 86 -118 70 -118 40 Z"
        fill="#1E2532"
      />
      {/* Matte side cel-shade depth on right edge */}
      <path
        d="M 52 -32 L 118 -32 L 118 40 C 118 70 98 86 70 86 L 34 86 C 52 72 58 34 52 -32 Z"
        fill="#151B26"
      />
      <path
        d="M -118 -32 L 118 -32 L 118 40 C 118 70 98 86 70 86 L -70 86 C -98 86 -118 70 -118 40 Z"
        fill={`url(#${stipplePrefix}StippleDark)`}
        mask={`url(#${stipplePrefix}StippleMaskDiag)`}
      />

      {/* Real R50i NC Chamfered Lid Split Seam + Center Pill Thumb-Opening Recess */}
      <line x1={-120} y1={-31} x2={120} y2={-31} stroke="#090D14" strokeWidth={3.5} />
      <line x1={-114} y1={-28} x2={114} y2={-28} stroke="#475569" strokeWidth={1.8} opacity={0.62} />
      <rect x={-30} y={-33} width={60} height={8.5} rx={4.25} fill="#090D14" stroke="#334155" strokeWidth={1.2} />

      {/* Authentic Single Pinpoint Status LED right below thumb notch */}
      <circle cx={0} cy={-11} r={3.6} fill={ledColor} />
      <circle cx={0} cy={-11} r={7.5} fill={ledColor} opacity={0.22} />

      {/* Authentic Minimalist Soundcore 'd' Emblem + Debossed Wordmark on Front Face */}
      <SoundcoreEmblem x={0} y={24} scale={1.15} color="#94A3B8" />
      <text
        x={0}
        y={60}
        textAnchor="middle"
        fontFamily={DEFAULT_MONO_FAMILY}
        fontSize={16}
        fontWeight={700}
        letterSpacing="0.06em"
        fill="#94A3B8"
        direction="ltr"
        unicodeBidi="isolate"
      >
        soundcore
      </text>

      {/* Subtle bottom panel seam line (hints at the real hidden flip-out phone stand panel!) */}
      <path d="M -88 76 L 88 76" stroke="#0B0F17" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />

      {/* 4. REAL BUILT-IN FLIP-OUT FRONT-BOTTOM PHONE STAND FLAP (When standOpen > 0) */}
      {standOpen > 0.02 ? (
        <g transform={`translate(0, ${84 + standOpen * 16})`}>
          {/* Flap shadow resting flush on the table */}
          <path
            d={`M -96 0 L 96 0 L ${108} ${44 * standOpen} C ${108} ${56 * standOpen} -108 ${56 * standOpen} -108 ${44 * standOpen} Z`}
            fill="#060912"
            opacity={0.62}
          />
          {/* Hinged molded matte charcoal front flap opened flat forward */}
          <path
            d={`M -94 -2 L 94 -2 L 104 ${36 * standOpen} C 104 ${46 * standOpen} -104 ${46 * standOpen} -104 ${36 * standOpen} Z`}
            fill="#1D2432"
            stroke="#475569"
            strokeWidth={2.5}
          />
          {/* Anti-slip rubberized phone-edge retention channel groove */}
          <rect
            x={-84}
            y={8 * standOpen}
            width={168}
            height={16 * standOpen}
            rx={6}
            fill="#0B0F18"
            stroke="#38BDF8"
            strokeWidth={2}
          />
          {/* Raised front retaining lip */}
          <rect
            x={-94}
            y={28 * standOpen}
            width={188}
            height={10 * standOpen}
            rx={5}
            fill="#2B3548"
            stroke="#64748B"
            strokeWidth={1.6}
          />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Full-Body Anatomical Kurzgesagt Listener Character!
 * Upgraded with distinct hairstyles (`quiff` | `wavy` | `beanie`), optional glasses,
 * sculpted natural tapered trousers (no flat stick rectangles), rounded sneakers, and articulated arms!
 */
export const KurzgesagtListener: React.FC<{
  x: number;
  y: number;
  scale?: number;
  facing?: 'left' | 'right';
  pose?: 'standing' | 'seated';
  mood?: V5Mood;
  jacketColor?: string;
  jacketShade?: string;
  pantsColor?: string;
  hairColor?: string;
  hairStyle?: 'quiff' | 'wavy' | 'beanie';
  glasses?: boolean;
  skinColor?: string;
  wearingBud?: boolean;
  handUpToEar?: number;
  waving?: boolean;
  frame?: number;
}> = ({
  x,
  y,
  scale = 1,
  facing = 'right',
  pose = 'seated',
  mood = 'peaceful',
  jacketColor = '#2563EB',
  jacketShade = '#1D4ED8',
  pantsColor = '#1E293B',
  hairColor = '#1E1B4B',
  hairStyle = 'quiff',
  glasses = false,
  skinColor = '#FDBA74',
  wearingBud = true,
  handUpToEar = 0,
  waving = false,
  frame = 0,
}) => {
  const breathe = Math.sin(frame * 0.08) * 2.2;
  const waveAngle = waving ? Math.sin(frame * 0.34) * 16 : 0;
  const dir = facing === 'left' ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${dir * scale}, ${scale})`}>
      {/* 1. LOWER BODY: NATURAL SCULPTED STANDING LEGS + SNEAKERS OR BISTRO CHAIR */}
      {pose === 'standing' ? (
        <g>
          {/* Crisp grounded contact shadow on sidewalk */}
          <ellipse cx={6} cy={312} rx={72} ry={15} fill="#061429" opacity={0.5} />

          {/* Back leg (tapered organic trouser silhouette with subtle bend) */}
          <path
            d="M -38 158 C -42 204 -46 246 -42 282 L -14 282 C -10 246 -6 206 0 162 Z"
            fill="#0F172A"
          />
          {/* Back cuffed hem */}
          <rect x={-44} y={276} width={32} height={9} rx={4} fill="#1E293B" />
          {/* Back rounded Kurzgesagt sneaker */}
          <path
            d="M -44 282 C -46 296 -44 303 -36 304 L 8 304 C 18 304 20 293 12 287 L -10 280 Z"
            fill="#334155"
          />
          <path d="M -42 299 L 14 299 C 14 304 10 306 6 306 L -38 306 C -42 306 -44 303 -42 299 Z" fill="#E2E8F0" />

          {/* Front weight-bearing leg (natural taper + knee highlight) */}
          <path
            d="M 2 158 C 4 202 8 244 12 284 L 44 284 C 46 242 46 200 44 158 Z"
            fill={pantsColor}
          />
          <path d="M 10 170 C 12 210 15 248 18 280" fill="none" stroke="#334155" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
          {/* Front cuffed hem */}
          <rect x={10} y={278} width={36} height={9} rx={4} fill="#334155" />
          {/* Front rounded two-tone Kurzgesagt sneaker with laces */}
          <path
            d="M 12 282 C 10 296 12 305 20 306 L 70 306 C 82 306 84 293 74 287 L 46 280 Z"
            fill="#F8FAFC"
          />
          <path d="M 12 282 L 48 280 L 54 298 L 12 298 Z" fill={jacketColor} opacity={0.86} />
          <line x1={48} y1={286} x2={56} y2={288} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          <line x1={52} y1={292} x2={60} y2={294} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          <rect x={11} y={300} width={70} height={7} rx={3.5} fill="#CBD5E1" />
        </g>
      ) : (
        /* Illustrated Warm Wooden Café Bistro Chair Backrest */
        <g>
          <rect x={-86} y={-6} width={172} height={152} rx={36} fill="#7C2D12" stroke="#B45309" strokeWidth={5.5} />
          <rect x={-70} y={10} width={140} height={118} rx={26} fill="#9A3412" />
          <line x1={-38} y1={14} x2={-38} y2={124} stroke="#7C2D12" strokeWidth={7} strokeLinecap="round" />
          <line x1={38} y1={14} x2={38} y2={124} stroke="#7C2D12" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}

      {/* 2. BACK ARM */}
      <g transform="translate(46, 44) rotate(-14)">
        <path d="M -12 0 L 12 0 L 16 74 L -10 74 Z" fill={jacketShade} />
        <circle cx={4} cy={78} r={14} fill="#EA9A5A" />
      </g>

      {/* 3. SCULPTED ANATOMICAL HOODIE / JACKET TORSO */}
      <path
        d="M -60 72 C -62 24 -38 2 0 2 C 38 2 62 24 60 72 L 56 172 L -56 172 Z"
        fill={jacketColor}
      />
      <path
        d="M 8 2 C 42 4 62 26 60 72 L 56 172 L 14 172 Z"
        fill={jacketShade}
        opacity={0.76}
      />
      <path d="M -32 8 Q 0 26 32 8" fill="none" stroke="#0F172A" strokeWidth={7} strokeLinecap="round" opacity={0.28} />
      <rect x={-14} y={24} width={5.5} height={44} rx={2.8} fill="#FEF08A" opacity={0.86} />
      <rect x={10} y={24} width={5.5} height={38} rx={2.8} fill="#FEF08A" opacity={0.86} />
      <path d="M -30 124 L 30 124 L 38 158 L -38 158 Z" fill={jacketShade} opacity={0.42} />

      {/* Curved tapered neck + chin cast shadow */}
      <path d="M -15 -22 L 15 -22 L 18 14 Q 0 22 -18 14 Z" fill="#EA9A5A" />
      <ellipse cx={0} cy={-14} rx={16} ry={7} fill="#C2783C" opacity={0.55} />

      {/* 4. SCULPTED HEAD, DISTINCT HAIRSTYLE & EXPRESSIVE FACE */}
      <g transform="translate(0, -68)">
        {hairStyle === 'wavy' ? (
          <path
            d="M -58 6 C -66 -46 -38 -82 8 -80 C 48 -78 68 -44 60 -2 C 58 22 44 30 28 22 L -50 22 Z"
            fill={hairColor}
          />
        ) : (
          <path
            d="M -56 -4 C -62 -52 -32 -78 10 -76 C 46 -74 62 -46 56 -8 C 54 14 40 22 28 16 L -46 16 Z"
            fill={hairColor}
          />
        )}
        <circle cx={4} cy={0} r={47} fill={skinColor} />
        <path d="M 16 -45 A 47 47 0 0 1 16 45 A 36 47 0 0 0 16 -45 Z" fill="#F59E63" opacity={0.46} />

        {/* Distinct Front Hair Contour or Beanie */}
        {hairStyle === 'beanie' ? (
          <g>
            <path d="M -48 -18 C -46 -68 48 -68 50 -18 Z" fill="#E11D48" />
            <rect x={-52} y={-28} width={104} height={18} rx={9} fill="#BE123C" />
            <circle cx={2} cy={-64} r={12} fill="#FDA4AF" />
          </g>
        ) : hairStyle === 'wavy' ? (
          <path
            d="M -48 -14 C -42 -58 0 -76 48 -46 C 36 -28 14 -34 -2 -20 C -18 -34 -36 -20 -48 -14 Z"
            fill={hairColor}
          />
        ) : (
          <g>
            <path
              d="M -45 -18 C -40 -58 8 -72 48 -44 C 30 -30 6 -24 -18 -26 C -30 -26 -38 -19 -45 -18 Z"
              fill={hairColor}
            />
            <path d="M -24 -54 Q 6 -66 32 -48" fill="none" stroke="#4338CA" strokeWidth={4} strokeLinecap="round" opacity={0.35} />
          </g>
        )}

        {/* Ear with inner helix */}
        <circle cx={-38} cy={6} r={14} fill={skinColor} />
        <path d="M -38 0 C -44 2 -44 10 -38 12" fill="none" stroke="#D9773B" strokeWidth={3.5} strokeLinecap="round" />

        {/* Authentic Miniature Matte-Black R50i NC Earbud tucked neatly in ear */}
        {wearingBud ? (
          <g transform="translate(-38, 6)">
            <circle cx={0} cy={0} r={8.5} fill="#181E29" stroke="#64748B" strokeWidth={1.8} />
            <rect x={-1.5} y={4} width={4.8} height={16} rx={2.4} fill="#252E3D" />
            <circle cx={1} cy={10} r={1.4} fill="#CBD5E1" />
          </g>
        ) : null}

        {/* Expressive Eyes & Mouth */}
        {mood === 'stressed' ? (
          <g>
            <path d="M -8 -8 L 4 -2 L -8 4" fill="none" stroke="#1E1B4B" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 32 -8 L 20 -2 L 32 4" fill="none" stroke="#1E1B4B" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 2 22 Q 10 15 18 22 Q 26 28 32 22" fill="none" stroke="#9A3412" strokeWidth={4.5} strokeLinecap="round" />
          </g>
        ) : mood === 'peaceful' ? (
          <g>
            <path d="M -6 -2 Q 2 6 10 -2" fill="none" stroke="#1E1B4B" strokeWidth={4.8} strokeLinecap="round" />
            <path d="M 20 -2 Q 28 6 36 -2" fill="none" stroke="#1E1B4B" strokeWidth={4.8} strokeLinecap="round" />
            <path d="M 4 18 Q 16 28 28 18" fill="none" stroke="#9A3412" strokeWidth={4.5} strokeLinecap="round" />
            <circle cx={-8} cy={12} r={7} fill="#FB7185" opacity={0.32} />
            <circle cx={38} cy={12} r={7} fill="#FB7185" opacity={0.32} />
          </g>
        ) : mood === 'surprised' ? (
          <g>
            <circle cx={2} cy={-4} r={6.5} fill="#1E1B4B" />
            <circle cx={28} cy={-4} r={6.5} fill="#1E1B4B" />
            <circle cx={4} cy={-6} r={2.2} fill="#FFFFFF" />
            <circle cx={30} cy={-6} r={2.2} fill="#FFFFFF" />
            <path d="M -8 -18 Q 2 -24 12 -18" fill="none" stroke="#1E1B4B" strokeWidth={4} strokeLinecap="round" />
            <path d="M 18 -18 Q 28 -24 38 -18" fill="none" stroke="#1E1B4B" strokeWidth={4} strokeLinecap="round" />
            <ellipse cx={16} cy={20} rx={8} ry={10} fill="#9A3412" />
          </g>
        ) : (
          <g>
            <circle cx={2} cy={-4} r={6.2} fill="#1E1B4B" />
            <circle cx={28} cy={-4} r={6.2} fill="#1E1B4B" />
            <circle cx={4} cy={-6} r={2.2} fill="#FFFFFF" />
            <circle cx={30} cy={-6} r={2.2} fill="#FFFFFF" />
            <path d="M 4 16 Q 16 28 30 16" fill="none" stroke="#9A3412" strokeWidth={4.8} strokeLinecap="round" />
          </g>
        )}

        {/* Optional Round Designer Glasses for Character Differentiation */}
        {glasses ? (
          <g fill="none" stroke="#1E1B4B" strokeWidth={3.5}>
            <circle cx={2} cy={-4} r={12.5} fill="#FFFFFF" fillOpacity={0.14} />
            <circle cx={28} cy={-4} r={12.5} fill="#FFFFFF" fillOpacity={0.14} />
            <line x1={14.5} y1={-4} x2={15.5} y2={-4} />
            <line x1={-10.5} y1={-4} x2={-32} y2={-2} />
          </g>
        ) : null}
      </g>

      {/* 5. ARTICULATED 2-SEGMENT FRONT ARM */}
      {waving ? (
        <g transform="translate(-48, 36)">
          <path d="M 0 -12 L -44 -48 L -58 -32 L -14 12 Z" fill={jacketColor} />
          <circle cx={-50} cy={-40} r={13} fill={jacketColor} />
          <g transform={`translate(-50, -40) rotate(${waveAngle})`}>
            <path d="M -11 0 L 11 0 L 8 -54 L -8 -54 Z" fill={jacketColor} />
            <ellipse cx={0} cy={-64} rx={14} ry={16} fill={skinColor} />
            <ellipse cx={14} cy={-60} rx={6} ry={10} fill={skinColor} transform="rotate(34 14 -60)" />
          </g>
        </g>
      ) : handUpToEar > 0.05 ? (
        <g transform="translate(-48, 38)">
          <path d="M 0 -10 L -36 30 L -18 46 L 12 8 Z" fill={jacketColor} />
          <circle cx={-28} cy={38} r={13} fill={jacketColor} />
          <g transform={`translate(-28, 38) rotate(${-142 * handUpToEar})`}>
            <path d="M -10 0 L 10 0 L 8 62 L -8 62 Z" fill={jacketColor} />
            <ellipse cx={0} cy={70} rx={12} ry={14} fill={skinColor} />
            <ellipse cx={-10} cy={68} rx={5} ry={9} fill={skinColor} transform="rotate(-24 -10 68)" />
          </g>
        </g>
      ) : (
        <g transform="translate(-48, 38)">
          <path d="M -10 0 L 12 0 L 2 56 L -20 52 Z" fill={jacketColor} />
          <circle cx={-9} cy={54} r={12.5} fill={jacketColor} />
          <path d="M -18 52 L 2 56 L 26 98 L 10 106 Z" fill={jacketColor} />
          <ellipse cx={22} cy={106} rx={14} ry={12} fill={skinColor} />
        </g>
      )}
    </g>
  );
};

/**
 * Anatomical Kurzgesagt Illustrated Tapping Hand (for Scene 4B stem touch!)
 */
export const KurzgesagtTappingHand: React.FC<{
  x: number;
  y: number;
  rotate?: number;
  opacity?: number;
}> = ({ x, y, rotate = -26, opacity = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate})`} opacity={opacity}>
    <path d="M -210 -34 L -80 -30 L -80 42 L -210 48 Z" fill="#0EA5E9" />
    <path d="M -210 10 L -80 8 L -80 42 L -210 48 Z" fill="#0369A1" opacity={0.72} />
    <rect x={-96} y={-32} width={22} height={76} rx={8} fill="#BAE6FD" />

    <path
      d="M -76 -26 L 16 -24 C 34 -24 44 -10 42 12 C 40 34 22 46 -6 44 L -76 38 Z"
      fill="#FDBA74"
    />
    <path
      d="M -76 14 L 40 16 C 36 36 18 46 -6 44 L -76 38 Z"
      fill="#EA9A5A"
      opacity={0.55}
    />

    <rect x={4} y={6} width={44} height={17} rx={8.5} fill="#F59E63" />
    <rect x={-2} y={20} width={40} height={16} rx={8} fill="#EA9A5A" />
    <rect x={-10} y={32} width={34} height={14} rx={7} fill="#D9773B" opacity={0.88} />

    <path
      d="M -38 -22 C -26 -48 8 -50 28 -32 C 34 -26 28 -14 14 -16 C 0 -18 -18 -14 -38 -22 Z"
      fill="#FDBA74"
      stroke="#EA9A5A"
      strokeWidth={2}
    />

    <path
      d="M 10 -22 L 94 -18 C 106 -17 110 -8 108 0 C 106 8 98 11 88 10 L 10 8 Z"
      fill="#FDBA74"
    />
    <rect x={88} y={-13} width={15} height={14} rx={6} fill="#FFF7ED" opacity={0.9} />
    <line x1={52} y1={-16} x2={52} y2={-6} stroke="#EA9A5A" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
  </g>
);

/**
 * Illustrated Kurzgesagt Smartphone with customizable SVG screen contents.
 */
export const KurzgesagtPhoneFrame: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  landscape?: boolean;
  screen?: React.ReactNode;
}> = ({ x, y, scale = 1, rotate = 0, landscape = false, screen }) => {
  const w = landscape ? 440 : 256;
  const h = landscape ? 240 : 466;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 16} rx={36} fill="#0B1228" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill="#1E293B" stroke="#38BDF8" strokeWidth={4} />
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={22} fill="#0F172A" />
      {screen}
      {landscape ? (
        <rect x={-w / 2 + 22} y={-24} width={10} height={48} rx={5} fill="#020617" />
      ) : (
        <rect x={-32} y={-h / 2 + 22} width={64} height={12} rx={6} fill="#020617" />
      )}
    </g>
  );
};
