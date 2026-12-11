import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';
import { KurzgesagtEarbud, KurzgesagtHeadline } from '../props/Characters';
import {
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

const S1_DUR = CUES.s2Start - CUES.s1Start; // 187f

/**
 * Dedicated Studio-Grade SVG Definitions for Scene 1 (unique `s1k` prefix).
 * Multi-stop atmospheric gradients, cabin lighting, metallic stanchions,
 * and sculpted Kurzgesagt human skin/fabric shading.
 */
const Scene1StudioDefs: React.FC = () => (
  <defs>
    {/* Vivid Kurzgesagt twilight-sunset sky seen through metro windows */}
    <linearGradient id="s1kTwilightSky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#0C103D" />
      <stop offset="46%" stopColor="#2E1A6B" />
      <stop offset="78%" stopColor="#9D286B" />
      <stop offset="100%" stopColor="#F9735B" />
    </linearGradient>

    {/* Cabin ceiling & upper wall recessed metallic indigo gradient */}
    <linearGradient id="s1kCabinWall" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#090E30" />
      <stop offset="28%" stopColor="#121E52" />
      <stop offset="75%" stopColor="#172A66" />
      <stop offset="100%" stopColor="#0D1942" />
    </linearGradient>

    {/* Warm overhead LED light-tube volumetric cone */}
    <linearGradient id="s1kCeilingBeam" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.2" />
      <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.06" />
      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
    </linearGradient>

    {/* Phone screen cyan-gold volumetric spotlight cone */}
    <linearGradient id="s1kPhoneBeam" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.44" />
      <stop offset="52%" stopColor="#7DD3FC" stopOpacity="0.14" />
      <stop offset="100%" stopColor="#FEF08A" stopOpacity="0.02" />
    </linearGradient>

    {/* Brushed cylindrical metallic stanchion pole */}
    <linearGradient id="s1kChromePole" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#1E293B" />
      <stop offset="32%" stopColor="#64748B" />
      <stop offset="52%" stopColor="#E2E8F0" />
      <stop offset="72%" stopColor="#475569" />
      <stop offset="100%" stopColor="#0F172A" />
    </linearGradient>

    {/* Ergonomic upholstered metro bench cushion */}
    <linearGradient id="s1kBenchSeat" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#2A3E8C" />
      <stop offset="34%" stopColor="#1B2B6B" />
      <stop offset="100%" stopColor="#0E1742" />
    </linearGradient>

    {/* Metro floor reflective deck gradient */}
    <linearGradient id="s1kFloorDeck" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#0D1746" />
      <stop offset="35%" stopColor="#080E2E" />
      <stop offset="100%" stopColor="#05071C" />
    </linearGradient>

    {/* Hero commuter warm sky-cerulean bomber jacket */}
    <linearGradient id="s1kHeroJacket" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#38BDF8" />
      <stop offset="52%" stopColor="#0284C7" />
      <stop offset="100%" stopColor="#075985" />
    </linearGradient>

    {/* Sculpted warm skin gradients (subtle editorial 3-tone shading) */}
    <linearGradient id="s1kSkinWarm" x1="15%" y1="10%" x2="90%" y2="95%">
      <stop offset="0%" stopColor="#FFE4C4" />
      <stop offset="58%" stopColor="#FDBA8C" />
      <stop offset="100%" stopColor="#E07A5F" />
    </linearGradient>
    <linearGradient id="s1kSkinAmber" x1="85%" y1="10%" x2="15%" y2="95%">
      <stop offset="0%" stopColor="#FDE6B8" />
      <stop offset="60%" stopColor="#F4B678" />
      <stop offset="100%" stopColor="#D97742" />
    </linearGradient>
    <linearGradient id="s1kSkinOlive" x1="85%" y1="10%" x2="15%" y2="95%">
      <stop offset="0%" stopColor="#F8D9B6" />
      <stop offset="60%" stopColor="#E4A878" />
      <stop offset="100%" stopColor="#B86B43" />
    </linearGradient>

    {/* Neighbor A coral-rose knit sweater */}
    <linearGradient id="s1kNeighborAShirt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FB7185" />
      <stop offset="52%" stopColor="#E11D48" />
      <stop offset="100%" stopColor="#881337" />
    </linearGradient>

    {/* Neighbor B royal indigo-violet hoodie */}
    <linearGradient id="s1kNeighborBShirt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#A78BFA" />
      <stop offset="52%" stopColor="#7C3AED" />
      <stop offset="100%" stopColor="#4C1D95" />
    </linearGradient>

    {/* Macro magnifier loupe inner backdrop */}
    <linearGradient id="s1kLoupeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#0F2A6B" />
      <stop offset="60%" stopColor="#091542" />
      <stop offset="100%" stopColor="#070B28" />
    </linearGradient>

    {/* Warm amber gold gradient */}
    <linearGradient id="s1kGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FEF08A" />
      <stop offset="55%" stopColor="#FACC15" />
      <stop offset="100%" stopColor="#D97706" />
    </linearGradient>
  </defs>
);

const WINDOW_SPECS = [
  { x: 64, w: 294, id: 's1kWin0' },
  { x: 393, w: 294, id: 's1kWin1' },
  { x: 722, w: 294, id: 's1kWin2' },
] as const;

const SKYLINE_NEAR = [
  { offset: 0, w: 72, h: 155, accent: '#FACC15', cols: 2 },
  { offset: 86, w: 54, h: 112, accent: '#38BDF8', cols: 2 },
  { offset: 152, w: 92, h: 205, accent: '#FDBA74', cols: 3 },
  { offset: 258, w: 64, h: 138, accent: '#5EEAD4', cols: 2 },
  { offset: 336, w: 84, h: 182, accent: '#FACC15', cols: 3 },
  { offset: 434, w: 58, h: 124, accent: '#FDA4AF', cols: 2 },
] as const;

const SKYLINE_FAR = [
  { offset: 20, w: 96, h: 235 },
  { offset: 140, w: 120, h: 185 },
  { offset: 285, w: 86, h: 255 },
  { offset: 395, w: 110, h: 210 },
] as const;

/**
 * Full-Bleed Architectural Twilight Metro Cabin with 3-Layer Parallax Sunset Skyline,
 * Recessed Ceiling Light Cove, Glowing Route Strip, Cylindrical Stanchions, and Upholstered Bench.
 */
const MetroCabinArchitecture: React.FC<{ frame: number }> = ({ frame }) => {
  const nearScroll = (frame * 2.4) % 520;
  const farScroll = (frame * 0.85) % 520;
  const cloudDrift = (frame * 0.32) % 360;

  return (
    <g>
      {/* Full-bleed cabin interior backdrop */}
      <rect x={-40} y={0} width={1160} height={1400} fill="url(#s1kCabinWall)" />

      {/* Curved upper ceiling cove architecture framing the top safe-zone headline */}
      <path d="M -40 0 L 1120 0 L 1120 430 Q 540 385 -40 430 Z" fill="#080C2B" />
      <ellipse cx={540} cy={275} rx={520} ry={210} fill="#1D4ED8" opacity={0.14} />
      <ellipse cx={540} cy={295} rx={360} ry={145} fill="#38BDF8" opacity={0.11} />
      <path d="M -40 245 Q 540 198 1120 245" fill="none" stroke="#1E3A8A" strokeWidth={4} opacity={0.45} />
      <path d="M -40 340 Q 540 296 1120 340" fill="none" stroke="#1E3A8A" strokeWidth={4} opacity={0.38} />
      <path d="M -40 430 Q 540 385 1120 430 L 1120 462 Q 540 417 -40 462 Z" fill="#17255A" />

      {/* Two Warm Recessed Cabin Ceiling Light Strips casting diagonal volumetric beams */}
      {[240, 840].map((lx, idx) => (
        <g key={`ceil-${idx}`}>
          <polygon
            points={`${lx - 110},426 ${lx + 110},426 ${lx + 245},1380 ${lx - 245},1380`}
            fill="url(#s1kCeilingBeam)"
          />
          <rect x={lx - 106} y={418} width={212} height={14} rx={7} fill="#FEF9C3" opacity={0.9} />
          <rect x={lx - 90} y={422} width={180} height={6} rx={3} fill="#FFFFFF" />
        </g>
      ))}

      {/* Subtle sleek transit route strip above windows */}
      <rect x={64} y={474} width={952} height={30} rx={15} fill="#0B1338" />
      <line x1={120} y1={489} x2={960} y2={489} stroke="#1E3A8A" strokeWidth={5} strokeLinecap="round" />
      {[160, 310, 460, 610, 760, 910].map((sx, idx) => (
        <circle
          key={`stn-${idx}`}
          cx={sx}
          cy={489}
          r={idx === 2 ? 7.5 : 5}
          fill={idx === 2 ? '#FACC15' : idx < 2 ? '#38BDF8' : '#334155'}
        />
      ))}

      {/* Three Panoramic Beveled Metro Windows with Multi-Layer Twilight Sunset Skyline */}
      {WINDOW_SPECS.map((win, wi) => (
        <g key={win.id}>
          <rect x={win.x - 10} y={524} width={win.w + 20} height={416} rx={44} fill="#080D2E" />
          <rect x={win.x - 8} y={930} width={win.w + 16} height={16} rx={8} fill="#334155" />
          <rect x={win.x} y={930} width={win.w} height={5} rx={2.5} fill="#7DD3FC" opacity={0.5} />

          <clipPath id={win.id}>
            <rect x={win.x} y={534} width={win.w} height={392} rx={36} />
          </clipPath>

          <g clipPath={`url(#${win.id})`}>
            <rect x={win.x} y={534} width={win.w} height={392} fill="url(#s1kTwilightSky)" />
            <circle cx={win.x + win.w * 0.55} cy={915} r={190} fill="#FDBA74" opacity={0.18} />
            <circle cx={win.x + win.w * 0.55} cy={915} r={115} fill="#FEF08A" opacity={0.22} />

            {wi === 1 ? (
              <g transform={`translate(${win.x + 236}, 588)`}>
                <circle cx={0} cy={0} r={22} fill="#FEF08A" opacity={0.94} />
                <circle cx={8} cy={-5} r={19} fill="#1B1554" />
              </g>
            ) : null}

            {[0, 1, 2, 3].map((st) => (
              <circle
                key={`wst-${wi}-${st}`}
                cx={win.x + 38 + st * 72}
                cy={568 + ((st * 29 + wi * 17) % 68)}
                r={2.5}
                fill="#FEF9C3"
                opacity={0.45 + 0.4 * Math.sin(frame * 0.1 + st + wi)}
              />
            ))}

            <g opacity={0.32}>
              <rect
                x={win.x - 40 + (((120 - cloudDrift + wi * 95) % 360) + 360) % 360 - 60}
                y={656}
                width={136}
                height={24}
                rx={12}
                fill="#FBCFE8"
              />
              <rect
                x={win.x - 40 + (((270 - cloudDrift * 0.7 + wi * 110) % 360) + 360) % 360 - 60}
                y={700}
                width={110}
                height={18}
                rx={9}
                fill="#FDBA74"
              />
            </g>

            {SKYLINE_FAR.map((b, bi) => {
              const bx = win.x - 110 + (((b.offset - farScroll + wi * 165) % 520) + 520) % 520;
              return (
                <g key={`fsky-${wi}-${bi}`}>
                  <rect x={bx} y={928 - b.h} width={b.w} height={b.h + 12} rx={8} fill="#25165C" opacity={0.78} />
                  {bi % 2 === 0 ? (
                    <g>
                      <line x1={bx + b.w / 2} y1={928 - b.h} x2={bx + b.w / 2} y2={900 - b.h} stroke="#4C1D95" strokeWidth={3} />
                      <circle
                        cx={bx + b.w / 2}
                        cy={898 - b.h}
                        r={3.5}
                        fill="#FB7185"
                        opacity={0.45 + 0.55 * Math.sin(frame * 0.22 + bi)}
                      />
                    </g>
                  ) : null}
                </g>
              );
            })}

            {SKYLINE_NEAR.map((b, bi) => {
              const bx = win.x - 95 + (((b.offset - nearScroll + wi * 195) % 520) + 520) % 520;
              return (
                <g key={`nsky-${wi}-${bi}`}>
                  <rect x={bx} y={930 - b.h} width={b.w} height={b.h + 14} rx={7} fill="#0D113B" />
                  <rect x={bx + b.w - 14} y={930 - b.h} width={14} height={b.h + 14} rx={4} fill="#070924" />
                  {[0, 1, 2, 3].map((row) =>
                    Array.from({ length: b.cols }, (_, col) => (
                      <rect
                        key={`nw-${wi}-${bi}-${row}-${col}`}
                        x={bx + 10 + col * 20}
                        y={944 - b.h + row * 28}
                        width={12}
                        height={14}
                        rx={3}
                        fill={(row + col + bi) % 3 === 0 ? b.accent : '#38BDF8'}
                        opacity={(row + col) % 2 === 0 ? 0.72 : 0.28}
                      />
                    )),
                  )}
                </g>
              );
            })}

            <polygon
              points={`${win.x + 28},534 ${win.x + 84},534 ${win.x},805 ${win.x},705`}
              fill="#FFFFFF"
              opacity={0.08}
            />
            <polygon
              points={`${win.x + 104},534 ${win.x + 124},534 ${win.x},876 ${win.x},835`}
              fill="#7DD3FC"
              opacity={0.07}
            />
          </g>
        </g>
      ))}

      {/* Overhead Brushed Metallic Handrail & Gently Swaying Commuter Straps */}
      <rect x={-40} y={542} width={1160} height={14} fill="#334155" />
      <rect x={-40} y={542} width={1160} height={4.5} fill="#CBD5E1" opacity={0.78} />
      {[106, 488, 868].map((hx, idx) => {
        const sway = Math.sin(frame * 0.075 + idx * 1.5) * 4.5;
        return (
          <g key={`hstrap-${idx}`} transform={`translate(${hx}, 550) rotate(${sway})`}>
            <rect x={-7} y={-4} width={14} height={16} rx={4} fill="#64748B" />
            <rect x={-4.5} y={10} width={9} height={42} rx={4.5} fill="#1E293B" />
            <circle cx={0} cy={66} r={20} fill="none" stroke="url(#s1kGoldGrad)" strokeWidth={7.5} />
            <circle cx={0} cy={66} r={15.5} fill="none" stroke="#FEF9C3" strokeWidth={2} opacity={0.55} />
          </g>
        );
      })}

      {/* Vertical Cylindrical Stanchion Poles framing cabin depth */}
      {[448, 1002].map((px, idx) => (
        <g key={`pole-${idx}`}>
          <rect x={px - 9} y={425} width={18} height={940} fill="url(#s1kChromePole)" opacity={0.85} />
          <rect x={px - 14} y={1348} width={28} height={18} rx={6} fill="#334155" />
        </g>
      ))}

      {/* Lower Cabin Wall Backrest Panel */}
      <rect x={-40} y={954} width={1160} height={198} fill="#101B4A" />
      <rect x={-40} y={954} width={1160} height={7} fill="#38BDF8" opacity={0.28} />

      {/* Upholstered Metro Bench Backrest Cushion Pad */}
      <rect x={44} y={1006} width={992} height={128} rx={24} fill="#182764" />
      <rect x={44} y={1006} width={992} height={10} rx={5} fill="#38BDF8" opacity={0.2} />
      {[375, 705].map((sx) => (
        <line key={`bpad-${sx}`} x1={sx} y1={1016} x2={sx} y2={1126} stroke="#0B1338" strokeWidth={4} opacity={0.65} />
      ))}

      {/* Contoured Upholstered Metro Bench Seat (y=1136..1198) so seated commuters have full thighs, knees & sneakers! */}
      <rect x={-40} y={1136} width={1160} height={60} rx={18} fill="url(#s1kBenchSeat)" />
      <rect x={-40} y={1136} width={1160} height={9} rx={4.5} fill="#60A5FA" opacity={0.36} />
      {[375, 705].map((sx) => (
        <line key={`bseam-${sx}`} x1={sx} y1={1142} x2={sx} y2={1192} stroke="#0B1338" strokeWidth={5} opacity={0.7} />
      ))}

      {/* Under-bench shadow recess & base fascia */}
      <rect x={-40} y={1196} width={1160} height={164} fill="#0A1238" />
      <rect x={-40} y={1196} width={1160} height={24} fill="#050821" opacity={0.85} />

      {/* Seamless Reflective Metro Floor Deck (y=1358..1920) where all commuters' sneakers rest solidly! */}
      <rect x={-40} y={1358} width={1160} height={580} fill="url(#s1kFloorDeck)" />
      <rect x={-40} y={1358} width={1160} height={8} fill="#38BDF8" opacity={0.5} />
      {/* Ambient floor light puddles */}
      <ellipse cx={250} cy={1386} rx={175} ry={18} fill="#38BDF8" opacity={0.12} />
      <ellipse cx={745} cy={1386} rx={225} ry={18} fill="#F43F5E" opacity={0.07} />
    </g>
  );
};

/**
 * Authentic Full-Body Seated Kurzgesagt Hero Commuter (Left Foreground):
 * Editorial ~1:5.5 proportions, sculpted oval head with swept modern hair, slender neck,
 * structured teal bomber jacket with ribbed cuffs, BOTH articulated bent arms holding a glowing smartphone,
 * and seated navy trousers + crisp sneakers grounded cleanly on the metro floor.
 */
const HeroCommuter: React.FC<{ x: number; y: number; frame: number; enter: number }> = ({
  x,
  y,
  frame,
  enter,
}) => {
  const breathe = Math.sin(frame * 0.08) * 2.0;
  const blink = frame % 112 >= 106;
  const earPulse = 0.65 + 0.35 * Math.sin(frame * 0.24);
  const scanPulse = ((frame * 1.35) % 44) / 44;

  return (
    <g transform={`translate(${x}, ${y + (1 - enter) * 45}) scale(${clamp(enter, 0, 1.02)})`}>
      {/* Grounded Shoe Contact Shadows on Metro Floor */}
      <ellipse cx={18} cy={340} rx={94} ry={13} fill="#04071A" opacity={0.68} />

      {/* Seated Legs, Knees & Minimalist Kurzgesagt Sneakers (Grounded cleanly on floor) */}
      {/* Back/right leg */}
      <path d="M 8 116 L 66 134 C 84 140 92 156 90 178 L 78 318 L 42 318 L 46 182 L -2 166 Z" fill="#172554" />
      {/* Front/left leg */}
      <path d="M -48 118 L 28 138 C 48 144 56 160 54 182 L 42 322 L 4 322 L 10 186 L -50 166 Z" fill="#1E3A8A" />
      {/* Subtle thigh & shin rim light */}
      <path d="M -34 128 L 26 145 C 40 150 45 162 43 178 L 34 308" fill="none" stroke="#3B82F6" strokeWidth={4.5} strokeLinecap="round" opacity={0.35} />
      {/* Rolled trouser cuffs */}
      <rect x={38} y={306} width={44} height={14} rx={6} fill="#0F172A" />
      <rect x={0} y={310} width={46} height={14} rx={6} fill="#1E293B" />

      {/* Back Sneaker */}
      <g transform="translate(62, 324)">
        <path d="M -24 -6 L 12 -6 C 28 -6 38 4 38 14 L -24 14 Z" fill="#E2E8F0" />
        <path d="M -24 8 L 38 8 L 38 16 L -24 16 Z" fill="#94A3B8" />
        <rect x={-16} y={-2} width={22} height={6} rx={3} fill="#0EA5E9" />
      </g>
      {/* Front Sneaker */}
      <g transform="translate(24, 328)">
        <path d="M -24 -6 L 16 -6 C 32 -6 42 4 42 14 L -24 14 Z" fill="#FFFFFF" />
        <path d="M -24 8 L 42 8 L 42 16 L -24 16 Z" fill="#CBD5E1" />
        <rect x={-16} y={-2} width={24} height={6} rx={3} fill="#FACC15" />
      </g>

      {/* Upper Body Group */}
      <g transform={`translate(0, ${breathe})`}>
        {/* Far/right bent arm cradling back of smartphone */}
        <path
          d="M 32 -14 C 54 14 66 44 96 42"
          fill="none"
          stroke="#075985"
          strokeWidth={24}
          strokeLinecap="round"
        />
        <circle cx={102} cy={40} r={10.5} fill="#E07A5F" />

        {/* Streamlined Kurzgesagt Bomber Jacket Torso (tapered waist, clean silhouette) */}
        <path
          d="M -46 124 L -50 6 C -50 -24 -28 -40 0 -40 C 30 -40 48 -24 46 6 L 38 124 C 14 134 -18 134 -46 124 Z"
          fill="url(#s1kHeroJacket)"
        />
        {/* Hue-shifted back-left shadow + subtle stipple */}
        <path
          d="M -46 124 L -50 6 C -50 -24 -28 -40 -6 -40 C -20 -12 -22 64 -16 130 C -28 130 -38 128 -46 124 Z"
          fill="#075985"
          opacity={0.72}
        />
        <path
          d="M -46 124 L -50 6 C -50 -24 -28 -40 0 -40 C 30 -40 48 -24 46 6 L 38 124 Z"
          fill="url(#btS1StippleDark)"
          mask="url(#btS1StippleMaskDiag)"
          opacity={0.32}
        />

        {/* Ribbed dark-navy bomber hem & mustard crewneck peek */}
        <path d="M -45 112 C -18 120 14 120 39 112 L 38 124 C 14 134 -18 134 -46 124 Z" fill="#0F172A" />
        <path d="M -18 -40 Q 2 -20 22 -40 Z" fill="#FACC15" />
        {/* Crisp front zipper seam & pocket welt */}
        <line x1={12} y1={-24} x2={10} y2={116} stroke="#075985" strokeWidth={3} opacity={0.55} />
        <line x1={16} y1={72} x2={34} y2={78} stroke="#075985" strokeWidth={3.5} strokeLinecap="round" opacity={0.45} />

        {/* Subtle Cyan Screen Rim-Light bouncing onto Hero's jacket front */}
        <path d="M 30 -32 C 44 -20 48 -4 46 26 L 42 86" fill="none" stroke="#BAE6FD" strokeWidth={4} strokeLinecap="round" opacity={0.62} />

        {/* Slender Graceful Kurzgesagt Neck with crisp chin cast shadow */}
        <rect x={-11} y={-68} width={22} height={34} rx={10} fill="#E07A5F" />
        <ellipse cx={0} cy={-59} rx={12} ry={5.5} fill="#9A3412" opacity={0.42} />

        {/* Sculpted Oval Kurzgesagt Head with Modern Swept Hair */}
        <g transform="translate(4, -104)">
          {/* Back & nape hair silhouette hugging the skull naturally */}
          <path
            d="M -38 16 C -46 -4 -46 -34 -24 -48 C -4 -58 26 -54 38 -36 C 44 -26 44 -14 38 -6 C 18 -18 -14 -20 -32 4 L -32 18 Z"
            fill="#17153B"
          />
          {/* Sculpted face oval */}
          <ellipse cx={0} cy={2} rx={36} ry={42} fill="url(#s1kSkinWarm)" />

          {/* Soft phone-glow cyan highlight along front cheek & jaw */}
          <path d="M 31 12 A 36 42 0 0 1 12 41" fill="none" stroke="#BAE6FD" strokeWidth={4} strokeLinecap="round" opacity={0.68} />

          {/* Swept Kurzgesagt Hair Quiff & Temple Sideburn (reads unmistakably as hair, not a cap!) */}
          <path
            d="M -36 4 C -38 -14 -32 -36 -10 -46 C 10 -54 34 -46 42 -28 C 36 -20 26 -24 14 -26 C -6 -28 -22 -20 -28 -6 L -30 8 Z"
            fill="#1E1B4B"
          />
          {/* Layered front fringe tuft */}
          <path
            d="M 10 -46 C 28 -48 44 -38 45 -24 C 34 -28 22 -32 8 -34 Z"
            fill="#2E2A6B"
          />
          {/* Subtle hair sheen accent */}
          <path
            d="M -14 -38 C 4 -44 20 -42 32 -34"
            fill="none"
            stroke="#4338CA"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.55}
          />

          {/* Sculpted Ear + Glowing Active Turquoise/White Wireless Earbud */}
          <ellipse cx={-34} cy={5} rx={8} ry={11} fill="#FDBA8C" />
          <ellipse cx={-34} cy={5} rx={4} ry={6} fill="#E07A5F" opacity={0.42} />

          <g transform="translate(-32, 7)">
            <circle cx={0} cy={0} r={26 + earPulse * 6} fill="#38BDF8" opacity={0.2} />
            <circle cx={0} cy={0} r={18 + earPulse * 3.5} fill="none" stroke="#FEF08A" strokeWidth={3.5} opacity={0.85} />
            <circle cx={0} cy={0} r={8} fill="#F0F9FF" />
            <rect x={-2.4} y={2} width={4.8} height={14} rx={2.4} fill="#F0F9FF" />
            <circle cx={0} cy={0} r={3} fill="#38BDF8" />
          </g>

          {/* Refined Minimalist Kurzgesagt Face looking gently toward his smartphone */}
          <g transform="translate(13, 3)">
            <ellipse cx={-7} cy={12} rx={6} ry={3.2} fill="#FB7185" opacity={0.28} />
            {blink ? (
              <g>
                <line x1={-9} y1={-1} x2={-1} y2={-1} stroke="#1E1B4B" strokeWidth={2.8} strokeLinecap="round" />
                <line x1={9} y1={-1} x2={17} y2={-1} stroke="#1E1B4B" strokeWidth={2.8} strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <ellipse cx={-5} cy={-1} rx={3.4} ry={4.1} fill="#1E1B4B" />
                <circle cx={-3.8} cy={-2.5} r={1.2} fill="#FFFFFF" />
                <ellipse cx={13} cy={-1} rx={3.4} ry={4.1} fill="#1E1B4B" />
                <circle cx={14.2} cy={-2.5} r={1.2} fill="#FFFFFF" />
                <path d="M -10 -10 Q -5 -13 0 -10" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
                <path d="M 8 -10 Q 13 -13 18 -10" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
              </g>
            )}
            <path d="M 5 2 L 7 7 L 4 8" fill="none" stroke="#D97757" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 0 15 Q 6 19.5 11 14.5" fill="none" stroke="#1E1B4B" strokeWidth={2.6} strokeLinecap="round" />
          </g>
        </g>

        {/* Subtle directional cyan light fan cast from Smartphone screen onto Hero */}
        <polygon
          points="108,-6 102,42 18,-68 38,-126"
          fill="#38BDF8"
          opacity={0.14}
        />

        {/* Crisp Concentric Bluetooth Discovery Arcs pulsing softly from Smartphone */}
        <g transform="translate(120, -18) rotate(-26)">
          {[0, 1, 2].map((ri) => {
            const p = (scanPulse + ri * 0.33) % 1;
            const r = 16 + p * 44;
            return (
              <path
                key={`s1arc-${ri}`}
                d={`M ${-r * 0.6} ${-r * 0.72} A ${r} ${r} 0 0 1 ${r * 0.6} ${-r * 0.72}`}
                fill="none"
                stroke={ri === 1 ? '#FEF08A' : '#38BDF8'}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={Math.sin(p * Math.PI) * 0.8}
              />
            );
          })}
        </g>

        {/* Foreground Sculpted Left Arm (clean upper-arm & forearm taper with cuff) */}
        <g>
          {/* Subtle shadow under elbow separating arm cleanly from jacket torso */}
          <path
            d="M -32 -6 C -42 36 -28 74 14 74 C 46 74 72 60 96 44"
            fill="none"
            stroke="#064E75"
            strokeWidth={30}
            strokeLinecap="round"
            opacity={0.42}
          />
          {/* Main bomber sleeve */}
          <path
            d="M -36 -10 C -46 32 -32 70 10 70 C 42 70 70 56 94 40"
            fill="none"
            stroke="#0284C7"
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Upper sleeve specular highlight */}
          <path
            d="M -36 -10 C -44 30 -30 66 8 66 C 36 66 60 56 82 44"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.45}
          />
          {/* Ribbed dark cuff */}
          <line x1={84} y1={35} x2={92} y2={50} stroke="#0F172A" strokeWidth={8} strokeLinecap="round" />
          {/* Sculpted hand */}
          <circle cx={100} cy={38} r={11.5} fill="#FDBA8C" />

          {/* Detailed Glowing Smartphone held cleanly in Hero's hands */}
          <g transform="translate(116, 12) rotate(14)">
            <rect x={-21} y={-40} width={42} height={80} rx={11} fill="#0B1136" />
            <rect x={-16.5} y={-34} width={33} height={68} rx={7.5} fill="#0F255E" />
            <rect x={-12} y={-25} width={24} height={11.5} rx={3.5} fill="#38BDF8" />
            <rect x={-12} y={-9} width={24} height={10} rx={3} fill="#FEF08A" opacity={0.94} />
            <rect x={-12} y={5} width={18} height={8} rx={3} fill="#38BDF8" opacity={0.48} />
            <rect x={-8} y={25} width={16} height={3} rx={1.5} fill="#7DD3FC" opacity={0.75} />
          </g>
          {/* Thumb wrapping softly onto phone side */}
          <ellipse cx={102} cy={27} rx={8} ry={4.8} fill="#FFE4C4" transform="rotate(-20 102 27)" />
        </g>
      </g>
    </g>
  );
};

