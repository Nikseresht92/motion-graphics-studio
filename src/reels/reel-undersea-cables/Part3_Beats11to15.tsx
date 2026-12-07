import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_MONO_FAMILY,
  clamp,
  seededRandom,
  toPersianDigits,
} from '../../engine';
import {
  KurzgesagtKelp,
  KurzgesagtNebula,
  KurzgesagtPatterns,
  KurzgesagtStarfield,
} from './kurzgesagtDefs';
import { LAYOUT_ZONES } from './timings';

const STAGE_W = 1080;
const STAGE_H = LAYOUT_ZONES.middleHeight; // 1075px
const CENTER_X = STAGE_W / 2; // 540

const stageWrapperStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: STAGE_W,
  height: STAGE_H,
  overflow: 'visible',
  fontFamily: DEFAULT_FONT_FAMILY,
};

const svgFillStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
  overflow: 'visible',
};

/* ============================================================================
   BEAT 11 (local 0 - 90f | global 1350 - 1440f):
   Dark-Glass Financial Chart Crash + HALTED Stamp + Locked Payment Cards
============================================================================ */

const Beat11MarketCrash: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Subtle camera impact shake at local 0f (synced to `boom` SFX at global 1350f)
  const boomDecay =
    localFrame < 22 ? Math.exp(-localFrame * 0.2) * (1 - localFrame / 22) : 0;
  const shakeX = Math.sin(localFrame * 3.3) * 18 * boomDecay;
  const shakeY = Math.cos(localFrame * 2.9) * 14 * boomDecay;

  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.82 },
  });

  // Green rise phase -> abrupt red vertical plunge
  const greenReveal = interpolate(localFrame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redCrash = spring({
    frame: Math.max(0, localFrame - 12),
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.78 },
  });

  // Bold red HALTED stamp slams onto chart
  const stampPop = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });

  // Payment cards spring up & lock
  const payCardsEnter = spring({
    frame: Math.max(0, localFrame - 14),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });
  const payLockPop = spring({
    frame: Math.max(0, localFrame - 34),
    fps,
    config: { damping: 12, stiffness: 250, mass: 0.7 },
  });

  const exit = interpolate(localFrame, [78, 90], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const greenLen = 400;
  const redLen = 740;

  return (
    <g
      opacity={clamp(exit, 0, 1)}
      transform={`translate(${shakeX}, ${shakeY})`}
    >
      <defs>
        <linearGradient id="b11RedWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="b11PayCard1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="b11PayCard2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* ================================================================
          FULL-BLEED KURZGESAGT FINANCIAL DISTRICT SKYLINE & NEON CRASH CURVE (NO WINDOW BOX!)
      ================================================================ */}
      <KurzgesagtNebula localFrame={localFrame} opacity={0.52} tintShift="crimson" />

      <g
        transform={`translate(${CENTER_X}, ${370}) scale(${interpolate(cardEnter, [0, 1], [0.92, 1])})`}
        opacity={clamp(cardEnter, 0, 1)}
      >
        {/* Stylized Financial District Skyscrapers rising behind the market curve */}
        <g opacity={0.55}>
          {[
            { x: -510, w: 96, h: 310 },
            { x: -395, w: 112, h: 390 },
            { x: -262, w: 88, h: 270 },
            { x: -154, w: 124, h: 430 },
            { x: -8, w: 98, h: 340 },
            { x: 108, w: 130, h: 415 },
            { x: 256, w: 92, h: 290 },
            { x: 368, w: 138, h: 375 },
          ].map((b, i) => (
            <g key={`fin-bldg-${i}`}>
              <rect
                x={b.x}
                y={235 - b.h}
                width={b.w}
                height={b.h + 260}
                rx={10}
                fill={i % 2 === 0 ? '#4C0519' : '#3B0724'}
              />
              {/* Left-edge luminous coral rim highlight */}
              <rect
                x={b.x}
                y={235 - b.h}
                width={8}
                height={b.h}
                rx={4}
                fill="#FB7185"
                opacity={0.28}
              />
            </g>
          ))}
        </g>

        {/* Subtle circular radar/market glow behind the crash zone */}
        <circle cx={0} cy={20} r={340} fill="#FF4D6D" opacity={0.12} />
        <circle cx={0} cy={20} r={340} fill="url(#p3StippleDark)" opacity={0.42} />

        {/* Clean Floating Header Row (Zero macOS dots, zero window border!) */}
        <text
          x={436}
          y={-204}
          direction="rtl"
          textAnchor="start"
          fill="#FFFFFF"
          fontSize={34}
          fontWeight={900}
        >
          شاخص بورس جهانی
        </text>
        <g transform="translate(-312, -214)">
          <rect
            x={-118}
            y={-28}
            width={236}
            height={56}
            rx={28}
            fill={localFrame >= 14 ? '#4C0519' : '#064E3B'}
            stroke={localFrame >= 14 ? '#FF4D6D' : '#34D399'}
            strokeWidth={3.5}
          />
          <text
            x={0}
            y={10}
            direction="ltr"
            unicodeBidi="isolate"
            textAnchor="middle"
            fill={localFrame >= 14 ? '#FF4D6D' : '#34D399'}
            fontSize={29}
            fontWeight={900}
            fontFamily={DEFAULT_MONO_FAMILY}
          >
            {localFrame >= 14 ? '▼ -98.4%' : '▲ +2.8%'}
          </text>
        </g>

        {/* Minimal floating horizontal guide filaments */}
        {[-115, 25, 165].map((gy) => (
          <line
            key={`gy-${gy}`}
            x1={-460}
            y1={gy}
            x2={460}
            y2={gy}
            stroke="#FDA4AF"
            strokeWidth={2}
            strokeDasharray="10 16"
            opacity={0.24}
          />
        ))}

        {/* Luminous Red Gradient Wash under Crash Plunge */}
        {redCrash > 0.1 ? (
          <path
            d="M -68 -105 L -22 -118 L 16 184 L 415 184 L 415 235 L -68 235 Z"
            fill="url(#b11RedWash)"
            opacity={clamp(redCrash, 0, 1)}
          />
        ) : null}

        {/* Outer Neon Bloom behind Stock Line */}
        <path
          d="M -428 44 L -318 -8 L -238 14 L -150 -76 L -68 -105"
          fill="none"
          stroke={localFrame >= 14 ? '#FB7185' : '#34D399'}
          strokeWidth={26}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={greenLen + 40}
          strokeDashoffset={(greenLen + 40) * (1 - greenReveal)}
          opacity={0.24}
        />
        {/* Initial Healthy Green Stock Line (left portion) */}
        <path
          d="M -428 44 L -318 -8 L -238 14 L -150 -76 L -68 -105"
          fill="none"
          stroke={localFrame >= 14 ? '#FDA4AF' : '#34D399'}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={greenLen + 40}
          strokeDashoffset={(greenLen + 40) * (1 - greenReveal)}
        />

        {/* Outer Neon Bloom behind Crash Plunge */}
        <path
          d="M -68 -105 L -22 -118 L 16 184 L 96 172 L 188 190 L 415 190"
          fill="none"
          stroke="#FF4D6D"
          strokeWidth={28}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={redLen + 40}
          strokeDashoffset={(redLen + 40) * (1 - clamp(redCrash, 0, 1))}
          opacity={0.32}
        />
        {/* Abrupt Vertical Red Plunge Line */}
        <path
          d="M -68 -105 L -22 -118 L 16 184 L 96 172 L 188 190 L 415 190"
          fill="none"
          stroke="#FF3B5C"
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={redLen + 40}
          strokeDashoffset={(redLen + 40) * (1 - clamp(redCrash, 0, 1))}
        />

        {/* Pulsing Crash Point Dot */}
        {redCrash > 0.7 ? (
          <g transform="translate(415, 190)">
            <circle
              cx={0}
              cy={0}
              r={26 + 9 * Math.sin(localFrame * 0.45)}
              fill="#FF3B5C"
              opacity={0.38}
            />
            <circle cx={0} cy={0} r={12} fill="#FFFFFF" stroke="#FF3B5C" strokeWidth={5} />
          </g>
        ) : null}

        {/* BOLD RED STAMP: متوقف شد (HALTED) */}
        {localFrame >= 24 ? (
          <g
            transform={`translate(45, 22) rotate(-8) scale(${interpolate(stampPop, [0, 1], [2.2, 1])})`}
            opacity={clamp(stampPop * 1.3, 0, 1)}
          >
            <rect
              x={-235}
              y={-72}
              width={470}
              height={144}
              rx={24}
              fill="rgba(15, 23, 42, 0.92)"
              stroke="#EF4444"
              strokeWidth={10}
            />
            <rect
              x={-219}
              y={-56}
              width={438}
              height={112}
              rx={16}
              fill="none"
              stroke="#FCA5A5"
              strokeWidth={3}
              strokeDasharray="10 6"
              opacity={0.75}
            />
            <text
              x={0}
              y={6}
              textAnchor="middle"
              fill="#FF4D6D"
              fontSize={52}
              fontWeight={900}
            >
              متوقف شد
            </text>
            <text
              x={0}
              y={44}
              textAnchor="middle"
              fill="#FECACA"
              fontSize={24}
              fontWeight={800}
              letterSpacing={5}
              fontFamily={DEFAULT_MONO_FAMILY}
            >
              HALTED
            </text>
          </g>
        ) : null}
      </g>

      {/* ================================================================
          LOCKED GLOBAL PAYMENT CARDS ROW
      ================================================================ */}
      <g
        transform={`translate(0, ${interpolate(payCardsEnter, [0, 1], [150, 0])})`}
        opacity={clamp(payCardsEnter, 0, 1)}
      >
        {[
          { x: 295, y: 815, rot: -4, accent: '#38BDF8', grad: 'url(#b11PayCard1)' },
          { x: 785, y: 815, rot: 4, accent: '#FBBF24', grad: 'url(#b11PayCard2)' },
        ].map((card, idx) => (
          <g
            key={`pay-${idx}`}
            transform={`translate(${card.x}, ${card.y}) rotate(${card.rot})`}
          >
            <rect
              x={-205}
              y={-118}
              width={410}
              height={236}
              rx={28}
              fill={card.grad}
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth={4}
            />
            {/* Decorative card band */}
            <rect
              x={-205}
              y={-74}
              width={410}
              height={42}
              fill={card.accent}
              opacity={0.22}
            />
            {/* Gold EMV Chip */}
            <rect
              x={-166}
              y={-16}
              width={66}
              height={48}
              rx={10}
              fill="#FACC15"
            />
            <line x1={-166} y1={8} x2={-100} y2={8} stroke="#92400E" strokeWidth={3} />
            <line x1={-133} y1={-16} x2={-133} y2={32} stroke="#92400E" strokeWidth={3} />
            {/* Masked card number dots */}
            {[-162, -92, -22, 48].map((dx) => (
              <rect
                key={`dot-${dx}`}
                x={dx}
                y={64}
                width={48}
                height={14}
                rx={7}
                fill="#94A3B8"
                opacity={0.65}
              />
            ))}
            {/* Dual circle payment logo */}
            <circle cx={126} cy={-53} r={22} fill="#EF4444" opacity={0.85} />
            <circle cx={154} cy={-53} r={22} fill="#F59E0B" opacity={0.85} />

            {/* Locked Padlock Badge popping over card */}
            {payLockPop > 0.01 ? (
              <g
                transform={`scale(${interpolate(payLockPop, [0, 1], [0.1, 1])})`}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={62}
                  fill="#0F172A"
                  stroke="#EF4444"
                  strokeWidth={7}
                />
                <path
                  d="M -20 -6 L -20 -24 A 20 20 0 0 1 20 -24 L 20 -6"
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <rect x={-30} y={-8} width={60} height={48} rx={12} fill="#EF4444" />
                <circle cx={0} cy={12} r={7} fill="#450A0A" />
                <rect x={-3.5} y={16} width={7} height={14} rx={2} fill="#450A0A" />
              </g>
            ) : null}
          </g>
        ))}
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 12 (local 90 - 240f | global 1440 - 1590f):
   Flat Continents + 3 Airplanes & 2 Cargo Ships Freeze Mid-Route at local 150f
============================================================================ */

interface RoutePoint {
  x: number;
  y: number;
  deg: number;
}

const evalQuadratic = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number
): RoutePoint => {
  const inv = 1 - t;
  const x = inv * inv * p0[0] + 2 * inv * t * p1[0] + t * t * p2[0];
  const y = inv * inv * p0[1] + 2 * inv * t * p1[1] + t * t * p2[1];
  const dx = 2 * inv * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * inv * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return { x, y, deg: (Math.atan2(dy, dx) * 180) / Math.PI };
};

