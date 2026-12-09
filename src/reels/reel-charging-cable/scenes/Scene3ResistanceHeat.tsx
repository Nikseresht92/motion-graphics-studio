import React from 'react';
import {
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { KurzgesagtPill, LtrToken, SceneFrame } from '../components/SharedUI';
import {
  computeBatteryCrawl,
  computeElectronState,
  computeVoltageDrop,
} from '../math';
import { BEATS, COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, WIDTH } from '../timings';

const VOLTAGE_START = BEATS.b6_voltageDrop.frame - SCENES.scene3.from; // 90 (00:22)
const HEAT_START = BEATS.b7_heatBeforeBattery.frame - SCENES.scene3.from; // 180 (00:25)

const TUNNEL_LEFT = 82;
const TUNNEL_RIGHT = 720;
const TUNNEL_WIDTH = TUNNEL_RIGHT - TUNNEL_LEFT;
const TUNNEL_CENTER_Y = 890;
const TUNNEL_HALF_H = 66;

const ELECTRON_COUNT = 20;

// Deterministic triangular resistance ridges lining top and bottom walls
const TOP_RIDGES = [125, 210, 295, 385, 470, 560, 645];
const BOTTOM_RIDGES = [168, 252, 340, 428, 515, 602, 682];

const HEAT_WAVE_X = [165, 255, 345, 435, 525, 615];

export const Scene3ResistanceHeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Live voltage curve: 5.0V (cyan) -> 4.1V (coral)
  const voltageVal = computeVoltageDrop(frame, VOLTAGE_START, 75);
  const voltageDropT = interpolate(
    frame,
    [VOLTAGE_START, VOLTAGE_START + 75],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  // Heat shift starting at Beat 7 (00:25 = local 180)
  const heatFactor = interpolate(frame, [HEAT_START, HEAT_START + 55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Battery crawl from 18% -> 21%
  const batteryPct = computeBatteryCrawl(frame, HEAT_START, 115);

  const wireFill = interpolateColors(
    heatFactor,
    [0, 0.5, 1],
    ['#334155', '#B91C1C', COLORS.hotRed]
  );
  const wireInnerBg = interpolateColors(
    heatFactor,
    [0, 1],
    ['#151D30', '#450A0A']
  );
  const badgeColor = interpolateColors(
    voltageDropT,
    [0, 1],
    [COLORS.cyan, COLORS.coral]
  );

  const voltageBadgeSpring = spring({
    frame: frame - 8,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.8 },
  });

  const heatLabelSpring = spring({
    frame: frame - HEAT_START,
    fps,
    config: { damping: 13, stiffness: 185, mass: 0.8 },
  });

  const thermalPulse = 0.72 + 0.28 * Math.sin(frame * 0.22);

  return (
    <SceneFrame scene={SCENES.scene3}>
      {/* Live Voltage Drop Badge at Top (Inside Safe Zone top >= 220) */}
      <div
        style={{
          position: 'absolute',
          top: 228,
          left: SAFE_ZONE.left,
          width: SAFE_ZONE.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          opacity: Math.min(1, voltageBadgeSpring * 1.4),
          transform: `translateY(${(1 - voltageBadgeSpring) * -28}px)`,
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '18px 40px',
            borderRadius: 34,
            backgroundColor: COLORS.bgCardElevated,
            border: `5px solid ${COLORS.ink}`,
            boxShadow: `0 10px 0 ${COLORS.ink}, inset 0 0 0 3.5px ${badgeColor}, 0 0 32px ${badgeColor}66`,
            fontFamily: FONT_FAMILY,
          }}
        >
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: COLORS.textSoft,
              direction: 'rtl',
            }}
          >
            ولتاژ عبوری
          </span>
          <LtrToken
            style={{
              fontSize: 58,
              fontWeight: 900,
              color: badgeColor,
              textShadow: `0 4px 0 ${COLORS.ink}, 0 0 20px ${badgeColor}88`,
              minWidth: 180,
              textAlign: 'center',
            }}
          >
            {voltageVal.toFixed(1)}V{voltageDropT > 0.15 ? ' ↓' : ''}
          </LtrToken>
        </div>

        {/* Voltage Level Bar */}
        <div
          style={{
            width: 440,
            height: 16,
            borderRadius: 999,
            backgroundColor: COLORS.bgCard,
            border: `3.5px solid ${COLORS.ink}`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${interpolate(voltageVal, [4.0, 5.0], [42, 100], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}%`,
              height: '100%',
              backgroundColor: badgeColor,
              borderRadius: 999,
              boxShadow: `0 0 14px ${badgeColor}`,
            }}
          />
        </div>
      </div>

      {/* Main Microscopic Wire Tunnel + Battery Vector Scene */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s3-heat-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="16" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s3-electron-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="cc-s3-thermal-aura" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={COLORS.hotRed} stopOpacity="0.65" />
            <stop offset="55%" stopColor={COLORS.heatGlow} stopOpacity="0.24" />
            <stop offset="100%" stopColor={COLORS.hotRed} stopOpacity="0" />
          </radialGradient>

          <clipPath id="cc-s3-tunnel-clip">
            <rect
              x={TUNNEL_LEFT}
              y={TUNNEL_CENTER_Y - TUNNEL_HALF_H}
              width={TUNNEL_WIDTH}
              height={TUNNEL_HALF_H * 2}
              rx={18}
            />
          </clipPath>
        </defs>

        {/* Red Thermal Aura radiating around wire during Beat 7 */}
        {heatFactor > 0.02 ? (
          <ellipse
            cx={(TUNNEL_LEFT + TUNNEL_RIGHT) / 2}
            cy={TUNNEL_CENTER_Y}
            rx={360}
            ry={240}
            fill="url(#cc-s3-thermal-aura)"
            opacity={heatFactor * thermalPulse}
          />
        ) : null}

        {/* Rising Wavy Heat Lines above the narrow wire */}
        {heatFactor > 0.05 ? (
          <g opacity={heatFactor * 0.92} filter="url(#cc-s3-heat-glow)">
            {HEAT_WAVE_X.map((hx, idx) => {
              const rise = ((frame * 2.6 + idx * 34) % 150);
              const baseY = TUNNEL_CENTER_Y - TUNNEL_HALF_H - 64 - rise * 0.7;
              const phase = frame * 0.16 + idx * 1.3;
              const amp = 14;
              const fade = Math.sin((rise / 150) * Math.PI);
              const d = `M ${hx} ${baseY + 95} Q ${hx + Math.sin(phase) * amp} ${baseY + 65} ${hx} ${baseY + 38} T ${hx} ${baseY - 12}`;
              return (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke={idx % 2 === 0 ? COLORS.hotRed : COLORS.heatOrange}
                  strokeWidth={6.5}
                  strokeLinecap="round"
                  opacity={fade * 0.95}
                />
              );
            })}
          </g>
        ) : null}

        {/* Outer Thick Plastic Insulation Layers Top & Bottom */}
        <rect
          x={TUNNEL_LEFT - 14}
          y={TUNNEL_CENTER_Y - TUNNEL_HALF_H - 58}
          width={TUNNEL_WIDTH + 28}
          height={44}
          rx={14}
          fill={COLORS.plasticCheap}
          stroke={COLORS.ink}
          strokeWidth={6}
        />
        <rect
          x={TUNNEL_LEFT - 14}
          y={TUNNEL_CENTER_Y + TUNNEL_HALF_H + 14}
          width={TUNNEL_WIDTH + 28}
          height={44}
          rx={14}
          fill={COLORS.plasticCheap}
          stroke={COLORS.ink}
          strokeWidth={6}
        />

        {/* Narrow Impure Wire Channel Walls (shifts from gray -> glowing hot red) */}
        <rect
          x={TUNNEL_LEFT - 6}
          y={TUNNEL_CENTER_Y - TUNNEL_HALF_H - 16}
          width={TUNNEL_WIDTH + 12}
          height={TUNNEL_HALF_H * 2 + 32}
          rx={22}
          fill={wireFill}
          stroke={COLORS.ink}
          strokeWidth={7}
          filter={heatFactor > 0.25 ? 'url(#cc-s3-heat-glow)' : undefined}
        />

        {/* Interior Channel Background */}
        <rect
          x={TUNNEL_LEFT}
          y={TUNNEL_CENTER_Y - TUNNEL_HALF_H}
          width={TUNNEL_WIDTH}
          height={TUNNEL_HALF_H * 2}
          rx={16}
          fill={wireInnerBg}
          stroke={COLORS.ink}
          strokeWidth={5}
        />

        {/* Clipped Interior: Triangular Resistance Ridges + Struggling Electrons */}
        <g clipPath="url(#cc-s3-tunnel-clip)">
          {/* Top triangular physical resistance bumps */}
          {TOP_RIDGES.map((rx, idx) => (
            <polygon
              key={`tr-${idx}`}
              points={`${rx - 26},${TUNNEL_CENTER_Y - TUNNEL_HALF_H - 2} ${rx + 26},${TUNNEL_CENTER_Y - TUNNEL_HALF_H - 2} ${rx},${TUNNEL_CENTER_Y - TUNNEL_HALF_H + 34}`}
              fill={heatFactor > 0.35 ? '#7F1D1D' : '#1E293B'}
              stroke={COLORS.ink}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          ))}

          {/* Bottom triangular physical resistance bumps */}
          {BOTTOM_RIDGES.map((rx, idx) => (
            <polygon
              key={`br-${idx}`}
              points={`${rx - 26},${TUNNEL_CENTER_Y + TUNNEL_HALF_H + 2} ${rx + 26},${TUNNEL_CENTER_Y + TUNNEL_HALF_H + 2} ${rx},${TUNNEL_CENTER_Y + TUNNEL_HALF_H - 34}`}
              fill={heatFactor > 0.35 ? '#7F1D1D' : '#1E293B'}
              stroke={COLORS.ink}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          ))}

          {/* Crowded Struggling Electrons with Collision Sparks */}
          {Array.from({ length: ELECTRON_COUNT }, (_, idx) => {
            const e = computeElectronState(
              idx,
              frame,
              TUNNEL_LEFT + 14,
              TUNNEL_WIDTH - 28,
              TUNNEL_CENTER_Y,
              TUNNEL_HALF_H - 18,
              heatFactor
            );
            const eColor = e.colliding
              ? COLORS.heatOrange
              : interpolateColors(heatFactor, [0, 1], [COLORS.cyan, COLORS.gold]);
            return (
              <g key={idx}>
                <circle
                  cx={e.x}
                  cy={e.y}
                  r={11.5}
                  fill={eColor}
                  stroke={COLORS.ink}
                  strokeWidth={3.5}
                  filter="url(#cc-s3-electron-glow)"
                />
                <circle cx={e.x - 3} cy={e.y - 3} r={3.2} fill="#FFFFFF" opacity={0.9} />
                {e.colliding ? (
                  <g transform={`translate(${e.x}, ${e.y})`}>
                    <line x1={-16} y1={-12} x2={-9} y2={-6} stroke={COLORS.goldBright} strokeWidth={3} strokeLinecap="round" />
                    <line x1={16} y1={-10} x2={9} y2={-5} stroke={COLORS.hotRed} strokeWidth={3} strokeLinecap="round" />
                    <line x1={0} y1={-18} x2={0} y2={-11} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Flow Arrow Leading into Battery */}
        <g transform={`translate(744, ${TUNNEL_CENTER_Y})`}>
          <line
            x1={-16}
            y1={0}
            x2={28}
            y2={0}
            stroke={heatFactor > 0.4 ? COLORS.coral : COLORS.cyan}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray="8 8"
          />
          <polygon
            points="24,-12 44,0 24,12"
            fill={heatFactor > 0.4 ? COLORS.coral : COLORS.cyan}
            stroke={COLORS.ink}
            strokeWidth={3}
          />
        </g>

        {/* Right Vector Battery Icon (barely crawling 18% -> 21%) */}
        <g transform={`translate(866, ${TUNNEL_CENTER_Y})`}>
          {/* Battery Terminal Cap */}
          <rect
            x={-26}
            y={-136}
            width={52}
            height={22}
            rx={7}
            fill={COLORS.metalMid}
            stroke={COLORS.ink}
            strokeWidth={5.5}
          />
          {/* Battery Outer Body */}
          <rect
            x={-68}
            y={-116}
            width={136}
            height={232}
            rx={24}
            fill={COLORS.bgCardElevated}
            stroke={COLORS.ink}
            strokeWidth={7}
          />
          {/* Inner Recess */}
          <rect
            x={-54}
            y={-100}
            width={108}
            height={200}
            rx={14}
            fill={COLORS.bgDeep}
            stroke={COLORS.ink}
            strokeWidth={4}
          />
          {/* Low Crawling Charge Fill (18%..21% height) */}
          <rect
            x={-48}
            y={94 - (batteryPct / 100) * 188}
            width={96}
            height={(batteryPct / 100) * 188}
            rx={10}
            fill={COLORS.coral}
            stroke={COLORS.ink}
            strokeWidth={3.5}
          />
          {/* Subtle highlight on charge */}
          <rect
            x={-40}
            y={98 - (batteryPct / 100) * 188}
            width={14}
            height={Math.max(8, (batteryPct / 100) * 188 - 10)}
            rx={6}
            fill="#FDA4AF"
            opacity={0.7}
          />
          {/* Percentage Text */}
          <text
            x={0}
            y={-18}
            textAnchor="middle"
            fill={COLORS.white}
            fontSize={38}
            fontWeight={900}
            fontFamily={FONT_FAMILY}
            direction="ltr"
          >
            {batteryPct}%
          </text>
          {/* Small Battery Label Below */}
          <text
            x={0}
            y={158}
            textAnchor="middle"
            fill={COLORS.textSoft}
            fontSize={28}
            fontWeight={800}
            fontFamily={FONT_FAMILY}
            direction="rtl"
          >
            باتری
          </text>
        </g>

        {/* Sub-label inside SVG for narrow resistance channel before Beat 7 */}
        {heatFactor < 0.48 ? (
          <g opacity={Math.max(0, 1 - heatFactor * 2.2)}>
            <text
              x={(TUNNEL_LEFT + TUNNEL_RIGHT) / 2}
              y={TUNNEL_CENTER_Y - TUNNEL_HALF_H - 102}
              textAnchor="middle"
              fill={COLORS.white}
              stroke={COLORS.ink}
              strokeWidth={6}
              paintOrder="stroke"
              fontSize={36}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="rtl"
            >
              مسیر باریک = مقاومت بالا
            </text>
          </g>
        ) : null}
      </svg>

      {/* Beat 7 Bottom Callout Pill: "اتلاف انرژی به شکل گرما قبل از باتری" */}
      {frame >= HEAT_START ? (
        <div
          style={{
            position: 'absolute',
            top: 1335,
            left: SAFE_ZONE.left,
            width: SAFE_ZONE.width,
            display: 'flex',
            justifyContent: 'center',
            opacity: Math.min(1, heatLabelSpring * 1.4),
            transform: `translateY(${(1 - heatLabelSpring) * 28}px) scale(${0.9 + heatLabelSpring * 0.1})`,
            zIndex: 35,
          }}
        >
          <KurzgesagtPill
            bgColor="#2E0B14"
            borderColor={COLORS.hotRed}
            textColor="#FFE4E6"
            glowColor={COLORS.hotRed}
            fontSize={36}
            padding="18px 34px"
          >
            اتلاف انرژی به شکل گرما قبل از باتری
          </KurzgesagtPill>
        </div>
      ) : null}
    </SceneFrame>
  );
};