/**
 * Authentic Full-Body Seated Kurzgesagt Neighbor A (Center-Right):
 * Coral-rose knit turtleneck sweater with distinct articulated bent sleeves & warm coffee cup,
 * dark navy tapered trousers, cream sneakers planted on metro floor, sculpted dark-plum bob & top-knot,
 * minimalist glasses, nodding softly to music with competing coral earbud RF ripples.
 */
const NeighborCommuterA: React.FC<{ x: number; y: number; frame: number; enter: number }> = ({
  x,
  y,
  frame,
  enter,
}) => {
  const nod = Math.sin(frame * 0.13) * 2.2;
  const pulse = ((frame * 1.4) % 48) / 48;

  return (
    <g
      transform={`translate(${x}, ${y + (1 - enter) * 45}) scale(${clamp(enter, 0, 1)})`}
      opacity={0.96}
    >
      {/* Grounded contact shadow on metro floor */}
      <ellipse cx={-12} cy={340} rx={86} ry={12} fill="#04071A" opacity={0.62} />

      {/* Full Seated Legs & Cream Sneakers */}
      <path d="M -20 116 L -62 134 C -80 140 -86 156 -82 180 L -62 318 L -30 318 L -42 182 L 4 166 Z" fill="#1E1B4B" />
      <path d="M 38 118 L -18 138 C -36 144 -44 160 -40 182 L -20 322 L 14 322 L -4 184 L 42 164 Z" fill="#312E81" />
      {/* Back Shoe */}
      <g transform="translate(-50, 324)">
        <path d="M 20 -5 L -14 -5 C -28 -5 -36 4 -36 14 L 20 14 Z" fill="#CBD5E1" />
        <path d="M 20 8 L -36 8 L -36 15 L 20 15 Z" fill="#64748B" />
      </g>
      {/* Front Shoe */}
      <g transform="translate(-6, 328)">
        <path d="M 22 -5 L -16 -5 C -30 -5 -38 4 -38 14 L 22 14 Z" fill="#F8FAFC" />
        <path d="M 22 8 L -38 8 L -38 15 L 22 15 Z" fill="#94A3B8" />
        <rect x={-6} y={-1} width={18} height={5} rx={2.5} fill="#FB7185" />
      </g>

      {/* Upper Body */}
      <g transform={`translate(0, ${nod * 0.32})`}>
        {/* Trimmed Coral-Rose Sweater Torso so articulated bent arms read clearly */}
        <path
          d="M -38 122 L -42 8 C -42 -22 -24 -36 0 -36 C 24 -36 42 -22 42 8 L 36 122 C 12 132 -12 132 -38 122 Z"
          fill="url(#s1kNeighborAShirt)"
        />
        {/* Crisp rib hem + side shading */}
        <path
          d="M 8 -36 C 28 -32 42 -18 42 8 L 36 122 C 24 126 14 128 8 128 C 16 70 18 0 8 -36 Z"
          fill="#881337"
          opacity={0.55}
        />
        <path d="M -37 110 C -12 118 12 118 37 110 L 36 122 C 12 132 -12 132 -38 122 Z" fill="#881337" />
        {/* Cozy turtleneck collar */}
        <rect x={-16} y={-55} width={32} height={23} rx={9} fill="#BE185D" />
        <rect x={-14} y={-51} width={28} height={5} rx={2.5} fill="#FDA4AF" opacity={0.35} />

        {/* Subtle shadow creases separating bent arms from torso */}
        <path d="M -38 4 C -54 36 -46 70 -20 74" fill="none" stroke="#700B2A" strokeWidth={24} strokeLinecap="round" opacity={0.42} />
        <path d="M 38 4 C 54 36 44 70 10 74" fill="none" stroke="#5E0823" strokeWidth={24} strokeLinecap="round" opacity={0.45} />

        {/* Both Clearly Articulated Bent Sleeves holding a Warm Takeaway Coffee Cup */}
        <path d="M -40 -4 C -58 34 -48 70 -20 72" fill="none" stroke="#FB7185" strokeWidth={20} strokeLinecap="round" />
        <path d="M -40 -4 C -56 32 -46 66 -22 69" fill="none" stroke="#FDA4AF" strokeWidth={4.5} strokeLinecap="round" opacity={0.45} />
        <path d="M 40 -4 C 56 34 42 70 8 72" fill="none" stroke="#BE185D" strokeWidth={20} strokeLinecap="round" />

        {/* Warm Takeaway Coffee Cup with tiny animated steam curls */}
        <g transform="translate(-8, 64)">
          <path
            d={`M -6 -36 Q -10 -46 -4 -54`}
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.35 + 0.25 * Math.sin(frame * 0.14)}
          />
          <path
            d={`M 4 -38 Q 8 -48 2 -56`}
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.3 + 0.25 * Math.cos(frame * 0.14)}
          />
          <polygon points="-15,-22 15,-22 11,22 -11,22" fill="#F8FAFC" />
          <polygon points="-14,-6 14,-6 12,10 -12,10" fill="#F59E0B" />
          <rect x={-18} y={-29} width={36} height={8.5} rx={4} fill="#E2E8F0" />
          {/* Warm cupped hands wrapping cleanly onto sleeve & cup */}
          <ellipse cx={-15} cy={8} rx={9.5} ry={7.5} fill="#F4B678" />
          <ellipse cx={14} cy={8} rx={9.5} ry={7.5} fill="#E59E5D" />
        </g>

        {/* Gently Nodding Head with Integrated Sculpted Bob & High Top-Knot */}
        <g transform={`translate(-2, -98) rotate(${nod * 0.5})`}>
          {/* Integrated high top-knot & back hair drape (zero detached circle!) */}
          <path
            d="M 8 -34 C 12 -58 34 -62 40 -42 C 44 -28 32 -18 18 -20 Z"
            fill="#2E1065"
          />
          <path
            d="M 18 -46 C 24 -54 34 -52 36 -42"
            fill="none"
            stroke="#7E22CE"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Flowing back-of-head bob framing the face */}
          <path
            d="M 36 16 C 42 -6 40 -36 16 -46 C -12 -54 -38 -36 -40 -6 C -42 12 -34 24 -26 28 L -18 14 L 24 14 Z"
            fill="#2E1065"
          />

          {/* Sculpted Oval Face */}
          <ellipse cx={0} cy={2} rx={33} ry={39} fill="url(#s1kSkinAmber)" />

          {/* Swept side-parted bob bangs curving naturally above glasses */}
          <path
            d="M 34 -4 C 34 -28 16 -44 -8 -42 C -28 -40 -38 -24 -36 -4 C -24 -16 -6 -24 14 -20 C 24 -18 30 -12 34 -4 Z"
            fill="#2E1065"
          />
          <path d="M 18 -34 C 2 -40 -14 -38 -24 -28" fill="none" stroke="#9333EA" strokeWidth={3.5} strokeLinecap="round" opacity={0.52} />

          {/* Minimalist round glasses & relaxed music-listening eyes */}
          <g transform="translate(-10, 3)">
            <ellipse cx={16} cy={10} rx={5} ry={2.6} fill="#FB7185" opacity={0.28} />
            <circle cx={-8} cy={-2} r={9} fill="none" stroke="#1E1B4B" strokeWidth={2.6} />
            <circle cx={13} cy={-2} r={9} fill="none" stroke="#1E1B4B" strokeWidth={2.6} />
            <line x1={1} y1={-2} x2={4} y2={-2} stroke="#1E1B4B" strokeWidth={2.6} />
            <path d="M -12 -1 Q -8 -5 -4 -1" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
            <path d="M 9 -1 Q 13 -5 17 -1" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
            <path d="M -2 13 Q 3 17.5 8 13" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
          </g>

          {/* Sculpted Ear + Competing Coral Earbud & Pulsing RF Ripples */}
          <ellipse cx={32} cy={5} rx={7} ry={9.5} fill="#F4B678" />
          <g transform="translate(31, 6)">
            <circle cx={0} cy={0} r={14 + pulse * 28} fill="none" stroke="#FB7185" strokeWidth={3.5} opacity={Math.sin(pulse * Math.PI) * 0.85} />
            <circle cx={0} cy={0} r={7} fill="#FBCFE8" />
            <rect x={-2.2} y={2} width={4.4} height={12.5} rx={2.2} fill="#FBCFE8" />
            <circle cx={0} cy={0} r={2.8} fill="#F43F5E" />
          </g>
          {/* Floating coral music note cleanly clear of dotted pointer line */}
          <g transform={`translate(-52, ${-34 + Math.sin(frame * 0.14) * 5}) scale(0.34)`} opacity={0.85}>
            <ellipse cx={-12} cy={22} rx={16} ry={12} fill="#FB7185" transform="rotate(-18 -12 22)" />
            <rect x={0} y={-36} width={9} height={58} rx={4.5} fill="#FB7185" />
            <path d="M 4 -36 Q 32 -28 28 -4 Q 18 -18 4 -16 Z" fill="#FB7185" />
          </g>
        </g>
      </g>
    </g>
  );
};

