import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom } from '../../../engine';
import { HybridPlateLayer, PopBurst, clampOpts, overlaySvgStyle } from '../shared';
import { CUES, PLATES } from '../timings';

const LASER_SPARKS = Array.from({ length: 20 }, (_, i) => ({
  ang: -Math.PI + seededRandom(401 + i * 11) * Math.PI * 2,
  dist: 55 + seededRandom(433 + i * 17) * 165,
  r: 3.5 + seededRandom(461 + i * 7) * 5,
  color: i % 2 === 0 ? '#38BDF8' : '#FEF08A',
}));

const STRAND_GLINTS = [
  { x: 648, y: 650, phase: 0.2 },
  { x: 716, y: 642, phase: 1.4 },
  { x: 782, y: 660, phase: 2.6 },
  { x: 695, y: 694, phase: 3.8 },
  { x: 768, y: 716, phase: 4.9 },
  { x: 825, y: 734, phase: 5.7 },
];

/**
 * Richly shaded Kurzgesagt 3D Golden Coin with metallic specular sheen
 */
const ShadedGoldCoin: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={12} rx={48} ry={16} fill="#92400E" />
    <rect x={-48} y={0} width={96} height={12} fill="url(#cc2a1CoinEdge)" />
    <ellipse cx={0} cy={0} rx={48} ry={16} fill="url(#cc2a1CoinTop)" />
    <ellipse cx={0} cy={0} rx={36} ry={11} fill="none" stroke="#FEF9C3" strokeWidth={2.5} opacity={0.85} />
    <ellipse cx={-15} cy={-4} rx={12} ry={4} fill="#FFFFFF" opacity={0.65} />
  </g>
);

/**
 * Scenes 1 & 2 (0..240f) continuously staged on cc_hero_two_cables (zero cut!)
 * - S1 (0..150f): 1x vs 10x glowing golden coin stacks & crisp ? above the real illustrated cables
 * - S2 (150..240f): Coins fade smoothly, twin luminous cyan/silver highlight scan & '=' equality arc bridge the two real plugs
 */
