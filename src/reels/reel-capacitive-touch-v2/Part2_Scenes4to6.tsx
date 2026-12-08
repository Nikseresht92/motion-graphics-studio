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

// Part 2 starts at global frame 510 (CUES.scene4Start), duration = 450f (510..960f)
const PART_ORIGIN = CUES.scene4Start; // 510
const S4_END = CUES.scene5Start - PART_ORIGIN; // 150
const S5_START = CUES.scene5Start - PART_ORIGIN; // 150
const S5_END = CUES.scene6Start - PART_ORIGIN; // 360
const S6_START = CUES.scene6Start - PART_ORIGIN; // 360

const WATER_MOLECULES = [
  { x: 266, y: 504, rot: -18, scale: 0.94, phase: 0.4 },
  { x: 374, y: 472, rot: 22, scale: 0.9, phase: 1.7 },
  { x: 468, y: 518, rot: -12, scale: 0.98, phase: 2.9 },
  { x: 562, y: 476, rot: 26, scale: 0.88, phase: 4.1 },
  { x: 344, y: 536, rot: -24, scale: 0.84, phase: 5.2 },
];

const CHARGED_IONS = [
  { x: 226, y: 528, sign: '+' as const, phase: 0.2 },
  { x: 318, y: 472, sign: '-' as const, phase: 1.0 },
  { x: 416, y: 526, sign: '+' as const, phase: 1.8 },
  { x: 432, y: 452, sign: '-' as const, phase: 2.5 },
  { x: 512, y: 462, sign: '+' as const, phase: 3.3 },
  { x: 534, y: 528, sign: '-' as const, phase: 4.1 },
  { x: 596, y: 502, sign: '+' as const, phase: 4.9 },
  { x: 292, y: 540, sign: '-' as const, phase: 5.6 },
];

const DERMIS_CELLS = [
  { cx: 248, cy: 486, r: 30 },
  { cx: 302, cy: 474, r: 32 },
  { cx: 358, cy: 464, r: 32 },
  { cx: 416, cy: 456, r: 32 },
  { cx: 474, cy: 448, r: 32 },
  { cx: 532, cy: 444, r: 32 },
  { cx: 588, cy: 452, r: 30 },
  { cx: 274, cy: 536, r: 30 },
  { cx: 332, cy: 528, r: 32 },
  { cx: 390, cy: 520, r: 32 },
  { cx: 448, cy: 512, r: 32 },
  { cx: 506, cy: 506, r: 32 },
  { cx: 564, cy: 506, r: 30 },
];

const ELECTRODE_XS = [150, 280, 410, 540, 670, 800, 930];

const LOCK_SHARDS = Array.from({ length: 12 }, (_, i) => ({
  angle: (i * 30 + 15) * (Math.PI / 180),
  dist: 170 + (i % 2) * 55,
  size: 14 + (i % 3) * 4,
  color: i % 2 === 0 ? '#34D399' : '#FACC15',
}));