const FLIGHT_ROUTES: {
  id: string;
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  tStart: number;
  tFreeze: number;
}[] = [
  {
    id: 'flight-atlantic',
    p0: [220, 390],
    p1: [470, 210],
    p2: [730, 355],
    tStart: 0.08,
    tFreeze: 0.52,
  },
  {
    id: 'flight-eurasia',
    p0: [580, 325],
    p1: [770, 265],
    p2: [930, 445],
    tStart: 0.12,
    tFreeze: 0.56,
  },
  {
    id: 'flight-south',
    p0: [315, 680],
    p1: [540, 520],
    p2: [815, 645],
    tStart: 0.06,
    tFreeze: 0.48,
  },
];

const SEA_ROUTES: {
  id: string;
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  tStart: number;
  tFreeze: number;
}[] = [
  {
    id: 'sea-atlantic',
    p0: [240, 560],
    p1: [410, 625],
    p2: [555, 535],
    tStart: 0.14,
    tFreeze: 0.54,
  },
  {
    id: 'sea-indian',
    p0: [645, 760],
    p1: [795, 815],
    p2: [920, 690],
    tStart: 0.12,
    tFreeze: 0.52,
  },
];

const WarningBadgePop: React.FC<{ x: number; y: number; pop: number }> = ({
  x,
  y,
  pop,
}) => {
  if (pop <= 0.01) {
    return null;
  }
  const s = interpolate(pop, [0, 1], [0.1, 1]);
  return (
    <g transform={`translate(${x}, ${y - 46}) scale(${s})`}>
      <circle
        cx={0}
        cy={0}
        r={30}
        fill="#EF4444"
        stroke="#FFFFFF"
        strokeWidth={5}
      />
      <rect x={-4.5} y={-15} width={9} height={18} rx={4} fill="#FFFFFF" />
      <circle cx={0} cy={12} r={5} fill="#FFFFFF" />
    </g>
  );
};

