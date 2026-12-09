import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom } from '../../../engine';
import {
  PopBurst,
  PuppetActor,
  VibrantKurzgesagtWorld,
  clampOpts,
  overlaySvgStyle,
  squashFromSpring,
} from '../shared';
import { CUES, SPRITES } from '../timings';

// Clean 4-3-2-1 pyramid fan of 10 front-facing coins
const COIN_PYRAMID = [
  { dx: -108, y: 830, delay: 16 },
  { dx: -36, y: 830, delay: 20 },
  { dx: 36, y: 830, delay: 24 },
  { dx: 108, y: 830, delay: 28 },
  { dx: -72, y: 762, delay: 33 },
  { dx: 0, y: 762, delay: 37 },
  { dx: 72, y: 762, delay: 41 },
  { dx: -36, y: 694, delay: 46 },
  { dx: 36, y: 694, delay: 51 },
  { dx: 0, y: 626, delay: 57 },
];

const LASER_SPARKS = Array.from({ length: 16 }, (_, i) => ({
  ang: -Math.PI + seededRandom(401 + i * 11) * Math.PI * 2,
  dist: 55 + seededRandom(433 + i * 17) * 145,
  r: 5 + seededRandom(461 + i * 7) * 5.5,
  color: i % 2 === 0 ? '#38BDF8' : '#FEF08A',
  side: i % 2 === 0 ? 315 : 735,
}));

const PALETTE_ACT1_HOOK = {
  top: '#0D3B8E',
  mid: '#0096C7',
  bottom: '#023E8A',
  halo: '#90E0EF',
  sunbeam: '#FEF08A',
  floor: '#1B1464',
  floorRim: '#FFD166',
  moteColor: '#FEF08A',
};

const PALETTE_ACT1_CUTAWAY = {
  top: '#2E1065',
  mid: '#5B21B6',
  bottom: '#1E1B4B',
  halo: '#C084FC',
  sunbeam: '#38BDF8',
  moteColor: '#7DD3FC',
};

/**
 * Scenes 1 & 2 (0..240f): Grounded Bouncing Cable Puppets & 1x vs 10x Pyramid Coin Cluster -> Floating Mirror Equality!
 */
