import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { KurzgesagtPill, PopBurst, SceneFrame, TitleCallout } from '../components/SharedUI';
import {
  BEATS,
  COLORS,
  FONT_FAMILY,
  HEIGHT,
  SAFE_ZONE,
  SCENES,
  SUB_BEATS,
  WIDTH,
} from '../timings';

const ZOOM_START = BEATS.b4_zoomThinImpure.frame - SCENES.scene2.from; // 180 (00:14)
const DIVE_START = SUB_BEATS.s2DiveStart - SCENES.scene2.from; // 315 (00:18.5)

const ORIG_CX = 286;
const CHEAP_CX = 738;
const CROSS_Y = 855;
const OUTER_R = 176;

/** 19 tightly packed copper strands arranged in hexagonal rings */
const COPPER_STRANDS: readonly { dx: number; dy: number; r: number }[] = [
  { dx: 0, dy: 0, r: 22 },
  ...Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return { dx: Math.cos(a) * 48, dy: Math.sin(a) * 48, r: 21 };
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    return { dx: Math.cos(a) * 94, dy: Math.sin(a) * 94, r: 19.5 };
  }),
];

/** Only 4 ultra-thin grayish impure strands inside cheap cable's tiny hollow core */
const IMPURE_STRANDS: readonly { dx: number; dy: number; r: number }[] = [
  { dx: -16, dy: -13, r: 9.5 },
  { dx: 15, dy: -11, r: 8.8 },
  { dx: -12, dy: 16, r: 8.6 },
  { dx: 14, dy: 14, r: 9.2 },
];

