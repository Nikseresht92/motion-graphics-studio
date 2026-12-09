import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFrame, TitleCallout, UsbCConnectorVector } from '../components/SharedUI';
import { computePortWobbleDeg, computeScaleTiltDeg } from '../math';
import { BEATS, COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, WIDTH } from '../timings';

const SCALE_START = BEATS.b14_hiddenCostScale.frame - SCENES.scene6.from; // 210 (01:01)

const CX = SAFE_ZONE.centerX; // 512

export const Scene6PortWear: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Smartphone port lifts gently upward when the balance scale appears at Beat 14 (keeping clear of TitleCallout)
  const portLift = interpolate(frame, [SCALE_START - 6, SCALE_START + 26], [0, -72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const portScale = interpolate(frame, [SCALE_START - 6, SCALE_START + 26], [1, 0.84], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Deterministic wobble inside the charging port (±5.5 degrees)
  const wobbleDeg = computePortWobbleDeg(frame);
  const heatPulse = 0.65 + 0.35 * Math.sin(frame * 0.2);

  // Beat 14: Mechanical balance scale entrance & heavy left tilt
  const scaleSpring = spring({
    frame: frame - SCALE_START,
    fps,
    config: { damping: 14, stiffness: 155, mass: 0.9 },
  });
  const beamDeg = computeScaleTiltDeg(frame, SCALE_START + 10);
  const beamRad = (beamDeg * Math.PI) / 180;

  // Balance scale geometry (center fulcrum at CX, 1140; beam half-length = 270)
  const FULCRUM_X = CX;
  const FULCRUM_Y = 1152;
  const BEAM_HALF = 258;

  const leftHookX = FULCRUM_X - Math.cos(beamRad) * BEAM_HALF;
  const leftHookY = FULCRUM_Y - Math.sin(beamRad) * BEAM_HALF;
  const rightHookX = FULCRUM_X + Math.cos(beamRad) * BEAM_HALF;
  const rightHookY = FULCRUM_Y + Math.sin(beamRad) * BEAM_HALF;

  const CHAIN_LEN = 152;

  return (
    <SceneFrame scene={SCENES.scene6}>
      {/* Top Persian Warning Title (strictly inside safe zone) */}
      <TitleCallout
        startFrame={4}
        top={214}
        accentColor={COLORS.hotRed}
        fontSize={54}
      >
        آسیب پنهان به پورت گوشی
      </TitleCallout>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s6-heat-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="16" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="cc-s6-port-heat" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={COLORS.hotRed} stopOpacity="0.72" />
            <stop offset="55%" stopColor={COLORS.coral} stopOpacity="0.28" />
            <stop offset="100%" stopColor={COLORS.hotRed} stopOpacity="0" />
          </radialGradient>

          <linearGradient id="cc-s6-chassis" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="22%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="82%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id="cc-s6-brass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={COLORS.goldBright} />
            <stop offset="55%" stopColor={COLORS.gold} />
            <stop offset="100%" stopColor={COLORS.copperShadow} />
          </linearGradient>
        </defs>

        {/* ================================================================
            BEAT 13: SMARTPHONE BOTTOM CHASSIS + WOBBLING PLUG + HEAT GLOW
           ================================================================ */}
        <g
          transform={`translate(${CX}, ${610 + portLift}) scale(${portScale}) translate(${-CX}, -610)`}
        >
          {/* Pulsing Red Thermal Aura around the Port */}
          <ellipse
            cx={CX}
            cy={635}
            rx={245}
            ry={155}
            fill="url(#cc-s6-port-heat)"
            opacity={heatPulse}
            filter="url(#cc-s6-heat-glow)"
          />

          {/* Wobbling Cheap USB-C Plug Pivoting Right Inside Port Cavity */}
          <g transform={`translate(${CX}, 622)`}>
            <UsbCConnectorVector
              x={0}
              y={96}
              scale={1.04}
              accentColor={COLORS.hotRed}
              cordLength={140}
              idPrefix="cc-s6-plug"
              wobbleDeg={wobbleDeg}
              heatRatio={0.85}
            />
          </g>

          {/* Smartphone Bottom Edge Chassis (Overlaps top of plug tip, stays strictly below TitleCallout) */}
          <g transform={`translate(${CX}, 552)`}>
            {/* Phone back upper silhouette compactly framed below title */}
            <path
              d="M -358 -68 L 358 -68 L 358 32 Q 358 92 296 92 L -296 92 Q -358 92 -358 32 Z"
              fill="#111A33"
              stroke={COLORS.ink}
              strokeWidth={8}
            />
            {/* Metallic bottom edge bevel */}
            <rect
              x={-350}
              y={22}
              width={700}
              height={70}
              rx={35}
              fill="url(#cc-s6-chassis)"
              stroke={COLORS.ink}
              strokeWidth={7.5}
            />
            {/* Specular highlight strip on chassis */}
            <rect
              x={-312}
              y={34}
              width={624}
              height={12}
              rx={6}
              fill="#E2E8F0"
              opacity={0.35}
            />
            {/* Left Speaker Grille Holes */}
            {[-265, -238, -211, -184, -157].map((sx) => (
              <circle
                key={`sl-${sx}`}
                cx={sx}
                cy={58}
                r={7}
                fill={COLORS.ink}
                stroke="#1E293B"
                strokeWidth={2}
              />
            ))}
            {/* Right Speaker Grille Holes */}
            {[157, 184, 211, 238, 265].map((sx) => (
              <circle
                key={`sr-${sx}`}
                cx={sx}
                cy={58}
                r={7}
                fill={COLORS.ink}
                stroke="#1E293B"
                strokeWidth={2}
              />
            ))}
            {/* Recessed USB-C Port Cavity (Slightly widened/worn with red hot rim) */}
            <rect
              x={-68}
              y={38}
              width={136}
              height={42}
              rx={21}
              fill="#040714"
              stroke={COLORS.hotRed}
              strokeWidth={4.5}
              filter="url(#cc-s6-heat-glow)"
            />
            {/* Port Wear Micro-Sparks on Wobble Extremes */}
            {Math.abs(wobbleDeg) > 3.2 ? (
              <g>
                <line
                  x1={wobbleDeg > 0 ? 74 : -74}
                  y1={58}
                  x2={wobbleDeg > 0 ? 104 : -104}
                  y2={42}
                  stroke={COLORS.goldBright}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
                <line
                  x1={wobbleDeg > 0 ? 76 : -76}
                  y1={64}
                  x2={wobbleDeg > 0 ? 108 : -108}
                  y2={78}
                  stroke={COLORS.hotRed}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {/* Curved Wobble Motion Indicator Arcs (±5.5°) */}
            <path
              d="M -112 135 A 128 128 0 0 0 -76 168"
              fill="none"
              stroke={COLORS.coral}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="10 8"
              opacity={0.85}
            />
            <path
              d="M 112 135 A 128 128 0 0 1 76 168"
              fill="none"
              stroke={COLORS.coral}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="10 8"
              opacity={0.85}
            />
          </g>

          {/* Rising Wavy Heat Lines Around Port */}
          {[-140, -90, 90, 140].map((dx, idx) => {
            const rise = (frame * 2.2 + idx * 28) % 95;
            const y0 = 640 - rise;
            const op = Math.sin((rise / 95) * Math.PI) * 0.85;
            return (
              <path
                key={idx}
                d={`M ${CX + dx} ${y0 + 48} Q ${CX + dx + (idx % 2 === 0 ? 12 : -12)} ${y0 + 24} ${CX + dx} ${y0}`}
                fill="none"
                stroke={COLORS.heatOrange}
                strokeWidth={5.5}
                strokeLinecap="round"
                opacity={op}
                filter="url(#cc-s6-heat-glow)"
              />
            );
          })}
        </g>

        {/* ================================================================
            BEAT 14 (01:01): TILTED MECHANICAL BALANCE SCALE
           ================================================================ */}
        {frame >= SCALE_START ? (
          <g
            transform={`translate(0, ${(1 - scaleSpring) * 260})`}
            opacity={Math.min(1, scaleSpring * 1.4)}
          >
            {/* Pedestal Base */}
            <path
              d={`M ${FULCRUM_X - 135} 1506 Q ${FULCRUM_X - 125} 1468 ${FULCRUM_X - 72} 1464 L ${FULCRUM_X + 72} 1464 Q ${FULCRUM_X + 125} 1468 ${FULCRUM_X + 135} 1506 Z`}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={7}
            />
            <rect
              x={FULCRUM_X - 90}
              y={1476}
              width={180}
              height={10}
              rx={5}
              fill={COLORS.gold}
              opacity={0.5}
            />

            {/* Central Pillar */}
            <path
              d={`M ${FULCRUM_X - 24} 1466 L ${FULCRUM_X - 15} ${FULCRUM_Y} L ${FULCRUM_X + 15} ${FULCRUM_Y} L ${FULCRUM_X + 24} 1466 Z`}
              fill="url(#cc-s6-brass)"
              stroke={COLORS.ink}
              strokeWidth={6.5}
              strokeLinejoin="round"
            />

            {/* Tilted Mechanical Balance Beam */}
            <g transform={`translate(${FULCRUM_X}, ${FULCRUM_Y}) rotate(${beamDeg})`}>
              <rect
                x={-BEAM_HALF - 18}
                y={-14}
                width={(BEAM_HALF + 18) * 2}
                height={28}
                rx={14}
                fill="url(#cc-s6-brass)"
                stroke={COLORS.ink}
                strokeWidth={6}
              />
              {/* End Finial Rings */}
              <circle cx={-BEAM_HALF} cy={0} r={14} fill={COLORS.goldBright} stroke={COLORS.ink} strokeWidth={5} />
              <circle cx={BEAM_HALF} cy={0} r={14} fill={COLORS.goldBright} stroke={COLORS.ink} strokeWidth={5} />
            </g>

            {/* Fulcrum Center Pivot Cap */}
            <circle
              cx={FULCRUM_X}
              cy={FULCRUM_Y}
              r={26}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={6.5}
            />
            <circle cx={FULCRUM_X} cy={FULCRUM_Y} r={11} fill={COLORS.goldBright} />

            {/* LEFT PAN (HEAVY — Dropped Low): ⏳ وقتت + 🔧 پول تعمیر */}
            <g transform={`translate(${leftHookX}, ${leftHookY})`}>
              {/* Suspension Chains */}
              <line x1={0} y1={10} x2={-118} y2={CHAIN_LEN} stroke={COLORS.metalMid} strokeWidth={5} />
              <line x1={0} y1={10} x2={118} y2={CHAIN_LEN} stroke={COLORS.metalMid} strokeWidth={5} />
              {/* Heavy Pan Dish */}
              <path
                d={`M -140 ${CHAIN_LEN} L 140 ${CHAIN_LEN} Q 124 ${CHAIN_LEN + 34} 0 ${CHAIN_LEN + 34} Q -124 ${CHAIN_LEN + 34} -140 ${CHAIN_LEN} Z`}
                fill={COLORS.hotRed}
                stroke={COLORS.ink}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              {/* Heavy Weight Cards Sitting on Pan */}
              <g transform={`translate(0, ${CHAIN_LEN - 10})`}>
                {/* Weight Block 1: Vector Wrench + پول تعمیر */}
                <rect
                  x={-142}
                  y={-64}
                  width={284}
                  height={62}
                  rx={16}
                  fill="#2E0B14"
                  stroke={COLORS.ink}
                  strokeWidth={5}
                />
                <rect
                  x={-136}
                  y={-58}
                  width={272}
                  height={50}
                  rx={12}
                  fill="none"
                  stroke={COLORS.coral}
                  strokeWidth={2.5}
                />
                {/* Crisp Flat-Vector Wrench Icon (Right Side for RTL) */}
                <g transform="translate(96, -33) rotate(-35)">
                  <rect x={-4} y={-8} width={8} height={24} rx={3} fill={COLORS.metalLight} stroke={COLORS.ink} strokeWidth={2.2} />
                  <path
                    d="M -11 -14 A 11 11 0 1 0 11 -14 L 5 -14 L 5 -8 L -5 -8 L -5 -14 Z"
                    fill={COLORS.coral}
                    stroke={COLORS.ink}
                    strokeWidth={2.2}
                  />
                </g>
                <text
                  x={-16}
                  y={-22}
                  textAnchor="middle"
                  fill="#FFE4E6"
                  fontSize={31}
                  fontWeight={900}
                  fontFamily={FONT_FAMILY}
                  direction="rtl"
                >
                  پول تعمیر
                </text>

                {/* Weight Block 2 (Stacked on top): Vector Hourglass + وقتت */}
                <rect
                  x={-106}
                  y={-134}
                  width={212}
                  height={62}
                  rx={16}
                  fill="#2B1A08"
                  stroke={COLORS.ink}
                  strokeWidth={5}
                />
                <rect
                  x={-100}
                  y={-128}
                  width={200}
                  height={50}
                  rx={12}
                  fill="none"
                  stroke={COLORS.copperBright}
                  strokeWidth={2.5}
                />
                {/* Crisp Flat-Vector Hourglass Icon (Right Side for RTL) */}
                <g transform="translate(56, -103)">
                  <rect x={-12} y={-16} width={24} height={4.5} rx={2} fill={COLORS.goldBright} stroke={COLORS.ink} strokeWidth={1.8} />
                  <rect x={-12} y={11.5} width={24} height={4.5} rx={2} fill={COLORS.goldBright} stroke={COLORS.ink} strokeWidth={1.8} />
                  <path
                    d="M -9 -11.5 L 9 -11.5 L 2 0 L 9 11.5 L -9 11.5 L -2 0 Z"
                    fill={COLORS.copperBright}
                    stroke={COLORS.ink}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                </g>
                <text
                  x={-18}
                  y={-92}
                  textAnchor="middle"
                  fill={COLORS.goldBright}
                  fontSize={32}
                  fontWeight={900}
                  fontFamily={FONT_FAMILY}
                  direction="rtl"
                >
                  وقتت
                </text>
              </g>
            </g>

            {/* RIGHT PAN (LIGHT — Lifted High): ارزونیِ کابل */}
            <g transform={`translate(${rightHookX}, ${rightHookY})`}>
              {/* Suspension Chains */}
              <line x1={0} y1={10} x2={-98} y2={CHAIN_LEN} stroke={COLORS.metalMid} strokeWidth={5} />
              <line x1={0} y1={10} x2={98} y2={CHAIN_LEN} stroke={COLORS.metalMid} strokeWidth={5} />
              {/* Light Pan Dish */}
              <path
                d={`M -118 ${CHAIN_LEN} L 118 ${CHAIN_LEN} Q 104 ${CHAIN_LEN + 28} 0 ${CHAIN_LEN + 28} Q -104 ${CHAIN_LEN + 28} -118 ${CHAIN_LEN} Z`}
                fill={COLORS.metalDark}
                stroke={COLORS.ink}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              {/* Small Light Weight Pill */}
              <g transform={`translate(0, ${CHAIN_LEN - 8})`}>
                <rect
                  x={-114}
                  y={-64}
                  width={228}
                  height={62}
                  rx={31}
                  fill={COLORS.bgCardElevated}
                  stroke={COLORS.ink}
                  strokeWidth={5}
                />
                <rect
                  x={-108}
                  y={-58}
                  width={216}
                  height={50}
                  rx={25}
                  fill="none"
                  stroke={COLORS.metalMid}
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={-22}
                  textAnchor="middle"
                  fill={COLORS.textSoft}
                  fontSize={30}
                  fontWeight={800}
                  fontFamily={FONT_FAMILY}
                  direction="rtl"
                >
                  ارزونیِ کابل
                </text>
              </g>
            </g>
          </g>
        ) : null}
      </svg>
    </SceneFrame>
  );
};