/**
 * Authentic Full-Body Seated Kurzgesagt Neighbor B (Far Right):
 * Royal violet hoodie with distinct articulated sleeves & ribbed cuffs, warm ochre chinos,
 * dark sneakers planted on metro floor, reading a glowing e-reader/tablet on lap,
 * sculpted wavy dark-espresso Kurzgesagt hair, wearing a competing violet earbud.
 */
const NeighborCommuterB: React.FC<{ x: number; y: number; frame: number; enter: number }> = ({
  x,
  y,
  frame,
  enter,
}) => {
  const breathe = Math.cos(frame * 0.085) * 2.0;
  const pulse = (((frame * 1.4 + 22) % 48) + 48) % 48 / 48;

  return (
    <g
      transform={`translate(${x}, ${y + (1 - enter) * 45}) scale(${clamp(enter, 0, 1)})`}
      opacity={0.94}
    >
      {/* Grounded contact shadow on metro floor */}
      <ellipse cx={-12} cy={340} rx={86} ry={12} fill="#04071A" opacity={0.58} />

      {/* Full Seated Legs (warm ochre chinos) & Dark Indigo Sneakers */}
      <path d="M -20 116 L -66 134 C -84 140 -90 156 -86 180 L -72 318 L -38 318 L -46 182 L 4 166 Z" fill="#B45309" />
      <path d="M 38 118 L -22 138 C -40 144 -48 160 -44 182 L -30 322 L 4 322 L -6 184 L 42 164 Z" fill="#D97706" />
      {/* Back Sneaker */}
      <g transform="translate(-56, 324)">
        <path d="M 20 -5 L -16 -5 C -30 -5 -38 4 -38 14 L 20 14 Z" fill="#1E293B" />
        <path d="M 20 8 L -38 8 L -38 15 L 20 15 Z" fill="#CBD5E1" />
      </g>
      {/* Front Sneaker */}
      <g transform="translate(-14, 328)">
        <path d="M 20 -5 L -16 -5 C -30 -5 -38 4 -38 14 L 20 14 Z" fill="#334155" />
        <path d="M 20 8 L -38 8 L -38 15 L 20 15 Z" fill="#F8FAFC" />
        <rect x={-8} y={-1} width={18} height={5} rx={2.5} fill="#A78BFA" />
      </g>

      {/* Upper Body */}
      <g transform={`translate(0, ${breathe})`}>
        {/* Trimmed Royal Violet Hoodie Torso so articulated arms separate crisply */}
        <path
          d="M -38 122 L -42 8 C -42 -22 -24 -36 0 -36 C 24 -36 42 -22 42 8 L 36 122 C 12 132 -12 132 -38 122 Z"
          fill="url(#s1kNeighborBShirt)"
        />
        <path
          d="M 8 -36 C 28 -32 42 -18 42 8 L 36 122 C 24 126 14 128 8 128 C 16 70 18 0 8 -36 Z"
          fill="#4C1D95"
          opacity={0.58}
        />
        <path d="M -37 110 C -12 118 12 118 37 110 L 36 122 C 12 132 -12 132 -38 122 Z" fill="#3B0764" />
        {/* Sculpted hood fold & crisp white drawstrings */}
        <path d="M -28 -34 Q 0 -10 28 -34 Q 18 -44 0 -38 Q -18 -44 -28 -34 Z" fill="#4C1D95" />
        <line x1={-10} y1={-20} x2={-11} y2={20} stroke="#E2E8F0" strokeWidth={3} strokeLinecap="round" />
        <line x1={10} y1={-20} x2={11} y2={16} stroke="#E2E8F0" strokeWidth={3} strokeLinecap="round" />

        {/* Subtle shadow creases separating bent hoodie sleeves from torso */}
        <path d="M -38 4 C -56 38 -48 74 -24 84" fill="none" stroke="#3B0764" strokeWidth={24} strokeLinecap="round" opacity={0.44} />
        <path d="M 38 4 C 54 38 42 74 10 84" fill="none" stroke="#2E1065" strokeWidth={24} strokeLinecap="round" opacity={0.46} />

        {/* Both Clearly Articulated Bent Sleeves holding a sleek glowing Tablet/E-Reader */}
        <path d="M -40 -4 C -58 36 -50 74 -24 82" fill="none" stroke="#8B5CF6" strokeWidth={20} strokeLinecap="round" />
        <path d="M -40 -4 C -56 34 -48 70 -26 78" fill="none" stroke="#C4B5FD" strokeWidth={4.5} strokeLinecap="round" opacity={0.4} />
        <path d="M 40 -4 C 56 36 42 74 10 82" fill="none" stroke="#5B21B6" strokeWidth={20} strokeLinecap="round" />

        {/* Tilted Glowing E-Reader / Tablet held cleanly in both hands */}
        <g transform="translate(-8, 82) rotate(-8)">
          <rect x={-30} y={-15} width={60} height={34} rx={7} fill="#0F172A" />
          <rect x={-25} y={-10.5} width={50} height={25} rx={4.5} fill="#1E3A8A" />
          <rect x={-20} y={-6} width={22} height={4} rx={2} fill="#7DD3FC" opacity={0.75} />
          <rect x={-20} y={2} width={34} height={4} rx={2} fill="#38BDF8" opacity={0.5} />
          <ellipse cx={-23} cy={4} rx={9} ry={7.5} fill="#E4A878" />
          <ellipse cx={23} cy={4} rx={9} ry={7.5} fill="#CC8E5E" />
        </g>

        {/* Slender Neck & Sculpted Oval Head */}
        <rect x={-10} y={-62} width={20} height={28} rx={9} fill="#B86B43" />
        <ellipse cx={0} cy={-55} rx={11} ry={5} fill="#7C2D12" opacity={0.35} />

        <g transform="translate(-2, -96)">
          {/* Cohesive Sculpted Wavy Dark-Indigo/Espresso Kurzgesagt Hair (zero detached blobs!) */}
          <path
            d="M 34 12 C 42 -6 40 -36 16 -46 C -4 -54 -28 -48 -36 -30 C -40 -22 -38 -12 -32 -6 C -14 -18 14 -18 30 4 Z"
            fill="#1E1B4B"
          />
          <ellipse cx={0} cy={2} rx={33} ry={39} fill="url(#s1kSkinOlive)" />

          {/* Clean sculpted wavy top volume & subtle sideburn framing face */}
          <path
            d="M 34 -2 C 36 -26 22 -48 -4 -48 C -24 -48 -38 -36 -36 -18 C -26 -24 -10 -28 8 -22 C 20 -18 28 -10 34 -2 Z"
            fill="#27205E"
          />
          <path
            d="M -22 -36 C -4 -44 14 -42 26 -30"
            fill="none"
            stroke="#6366F1"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.55}
          />

          {/* Calm warm minimalist Kurzgesagt face glancing gently down toward tablet */}
          <g transform="translate(-11, 4)">
            <ellipse cx={-6} cy={0} rx={3.1} ry={3.7} fill="#1E1B4B" />
            <circle cx={-7.1} cy={-1.2} r={1.1} fill="#FFFFFF" />
            <ellipse cx={12} cy={0} rx={3.1} ry={3.7} fill="#1E1B4B" />
            <circle cx={10.9} cy={-1.2} r={1.1} fill="#FFFFFF" />
            <path d="M -10 -8 Q -6 -10 -2 -8" fill="none" stroke="#1E1B4B" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M 8 -8 Q 12 -10 16 -8" fill="none" stroke="#1E1B4B" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M 3 3 L 1 7 L 4 8" fill="none" stroke="#B86B43" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -2 13 Q 3 17 8 13" fill="none" stroke="#1E1B4B" strokeWidth={2.4} strokeLinecap="round" />
          </g>

          {/* Sculpted Ear + Competing Violet Earbud & Pulsing RF Ripples */}
          <ellipse cx={32} cy={5} rx={7} ry={9.5} fill="#E4A878" />
          <g transform="translate(31, 6)">
            <circle cx={0} cy={0} r={14 + pulse * 28} fill="none" stroke="#C084FC" strokeWidth={3.5} opacity={Math.sin(pulse * Math.PI) * 0.85} />
            <circle cx={0} cy={0} r={7} fill="#DDD6FE" />
            <rect x={-2.2} y={2} width={4.4} height={12.5} rx={2.2} fill="#DDD6FE" />
            <circle cx={0} cy={0} r={2.8} fill="#A855F7" />
          </g>
        </g>
      </g>
    </g>
  );
};

