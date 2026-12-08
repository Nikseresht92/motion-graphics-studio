import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  KurzgesagtFace,
  KurzgesagtPopBurst,
  KurzgesagtSteppedHalo,
  KurzgesagtV2Nebula,
  KurzgesagtV2Patterns,
  KurzgesagtV2Starfield,
} from './kurzgesagtDefs';
import { CUES, LAYOUT_ZONES } from './timings';

const stageWrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: 1080,
  height: LAYOUT_ZONES.middleHeight,
  overflow: 'visible',
};

const svgFillStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
  overflow: 'visible',
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

// Part 3 starts at global frame 960 (CUES.scene7Start), duration = 480f (960..1440f)
const PART_ORIGIN = CUES.scene7Start; // 960
const S7_END = CUES.scene8Start - PART_ORIGIN; // 210
const S8_START = CUES.scene8Start - PART_ORIGIN; // 210

// Exact same 7 electrode cell centers as Scene 5 & Scene 9 for 100% visual continuity
const ELECTRODE_XS = [150, 280, 410, 540, 670, 800, 930];

const SPLASH_CROWN = [
  { angle: -158, dist: 122, r: 10 },
  { angle: -126, dist: 162, r: 12.5 },
  { angle: -92, dist: 146, r: 9.5 },
  { angle: -56, dist: 160, r: 11.5 },
  { angle: -24, dist: 118, r: 8.5 },
];

const PUDDLE_IONS = [
  { x: 294, y: 566, s: '+' as const, phase: 0.3 },
  { x: 404, y: 550, s: '−' as const, phase: 1.4 },
  { x: 528, y: 542, s: '+' as const, phase: 2.5 },
  { x: 652, y: 552, s: '−' as const, phase: 3.6 },
  { x: 766, y: 566, s: '+' as const, phase: 4.8 },
];

// 5 Erratic phantom touch targets mapped cleanly inside Scene 6's exact 6x4 deck (origin 220,114)
const GHOST_NODES = [
  { x: 342, y: 204, col: 0, row: 0, color: '#FF4D6D', phase: 0.0, tag: '(1, 1)?' },
  { x: 587, y: 244, col: 3, row: 1, color: '#FACC15', phase: 1.3, tag: '(4, 2)?' },
  { x: 493, y: 310, col: 2, row: 2, color: '#FF4D6D', phase: 2.4, tag: '(3, 3)?' },
  { x: 775, y: 244, col: 5, row: 1, color: '#FB923C', phase: 3.7, tag: '(6, 2)?' },
  { x: 416, y: 370, col: 1, row: 3, color: '#FACC15', phase: 4.9, tag: '(2, 4)?' },
];

const OVERLOAD_SHARDS = Array.from({ length: 12 }, (_, i) => ({
  angle: (i * 30 + 12) * (Math.PI / 180),
  dist: 175 + (i % 2) * 58,
  size: 15 + (i % 3) * 4,
  color: i % 2 === 0 ? '#FF4D6D' : '#FACC15',
}));

const CHAOS_COORD_CYCLE = [
  '(1, 1) (4, 2)',
  '(6, 2) (3, 3)',
  '(2, 4) (5, 1)',
  '(3, 2) (6, 4)',
  '(4, 3) (1, 2)',
];

