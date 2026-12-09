import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  KurzgesagtPill,
  LtrToken,
  PopBurst,
  SceneFrame,
  TitleCallout,
  UsbCConnectorVector,
} from '../components/SharedUI';
import { BEATS, COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, WIDTH } from '../timings';

const PILLS_START = BEATS.b2_wirePlasticPills.frame - SCENES.scene1.from; // 150

const LEFT_X = 296;
const RIGHT_X = 728;
const CABLE_BASE_Y = 870;

export const Scene1Illusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy spring entrances for the two identical cables
  const leftCableSpring = spring({
    frame: frame - 6,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.9 },
  });
  const rightCableSpring = spring({
    frame: frame - 12,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.9 },
  });

  // Coin stack entrances
  const leftCoinSpring = spring({
    frame: frame - 22,
    fps,
    config: { damping: 13, stiffness: 180, mass: 0.8 },
  });
  const rightStackSpring = spring({
    frame: frame - 26,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.85 },
  });

  // Beat 2: "سیم + پلاستیک" pills pop-in at 00:05 (frame 150)
  const pill1Spring = spring({
    frame: frame - PILLS_START,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.75 },
  });
  const plusSpring = spring({
    frame: frame - (PILLS_START + 8),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const pill2Spring = spring({
    frame: frame - (PILLS_START + 14),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.75 },
  });

  // Subtle organic floating motion (zero dead frames)
  const floatLeft = Math.sin(frame * 0.055) * 6;
  const floatRight = Math.sin(frame * 0.055 + 1.4) * 6;
  const goldPulse = 0.72 + 0.28 * Math.sin(frame * 0.12);

  // Subtle upward shift when pills enter at Beat 2 so spacing stays balanced
  const stageLift = interpolate(
    frame,
    [PILLS_START - 4, PILLS_START + 22],
    [0, -34],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  // Gold coin stack: 8 stacked beveled coins
  const goldCoins = Array.from({ length: 8 }, (_, idx) => idx);

  return (
    <SceneFrame scene={SCENES.scene1}>
      {/* Top Persian Hook Title */}
      <TitleCallout
        startFrame={2}
        top={228}
        accentColor={COLORS.gold}
        fontSize={68}
      >
        پولِ چیشو میدی؟
      </TitleCallout>

      {/* Main Vector Illustration Layer */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s1-gold-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s1-cyan-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="cc-s1-gold-face" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={COLORS.goldBright} />
            <stop offset="50%" stopColor={COLORS.gold} />
            <stop offset="100%" stopColor={COLORS.copper} />
          </linearGradient>

          <linearGradient id="cc-s1-dull-face" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="55%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        <g transform={`translate(0, ${stageLift})`}>
          {/* Center Subtle Comparison Divider + "=" sign */}
          <g opacity={0.45 * rightCableSpring}>
            <line
              x1={SAFE_ZONE.centerX}
              y1={560}
              x2={SAFE_ZONE.centerX}
              y2={1190}
              stroke={COLORS.cyan}
              strokeWidth={2.5}
              strokeDasharray="10 14"
            />
            <circle
              cx={SAFE_ZONE.centerX}
              cy={875}
              r={34}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={5}
            />
            <circle
              cx={SAFE_ZONE.centerX}
              cy={875}
              r={26}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth={2.5}
              opacity={0.7}
            />
            <line
              x1={SAFE_ZONE.centerX - 12}
              y1={869}
              x2={SAFE_ZONE.centerX + 12}
              y2={869}
              stroke={COLORS.white}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <line
              x1={SAFE_ZONE.centerX - 12}
              y1={882}
              x2={SAFE_ZONE.centerX + 12}
              y2={882}
              stroke={COLORS.white}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>

          {/* LEFT SIDE: Single Dull Coin (1x) + Identical Dark USB-C Cable */}
          <g
            transform={`translate(0, ${(1 - leftCableSpring) * 260 + floatLeft})`}
            opacity={Math.min(1, leftCableSpring * 1.4)}
          >
            {/* Soft ambient halo behind left cable */}
            <circle
              cx={LEFT_X}
              cy={CABLE_BASE_Y + 40}
              r={135}
              fill={COLORS.metalDark}
              opacity={0.14}
            />
            <UsbCConnectorVector
              x={LEFT_X}
              y={CABLE_BASE_Y}
              scale={1.16}
              accentColor={COLORS.metalMid}
              cordLength={280}
              idPrefix="cc-s1-left"
            />
          </g>

          {/* Left Single Dull Coin + 1x Badge */}
          <g
            transform={`translate(${LEFT_X}, ${592 + (1 - leftCoinSpring) * -55 + floatLeft * 0.6}) scale(${0.65 + leftCoinSpring * 0.35})`}
            opacity={leftCoinSpring}
          >
            {/* Coin thickness */}
            <ellipse
              cx={0}
              cy={12}
              rx={52}
              ry={24}
              fill={COLORS.dullCoinEdge}
              stroke={COLORS.ink}
              strokeWidth={5.5}
            />
            {/* Coin top face */}
            <ellipse
              cx={0}
              cy={0}
              rx={52}
              ry={24}
              fill="url(#cc-s1-dull-face)"
              stroke={COLORS.ink}
              strokeWidth={5.5}
            />
            <ellipse
              cx={0}
              cy={0}
              rx={36}
              ry={14}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={2}
              opacity={0.45}
            />
            {/* 1x Tag Pill */}
            <rect
              x={-58}
              y={-98}
              width={116}
              height={58}
              rx={29}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={5}
            />
            <rect
              x={-52}
              y={-92}
              width={104}
              height={46}
              rx={23}
              fill="none"
              stroke={COLORS.metalMid}
              strokeWidth={2.5}
            />
            <text
              x={0}
              y={-58}
              textAnchor="middle"
              fill={COLORS.textSoft}
              fontSize={36}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="ltr"
            >
              1x
            </text>
          </g>

          {/* RIGHT SIDE: Identical Dark USB-C Cable + Glowing 10x Gold Coin Stack */}
          <g
            transform={`translate(0, ${(1 - rightCableSpring) * 260 + floatRight})`}
            opacity={Math.min(1, rightCableSpring * 1.4)}
          >
            {/* Golden aura behind right cable */}
            <circle
              cx={RIGHT_X}
              cy={CABLE_BASE_Y + 30}
              r={155}
              fill={COLORS.gold}
              opacity={0.07 * goldPulse}
            />
            <UsbCConnectorVector
              x={RIGHT_X}
              y={CABLE_BASE_Y}
              scale={1.16}
              accentColor={COLORS.metalMid}
              cordLength={280}
              idPrefix="cc-s1-right"
            />
          </g>

          {/* Right Glowing Stack of Gold Coins + 10x Badge */}
          <g
            transform={`translate(${RIGHT_X}, ${610 + floatRight * 0.6})`}
            opacity={Math.min(1, rightStackSpring * 1.3)}
          >
            {/* Glowing gold radial halo */}
            <circle
              cx={0}
              cy={-45}
              r={105}
              fill={COLORS.gold}
              opacity={0.18 * goldPulse}
              filter="url(#cc-s1-gold-glow)"
            />

            {/* Stacked Coins */}
            {goldCoins.map((idx) => {
              const coinSpring = spring({
                frame: frame - (24 + idx * 3),
                fps,
                config: { damping: 13, stiffness: 210, mass: 0.7 },
              });
              const coinY = -idx * 14;
              const dropOffset = (1 - coinSpring) * -90;
              return (
                <g
                  key={idx}
                  transform={`translate(0, ${coinY + dropOffset})`}
                  opacity={coinSpring}
                >
                  <ellipse
                    cx={0}
                    cy={10}
                    rx={54}
                    ry={23}
                    fill={COLORS.copperShadow}
                    stroke={COLORS.ink}
                    strokeWidth={5}
                  />
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={54}
                    ry={23}
                    fill="url(#cc-s1-gold-face)"
                    stroke={COLORS.ink}
                    strokeWidth={5}
                  />
                  {idx === goldCoins.length - 1 ? (
                    <>
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={38}
                        ry={14}
                        fill="none"
                        stroke={COLORS.goldBright}
                        strokeWidth={2.5}
                      />
                      {/* Specular glint on top gold coin */}
                      <path
                        d="M -26 -4 Q -10 -12 8 -8"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={4}
                        strokeLinecap="round"
                        opacity={0.85}
                      />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Deterministic twinkling 4-point diamond sparkles around gold stack */}
            {[
              { dx: -76, dy: -82, ph: 0 },
              { dx: 74, dy: -56, ph: 1.8 },
              { dx: 64, dy: -124, ph: 3.1 },
            ].map((sp, i) => {
              const sc =
                (0.55 + 0.45 * Math.sin(frame * 0.14 + sp.ph)) * rightStackSpring;
              return (
                <path
                  key={i}
                  d="M 0 -13 L 3.5 -3.5 L 13 0 L 3.5 3.5 L 0 13 L -3.5 3.5 L -13 0 L -3.5 -3.5 Z"
                  fill={COLORS.goldBright}
                  transform={`translate(${sp.dx}, ${sp.dy}) scale(${sc})`}
                />
              );
            })}

            {/* 10x Glowing Gold Tag Pill */}
            <g
              transform={`translate(0, ${-184 + (1 - rightStackSpring) * -30}) scale(${0.7 + rightStackSpring * 0.3})`}
            >
              <rect
                x={-68}
                y={-32}
                width={136}
                height={64}
                rx={32}
                fill={COLORS.gold}
                stroke={COLORS.ink}
                strokeWidth={5.5}
                filter="url(#cc-s1-gold-glow)"
              />
              <rect
                x={-54}
                y={-24}
                width={108}
                height={12}
                rx={6}
                fill={COLORS.goldBright}
                opacity={0.65}
              />
              <text
                x={0}
                y={12}
                textAnchor="middle"
                fill={COLORS.ink}
                fontSize={38}
                fontWeight={900}
                fontFamily={FONT_FAMILY}
                direction="ltr"
              >
                10x
              </text>
            </g>
          </g>

          {/* PopBurst on gold stack & Beat 2 pills */}
          <PopBurst cx={RIGHT_X} cy={435} startFrame={44} color={COLORS.gold} radius={90} />
          <PopBurst cx={SAFE_ZONE.centerX} cy={1370} startFrame={PILLS_START + 6} color={COLORS.cyan} radius={95} />
        </g>
      </svg>

      {/* Beat 2 (00:05): Two Clean Kurzgesagt Pills "سیم + پلاستیک" strictly inside safe zone */}
      {frame >= PILLS_START ? (
        <div
          style={{
            position: 'absolute',
            top: 1320,
            left: SAFE_ZONE.left,
            width: SAFE_ZONE.width,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 26,
            direction: 'rtl',
            zIndex: 35,
          }}
        >
          <div
            style={{
              opacity: Math.min(1, pill1Spring * 1.4),
              transform: `scale(${0.65 + pill1Spring * 0.35}) translateY(${(1 - pill1Spring) * 28}px)`,
            }}
          >
            <KurzgesagtPill
              bgColor={COLORS.bgCardElevated}
              borderColor={COLORS.copperBright}
              glowColor={COLORS.copper}
              fontSize={44}
              padding="18px 46px"
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: COLORS.copperBright,
                  border: `3px solid ${COLORS.ink}`,
                  display: 'inline-block',
                }}
              />
              <span>سیم</span>
            </KurzgesagtPill>
          </div>

          <div
            style={{
              opacity: Math.min(1, plusSpring * 1.4),
              transform: `scale(${0.5 + plusSpring * 0.5})`,
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: COLORS.cyan,
              border: `5px solid ${COLORS.ink}`,
              boxShadow: `0 6px 0 ${COLORS.ink}, 0 0 22px ${COLORS.cyan}88`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: COLORS.ink,
              fontSize: 44,
              fontWeight: 900,
              fontFamily: FONT_FAMILY,
            }}
          >
            <LtrToken>+</LtrToken>
          </div>

          <div
            style={{
              opacity: Math.min(1, pill2Spring * 1.4),
              transform: `scale(${0.65 + pill2Spring * 0.35}) translateY(${(1 - pill2Spring) * 28}px)`,
            }}
          >
            <KurzgesagtPill
              bgColor={COLORS.bgCardElevated}
              borderColor={COLORS.cyan}
              glowColor={COLORS.cyan}
              fontSize={44}
              padding="18px 44px"
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 5,
                  backgroundColor: COLORS.cyan,
                  border: `3px solid ${COLORS.ink}`,
                  display: 'inline-block',
                }}
              />
              <span>پلاستیک</span>
            </KurzgesagtPill>
          </div>
        </div>
      ) : null}
    </SceneFrame>
  );
};