const World1TwoCablePuppets: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s2Start = CUES.s2Start; // 150f
  const s2Local = Math.max(0, frame - s2Start);

  const leftDrop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 10, stiffness: 155 } });
  const rightDrop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 10, stiffness: 155 } });
  const leftSq = squashFromSpring(leftDrop, 0.28);
  const rightSq = squashFromSpring(rightDrop, 0.28);

  const liftP = spring({ frame: s2Local, fps, config: { damping: 12, stiffness: 140 } });
  const s1Fade = interpolate(frame, [s2Start - 4, s2Start + 10], [1, 0], clampOpts);
  const s2Fade = interpolate(frame, [s2Start, s2Start + 14], [0, 1], clampOpts);

  const leftY = interpolate(leftDrop, [0, 1], [620, 1085]) - liftP * 190 + Math.sin(frame * 0.11) * (5 + liftP * 9);
  const rightY = interpolate(rightDrop, [0, 1], [620, 1085]) - liftP * 190 + Math.cos(frame * 0.11) * (5 + liftP * 9);
  const leftX = 270 + liftP * 20;
  const rightX = 770 - liftP * 20;
  const mirrorSway = Math.sin(s2Local * 0.18) * 10 * liftP;

  const coinLandBounce =
    frame >= 61 && frame <= 76 ? Math.sin(((frame - 61) / 15) * Math.PI) * 0.085 : 0;

  const qPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 9, stiffness: 175 } });
  const qBob = Math.sin(frame * 0.12) * 10;
  const tag10Pop = spring({ frame: Math.max(0, frame - 62), fps, config: { damping: 9, stiffness: 205 } });
  const eqPop = spring({ frame: Math.max(0, s2Local - 8), fps, config: { damping: 10, stiffness: 195 } });

  const camScale = interpolate(frame, [0, CUES.s3Start], [1, 1.06], clampOpts);

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_ACT1_HOOK}
      frame={frame}
      cameraScale={camScale}
      showClouds
      showSunbeams
      floorY={1255}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 4 }}>
        <ellipse
          cx={leftX}
          cy={1272}
          rx={155 * clamp(leftDrop, 0, 1) * (1 - liftP * 0.38)}
          ry={26 * (1 - liftP * 0.38)}
          fill="#0C0A3E"
          opacity={0.44 * (1 - liftP * 0.45)}
        />
        <ellipse
          cx={rightX}
          cy={1272}
          rx={160 * clamp(rightDrop, 0, 1) * (1 - liftP * 0.38)}
          ry={26 * (1 - liftP * 0.38)}
          fill="#0C0A3E"
          opacity={0.44 * (1 - liftP * 0.45)}
        />
      </svg>

      <PuppetActor
        src={SPRITES.cableCheap}
        x={leftX}
        y={leftY}
        size={405}
        scaleX={leftSq.sx}
        scaleY={leftSq.sy}
        rotate={-2 + mirrorSway}
        zIndex={10}
      />

      <PuppetActor
        src={SPRITES.cablePremium}
        x={rightX}
        y={rightY}
        size={415}
        scaleX={rightSq.sx * (1 + coinLandBounce)}
        scaleY={rightSq.sy * (1 - coinLandBounce)}
        rotate={2 - mirrorSway}
        glowColor="rgba(250, 204, 21, 0.34)"
        zIndex={10}
      />

      {s1Fade > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s1Fade, zIndex: 12 }}>
          <PuppetActor
            src={SPRITES.goldCoin}
            x={leftX}
            y={825 - (1 - clamp(leftDrop, 0, 1)) * 120 + Math.sin(frame * 0.14) * 5}
            size={96}
            scaleX={clamp(leftDrop, 0, 1)}
            scaleY={clamp(leftDrop, 0, 1)}
            rotate={Math.sin(frame * 0.1) * 5}
            shadowOffsetY={9}
          />

          {COIN_PYRAMID.map((c, idx) => {
            const cSpr = spring({
              frame: Math.max(0, frame - c.delay),
              fps,
              config: { damping: 10, stiffness: 225 },
            });
            const cSq = squashFromSpring(cSpr, 0.24);
            const dropY = interpolate(cSpr, [0, 1], [-200, 0]);
            const bob = Math.sin(frame * 0.13 + idx * 0.7) * 3.5;
            return frame >= c.delay ? (
              <PuppetActor
                key={`gc-${idx}`}
                src={SPRITES.goldCoin}
                x={rightX + c.dx}
                y={c.y + dropY + bob}
                size={88}
                scaleX={cSq.sx}
                scaleY={cSq.sy}
                rotate={Math.sin(idx * 1.9) * 5}
                shadowOffsetY={7}
                zIndex={12 + idx}
              />
            ) : null;
          })}

          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 26 }}>
            <text
              x={leftX}
              y={730}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={58}
              fontWeight={900}
              fill="#FFFFFF"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(14, 10, 56, 0.85))' }}
            >
              ۱×
            </text>

            <g transform={`translate(${rightX}, 530) scale(${clamp(tag10Pop, 0, 1.15)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={76}
                fontWeight={900}
                fill="#FEF08A"
                style={{ filter: 'drop-shadow(0 6px 0 rgba(15, 10, 54, 0.9))' }}
              >
                ۱۰×
              </text>
            </g>

            <g transform={`translate(520, ${450 + qBob}) scale(${clamp(qPop, 0, 1.12)})`}>
              <circle cx={0} cy={0} r={90} fill="#1B1464" fillOpacity={0.86} stroke="#FFD166" strokeWidth={8} />
              <text
                x={0}
                y={40}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={126}
                fontWeight={900}
                fill="#FEF08A"
              >
                ؟
              </text>
            </g>

            <PopBurst x={rightX} y={626} localFrame={frame - 62} color="#FEF08A" secondary="#38BDF8" radius={155} />
          </svg>
        </div>
      ) : null}

      {s2Fade > 0.01 ? (
        <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, opacity: s2Fade, zIndex: 20 }}>
          <g transform={`translate(520, 895) scale(${clamp(eqPop, 0, 1.12)})`}>
            <circle cx={0} cy={0} r={76} fill="#1B1464" stroke="#FFD166" strokeWidth={8} />
            <rect x={-35} y={-20} width={70} height={15} rx={7.5} fill="#FEF08A" />
            <rect x={-35} y={8} width={70} height={15} rx={7.5} fill="#FEF08A" />
          </g>
          <PopBurst x={520} y={895} localFrame={s2Local - 8} color="#FFD166" secondary="#FFFFFF" radius={140} />
        </svg>
      ) : null}
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Physically Accurate Multi-Layer Cheap Cable Dissection (Flat-Shaded Kurzgesagt Style):
 * - Huge bloated thick gray PVC plastic jacket (80% plastic filler, ZERO noise shield!)
 * - 4 separate thin insulated inner sub-wires (red +5V, black GND, green D+, white D-)
 * - Stripped tips showing only 2-3 sparse, dull gray/oxidized impure aluminum-alloy strands!
 * - In Scene 4, strips open further & zooms seamlessly onto the exact connected inner strands!
 */
const CheapCableAnatomy: React.FC<{
  y: number;
  slideX: number;
  scale: number;
  peelProg: number;
  s4StripProg: number;
  tremble: number;
}> = ({ y, slideX, scale, peelProg, s4StripProg, tremble }) => {
  const innerWires = [
    { id: 'red', dy: -26, col: '#EF4444', hi: '#FCA5A5', dark: '#991B1B', r: 7.5, ext: 150, s4Extra: 55 },
    { id: 'white', dy: -8, col: '#E2E8F0', hi: '#FFFFFF', dark: '#94A3B8', r: 6.5, ext: 122, s4Extra: 22 },
    { id: 'green', dy: 9, col: '#22C55E', hi: '#86EFAC', dark: '#15803D', r: 6.5, ext: 132, s4Extra: 26 },
    { id: 'black', dy: 27, col: '#334155', hi: '#64748B', dark: '#0F172A', r: 7.5, ext: 145, s4Extra: 45 },
  ];

  const jacketEnd = 250;
  const strandLen = 78 + s4StripProg * 125;

  return (
    <g transform={`translate(${slideX}, ${y}) scale(${scale})`}>
      {/* Cast shadow underneath cable */}
      <ellipse cx={165} cy={128} rx={245} ry={22} fill="#140936" opacity={0.38} />

      {/* LAYER 1: Bloated Thick Cheap Gray PVC Outer Plastic Jacket (radius 106px -> ~80% solid plastic!) */}
      <rect x={-160} y={-106} width={jacketEnd + 160} height={212} fill="#94A3B8" />
      {/* Top specular highlight strip */}
      <rect x={-160} y={-92} width={jacketEnd + 160} height={28} fill="#CBD5E1" />
      {/* Bottom shadow band */}
      <rect x={-160} y={46} width={jacketEnd + 160} height={60} fill="#64748B" />
      {/* Crisp flat dark contour lines */}
      <line x1={-160} y1={-106} x2={jacketEnd} y2={-106} stroke="#1E1B4B" strokeWidth={6} />
      <line x1={-160} y1={106} x2={jacketEnd} y2={106} stroke="#1E1B4B" strokeWidth={6} />

      {/* 3D Sliced Cross-Section End Face showing HUGE plastic wall & tiny hollow center (zero shield!) */}
      <ellipse cx={jacketEnd} cy={0} rx={44} ry={106} fill="#CBD5E1" stroke="#1E1B4B" strokeWidth={6} />
      {/* Subtle thickness hatch ring showing bloated plastic */}
      <ellipse cx={jacketEnd} cy={0} rx={32} ry={78} fill="none" stroke="#94A3B8" strokeWidth={4} strokeDasharray="10 8" />
      {/* Tiny dark hollow inner channel (only ~35% radius -> 80%+ area is pure plastic!) */}
      <ellipse cx={jacketEnd + 4} cy={0} rx={19} ry={44} fill="#0F172A" stroke="#475569" strokeWidth={4} />

      {/* LAYER 2: 4 Separate Thin Insulated Color-Coded Inner Sub-Wires emerging directly from the hollow core! */}
      {innerWires.map((w, idx) => {
        const wireLen = w.ext * peelProg;
        const tipX = jacketEnd + 4 + wireLen;
        const spreadY = w.dy * (1 + s4StripProg * 0.55);
        const midX = jacketEnd + 4 + wireLen * 0.48;
        const pathD = `M ${jacketEnd + 2} ${w.dy * 0.72} C ${midX} ${w.dy * 0.85}, ${midX} ${spreadY}, ${tipX} ${spreadY}`;
        const strippedLen = (strandLen + (idx === 0 ? s4StripProg * 38 : 0)) * peelProg;

        return (
          <g key={`cw-${w.id}`}>
            {/* Exposed Thin Sparse Impure Aluminum-Alloy Filaments rooted 100% INSIDE the stripped inner sub-wire tip! */}
            {peelProg > 0.35 ? (
              <g>
                {[-1, 0, 1].map((sIdx) => {
                  const sWave = Math.sin(tremble + idx * 1.3 + sIdx * 2.1) * (2.5 + s4StripProg * 4.5);
                  const fanY = spreadY + sIdx * (5 + s4StripProg * 11) + sWave;
                  const sxEnd = tipX + strippedLen * (sIdx === 0 ? 1 : 0.86);
                  const isOxidized = (idx + sIdx) % 2 === 0;
                  return (
                    <path
                      key={`cs-${w.id}-${sIdx}`}
                      d={`M ${tipX - 6} ${spreadY} Q ${tipX + strippedLen * 0.45} ${spreadY + sIdx * 3 - sWave * 0.5}, ${sxEnd} ${fanY}`}
                      fill="none"
                      stroke={isOxidized ? '#94A3B8' : '#A16207'}
                      strokeWidth={sIdx === 0 ? 3.4 : 2.6}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            ) : null}

            {/* Outer dark outline of thin inner wire insulation */}
            <path d={pathD} fill="none" stroke="#1E1B4B" strokeWidth={w.r * 2 + 5} strokeLinecap="round" />
            {/* Main colored inner wire insulation */}
            <path d={pathD} fill="none" stroke={w.col} strokeWidth={w.r * 2} strokeLinecap="round" />
            {/* Specular top highlight on inner wire */}
            <path
              d={`M ${jacketEnd + 2} ${w.dy * 0.72 - 2.5} C ${midX} ${w.dy * 0.85 - 2.5}, ${midX} ${spreadY - 2.5}, ${tipX - 2} ${spreadY - 2.5}`}
              fill="none"
              stroke={w.hi}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={0.7}
            />
            {/* Clean stripped oval cut face at tip of each inner wire */}
            <ellipse cx={tipX} cy={spreadY} rx={4.5} ry={w.r} fill={w.dark} stroke="#1E1B4B" strokeWidth={2.5} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Physically Accurate Multi-Layer Premium Cable Dissection (Flat-Shaded Kurzgesagt Style):
 * - Layer 1: Sleek turquoise braided nylon outer sleeve
 * - Layer 2: Braided copper/silver EMI noise-shield mesh (شیلد نویزگیر)
 * - Layer 3: Gleaming aluminum foil shield wrap (فویل محافظ)
 * - Layer 4: 4 thick insulated inner sub-wires (red, black, green, white)
 * - Layer 5: Dense gleaming pure copper multi-strand bundles (مس خالص)
 */
const PremiumCableAnatomy: React.FC<{
  y: number;
  slideX: number;
  peelProg: number;
  opacity: number;
}> = ({ y, slideX, peelProg, opacity }) => {
  if (opacity <= 0.01) {
    return null;
  }

  const sleeveEnd = 195;
  const meshEnd = sleeveEnd + 82 * peelProg;
  const foilEnd = meshEnd + 58 * peelProg;
  const innerWires = [
    { id: 'red', dy: -34, col: '#EF4444', hi: '#FCA5A5', dark: '#991B1B', r: 12.5, ext: 112 },
    { id: 'white', dy: -11, col: '#E2E8F0', hi: '#FFFFFF', dark: '#94A3B8', r: 9.5, ext: 94 },
    { id: 'green', dy: 11, col: '#22C55E', hi: '#86EFAC', dark: '#15803D', r: 9.5, ext: 100 },
    { id: 'black', dy: 34, col: '#334155', hi: '#64748B', dark: '#0F172A', r: 12.5, ext: 110 },
  ];

  return (
    <g transform={`translate(${slideX}, ${y})`} opacity={opacity}>
      <defs>
        <clipPath id="cc2PremSleeveClip">
          <rect x={-160} y={-92} width={sleeveEnd + 160} height={184} />
        </clipPath>
        <clipPath id="cc2PremMeshClip">
          <rect x={sleeveEnd - 6} y={-78} width={Math.max(1, meshEnd - sleeveEnd + 24)} height={156} />
        </clipPath>
      </defs>

      {/* Cast shadow */}
      <ellipse cx={210} cy={116} rx={295} ry={22} fill="#140936" opacity={0.4} />

      {/* LAYER 1: Sleek Turquoise Braided Nylon Outer Sleeve */}
      <rect x={-160} y={-92} width={sleeveEnd + 160} height={184} fill="#0891B2" />
      <rect x={-160} y={-82} width={sleeveEnd + 160} height={26} fill="#22D3EE" opacity={0.55} />
      <rect x={-160} y={40} width={sleeveEnd + 160} height={52} fill="#155E75" />
      {/* Kurzgesagt diagonal nylon braid chevrons */}
      <g clipPath="url(#cc2PremSleeveClip)" opacity={0.42}>
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={`br-${i}`}
            d={`M ${-150 + i * 28} -95 L ${-115 + i * 28} 0 L ${-150 + i * 28} 95`}
            fill="none"
            stroke="#06B6D4"
            strokeWidth={9}
            strokeLinejoin="round"
          />
        ))}
      </g>
      <line x1={-160} y1={-92} x2={sleeveEnd} y2={-92} stroke="#1E1B4B" strokeWidth={6} />
      <line x1={-160} y1={92} x2={sleeveEnd} y2={92} stroke="#1E1B4B" strokeWidth={6} />
      <ellipse cx={sleeveEnd} cy={0} rx={32} ry={92} fill="#0E7490" stroke="#1E1B4B" strokeWidth={6} />

      {/* LAYER 2: Braided Metallic EMI Noise-Shield Mesh (شیلد نویزگیر) */}
      {peelProg > 0.08 ? (
        <g>
          <rect x={sleeveEnd} y={-76} width={meshEnd - sleeveEnd} height={152} fill="#B45309" />
          <g clipPath="url(#cc2PremMeshClip)">
            {Array.from({ length: 10 }, (_, i) => (
              <g key={`ms-${i}`}>
                <line
                  x1={sleeveEnd - 30 + i * 18}
                  y1={-82}
                  x2={sleeveEnd + 45 + i * 18}
                  y2={82}
                  stroke="#FDE68A"
                  strokeWidth={5.5}
                />
                <line
                  x1={sleeveEnd + 45 + i * 18}
                  y1={-82}
                  x2={sleeveEnd - 30 + i * 18}
                  y2={82}
                  stroke="#F59E0B"
                  strokeWidth={5.5}
                />
              </g>
            ))}
          </g>
          <line x1={sleeveEnd} y1={-76} x2={meshEnd} y2={-76} stroke="#1E1B4B" strokeWidth={5} />
          <line x1={sleeveEnd} y1={76} x2={meshEnd} y2={76} stroke="#1E1B4B" strokeWidth={5} />
          <ellipse cx={meshEnd} cy={0} rx={24} ry={76} fill="#92400E" stroke="#1E1B4B" strokeWidth={5} />
        </g>
      ) : null}

      {/* LAYER 3: Gleaming Aluminum Foil Shield Layer (فویل محافظ) */}
      {peelProg > 0.2 ? (
        <g>
          <rect x={meshEnd} y={-64} width={foilEnd - meshEnd} height={128} fill="#BAE6FD" />
          <rect x={meshEnd} y={-52} width={foilEnd - meshEnd} height={24} fill="#FFFFFF" opacity={0.75} />
          <rect x={meshEnd} y={24} width={foilEnd - meshEnd} height={40} fill="#38BDF8" opacity={0.55} />
          <line x1={meshEnd} y1={-64} x2={foilEnd} y2={-64} stroke="#1E1B4B" strokeWidth={5} />
          <line x1={meshEnd} y1={64} x2={foilEnd} y2={64} stroke="#1E1B4B" strokeWidth={5} />
          <ellipse cx={foilEnd} cy={0} rx={20} ry={64} fill="#0F172A" stroke="#1E1B4B" strokeWidth={5} />
        </g>
      ) : null}

      {/* LAYER 4 & 5: 4 Thick Insulated Sub-Wires + Dense Gleaming Pure Copper Bundles! */}
      {peelProg > 0.3
        ? innerWires.map((w) => {
            const wireLen = w.ext * peelProg;
            const tipX = foilEnd + 2 + wireLen;
            const spreadY = w.dy * 1.18;
            const midX = foilEnd + wireLen * 0.45;
            const pathD = `M ${foilEnd} ${w.dy * 0.78} C ${midX} ${w.dy * 0.9}, ${midX} ${spreadY}, ${tipX} ${spreadY}`;
            const copperLen = 78 * peelProg;

            return (
              <g key={`pw-${w.id}`}>
                {/* Dense Multi-Strand Pure Copper Bundle protruding cleanly out of each thick inner wire! */}
                <g>
                  <path
                    d={`M ${tipX - 6} ${spreadY} L ${tipX + copperLen} ${spreadY}`}
                    stroke="#7C2D12"
                    strokeWidth={w.r * 1.55 + 4}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${tipX - 6} ${spreadY} L ${tipX + copperLen} ${spreadY}`}
                    stroke="#EA580C"
                    strokeWidth={w.r * 1.45}
                    strokeLinecap="round"
                  />
                  {/* Individual twisted pure copper sheen filaments */}
                  {[-0.45, 0, 0.45].map((off, si) => (
                    <line
                      key={`pc-${w.id}-${si}`}
                      x1={tipX}
                      y1={spreadY + off * w.r}
                      x2={tipX + copperLen}
                      y2={spreadY + off * w.r}
                      stroke={si === 0 ? '#FEF08A' : '#FB923C'}
                      strokeWidth={3.2}
                      strokeLinecap="round"
                    />
                  ))}
                  {/* Gleaming copper strand tip cross-section */}
                  <ellipse
                    cx={tipX + copperLen}
                    cy={spreadY}
                    rx={6.5}
                    ry={w.r * 0.72}
                    fill="#FDBA74"
                    stroke="#7C2D12"
                    strokeWidth={2.5}
                  />
                </g>

                {/* Thick inner sub-wire insulation */}
                <path d={pathD} fill="none" stroke="#1E1B4B" strokeWidth={w.r * 2 + 5} strokeLinecap="round" />
                <path d={pathD} fill="none" stroke={w.col} strokeWidth={w.r * 2} strokeLinecap="round" />
                <path
                  d={`M ${foilEnd} ${w.dy * 0.78 - 3.5} C ${midX} ${w.dy * 0.9 - 3.5}, ${midX} ${spreadY - 3.5}, ${tipX - 3} ${spreadY - 3.5}`}
                  fill="none"
                  stroke={w.hi}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.72}
                />
                <ellipse cx={tipX} cy={spreadY} rx={5.5} ry={w.r} fill={w.dark} stroke="#1E1B4B" strokeWidth={2.5} />
              </g>
            );
          })
        : null}
    </g>
  );
};

