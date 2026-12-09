import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { KurzgesagtPill, LtrToken, PopBurst, SceneFrame, TitleCallout } from '../components/SharedUI';
import { computeHandshakeMs } from '../math';
import { BEATS, COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, WIDTH } from '../timings';

const HANDSHAKE_START = BEATS.b9_digitalHandshake.frame - SCENES.scene4.from; // 120 (00:33)

const CX = SAFE_ZONE.centerX; // 512
const CY = 830;

export const Scene4Negotiation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Camera pull-back entrance into the hero USB-C connector head
  const pullBackScale = interpolate(frame, [0, 34], [1.38, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // X-Ray scan beam sweeping down the connector housing (frames 18..76)
  const xrayProgress = interpolate(frame, [16, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const scanBeamOpacity = interpolate(frame, [14, 24, 68, 82], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 9 (00:33 = local 120): Shrink connector slightly into central hub & reveal Adapter + Phone
  const busT = interpolate(frame, [HANDSHAKE_START, HANDSHAKE_START + 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const adapterSpring = spring({
    frame: frame - (HANDSHAKE_START + 4),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.85 },
  });
  const phoneSpring = spring({
    frame: frame - (HANDSHAKE_START + 10),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.85 },
  });

  // Live ms handshake counter: 0.0 ms -> 4.2 ms
  const msVal = computeHandshakeMs(frame, HANDSHAKE_START + 12, 130);
  const handshakeDone = frame >= HANDSHAKE_START + 142;

  const connectorScale = pullBackScale * (1 - busT * 0.34);

  // Digital bus positions
  const adapterX = 176;
  const phoneX = 848;
  const busY = CY;

  // Bouncing cyan & gold data pulses between adapter (left) and phone (right)
  const pulsePhase = Math.max(0, frame - (HANDSHAKE_START + 18));
  const bounce1 = 0.5 - 0.5 * Math.cos(pulsePhase * 0.19); // 0..1..0
  const bounce2 = 0.5 - 0.5 * Math.cos(pulsePhase * 0.19 + Math.PI); // opposite direction
  const pulse1X = interpolate(bounce1, [0, 1], [adapterX + 78, phoneX - 78]);
  const pulse2X = interpolate(bounce2, [0, 1], [adapterX + 78, phoneX - 78]);

  const xrayRevealHeight = xrayProgress * 310;
  const scanLineY = CY - 140 + xrayRevealHeight;

  return (
    <SceneFrame scene={SCENES.scene4}>
      {/* Top Persian Title */}
      <TitleCallout
        startFrame={4}
        top={224}
        accentColor={COLORS.emerald}
        fontSize={60}
      >
        رازِ اصلی: سرِ سوکت
      </TitleCallout>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s4-cyan-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s4-emerald-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="cc-s4-metal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="35%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Clip for X-Ray PCB reveal inside connector housing */}
          <clipPath id="cc-s4-xray-clip">
            <rect x={-125} y={-140} width={250} height={xrayRevealHeight} />
          </clipPath>
        </defs>

        {/* Beat 9: Dashed Digital Bus Line Connecting Adapter <-> Connector <-> Phone */}
        {busT > 0.02 ? (
          <g opacity={busT}>
            <line
              x1={adapterX + 72}
              y1={busY}
              x2={phoneX - 72}
              y2={busY}
              stroke={COLORS.cyan}
              strokeWidth={5}
              strokeDasharray="14 12"
              strokeDashoffset={-frame * 2.2}
              opacity={0.78}
            />
            <line
              x1={adapterX + 72}
              y1={busY - 22}
              x2={phoneX - 72}
              y2={busY - 22}
              stroke={COLORS.gold}
              strokeWidth={3}
              strokeDasharray="8 16"
              strokeDashoffset={frame * 2.6}
              opacity={0.55}
            />
          </g>
        ) : null}

        {/* CENTRAL HERO: Large USB-C Connector Head with X-Ray Emerald PCB Reveal */}
        <g transform={`translate(${CX}, ${CY}) scale(${connectorScale})`}>
          {/* Metallic USB-C Plug Tip (Top) */}
          <rect
            x={-72}
            y={-278}
            width={144}
            height={146}
            rx={24}
            fill="url(#cc-s4-metal)"
            stroke={COLORS.ink}
            strokeWidth={9}
          />
          <rect
            x={-44}
            y={-234}
            width={88}
            height={36}
            rx={10}
            fill={COLORS.metalDark}
            stroke={COLORS.ink}
            strokeWidth={5}
          />
          {[-26, -9, 9, 26].map((px) => (
            <rect
              key={px}
              x={px - 4}
              y={-226}
              width={8}
              height={20}
              rx={2}
              fill={COLORS.copperBright}
            />
          ))}

          {/* Outer Dark Polymer Connector Shell */}
          <rect
            x={-136}
            y={-142}
            width={272}
            height={316}
            rx={44}
            fill={COLORS.cableOuter}
            stroke={COLORS.ink}
            strokeWidth={10}
          />
          {/* Specular left highlight on shell */}
          <rect
            x={-114}
            y={-118}
            width={20}
            height={264}
            rx={10}
            fill={COLORS.cableHighlight}
            opacity={0.55}
          />

          {/* Strain Relief & Cord below connector */}
          <path
            d="M -78 174 L 78 174 L 62 248 L -62 248 Z"
            fill={COLORS.cableOuterDark}
            stroke={COLORS.ink}
            strokeWidth={9}
            strokeLinejoin="round"
          />
          <rect
            x={-42}
            y={246}
            width={84}
            height={110}
            rx={22}
            fill={COLORS.cableOuterDark}
            stroke={COLORS.ink}
            strokeWidth={9}
          />

          {/* X-RAY REVEALED INTERIOR: Dark Emerald PCB Circuit + Central IC */}
          <g clipPath="url(#cc-s4-xray-clip)">
            {/* Cutaway inner cavity */}
            <rect
              x={-118}
              y={-124}
              width={236}
              height={280}
              rx={30}
              fill="#031510"
              stroke={COLORS.cyan}
              strokeWidth={4}
            />
            {/* Dark Emerald PCB Board */}
            <rect
              x={-98}
              y={-104}
              width={196}
              height={240}
              rx={18}
              fill={COLORS.pcbDark}
              stroke={COLORS.ink}
              strokeWidth={6}
            />
            {/* PCB Copper/Emerald Circuit Traces */}
            <g stroke={COLORS.emeraldBright} strokeWidth={4} fill="none" opacity={0.85}>
              <path d="M -64 -100 L -64 -44 L -34 -14" />
              <path d="M -22 -100 L -22 -48" />
              <path d="M 22 -100 L 22 -48" />
              <path d="M 64 -100 L 64 -44 L 34 -14" />
              <path d="M -64 132 L -64 76 L -34 46" />
              <path d="M 0 132 L 0 58" />
              <path d="M 64 132 L 64 76 L 34 46" />
            </g>
            {/* Solder Pads (Gold Vias) */}
            {[
              [-64, -84],
              [-22, -84],
              [22, -84],
              [64, -84],
              [-64, 114],
              [0, 114],
              [64, 114],
            ].map(([vx, vy], i) => (
              <circle
                key={i}
                cx={vx}
                cy={vy}
                r={7}
                fill={COLORS.gold}
                stroke={COLORS.ink}
                strokeWidth={3}
              />
            ))}

            {/* SMD Resistors/Capacitors */}
            <rect x={-82} y={14} width={22} height={12} rx={3} fill={COLORS.copper} stroke={COLORS.ink} strokeWidth={2.5} />
            <rect x={60} y={14} width={22} height={12} rx={3} fill={COLORS.copper} stroke={COLORS.ink} strokeWidth={2.5} />

            {/* Central IC Chip */}
            <g filter="url(#cc-s4-emerald-glow)">
              {/* IC Copper Pins Left & Right */}
              {[-24, -8, 8, 24].map((py) => (
                <React.Fragment key={py}>
                  <rect x={-56} y={py - 4} width={16} height={8} rx={2} fill={COLORS.gold} stroke={COLORS.ink} strokeWidth={2} />
                  <rect x={40} y={py - 4} width={16} height={8} rx={2} fill={COLORS.gold} stroke={COLORS.ink} strokeWidth={2} />
                </React.Fragment>
              ))}
              {/* IC Body */}
              <rect
                x={-42}
                y={-42}
                width={84}
                height={84}
                rx={12}
                fill="#0B132B"
                stroke={COLORS.gold}
                strokeWidth={4.5}
              />
              {/* Orientation dot + center pulse */}
              <circle cx={-26} cy={-26} r={5} fill={COLORS.cyan} />
              <rect
                x={-16}
                y={-16}
                width={32}
                height={32}
                rx={6}
                fill={COLORS.emerald}
                opacity={0.75 + 0.25 * Math.sin(frame * 0.2)}
              />
            </g>
          </g>
        </g>

        {/* Horizontal Glowing Cyan X-Ray Scanner Beam */}
        {scanBeamOpacity > 0.01 ? (
          <g opacity={scanBeamOpacity} filter="url(#cc-s4-cyan-glow)">
            <line
              x1={CX - 220}
              y1={scanLineY}
              x2={CX + 220}
              y2={scanLineY}
              stroke={COLORS.cyan}
              strokeWidth={14}
              opacity={0.5}
            />
            <line
              x1={CX - 210}
              y1={scanLineY}
              x2={CX + 210}
              y2={scanLineY}
              stroke="#FFFFFF"
              strokeWidth={4}
            />
          </g>
        ) : null}

        {/* Beat 9: Left Vector Icon — Wall Adapter (آداپتور) */}
        {frame >= HANDSHAKE_START ? (
          <g
            transform={`translate(${adapterX + (1 - adapterSpring) * -90}, ${busY}) scale(${0.7 + adapterSpring * 0.3})`}
            opacity={adapterSpring}
          >
            {/* Wall prongs */}
            <rect x={-78} y={-24} width={28} height={14} rx={5} fill={COLORS.metalLight} stroke={COLORS.ink} strokeWidth={4.5} />
            <rect x={-78} y={10} width={28} height={14} rx={5} fill={COLORS.metalLight} stroke={COLORS.ink} strokeWidth={4.5} />
            {/* Adapter body */}
            <rect
              x={-56}
              y={-66}
              width={118}
              height={132}
              rx={26}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={6.5}
            />
            <rect x={-42} y={-50} width={14} height={96} rx={7} fill={COLORS.cableHighlight} opacity={0.65} />
            {/* Lightning power emblem */}
            <polygon
              points="10,-32 -12,4 4,4 -4,34 22,-4 6,-4"
              fill={COLORS.gold}
              stroke={COLORS.ink}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            {/* Port indicator dot */}
            <circle cx={46} cy={0} r={8} fill={COLORS.cyan} stroke={COLORS.ink} strokeWidth={3} />
            <text
              x={4}
              y={110}
              textAnchor="middle"
              fill={COLORS.white}
              fontSize={34}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="rtl"
            >
              آداپتور
            </text>
          </g>
        ) : null}

        {/* Beat 9: Right Vector Icon — Smartphone (گوشی) */}
        {frame >= HANDSHAKE_START ? (
          <g
            transform={`translate(${phoneX + (1 - phoneSpring) * 90}, ${busY}) scale(${0.7 + phoneSpring * 0.3})`}
            opacity={phoneSpring}
          >
            {/* Phone chassis */}
            <rect
              x={-58}
              y={-98}
              width={116}
              height={196}
              rx={24}
              fill={COLORS.bgCardElevated}
              stroke={COLORS.ink}
              strokeWidth={6.5}
            />
            {/* Screen */}
            <rect
              x={-46}
              y={-82}
              width={92}
              height={162}
              rx={14}
              fill="#0A1838"
              stroke={COLORS.cyan}
              strokeWidth={3}
            />
            {/* Top speaker pill */}
            <rect x={-16} y={-72} width={32} height={7} rx={3.5} fill={COLORS.ink} />
            {/* Handshake signal arcs on phone screen */}
            <circle cx={0} cy={4} r={14} fill={handshakeDone ? COLORS.emerald : COLORS.cyan} />
            <circle cx={0} cy={4} r={26} fill="none" stroke={handshakeDone ? COLORS.emerald : COLORS.cyan} strokeWidth={3.5} opacity={0.7} />
            <circle cx={0} cy={4} r={38} fill="none" stroke={COLORS.gold} strokeWidth={2.5} opacity={0.45} />
            <text
              x={0}
              y={142}
              textAnchor="middle"
              fill={COLORS.white}
              fontSize={34}
              fontWeight={900}
              fontFamily={FONT_FAMILY}
              direction="rtl"
            >
              گوشی
            </text>
          </g>
        ) : null}

        {/* Rapidly Bouncing Cyan & Gold Data Pulses */}
        {frame >= HANDSHAKE_START + 18 ? (
          <g filter="url(#cc-s4-cyan-glow)">
            <circle
              cx={pulse1X}
              cy={busY}
              r={13}
              fill={COLORS.cyanBright}
              stroke={COLORS.ink}
              strokeWidth={3.5}
            />
            <circle
              cx={pulse2X}
              cy={busY - 22}
              r={11}
              fill={COLORS.gold}
              stroke={COLORS.ink}
              strokeWidth={3.5}
            />
          </g>
        ) : null}

        <PopBurst cx={CX} cy={CY} startFrame={72} color={COLORS.emeraldBright} radius={165} />
      </svg>

      {/* Beat 9 Bottom Millisecond Handshake Readout (Strictly inside Safe Zone) */}
      {frame >= HANDSHAKE_START + 8 ? (
        <div
          style={{
            position: 'absolute',
            top: 1260,
            left: SAFE_ZONE.left,
            width: SAFE_ZONE.width,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            opacity: Math.min(1, adapterSpring * 1.4),
            transform: `translateY(${(1 - adapterSpring) * 26}px)`,
            zIndex: 35,
          }}
        >
          <KurzgesagtPill
            bgColor={COLORS.bgCardElevated}
            borderColor={handshakeDone ? COLORS.emerald : COLORS.cyan}
            glowColor={handshakeDone ? COLORS.emerald : COLORS.cyan}
            fontSize={38}
            padding="18px 42px"
          >
            <LtrToken
              style={{
                color: handshakeDone ? COLORS.emeraldBright : COLORS.cyanBright,
                fontWeight: 900,
              }}
            >
              {msVal.toFixed(1)} ms • Handshake
            </LtrToken>
          </KurzgesagtPill>
          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: COLORS.goldBright,
              fontFamily: FONT_FAMILY,
              textShadow: `0 4px 0 ${COLORS.ink}`,
              direction: 'rtl',
            }}
          >
            مذاکره سریع قبل از شروع شارژ
          </div>
        </div>
      ) : null}
    </SceneFrame>
  );
};