const World1TwoCables: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const camScale = interpolate(frame, [0, CUES.s3Start], [1.01, 1.11], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const camY = interpolate(frame, [0, CUES.s3Start], [8, -28], clampOpts);

  // Scene 1 elements fade smoothly out as Scene 2 starts (frame 146..162)
  const s1Fade = interpolate(frame, [CUES.s2Start - 4, CUES.s2Start + 12], [1, 0], clampOpts);
  const s2Fade = interpolate(frame, [CUES.s2Start, CUES.s2Start + 16], [0, 1], clampOpts);

  const leftCoinPop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 12, stiffness: 180 } });
  const qPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 11, stiffness: 170 } });
  const qBob = Math.sin(frame * 0.1) * 10;
  const tag10Pop = spring({ frame: Math.max(0, frame - 68), fps, config: { damping: 11, stiffness: 195 } });

  const s2Local = Math.max(0, frame - CUES.s2Start);
  const eqPop = spring({ frame: Math.max(0, s2Local - 6), fps, config: { damping: 12, stiffness: 190 } });
  const scanY = interpolate(s2Local, [0, 75], [880, 1460], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const scanOp = interpolate(s2Local, [0, 12, 62, 82], [0, 0.8, 0.8, 0], clampOpts);

  return (
    <HybridPlateLayer
      src={PLATES.twoCables}
      scale={camScale}
      translateY={camY}
      origin="540px 1150px"
      vignetteOpacity={0.18}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <linearGradient id="cc2a1CoinTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="cc2a1CoinEdge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <radialGradient id="cc2a1GoldAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cc2a1ScanLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* SCENE 1 OVERLAY: 1x Coin vs 10x Golden Coin Stack hovering cleanly above the real cables */}
        {s1Fade > 0.01 ? (
          <g opacity={s1Fade}>
            {/* Soft Warm Studio Halo behind the 10-coin tower */}
            <circle cx={785} cy={705} r={225} fill="url(#cc2a1GoldAura)" style={{ mixBlendMode: 'screen' }} />

            {/* Left Cable (x=285): 1 Single Coin + subtle "۱×" */}
            <g transform={`translate(285, 815) scale(${clamp(leftCoinPop, 0, 1.05)})`}>
              <ellipse cx={0} cy={22} rx={62} ry={16} fill="#05071A" opacity={0.42} />
              <ShadedGoldCoin x={0} y={0} scale={1.05} />
              <text
                x={0}
                y={-52}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={48}
                fontWeight={900}
                fill="#E2E8F0"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 7, 34, 0.85))' }}
              >
                ۱×
              </text>
            </g>

            {/* Right Cable (x=785): 10 Golden Coins stacking rapidly with crisp spring bounce */}
            <ellipse cx={785} cy={836} rx={64} ry={18} fill="#05071A" opacity={0.45} />
            {Array.from({ length: 10 }, (_, idx) => {
              const coinStart = 18 + idx * 5;
              const cSpring = spring({
                frame: Math.max(0, frame - coinStart),
                fps,
                config: { damping: 11, stiffness: 225 },
              });
              const dropY = interpolate(cSpring, [0, 1], [-185, 0]);
              const targetY = 815 - idx * 20;
              const targetX = 785 + Math.sin(idx * 1.4) * 3;
              return frame >= coinStart ? (
                <g key={`coin-${idx}`} opacity={clamp(cSpring * 1.5, 0, 1)}>
                  <ShadedGoldCoin x={targetX} y={targetY + dropY} scale={1.05} />
                </g>
              ) : null;
            })}

            {/* Bold Luminous "۱۰×" directly above the 10th coin */}
            <g transform={`translate(785, 560) scale(${clamp(tag10Pop, 0, 1.12)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={64}
                fontWeight={900}
                fill="#FACC15"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(12, 8, 36, 0.9))' }}
              >
                ۱۰×
              </text>
            </g>

            {/* Clean Floating Question Mark centered in upper midnight backdrop */}
            <g transform={`translate(540, ${445 + qBob}) scale(${clamp(qPop, 0, 1.1)})`}>
              <circle
                cx={0}
                cy={0}
                r={92}
                fill="#141342"
                fillOpacity={0.55}
                stroke="#FACC15"
                strokeWidth={5}
                strokeDasharray="18 14"
              />
              <text
                x={0}
                y={40}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={122}
                fontWeight={900}
                fill="#FEF08A"
              >
                ؟
              </text>
            </g>

            <PopBurst x={785} y={625} localFrame={frame - 66} color="#FACC15" secondary="#38BDF8" radius={140} />
          </g>
        ) : null}

        {/* SCENE 2 OVERLAY: Luminous scan shimmer & clean '=' equality connecting the two real cables */}
        {s2Fade > 0.01 ? (
          <g opacity={s2Fade}>
            {/* Horizontal Optical Scan Beam sweeping down both cables */}
            {scanOp > 0.01 ? (
              <g opacity={scanOp} style={{ mixBlendMode: 'screen' }}>
                <rect x={80} y={scanY - 4} width={920} height={8} rx={4} fill="url(#cc2a1ScanLine)" />
                <rect x={80} y={scanY - 34} width={920} height={34} fill="#38BDF8" opacity={0.1} />
              </g>
            ) : null}

            {/* Delicate Luminous Arc Bridging the Two Standing USB-C Plugs (x=448 -> x=952) */}
            <path
              d="M 448 890 Q 700 735 952 890"
              fill="none"
              stroke="#38BDF8"
              strokeWidth={4.5}
              strokeDasharray="14 14"
              strokeDashoffset={-s2Local * 3}
              opacity={0.78}
            />
            <circle cx={448} cy={890} r={9} fill="#E2E8F0" />
            <circle cx={952} cy={890} r={9} fill="#FACC15" />

            {/* Clean Glowing Equality Symbol (=) Centered Above the Bridge */}
            <g transform={`translate(540, 695) scale(${clamp(eqPop, 0, 1.1)})`}>
              <circle cx={0} cy={0} r={66} fill="#12143C" fillOpacity={0.78} stroke="#7DD3FC" strokeWidth={5} />
              <rect x={-30} y={-18} width={60} height={13} rx={6.5} fill="#FFFFFF" />
              <rect x={-30} y={7} width={60} height={13} rx={6.5} fill="#FFFFFF" />
            </g>
          </g>
        ) : null}
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * Scenes 3 & 4 (240..570f) continuously staged on cc_hero_cable_cutaway (zero cut!)
 * - S3 (local 0..180f): Diagonal cyan laser slice reveals cutaway + coral ring accents the thick gray plastic wall
 * - S4 (local 180..330f): Smooth macro zoom straight into the top cheap cable's 4 thin gray impure strands
 */
const World2CableCutaway: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const s4Offset = CUES.s4Start - CUES.s3Start; // 180f

  // Smooth continuous zoom: wide framing in S3 -> deep macro zoom right onto the 4 thin gray strands (655, 675) in S4!
  const zoomP = interpolate(localFrame, [s4Offset - 8, s4Offset + 58], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const camScale = interpolate(zoomP, [0, 1], [1.03, 1.72]) + interpolate(localFrame, [0, 330], [0, 0.06], clampOpts);
  const camX = interpolate(zoomP, [0, 1], [0, -145]);
  const camY = interpolate(zoomP, [0, 1], [0, 210]);

  // S3 Phase A: Crisp diagonal cyan laser slicing along the cutaway face (frames 4..34)
  const laserP = interpolate(localFrame, [4, 34], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const laserX = interpolate(laserP, [0, 1], [670, 520]);
  const laserY = interpolate(laserP, [0, 1], [270, 1610]);
  const laserOp = interpolate(localFrame, [2, 8, 30, 42], [0, 1, 1, 0], clampOpts);

  // S3 Phase B: Soft coral highlight tracing the massive 80% gray PVC ring centered at (585, 652)
  const ringIn = interpolate(localFrame, [42, 68], [0, 1], clampOpts);
  const ringOut = interpolate(localFrame, [s4Offset - 12, s4Offset + 8], [1, 0], clampOpts);
  const ringOp = ringIn * ringOut;
  const ringPulse = 0.72 + 0.28 * Math.sin(localFrame * 0.16);

  // S4 Macro Microscope Reticle locking onto the 4 scraggly silver-gray strands (center ~685, 678)
  const s4Local = Math.max(0, localFrame - s4Offset);
  const reticlePop = spring({ frame: Math.max(0, s4Local - 16), fps, config: { damping: 13, stiffness: 175 } });
  const reticleRot = s4Local * 0.75;

  return (
    <HybridPlateLayer
      src={PLATES.cableCutaway}
      scale={camScale}
      translateX={camX}
      translateY={camY}
      origin="540px 820px"
      vignetteOpacity={0.2}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* S3: Diagonal Cyan Laser Slice + Micro Sparks */}
        {laserOp > 0.01 ? (
          <g opacity={laserOp} style={{ mixBlendMode: 'screen' }}>
            <line
              x1={670}
              y1={270}
              x2={laserX}
              y2={laserY}
              stroke="#38BDF8"
              strokeWidth={28}
              strokeLinecap="round"
              opacity={0.4}
            />
            <line
              x1={670}
              y1={270}
              x2={laserX}
              y2={laserY}
              stroke="#E0F2FE"
              strokeWidth={7}
              strokeLinecap="round"
            />
            <circle cx={laserX} cy={laserY} r={22} fill="#FFFFFF" />
            {LASER_SPARKS.map((sp, i) => {
              const p = interpolate(localFrame, [10, 38], [0, 1], clampOpts);
              return (
                <circle
                  key={`lsp-${i}`}
                  cx={laserX + Math.cos(sp.ang) * sp.dist * p}
                  cy={laserY * 0.8 + Math.sin(sp.ang) * sp.dist * p}
                  r={sp.r * (1 - p * 0.6)}
                  fill={sp.color}
                  opacity={1 - p}
                />
              );
            })}
          </g>
        ) : null}

        {/* S3: Precision-Calibrated Coral Rim Tracing the Real Bloated Plastic Insulation Wall */}
        {ringOp > 0.01 ? (
          <g opacity={ringOp}>
            <g transform="translate(586, 650) rotate(13)">
              <ellipse
                cx={0}
                cy={0}
                rx={162}
                ry={228}
                fill="none"
                stroke="#FF4D6D"
                strokeWidth={8}
                strokeDasharray="24 16"
                strokeDashoffset={-localFrame * 2}
                opacity={ringPulse}
              />
              {/* Subtle translucent warm coral fill ONLY on the thick plastic wall (ring) */}
              <ellipse
                cx={0}
                cy={0}
                rx={106}
                ry={148}
                fill="none"
                stroke="#FB7185"
                strokeWidth={96}
                opacity={0.14 * ringPulse}
              />
            </g>

            {/* Clean Typographic Callout (zero clunky box) in open top-right navy space */}
            <line x1={715} y1={452} x2={785} y2={385} stroke="#FF4D6D" strokeWidth={4} strokeLinecap="round" />
            <circle cx={715} cy={452} r={7} fill="#FF4D6D" />
            <text
              x={805}
              y={376}
              textAnchor="start"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={38}
              fontWeight={900}
              fill="#FDA4AF"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 10, 32, 0.92))' }}
            >
              ۸۰٪ پلاستیک
            </text>
          </g>
        ) : null}

        {/* S4: Precision Microscope Reticle Locking Onto the 4 Thin Impure Silver-Gray Strands */}
        {localFrame >= s4Offset ? (
          <g opacity={clamp(reticlePop, 0, 1)}>
            {/* Subtle Pulsing Impurity Glints Shimmering Directly on the 4 Real Illustrated Gray Wires */}
            {STRAND_GLINTS.map((g, idx) => {
              const pulse = 0.25 + 0.75 * Math.abs(Math.sin(s4Local * 0.16 + g.phase));
              return (
                <g key={`glint-${idx}`} transform={`translate(${g.x}, ${g.y})`} opacity={pulse}>
                  <circle cx={0} cy={0} r={14} fill="#FF4D6D" opacity={0.28} />
                  <circle cx={0} cy={0} r={4.5} fill="#FEF08A" />
                </g>
              );
            })}

            {/* Delicate Rotating Optical Reticle Ring framing the tiny wire bundle */}
            <g transform={`translate(705, 682) scale(${clamp(reticlePop, 0, 1.04)})`}>
              <g transform={`rotate(${reticleRot})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={178}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={4}
                  strokeDasharray="28 22"
                  opacity={0.85}
                />
              </g>
              <circle cx={0} cy={0} r={190} fill="none" stroke="#FF4D6D" strokeWidth={2.5} opacity={0.45} />
            </g>
          </g>
        ) : null}

        <PopBurst x={586} y={650} localFrame={localFrame - 30} color="#38BDF8" secondary="#FACC15" radius={140} />
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * Act 1 (Frames 0..570): World 1 (Two Real Cables) -> World 2 (3D Cable Cutaway + Macro Zoom)
 */
export const Act1_HookAndCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < CUES.s3Start) {
    return <World1TwoCables frame={frame} fps={fps} />;
  }
  return <World2CableCutaway localFrame={frame - CUES.s3Start} fps={fps} />;
};