/**
 * Scene 1 (0..187f): Studio-Grade Kurzgesagt Twilight Metro Establishing Shot!
 * Full-body seated Kurzgesagt commuters with true anatomical silhouettes & grounded shoes on the metro floor.
 */
export const Scene1Metro: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const heroIn = spring({ frame: Math.max(0, localFrame - 3), fps, config: { damping: 13, stiffness: 150 } });
  const lensPop = spring({ frame: Math.max(0, localFrame - 18), fps, config: { damping: 10, stiffness: 175 } });
  const neighborsIn = spring({ frame: Math.max(0, localFrame - 36), fps, config: { damping: 12, stiffness: 148 } });
  const qPop = spring({ frame: Math.max(0, localFrame - 72), fps, config: { damping: 9, stiffness: 185 } });

  const camScale = 1 + interpolate(localFrame, [0, S1_DUR], [0, 0.042], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });

  return (
    <KurzgesagtWorldStage motif="twilightCity" frame={localFrame} cameraScale={camScale} showSunbeams={false}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS1" />
        <Scene1StudioDefs />

        {/* Full-bleed Studio Kurzgesagt Twilight Metro Interior */}
        <MetroCabinArchitecture frame={localFrame} />

        {/* Full-Body Seated Neighbor Commuters (right of center stanchion pole) */}
        <NeighborCommuterA x={646} y={1025} frame={localFrame + 14} enter={neighborsIn} />
        <NeighborCommuterB x={872} y={1025} frame={localFrame + 38} enter={neighborsIn} />

        {/* Full-Body Seated Hero Commuter (left of center stanchion pole) */}
        <HeroCommuter x={236} y={1025} frame={localFrame} enter={heroIn} />

        {/* Studio Precision Kurzgesagt Macro Magnifier Loupe highlighting YOUR Earbud */}
        <g transform={`translate(258, 682) scale(${clamp(lensPop, 0, 1.07)})`}>
          <SteppedHalo cx={0} cy={0} rx={162} color="#FACC15" innerColor="#38BDF8" opacity={0.85} />

          {/* Curved golden callout tether linking the loupe cleanly down to Hero's ear */}
          <path
            d="M -46 114 Q -66 176 -50 232"
            fill="none"
            stroke="#FACC15"
            strokeWidth={5.5}
            strokeDasharray="11 11"
            strokeLinecap="round"
          />

          {/* Outer rotating radar precision tick ring */}
          <g transform={`rotate(${localFrame * 0.85})`}>
            <circle cx={0} cy={0} r={138} fill="none" stroke="#38BDF8" strokeWidth={5} strokeDasharray="24 18" strokeLinecap="round" />
            {[0, 90, 180, 270].map((deg) => (
              <rect
                key={`ltick-${deg}`}
                x={-3.5}
                y={-152}
                width={7}
                height={18}
                rx={3.5}
                fill="#FEF08A"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* Main beveled glass lens ring */}
          <circle cx={0} cy={0} r={118} fill="url(#s1kLoupeBg)" stroke="url(#s1kGoldGrad)" strokeWidth={10} />
          <circle cx={0} cy={0} r={108} fill="none" stroke="#38BDF8" strokeWidth={3} opacity={0.45} />

          <clipPath id="s1kLoupeGlassClip">
            <circle cx={0} cy={0} r={108} />
          </clipPath>
          <g clipPath="url(#s1kLoupeGlassClip)">
            <polygon points="-130,-70 -50,-140 120,40 40,110" fill="#7DD3FC" opacity={0.09} />
            <KurzgesagtEarbud
              x={8}
              y={22}
              scale={0.46}
              frame={localFrame}
              mood="happy"
              stipplePrefix="btS1"
              showFloorShadow={false}
            />
          </g>

          {/* Clean unboxed editorial pointer label ABOVE the rotating outer tick ring */}
          <g transform="translate(0, -178)">
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={30}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 13, 54, 0.96))' }}
            >
              هدفون تو
            </text>
            <line x1={-42} y1={16} x2={42} y2={16} stroke="#FACC15" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
          </g>
        </g>

        {/* Neighbor earbuds unboxed editorial callout floating above both neighbors */}
        {localFrame >= 52 ? (
          <g
            transform="translate(766, 816)"
            opacity={interpolate(localFrame, [52, 72], [0, 1], clampOpts)}
          >
            {/* Accurate dotted pointer lines landing directly on both neighbors' glowing earbuds */}
            <path d="M -88 18 L -91 90 M 118 18 L 135 90" fill="none" stroke="#FB7185" strokeWidth={3.5} strokeDasharray="8 8" strokeLinecap="round" opacity={0.88} />
            <circle cx={-88} cy={18} r={4.5} fill="#FB7185" />
            <circle cx={118} cy={18} r={4.5} fill="#FB7185" />
            <line x1={-88} y1={18} x2={118} y2={18} stroke="#FB7185" strokeWidth={3} opacity={0.7} />
            <text
              x={15}
              y={4}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={29}
              fontWeight={900}
              fill="#FFE4E6"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(16, 8, 42, 0.96))' }}
            >
              هدفون‌های بغل‌دستی
            </text>
          </g>
        ) : null}

        {/* Sculpted Golden Question Medallion hovering cleanly in center window open space */}
        <g transform={`translate(544, ${736 + Math.sin(localFrame * 0.12) * 7}) scale(${clamp(qPop, 0, 1.12)})`}>
          <circle cx={0} cy={0} r={82} fill="#FACC15" opacity={0.14} />
          <circle cx={0} cy={6} r={62} fill="#090D36" opacity={0.55} />
          <circle cx={0} cy={0} r={62} fill="#1A1554" stroke="url(#s1kGoldGrad)" strokeWidth={8} />
          <text
            x={0}
            y={24}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={82}
            fontWeight={900}
            fill="#FEF08A"
          >
            ؟
          </text>
        </g>

        <PopBurst x={258} y={668} localFrame={localFrame - 20} color="#FACC15" secondary="#38BDF8" radius={175} />
        <KurzgesagtHeadline text="کدوم هدفون؟" size={86} y={315} scale={clamp(heroIn, 0, 1.04)} />
      </svg>
    </KurzgesagtWorldStage>
  );
};