export const Part2_Scenes4to6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // =========================================================================
  // SCENE 4: HEROIC MACRO ANATOMICAL HAND & BIOLUMINESCENT FINGERTIP CUTAWAY
  // =========================================================================
  const s4Op =
    frame < S4_END + 14
      ? interpolate(frame, [0, 12, S4_END - 12, S4_END + 10], [0, 1, 1, 0], clamp)
      : 0;
  const s4HandEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 112, mass: 0.94 },
  });
  const s4CutawayOpen = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 126, mass: 0.88 },
  });
  const s4IonsLocal = frame - (CUES.ionsIlluminate - PART_ORIGIN); // 45f
  const s4IonsPop = spring({
    frame: Math.max(0, s4IonsLocal),
    fps,
    config: { damping: 12, stiffness: 168, mass: 0.78 },
  });
  const s4FlowLocal = frame - (CUES.ionsChargeFlow - PART_ORIGIN); // 93f
  const s4FlowActive = interpolate(s4FlowLocal, [0, 20], [0, 1], clamp);
  const s4FlowPop = spring({
    frame: Math.max(0, s4FlowLocal),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.82 },
  });
  const s4ExitDive = interpolate(frame, [S4_END - 16, S4_END], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s4CamScale =
    interpolate(s4HandEnter, [0, 1], [0.88, 1.0]) +
    s4FlowActive * 0.065 +
    s4ExitDive * 0.14;
  const s4CamX = s4FlowActive * 32;
  const s4CamY = interpolate(s4HandEnter, [0, 1], [36, 0]) - s4FlowActive * 10;

  // =========================================================================
  // SCENE 5: DRY FINGER SINGLE-POINT FIELD PULL ON 3D PHONE CUTAWAY (150..360f)
  // =========================================================================
  const s5Local = frame - S5_START;
  const s5Op =
    frame >= S5_START - 12 && frame <= S5_END + 14
      ? interpolate(
          frame,
          [S5_START - 8, S5_START + 12, S5_END - 12, S5_END + 10],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const s5Enter = spring({
    frame: Math.max(0, s5Local),
    fps,
    config: { damping: 14, stiffness: 115, mass: 0.92 },
  });
  const s5ApproachLocal = frame - (CUES.dryApproach - PART_ORIGIN); // 186f
  const s5FingerDescend = interpolate(s5ApproachLocal, [0, 44], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s5PullLocal = frame - (CUES.dryFieldPull - PART_ORIGIN); // 249f
  const s5PullProg = spring({
    frame: Math.max(0, s5PullLocal),
    fps,
    config: { damping: 13, stiffness: 130, mass: 0.9 },
  });
  const s5ExitDive = interpolate(s5Local, [192, 210], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s5FingerDX = interpolate(s5FingerDescend, [0, 1], [290, 0]);
  const s5FingerDY = interpolate(s5FingerDescend, [0, 1], [-225, 0]);
  const s5CamScale =
    interpolate(s5Enter, [0, 1], [0.86, 1.0]) +
    s5PullProg * 0.11 +
    s5ExitDive * 0.16;
  const s5CamY =
    interpolate(s5Enter, [0, 1], [70, 0]) -
    s5PullProg * 22 -
    s5ExitDive * 55;

  // =========================================================================
  // SCENE 6: TOUCH CONTROLLER MICROCHIP & PRECISION (X, Y) LOCK (360..450f)
  // =========================================================================
  const s6Local = frame - S6_START;
  const s6Op =
    frame >= S6_START - 12
      ? interpolate(
          frame,
          [S6_START - 8, S6_START + 10, 438, 450],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const s6Enter = spring({
    frame: Math.max(0, s6Local),
    fps,
    config: { damping: 14, stiffness: 142, mass: 0.88 },
  });
  // Beat 1 (360..387f): Crosshair snaps to (4,3) & launches data pulses down PCB traces
  const s6CrosshairMove = interpolate(s6Local, [2, 20], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s6SignalLocal = frame - (CUES.chipSignalArrive - PART_ORIGIN); // 387f
  const s6SignalProg = interpolate(s6SignalLocal, [-22, 6], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s6ChipAwake = interpolate(s6SignalLocal, [0, 12], [0, 1], clamp);
  // Beat 3 (411..450f): Precision Lock (X: 4, Y: 3) + Camera Punch
  const s6LockLocal = frame - (CUES.chipCoordLock - PART_ORIGIN); // 411f
  const s6LockSpring = spring({
    frame: Math.max(0, s6LockLocal),
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.72 },
  });
  const s6LockShock = interpolate(s6LockLocal, [0, 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s6CamScale =
    interpolate(s6Enter, [0, 1], [0.85, 1.0]) +
    interpolate(s6LockSpring, [0, 1], [0, 0.085]);
  const s6CamY =
    interpolate(s6Enter, [0, 1], [65, 0]) -
    interpolate(s6LockSpring, [0, 1], [0, 18]);

  return (
    <div style={stageWrapperStyle}>
      <svg viewBox="0 0 1080 1075" style={svgFillStyle}>
        <KurzgesagtV2Patterns prefix="p2" />
        <defs>
          {/* Scene 4 Gradients */}
          <radialGradient id="p2BioLensBg" cx="44%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#115E59" />
            <stop offset="60%" stopColor="#042F2E" />
            <stop offset="100%" stopColor="#02191A" />
          </radialGradient>

          <radialGradient id="p2BioAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.44" />
            <stop offset="60%" stopColor="#0D9488" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0D6B63" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p2LensBezel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#99F6E4" />
            <stop offset="45%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>

          <radialGradient id="p2OxygenGrad" cx="34%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="58%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          <radialGradient id="p2HydrogenGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="62%" stopColor="#E0F2FE" />
            <stop offset="64%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </radialGradient>

          <radialGradient id="p2IonGold" cx="34%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#FACC15" />
            <stop offset="62%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>

          <radialGradient id="p2IonCyan" cx="34%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="60%" stopColor="#22D3EE" />
            <stop offset="62%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          <radialGradient id="p2TipChargeAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.54" />
            <stop offset="48%" stopColor="#2DD4BF" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0D6B63" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p2DermisRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="56%" stopColor="#14B8A6" />
            <stop offset="56.5%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>

          {/* Scene 5 Gradients (Matching Part 1 Flat Stepped Kurzgesagt Family) */}
          <linearGradient id="p2FingerDry" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFBC85" />
            <stop offset="68%" stopColor="#FF9E64" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p2SkinThumb" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD2A6" />
            <stop offset="72%" stopColor="#FFB076" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p2SkinBack" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D94E5A" />
            <stop offset="100%" stopColor="#A62B45" />
          </linearGradient>

          <linearGradient id="p2PhoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2F2670" />
            <stop offset="56%" stopColor="#261E60" />
            <stop offset="56.5%" stopColor="#1E1650" />
            <stop offset="100%" stopColor="#1E1650" />
          </linearGradient>

          <linearGradient id="p2PhoneEdge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="58%" stopColor="#0EA5E9" />
            <stop offset="58.5%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="p2GlassBand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.36" />
          </linearGradient>

          <radialGradient id="p2FocusHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.54" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1E1B5E" stopOpacity="0" />
          </radialGradient>

          {/* Scene 6 Gradients (Hue-shifted Indigo/Plum Microchip — Zero Slate Gray!) */}
          <linearGradient id="p2ChipBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#342A78" />
            <stop offset="56%" stopColor="#251C60" />
            <stop offset="56.5%" stopColor="#191247" />
            <stop offset="100%" stopColor="#191247" />
          </linearGradient>

          <linearGradient id="p2GoldPin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="54%" stopColor="#FACC15" />
            <stop offset="54.5%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <linearGradient id="p2DieCore" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="56%" stopColor="#065F46" />
            <stop offset="56.5%" stopColor="#043B35" />
            <stop offset="100%" stopColor="#043B35" />
          </linearGradient>

          {/* Clip Paths for Borderless Cel-Shading */}
          <clipPath id="p2MacroHandClip">
            <path d="M 1140 436 L 832 362 C 760 344 680 342 590 356 L 246 402 C 156 414 134 504 166 562 C 194 610 264 614 338 606 L 616 582 C 674 636 766 686 878 708 L 1140 762 Z" />
          </clipPath>
          <clipPath id="p2BioCutawayClip">
            <path d="M 254 460 L 548 416 C 602 408 638 442 634 490 C 630 536 592 558 542 560 L 254 568 C 206 568 186 538 194 504 C 200 476 222 466 254 460 Z" />
          </clipPath>
          <clipPath id="p2DryHandClip">
            <path d="M 1140 164 L 870 236 C 810 252 758 282 708 338 L 520 518 C 488 548 498 594 538 598 C 574 602 612 584 652 544 L 764 434 C 814 452 882 444 952 400 L 1140 342 Z" />
          </clipPath>
        </defs>

        {/* =============================================================== */}
        {/* SCENE 4: HEROIC MACRO HAND & BIOLUMINESCENT FINGERTIP CUTAWAY   */}
        {/* =============================================================== */}
        {s4Op > 0.01 ? (
          <g opacity={s4Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="emerald" theme="bio" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.85} />

            {/* Flat stepped concentric bioluminescent halo behind cutaway finger */}
            <KurzgesagtSteppedHalo cx={455} cy={505} rx={415} ry={285} color="#2DD4BF" accentColor="#FEF08A" opacity={0.9} />

            {/* ---- MAIN CAMERA GROUP (SWEEPING ENTER -> FINGERTIP PUSH-IN -> EXIT DIVE) ---- */}
            <g
              transform={`translate(${540 + s4CamX}, ${515 + s4CamY}) scale(${s4CamScale}) translate(-540, -515)`}
            >
              {/* ---- 1. LIVE ELECTROSTATIC READINESS CORONA AT FINGERTIP (93f+) ---- */}
              <g transform="translate(172, 514)">
                <circle
                  cx={0}
                  cy={0}
                  r={125 + s4FlowActive * 85}
                  fill="url(#p2TipChargeAura)"
                  opacity={0.32 + s4FlowActive * 0.68}
                />
                {s4FlowActive > 0.05
                  ? [0, 1, 2].map((ringIdx) => {
                      const prog = (frame * 0.028 + ringIdx * 0.33) % 1;
                      return (
                        <circle
                          key={`s4-tip-ring-${ringIdx}`}
                          cx={0}
                          cy={0}
                          r={68 + prog * 128}
                          fill="none"
                          stroke={ringIdx % 2 === 0 ? '#FACC15' : '#5EEAD4'}
                          strokeWidth={4.5 * (1 - prog * 0.55)}
                          strokeDasharray="14 14"
                          opacity={(1 - prog) * s4FlowActive * 0.82}
                        />
                      );
                    })
                  : null}
              </g>

              {/* ---- 2. HEROIC SCULPTED BORDERLESS KURZGESAGT MACRO HAND ---- */}
              <g
                transform={`translate(${interpolate(s4HandEnter, [0, 1], [190, 0])}, ${interpolate(
                  s4HandEnter,
                  [0, 1],
                  [45, 0]
                )})`}
                opacity={s4HandEnter}
              >
                {/* Soft deep teal floating shadow beneath hand */}
                <ellipse cx={580} cy={756} rx={360} ry={26} fill="#02191A" opacity={0.42} />

                {/* Layer A: Sculpted Tucked Curled Fingers beneath lower palm */}
                <path
                  d="M 612 586 C 584 646 616 704 686 706 C 742 708 806 688 854 662 L 826 572 Z"
                  fill="url(#p2SkinBack)"
                />
                <path
                  d="M 678 666 C 658 712 690 752 754 748 C 808 744 868 720 912 686 L 882 624 Z"
                  fill="#9A3412"
                />
                <path
                  d="M 632 644 Q 674 636 732 634"
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  opacity={0.44}
                />

                {/* Layer B: Continuous Macro Index Finger & Palm (Exact Family of Scene 5!) */}
                <path
                  d="M 1140 436 L 832 362 C 760 344 680 342 590 356 L 246 402 C 156 414 134 504 166 562 C 194 610 264 614 338 606 L 616 582 C 674 636 766 686 878 708 L 1140 762 Z"
                  fill="url(#p2FingerDry)"
                />
                <g clipPath="url(#p2MacroHandClip)">
                  {/* Warm hue-shifted berry-coral cel-shaded underside shadow plane */}
                  <path
                    d="M 156 544 C 204 584 278 588 358 580 L 622 556 C 682 612 778 656 894 676 L 1140 724 L 1140 820 L 130 820 Z"
                    fill="#C83E4D"
                    opacity={0.44}
                  />
                  {/* Crisp peach-cream upper rim highlight */}
                  <path
                    d="M 258 416 L 594 370 C 678 358 756 360 828 378"
                    fill="none"
                    stroke="#FFE8D6"
                    strokeWidth={11}
                    strokeLinecap="round"
                    opacity={0.68}
                  />
                  {/* Directional Kurzgesagt warm stipple along lower shadow */}
                  <rect
                    x={140}
                    y={336}
                    width={1000}
                    height={440}
                    fill="url(#p2StippleWarm)"
                    mask="url(#p2StippleMaskBottom)"
                    opacity={0.78}
                  />
                  {/* Subtle anatomical knuckle lines */}
                  <path
                    d="M 384 388 Q 394 404 392 424 M 566 364 Q 578 384 574 408"
                    fill="none"
                    stroke="#A62B45"
                    strokeWidth={4}
                    strokeLinecap="round"
                    opacity={0.36}
                  />
                </g>

                {/* Layer C: Crisp Side-Profile Macro Fingernail */}
                <path
                  d="M 164 466 C 176 426 218 400 278 398 C 288 418 274 448 242 464 C 210 478 176 480 164 466 Z"
                  fill="#FFEAD8"
                />
                <path
                  d="M 182 454 Q 214 420 264 412"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.86}
                />

                {/* Layer D: Natural Tapered Thumb resting cleanly right of cutaway */}
                <path
                  d="M 876 376 C 804 356 718 366 676 408 C 652 432 668 476 718 482 C 776 488 844 470 908 478 C 956 484 982 444 958 406 C 938 376 906 376 876 376 Z"
                  fill="url(#p2SkinThumb)"
                />
                <path
                  d="M 702 476 C 758 482 824 466 888 472"
                  fill="none"
                  stroke="#C2410C"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  opacity={0.42}
                />

                {/* Layer E: Signature Borderless Teal Sleeve Cuff (Matching Scene 1, 2, 5, 7!) */}
                <path d="M 946 392 L 1160 434 L 1160 792 L 920 744 Z" fill="#0F766E" />
                <path d="M 932 580 L 1160 628 L 1160 792 L 920 744 Z" fill="#064E3B" opacity={0.56} />
                <path d="M 940 390 L 974 397 L 948 750 L 914 742 Z" fill="#2DD4BF" />
                <path d="M 926 578 L 960 585 L 948 750 L 914 742 Z" fill="#0D9488" opacity={0.56} />

                {/* ---- 3. BIOLUMINESCENT DERMIS CUTAWAY CAVITY INSIDE THE FINGER ---- */}
                <g
                  transform={`translate(414, 492) scale(${0.72 + 0.28 * s4CutawayOpen}) translate(-414, -492)`}
                  opacity={s4CutawayOpen}
                >
                  {/* Warm coral-amber recessed skin thickness lip */}
                  <path
                    d="M 248 450 L 552 404 C 612 396 650 434 646 490 C 642 544 600 570 544 572 L 250 580 C 194 580 172 544 182 502 C 188 470 212 456 248 450 Z"
                    fill="#9A3412"
                    opacity={0.86}
                  />
                  {/* Luminous teal bio-scanner rim bezel */}
                  <path
                    d="M 251 455 L 550 410 C 607 402 644 438 640 490 C 636 540 596 564 543 566 L 252 574 C 200 574 179 541 188 503 C 194 473 217 461 251 455 Z"
                    fill="url(#p2DermisRim)"
                  />
                  {/* Deep bioluminescent internal tissue chamber */}
                  <path
                    d="M 254 460 L 548 416 C 602 408 638 442 634 490 C 630 536 592 558 542 560 L 254 568 C 206 568 186 538 194 504 C 200 476 222 466 254 460 Z"
                    fill="url(#p2BioLensBg)"
                  />

                  <g clipPath="url(#p2BioCutawayClip)">
                    {/* Organic translucent cellular dermis mesh */}
                    {DERMIS_CELLS.map((cell, idx) => (
                      <circle
                        key={`dcell-${idx}`}
                        cx={cell.cx}
                        cy={cell.cy}
                        r={cell.r + Math.sin(frame * 0.08 + idx) * 1.6}
                        fill="none"
                        stroke="#2DD4BF"
                        strokeWidth={2}
                        opacity={0.18}
                      />
                    ))}

                    {/* Surging Bio-Electric Current Streams flowing down the finger toward the tip! */}
                    {[0, 1, 2].map((w) => {
                      const yStart = 446 + w * 46;
                      const yEnd = 478 + w * 38;
                      const waveShift = frame * 0.16 + w * 1.5;
                      const midY = (yStart + yEnd) / 2 + Math.sin(waveShift) * (10 + s4FlowActive * 8);
                      const d = `M 648 ${yStart} Q 430 ${midY} 186 ${yEnd}`;
                      const isGoldStream = w === 1;
                      return (
                        <g key={`f-stream-${w}`} opacity={0.34 + s4FlowActive * 0.66}>
                          <path
                            d={d}
                            fill="none"
                            stroke={isGoldStream ? '#FACC15' : '#2DD4BF'}
                            strokeWidth={isGoldStream ? 12 : 9}
                            strokeLinecap="round"
                            opacity={0.24}
                          />
                          <path
                            d={d}
                            fill="none"
                            stroke={isGoldStream ? '#FEF08A' : '#5EEAD4'}
                            strokeWidth={isGoldStream ? 4.5 : 3.2}
                            strokeLinecap="round"
                            strokeDasharray="20 14"
                            strokeDashoffset={frame * (4.2 + s4FlowActive * 3.8)}
                          />
                        </g>
                      );
                    })}

                    {/* Borderless Sculpted 3D Water Molecules (H₂O) drifting inside tissue */}
                    {WATER_MOLECULES.map((m, i) => {
                      const dy = Math.sin(frame * 0.07 + m.phase) * 6.5;
                      const dx = Math.cos(frame * 0.05 + m.phase) * 5;
                      return (
                        <g
                          key={`h2o-${i}`}
                          transform={`translate(${m.x + dx}, ${m.y + dy}) rotate(${
                            m.rot + Math.sin(frame * 0.04 + m.phase) * 6
                          }) scale(${m.scale * 0.82})`}
                        >
                          <line x1={0} y1={0} x2={-22} y2={-19} stroke="#7DD3FC" strokeWidth={7} strokeLinecap="round" />
                          <line x1={0} y1={0} x2={22} y2={-19} stroke="#7DD3FC" strokeWidth={7} strokeLinecap="round" />
                          <circle cx={-24} cy={-20} r={12.5} fill="url(#p2HydrogenGrad)" />
                          <circle cx={24} cy={-20} r={12.5} fill="url(#p2HydrogenGrad)" />
                          <circle cx={0} cy={0} r={21} fill="url(#p2OxygenGrad)" />
                          <ellipse cx={-7} cy={-10} rx={5.8} ry={3.2} fill="#FFFFFF" opacity={0.85} />
                          <g transform="translate(0, 3)">
                            <KurzgesagtFace
                              mood={s4FlowActive > 0.2 ? 'happy' : 'curious'}
                              frame={frame + i * 17}
                              scale={0.28}
                              darkSurface={false}
                            />
                          </g>
                        </g>
                      );
                    })}

                    {/* Borderless Glowing Charged Ions (+ Gold / − Cyan) igniting at 45f */}
                    {s4IonsLocal >= 0
                      ? CHARGED_IONS.map((ion, i) => {
                          const isPos = ion.sign === '+';
                          const col = isPos ? '#FACC15' : '#22D3EE';
                          const textCol = isPos ? '#422006' : '#083344';
                          const bob = Math.sin(frame * 0.1 + ion.phase) * 5.5;
                          const driftX = -s4FlowActive * 10 * Math.sin(frame * 0.12 + ion.phase);
                          const flowBoost =
                            1 + s4FlowActive * 0.14 * Math.sin(frame * 0.24 + ion.phase);
                          return (
                            <g
                              key={`ion-${i}`}
                              transform={`translate(${ion.x + driftX}, ${ion.y + bob}) scale(${
                                s4IonsPop * flowBoost
                              })`}
                            >
                              <circle cx={0} cy={0} r={24} fill={col} opacity={0.26 + s4FlowActive * 0.18} />
                              <circle cx={0} cy={0} r={15.5} fill={isPos ? 'url(#p2IonGold)' : 'url(#p2IonCyan)'} />
                              <text
                                x={0}
                                y={6}
                                textAnchor="middle"
                                fill={textCol}
                                fontSize={20}
                                fontWeight={900}
                                direction="ltr"
                                unicodeBidi="isolate"
                              >
                                {isPos ? '+' : '−'}
                              </text>
                            </g>
                          );
                        })
                      : null}

                    {/* Delicate diagonal optical scanner glass reflection */}
                    <polygon points="240,400 318,400 232,580 154,580" fill="#FFFFFF" opacity={0.1} />
                    <polygon points="486,400 540,400 454,580 400,580" fill="#FFFFFF" opacity={0.08} />
                  </g>
                </g>

                {/* Live Glowing Electric Arc on Fingertip Surface (93f+) */}
                {s4FlowActive > 0.05 ? (
                  <g opacity={s4FlowActive}>
                    <path
                      d="M 164 470 Q 134 508 158 556"
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth={10}
                      strokeLinecap="round"
                      opacity={0.28}
                    />
                    <path
                      d="M 164 470 Q 134 508 158 556"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeDasharray="12 10"
                      strokeDashoffset={-frame * 4}
                    />
                  </g>
                ) : null}
              </g>

              {/* ---- 4. MINIMALIST DECLUTTERED KURZGESAGT CALLOUTS ---- */}
              {/* Callout 1 (Top-Left): H2O Water inside finger tissue */}
              <g opacity={s4CutawayOpen}>
                <path
                  d="M 278 242 L 278 308 L 368 456"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={3}
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.85}
                />
                <circle cx={368} cy={456} r={7} fill="#38BDF8" />

                <g transform="translate(106, 206)">
                  <g transform="translate(26, 8) scale(0.76)">
                    <line x1={0} y1={0} x2={-18} y2={-15} stroke="#7DD3FC" strokeWidth={6} strokeLinecap="round" />
                    <line x1={0} y1={0} x2={18} y2={-15} stroke="#7DD3FC" strokeWidth={6} strokeLinecap="round" />
                    <circle cx={-19} cy={-16} r={10} fill="url(#p2HydrogenGrad)" />
                    <circle cx={19} cy={-16} r={10} fill="url(#p2HydrogenGrad)" />
                    <circle cx={0} cy={0} r={17} fill="url(#p2OxygenGrad)" />
                  </g>
                  <text
                    x={314}
                    y={16}
                    textAnchor="start"
                    fill="#FFFFFF"
                    fontSize={31}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    آب بدن (H₂O)
                  </text>
                </g>
              </g>

              {/* Callout 2 (Top-Right): Charged Ions (+ / -) popping at 45f */}
              {s4IonsLocal >= 0 ? (
                <g opacity={s4IonsPop}>
                  <KurzgesagtPopBurst
                    x={462}
                    y={494}
                    localFrame={s4IonsLocal}
                    color="#FACC15"
                    secondaryColor="#5EEAD4"
                    radius={195}
                    count={10}
                  />
                  <path
                    d="M 622 242 L 622 308 L 520 448"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={3}
                    strokeDasharray="7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.88}
                  />
                  <circle cx={520} cy={448} r={7} fill="#FACC15" />

                  <g transform="translate(556, 206)">
                    <circle cx={18} cy={8} r={15} fill="url(#p2IonGold)" />
                    <text x={18} y={14} textAnchor="middle" fill="#422006" fontSize={19} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                      +
                    </text>
                    <circle cx={52} cy={8} r={15} fill="url(#p2IonCyan)" />
                    <text x={52} y={14} textAnchor="middle" fill="#083344" fontSize={19} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                      −
                    </text>
                    <text
                      x={344}
                      y={16}
                      textAnchor="start"
                      fill="#FEF08A"
                      fontSize={31}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      یون‌های باردار
                    </text>
                  </g>
                </g>
              ) : null}

              {/* Callout 3 (Bottom-Left): Charged Conductive Fingertip Verdict at 93f */}
              {s4FlowLocal >= 0 ? (
                <g opacity={s4FlowPop}>
                  <path
                    d="M 224 764 L 184 590"
                    fill="none"
                    stroke="#5EEAD4"
                    strokeWidth={3}
                    strokeDasharray="7 7"
                    strokeLinecap="round"
                  />
                  <circle cx={184} cy={590} r={7} fill="#FACC15" />
                  <g transform="translate(106, 792)">
                    <circle cx={22} cy={6} r={18} fill="url(#p2IonGold)" />
                    <path
                      d="M 25 -5 L 15 7 L 22 7 L 19 17 L 29 5 L 22 5 Z"
                      fill="#422006"
                    />
                    <text
                      x={320}
                      y={15}
                      textAnchor="start"
                      fill="#FFFFFF"
                      fontSize={31}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      رسانای طبیعی
                    </text>
                  </g>
                </g>
              ) : null}
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 5: DRY FINGER SINGLE-POINT FIELD PULL ON 3D PHONE CUTAWAY */}
        {/* =============================================================== */}
        {s5Op > 0.01 ? (
          <g opacity={s5Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="violet" theme="lab" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.85} />

            {/* Flat stepped concentric focus halo when dry finger bends central electric field */}
            <KurzgesagtSteppedHalo
              cx={540}
              cy={595}
              rx={250 + s5PullProg * 110}
              color="#FACC15"
              accentColor="#38BDF8"
              opacity={0.3 + s5PullProg * 0.7}
            />

            {/* ---- MAIN CAMERA GROUP (ENTER -> PRECISION FOCUS PUSH-IN -> CHIP DIVE) ---- */}
            <g
              transform={`translate(540, ${615 + s5CamY}) scale(${s5CamScale}) translate(-540, -615)`}
            >
              {/* Soft ground cast shadow */}
              <ellipse cx={540} cy={894} rx={465} ry={24} fill="#08041C" opacity={0.5} />

              {/* ---- 1. BORDERLESS 3D SMARTPHONE CROSS-SECTION CHASSIS ---- */}
              {/* Extruded cerulean-indigo bottom edge */}
              <rect x={44} y={604} width={992} height={262} rx={44} fill="url(#p2PhoneEdge)" />
              {/* Main slate-indigo phone cross-section slab */}
              <rect x={36} y={592} width={1008} height={260} rx={44} fill="url(#p2PhoneBody)" />
              <rect
                x={36}
                y={592}
                width={1008}
                height={260}
                rx={44}
                fill="url(#p2StippleDark)"
                mask="url(#p2StippleMaskBottom)"
                opacity={0.72}
              />

              {/* Recessed ITO Sensor Bay inside phone */}
              <rect x={58} y={698} width={964} height={96} rx={20} fill="#120B38" />
              {/* Subtle precision ticks along sensor bay */}
              <line x1={74} y1={704} x2={1006} y2={704} stroke="#38BDF8" strokeWidth={2} opacity={0.25} />

              {/* Concise minimal bezel label */}
              <text
                x={540}
                y={832}
                textAnchor="middle"
                fill="#A5B4FC"
                fontSize={22}
                fontWeight={800}
                fontFamily="Vazirmatn, sans-serif"
                direction="rtl"
              >
                لایه حسگر خازنی زیر شیشه
              </text>

              {/* ---- 2. 7 BORDERLESS CEL-SHADED ITO ELECTRODE CELLS (ONLY 1 CENTER ACTIVATES!) ---- */}
              {ELECTRODE_XS.map((ex, i) => {
                const isCenter = i === 3;
                const isGold = i % 2 === 0;
                const activeGlow = isCenter ? s5PullProg : 0;
                return (
                  <g key={`el-s5-${i}`}>
                    {activeGlow > 0.05 ? (
                      <g opacity={activeGlow}>
                        <rect x={ex - 58} y={708} width={116} height={78} rx={20} fill="#10B981" opacity={0.34} />
                        {/* Upward precision detection light column */}
                        <rect x={ex - 36} y={592} width={72} height={126} fill="#34D399" opacity={0.14} />
                      </g>
                    ) : null}
                    {/* 3D shadow lip under pad */}
                    <rect
                      x={ex - 42}
                      y={728}
                      width={84}
                      height={48}
                      rx={13}
                      fill={
                        isCenter && s5PullProg > 0.25
                          ? '#047857'
                          : isGold
                            ? '#92400E'
                            : '#0369A1'
                      }
                    />
                    {/* Main borderless pad face */}
                    <rect
                      x={ex - 42}
                      y={720}
                      width={84}
                      height={46}
                      rx={13}
                      fill={
                        isCenter && s5PullProg > 0.25
                          ? '#10B981'
                          : isGold
                            ? '#F59E0B'
                            : '#0EA5E9'
                      }
                      opacity={isCenter ? 1 : 0.78}
                    />
                    {/* Top bevel specular gleam */}
                    <rect
                      x={ex - 34}
                      y={724}
                      width={68}
                      height={6}
                      rx={3}
                      fill="#FFFFFF"
                      opacity={isCenter ? 0.55 : 0.3}
                    />
                    {/* Center active checkmark or quiet dot */}
                    {isCenter && s5PullProg > 0.4 ? (
                      <path
                        d={`M ${ex - 12} 744 L ${ex - 3} 753 L ${ex + 14} 734`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <circle cx={ex} cy={744} r={5.5} fill="#0B1029" opacity={0.55} />
                    )}
                  </g>
                );
              })}

              {/* ---- 3. BORDERLESS TRANSLUCENT PROTECTIVE COVER GLASS SLAB ---- */}
              <rect x={54} y={592} width={972} height={106} rx={18} fill="url(#p2GlassBand)" />
              {/* Top luminous glass rim highlight (NO chunky box outline!) */}
              <line x1={74} y1={596} x2={1006} y2={596} stroke="#E0F2FE" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
              <polygon points="150,594 234,594 170,696 86,696" fill="#FFFFFF" opacity={0.14} />
              <polygon points="790,594 888,594 824,696 726,696" fill="#FFFFFF" opacity={0.14} />

              {/* ---- 4. ELECTRIC FIELD LINES: ONLY CENTRAL LINES SNAP UP INTO FINGERTIP! ---- */}
              {ELECTRODE_XS.slice(0, -1).map((ex, i) => {
                const x1 = ex;
                const x2 = ELECTRODE_XS[i + 1];
                const xm = (x1 + x2) / 2;
                const isAffected = i === 2 || i === 3;
                const shimmer = Math.sin(s5Local * 0.14 + i) * 5;

                if (isAffected && s5PullProg > 0.08) {
                  const lift = s5PullProg * 185;
                  const snapX = i === 2 ? 514 : 566;
                  const orbT = (s5Local * 0.036 + i * 0.5) % 1;
                  const tipX = interpolate(orbT, [0, 1], [540, snapX]);
                  const tipY = interpolate(orbT, [0, 1], [720, 588]);
                  return (
                    <g key={`arc-s5-${i}`}>
                      {/* Soft golden energy glow ribbon */}
                      <path
                        d={`M ${x1} 720 Q ${interpolate(s5PullProg, [0, 1], [xm, snapX])} ${552 - lift + shimmer} ${x2} 720`}
                        fill="none"
                        stroke="#FACC15"
                        strokeWidth={14}
                        strokeLinecap="round"
                        opacity={0.24 * s5PullProg}
                      />
                      {/* Primary stretched electric field arch snapping into fingertip */}
                      <path
                        d={`M ${x1} 720 Q ${interpolate(s5PullProg, [0, 1], [xm, snapX])} ${552 - lift + shimmer} ${x2} 720`}
                        fill="none"
                        stroke="#FACC15"
                        strokeWidth={6}
                        strokeDasharray="15 10"
                        strokeDashoffset={-s5Local * 3.8}
                      />
                      {/* Direct conductive coupling bridge from center electrode up into fingertip pad */}
                      <path
                        d={`M 540 720 Q ${snapX} ${640 - lift * 0.35} ${snapX} ${590 - s5PullProg * 22}`}
                        fill="none"
                        stroke="#FEF08A"
                        strokeWidth={5}
                        strokeLinecap="round"
                        strokeDasharray="10 8"
                        strokeDashoffset={-s5Local * 4.5}
                        opacity={s5PullProg}
                      />
                      {/* Gliding luminous charge spark moving up into the skin */}
                      <circle cx={tipX} cy={tipY} r={5.5} fill="#FFFFFF" opacity={s5PullProg} />
                    </g>
                  );
                }

                // Calm, undisturbed outer electric field arches (proving localized 1-point pull!)
                return (
                  <g key={`arc-s5-${i}`}>
                    <path
                      d={`M ${x1} 720 Q ${xm} ${560 + shimmer} ${x2} 720`}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={4}
                      strokeDasharray="12 12"
                      strokeDashoffset={-s5Local * 2.2}
                      opacity={0.58}
                    />
                    <path
                      d={`M ${x1} 720 Q ${xm} ${620 + shimmer * 0.5} ${x2} 720`}
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth={2.5}
                      opacity={0.38}
                    />
                  </g>
                );
              })}

              {/* ---- 5. STUDIO BORDERLESS ANATOMICAL DRY HAND (MATCHING SCENE 1 & 2 FAMILY!) ---- */}
              <g transform={`translate(${s5FingerDX}, ${s5FingerDY})`}>
                {/* Soft contact shadow on glass */}
                <ellipse
                  cx={542}
                  cy={595}
                  rx={68 * s5FingerDescend}
                  ry={10 * s5FingerDescend}
                  fill="#08041C"
                  opacity={0.42}
                />

                {/* Layer 1: Anatomically Tucked Curled Fingers nested cleanly beneath Palm */}
                <path
                  d="M 752 426 C 728 452 738 486 774 484 C 804 482 838 466 868 444 L 850 388 Z"
                  fill="url(#p2SkinBack)"
                />
                <path
                  d="M 786 456 C 768 478 780 502 812 496 C 842 490 874 468 906 436 L 882 406 Z"
                  fill="#9A3412"
                />
                <path
                  d="M 754 454 Q 774 440 808 438"
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={0.45}
                />

                {/* Layer 2: Continuous Borderless Palm & Extended Index Finger landing at (540, 594) */}
                <path
                  d="M 1140 164 L 870 236 C 810 252 758 282 708 338 L 520 518 C 488 548 498 594 538 598 C 574 602 612 584 652 544 L 764 434 C 814 452 882 444 952 400 L 1140 342 Z"
                  fill="url(#p2FingerDry)"
                />

                {/* Clipped Interior Cel-Shading, Rim Light, Directional Stipple & Knuckles */}
                <g clipPath="url(#p2DryHandClip)">
                  {/* Hue-shifted warm berry-coral underside shadow plane */}
                  <path
                    d="M 516 588 C 562 590 608 566 658 516 L 766 410 C 824 432 894 422 968 378 L 1140 322 L 1140 420 L 490 640 Z"
                    fill="#C83E4D"
                    opacity={0.42}
                  />
                  {/* Soft peach upper rim highlight along index finger */}
                  <path
                    d="M 530 526 L 714 348 C 762 296 812 266 870 250"
                    fill="none"
                    stroke="#FFE8D6"
                    strokeWidth={11}
                    strokeLinecap="round"
                    opacity={0.68}
                  />
                  {/* Directional Kurzgesagt warm stipple concentrated on underside */}
                  <rect
                    x={485}
                    y={160}
                    width={660}
                    height={450}
                    fill="url(#p2StippleWarm)"
                    mask="url(#p2StippleMaskBottom)"
                    opacity={0.76}
                  />
                  {/* Subtle curved knuckle creases */}
                  <path
                    d="M 610 436 Q 630 448 638 474 M 678 368 Q 698 384 704 412"
                    fill="none"
                    stroke="#A62B45"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    opacity={0.36}
                  />
                </g>

                {/* Layer 3: Natural Tapered Thumb resting smoothly beside upper palm */}
                <path
                  d="M 886 244 C 834 242 778 264 750 302 C 734 324 748 352 778 350 C 818 346 866 324 912 318 C 946 314 962 284 944 260 C 930 244 908 244 886 244 Z"
                  fill="url(#p2SkinThumb)"
                />
                <path
                  d="M 768 346 C 808 344 854 324 898 318"
                  fill="none"
                  stroke="#C2410C"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={0.42}
                />

                {/* Layer 4: Crisp Natural Side-Profile Fingernail */}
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

                {/* Layer 5: Matching Borderless Kurzgesagt Teal Sleeve Cuff */}
                <path d="M 962 152 L 1160 112 L 1160 398 L 998 442 Z" fill="#0F766E" />
                <path d="M 982 308 L 1160 264 L 1160 398 L 998 442 Z" fill="#064E3B" opacity={0.55} />
                <path d="M 956 154 L 986 148 L 1022 436 L 992 444 Z" fill="#2DD4BF" />
                <path d="M 976 310 L 1006 304 L 1022 436 L 992 444 Z" fill="#0D9488" opacity={0.55} />

                {/* Subtle X-Ray Glowing Conductive Ions inside Fingertip Pad (links back to Scene 4!) */}
                <g opacity={0.75 + s5PullProg * 0.25}>
                  {[
                    { x: 544, y: 556, s: '+' },
                    { x: 586, y: 522, s: '−' },
                    { x: 576, y: 564, s: '+' },
                  ].map((bi, idx) => (
                    <g key={`fi-${idx}`} transform={`translate(${bi.x}, ${bi.y})`}>
                      <circle cx={0} cy={0} r={17} fill={bi.s === '+' ? '#FACC15' : '#22D3EE'} opacity={0.28} />
                      <circle cx={0} cy={0} r={12.5} fill={bi.s === '+' ? 'url(#p2IonGold)' : 'url(#p2IonCyan)'} />
                      <text
                        x={0}
                        y={5}
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize={17}
                        fontWeight={900}
                        direction="ltr"
                        unicodeBidi="isolate"
                      >
                        {bi.s}
                      </text>
                    </g>
                  ))}
                </g>
              </g>

              {/* ---- 6. CLEAN BORDERLESS "1 SINGLE TOUCH POINT" CALLOUT (ZERO OVAL PILL!) ---- */}
              {s5PullProg > 0.05 ? (
                <g opacity={s5PullProg}>
                  {/* Precision golden lock halo right around the single contact point */}
                  <circle
                    cx={540}
                    cy={594}
                    r={54 + Math.sin(s5Local * 0.16) * 6}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={4.5}
                    strokeDasharray="14 10"
                  />
                  <KurzgesagtPopBurst
                    x={540}
                    y={594}
                    localFrame={s5PullLocal}
                    color="#FACC15"
                    secondaryColor="#34D399"
                    radius={140}
                    count={8}
                  />
                  {/* Crisp hairline leader to upper-left clean typographic callout */}
                  <line x1={488} y1={566} x2={376} y2={468} stroke="#34D399" strokeWidth={3} />
                  <circle cx={488} cy={566} r={7} fill="#34D399" />
                  <g transform="translate(88, 444)">
                    <circle cx={22} cy={4} r={18} fill="#10B981" />
                    <path
                      d="M 14 4 L 20 10 L 31 -3"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      x={276}
                      y={12}
                      textAnchor="start"
                      fill="#ECFDF5"
                      fontSize={30}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      فقط ۱ نقطه دقیق
                    </text>
                    <rect x={4} y={28} width={276} height={4.5} rx={2.5} fill="#34D399" />
                  </g>
                </g>
              ) : null}
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 6: TOUCH CONTROLLER MICROCHIP & PRECISION (X, Y) LOCK     */}
        {/* =============================================================== */}
        {s6Op > 0.01 ? (
          <g opacity={s6Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="emerald" theme="lab" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.82} />

            {/* Flat stepped concentric emerald precision halo */}
            <KurzgesagtSteppedHalo cx={540} cy={560} rx={430} color="#34D399" accentColor="#FACC15" opacity={0.75 + s6ChipAwake * 0.25} />

            {/* ---- MAIN CAMERA GROUP (ENTER -> SIGNAL SURGE -> LOCK PUNCH-IN!) ---- */}
            <g
              transform={`translate(540, ${550 + s6CamY}) scale(${s6CamScale}) translate(-540, -550)`}
            >
              {/* ---- TOP SECTION: BORDERLESS FLAT STEPPED COORDINATE DECK ---- */}
              <g transform="translate(220, 114)">
                {/* Soft drop shadow + 3D extruded emerald base + hue-shifted indigo deck */}
                <rect x={8} y={18} width={640} height={328} rx={36} fill="#081C2E" opacity={0.5} />
                <rect x={0} y={10} width={640} height={328} rx={36} fill="#0D9488" />
                <rect x={0} y={0} width={640} height={328} rx={36} fill="#141852" />
                <rect
                  x={0}
                  y={0}
                  width={640}
                  height={328}
                  rx={36}
                  fill="url(#p2StippleCyan)"
                  mask="url(#p2StippleMaskDiag)"
                  opacity={0.56}
                />

                {/* 6 x 4 Clean Coordinate Grid */}
                {Array.from({ length: 6 }, (_, c) => {
                  const gx = 85 + c * 94;
                  const isTargetCol = c === 3 && s6CrosshairMove > 0.72;
                  return (
                    <g key={`mx-col-${c}`}>
                      <line
                        x1={gx}
                        y1={36}
                        x2={gx}
                        y2={288}
                        stroke={isTargetCol ? '#34D399' : '#38BDF8'}
                        strokeWidth={isTargetCol ? 5.5 : 2}
                        opacity={isTargetCol ? 0.95 : 0.28}
                      />
                      <text
                        x={gx}
                        y={312}
                        textAnchor="middle"
                        fill={isTargetCol ? '#6EE7B7' : '#64748B'}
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
                  const isTargetRow = r === 2 && s6CrosshairMove > 0.72;
                  return (
                    <g key={`mx-row-${r}`}>
                      <line
                        x1={48}
                        y1={gy}
                        x2={592}
                        y2={gy}
                        stroke={isTargetRow ? '#34D399' : '#38BDF8'}
                        strokeWidth={isTargetRow ? 5.5 : 2}
                        opacity={isTargetRow ? 0.95 : 0.28}
                      />
                      <text
                        x={28}
                        y={gy + 6}
                        textAnchor="middle"
                        fill={isTargetRow ? '#FDE047' : '#64748B'}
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

                <text x={614} y={312} textAnchor="middle" fill="#5EEAD4" fontSize={22} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                  X
                </text>
                <text x={28} y={34} textAnchor="middle" fill="#FACC15" fontSize={22} fontWeight={900} direction="ltr" unicodeBidi="isolate">
                  Y
                </text>

                {/* Kinetic Crosshair snapping cleanly onto (X=4, Y=3) -> gx=367, gy=196 */}
                {(() => {
                  const cx = interpolate(s6CrosshairMove, [0, 1], [179, 367]);
                  const cy = interpolate(s6CrosshairMove, [0, 1], [130, 196]);
                  const locked = s6LockLocal >= 0;
                  return (
                    <g transform={`translate(${cx}, ${cy})`}>
                      <circle
                        cx={0}
                        cy={0}
                        r={locked ? 38 : 46 + Math.sin(s6Local * 0.28) * 6}
                        fill="none"
                        stroke={locked ? '#34D399' : '#FACC15'}
                        strokeWidth={5}
                        strokeDasharray={locked ? 'none' : '14 10'}
                      />
                      <circle cx={0} cy={0} r={22} fill={locked ? '#10B981' : '#FACC15'} opacity={0.32} />
                      <circle cx={0} cy={0} r={14} fill={locked ? '#34D399' : '#FACC15'} />
                      <circle cx={0} cy={0} r={5.5} fill="#FFFFFF" />
                    </g>
                  );
                })()}
              </g>

              {/* ---- MIDDLE PCB DATA BUS CONDUIT (HIGH-SPEED PULSES RACING TO CHIP) ---- */}
              {[
                'M 420 452 L 420 526 Q 420 558 468 558 L 468 622',
                'M 540 452 L 540 622',
                'M 660 452 L 660 526 Q 660 558 612 558 L 612 622',
              ].map((pathD, i) => (
                <g key={`trace-${i}`}>
                  <path d={pathD} fill="none" stroke="#06283D" strokeWidth={18} strokeLinecap="round" />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={i === 1 ? '#FACC15' : '#2DD4BF'}
                    strokeWidth={6}
                    strokeLinecap="round"
                    opacity={0.45 + s6SignalProg * 0.55}
                  />
                </g>
              ))}

              {/* Blazing Energy Packets riding dead-center on all 3 bent PCB traces into microchip */}
              {[
                { xStart: 420, xEnd: 468, isCenter: false },
                { xStart: 540, xEnd: 540, isCenter: true },
                { xStart: 660, xEnd: 612, isCenter: false },
              ].map((lane, i) => {
                const t =
                  (s6SignalProg * 0.9 +
                    Math.max(0, s6Local - 8) * 0.032 +
                    i * 0.24) %
                  1;
                let px: number;
                let py: number;
                if (lane.isCenter) {
                  px = 540;
                  py = interpolate(t, [0, 1], [452, 622]);
                } else if (t < 0.37) {
                  const u = t / 0.37;
                  px = lane.xStart;
                  py = 452 + u * 74;
                } else if (t < 0.68) {
                  const u = (t - 0.37) / 0.31;
                  const inv = 1 - u;
                  px =
                    inv * inv * lane.xStart +
                    2 * inv * u * lane.xStart +
                    u * u * lane.xEnd;
                  py = inv * inv * 526 + 2 * inv * u * 558 + u * u * 558;
                } else {
                  const u = (t - 0.68) / 0.32;
                  px = lane.xEnd;
                  py = 558 + u * 64;
                }
                return (
                  <g
                    key={`photon-${i}`}
                    transform={`translate(${px}, ${py})`}
                    opacity={s6SignalProg > 0.02 ? 1 : 0}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={18}
                      fill={lane.isCenter ? '#FACC15' : '#34D399'}
                      opacity={0.4}
                    />
                    <circle cx={0} cy={0} r={8.5} fill="#FFFFFF" />
                  </g>
                );
              })}

              {/* ---- BOTTOM SECTION: SCULPTED BORDERLESS 3D TOUCH CONTROLLER MICROCHIP ---- */}
              <g
                transform={`translate(540, 774) scale(${
                  1 + (s6LockLocal >= 0 ? Math.sin(Math.min(1, s6LockLocal / 18) * Math.PI) * 0.085 : 0)
                }, ${
                  1 - (s6LockLocal >= 0 ? Math.sin(Math.min(1, s6LockLocal / 18) * Math.PI) * 0.075 : 0)
                })`}
              >
                {/* Precision Lock Shockwave Rings & Shards at 411f+ */}
                {s6LockLocal >= 0 ? (
                  <g>
                    <circle
                      cx={0}
                      cy={0}
                      r={130 + s6LockShock * 210}
                      fill="none"
                      stroke="#34D399"
                      strokeWidth={13 * (1 - s6LockShock)}
                      opacity={1 - s6LockShock}
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={95 + s6LockShock * 150}
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth={8 * (1 - s6LockShock)}
                      opacity={(1 - s6LockShock) * 0.85}
                    />
                    {LOCK_SHARDS.map((sh, i) => {
                      const d = 128 + sh.dist * s6LockShock;
                      const sx = Math.cos(sh.angle) * d;
                      const sy = Math.sin(sh.angle) * d;
                      const op = interpolate(s6LockShock, [0, 0.25, 1], [0, 1, 0], clamp);
                      return (
                        <rect
                          key={`lsh-${i}`}
                          x={sx - sh.size / 2}
                          y={sy - sh.size / 2}
                          width={sh.size}
                          height={sh.size * 0.48}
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
                      localFrame={s6LockLocal}
                      color="#FACC15"
                      secondaryColor="#6EE7B7"
                      radius={235}
                      count={12}
                      duration={22}
                    />
                  </g>
                ) : null}

                {/* 20 Sculpted Borderless Metallic Gold IC Pins */}
                {[-96, -48, 0, 48, 96].map((offset, i) => (
                  <g key={`pins-${i}`}>
                    <rect x={offset - 8} y={-162} width={16} height={34} rx={5} fill="url(#p2GoldPin)" />
                    <rect x={offset - 8} y={128} width={16} height={34} rx={5} fill="url(#p2GoldPin)" />
                    <rect x={-172} y={offset - 8} width={34} height={16} rx={5} fill="url(#p2GoldPin)" />
                    <rect x={138} y={offset - 8} width={34} height={16} rx={5} fill="url(#p2GoldPin)" />
                  </g>
                ))}

                {/* Ambient shadow + 3D extruded emerald/cerulean edge + borderless indigo IC body */}
                <rect x={-136} y={-114} width={288} height={268} rx={38} fill="#0A0624" opacity={0.55} />
                <rect
                  x={-144}
                  y={-122}
                  width={288}
                  height={266}
                  rx={38}
                  fill={s6LockLocal >= 0 ? '#10B981' : '#0EA5E9'}
                />
                <rect x={-144} y={-134} width={288} height={266} rx={38} fill="url(#p2ChipBody)" />
                <rect
                  x={-144}
                  y={-134}
                  width={288}
                  height={266}
                  rx={38}
                  fill="url(#p2StippleDark)"
                  mask="url(#p2StippleMaskDiag)"
                  opacity={0.75}
                />

                {/* Recessed Glowing Silicon Die Core (lights up as data arrives at 387f!) */}
                <rect x={-106} y={-96} width={212} height={190} rx={26} fill="url(#p2DieCore)" />
                <rect
                  x={-106}
                  y={-96}
                  width={212}
                  height={190}
                  rx={26}
                  fill="#10B981"
                  opacity={s6LockLocal >= 0 ? 0.24 : s6ChipAwake * 0.14}
                />

                {/* Illuminated Corner Micro-Circuit Etchings */}
                <path
                  d="M -86 -62 L -48 -62 L -48 -76 M 86 -62 L 48 -62 L 48 -76 M -86 62 L -48 62 L -48 76 M 86 62 L 48 62 L 48 76"
                  fill="none"
                  stroke={s6LockLocal >= 0 ? '#6EE7B7' : '#34D399'}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.45 + s6ChipAwake * 0.55}
                />

                <text
                  x={0}
                  y={-107}
                  textAnchor="middle"
                  fill="#A7F3D0"
                  fontSize={19}
                  fontWeight={800}
                  fontFamily="Vazirmatn, sans-serif"
                  direction="rtl"
                >
                  تراشه تاچ
                </text>

                {/* Expressive Kurzgesagt Silicon Chip Character Face (curious -> focused -> proud!) */}
                <g transform="translate(0, -24)">
                  <KurzgesagtFace
                    mood={s6LockLocal >= 0 ? 'proud' : s6ChipAwake > 0.1 ? 'focused' : 'curious'}
                    frame={frame}
                    scale={0.86}
                    darkSurface
                  />
                </g>

                {/* Warm Editorial Readout (zero cold English HUD jargon) */}
                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={s6LockLocal >= 0 ? '#FACC15' : '#67E8F9'}
                  fontSize={s6LockLocal >= 0 ? 34 : 28}
                  fontWeight={900}
                  fontFamily="Vazirmatn, sans-serif"
                  direction={s6LockLocal >= 0 || s6ChipAwake > 0.1 ? 'ltr' : 'rtl'}
                  unicodeBidi="isolate"
                >
                  {s6LockLocal >= 0
                    ? '(X: 4, Y: 3)'
                    : s6ChipAwake > 0.1
                      ? `(X: ${1 + (Math.floor(s6Local / 2) % 6)}, Y: ${1 + (Math.floor(s6Local / 3) % 4)})`
                      : 'پردازش...'}
                </text>

                {/* Sculpted Borderless 3D Emerald Checkmark Seal popping at 411f! */}
                {s6LockLocal >= 0 ? (
                  <g transform={`translate(142, -124) scale(${s6LockSpring})`}>
                    <circle cx={4} cy={8} r={44} fill="#02191A" opacity={0.45} />
                    <circle cx={0} cy={4} r={44} fill="#047857" />
                    <circle cx={0} cy={0} r={44} fill="#10B981" />
                    <path
                      d="M -26 -20 A 34 34 0 0 1 16 -30"
                      fill="none"
                      stroke="#A7F3D0"
                      strokeWidth={5}
                      strokeLinecap="round"
                      opacity={0.75}
                    />
                    <path
                      d="M -18 2 L -4 16 L 20 -14"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : null}
              </g>
            </g>
          </g>
        ) : null}
      </svg>
    </div>
  );
};