const Beat12FlightsAndShips: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Freeze abruptly at global 1500f = part3 local 150f = beat12 localFrame 60f!
  const FREEZE_BEAT_FRAME = 60;
  const isFrozen = localFrame >= FREEZE_BEAT_FRAME;
  const sinceFreeze = Math.max(0, localFrame - FREEZE_BEAT_FRAME);

  const mapEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.88 },
  });

  const exit = interpolate(localFrame, [138, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brief impact shake on freeze
  const shakeDecay =
    isFrozen && sinceFreeze < 16
      ? Math.exp(-sinceFreeze * 0.22) * (1 - sinceFreeze / 16)
      : 0;
  const shakeX = Math.sin(sinceFreeze * 3.5) * 15 * shakeDecay;
  const shakeY = Math.cos(sinceFreeze * 2.8) * 11 * shakeDecay;

  const travelRatio = clamp(localFrame / FREEZE_BEAT_FRAME, 0, 1);

  return (
    <g
      opacity={clamp(mapEnter * exit, 0, 1)}
      transform={`translate(${shakeX}, ${shakeY})`}
    >
      <defs>
        <radialGradient id="b12OceanDisc" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#13345C" />
          <stop offset="65%" stopColor="#0B1D36" />
          <stop offset="100%" stopColor="#061021" />
        </radialGradient>
        <clipPath id="b12DiscClip">
          <circle cx={CENTER_X} cy={520} r={472} />
        </clipPath>
      </defs>

      {/* Kurzgesagt Circular World Projection Medallion (replaces boxy UI card!) */}
      <circle
        cx={CENTER_X}
        cy={520}
        r={504}
        fill="none"
        stroke="rgba(255, 255, 255, 0.16)"
        strokeWidth={3}
        strokeDasharray="16 20"
      />
      <circle
        cx={CENTER_X}
        cy={520}
        r={484}
        fill="#38BDF8"
        opacity={0.14}
      />
      <circle
        cx={CENTER_X}
        cy={520}
        r={472}
        fill="url(#b12OceanDisc)"
        stroke="rgba(125, 211, 252, 0.42)"
        strokeWidth={6}
      />

      <g clipPath="url(#b12DiscClip)">
        {/* Curved Latitude & Longitude Meridians */}
        {[280, 400, 520, 640, 760].map((ly) => (
          <line
            key={`lat-${ly}`}
            x1={40}
            y1={ly}
            x2={1040}
            y2={ly}
            stroke="#1E3A5F"
            strokeWidth={2}
            opacity={0.75}
          />
        ))}
        <ellipse
          cx={CENTER_X}
          cy={520}
          rx={220}
          ry={472}
          fill="none"
          stroke="#1E3A5F"
          strokeWidth={2}
          opacity={0.75}
        />
        <line
          x1={CENTER_X}
          y1={48}
          x2={CENTER_X}
          y2={992}
          stroke="#1E3A5F"
          strokeWidth={2}
          opacity={0.75}
        />

        {/* Minimalist Flat-Vector Continents */}
        <g opacity={0.95}>
          {/* North America */}
          <path
            d="M 105 245 C 165 190 295 195 345 270 C 375 315 320 405 265 445 C 215 480 140 445 110 385 C 88 340 82 280 105 245 Z"
            fill="#0F766E"
          />
          {/* South America */}
          <path
            d="M 245 525 C 298 510 365 565 360 645 C 355 725 305 835 262 848 C 224 858 202 775 210 695 C 218 625 210 545 245 525 Z"
            fill="#14B8A6"
          />
          {/* Europe & Africa */}
          <path
            d="M 505 225 C 585 195 685 215 705 290 C 720 350 670 390 615 405 C 675 435 725 505 705 605 C 685 705 615 805 568 795 C 522 785 505 685 495 595 C 485 510 465 450 515 405 C 485 365 470 265 505 225 Z"
            fill="#10B981"
          />
          {/* Asia */}
          <path
            d="M 700 225 C 795 185 935 205 972 295 C 1002 365 965 495 895 535 C 830 570 740 530 715 455 C 690 380 670 275 700 225 Z"
            fill="#0D9488"
          />
          {/* Australia */}
          <path
            d="M 815 655 C 870 625 955 645 965 715 C 974 778 912 825 855 812 C 804 800 780 710 815 655 Z"
            fill="#14B8A6"
          />
        </g>

        {/* Kurzgesagt Stipple Terminator Shading on Lower-Right of Globe Disc */}
        <path
          d="M 885 195 A 472 472 0 0 1 180 865 A 520 520 0 0 0 885 195 Z"
          fill="#020617"
          opacity={0.34}
        />
        <circle
          cx={CENTER_X}
          cy={520}
          r={472}
          fill="url(#p3StippleDark)"
          opacity={0.5}
        />
      </g>

      {/* Dashed Sea Routes */}
      {SEA_ROUTES.map((route) => (
        <path
          key={route.id}
          d={`M ${route.p0[0]} ${route.p0[1]} Q ${route.p1[0]} ${route.p1[1]} ${route.p2[0]} ${route.p2[1]}`}
          fill="none"
          stroke={isFrozen ? '#F87171' : '#38BDF8'}
          strokeWidth={5}
          strokeDasharray="12 12"
          opacity={0.75}
        />
      ))}

      {/* Dashed Flight Arcs */}
      {FLIGHT_ROUTES.map((route) => (
        <path
          key={route.id}
          d={`M ${route.p0[0]} ${route.p0[1]} Q ${route.p1[0]} ${route.p1[1]} ${route.p2[0]} ${route.p2[1]}`}
          fill="none"
          stroke={isFrozen ? '#FB7185' : '#E0F2FE'}
          strokeWidth={5}
          strokeDasharray="14 10"
          opacity={0.85}
        />
      ))}

      {/* 2 CARGO SHIPS ON SEA ROUTES */}
      {SEA_ROUTES.map((route, idx) => {
        const t = route.tStart + (route.tFreeze - route.tStart) * travelRatio;
        const pos = evalQuadratic(route.p0, route.p1, route.p2, t);
        const badgePop = isFrozen
          ? spring({
              frame: Math.max(0, sinceFreeze - (idx + 3) * 4),
              fps,
              config: { damping: 12, stiffness: 250, mass: 0.7 },
            })
          : 0;

        return (
          <g key={`ship-${route.id}`}>
            <g transform={`translate(${pos.x}, ${pos.y})`}>
              {/* Cargo Ship Vector Hull */}
              <polygon
                points="-46,6 46,6 34,26 -36,26"
                fill={isFrozen ? '#991B1B' : '#EF4444'}
              />
              {/* Stacked Colorful Containers */}
              <rect x={-30} y={-10} width={22} height={16} rx={3} fill="#FACC15" />
              <rect x={-6} y={-10} width={22} height={16} rx={3} fill="#38BDF8" />
              <rect x={-22} y={-24} width={22} height={14} rx={3} fill="#34D399" />
              {/* White Bridge Tower */}
              <rect x={18} y={-22} width={16} height={28} rx={3} fill="#F8FAFC" />
              <rect x={22} y={-18} width={8} height={7} rx={1} fill="#0F172A" />
            </g>
            <WarningBadgePop x={pos.x} y={pos.y} pop={badgePop} />
          </g>
        );
      })}

      {/* 3 VECTOR AIRPLANES ON FLIGHT ARCS */}
      {FLIGHT_ROUTES.map((route, idx) => {
        const t = route.tStart + (route.tFreeze - route.tStart) * travelRatio;
        const pos = evalQuadratic(route.p0, route.p1, route.p2, t);
        const badgePop = isFrozen
          ? spring({
              frame: Math.max(0, sinceFreeze - idx * 4),
              fps,
              config: { damping: 12, stiffness: 250, mass: 0.7 },
            })
          : 0;

        return (
          <g key={`plane-${route.id}`}>
            <g transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.deg})`}>
              {/* Clean Kurzgesagt Flat Airplane Silhouette pointing +X */}
              <path
                d="M 34 0 C 34 -6 22 -8 8 -8 L -8 -32 L -18 -32 L -10 -8 L -26 -6 L -34 -16 L -40 -16 L -36 0 L -40 16 L -34 16 L -26 6 L -10 8 L -18 32 L -8 32 L 8 8 C 22 8 34 6 34 0 Z"
                fill={isFrozen ? '#FCA5A5' : '#FFFFFF'}
                stroke="#0F172A"
                strokeWidth={3}
              />
            </g>
            <WarningBadgePop x={pos.x} y={pos.y} pop={badgePop} />
          </g>
        );
      })}

      {/* Frozen Status Banner at bottom of map */}
      {isFrozen ? (
        <g
          transform={`translate(${CENTER_X}, 908) scale(${interpolate(
            spring({
              frame: sinceFreeze,
              fps,
              config: { damping: 12, stiffness: 220, mass: 0.75 },
            }),
            [0, 1],
            [0.6, 1]
          )})`}
        >
          <rect
            x={-245}
            y={-30}
            width={490}
            height={60}
            rx={30}
            fill="#EF4444"
            stroke="#FECACA"
            strokeWidth={4}
          />
          <text
            x={0}
            y={11}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={30}
            fontWeight={900}
          >
            پروازها و کشتیرانی متوقف شد
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   BEAT 13 (local 240 - 390f | global 1590 - 1740f):
   Abyss Blue BG + Red-and-White Cable Repair Ship Bobbing + Downward Cyan Sonar
============================================================================ */

const buildWavePath = (
  baseY: number,
  amp: number,
  freq: number,
  phase: number
): string => {
  const pts: string[] = [`M -40 ${STAGE_H + 540}`, `L -40 ${baseY}`];
  for (let x = -40; x <= STAGE_W + 60; x += 36) {
    const y = baseY + Math.sin(x * freq + phase) * amp;
    pts.push(`L ${x} ${y.toFixed(1)}`);
  }
  pts.push(`L ${STAGE_W + 60} ${STAGE_H + 540} Z`);
  return pts.join(' ');
};

const Beat13RepairShipSonar: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });

  const exit = interpolate(localFrame, [136, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const waterLineY = 448;
  // Gentle sinusoidal bobbing & pitch roll for the repair ship
  const shipBobY = Math.sin(localFrame * 0.14) * 14;
  const shipRoll = Math.sin(localFrame * 0.11 + 0.6) * 3.8;
  const shipSlideX = interpolate(enter, [0, 1], [-280, 0]);

  const backWave = buildWavePath(waterLineY - 12, 16, 0.011, localFrame * 0.08);
  const midWave = buildWavePath(waterLineY + 12, 20, 0.013, -localFrame * 0.11 + 1.2);
  const frontWave = buildWavePath(waterLineY + 38, 16, 0.015, localFrame * 0.14 + 2.4);

  return (
    <g opacity={clamp(enter * exit, 0, 1)}>
      <defs>
        <linearGradient id="b13DeepOcean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#0C4A6E" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#040B17" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="b13SonarCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="b13HullRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
      </defs>

      {/* Warm Kurzgesagt Crescent Moon & Twinkling Night Sky Stars */}
      <g transform="translate(880, 145)">
        <circle cx={0} cy={0} r={72} fill="#FEF08A" opacity={0.12} />
        <path
          d="M 12 -46 A 48 48 0 1 0 46 24 A 38 38 0 1 1 12 -46 Z"
          fill="#FEF08A"
          opacity={0.92}
        />
      </g>
      {[120, 260, 410, 680, 810, 960].map((sx, idx) => (
        <circle
          key={`ns-${sx}`}
          cx={sx}
          cy={105 + (idx % 3) * 52}
          r={3.5}
          fill="#E0F2FE"
          opacity={0.35 + 0.45 * Math.sin(localFrame * 0.15 + idx)}
        />
      ))}

      {/* Back Ocean Wave Layer */}
      <path d={backWave} fill="#075985" opacity={0.85} />

      {/* ================================================================
          STYLIZED RED-AND-WHITE CABLE REPAIR SHIP
      ================================================================ */}
      <g
        transform={`translate(${CENTER_X + shipSlideX}, ${waterLineY - 12 + shipBobY}) rotate(${shipRoll})`}
      >
        {/* Rear Yellow A-Frame Cable Gantry Crane */}
        <path
          d="M -215 -22 L -185 -126 L -150 -22"
          fill="none"
          stroke="#FACC15"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Cable Reel Drum */}
        <circle
          cx={-115}
          cy={-48}
          r={42}
          fill="#0F172A"
          stroke="#F59E0B"
          strokeWidth={10}
        />
        <circle cx={-115} cy={-48} r={16} fill="#38BDF8" />

        {/* White Superstructure Bridge */}
        <rect
          x={-48}
          y={-124}
          width={168}
          height={108}
          rx={16}
          fill="#F8FAFC"
        />
        {/* Upper deck stripe */}
        <rect x={-48} y={-106} width={168} height={14} fill="#E2E8F0" />
        {/* Bridge Windows */}
        <rect x={28} y={-102} width={76} height={26} rx={8} fill="#0EA5E9" />
        <rect x={-26} y={-76} width={34} height={22} rx={6} fill="#0F172A" />
        <rect x={20} y={-76} width={34} height={22} rx={6} fill="#0F172A" />

        {/* Radar Mast + Blinking Beacon */}
        <rect x={22} y={-198} width={12} height={78} rx={4} fill="#CBD5E1" />
        <rect x={0} y={-172} width={56} height={10} rx={4} fill="#94A3B8" />
        <circle
          cx={28}
          cy={-206}
          r={11}
          fill={localFrame % 16 < 8 ? '#38BDF8' : '#EF4444'}
        />

        {/* Smoke Funnel */}
        <rect x={-32} y={-164} width={32} height={44} rx={6} fill="#EF4444" />
        <rect x={-32} y={-164} width={32} height={12} rx={4} fill="#0F172A" />

        {/* Bold Red & White Ship Hull */}
        <path
          d="M -236 -26 L 246 -26 L 210 46 L -208 46 Z"
          fill="url(#b13HullRed)"
        />
        {/* Crisp white waterline accent stripe */}
        <path
          d="M -228 -14 L 238 -14 L 232 -2 L -222 -2 Z"
          fill="#FFFFFF"
        />
        {/* Glowing Warm Portholes */}
        {[-152, -96, -40, 16, 72, 128].map((px) => (
          <circle key={`ph-${px}`} cx={px} cy={14} r={8} fill="#FEF08A" />
        ))}
      </g>

      {/* Mid & Deep Abyss Ocean Layers */}
      <path d={midWave} fill="url(#b13DeepOcean)" />

      {/* ================================================================
          EXPANDING CONCENTRIC CYAN SONAR RADAR RINGS DOWNWARD
          (Synced immediately to `sonar` SFX at localFrame = 0 / global 1590f)
      ================================================================ */}
      <g transform={`translate(${CENTER_X + shipSlideX}, ${waterLineY + 26 + shipBobY * 0.4})`}>
        {/* Soft downward sonar scan cone */}
        <polygon
          points="-34,0 34,0 375,585 -375,585"
          fill="url(#b13SonarCone)"
          opacity={0.75}
        />

        {/* 5 Concentric Downward Cyan Sonar Arcs */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const cycle = ((localFrame + idx * 24) % 96) / 96;
          const r = 45 + cycle * 510;
          const op = interpolate(cycle, [0, 0.1, 0.78, 1], [0, 0.95, 0.65, 0]);
          const arcSpanX = r * 0.62;
          const arcY = r * 0.78;
          return (
            <path
              key={`sonar-${idx}`}
              d={`M ${-arcSpanX} ${arcY} Q 0 ${r * 1.12} ${arcSpanX} ${arcY}`}
              fill="none"
              stroke="#22D3EE"
              strokeWidth={9 * (1 - cycle * 0.45)}
              strokeLinecap="round"
              opacity={op}
            />
          );
        })}
      </g>

      {/* Front Wave Crest + Stipple Water Texture */}
      <path d={frontWave} fill="#082F49" opacity={0.38} />
      <path d={midWave} fill="url(#p3StippleDark)" opacity={0.5} />

      {/* Distant dark seabed silhouette extending full-bleed behind subtitle */}
      <path
        d="M -40 975 C 210 925 380 995 570 950 C 780 910 930 980 1120 945 L 1120 1560 L -40 1560 Z"
        fill="#020617"
      />
      <path
        d="M 180 995 Q 345 965 490 985"
        fill="none"
        stroke="#22D3EE"
        strokeWidth={5}
        strokeDasharray="10 10"
        opacity={0.45 + 0.35 * Math.sin(localFrame * 0.16)}
      />
      <path
        d="M 595 980 Q 755 955 910 988"
        fill="none"
        stroke="#22D3EE"
        strokeWidth={5}
        strokeDasharray="10 10"
        opacity={0.45 + 0.35 * Math.cos(localFrame * 0.16)}
      />
    </g>
  );
};

/* ============================================================================
   BEAT 14 (local 390 - 540f | global 1740 - 1890f):
   Flat Earth Globe Wrapped in Glowing Cyan & Gold Fibers + 2 Pill Badges
============================================================================ */

const WRAP_ORBITS = [
  { id: 'w1', rx: 286, ry: 88, rot: -22, color: '#22D3EE', delay: 6, len: 1320 },
  { id: 'w2', rx: 298, ry: 102, rot: 18, color: '#FACC15', delay: 14, len: 1380 },
  { id: 'w3', rx: 274, ry: 126, rot: -48, color: '#38BDF8', delay: 22, len: 1340 },
  { id: 'w4', rx: 292, ry: 96, rot: 46, color: '#FDE047', delay: 30, len: 1360 },
  { id: 'w5', rx: 266, ry: 74, rot: 2, color: '#67E8F9', delay: 36, len: 1200 },
];

const Beat14GlobeCableWrap: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const globeCx = CENTER_X;
  const globeCy = 416;
  const globeR = 232;

  const globeEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 150, mass: 0.88 },
  });

  const badge1Pop = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.78 },
  });

  const badge2Pop = spring({
    frame: Math.max(0, localFrame - 42),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.78 },
  });

  const exit = interpolate(localFrame, [136, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const globeScale = interpolate(globeEnter, [0, 1], [0.4, 1]);
  const gentleDrift = Math.sin(localFrame * 0.08) * 14;

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <radialGradient id="b14Ocean" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="58%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#082F49" />
        </radialGradient>
        <radialGradient id="b14Atmo" cx="50%" cy="50%" r="50%">
          <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
        <clipPath id="b14GlobeClip">
          <circle cx={globeCx} cy={globeCy} r={globeR} />
        </clipPath>
      </defs>

      {/* Vibrant Kurzgesagt Cosmic Nebula & Shooting Comet behind Earth */}
      <KurzgesagtNebula localFrame={localFrame} opacity={0.82} tintShift="cyan" />
      <KurzgesagtStarfield localFrame={localFrame} showComet opacity={0.88} />

      {/* Atmospheric glow behind globe */}
      <circle cx={globeCx} cy={globeCy} r={345} fill="url(#b14Atmo)" />

      {/* Back-half orbit glow rings (subtle depth behind Earth) */}
      <g
        transform={`translate(${globeCx}, ${globeCy}) scale(${globeScale})`}
        opacity={0.35}
      >
        {WRAP_ORBITS.map((orb) => {
          const reveal = spring({
            frame: Math.max(0, localFrame - orb.delay),
            fps,
            config: { damping: 15, stiffness: 75, mass: 1 },
          });
          return (
            <ellipse
              key={`bg-${orb.id}`}
              cx={0}
              cy={0}
              rx={orb.rx}
              ry={orb.ry}
              transform={`rotate(${orb.rot})`}
              fill="none"
              stroke={orb.color}
              strokeWidth={10}
              strokeDasharray={orb.len}
              strokeDashoffset={orb.len * (1 - clamp(reveal, 0, 1))}
            />
          );
        })}
      </g>

      {/* Vibrant Kurzgesagt Flat-Vector Earth Globe */}
      <g
        transform={`translate(${globeCx}, ${globeCy}) scale(${globeScale}) translate(${-globeCx}, ${-globeCy})`}
      >
        <circle cx={globeCx} cy={globeCy} r={globeR} fill="url(#b14Ocean)" />

        <g clipPath="url(#b14GlobeClip)">
          <g transform={`translate(${gentleDrift}, 0)`}>
            {/* Americas */}
            <path
              d="M 330 245 C 378 215 435 235 445 292 C 454 345 412 375 432 428 C 455 485 435 572 390 600 C 345 628 312 560 315 495 C 318 425 295 305 330 245 Z"
              fill="#10B981"
            />
            {/* Eurasia & Africa */}
            <path
              d="M 522 225 C 588 202 695 225 738 292 C 778 355 752 415 698 432 C 655 446 688 530 632 585 C 578 630 532 565 534 495 C 536 425 498 402 498 338 C 498 288 498 238 522 225 Z"
              fill="#34D399"
            />
            {/* Australia */}
            <ellipse cx={725} cy={538} rx={44} ry={30} fill="#10B981" />
          </g>

          {/* Drifting Kurzgesagt white cloud pills over globe */}
          <g opacity={0.34} transform={`translate(${localFrame * 0.6}, 0)`}>
            <rect x={375} y={295} width={110} height={22} rx={11} fill="#FFFFFF" />
            <rect x={555} y={385} width={125} height={24} rx={12} fill="#FFFFFF" />
            <rect x={420} y={510} width={96} height={20} rx={10} fill="#FFFFFF" />
          </g>

          {/* Crescent dark-side shading + Kurzgesagt stipple texture */}
          <path
            d={`M ${globeCx + 185} ${globeCy - 180} A ${globeR} ${globeR} 0 0 1 ${globeCx - 175} ${globeCy + 175} A ${globeR + 28} ${globeR + 28} 0 0 0 ${globeCx + 185} ${globeCy - 180} Z`}
            fill="#082F49"
            opacity={0.42}
          />
          <path
            d={`M ${globeCx + 185} ${globeCy - 180} A ${globeR} ${globeR} 0 0 1 ${globeCx - 175} ${globeCy + 175} A ${globeR + 28} ${globeR + 28} 0 0 0 ${globeCx + 185} ${globeCy - 180} Z`}
            fill="url(#p3StippleDark)"
          />
        </g>

        {/* Gloss highlight arc */}
        <path
          d={`M ${globeCx - 155} ${globeCy - 120} A 192 192 0 0 1 ${globeCx - 10} ${globeCy - 195}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={11}
          strokeLinecap="round"
          opacity={0.28}
        />
      </g>

      {/* FRONT WRAPPING GLOWING CYAN & GOLD FIBER LINES */}
      <g transform={`translate(${globeCx}, ${globeCy}) scale(${globeScale})`}>
        {WRAP_ORBITS.map((orb, idx) => {
          const reveal = spring({
            frame: Math.max(0, localFrame - orb.delay),
            fps,
            config: { damping: 14, stiffness: 80, mass: 0.95 },
          });
          const dashOff = orb.len * (1 - clamp(reveal, 0, 1));
          const pulseAngle = localFrame * (0.08 + idx * 0.015) + idx * 1.4;
          const rad = (orb.rot * Math.PI) / 180;
          const lx = Math.cos(pulseAngle) * orb.rx;
          const ly = Math.sin(pulseAngle) * orb.ry;
          const px = lx * Math.cos(rad) - ly * Math.sin(rad);
          const py = lx * Math.sin(rad) + ly * Math.cos(rad);

          return (
            <g key={orb.id}>
              {/* Soft outer bloom */}
              <ellipse
                cx={0}
                cy={0}
                rx={orb.rx}
                ry={orb.ry}
                transform={`rotate(${orb.rot})`}
                fill="none"
                stroke={orb.color}
                strokeWidth={14}
                strokeDasharray={orb.len}
                strokeDashoffset={dashOff}
                opacity={0.26}
              />
              {/* Crisp glowing fiber ring */}
              <ellipse
                cx={0}
                cy={0}
                rx={orb.rx}
                ry={orb.ry}
                transform={`rotate(${orb.rot})`}
                fill="none"
                stroke={orb.color}
                strokeWidth={5.5}
                strokeDasharray={orb.len}
                strokeDashoffset={dashOff}
              />
              {/* Fast data photon zipping around the cable orbit */}
              {reveal > 0.6 ? (
                <circle
                  cx={px}
                  cy={py}
                  r={8}
                  fill="#FFFFFF"
                  stroke={orb.color}
                  strokeWidth={3}
                />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* ================================================================
          TWO KURZGESAGT PILL BADGES BELOW GLOBE
      ================================================================ */}
      {/* Pill 1: +۵۰۰ کابل زیردریایی */}
      <g
        transform={`translate(${CENTER_X}, ${788 + interpolate(badge1Pop, [0, 1], [64, 0])}) scale(${interpolate(badge1Pop, [0, 1], [0.6, 1])})`}
        opacity={clamp(badge1Pop, 0, 1)}
      >
        <rect
          x={-285}
          y={-42}
          width={570}
          height={84}
          rx={42}
          fill="#22D3EE"
          stroke="#ECFEFF"
          strokeWidth={4}
        />
        <text
          x={0}
          y={14}
          textAnchor="middle"
          fill="#041E30"
          fontSize={42}
          fontWeight={900}
        >
          +۵۰۰ کابل زیردریایی
        </text>
      </g>

      {/* Pill 2: ۳۵ دور کره‌ی زمین */}
      <g
        transform={`translate(${CENTER_X}, ${904 + interpolate(badge2Pop, [0, 1], [64, 0])}) scale(${interpolate(badge2Pop, [0, 1], [0.6, 1])})`}
        opacity={clamp(badge2Pop, 0, 1)}
      >
        <rect
          x={-285}
          y={-42}
          width={570}
          height={84}
          rx={42}
          fill="#FACC15"
          stroke="#FEF9C3"
          strokeWidth={4}
        />
        <text
          x={0}
          y={14}
          textAnchor="middle"
          fill="#1F1300"
          fontSize={42}
          fontWeight={900}
        >
          ۳۵ دور کره‌ی زمین
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 15 (local 540 - 720f | global 1890 - 2070f):
   Plunge into Pitch-Black Abyss + Depth Gauge (0m -> 8,848m) + Inverted Everest
============================================================================ */

const ABYSS_SPECKS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: 180 + seededRandom(2401 + i * 29) * 860,
  y: 80 + seededRandom(2503 + i * 17) * 900,
  r: 2 + seededRandom(2609 + i * 13) * 4.5,
  phase: seededRandom(2711 + i * 19) * Math.PI * 2,
}));

const formatDepthMeters = (m: number): string => {
  return `${Math.round(m).toLocaleString('en-US')}m`;
};

const Beat15EverestAbyss: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Smooth vertical plunge descending from surface down to 8,848m
  const plunge = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 52, mass: 1.1 },
  });

  const labelPop = spring({
    frame: Math.max(0, localFrame - 44),
    fps,
    config: { damping: 13, stiffness: 175, mass: 0.8 },
  });

  const cablesPop = spring({
    frame: Math.max(0, localFrame - 52),
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });

  const exit = interpolate(localFrame, [166, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const depthMeters = interpolate(clamp(plunge, 0, 1), [0, 1], [0, 8848]);
  const rulerTop = 108;
  const rulerBottom = 886;
  const markerY = interpolate(
    clamp(plunge, 0, 1),
    [0, 1],
    [rulerTop, rulerBottom]
  );

  // Inverted Mount Everest slides smoothly down from the surface into the abyss
  const everestSlideY = interpolate(plunge, [0, 1], [-580, 0]);
  const trenchRiseY = interpolate(plunge, [0, 1], [260, 0]);

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <linearGradient id="b15PitchAbyss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#082F49" stopOpacity="0" />
          <stop offset="14%" stopColor="#082F49" stopOpacity="0.6" />
          <stop offset="40%" stopColor="#040B17" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#02040A" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="b15EverestBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="55%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#0C0A24" />
        </linearGradient>
        <linearGradient id="b15EverestSnow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      {/* Full-Bleed Pitch-Black Ocean Depths Backdrop */}
      <rect
        x={-40}
        y={-460}
        width={STAGE_W + 80}
        height={STAGE_H + 920}
        fill="url(#b15PitchAbyss)"
      />

      {/* Organic Bioluminescent Deep-Sea Jellyfish Silhouettes (Kurzgesagt abyssal atmosphere) */}
      {[
        { x: 925, y: 270, scale: 0.9, phase: 0.4, color: '#818CF8' },
        { x: 965, y: 745, scale: 0.72, phase: 2.1, color: '#22D3EE' },
      ].map((jf, idx) => {
        const jBob = Math.sin(localFrame * 0.09 + jf.phase) * 18;
        const jPulse = 1 + 0.07 * Math.sin(localFrame * 0.14 + jf.phase);
        return (
          <g
            key={`jf-${idx}`}
            transform={`translate(${jf.x}, ${jf.y + jBob}) scale(${jf.scale * jPulse}, ${jf.scale / jPulse})`}
            opacity={0.34}
          >
            <path d="M -38 0 C -38 -34 38 -34 38 0 Z" fill={jf.color} />
            <path d="M -24 0 Q -28 28 -18 52" fill="none" stroke={jf.color} strokeWidth={4} strokeLinecap="round" />
            <path d="M 0 0 Q 6 34 -4 62" fill="none" stroke={jf.color} strokeWidth={4} strokeLinecap="round" />
            <path d="M 24 0 Q 28 28 18 50" fill="none" stroke={jf.color} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}

      {/* Tiny Bioluminescent Abyss Specks drifting upward as camera plunges */}
      {ABYSS_SPECKS.map((sp) => {
        const sy =
          ((sp.y - localFrame * 3.2) % STAGE_H + STAGE_H) % STAGE_H;
        const op = 0.16 + 0.25 * Math.sin(localFrame * 0.12 + sp.phase);
        return (
          <circle
            key={sp.id}
            cx={sp.x}
            cy={sy}
            r={sp.r}
            fill="#38BDF8"
            opacity={op}
          />
        );
      })}

      {/* ================================================================
          INVERTED SILHOUETTE OF MOUNT EVEREST HANGING INTO THE ABYSS
      ================================================================ */}
      <g transform={`translate(0, ${everestSlideY})`}>
        {/* Faint ocean surface line at top */}
        <line
          x1={230}
          y1={46}
          x2={1060}
          y2={46}
          stroke="#38BDF8"
          strokeWidth={5}
          opacity={0.55}
        />

        {/* Secondary Background Ridge (left/right flanking peaks) */}
        <polygon
          points="290,46 510,590 725,46"
          fill="#0F172A"
          opacity={0.85}
        />
        <polygon
          points="560,46 795,510 980,46"
          fill="#162033"
          opacity={0.85}
        />

        {/* Main Inverted Mount Everest Silhouette (Base at y=46, Peak at y=915!) */}
        <polygon
          points="335,46 615,915 935,46"
          fill="url(#b15EverestBody)"
          stroke="#475569"
          strokeWidth={3}
        />
        {/* Shaded Right Facet + Kurzgesagt Stipple Rock Texture */}
        <polygon points="615,915 655,46 935,46" fill="#0B1221" opacity={0.62} />
        <polygon points="335,46 615,915 935,46" fill="url(#p3StippleDark)" opacity={0.55} />

        {/* Crisp Inverted Snow-Capped Peak Facets near 8,848m tip */}
        <polygon
          points="538,675 615,915 702,675 655,712 618,668 578,710"
          fill="url(#b15EverestSnow)"
        />
        <polygon
          points="615,915 702,675 655,712 622,688"
          fill="#94A3B8"
          opacity={0.55}
        />

        {/* Glowing Cyan Summit-Depth Target Dot at 8,848m tip */}
        <circle
          cx={615}
          cy={915}
          r={18 + 6 * Math.sin(localFrame * 0.22)}
          fill="#38BDF8"
          opacity={0.32}
        />
        <circle cx={615} cy={915} r={7} fill="#ECFEFF" />

        {/* Callout Label pointing to Inverted Mount Everest Peak */}
        <g
          transform={`translate(665, 560) scale(${interpolate(labelPop, [0, 1], [0.65, 1])})`}
          opacity={clamp(labelPop, 0, 1)}
        >
          <line
            x1={-50}
            y1={355}
            x2={-50}
            y2={46}
            stroke="#7DD3FC"
            strokeWidth={3}
            strokeDasharray="8 8"
            opacity={0.75}
          />
          <rect
            x={-225}
            y={-46}
            width={450}
            height={92}
            rx={28}
            fill="rgba(15, 23, 42, 0.92)"
            stroke="#818CF8"
            strokeWidth={4}
          />
          <text
            x={0}
            y={-2}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={34}
            fontWeight={900}
          >
            قله اورست — ۸,۸۴۸ متر
          </text>
          <text
            x={0}
            y={32}
            textAnchor="middle"
            fill="#A5B4FC"
            fontSize={22}
            fontWeight={700}
          >
            وارونه در اعماق تاریک اقیانوس
          </text>
        </g>
      </g>

      {/* ================================================================
          LEFT-SIDE FLOATING DEPTH GAUGE RULER (0m -> 8,848m, ZERO BOX BORDER!)
      ================================================================ */}
      <g>
        {/* Ruler vertical spine floating directly over pitch-black abyss */}
        <line
          x1={78}
          y1={rulerTop}
          x2={78}
          y2={rulerBottom}
          stroke="#1E293B"
          strokeWidth={6}
          strokeLinecap="round"
        />
        {/* Active glowing cyan depth fill along spine */}
        <line
          x1={78}
          y1={rulerTop}
          x2={78}
          y2={markerY}
          stroke="#22D3EE"
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Calibrated depth ticks (0m .. 8848m) */}
        {[
          { m: 0, label: '0m' },
          { m: 2000, label: '2,000m' },
          { m: 4000, label: '4,000m' },
          { m: 6000, label: '6,000m' },
          { m: 8848, label: '8,848m' },
        ].map((tick) => {
          const ty = interpolate(tick.m, [0, 8848], [rulerTop, rulerBottom]);
          const reached = depthMeters >= tick.m - 50;
          const distToPill = Math.abs(ty - markerY);
          const tickTextOpacity = interpolate(distToPill, [24, 54], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <g key={tick.label}>
              <line
                x1={78}
                y1={ty}
                x2={104}
                y2={ty}
                stroke={reached ? '#67E8F9' : '#475569'}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <text
                x={114}
                y={ty + 7}
                direction="ltr"
                unicodeBidi="isolate"
                textAnchor="start"
                fill={reached ? '#E0F2FE' : '#64748B'}
                fontSize={21}
                fontWeight={800}
                fontFamily={DEFAULT_MONO_FAMILY}
                opacity={tickTextOpacity}
              >
                {tick.label}
              </text>
            </g>
          );
        })}

        {/* Sliding Live Depth Counter Pill attached to Marker */}
        <g transform={`translate(78, ${markerY})`}>
          <circle cx={0} cy={0} r={12} fill="#22D3EE" stroke="#FFFFFF" strokeWidth={4} />
          <g transform="translate(26, -24)">
            <rect
              x={0}
              y={0}
              width={142}
              height={48}
              rx={14}
              fill="#0284C7"
              stroke="#7DD3FC"
              strokeWidth={3}
            />
            <text
              x={71}
              y={32}
              direction="ltr"
              unicodeBidi="isolate"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={25}
              fontWeight={900}
              fontFamily={DEFAULT_MONO_FAMILY}
            >
              {formatDepthMeters(depthMeters)}
            </text>
          </g>
        </g>
      </g>

      {/* ================================================================
          PITCH-BLACK TRENCH FLOOR + LAYERED ABYSSAL RIDGES + GLOWING CABLES
      ================================================================ */}
      <g transform={`translate(0, ${trenchRiseY})`}>
        {/* Distant indigo trench ridge */}
        <path
          d="M -40 912 C 190 875 370 950 595 900 C 810 855 960 935 1120 895 L 1120 1560 L -40 1560 Z"
          fill="#0B1330"
          opacity={0.78}
        />
        {/* Swaying bioluminescent deep-sea fronds on right trench edge */}
        <KurzgesagtKelp
          x={968}
          baseY={965}
          height={110}
          color="#312E81"
          accentColor="#818CF8"
          localFrame={localFrame}
          phaseOffset={1.2}
          opacity={0.55}
        />
        <KurzgesagtKelp
          x={1016}
          baseY={975}
          height={85}
          color="#1E3A8A"
          accentColor="#38BDF8"
          localFrame={localFrame}
          phaseOffset={2.8}
          opacity={0.5}
        />
        <path
          d="M -40 960 C 185 935 345 995 565 955 C 760 925 915 985 1120 950 L 1120 1560 L -40 1560 Z"
          fill="#050B16"
          stroke="#1E3A8A"
          strokeWidth={3}
        />

        {/* Delicate glowing cyan cables resting along the deep trench floor */}
        <g opacity={clamp(cablesPop, 0, 1)}>
          <path
            d="M 245 992 C 415 965 565 1010 735 978 C 865 955 965 995 1095 975"
            fill="none"
            stroke="#22D3EE"
            strokeWidth={12}
            strokeLinecap="round"
            opacity={0.28}
          />
          <path
            d="M 245 992 C 415 965 565 1010 735 978 C 865 955 965 995 1095 975"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path
            d="M 245 992 C 415 965 565 1010 735 978 C 865 955 965 995 1095 975"
            fill="none"
            stroke="#ECFEFF"
            strokeWidth={2.5}
            strokeDasharray="16 68"
            strokeDashoffset={-localFrame * 9}
            strokeLinecap="round"
          />
          <path
            d="M 310 1028 C 485 1005 645 1038 825 1008 C 930 990 1015 1020 1095 1010"
            fill="none"
            stroke="#22D3EE"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.85}
          />
          {/* Tiny caption noting scale */}
          <text
            x={640}
            y={1058}
            textAnchor="middle"
            fill="#67E8F9"
            fontSize={22}
            fontWeight={800}
          >
            کابل‌های ظریف اینترنت در عمق {toPersianDigits(8848)} متری
          </text>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   MAIN PART 3 SCENE DIRECTOR (local 0 - 720f | global 1350 - 2070f)
============================================================================ */

export const Part3_Beats11to15: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={stageWrapperStyle}>
      <svg
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        style={svgFillStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <KurzgesagtPatterns prefix="p3" />

        {/* Beat 11: local 0 - 90f (global 1350 - 1440f) */}
        {frame >= 0 && frame < 90 ? (
          <Beat11MarketCrash localFrame={frame} fps={fps} />
        ) : null}

        {/* Beat 12: local 90 - 240f (global 1440 - 1590f) */}
        {frame >= 90 && frame < 240 ? (
          <Beat12FlightsAndShips localFrame={frame - 90} fps={fps} />
        ) : null}

        {/* Beat 13: local 240 - 390f (global 1590 - 1740f) */}
        {frame >= 240 && frame < 390 ? (
          <Beat13RepairShipSonar localFrame={frame - 240} fps={fps} />
        ) : null}

        {/* Beat 14: local 390 - 540f (global 1740 - 1890f) */}
        {frame >= 390 && frame < 540 ? (
          <Beat14GlobeCableWrap localFrame={frame - 390} fps={fps} />
        ) : null}

        {/* Beat 15: local 540 - 720f (global 1890 - 2070f) */}
        {frame >= 540 && frame < 720 ? (
          <Beat15EverestAbyss localFrame={frame - 540} fps={fps} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