export const Part3_Scenes7to8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // =========================================================================
  // SCENE 7: BORDERLESS 3D PHONE CUTAWAY + WET HAND + 5-CELL WATER BRIDGE
  // =========================================================================
  const s7Op =
    frame < S7_END + 14
      ? interpolate(frame, [0, 12, S7_END - 12, S7_END + 10], [0, 1, 1, 0], clamp)
      : 0;
  const s7ImpactLocal = frame - (CUES.waterDropImpact - PART_ORIGIN); // 36f
  const s7SpreadLocal = frame - (CUES.waterSpreadWide - PART_ORIGIN); // 93f

  const s7Enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 118, mass: 0.92 },
  });
  const s7HandEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 112, mass: 0.95 },
  });
  const s7HandDX = interpolate(s7HandEnter, [0, 1], [230, 0]);
  const s7HandDY = interpolate(s7HandEnter, [0, 1], [-150, 0]);

  // Falling heavy teardrop detaching from wet fingertip before impact (0..36f)
  const s7DropFall = interpolate(frame, [4, 36], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const s7DropY = interpolate(s7DropFall, [0, 1], [446, 566]);
  const s7DropScaleY = interpolate(s7DropFall, [0, 0.7, 1], [0.85, 1.18, 1.05], clamp);
  const s7DropVisible = s7ImpactLocal < 5;

  // Impact splash crown + subtle tactile camera recoil (36..60f)
  const s7SplashProg = interpolate(s7ImpactLocal, [0, 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s7SplashOp = interpolate(s7ImpactLocal, [0, 5, 24], [0, 1, 0], clamp);
  const s7ImpactJoltY =
    s7ImpactLocal >= 0 && s7ImpactLocal < 16
      ? Math.sin(s7ImpactLocal * 1.1) * Math.exp(-s7ImpactLocal * 0.22) * 10
      : 0;

  // Conductive water film landing & wide expansion across 5 cells!
  const s7PuddleAppear = spring({
    frame: Math.max(0, s7ImpactLocal),
    fps,
    config: { damping: 12, stiffness: 162, mass: 0.85 },
  });
  const s7SpreadProg = spring({
    frame: Math.max(0, s7SpreadLocal),
    fps,
    config: { damping: 14, stiffness: 96, mass: 1.04 },
  });
  const s7PuddleHalfW =
    s7ImpactLocal >= 0
      ? interpolate(s7PuddleAppear, [0, 1], [38, 118]) + s7SpreadProg * 218
      : 0; // Expands across x=204..876 spanning 5 electrodes!
  const s7PuddleHeight =
    s7ImpactLocal >= 0
      ? interpolate(s7SpreadProg, [0, 1], [74, 58]) * Math.min(1, s7PuddleAppear)
      : 0;

  const s7ExitDive = interpolate(frame, [S7_END - 18, S7_END], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s7CamScale =
    interpolate(s7Enter, [0, 1], [0.88, 1.0]) +
    s7SpreadProg * 0.045 +
    s7ExitDive * 0.14;
  const s7CamY =
    interpolate(s7Enter, [0, 1], [60, 0]) +
    s7ImpactJoltY -
    s7SpreadProg * 14 -
    s7ExitDive * 50;

  // =========================================================================
  // SCENE 8: MULTI-TOUCH GHOST CHAOS IN CONTROLLER CHIP (local 210..480f)
  // =========================================================================
  const s8Local = frame - S8_START;
  const s8Op =
    frame >= S8_START - 12
      ? interpolate(
          frame,
          [S8_START - 8, S8_START + 12, 466, 480],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const s8Enter = spring({
    frame: Math.max(0, s8Local),
    fps,
    config: { damping: 14, stiffness: 136, mass: 0.88 },
  });
  const s8GhostLocal = frame - (CUES.ghostNodesFire - PART_ORIGIN); // 276f
  const s8GhostActive = interpolate(s8GhostLocal, [0, 18], [0, 1], clamp);
  const s8PeakLocal = frame - (CUES.ghostChaosPeak - PART_ORIGIN); // 369f
  const s8PeakActive = interpolate(s8PeakLocal, [0, 16], [0, 1], clamp);
  const s8AlertPop = spring({
    frame: Math.max(0, s8PeakLocal),
    fps,
    config: { damping: 11, stiffness: 195, mass: 0.74 },
  });
  const s8Shock = interpolate(s8PeakLocal, [0, 28], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const s8ChipShakeX =
    s8GhostActive > 0.05
      ? Math.sin(s8Local * 2.15) * (3.5 + s8PeakActive * 9.5)
      : 0;
  const s8ChipShakeY =
    s8GhostActive > 0.05
      ? Math.cos(s8Local * 2.75) * (2.5 + s8PeakActive * 6.5)
      : 0;

  const s8CamScale =
    interpolate(s8Enter, [0, 1], [0.86, 1.0]) +
    s8GhostActive * 0.045 +
    s8PeakActive * 0.04;
  const s8CamY =
    interpolate(s8Enter, [0, 1], [58, 0]) -
    s8PeakActive * 16;

  return (
    <div style={stageWrapperStyle}>
      <svg viewBox="0 0 1080 1075" style={svgFillStyle}>
        <KurzgesagtV2Patterns prefix="p3" />
        <defs>
          {/* Scene 7 Flat Stepped Kurzgesagt Gradients (matched to Scene 5 family) */}
          <radialGradient id="p3DropGrad" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="56%" stopColor="#38BDF8" />
            <stop offset="56.5%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          <linearGradient id="p3FingerWet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFBC85" />
            <stop offset="68%" stopColor="#FF9E64" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p3SkinThumb" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD2A8" />
            <stop offset="66%" stopColor="#FFAD78" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p3SkinBack" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D94E5A" />
            <stop offset="100%" stopColor="#A62B45" />
          </linearGradient>

          <linearGradient id="p3PhoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2F2670" />
            <stop offset="54%" stopColor="#261E60" />
            <stop offset="54.5%" stopColor="#1E1650" />
            <stop offset="100%" stopColor="#1E1650" />
          </linearGradient>

          <linearGradient id="p3PhoneEdge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="54%" stopColor="#0EA5E9" />
            <stop offset="54.5%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="p3PuddleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.94" />
            <stop offset="44%" stopColor="#22D3EE" stopOpacity="0.88" />
            <stop offset="44.5%" stopColor="#0EA5E9" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.94" />
          </linearGradient>

          <linearGradient id="p3GlassBand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.34" />
          </linearGradient>

          <radialGradient id="p3WideChaosAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity="0.48" />
            <stop offset="56%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0277BD" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="p3IonGold" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="56%" stopColor="#FACC15" />
            <stop offset="56.5%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>

          <radialGradient id="p3IonCyan" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="56%" stopColor="#22D3EE" />
            <stop offset="56.5%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          {/* Scene 8 Flat Stepped Chip Gradients (Matched to Scene 6, shifted to Overloaded Berry-Crimson) */}
          <radialGradient id="p3ChaosAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity="0.46" />
            <stop offset="56%" stopColor="#F59E0B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p3ChipChaos" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#342A78" />
            <stop offset="52%" stopColor="#251C60" />
            <stop offset="52.5%" stopColor="#191247" />
            <stop offset="100%" stopColor="#191247" />
          </linearGradient>

          <linearGradient id="p3DieChaos" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9F1239" />
            <stop offset="54%" stopColor="#6B0F2F" />
            <stop offset="54.5%" stopColor="#3B0721" />
            <stop offset="100%" stopColor="#3B0721" />
          </linearGradient>

          <linearGradient id="p3GoldPin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="52%" stopColor="#FACC15" />
            <stop offset="52.5%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <clipPath id="p3WetHandClip">
            <path d="M 1140 164 L 870 236 C 810 252 758 282 708 338 L 520 518 C 488 548 498 594 538 598 C 574 602 612 584 652 544 L 764 434 C 814 452 882 444 952 400 L 1140 342 Z" />
          </clipPath>
        </defs>

        {/* =============================================================== */}
        {/* SCENE 7: BORDERLESS 3D PHONE + WET HAND + 5-CELL WATER BRIDGE   */}
        {/* =============================================================== */}
        {s7Op > 0.01 ? (
          <g opacity={s7Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="cyan" theme="storm" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.85} />

            {/* Flat stepped concentric disturbance halo expanding behind flooded electrodes */}
            <KurzgesagtSteppedHalo
              cx={540}
              cy={600}
              rx={220 + s7SpreadProg * 280}
              ry={175 + s7SpreadProg * 75}
              color="#38BDF8"
              accentColor="#FF4D6D"
              opacity={0.35 + s7SpreadProg * 0.65}
            />

            {/* ---- MAIN CAMERA GROUP (ENTER -> IMPACT JOLT -> SPREAD FOCUS -> DIVE) ---- */}
            <g
              transform={`translate(540, ${615 + s7CamY}) scale(${s7CamScale}) translate(-540, -615)`}
            >
              {/* Soft ground cast shadow */}
              <ellipse cx={540} cy={894} rx={465} ry={24} fill="#041526" opacity={0.5} />

              {/* ---- 1. BORDERLESS 3D SMARTPHONE CROSS-SECTION CHASSIS (IDENTICAL TO SCENE 5!) ---- */}
              <rect x={44} y={604} width={992} height={262} rx={44} fill="url(#p3PhoneEdge)" />
              <rect x={36} y={592} width={1008} height={260} rx={44} fill="url(#p3PhoneBody)" />
              <rect
                x={36}
                y={592}
                width={1008}
                height={260}
                rx={44}
                fill="url(#p3StippleDark)"
                mask="url(#p3StippleMaskBottom)"
                opacity={0.72}
              />

              {/* Recessed ITO Sensor Bay */}
              <rect x={58} y={698} width={964} height={96} rx={20} fill="#120B38" />
              <line x1={74} y1={704} x2={1006} y2={704} stroke="#38BDF8" strokeWidth={2} opacity={0.25} />

              {/* Concise editorial bezel readout */}
              <text
                x={540}
                y={832}
                textAnchor="middle"
                fill={s7SpreadProg > 0.35 ? '#FDA4AF' : '#A5B4FC'}
                fontSize={22}
                fontWeight={900}
                fontFamily="Vazirmatn, sans-serif"
                direction="rtl"
              >
                {s7SpreadProg > 0.35 ? '۵ سلول لمسی هم‌زمان!' : 'حسگر خازنی صفحه'}
              </text>

              {/* ---- 2. 7 BORDERLESS CEL-SHADED ITO ELECTRODES (5 CENTRAL FLOODED CORAL-RED vs 2 CALM SLATE-BLUE!) ---- */}
              {ELECTRODE_XS.map((ex, i) => {
                const distFromCenter = Math.abs(i - 3);
                const isHit =
                  (distFromCenter === 0 && s7ImpactLocal >= 0) ||
                  (distFromCenter === 1 && s7SpreadProg > 0.14) ||
                  (distFromCenter === 2 && s7SpreadProg > 0.34);
                const calmDimmed = s7SpreadProg > 0.2;
                const pulse = 0.64 + 0.36 * Math.sin(frame * 0.24 + i * 1.25);
                return (
                  <g key={`el-s7-${i}`}>
                    {isHit ? (
                      <g opacity={pulse}>
                        <rect x={ex - 58} y={706} width={116} height={82} rx={22} fill="#FF4D6D" opacity={0.4} />
                        {/* Upward coral disturbance column */}
                        <rect x={ex - 34} y={592} width={68} height={126} fill="#FF4D6D" opacity={0.18} />
                      </g>
                    ) : null}
                    {/* 3D shadow lip under pad */}
                    <rect
                      x={ex - 42}
                      y={728}
                      width={84}
                      height={48}
                      rx={13}
                      fill={isHit ? '#9F1239' : '#075985'}
                      opacity={isHit ? 1 : calmDimmed ? 0.56 : 0.85}
                    />
                    {/* Main borderless pad face */}
                    <rect
                      x={ex - 42}
                      y={720}
                      width={84}
                      height={46}
                      rx={13}
                      fill={isHit ? '#FF4D6D' : '#0284C7'}
                      opacity={isHit ? 1 : calmDimmed ? 0.46 : 0.78}
                    />
                    {/* Top bevel specular gleam */}
                    <rect
                      x={ex - 34}
                      y={724}
                      width={68}
                      height={6}
                      rx={3}
                      fill={isHit ? '#FFE4E6' : '#BAE6FD'}
                      opacity={isHit ? 0.68 : calmDimmed ? 0.2 : 0.32}
                    />
                    {isHit ? (
                      <text
                        x={ex}
                        y={752}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={26}
                        fontWeight={900}
                        direction="ltr"
                        unicodeBidi="isolate"
                      >
                        !
                      </text>
                    ) : (
                      <circle cx={ex} cy={744} r={5.5} fill="#082F49" opacity={0.62} />
                    )}
                  </g>
                );
              })}

              {/* ---- 3. BORDERLESS TRANSLUCENT PROTECTIVE COVER GLASS SLAB ---- */}
              <rect x={54} y={592} width={972} height={106} rx={18} fill="url(#p3GlassBand)" />
              <line x1={74} y1={596} x2={1006} y2={596} stroke="#E0F2FE" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
              <polygon points="150,594 234,594 170,696 86,696" fill="#FFFFFF" opacity={0.14} />
              <polygon points="790,594 888,594 824,696 726,696" fill="#FFFFFF" opacity={0.14} />

              {/* ---- 4. ELECTRIC FIELD LINES: 4 BRIDGES SNAPPING WILDLY INTO THE WATER FILM! ---- */}
              {ELECTRODE_XS.slice(0, -1).map((ex, i) => {
                const x1 = ex;
                const x2 = ELECTRODE_XS[i + 1];
                const xm = (x1 + x2) / 2;
                const isInner = i === 2 || i === 3;
                const isNeighbor = i === 1 || i === 4;
                const pullAmt = isInner
                  ? Math.min(1, s7PuddleAppear) * 150
                  : isNeighbor
                    ? s7SpreadProg * 142
                    : 0;
                const jitterX =
                  pullAmt > 12
                    ? Math.sin(frame * 0.26 + i * 1.9) * 20 * (pullAmt / 145)
                    : 0;
                const peakY1 = 558 - pullAmt;
                const peakY2 = 618 - pullAmt * 0.65;
                const isWild = pullAmt > 16;
                const col = isWild
                  ? i % 2 === 0
                    ? '#FF4D6D'
                    : '#FACC15'
                  : '#38BDF8';
                const sparkT = (frame * 0.042 + i * 0.27) % 1;
                const invT = 1 - sparkT;
                const spX = invT * invT * x1 + 2 * invT * sparkT * (xm + jitterX) + sparkT * sparkT * x2;
                const spY = invT * invT * 720 + 2 * invT * sparkT * peakY1 + sparkT * sparkT * 720;

                return (
                  <g key={`arc-s7-${i}`}>
                    {isWild ? (
                      <path
                        d={`M ${x1} 720 Q ${xm + jitterX} ${peakY1} ${x2} 720`}
                        fill="none"
                        stroke={col}
                        strokeWidth={13}
                        strokeLinecap="round"
                        opacity={0.22}
                      />
                    ) : null}
                    <path
                      d={`M ${x1} 720 Q ${xm + jitterX} ${peakY1} ${x2} 720`}
                      fill="none"
                      stroke={col}
                      strokeWidth={isWild ? 5.8 : 4}
                      strokeDasharray={isWild ? '15 9' : '12 12'}
                      strokeDashoffset={-frame * (isWild ? 4.2 : 2.1)}
                      opacity={isWild ? 0.96 : 0.56}
                    />
                    <path
                      d={`M ${x1} 720 Q ${xm - jitterX * 0.45} ${peakY2} ${x2} 720`}
                      fill="none"
                      stroke={isWild ? '#FEF08A' : '#7DD3FC'}
                      strokeWidth={isWild ? 3 : 2.4}
                      opacity={isWild ? 0.8 : 0.36}
                    />
                    {isWild ? (
                      <circle cx={spX} cy={spY} r={5} fill="#FFFFFF" opacity={0.9} />
                    ) : null}
                  </g>
                );
              })}

              {/* ---- 5. STUDIO BORDERLESS ANATOMICAL WET HAND HOVERING ABOVE GLASS ---- */}
              <g transform={`translate(${s7HandDX}, ${s7HandDY - 134})`}>
                {/* Layer 1: Anatomically Tucked Curled Fingers nested cleanly beneath Palm */}
                <path
                  d="M 752 426 C 728 452 738 486 774 484 C 804 482 838 466 868 444 L 850 388 Z"
                  fill="url(#p3SkinBack)"
                />
                <path
                  d="M 786 456 C 768 478 780 502 812 496 C 842 490 874 468 906 436 L 882 406 Z"
                  fill="#9F1239"
                  opacity={0.78}
                />
                <path
                  d="M 754 454 Q 774 440 808 438"
                  fill="none"
                  stroke="#FFBC85"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={0.45}
                />

                {/* Layer 2: Continuous Borderless Palm & Extended Index Finger */}
                <path
                  d="M 1140 164 L 870 236 C 810 252 758 282 708 338 L 520 518 C 488 548 498 594 538 598 C 574 602 612 584 652 544 L 764 434 C 814 452 882 444 952 400 L 1140 342 Z"
                  fill="url(#p3FingerWet)"
                />
                <g clipPath="url(#p3WetHandClip)">
                  <path
                    d="M 516 588 C 562 590 608 566 658 516 L 766 410 C 824 432 894 422 968 378 L 1140 322 L 1140 420 L 490 640 Z"
                    fill="#C83E4D"
                    opacity={0.42}
                  />
                  <path
                    d="M 530 526 L 714 348 C 762 296 812 266 870 250"
                    fill="none"
                    stroke="#FFE8D6"
                    strokeWidth={10}
                    strokeLinecap="round"
                    opacity={0.62}
                  />
                  <rect
                    x={485}
                    y={160}
                    width={660}
                    height={450}
                    fill="url(#p3StippleWarm)"
                    mask="url(#p3StippleMaskBottom)"
                    opacity={0.76}
                  />
                  <path
                    d="M 610 436 Q 630 448 638 474 M 678 368 Q 698 384 704 412"
                    fill="none"
                    stroke="#A62B45"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    opacity={0.38}
                  />
                </g>

                {/* Layer 3: Natural Tapered Thumb */}
                <path
                  d="M 886 244 C 834 242 778 264 750 302 C 734 324 748 352 778 350 C 818 346 866 324 912 318 C 946 314 962 284 944 260 C 930 244 908 244 886 244 Z"
                  fill="url(#p3SkinThumb)"
                />
                <path
                  d="M 768 346 C 808 344 854 324 898 318"
                  fill="none"
                  stroke="#A62B45"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={0.42}
                />

                {/* Layer 4: Crisp Side-Profile Fingernail */}
                <path
                  d="M 504 548 C 508 528 526 508 548 498 C 556 506 552 524 540 538 C 526 552 512 556 504 548 Z"
                  fill="#FFEAD8"
                />
                <path
                  d="M 514 538 Q 526 520 540 510"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={0.85}
                />

                {/* Layer 5: Matching Borderless Teal Sleeve Cuff */}
                <path d="M 962 152 L 1160 112 L 1160 398 L 998 442 Z" fill="#0F766E" />
                <path d="M 982 308 L 1160 264 L 1160 398 L 998 442 Z" fill="#064E3B" opacity={0.55} />
                <path d="M 956 154 L 986 148 L 1022 436 L 992 444 Z" fill="#2DD4BF" />
                <path d="M 976 310 L 1006 304 L 1022 436 L 992 444 Z" fill="#0D9488" opacity={0.55} />

                {/* Layer 6: Glossy Wet Water Sheen & Clinging Droplets (borderless!) */}
                <path
                  d="M 518 574 C 538 598 584 596 624 568 C 588 574 552 580 518 574 Z"
                  fill="#7DD3FC"
                  opacity={0.82}
                />
                <circle cx={602} cy={538} r={13} fill="url(#p3DropGrad)" />
                <circle cx={598} cy={534} r={3.8} fill="#FFFFFF" opacity={0.92} />
                <circle cx={674} cy={468} r={10} fill="url(#p3DropGrad)" />
                <circle cx={671} cy={465} r={3} fill="#FFFFFF" opacity={0.92} />
              </g>

              {/* ---- 6. FALLING BORDERLESS 3D WATER DROPLET (0..36f) ---- */}
              {s7DropVisible ? (
                <g transform={`translate(540, ${s7DropY}) scale(1, ${s7DropScaleY})`}>
                  <path
                    d="M 0 -54 C 25 -16 36 8 36 26 A 36 36 0 1 1 -36 26 C -36 8 -25 -16 0 -54 Z"
                    fill="url(#p3DropGrad)"
                  />
                  <ellipse cx={-12} cy={18} rx={7.5} ry={15} fill="#FFFFFF" opacity={0.86} transform="rotate(-14 -12 18)" />
                </g>
              ) : null}

              {/* ---- 7. SPLASH CROWN BURST AT EXACT IMPACT (36..60f) ---- */}
              {s7SplashOp > 0.01 ? (
                <g transform="translate(540, 592)" opacity={s7SplashOp}>
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={26 + s7SplashProg * 116}
                    ry={7 + s7SplashProg * 14}
                    fill="none"
                    stroke="#BAE6FD"
                    strokeWidth={5 * (1 - s7SplashProg * 0.6)}
                  />
                  {SPLASH_CROWN.map((sd, i) => {
                    const rad = (sd.angle * Math.PI) / 180;
                    const dist = 26 + sd.dist * s7SplashProg;
                    return (
                      <g key={`s7-sp-${i}`} transform={`translate(${Math.cos(rad) * dist}, ${Math.sin(rad) * dist})`}>
                        <circle cx={0} cy={0} r={sd.r * (1 - s7SplashProg * 0.35)} fill="#38BDF8" />
                        <circle cx={-2.5} cy={-2.5} r={sd.r * 0.32} fill="#FFFFFF" opacity={0.92} />
                      </g>
                    );
                  })}
                </g>
              ) : null}

              {/* ---- 8. BORDERLESS GLOSSY CONDUCTIVE WATER FILM DOME SPREADING ACROSS 5 CELLS ---- */}
              {s7PuddleHalfW > 5 ? (
                <g>
                  {/* Soft refractive blue cast shadow on glass beneath water */}
                  <ellipse
                    cx={540}
                    cy={595}
                    rx={s7PuddleHalfW * 0.96}
                    ry={9}
                    fill="#0369A1"
                    opacity={0.45}
                  />
                  {/* Borderless translucent water bridge dome */}
                  <path
                    d={`M ${540 - s7PuddleHalfW} 592 Q ${540 - s7PuddleHalfW * 0.74} ${
                      592 - s7PuddleHeight * 1.44
                    } 540 ${592 - s7PuddleHeight * 1.32} Q ${
                      540 + s7PuddleHalfW * 0.74
                    } ${592 - s7PuddleHeight * 1.44} ${540 + s7PuddleHalfW} 592 Z`}
                    fill="url(#p3PuddleGrad)"
                  />
                  {/* Delicate upper liquid meniscus rim highlight */}
                  <path
                    d={`M ${540 - s7PuddleHalfW * 0.7} ${
                      592 - s7PuddleHeight * 0.86
                    } Q 540 ${592 - s7PuddleHeight * 1.1} ${
                      540 + s7PuddleHalfW * 0.56
                    } ${592 - s7PuddleHeight * 0.88}`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={8}
                    strokeLinecap="round"
                    opacity={0.82}
                  />

                  {/* Sculpted borderless conductive ions (+ / -) drifting inside water bridge */}
                  {s7SpreadProg > 0.22
                    ? PUDDLE_IONS.map((pi, idx) => {
                        const drift = Math.sin(frame * 0.12 + pi.phase) * 12;
                        const op = interpolate(s7SpreadProg, [0.22, 0.72], [0, 1], clamp);
                        return (
                          <g
                            key={`pion-${idx}`}
                            transform={`translate(${pi.x + drift}, ${pi.y})`}
                            opacity={op}
                          >
                            <circle cx={0} cy={0} r={19} fill={pi.s === '+' ? '#FACC15' : '#22D3EE'} opacity={0.28} />
                            <circle cx={0} cy={0} r={13.5} fill={pi.s === '+' ? 'url(#p3IonGold)' : 'url(#p3IonCyan)'} />
                            <text
                              x={0}
                              y={5.5}
                              textAnchor="middle"
                              fill="#082F49"
                              fontSize={19}
                              fontWeight={900}
                              direction="ltr"
                              unicodeBidi="isolate"
                            >
                              {pi.s}
                            </text>
                          </g>
                        );
                      })
                    : null}
                </g>
              ) : null}

              {/* ---- 9. CLEAN BORDERLESS SCIENTIFIC CALLOUT & SPAN BRACKET (ZERO OVAL PILL!) ---- */}
              {s7SpreadProg > 0.3 ? (
                <g opacity={interpolate(s7SpreadProg, [0.3, 0.85], [0, 1], clamp)}>
                  {/* Clean precision span bracket tightly hugging the 5 flooded electrodes */}
                  <path
                    d="M 224 524 L 224 502 L 856 502 L 856 524"
                    fill="none"
                    stroke="#FF4D6D"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Hairline leader up to clean borderless left callout */}
                  <line x1={316} y1={502} x2={280} y2={428} stroke="#FACC15" strokeWidth={3} />
                  <circle cx={316} cy={502} r={6.5} fill="#FF4D6D" />
                  <g transform="translate(68, 396)">
                    <circle cx={20} cy={4} r={18} fill="#FF4D6D" />
                    <text
                      x={20}
                      y={12}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={24}
                      fontWeight={900}
                      direction="ltr"
                      unicodeBidi="isolate"
                    >
                      !
                    </text>
                    <text
                      x={384}
                      y={12}
                      textAnchor="start"
                      fill="#FEF08A"
                      fontSize={30}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      پُل آبی ← ۵ نقطه هم‌زمان!
                    </text>
                    <rect x={2} y={28} width={384} height={4.5} rx={2.5} fill="#FF4D6D" />
                  </g>
                </g>
              ) : null}
              <KurzgesagtPopBurst
                x={540}
                y={592}
                localFrame={s7ImpactLocal}
                color="#7DD3FC"
                secondaryColor="#FACC15"
                radius={150}
                count={10}
              />
              <KurzgesagtPopBurst
                x={540}
                y={592}
                localFrame={s7SpreadLocal}
                color="#FF4D6D"
                secondaryColor="#38BDF8"
                radius={235}
                count={12}
              />
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 8: MULTI-TOUCH GHOST CHAOS IN CONTROLLER CHIP (210..480f) */}
        {/* =============================================================== */}
        {s8Op > 0.01 ? (
          <g opacity={s8Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="crimson" theme="storm" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.78} />

            {/* Flat stepped concentric crimson/amber overload halo behind chip */}
            <KurzgesagtSteppedHalo
              cx={540}
              cy={580}
              rx={425 + s8PeakActive * 65}
              color="#FF4D6D"
              accentColor="#FACC15"
              opacity={0.75 + s8PeakActive * 0.25}
            />

            {/* ---- MAIN CAMERA GROUP (ENTER -> GHOST PUSH-IN -> OVERLOAD PEAK) ---- */}
            <g
              transform={`translate(540, ${550 + s8CamY}) scale(${s8CamScale}) translate(-540, -550)`}
            >
              {/* ---- TOP SECTION: BORDERLESS 3D COORDINATE SENSOR DECK (MATCHES SCENE 6!) ---- */}
              <g transform="translate(220, 114)">
                {/* Soft drop shadow + 3D extruded crimson-amber base */}
                <rect x={8} y={18} width={640} height={328} rx={36} fill="#1C030D" opacity={0.52} />
                <rect
                  x={0}
                  y={10}
                  width={640}
                  height={328}
                  rx={36}
                  fill={s8GhostActive > 0.2 ? '#E11D48' : '#0284C7'}
                />
                <rect x={0} y={0} width={640} height={328} rx={36} fill="#160B36" />
                <rect
                  x={0}
                  y={0}
                  width={640}
                  height={328}
                  rx={36}
                  fill="url(#p3StippleDark)"
                  mask="url(#p3StippleMaskDiag)"
                  opacity={0.68}
                />

                {/* Same 6 x 4 Coordinate Grid — MULTIPLE conflicting lines fire at once! */}
                {Array.from({ length: 6 }, (_, c) => {
                  const gx = 85 + c * 94;
                  const isActiveCol =
                    s8GhostActive > 0.15 &&
                    (c === 0 || c === 1 || c === 2 || c === 3 || c === 5) &&
                    Math.sin(s8Local * 0.38 + c * 1.7) > -0.45;
                  return (
                    <g key={`s8-col-${c}`}>
                      <line
                        x1={gx}
                        y1={36}
                        x2={gx}
                        y2={288}
                        stroke={isActiveCol ? (c % 2 === 0 ? '#FF4D6D' : '#FACC15') : '#38BDF8'}
                        strokeWidth={isActiveCol ? 5 : 2}
                        opacity={isActiveCol ? 0.88 : 0.24}
                      />
                      <text
                        x={gx}
                        y={312}
                        textAnchor="middle"
                        fill={isActiveCol ? '#FDA4AF' : '#7C73B8'}
                        fontSize={18}
                        fontWeight={800}
                        direction="ltr"
                        unicodeBidi="isolate"
                      >
                        {c + 1}
                      </text>
                    </g>
                  );
                })}
                {Array.from({ length: 4 }, (_, r) => {
                  const gy = 64 + r * 66;
                  const isActiveRow =
                    s8GhostActive > 0.15 &&
                    Math.cos(s8Local * 0.42 + r * 2.1) > -0.45;
                  return (
                    <g key={`s8-row-${r}`}>
                      <line
                        x1={48}
                        y1={gy}
                        x2={592}
                        y2={gy}
                        stroke={isActiveRow ? (r % 2 === 0 ? '#FF4D6D' : '#FACC15') : '#38BDF8'}
                        strokeWidth={isActiveRow ? 5 : 2}
                        opacity={isActiveRow ? 0.88 : 0.24}
                      />
                      <text
                        x={28}
                        y={gy + 6}
                        textAnchor="middle"
                        fill={isActiveRow ? '#FDE047' : '#7C73B8'}
                        fontSize={18}
                        fontWeight={800}
                        direction="ltr"
                        unicodeBidi="isolate"
                      >
                        {r + 1}
                      </text>
                    </g>
                  );
                })}

                <text x={614} y={312} textAnchor="middle" fill="#FDA4AF" fontSize={22} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                  X
                </text>
                <text x={28} y={34} textAnchor="middle" fill="#FACC15" fontSize={22} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                  Y
                </text>

                {/* Glossy Borderless Translucent Water Smudges covering the wet screen deck */}
                <path
                  d="M 64 114 Q 108 54 202 74 Q 278 94 256 170 Q 232 238 134 226 Q 48 214 64 114 Z"
                  fill="#38BDF8"
                  fillOpacity={0.32}
                />
                <path
                  d="M 310 82 Q 428 42 532 104 Q 604 150 558 238 Q 504 298 378 272 Q 268 248 310 82 Z"
                  fill="#38BDF8"
                  fillOpacity={0.34}
                />
                <path d="M 96 106 Q 138 86 190 96" fill="none" stroke="#E0F2FE" strokeWidth={5.5} strokeLinecap="round" opacity={0.34} />
                <path d="M 358 102 Q 430 80 498 112" fill="none" stroke="#E0F2FE" strokeWidth={6} strokeLinecap="round" opacity={0.34} />
              </g>

              {/* ---- 5 ERRATIC SIMULTANEOUS PHANTOM TOUCH TARGETS (BORDERLESS GLOWING RINGS!) ---- */}
              {s8GhostActive > 0.02
                ? GHOST_NODES.map((gn, i) => {
                    const pulse = (s8Local * 0.095 + gn.phase) % 1;
                    const jx =
                      Math.sin(s8Local * 0.44 + gn.phase * 2) *
                      (i === 0 ? 7 + s8PeakActive * 8 : 11 + s8PeakActive * 14);
                    const jy =
                      Math.cos(s8Local * 0.5 + gn.phase * 1.7) *
                      (i === 4 ? 5 + s8PeakActive * 5 : 8 + s8PeakActive * 10);
                    const nx = Math.max(330, Math.min(805, gn.x + jx));
                    const ny = gn.y + jy;
                    return (
                      <g key={`gn-${i}`} transform={`translate(${nx}, ${ny})`}>
                        <circle
                          cx={0}
                          cy={0}
                          r={18 + pulse * 58}
                          fill="none"
                          stroke={gn.color}
                          strokeWidth={5}
                          opacity={(1 - pulse) * s8GhostActive}
                        />
                        <circle cx={0} cy={0} r={24} fill={gn.color} opacity={0.3 * s8GhostActive} />
                        <circle cx={0} cy={0} r={14} fill={gn.color} opacity={s8GhostActive} />
                        <circle cx={0} cy={0} r={5.5} fill="#FFFFFF" opacity={s8GhostActive} />
                        <text
                          x={0}
                          y={i === 4 ? -32 : -28}
                          textAnchor="middle"
                          fill="#FEF08A"
                          stroke="#160B2E"
                          strokeWidth={5}
                          strokeLinejoin="round"
                          paintOrder="stroke"
                          fontSize={20}
                          fontWeight={900}
                          fontFamily="Vazirmatn, sans-serif"
                          direction="ltr"
                          unicodeBidi="isolate"
                          opacity={s8GhostActive * 0.96}
                        >
                          {gn.tag}
                        </text>
                      </g>
                    );
                  })
                : null}

              {/* ---- MIDDLE PCB BUS CONDUIT: 5 FLOODED LANES WITH EXACT QUADRATIC BEZIER PACKETS! ---- */}
              {[336, 438, 540, 642, 744].map((sx, i) => {
                const targetX = 444 + i * 48;
                const d = `M ${sx} 452 Q ${sx} 546 ${targetX} 622`;
                const t = (s8Local * 0.068 + i * 0.21) % 1;
                const inv = 1 - t;
                // Exact Quadratic Bezier point P(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
                const px = inv * inv * sx + 2 * inv * t * sx + t * t * targetX;
                const py = inv * inv * 452 + 2 * inv * t * 546 + t * t * 622;
                const col = i % 2 === 0 ? '#FF4D6D' : '#FACC15';
                return (
                  <g key={`chaos-beam-${i}`}>
                    <path d={d} fill="none" stroke="#1C030D" strokeWidth={16} strokeLinecap="round" />
                    <path
                      d={d}
                      fill="none"
                      stroke={col}
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      opacity={0.42 + s8GhostActive * 0.58}
                    />
                    {s8GhostActive > 0.04 ? (
                      <g transform={`translate(${px}, ${py})`}>
                        <circle cx={0} cy={0} r={16} fill={col} opacity={0.42} />
                        <circle cx={0} cy={0} r={7.5} fill="#FFFFFF" />
                      </g>
                    ) : null}
                  </g>
                );
              })}

              {/* ---- BOTTOM SECTION: SCULPTED BORDERLESS 3D OVERLOADED MICROCHIP (MIRROR OF SCENE 6!) ---- */}
              <g
                transform={`translate(${540 + s8ChipShakeX}, ${774 + s8ChipShakeY}) scale(${
                  1 + Math.sin(s8Local * 0.72) * 0.038 * (s8GhostActive * 0.5 + s8PeakActive)
                }, ${
                  1 - Math.sin(s8Local * 0.72) * 0.038 * (s8GhostActive * 0.5 + s8PeakActive)
                })`}
              >
                {/* Comedic Flat Kurzgesagt Cartoon Overheat Smoke Puffs rising during peak chaos! */}
                {s8PeakActive > 0.12 ? (
                  <g opacity={s8PeakActive * 0.85}>
                    {[0, 1, 2].map((sp) => {
                      const rise = ((s8Local * 0.038 + sp * 0.33) % 1);
                      const px = (sp - 1) * 52 + Math.sin(s8Local * 0.14 + sp * 2.1) * 14;
                      const py = -152 - rise * 115;
                      const r = 14 + rise * 22;
                      const pOp = interpolate(rise, [0, 0.2, 0.75, 1], [0, 0.9, 0.7, 0], clamp);
                      return (
                        <g key={`smoke-${sp}`} transform={`translate(${px}, ${py})`} opacity={pOp}>
                          <circle cx={0} cy={0} r={r} fill="#FFE4E6" />
                          <circle cx={-r * 0.35} cy={r * 0.15} r={r * 0.65} fill="#FDA4AF" opacity={0.6} />
                        </g>
                      );
                    })}
                  </g>
                ) : null}
                {/* Expanding Crimson/Amber Overload Shockwaves & Spark Shards */}
                {s8GhostActive > 0.05
                  ? [0, 1].map((w) => {
                      const p = (s8Local * 0.042 + w * 0.5) % 1;
                      return (
                        <circle
                          key={`ov-ring-${w}`}
                          cx={0}
                          cy={0}
                          r={140 + p * 230}
                          fill="none"
                          stroke={w === 0 ? '#FF4D6D' : '#FACC15'}
                          strokeWidth={11 * (1 - p)}
                          opacity={(1 - p) * (0.45 + s8PeakActive * 0.55)}
                        />
                      );
                    })
                  : null}
                {s8PeakLocal >= 0 ? (
                  <g>
                    {OVERLOAD_SHARDS.map((sh, i) => {
                      const dist = 132 + sh.dist * s8Shock;
                      const sx = Math.cos(sh.angle) * dist;
                      const sy = Math.sin(sh.angle) * dist;
                      const op = interpolate(s8Shock, [0, 0.25, 1], [0, 1, 0], clamp);
                      return (
                        <rect
                          key={`osh-${i}`}
                          x={sx - sh.size / 2}
                          y={sy - sh.size / 2}
                          width={sh.size}
                          height={sh.size * 0.46}
                          rx={5}
                          fill={sh.color}
                          opacity={op}
                          transform={`rotate(${(sh.angle * 180) / Math.PI} ${sx} ${sy})`}
                        />
                      );
                    })}
                    <KurzgesagtPopBurst
                      x={0}
                      y={0}
                      localFrame={s8PeakLocal}
                      color="#FACC15"
                      secondaryColor="#FF4D6D"
                      radius={245}
                      count={12}
                      duration={22}
                    />
                  </g>
                ) : null}

                {/* 20 Sculpted Borderless Metallic Gold IC Pins (exact match to Scene 6!) */}
                {[-96, -48, 0, 48, 96].map((offset, i) => (
                  <g key={`cpins-${i}`}>
                    <rect x={offset - 8} y={-162} width={16} height={34} rx={5} fill="url(#p3GoldPin)" />
                    <rect x={offset - 8} y={128} width={16} height={34} rx={5} fill="url(#p3GoldPin)" />
                    <rect x={-172} y={offset - 8} width={34} height={16} rx={5} fill="url(#p3GoldPin)" />
                    <rect x={138} y={offset - 8} width={34} height={16} rx={5} fill="url(#p3GoldPin)" />
                  </g>
                ))}

                {/* Ambient shadow + 3D extruded crimson edge + borderless dark IC body */}
                <rect x={-136} y={-114} width={288} height={268} rx={38} fill="#1C030D" opacity={0.56} />
                <rect
                  x={-144}
                  y={-122}
                  width={288}
                  height={266}
                  rx={38}
                  fill={s8GhostActive > 0.2 ? '#E11D48' : '#0284C7'}
                />
                <rect x={-144} y={-134} width={288} height={266} rx={38} fill="url(#p3ChipChaos)" />
                <rect
                  x={-144}
                  y={-134}
                  width={288}
                  height={266}
                  rx={38}
                  fill="url(#p3StippleDark)"
                  mask="url(#p3StippleMaskDiag)"
                  opacity={0.72}
                />

                {/* Recessed Overheating Silicon Die Core */}
                <rect x={-106} y={-96} width={212} height={190} rx={26} fill="url(#p3DieChaos)" />
                <rect
                  x={-106}
                  y={-96}
                  width={212}
                  height={190}
                  rx={26}
                  fill="#FF4D6D"
                  opacity={s8GhostActive * 0.16 + s8PeakActive * 0.18}
                />

                {/* Crackling Corner Micro-Circuit Etchings */}
                <path
                  d="M -86 -62 L -48 -62 L -48 -76 M 86 -62 L 48 -62 L 48 -76 M -86 62 L -48 62 L -48 76 M 86 62 L 48 62 L 48 76"
                  fill="none"
                  stroke={s8PeakActive > 0.2 ? '#FACC15' : '#FDA4AF'}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.45 + 0.55 * Math.abs(Math.sin(s8Local * 0.35))}
                />

                <text
                  x={0}
                  y={-107}
                  textAnchor="middle"
                  fill="#FFE4E6"
                  fontSize={19}
                  fontWeight={800}
                  fontFamily="Vazirmatn, sans-serif"
                  direction="rtl"
                >
                  {s8GhostActive > 0.2 ? 'تراشه سردرگم' : 'تراشه تاچ'}
                </text>

                {/* Expressive Kurzgesagt Silicon Chip Face (curious -> panicked -> dizzy!) */}
                <g transform="translate(0, -24)">
                  <KurzgesagtFace
                    mood={s8PeakActive > 0.2 ? 'dizzy' : s8GhostActive > 0.2 ? 'panicked' : 'curious'}
                    frame={frame}
                    scale={0.88}
                    darkSurface
                  />
                </g>

                {/* Expressive Editorial Persian Readout: پردازش... -> Conflicting Coords -> تداخل ۵×! */}
                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={s8PeakActive > 0.2 ? '#FACC15' : s8GhostActive > 0.2 ? '#FDA4AF' : '#67E8F9'}
                  fontSize={s8PeakActive > 0.2 ? 34 : s8GhostActive > 0.2 ? 23 : 28}
                  fontWeight={900}
                  fontFamily="Vazirmatn, sans-serif"
                  direction={s8GhostActive > 0.2 && s8PeakActive <= 0.2 ? 'ltr' : 'rtl'}
                  unicodeBidi={s8GhostActive > 0.2 && s8PeakActive <= 0.2 ? 'isolate' : undefined}
                >
                  {s8PeakActive > 0.2
                    ? 'تداخل ۵×!'
                    : s8GhostActive > 0.2
                      ? CHAOS_COORD_CYCLE[Math.floor(s8Local / 4) % CHAOS_COORD_CYCLE.length]
                      : 'پردازش...'}
                </text>

                {/* Sculpted Borderless 3D Coral Alert Seal popping at 369f (direct mirror of Scene 6 green seal!) */}
                {s8PeakLocal >= 0 ? (
                  <g transform={`translate(142, -124) scale(${s8AlertPop})`}>
                    <circle cx={4} cy={8} r={44} fill="#1C030D" opacity={0.48} />
                    <circle cx={0} cy={4} r={44} fill="#9F1239" />
                    <circle cx={0} cy={0} r={44} fill="#FF4D6D" />
                    <path
                      d="M -26 -20 A 34 34 0 0 1 16 -30"
                      fill="none"
                      stroke="#FDA4AF"
                      strokeWidth={5}
                      strokeLinecap="round"
                      opacity={0.78}
                    />
                    <rect x={-5.5} y={-22} width={11} height={28} rx={5.5} fill="#FFFFFF" />
                    <circle cx={0} cy={19} r={6} fill="#FFFFFF" />
                  </g>
                ) : null}
              </g>

              {/* Borderless Floating Semantic Conflict Callouts flanking chip at peak chaos */}
              {s8PeakActive > 0.05 ? (
                <g opacity={s8PeakActive}>
                  <g transform={`translate(168, ${752 + Math.sin(s8Local * 0.22) * 8})`}>
                    <text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      fill="#FDA4AF"
                      fontSize={34}
                      fontWeight={900}
                      direction="ltr"
                      unicodeBidi="isolate"
                    >
                      (?, ?)
                    </text>
                    <text
                      x={0}
                      y={32}
                      textAnchor="middle"
                      fill="#FFE4E6"
                      fontSize={22}
                      fontWeight={800}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      لمس شبح
                    </text>
                    <rect x={-64} y={42} width={128} height={4} rx={2} fill="#FF4D6D" />
                  </g>

                  <g transform={`translate(912, ${752 + Math.cos(s8Local * 0.24) * 8})`}>
                    <text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      fill="#FACC15"
                      fontSize={34}
                      fontWeight={900}
                      direction="ltr"
                      unicodeBidi="isolate"
                    >
                      5×
                    </text>
                    <text
                      x={0}
                      y={32}
                      textAnchor="middle"
                      fill="#FEF9C3"
                      fontSize={22}
                      fontWeight={800}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      تداخل سیگنال
                    </text>
                    <rect x={-68} y={42} width={136} height={4} rx={2} fill="#FACC15" />
                  </g>
                </g>
              ) : null}
            </g>
          </g>
        ) : null}
      </svg>
    </div>
  );
};
