import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PopBurst, SceneFrame } from '../components/SharedUI';
import { BEATS, COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, WIDTH } from '../timings';

const MISSING_START = BEATS.b11_missingChip.frame - SCENES.scene5.from; // 240 (00:49)
const THROTTLE_START = BEATS.b12_speedThrottle.frame - SCENES.scene5.from; // 300 (00:51)

const CARD_X = SAFE_ZONE.left + 14; // 78
const CARD_W = SAFE_ZONE.width - 28; // 868
const TOP_CARD_Y = 236;
const TOP_CARD_H = 560;
const BOT_CARD_Y = 834;
const BOT_CARD_H = 668; // ends at 1502 <= 1560

export const Scene5EMarker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Upper card entrance at 00:41 (local 0)
  const topCardSpring = spring({
    frame: frame - 4,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.85 },
  });

  // Checkmark pop-in on upper card
  const checkSpring = spring({
    frame: frame - 26,
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });

  // Lower card slides up at 00:49 (local 240)
  const botCardSpring = spring({
    frame: frame - MISSING_START,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.85 },
  });

  // Gauge needle drops sharply into red zone at 00:51 (local 300)
  const needleDropT = interpolate(
    frame,
    [THROTTLE_START, THROTTLE_START + 24],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );
  // Subtle bounce after slamming into red zone
  const needleBounce =
    frame >= THROTTLE_START + 24
      ? Math.sin((frame - (THROTTLE_START + 24)) * 0.42) *
        Math.exp(-(frame - (THROTTLE_START + 24)) * 0.1) *
        7
      : 0;
  // Angle in degrees: +70 (fast cyan right) -> -64 (locked red left)
  const needleDeg = interpolate(needleDropT, [0, 1], [68, -64]) + needleBounce;

  const lockBadgeSpring = spring({
    frame: frame - (THROTTLE_START + 18),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });

  const goldPulse = 0.75 + 0.25 * Math.sin(frame * 0.16);
  const redPulse = 0.65 + 0.35 * Math.sin(frame * 0.22);

  // Fast cyan energy wave path shifting continuously on upper card
  const waveOffset = (frame * 9) % 120;

  return (
    <SceneFrame scene={SCENES.scene5}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s5-gold-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s5-cyan-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s5-red-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="cc-s5-gold-chip" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={COLORS.goldBright} />
            <stop offset="48%" stopColor={COLORS.gold} />
            <stop offset="100%" stopColor={COLORS.copper} />
          </linearGradient>

          <clipPath id="cc-s5-wave-clip">
            <rect x={CARD_X + 24} y={TOP_CARD_Y + 370} width={CARD_W - 48} height={92} rx={18} />
          </clipPath>
        </defs>

        {/* ================================================================
            UPPER SPLIT-CARD: FAST CHARGE CABLE WITH E-MARKER CHIP (00:41)
           ================================================================ */}
        <g
          transform={`translate(0, ${(1 - topCardSpring) * -120})`}
          opacity={Math.min(1, topCardSpring * 1.4)}
        >
          {/* Card Outer Container */}
          <rect
            x={CARD_X}
            y={TOP_CARD_Y}
            width={CARD_W}
            height={TOP_CARD_H}
            rx={38}
            fill={COLORS.bgCardElevated}
            stroke={COLORS.ink}
            strokeWidth={8}
          />
          <rect
            x={CARD_X + 7}
            y={TOP_CARD_Y + 7}
            width={CARD_W - 14}
            height={TOP_CARD_H - 14}
            rx={32}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={3.5}
            opacity={0.8}
          />

          {/* Top Card Header Bar (Centered in right half to avoid Chromium RTL textAnchor="end" overflow) */}
          <text
            x={CARD_X + CARD_W - 236}
            y={TOP_CARD_Y + 63}
            textAnchor="middle"
            fill={COLORS.cyanBright}
            fontSize={34}
            fontWeight={900}
            fontFamily={FONT_FAMILY}
            direction="rtl"
          >
            کابل فست‌شارژ اصلی
          </text>

          {/* Emerald Verification Pill (Top Left inside card) */}
          <g
            transform={`translate(${CARD_X + 215}, ${TOP_CARD_Y + 52}) scale(${0.6 + checkSpring * 0.4})`}
            opacity={checkSpring}
          >
            <rect
              x={-180}
              y={-30}
              width={360}
              height={60}
              rx={30}
              fill={COLORS.emerald}
              stroke={COLORS.ink}
              strokeWidth={5}
            />
            <text
              x={0}
              y={11}
              textAnchor="middle"
              fill={COLORS.ink}
              fontSize={30}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="rtl"
            >
              ✓ تایید جریان بالا
            </text>
          </g>

          {/* Detailed Emerald PCB inside Upper Card */}
          <g transform={`translate(${SAFE_ZONE.centerX}, ${TOP_CARD_Y + 225})`}>
            <rect
              x={-385}
              y={-112}
              width={770}
              height={224}
              rx={24}
              fill={COLORS.pcbDark}
              stroke={COLORS.ink}
              strokeWidth={6.5}
            />
            {/* Glowing PCB Copper/Emerald Traces radiating from E-Marker */}
            <g stroke={COLORS.emeraldBright} strokeWidth={4.5} fill="none" opacity={0.85}>
              <path d="M -365 -60 L -185 -60 L -140 -26" />
              <path d="M -365 0 L -145 0" />
              <path d="M -365 60 L -185 60 L -140 26" />
              <path d="M 365 -60 L 185 -60 L 140 -26" />
              <path d="M 365 0 L 145 0" />
              <path d="M 365 60 L 185 60 L 140 26" />
            </g>
            {/* Moving Cyan Current Pulses on Traces */}
            {[-60, 0, 60].map((ty, idx) => {
              const px = -360 + ((frame * 12 + idx * 140) % 720);
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={ty}
                  r={7}
                  fill={COLORS.cyanBright}
                  filter="url(#cc-s5-cyan-glow)"
                />
              );
            })}

            {/* Illuminated Golden E-Marker Chip with Copper Gull-Wing Pins */}
            <g>
              {/* Gold radiance halo */}
              <rect
                x={-136}
                y={-78}
                width={272}
                height={156}
                rx={24}
                fill={COLORS.gold}
                opacity={0.24 * goldPulse}
                filter="url(#cc-s5-gold-glow)"
              />
              {/* Left & Right Copper Pins (4 each) */}
              {[-42, -14, 14, 42].map((py) => (
                <React.Fragment key={`lr-${py}`}>
                  <rect x={-146} y={py - 7} width={28} height={14} rx={4} fill={COLORS.copperBright} stroke={COLORS.ink} strokeWidth={3.5} />
                  <rect x={118} y={py - 7} width={28} height={14} rx={4} fill={COLORS.copperBright} stroke={COLORS.ink} strokeWidth={3.5} />
                </React.Fragment>
              ))}
              {/* Top & Bottom Copper Pins (5 each) */}
              {[-76, -38, 0, 38, 76].map((px) => (
                <React.Fragment key={`tb-${px}`}>
                  <rect x={px - 7} y={-94} width={14} height={24} rx={4} fill={COLORS.copperBright} stroke={COLORS.ink} strokeWidth={3.5} />
                  <rect x={px - 7} y={70} width={14} height={24} rx={4} fill={COLORS.copperBright} stroke={COLORS.ink} strokeWidth={3.5} />
                </React.Fragment>
              ))}
              {/* Golden Chip Package Body */}
              <rect
                x={-122}
                y={-72}
                width={244}
                height={144}
                rx={18}
                fill="url(#cc-s5-gold-chip)"
                stroke={COLORS.ink}
                strokeWidth={6.5}
              />
              {/* Dark recessed inner die label plate */}
              <rect
                x={-104}
                y={-54}
                width={208}
                height={108}
                rx={12}
                fill="#181204"
                stroke={COLORS.goldBright}
                strokeWidth={3}
              />
              {/* Pin-1 dot */}
              <circle cx={-84} cy={-34} r={6} fill={COLORS.cyanBright} />
              {/* E-Marker LTR Label */}
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fill={COLORS.goldBright}
                fontSize={42}
                fontWeight={900}
                fontFamily={FONT_FAMILY}
                direction="ltr"
              >
                E-Marker
              </text>
            </g>
          </g>

          {/* Fast Cyan Energy Waves Bar along Bottom of Upper Card */}
          <rect
            x={CARD_X + 24}
            y={TOP_CARD_Y + 370}
            width={CARD_W - 48}
            height={92}
            rx={18}
            fill="#07152B"
            stroke={COLORS.ink}
            strokeWidth={5}
          />
          <g clipPath="url(#cc-s5-wave-clip)" filter="url(#cc-s5-cyan-glow)">
            <path
              d={`M ${CARD_X - 120 + waveOffset} ${TOP_CARD_Y + 416} ${Array.from(
                { length: 10 },
                () => `q 30 -28 60 0 t 60 0`
              ).join(' ')}`}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <path
              d={`M ${CARD_X - 90 + ((frame * 13) % 120)} ${TOP_CARD_Y + 416} ${Array.from(
                { length: 10 },
                () => `q 30 22 60 0 t 60 0`
              ).join(' ')}`}
              fill="none"
              stroke={COLORS.emeraldBright}
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.78}
            />
          </g>
          <text
            x={SAFE_ZONE.centerX}
            y={TOP_CARD_Y + 518}
            textAnchor="middle"
            fill={COLORS.cyanBright}
            fontSize={32}
            fontWeight={800}
            fontFamily={FONT_FAMILY}
            direction="rtl"
          >
            جریان سریع و پایدار بدون افت
          </text>

          <PopBurst
            cx={SAFE_ZONE.centerX}
            cy={TOP_CARD_Y + 225}
            startFrame={26}
            color={COLORS.gold}
            radius={150}
          />
        </g>

        {/* ================================================================
            LOWER SPLIT-CARD: CHEAP CABLE (NO CHIP + LOCKED SPEED GAUGE)
           ================================================================ */}
        {frame >= MISSING_START ? (
          <g
            transform={`translate(0, ${(1 - botCardSpring) * 260})`}
            opacity={Math.min(1, botCardSpring * 1.4)}
          >
            <rect
              x={CARD_X}
              y={BOT_CARD_Y}
              width={CARD_W}
              height={BOT_CARD_H}
              rx={38}
              fill="#180D1B"
              stroke={COLORS.ink}
              strokeWidth={8}
            />
            <rect
              x={CARD_X + 7}
              y={BOT_CARD_Y + 7}
              width={CARD_W - 14}
              height={BOT_CARD_H - 14}
              rx={32}
              fill="none"
              stroke={COLORS.coral}
              strokeWidth={3.5}
              opacity={0.85}
            />

            {/* Lower Card Header */}
            <text
              x={SAFE_ZONE.centerX}
              y={BOT_CARD_Y + 68}
              textAnchor="middle"
              fill={COLORS.coral}
              fontSize={40}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="rtl"
            >
              کابل ارزان: بدون تراشه
            </text>

            {/* LEFT HALF: Barren PCB with Empty Dashed Chip Slot & Red "?" */}
            <g transform={`translate(${CARD_X + 228}, ${BOT_CARD_Y + 286})`}>
              <rect
                x={-188}
                y={-152}
                width={376}
                height={304}
                rx={24}
                fill="#1D2630"
                stroke={COLORS.ink}
                strokeWidth={6.5}
              />
              {/* Broken/Dead dark traces */}
              <g stroke="#334155" strokeWidth={4} fill="none">
                <path d="M -170 -64 L -115 -64" />
                <path d="M -170 0 L -115 0" />
                <path d="M -170 64 L -115 64" />
                <path d="M 115 -64 L 170 -64" />
                <path d="M 115 0 L 170 0" />
                <path d="M 115 64 L 170 64" />
              </g>
              {/* Empty Dashed Outline where E-Marker should sit */}
              <rect
                x={-106}
                y={-86}
                width={212}
                height={172}
                rx={18}
                fill="#0D0812"
                stroke={COLORS.coral}
                strokeWidth={5}
                strokeDasharray="14 10"
                opacity={0.75 + 0.25 * redPulse}
              />
              {/* Pulsing Red "?" */}
              <text
                x={0}
                y={36}
                textAnchor="middle"
                fill={COLORS.hotRed}
                fontSize={114}
                fontWeight={900}
                fontFamily={FONT_FAMILY}
                filter="url(#cc-s5-red-glow)"
                opacity={redPulse}
              >
                ?
              </text>
            </g>

            {/* RIGHT HALF: Arc Speed Gauge Dropping & Locking in Red Zone (00:51) */}
            <g transform={`translate(${CARD_X + 644}, ${BOT_CARD_Y + 318})`}>
              {/* Gauge Dial Backing */}
              <path
                d="M -160 40 A 160 160 0 1 1 160 40 L 116 40 A 116 116 0 1 0 -116 40 Z"
                fill={COLORS.bgDeep}
                stroke={COLORS.ink}
                strokeWidth={6}
              />

              {/* Red Low-Speed Zone Arc (Left) */}
              <path
                d="M -144 30 A 144 144 0 0 1 -74 -124"
                fill="none"
                stroke={COLORS.hotRed}
                strokeWidth={24}
                strokeLinecap="round"
                filter={needleDropT > 0.6 ? 'url(#cc-s5-red-glow)' : undefined}
              />
              {/* Gold Mid-Speed Zone Arc (Top) */}
              <path
                d="M -46 -136 A 144 144 0 0 1 46 -136"
                fill="none"
                stroke={COLORS.gold}
                strokeWidth={24}
                strokeLinecap="round"
                opacity={0.55}
              />
              {/* Cyan High-Speed Zone Arc (Right) */}
              <path
                d="M 74 -124 A 144 144 0 0 1 144 30"
                fill="none"
                stroke={COLORS.cyan}
                strokeWidth={24}
                strokeLinecap="round"
                opacity={0.35 + (1 - needleDropT) * 0.65}
              />

              {/* Tick Marks */}
              {[-105, -75, -45, -15, 15, 45, 75, 105].map((deg) => (
                <line
                  key={deg}
                  x1={0}
                  y1={-114}
                  x2={0}
                  y2={-98}
                  stroke={COLORS.textSoft}
                  strokeWidth={4}
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              ))}

              {/* Rotating Speed Needle */}
              <g transform={`rotate(${needleDeg})`}>
                <polygon
                  points="-11,16 0,-122 11,16"
                  fill={needleDropT > 0.45 ? COLORS.hotRed : COLORS.cyanBright}
                  stroke={COLORS.ink}
                  strokeWidth={4.5}
                  strokeLinejoin="round"
                />
              </g>
              {/* Needle Hub */}
              <circle
                cx={0}
                cy={0}
                r={24}
                fill={COLORS.bgCardElevated}
                stroke={COLORS.ink}
                strokeWidth={6}
              />
              <circle
                cx={0}
                cy={0}
                r={10}
                fill={needleDropT > 0.45 ? COLORS.hotRed : COLORS.cyan}
              />

              {/* Padlock Icon when locked in red zone */}
              {frame >= THROTTLE_START + 16 ? (
                <g
                  transform={`translate(0, 74) scale(${0.6 + lockBadgeSpring * 0.4})`}
                  opacity={lockBadgeSpring}
                >
                  <path
                    d="M -14 -8 L -14 -20 A 14 14 0 0 1 14 -20 L 14 -8"
                    fill="none"
                    stroke={COLORS.coral}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <rect
                    x={-22}
                    y={-10}
                    width={44}
                    height={34}
                    rx={8}
                    fill={COLORS.hotRed}
                    stroke={COLORS.ink}
                    strokeWidth={4.5}
                  />
                  <circle cx={0} cy={7} r={5} fill={COLORS.ink} />
                </g>
              ) : null}
            </g>

            {/* Bottom Throttle Callout Pill inside Lower Card (Beat 12: 00:51) */}
            {frame >= THROTTLE_START ? (
              <g
                transform={`translate(${SAFE_ZONE.centerX}, ${BOT_CARD_Y + 572}) scale(${0.75 + lockBadgeSpring * 0.25})`}
                opacity={Math.min(1, lockBadgeSpring * 1.4)}
              >
                <rect
                  x={-350}
                  y={-46}
                  width={700}
                  height={92}
                  rx={46}
                  fill="#2E0B14"
                  stroke={COLORS.ink}
                  strokeWidth={6}
                />
                <rect
                  x={-343}
                  y={-39}
                  width={686}
                  height={78}
                  rx={39}
                  fill="none"
                  stroke={COLORS.hotRed}
                  strokeWidth={3.5}
                />
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  fill="#FFE4E6"
                  fontSize={36}
                  fontWeight={900}
                  fontFamily={FONT_FAMILY}
                  direction="rtl"
                >
                  سرعت محدود  •  محض احتیاط قفل شد
                </text>
              </g>
            ) : null}

            <PopBurst
              cx={CARD_X + 644}
              cy={BOT_CARD_Y + 318}
              startFrame={THROTTLE_START + 22}
              color={COLORS.hotRed}
              radius={130}
            />
          </g>
        ) : null}
      </svg>
    </SceneFrame>
  );
};