/**
 * Scenes 3 & 4 (240..570f): Royal Violet Workshop!
 * Fixes Points 1 & 2:
 * - S3: Horizontal laser slices BOTH cables -> physically accurate multi-layer stepped-peel cable anatomy
 *   (Cheap: bloated 80% plastic + zero shield + 4 thin inner wires with wispy strands vs
 *    Premium: braided sleeve + EMI noise shield mesh + aluminum foil + 4 thick inner wires + dense pure copper!)
 * - S4: Continuous seamless zoom directly into the EXACT SAME cheap cable's stripped inner sub-wires ->
 *   thin impure non-copper strands trembling inside a rotating microscope reticle!
 */
const World2CutawayWorkshop: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s4Start = CUES.s4Start - CUES.s3Start; // 180f
  const s4Local = Math.max(0, localFrame - s4Start);

  // Phase 1 (0..38f): Horizontal cyan laser slices directly ACROSS both cables at y=860!
  const laserX = interpolate(localFrame, [3, 24], [75, 975], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const laserOp = interpolate(localFrame, [2, 6, 22, 34], [0, 1, 1, 0], clampOpts);
  const splitKick = interpolate(localFrame, [18, 40], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const sliceShake = localFrame >= 16 && localFrame <= 30 ? (30 - localFrame) * 1.15 : 0;

  // Phase 2 (22..180f): Multi-layer cutaway assemblies slide in & telescope open!
  const topEnter = spring({ frame: Math.max(0, localFrame - 22), fps, config: { damping: 12, stiffness: 150 } });
  const botEnter = spring({ frame: Math.max(0, localFrame - 36), fps, config: { damping: 12, stiffness: 150 } });
  const peelCheap = spring({ frame: Math.max(0, localFrame - 40), fps, config: { damping: 13, stiffness: 130 } });
  const peelPrem = spring({ frame: Math.max(0, localFrame - 52), fps, config: { damping: 13, stiffness: 130 } });

  // Phase 3 (S4: 180..330f): Premium cable exits, Cheap cable zooms smoothly right onto its stripped inner strands!
  const s4Shift = spring({ frame: s4Local, fps, config: { damping: 13, stiffness: 135 } });
  const s4StripProg = spring({ frame: Math.max(0, s4Local - 12), fps, config: { damping: 12, stiffness: 135 } });
  const lensPop = spring({ frame: Math.max(0, s4Local - 10), fps, config: { damping: 10, stiffness: 175 } });

  // Cheap cable smoothly glides from top (y=660, scale=1) to center macro zoom (y=890, scale=1.34, shifted left so inner wires & thin strands fill the microscope lens!)
  const cheapSlideX = interpolate(topEnter, [0, 1], [-580, 0]) - s4Shift * 145;
  const cheapY = 665 + Math.sin(localFrame * 0.08) * 6 + s4Shift * 225;
  const cheapScale = 1 + s4Shift * 0.34;

  const premSlideX = interpolate(botEnter, [0, 1], [-620, 0]) - s4Shift * 540;
  const premY = 1120 + Math.cos(localFrame * 0.08) * 6 + s4Shift * 380;

  // World position of the stripped thin strands inside the microscope lens in S4
  const lensCx = 638;
  const lensCy = 890;

  const camScale = 1.01 + interpolate(localFrame, [0, 330], [0, 0.04], clampOpts);

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_ACT1_CUTAWAY}
      frame={localFrame + CUES.s3Start}
      cameraScale={camScale}
      shake={sliceShake}
      showSunbeams
    >
      {/* Pre-Slice Cables positioned right along the y=860 laser path! */}
      {localFrame < 40 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - splitKick, zIndex: 11 }}>
          <PuppetActor
            src={SPRITES.cableCheap}
            x={315 - splitKick * 320}
            y={860 - splitKick * 90}
            size={360}
            rotate={-splitKick * 28}
          />
          <PuppetActor
            src={SPRITES.cablePremium}
            x={735 + splitKick * 320}
            y={860 + splitKick * 90}
            size={365}
            rotate={splitKick * 28}
          />
        </div>
      ) : null}

      {/* MULTI-LAYER KURZGESAGT CABLE DISSECTION STAGE */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 14 }}>
        {/* TOP: Cheap Cable (80% Plastic -> 4 Thin Inner Sub-Wires -> Sparse Impure Strands) */}
        {localFrame >= 20 ? (
          <CheapCableAnatomy
            y={cheapY}
            slideX={cheapSlideX}
            scale={cheapScale}
            peelProg={clamp(peelCheap, 0, 1)}
            s4StripProg={clamp(s4StripProg, 0, 1)}
            tremble={localFrame * 0.35}
          />
        ) : null}

        {/* BOTTOM: Premium Cable (Braided Sleeve -> EMI Shield Mesh -> Foil -> 4 Thick Inner Wires -> Pure Copper!) */}
        {localFrame >= 34 ? (
          <PremiumCableAnatomy
            y={premY}
            slideX={premSlideX}
            peelProg={clamp(peelPrem, 0, 1)}
            opacity={clamp(botEnter * 1.4, 0, 1) * (1 - s4Shift)}
          />
        ) : null}

        {/* Horizontal Cyan Laser Beam literally cutting through BOTH cables at y=860 */}
        {laserOp > 0.01 ? (
          <g opacity={laserOp}>
            <line
              x1={75}
              y1={860}
              x2={laserX}
              y2={860}
              stroke="#38BDF8"
              strokeWidth={32}
              strokeLinecap="round"
              opacity={0.44}
            />
            <line
              x1={75}
              y1={860}
              x2={laserX}
              y2={860}
              stroke="#FFFFFF"
              strokeWidth={9}
              strokeLinecap="round"
            />
            <circle cx={laserX} cy={860} r={24} fill="#FEF08A" />
            {LASER_SPARKS.map((sp, i) => {
              const p = interpolate(localFrame, [10, 34], [0, 1], clampOpts);
              return (
                <circle
                  key={`lsp-${i}`}
                  cx={sp.side + Math.cos(sp.ang) * sp.dist * p}
                  cy={860 + Math.sin(sp.ang) * sp.dist * p}
                  r={sp.r * (1 - p * 0.5)}
                  fill={sp.color}
                  opacity={1 - p}
                />
              );
            })}
          </g>
        ) : null}

        {/* S3 Crisp Safe-Zone Callouts pointing directly at Plastic Wall & Multi-Layer Shield/Copper */}
        {localFrame >= 52 && s4Shift < 0.85 ? (
          <g opacity={interpolate(localFrame, [52, 68], [0, 1], clampOpts) * (1 - s4Shift)}>
            {/* Cheap cable label (safe zone x <= 865) */}
            <text
              x={745}
              y={640}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={46}
              fontWeight={900}
              fill="#FDA4AF"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              ۸۰٪ پلاستیک!
            </text>
            <text
              x={745}
              y={696}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={31}
              fontWeight={800}
              fill="#E2E8F0"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(22, 10, 58, 0.9))' }}
            >
              بدون شیلد · سیم نازک
            </text>

            {/* Premium cable label */}
            <text
              x={755}
              y={1098}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={38}
              fontWeight={900}
              fill="#7DD3FC"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              شیلد نویزگیر + فویل
            </text>
            <text
              x={755}
              y={1156}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={44}
              fontWeight={900}
              fill="#FEF08A"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              مس خالص ✓
            </text>
          </g>
        ) : null}

        {/* S4 Rotating Microscope Reticle framing the EXACT connected thin impure strands! */}
        {s4Local > 10 ? (
          <g opacity={clamp(lensPop, 0, 1)}>
            <g transform={`translate(${lensCx}, ${lensCy}) rotate(${s4Local * 1.15})`}>
              <circle
                cx={0}
                cy={0}
                r={245}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={7}
                strokeDasharray="32 22"
                opacity={0.85}
              />
            </g>
            <circle cx={lensCx} cy={lensCy} r={264} fill="none" stroke="#FF4D6D" strokeWidth={4} opacity={0.55} />

            {/* Blinking impurity warning dots directly along the exposed non-copper strands */}
            {[
              { x: 565, y: 825, p: 0.4 },
              { x: 668, y: 842, p: 1.8 },
              { x: 615, y: 902, p: 3.1 },
              { x: 705, y: 942, p: 4.5 },
            ].map((b, idx) => {
              const pulse = 0.28 + 0.72 * Math.abs(Math.sin(s4Local * 0.22 + b.p));
              return (
                <g key={`imp-${idx}`} transform={`translate(${b.x}, ${b.y})`} opacity={pulse}>
                  <circle cx={0} cy={0} r={19} fill="#FF4D6D" opacity={0.36} />
                  <circle cx={0} cy={0} r={8} fill="#FEF08A" stroke="#FF4D6D" strokeWidth={3} />
                </g>
              );
            })}

            {/* Crisp Impurity Label cleanly above the microscope ring */}
            <text
              x={lensCx}
              y={585}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={44}
              fontWeight={900}
              fill="#FDA4AF"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              رشته‌های نازک و ناخالص!
            </text>
          </g>
        ) : null}

        <PopBurst x={315} y={860} localFrame={localFrame - 14} color="#38BDF8" secondary="#FEF08A" radius={145} />
        <PopBurst x={735} y={860} localFrame={localFrame - 20} color="#38BDF8" secondary="#FEF08A" radius={145} />
        <PopBurst x={lensCx} y={lensCy} localFrame={s4Local - 12} color="#FF4D6D" secondary="#38BDF8" radius={155} />
      </svg>
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Act 1 (Frames 0..570): Grounded Cable Puppets & Coin Pyramid -> Dual Laser Slice & Physically Accurate Multi-Layer Cable Dissection!
 */
export const Act1_HookAndCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < CUES.s3Start) {
    return <World1TwoCablePuppets frame={frame} fps={fps} />;
  }
  return <World2CutawayWorkshop localFrame={frame - CUES.s3Start} fps={fps} />;
};
