import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';
import { KurzgesagtEarbud, KurzgesagtHeadline } from '../props/Characters';
import {
  DiamondSparkles,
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
 * Authentic Kurzgesagt multi-stop atmospheric gradients, cabin lighting,
 * directional rim highlights, and glass lens reflections.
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
      <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.22" />
      <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.07" />
      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
    </linearGradient>

    {/* Phone screen cyan-gold volumetric spotlight cone */}
    <linearGradient id="s1kPhoneBeam" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.46" />
      <stop offset="52%" stopColor="#7DD3FC" stopOpacity="0.16" />
      <stop offset="100%" stopColor="#FEF08A" stopOpacity="0.03" />
    </linearGradient>

    {/* Brushed cylindrical metallic handrail / stanchion pole */}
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
      <stop offset="30%" stopColor="#1B2B6B" />
      <stop offset="100%" stopColor="#0E1742" />
    </linearGradient>

    {/* Metro floor reflective deck gradient */}
    <linearGradient id="s1kFloorDeck" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#0B143D" />
      <stop offset="40%" stopColor="#080D2B" />
      <stop offset="100%" stopColor="#05071C" />
    </linearGradient>

    {/* Hero commuter warm teal-to-cerulean jacket */}
    <linearGradient id="s1kHeroJacket" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#38BDF8" />
      <stop offset="48%" stopColor="#0284C7" />
      <stop offset="100%" stopColor="#075985" />
    </linearGradient>

    {/* Hero warm peach skin with directional shadow */}
    <linearGradient id="s1kHeroSkin" x1="15%" y1="10%" x2="90%" y2="95%">
      <stop offset="0%" stopColor="#FED7AA" />
      <stop offset="55%" stopColor="#FDBA74" />
      <stop offset="100%" stopColor="#EA580C" />
    </linearGradient>

    {/* Neighbor A coral-rose cozy sweater */}
    <linearGradient id="s1kNeighborAShirt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#F43F5E" />
      <stop offset="55%" stopColor="#BE185D" />
      <stop offset="100%" stopColor="#831843" />
    </linearGradient>

    {/* Neighbor B royal plum hoodie */}
    <linearGradient id="s1kNeighborBShirt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#8B5CF6" />
      <stop offset="55%" stopColor="#6D28D9" />
      <stop offset="100%" stopColor="#4C1D95" />
    </linearGradient>

    {/* Macro magnifier loupe inner backdrop */}
    <linearGradient id="s1kLoupeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#0F2A6B" />
      <stop offset="60%" stopColor="#091542" />
      <stop offset="100%" stopColor="#070B28" />
    </linearGradient>

    {/* Warm amber gold gradient for question medallion & metallic accents */}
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
      <rect x={-40} y={0} width={1160} height={1420} fill="url(#s1kCabinWall)" />

      {/* Curved upper ceiling cove architecture framing the top safe-zone headline */}
      <path d="M -40 0 L 1120 0 L 1120 430 Q 540 385 -40 430 Z" fill="#080C2B" />
      {/* Subtle stepped Kurzgesagt atmospheric arch glow & ribbed ceiling seams behind headline */}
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

      {/* Subtle sleek transit route strip above windows (authentic metro detail!) */}
      <rect x={64} y={482} width={952} height={32} rx={16} fill="#0B1338" />
      <line x1={120} y1={498} x2={960} y2={498} stroke="#1E3A8A" strokeWidth={5} strokeLinecap="round" />
      {[160, 310, 460, 610, 760, 910].map((sx, idx) => (
        <circle
          key={`stn-${idx}`}
          cx={sx}
          cy={498}
          r={idx === 2 ? 7.5 : 5}
          fill={idx === 2 ? '#FACC15' : idx < 2 ? '#38BDF8' : '#334155'}
        />
      ))}

      {/* Three Panoramic Beveled Metro Windows with Multi-Layer Twilight Sunset Skyline */}
      {WINDOW_SPECS.map((win, wi) => (
        <g key={win.id}>
          {/* Outer recessed dark bezel & lower metallic sill */}
          <rect x={win.x - 10} y={536} width={win.w + 20} height={416} rx={44} fill="#080D2E" />
          <rect x={win.x - 8} y={942} width={win.w + 16} height={16} rx={8} fill="#334155" />
          <rect x={win.x} y={942} width={win.w} height={5} rx={2.5} fill="#7DD3FC" opacity={0.5} />

          <clipPath id={win.id}>
            <rect x={win.x} y={546} width={win.w} height={392} rx={36} />
          </clipPath>

          <g clipPath={`url(#${win.id})`}>
            {/* Vivid twilight-to-coral sunset sky */}
            <rect x={win.x} y={546} width={win.w} height={392} fill="url(#s1kTwilightSky)" />

            {/* Soft stepped sunset sun-glow halo on horizon */}
            <circle cx={win.x + win.w * 0.55} cy={925} r={190} fill="#FDBA74" opacity={0.18} />
            <circle cx={win.x + win.w * 0.55} cy={925} r={115} fill="#FEF08A" opacity={0.22} />

            {/* Crescent moon cleanly placed in upper-right of center window */}
            {wi === 1 ? (
              <g transform={`translate(${win.x + 236}, 600)`}>
                <circle cx={0} cy={0} r={22} fill="#FEF08A" opacity={0.94} />
                <circle cx={8} cy={-5} r={19} fill="#1B1554" />
              </g>
            ) : null}

            {/* Tiny twinkling twilight stars */}
            {[0, 1, 2, 3].map((st) => (
              <circle
                key={`wst-${wi}-${st}`}
                cx={win.x + 38 + st * 72}
                cy={580 + ((st * 29 + wi * 17) % 68)}
                r={2.5}
                fill="#FEF9C3"
                opacity={0.45 + 0.4 * Math.sin(frame * 0.1 + st + wi)}
              />
            ))}

            {/* Drifting Kurzgesagt sunset cloud pills */}
            <g opacity={0.32}>
              <rect
                x={win.x - 40 + (((120 - cloudDrift + wi * 95) % 360) + 360) % 360 - 60}
                y={668}
                width={136}
                height={24}
                rx={12}
                fill="#FBCFE8"
              />
              <rect
                x={win.x - 40 + (((270 - cloudDrift * 0.7 + wi * 110) % 360) + 360) % 360 - 60}
                y={712}
                width={110}
                height={18}
                rx={9}
                fill="#FDBA74"
              />
            </g>

            {/* Far Parallax Silhouetted Skyscraper Layer (soft violet-indigo aerial perspective) */}
            {SKYLINE_FAR.map((b, bi) => {
              const bx = win.x - 110 + (((b.offset - farScroll + wi * 165) % 520) + 520) % 520;
              return (
                <g key={`fsky-${wi}-${bi}`}>
                  <rect x={bx} y={940 - b.h} width={b.w} height={b.h + 12} rx={8} fill="#25165C" opacity={0.78} />
                  {/* Tiny red aviation antenna spire on tall towers */}
                  {bi % 2 === 0 ? (
                    <g>
                      <line x1={bx + b.w / 2} y1={940 - b.h} x2={bx + b.w / 2} y2={912 - b.h} stroke="#4C1D95" strokeWidth={3} />
                      <circle
                        cx={bx + b.w / 2}
                        cy={910 - b.h}
                        r={3.5}
                        fill="#FB7185"
                        opacity={0.45 + 0.55 * Math.sin(frame * 0.22 + bi)}
                      />
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* Near Parallax Passing City Blocks with Crisp Warm Lit Windows */}
            {SKYLINE_NEAR.map((b, bi) => {
              const bx = win.x - 95 + (((b.offset - nearScroll + wi * 195) % 520) + 520) % 520;
              return (
                <g key={`nsky-${wi}-${bi}`}>
                  <rect x={bx} y={942 - b.h} width={b.w} height={b.h + 14} rx={7} fill="#0D113B" />
                  <rect x={bx + b.w - 14} y={942 - b.h} width={14} height={b.h + 14} rx={4} fill="#070924" />
                  {[0, 1, 2, 3].map((row) =>
                    Array.from({ length: b.cols }, (_, col) => (
                      <rect
                        key={`nw-${wi}-${bi}-${row}-${col}`}
                        x={bx + 10 + col * 20}
                        y={956 - b.h + row * 28}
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

            {/* Crisp diagonal Kurzgesagt window glass specular sheen */}
            <polygon
              points={`${win.x + 28},546 ${win.x + 84},546 ${win.x},815 ${win.x},715`}
              fill="#FFFFFF"
              opacity={0.08}
            />
            <polygon
              points={`${win.x + 104},546 ${win.x + 124},546 ${win.x},888 ${win.x},845`}
              fill="#7DD3FC"
              opacity={0.07}
            />
          </g>
        </g>
      ))}

      {/* Subtle Low-Contrast Background Standing Commuter Silhouette (adds true inhabited depth!) */}
      <g opacity={0.32} transform={`translate(490, ${842 + Math.sin(frame * 0.06) * 2.5})`}>
        <circle cx={0} cy={-110} r={34} fill="#0A1038" />
        <path d="M -52 120 L -46 -42 A 46 38 0 0 1 46 -42 L 52 120 Z" fill="#0A1038" />
        {/* Raised arm reaching up toward overhead strap */}
        <path d="M 28 -44 L 36 -180" stroke="#0A1038" strokeWidth={18} strokeLinecap="round" />
      </g>

      {/* Overhead Brushed Metallic Handrail & Gently Swaying Commuter Straps (clear of loupe & question badge) */}
      <rect x={-40} y={554} width={1160} height={14} fill="#334155" />
      <rect x={-40} y={554} width={1160} height={4.5} fill="#CBD5E1" opacity={0.78} />
      {[118, 488, 868].map((hx, idx) => {
        const sway = Math.sin(frame * 0.075 + idx * 1.5) * 4.5;
        return (
          <g key={`hstrap-${idx}`} transform={`translate(${hx}, 562) rotate(${sway})`}>
            <rect x={-7} y={-4} width={14} height={16} rx={4} fill="#64748B" />
            <rect x={-4.5} y={10} width={9} height={44} rx={4.5} fill="#1E293B" />
            <circle cx={0} cy={70} r={22} fill="none" stroke="url(#s1kGoldGrad)" strokeWidth={8} />
            <circle cx={0} cy={70} r={17} fill="none" stroke="#FEF9C3" strokeWidth={2} opacity={0.55} />
          </g>
        );
      })}

      {/* Vertical Cylindrical Stanchion Poles positioned cleanly between Hero/Loupe & Neighbors (zero tangents!) */}
      {[448, 992].map((px, idx) => (
        <g key={`pole-${idx}`}>
          <rect x={px - 10} y={425} width={20} height={940} fill="url(#s1kChromePole)" opacity={0.85} />
          <rect x={px - 14} y={1345} width={28} height={18} rx={6} fill="#334155" />
        </g>
      ))}

      {/* Lower cabin wall paneling */}
      <rect x={-40} y={968} width={1160} height={240} fill="#101B4A" />
      <rect x={-40} y={968} width={1160} height={7} fill="#38BDF8" opacity={0.28} />

      {/* Contoured Upholstered Metro Bench Seat (with cushion seams & metallic base plinth) */}
      <rect x={-40} y={1166} width={1160} height={58} rx={18} fill="url(#s1kBenchSeat)" />
      {/* Top cyan specular bevel along bench cushion */}
      <rect x={-40} y={1166} width={1160} height={10} rx={5} fill="#60A5FA" opacity={0.35} />
      {/* Cushion divider seams */}
      {[380, 720].map((sx) => (
        <line key={`bseam-${sx}`} x1={sx} y1={1172} x2={sx} y2={1220} stroke="#0B1338" strokeWidth={5} opacity={0.7} />
      ))}
      {/* Under-bench shadow recess & base fascia */}
      <rect x={-40} y={1224} width={1160} height={138} fill="#0A1238" />
      <rect x={-40} y={1224} width={1160} height={18} fill="#060A24" opacity={0.75} />

      {/* Seamless Reflective Metro Floor Deck extending full-bleed down to y=1920 */}
      <rect x={-40} y={1360} width={1160} height={580} fill="url(#s1kFloorDeck)" />
      <rect x={-40} y={1360} width={1160} height={8} fill="#38BDF8" opacity={0.55} />
      {/* Subtle perspective floor tile lines & soft ambient puddle light */}
      <ellipse cx={275} cy={1415} rx={210} ry={22} fill="#38BDF8" opacity={0.1} />
      <ellipse cx={730} cy={1415} rx={240} ry={22} fill="#F43F5E" opacity={0.07} />
    </g>
  );
};

/**
 * Bespoke Studio-Grade Kurzgesagt Hero Commuter (Left Foreground):
 * Layered cerulean-teal jacket with collar, backpack strap, directional screen bounce-light,
 * sculpted hair, expressive eyes, glowing white-cyan earbud, and detailed smartphone in hand!
 */
const HeroCommuter: React.FC<{
  x: number;
  y: number;
  frame: number;
  enter: number;
}> = ({ x, y, frame, enter }) => {
  const breathe = Math.sin(frame * 0.085) * 3.5;
  const blink = frame % 108 >= 102;
  const earPulse = 0.65 + 0.35 * Math.sin(frame * 0.24);

  return (
    <g transform={`translate(${x}, ${y + breathe + (1 - enter) * 65}) scale(${clamp(enter, 0, 1.03)})`}>
      {/* Soft contact shadow on bench cushion */}
      <ellipse cx={4} cy={184} rx={118} ry={18} fill="#060A24" opacity={0.55} />

      {/* Layered Jacket Torso with Sculpted Shoulders */}
      <path d="M -104 184 L -102 88 A 102 84 0 0 1 102 88 L 104 184 Z" fill="url(#s1kHeroJacket)" />
      {/* Left/back hue-shifted cel shadow + directional stipple */}
      <path
        d="M -104 184 L -102 88 A 102 84 0 0 1 -16 14 C -46 56 -52 128 -38 184 Z"
        fill="#075985"
        opacity={0.72}
      />
      <path
        d="M -104 184 L -102 88 A 102 84 0 0 1 102 88 L 104 184 Z"
        fill="url(#btS1StippleDark)"
        mask="url(#btS1StippleMaskDiag)"
        opacity={0.42}
      />

      {/* Inner warm mustard-gold crewneck shirt V-cut & crisp collar lapels */}
      <path d="M -38 16 Q 0 58 38 16 L 26 6 Q 0 38 -26 6 Z" fill="#FACC15" />
      <path d="M -46 18 L -18 52 L -36 72 L -60 32 Z" fill="#0369A1" />
      <path d="M 46 18 L 18 52 L 36 72 L 60 32 Z" fill="#38BDF8" />

      {/* Diagonal charcoal-indigo backpack strap across left shoulder (signature Kurzgesagt character detail!) */}
      <path d="M -68 24 C -42 74 -34 134 -36 184 L -66 184 C -68 134 -74 78 -92 38 Z" fill="#1E1B4B" />
      <rect x={-64} y={118} width={28} height={14} rx={5} fill="#FACC15" />

      {/* Warm cyan rim-light edge on right shoulder from smartphone glow */}
      <path
        d="M 54 22 A 96 80 0 0 1 100 92 L 102 152"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.72}
      />

      {/* Neck with cast chin shadow */}
      <rect x={-22} y={-10} width={44} height={42} rx={16} fill="#EA580C" />
      <ellipse cx={0} cy={-2} rx={24} ry={10} fill="#9A3412" opacity={0.45} />

      {/* Sculpted Kurzgesagt Spherical Head with 3-Stop Warm Skin Gradient */}
      <circle cx={0} cy={-60} r={66} fill="url(#s1kHeroSkin)" />
      {/* Subtle warm cyan phone-bounce rim light on lower-right cheek */}
      <path
        d="M 54 -30 A 66 66 0 0 1 18 2"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth={7}
        strokeLinecap="round"
        opacity={0.68}
      />

      {/* Rich Layered Swept Hair Silhouette with Cobalt Highlight Band */}
      <path
        d="M -68 -48 A 68 68 0 0 1 66 -72 C 56 -88 34 -94 12 -86 C -14 -78 -36 -86 -54 -64 C -62 -56 -66 -52 -68 -48 Z"
        fill="#1E1B4B"
      />
      <path
        d="M -58 -92 C -44 -132 16 -144 56 -112 C 70 -100 72 -80 64 -68 C 42 -86 6 -94 -26 -84 C -42 -78 -52 -84 -58 -92 Z"
        fill="#1E1B4B"
      />
      <path
        d="M -40 -110 C -10 -126 28 -122 48 -104"
        fill="none"
        stroke="#4F46E5"
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.82}
      />
      <path
        d="M -18 -118 C 6 -124 26 -120 38 -112"
        fill="none"
        stroke="#818CF8"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />

      {/* Sculpted Ear + Glowing Active Turquoise/White Wireless Earbud */}
      <circle cx={-60} cy={-54} r={17} fill="#FDBA74" />
      <circle cx={-60} cy={-54} r={10} fill="#EA580C" opacity={0.42} />

      {/* Pulsing active Bluetooth target aura strictly around Hero's earbud */}
      <g transform="translate(-56, -54)">
        <circle cx={0} cy={0} r={44 + earPulse * 8} fill="#38BDF8" opacity={0.18} />
        <circle cx={0} cy={0} r={28 + earPulse * 5} fill="none" stroke="#FEF08A" strokeWidth={4.5} opacity={0.8} />
        <circle cx={0} cy={0} r={12.5} fill="#F0F9FF" />
        <rect x={-3.8} y={3} width={7.6} height={22} rx={3.8} fill="#F0F9FF" />
        <circle cx={0} cy={0} r={4.5} fill="#38BDF8" />
      </g>

      {/* Expressive Kurzgesagt Face looking curiously toward phone */}
      <g transform="translate(22, -56)">
        <ellipse cx={-16} cy={14} rx={10} ry={5.5} fill="#FB7185" opacity={0.44} />
        <ellipse cx={32} cy={14} rx={8} ry={4.5} fill="#FB7185" opacity={0.34} />
        {blink ? (
          <g>
            <line x1={-16} y1={-4} x2={-2} y2={-4} stroke="#1E1B4B" strokeWidth={4.5} strokeLinecap="round" />
            <line x1={14} y1={-4} x2={28} y2={-4} stroke="#1E1B4B" strokeWidth={4.5} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx={-9} cy={-5} r={7} fill="#1E1B4B" />
            <circle cx={-6.5} cy={-7.5} r={2.5} fill="#FFFFFF" />
            <circle cx={21} cy={-5} r={7} fill="#1E1B4B" />
            <circle cx={23.5} cy={-7.5} r={2.5} fill="#FFFFFF" />
            {/* Subtle curious brow raise */}
            <path d="M -18 -19 Q -9 -24 0 -19" fill="none" stroke="#1E1B4B" strokeWidth={3.5} strokeLinecap="round" />
            <path d="M 12 -20 Q 21 -25 30 -20" fill="none" stroke="#1E1B4B" strokeWidth={3.5} strokeLinecap="round" />
          </g>
        )}
        {/* Cute curious O mouth */}
        <circle cx={6} cy={15} r={5.5} fill="none" stroke="#1E1B4B" strokeWidth={4} />
      </g>

      {/* Foreground Arm & Detailed Smartphone emitting Scanning Light Cone */}
      <g transform="translate(46, 114)">
        {/* Jacket sleeve */}
        <path
          d="M -28 -26 Q 28 24 84 -10"
          fill="none"
          stroke="#0284C7"
          strokeWidth={36}
          strokeLinecap="round"
        />
        <path
          d="M -22 -14 Q 26 26 76 -4"
          fill="none"
          stroke="#0369A1"
          strokeWidth={14}
          strokeLinecap="round"
          opacity={0.7}
        />
        {/* Cuff & hand holding smartphone */}
        <circle cx={88} cy={-14} r={17} fill="#FDBA74" />
        {/* Detailed Angled Kurzgesagt Smartphone with glowing Bluetooth screen */}
        <g transform="translate(106, -48) rotate(16)">
          <rect x={-26} y={-48} width={52} height={96} rx={14} fill="#0B1136" />
          <rect x={-21} y={-41} width={42} height={82} rx={10} fill="#0F255E" />
          {/* Glowing active Bluetooth list lines on phone screen */}
          <rect x={-15} y={-32} width={30} height={15} rx={5} fill="#38BDF8" />
          <rect x={-15} y={-11} width={30} height={12} rx={4} fill="#FEF08A" opacity={0.92} />
          <rect x={-15} y={7} width={24} height={10} rx={4} fill="#38BDF8" opacity={0.45} />
          <rect x={-10} y={31} width={20} height={4} rx={2} fill="#7DD3FC" opacity={0.7} />
          {/* Top antenna pulse */}
          <circle cx={0} cy={-56} r={9 + earPulse * 3} fill="#FEF08A" opacity={0.35} />
          <circle cx={0} cy={-56} r={4.5} fill="#FEF08A" />
        </g>
        {/* Thumb wrapping softly onto phone bezel */}
        <ellipse cx={88} cy={-26} rx={11} ry={7} fill="#FED7AA" transform="rotate(-18 88 -26)" />
      </g>
    </g>
  );
};

/**
 * Neighbor Commuter A (Center-Right): Coral-rose turtleneck, stylish round glasses,
 * side bun hairstyle, bobbing softly to music with coral wireless earbud emitting competing RF rings!
 */
const NeighborCommuterA: React.FC<{ x: number; y: number; frame: number; enter: number }> = ({
  x,
  y,
  frame,
  enter,
}) => {
  const nod = Math.sin(frame * 0.14) * 3.5;
  const pulse = ((frame * 1.4) % 48) / 48;

  return (
    <g
      transform={`translate(${x}, ${y + (1 - enter) * 55}) scale(${clamp(enter, 0, 1)})`}
      opacity={0.92}
    >
      <ellipse cx={0} cy={176} rx={96} ry={16} fill="#060A24" opacity={0.48} />

      {/* Coral Turtleneck Torso */}
      <path d="M -86 176 L -84 88 A 84 74 0 0 1 84 88 L 86 176 Z" fill="url(#s1kNeighborAShirt)" />
      <path
        d="M -86 176 L -84 88 A 84 74 0 0 1 84 88 L 86 176 Z"
        fill="url(#btS1StippleDark)"
        mask="url(#btS1StippleMaskDiag)"
        opacity={0.48}
      />
      {/* Turtleneck collar roll */}
      <rect x={-30} y={-2} width={60} height={34} rx={14} fill="#9F1239" />
      <rect x={-26} y={4} width={52} height={8} rx={4} fill="#FB7185" opacity={0.4} />

      {/* Subtle gently nodding head */}
      <g transform={`translate(0, ${nod * 0.5}) rotate(${nod * 0.6})`}>
        {/* Back hair bun */}
        <circle cx={56} cy={-78} r={24} fill="#3B0764" />
        <circle cx={60} cy={-82} r={8} fill="#7E22CE" opacity={0.65} />
        {/* Head */}
        <circle cx={0} cy={-52} r={56} fill="#FCD34D" />
        <path
          d="M 48 -24 A 56 56 0 0 1 12 -106 A 52 52 0 0 0 16 2 A 56 56 0 0 1 48 -24 Z"
          fill="#D97706"
          opacity={0.35}
        />
        {/* Swept geometric bob bangs lifted cleanly above round glasses */}
        <path
          d="M 56 -54 A 56 56 0 0 0 -54 -72 C -34 -68 -10 -72 14 -82 C 32 -68 46 -60 56 -54 Z"
          fill="#3B0764"
        />
        <path
          d="M 38 -88 A 44 44 0 0 0 -24 -98"
          fill="none"
          stroke="#9333EA"
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.75}
        />

        {/* Expressive face with stylish round Kurzgesagt glasses */}
        <g transform="translate(-16, -46)">
          <circle cx={-12} cy={-4} r={13.5} fill="none" stroke="#1E1B4B" strokeWidth={4} />
          <circle cx={18} cy={-4} r={13.5} fill="none" stroke="#1E1B4B" strokeWidth={4} />
          <line x1={1.5} y1={-4} x2={4.5} y2={-4} stroke="#1E1B4B" strokeWidth={4} />
          {/* Relaxed closed music-enjoying eyes */}
          <path d="M -18 -3 Q -12 -9 -6 -3" fill="none" stroke="#1E1B4B" strokeWidth={3.6} strokeLinecap="round" />
          <path d="M 12 -3 Q 18 -9 24 -3" fill="none" stroke="#1E1B4B" strokeWidth={3.6} strokeLinecap="round" />
          <path d="M -4 14 Q 3 21 10 14" fill="none" stroke="#1E1B4B" strokeWidth={3.4} strokeLinecap="round" />
        </g>

        {/* Ear + Competing Coral Earbud & Pulsing RF Ripples + tiny floating music note */}
        <circle cx={50} cy={-48} r={14} fill="#FCD34D" />
        <g transform="translate(46, -48)">
          <circle cx={0} cy={0} r={18 + pulse * 36} fill="none" stroke="#FB7185" strokeWidth={4} opacity={Math.sin(pulse * Math.PI) * 0.85} />
          <circle cx={0} cy={0} r={10} fill="#FBCFE8" />
          <rect x={-3} y={2} width={6} height={18} rx={3} fill="#FBCFE8" />
          <circle cx={0} cy={0} r={3.8} fill="#F43F5E" />
        </g>
        <g transform={`translate(76, ${-98 + Math.sin(frame * 0.14) * 7}) scale(0.42)`} opacity={0.85}>
          <ellipse cx={-12} cy={22} rx={16} ry={12} fill="#FB7185" transform="rotate(-18 -12 22)" />
          <rect x={0} y={-36} width={9} height={58} rx={4.5} fill="#FB7185" />
          <path d="M 4 -36 Q 32 -28 28 -4 Q 18 -18 4 -16 Z" fill="#FB7185" />
        </g>
      </g>
    </g>
  );
};

/**
 * Neighbor Commuter B (Far Right): Royal plum hoodie with white drawstrings, curly hair tufts,
 * wearing a competing violet wireless earbud emitting pulsing lavender RF rings!
 */
const NeighborCommuterB: React.FC<{ x: number; y: number; frame: number; enter: number }> = ({
  x,
  y,
  frame,
  enter,
}) => {
  const breathe = Math.cos(frame * 0.09) * 3;
  const pulse = (((frame * 1.4 + 22) % 48) + 48) % 48 / 48;

  return (
    <g
      transform={`translate(${x}, ${y + breathe + (1 - enter) * 55}) scale(${clamp(enter, 0, 1)})`}
      opacity={0.88}
    >
      <ellipse cx={0} cy={176} rx={92} ry={15} fill="#060A24" opacity={0.45} />

      {/* Royal Plum Hoodie Torso */}
      <path d="M -82 176 L -80 88 A 80 70 0 0 1 80 88 L 82 176 Z" fill="url(#s1kNeighborBShirt)" />
      <path
        d="M -82 176 L -80 88 A 80 70 0 0 1 80 88 L 82 176 Z"
        fill="url(#btS1StippleDark)"
        mask="url(#btS1StippleMaskDiag)"
        opacity={0.5}
      />
      {/* Sculpted hood fold around collar + crisp white drawstrings */}
      <path d="M -46 18 Q 0 54 46 18 Q 34 6 0 14 Q -34 6 -46 18 Z" fill="#4C1D95" />
      <line x1={-16} y1={34} x2={-18} y2={92} stroke="#E2E8F0" strokeWidth={4.5} strokeLinecap="round" />
      <line x1={16} y1={34} x2={18} y2={84} stroke="#E2E8F0" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={-18} cy={94} r={4} fill="#FACC15" />
      <circle cx={18} cy={86} r={4} fill="#FACC15" />

      {/* Neck & Head */}
      <rect x={-17} y={-8} width={34} height={32} rx={12} fill="#CA8A04" />
      <circle cx={0} cy={-50} r={54} fill="#FDE68A" />
      <path
        d="M 46 -22 A 54 54 0 0 1 12 -102 A 50 50 0 0 0 14 2 A 54 54 0 0 1 46 -22 Z"
        fill="#CA8A04"
        opacity={0.34}
      />

      {/* Playful curly geometric Kurzgesagt hair */}
      <circle cx={-28} cy={-94} r={20} fill="#115E59" />
      <circle cx={2} cy={-102} r={22} fill="#115E59" />
      <circle cx={32} cy={-92} r={19} fill="#115E59" />
      <circle cx={46} cy={-70} r={17} fill="#115E59" />
      <path
        d="M -20 -106 Q 4 -116 26 -104"
        fill="none"
        stroke="#2DD4BF"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.68}
      />

      {/* Minimalist face looking slightly downward */}
      <g transform="translate(-16, -46)">
        <circle cx={-10} cy={-2} r={5.5} fill="#1E1B4B" />
        <circle cx={-12} cy={-4} r={2} fill="#FFFFFF" />
        <circle cx={16} cy={-2} r={5.5} fill="#1E1B4B" />
        <circle cx={14} cy={-4} r={2} fill="#FFFFFF" />
        <line x1={-2} y1={13} x2={10} y2={13} stroke="#1E1B4B" strokeWidth={3.5} strokeLinecap="round" />
      </g>

      {/* Ear + Competing Violet Earbud & Pulsing RF Ripples */}
      <circle cx={48} cy={-46} r={13} fill="#FDE68A" />
      <g transform="translate(44, -46)">
        <circle cx={0} cy={0} r={18 + pulse * 36} fill="none" stroke="#C084FC" strokeWidth={4} opacity={Math.sin(pulse * Math.PI) * 0.85} />
        <circle cx={0} cy={0} r={10} fill="#DDD6FE" />
        <rect x={-3} y={2} width={6} height={18} rx={3} fill="#DDD6FE" />
        <circle cx={0} cy={0} r={3.8} fill="#A855F7" />
      </g>
    </g>
  );
};

/**
 * Scene 1 (0..187f): Studio-Grade Kurzgesagt Twilight Metro Establishing Shot!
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
  const scanSway = Math.sin(localFrame * 0.085) * 6;

  return (
    <KurzgesagtWorldStage motif="twilightCity" frame={localFrame} cameraScale={camScale} showSunbeams={false}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS1" />
        <Scene1StudioDefs />

        {/* Full-bleed Studio Kurzgesagt Twilight Metro Interior */}
        <MetroCabinArchitecture frame={localFrame} />

        {/* Volumetric Cyan-Gold Phone Scan Beam rising cleanly behind Hero & Magnifier */}
        <g opacity={clamp(lensPop, 0, 1) * 0.92}>
          <g transform={`translate(392, 1082) rotate(${scanSway * 0.4})`}>
            <polygon points="0,0 -270,-465 96,-465" fill="url(#s1kPhoneBeam)" />
            <polygon points="0,0 -175,-430 35,-430" fill="#FEF08A" opacity={0.07} />
          </g>
        </g>

        {/* Neighbor Commuters seated right-of-center */}
        <NeighborCommuterA x={625} y={1026} frame={localFrame + 14} enter={neighborsIn} />
        <NeighborCommuterB x={862} y={1030} frame={localFrame + 38} enter={neighborsIn} />

        {/* Foreground Hero Commuter seated left-of-center holding glowing phone */}
        <HeroCommuter x={238} y={1016} frame={localFrame} enter={heroIn} />

        {/* Studio Precision Kurzgesagt Macro Magnifier Loupe strictly clear of the chrome pole (x=448)! */}
        <g transform={`translate(258, 675) scale(${clamp(lensPop, 0, 1.07)})`}>
          <SteppedHalo cx={0} cy={0} rx={166} color="#FACC15" innerColor="#38BDF8" opacity={0.85} />

          {/* Curved golden callout tether cleanly linking the loupe down to Hero's ear */}
          <path
            d="M -52 114 Q -86 185 -78 268"
            fill="none"
            stroke="#FACC15"
            strokeWidth={6}
            strokeDasharray="12 12"
            strokeLinecap="round"
          />

          {/* Outer rotating radar precision tick ring */}
          <g transform={`rotate(${localFrame * 0.85})`}>
            <circle cx={0} cy={0} r={144} fill="none" stroke="#38BDF8" strokeWidth={5} strokeDasharray="24 18" strokeLinecap="round" />
            {[0, 90, 180, 270].map((deg) => (
              <rect
                key={`ltick-${deg}`}
                x={-3.5}
                y={-158}
                width={7}
                height={18}
                rx={3.5}
                fill="#FEF08A"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* Main beveled glass lens ring */}
          <circle cx={0} cy={0} r={124} fill="url(#s1kLoupeBg)" stroke="url(#s1kGoldGrad)" strokeWidth={10} />
          <circle cx={0} cy={0} r={114} fill="none" stroke="#38BDF8" strokeWidth={3} opacity={0.45} />

          {/* Crisp diagonal specular glass reflection inside lens */}
          <clipPath id="s1kLoupeGlassClip">
            <circle cx={0} cy={0} r={114} />
          </clipPath>
          <g clipPath="url(#s1kLoupeGlassClip)">
            <polygon points="-130,-70 -50,-140 120,40 40,110" fill="#7DD3FC" opacity={0.09} />
            <KurzgesagtEarbud
              x={8}
              y={22}
              scale={0.47}
              frame={localFrame}
              mood="happy"
              stipplePrefix="btS1"
              showFloorShadow={false}
            />
          </g>

          {/* Clean golden tag pill crowning the loupe */}
          <g transform="translate(0, -148)">
            <rect x={-92} y={-24} width={184} height={48} rx={22} fill="#09123B" stroke="#FACC15" strokeWidth={4.5} />
            <text
              x={0}
              y={9}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={26}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
            >
              هدفون تو
            </text>
          </g>
        </g>

        {/* Neighbor earbuds tag cleanly grounded on bench fascia beneath both neighbors */}
        {localFrame >= 52 ? (
          <g
            transform="translate(742, 1292)"
            opacity={interpolate(localFrame, [52, 72], [0, 1], clampOpts)}
          >
            <rect x={-152} y={-26} width={304} height={52} rx={24} fill="#1A0B3B" stroke="#FB7185" strokeWidth={4.5} />
            <text
              x={0}
              y={9}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={26}
              fontWeight={900}
              fill="#FFE4E6"
              direction="rtl"
            >
              هدفون‌های بغل‌دستی
            </text>
          </g>
        ) : null}

        {/* Sculpted Golden Question Medallion hovering cleanly in center-window open space (zero strap/moon overlap!) */}
        <g transform={`translate(562, ${772 + Math.sin(localFrame * 0.12) * 8}) scale(${clamp(qPop, 0, 1.12)})`}>
          <circle cx={0} cy={0} r={86} fill="#FACC15" opacity={0.14} />
          <circle cx={0} cy={6} r={66} fill="#090D36" opacity={0.55} />
          <circle cx={0} cy={0} r={66} fill="#1A1554" stroke="url(#s1kGoldGrad)" strokeWidth={8} />
          <text
            x={0}
            y={26}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={88}
            fontWeight={900}
            fill="#FEF08A"
          >
            ؟
          </text>
        </g>

        <PopBurst x={258} y={675} localFrame={localFrame - 20} color="#FACC15" secondary="#38BDF8" radius={175} />
        <DiamondSparkles frame={localFrame} points={[[95, 518], [875, 515], [472, 875]]} />
        <KurzgesagtHeadline text="کدوم هدفون؟" size={86} y={315} scale={clamp(heroIn, 0, 1.04)} />
      </svg>
    </KurzgesagtWorldStage>
  );
};