export const Scene2Dissection: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Horizontal cyan laser slice across the screen (frames 0..24)
  const laserSweep = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const laserOpacity = interpolate(frame, [0, 4, 16, 26], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 2. Cross-section pop-in right as laser slices through
  const origReveal = spring({
    frame: frame - 10,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.85 },
  });
  const cheapReveal = spring({
    frame: frame - 15,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.85 },
  });

  // 3. Beat 4 (00:14 = local 180): Smooth cubic zoom into the cheap cable's center
  const zoomT = interpolate(frame, [ZOOM_START, ZOOM_START + 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // 4. Dive at 00:18.5 (local 315 -> 338) directly into top-left thin strand
  const diveT = interpolate(frame, [DIVE_START, DIVE_START + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Camera transform targeting cheap cable center, then diving into one thin strand
  const targetX = CHEAP_CX + IMPURE_STRANDS[0].dx * diveT;
  const targetY = CROSS_Y + IMPURE_STRANDS[0].dy * diveT;

  const camScale = 1 + zoomT * 2.15 + diveT * 7.2;
  const camTx = (SAFE_ZONE.centerX - targetX) * (zoomT * 0.96 + diveT * 0.04) * camScale;
  const camTy = (880 - targetY) * (zoomT * 0.96 + diveT * 0.04) * camScale;

  const compareLabelsOpacity = interpolate(
    frame,
    [ZOOM_START - 4, ZOOM_START + 18],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const impureBadgeSpring = spring({
    frame: frame - (ZOOM_START + 22),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });
  const impureBadgeOpacity =
    Math.min(1, impureBadgeSpring * 1.4) *
    interpolate(frame, [DIVE_START, DIVE_START + 12], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const shieldSpin = frame * 0.35;
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.14);

  return (
    <SceneFrame scene={SCENES.scene2}>
      {/* Dynamic Title: Switches smoothly at Beat 4 */}
      {frame < ZOOM_START + 10 ? (
        <div style={{ opacity: compareLabelsOpacity }}>
          <TitleCallout
            startFrame={10}
            top={224}
            accentColor={COLORS.cyan}
            fontSize={58}
          >
            برش از وسطِ هر دو کابل
          </TitleCallout>
        </div>
      ) : null}

      {frame >= ZOOM_START + 8 ? (
        <div style={{ opacity: impureBadgeOpacity }}>
          <TitleCallout
            startFrame={ZOOM_START + 10}
            top={224}
            accentColor={COLORS.coral}
            fontSize={54}
          >
            رشته‌های نازک و ناخالص
          </TitleCallout>
        </div>
      ) : null}

      {/* Main Cross-Section SVG Canvas with Smooth Cubic Camera Zoom + Dive */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s2-cyan-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s2-coral-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="cc-s2-copper-strand" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor={COLORS.copperHighlight} />
            <stop offset="48%" stopColor={COLORS.copperBright} />
            <stop offset="100%" stopColor={COLORS.copperShadow} />
          </radialGradient>

          <pattern
            id="cc-s2-plastic-hatch"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="18"
              stroke={COLORS.coral}
              strokeWidth="2.4"
              opacity="0.2"
            />
          </pattern>
        </defs>

        {/* Camera Zoom Container */}
        <g
          transform={`translate(${SAFE_ZONE.centerX}, 880) scale(${camScale}) translate(${-SAFE_ZONE.centerX + camTx / camScale}, ${-880 + camTy / camScale})`}
        >
          {/* LEFT CROSS-SECTION: ORIGINAL CABLE (Pure Thick Copper) */}
          <g
            transform={`translate(${ORIG_CX}, ${CROSS_Y}) scale(${0.5 + origReveal * 0.5})`}
            opacity={origReveal * (1 - zoomT * 0.9)}
          >
            {/* Cyan outer tech halo */}
            <circle
              cx={0}
              cy={0}
              r={OUTER_R + 26}
              fill={COLORS.cyan}
              opacity={0.09 * pulse}
              filter="url(#cc-s2-cyan-glow)"
            />

            {/* Outer dark cable jacket */}
            <circle
              cx={0}
              cy={0}
              r={OUTER_R}
              fill={COLORS.cableOuter}
              stroke={COLORS.ink}
              strokeWidth={8}
            />
            {/* Top-left specular arc on outer jacket */}
            <path
              d={`M ${-OUTER_R * 0.72} ${-OUTER_R * 0.58} A ${OUTER_R - 10} ${OUTER_R - 10} 0 0 1 ${OUTER_R * 0.45} ${-OUTER_R * 0.82}`}
              fill="none"
              stroke={COLORS.cableHighlight}
              strokeWidth={9}
              strokeLinecap="round"
            />

            {/* Electric Cyan Shielding Ring */}
            <circle
              cx={0}
              cy={0}
              r={148}
              fill={COLORS.bgCard}
              stroke={COLORS.cyan}
              strokeWidth={11}
              filter="url(#cc-s2-cyan-glow)"
            />
            <g transform={`rotate(${shieldSpin})`}>
              <circle
                cx={0}
                cy={0}
                r={148}
                fill="none"
                stroke={COLORS.ink}
                strokeWidth={5}
                strokeDasharray="12 10"
                opacity={0.75}
              />
            </g>

            {/* Inner dark core recess */}
            <circle
              cx={0}
              cy={0}
              r={130}
              fill="#091024"
              stroke={COLORS.ink}
              strokeWidth={6}
            />

            {/* 19 Tightly Packed Pure Copper Strands */}
            {COPPER_STRANDS.map((s, idx) => (
              <g key={idx} transform={`translate(${s.dx}, ${s.dy})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={s.r}
                  fill="url(#cc-s2-copper-strand)"
                  stroke={COLORS.ink}
                  strokeWidth={4}
                />
                <circle
                  cx={-s.r * 0.3}
                  cy={-s.r * 0.32}
                  r={s.r * 0.25}
                  fill="#FFFBEB"
                  opacity={0.85}
                />
              </g>
            ))}

            {/* Top Label Pill inside SVG */}
            <g transform="translate(0, -242)">
              <rect
                x={-112}
                y={-34}
                width={224}
                height={66}
                rx={33}
                fill={COLORS.bgCardElevated}
                stroke={COLORS.ink}
                strokeWidth={5.5}
              />
              <rect
                x={-105}
                y={-27}
                width={210}
                height={52}
                rx={26}
                fill="none"
                stroke={COLORS.cyan}
                strokeWidth={2.8}
              />
              <text
                x={0}
                y={10}
                textAnchor="middle"
                fill={COLORS.cyanBright}
                fontSize={34}
                fontWeight={900}
                fontFamily={FONT_FAMILY}
                direction="rtl"
              >
                کابل اصلی
              </text>
            </g>
          </g>

          {/* RIGHT CROSS-SECTION: CHEAP CABLE (80% Empty Plastic + 4 Thin Impure Wires) */}
          <g
            transform={`translate(${CHEAP_CX}, ${CROSS_Y}) scale(${0.5 + cheapReveal * 0.5})`}
            opacity={cheapReveal}
          >
            {/* Coral danger aura */}
            <circle
              cx={0}
              cy={0}
              r={OUTER_R + 26}
              fill={COLORS.coral}
              opacity={0.11 * pulse}
              filter="url(#cc-s2-coral-glow)"
            />

            {/* Deceptive Thick Plastic Outer Wall */}
            <circle
              cx={0}
              cy={0}
              r={OUTER_R}
              fill={COLORS.plasticCheap}
              stroke={COLORS.ink}
              strokeWidth={8}
            />
            {/* Plastic Hatch Texture to emphasize massive filler */}
            <circle
              cx={0}
              cy={0}
              r={OUTER_R - 6}
              fill="url(#cc-s2-plastic-hatch)"
            />
            {/* Thick Plastic Wall Ring Highlight */}
            <circle
              cx={0}
              cy={0}
              r={118}
              fill="none"
              stroke={COLORS.coral}
              strokeWidth={2.2}
              strokeDasharray="8 10"
              opacity={0.45}
            />

            {/* Measurement bracket across the thick plastic wall (visible before dive) */}
            <g opacity={1 - zoomT * 0.85}>
              <line
                x1={56}
                y1={0}
                x2={170}
                y2={0}
                stroke={COLORS.coral}
                strokeWidth={4}
              />
              <line x1={58} y1={-12} x2={58} y2={12} stroke={COLORS.coral} strokeWidth={4} />
              <line x1={168} y1={-12} x2={168} y2={12} stroke={COLORS.coral} strokeWidth={4} />
            </g>

            {/* Tiny Hollow Core Cavity */}
            <circle
              cx={0}
              cy={0}
              r={54}
              fill="#070B18"
              stroke={COLORS.ink}
              strokeWidth={7}
            />
            <circle
              cx={0}
              cy={0}
              r={49}
              fill="none"
              stroke={COLORS.coral}
              strokeWidth={2.5}
              opacity={0.55 + zoomT * 0.45}
            />

            {/* Only 4 Ultra-Thin Grayish Impure Wires */}
            {IMPURE_STRANDS.map((s, idx) => (
              <g key={idx} transform={`translate(${s.dx}, ${s.dy})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={s.r}
                  fill={COLORS.impureWire}
                  stroke={COLORS.ink}
                  strokeWidth={2.6}
                />
                {/* Impurity dark flecks visible on zoom */}
                <circle cx={-2.5} cy={1.8} r={2.2} fill={COLORS.impureWireDark} />
                <circle cx={3} cy={-2} r={1.8} fill="#94A3B8" opacity={0.7} />
                {/* Dive target glow ring on strand 0 right before transition to Scene 3 */}
                {idx === 0 && zoomT > 0.5 ? (
                  <circle
                    cx={0}
                    cy={0}
                    r={s.r + 3.5}
                    fill="none"
                    stroke={COLORS.coral}
                    strokeWidth={1.8}
                    opacity={0.5 + 0.5 * Math.sin(frame * 0.25)}
                  />
                ) : null}
              </g>
            ))}

            {/* Top Label Pill inside SVG */}
            <g transform="translate(0, -242)" opacity={1 - zoomT}>
              <rect
                x={-112}
                y={-34}
                width={224}
                height={66}
                rx={33}
                fill={COLORS.bgCardElevated}
                stroke={COLORS.ink}
                strokeWidth={5.5}
              />
              <rect
                x={-105}
                y={-27}
                width={210}
                height={52}
                rx={26}
                fill="none"
                stroke={COLORS.coral}
                strokeWidth={2.8}
              />
              <text
                x={0}
                y={10}
                textAnchor="middle"
                fill={COLORS.coral}
                fontSize={34}
                fontWeight={900}
                fontFamily={FONT_FAMILY}
                direction="rtl"
              >
                کابل ارزان
              </text>
            </g>
          </g>

          {/* PopBurst when cross-sections snap open */}
          <PopBurst cx={ORIG_CX} cy={CROSS_Y} startFrame={14} color={COLORS.copperBright} radius={195} />
          <PopBurst cx={CHEAP_CX} cy={CROSS_Y} startFrame={18} color={COLORS.coral} radius={195} />
        </g>

        {/* Glowing Cyan Laser Beam Slice across screen at start of Scene 2 */}
        {laserOpacity > 0.01 ? (
          <g opacity={laserOpacity}>
            <line
              x1={0}
              y1={CROSS_Y}
              x2={WIDTH * laserSweep}
              y2={CROSS_Y}
              stroke={COLORS.cyan}
              strokeWidth={26}
              opacity={0.35}
              filter="url(#cc-s2-cyan-glow)"
            />
            <line
              x1={0}
              y1={CROSS_Y}
              x2={WIDTH * laserSweep}
              y2={CROSS_Y}
              stroke={COLORS.cyanBright}
              strokeWidth={9}
              filter="url(#cc-s2-cyan-glow)"
            />
            <line
              x1={0}
              y1={CROSS_Y}
              x2={WIDTH * laserSweep}
              y2={CROSS_Y}
              stroke="#FFFFFF"
              strokeWidth={3.5}
            />
            {/* Leading Laser Spark Head */}
            <circle
              cx={WIDTH * laserSweep}
              cy={CROSS_Y}
              r={20}
              fill="#FFFFFF"
              filter="url(#cc-s2-cyan-glow)"
            />
            {/* Deterministic flying sparks */}
            {[-40, -20, 15, 38, -58, 52].map((dy, idx) => (
              <line
                key={idx}
                x1={WIDTH * laserSweep - 10}
                y1={CROSS_Y}
                x2={WIDTH * laserSweep - 38 - idx * 8}
                y2={CROSS_Y + dy}
                stroke={idx % 2 === 0 ? COLORS.cyanBright : COLORS.goldBright}
                strokeWidth={4}
                strokeLinecap="round"
              />
            ))}
          </g>
        ) : null}
      </svg>

      {/* Bottom Comparison Callouts (Beat 3) aligned strictly under each cross-section */}
      <div
        style={{
          position: 'absolute',
          top: 1185,
          left: 0,
          width: WIDTH,
          height: 90,
          direction: 'ltr',
          opacity: compareLabelsOpacity * Math.min(1, cheapReveal * 1.4),
          pointerEvents: 'none',
          zIndex: 35,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: ORIG_CX,
            top: 0,
            transform: 'translateX(-50%)',
          }}
        >
          <KurzgesagtPill
            bgColor={COLORS.bgCardElevated}
            borderColor={COLORS.copperBright}
            textColor={COLORS.copperHighlight}
            glowColor={COLORS.copper}
            fontSize={31}
            padding="14px 26px"
          >
            مس ضخیم و خالص
          </KurzgesagtPill>
        </div>

        <div
          style={{
            position: 'absolute',
            left: CHEAP_CX,
            top: 0,
            transform: 'translateX(-50%)',
          }}
        >
          <KurzgesagtPill
            bgColor="#2A0E1B"
            borderColor={COLORS.coral}
            textColor="#FFE4E6"
            glowColor={COLORS.coral}
            fontSize={31}
            padding="14px 26px"
          >
            ۸۰٪ پلاستیک خالی!
          </KurzgesagtPill>
        </div>
      </div>

      {/* Beat 4 Zoomed Bottom Pill */}
      {frame >= ZOOM_START + 20 ? (
        <div
          style={{
            position: 'absolute',
            top: 1340,
            left: SAFE_ZONE.left,
            width: SAFE_ZONE.width,
            display: 'flex',
            justifyContent: 'center',
            opacity: impureBadgeOpacity,
            transform: `translateY(${(1 - impureBadgeSpring) * 24}px)`,
            pointerEvents: 'none',
            zIndex: 35,
          }}
        >
          <KurzgesagtPill
            bgColor="#2A0E1B"
            borderColor={COLORS.coral}
            textColor={COLORS.white}
            glowColor={COLORS.coral}
            fontSize={36}
            padding="16px 36px"
          >
            فقط ۴ رشته سیم نازک و ناخالص!
          </KurzgesagtPill>
        </div>
      ) : null}
    </SceneFrame>
  );
};
