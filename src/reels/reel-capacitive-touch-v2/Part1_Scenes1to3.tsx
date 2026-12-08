import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  KurzgesagtBird,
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

// Local scene cut offsets inside Part 1 (global 0..510f)
const S1_END = CUES.scene2Start; // 150
const S2_START = CUES.scene2Start; // 150
const S2_END = CUES.scene3Start; // 300
const S3_START = CUES.scene3Start; // 300

// Isometric helper for Scene 3 real smartphone layers (rectangular phone aspect ratio)
const isoPhonePt = (
  u: number, // -0.5..0.5 along phone width (short axis)
  v: number, // -0.5..0.5 along phone height (long axis)
  cx: number,
  cy: number,
  scale = 1
) => {
  const ux = 260 * scale;
  const uy = 122 * scale;
  const vx = -430 * scale;
  const vy = 202 * scale;
  return {
    x: cx + u * ux + v * vx,
    y: cy + u * uy + v * vy,
  };
};

// Isometric rounded smartphone slab path
const isoRoundedPhonePath = (
  cx: number,
  cy: number,
  scale = 1,
  corner = 0.1
) => {
  const hw = 0.5;
  const hh = 0.5;
  const c = corner;
  const p = (u: number, v: number) => isoPhonePt(u, v, cx, cy, scale);

  const pts = [
    { start: p(-hw + c, -hh), end: p(hw - c, -hh), ctrl: p(hw, -hh), next: p(hw, -hh + c) },
    { start: p(hw, -hh + c), end: p(hw, hh - c), ctrl: p(hw, hh), next: p(hw - c, hh) },
    { start: p(hw - c, hh), end: p(-hw + c, hh), ctrl: p(-hw, hh), next: p(-hw, hh - c) },
    { start: p(-hw, hh - c), end: p(-hw, -hh + c), ctrl: p(-hw, -hh), next: p(-hw + c, -hh) },
  ];

  return (
    `M ${pts[0].start.x} ${pts[0].start.y} ` +
    pts
      .map(
        (seg) =>
          `L ${seg.end.x} ${seg.end.y} Q ${seg.ctrl.x} ${seg.ctrl.y} ${seg.next.x} ${seg.next.y}`
      )
      .join(' ') +
    ' Z'
  );
};

// Chunky high-contrast Kurzgesagt Persian keyboard (12 big readable keys!)
const KB_ROWS = [
  ['ق', 'ث', 'س', 'ر'],
  ['غ', 'ا', 'ل', 'م'],
  ['پ', 'ی', 'ن', 'د'],
];

const GIBBERISH_STAGES = [
  'سلام',
  'سلامم',
  'سلامم قغ',
  'سلامم قغث',
  'سلامم قغثپ!',
  'سلامم قغثپپ!؟',
];

// Phantom touch rings firing FAR from the fingertip on wet keys & chat!
const PHANTOM_TARGETS = [
  { x: 303, y: 605, phase: 0.0, color: '#FF4D6D' }, // key ق
  { x: 303, y: 761, phase: 1.4, color: '#FACC15' }, // key پ
  { x: 609, y: 605, phase: 2.7, color: '#FF4D6D' }, // key ر
  { x: 432, y: 354, phase: 3.9, color: '#0EA5E9' }, // chat bubble!
];

// Post-impact glistening droplets bridging adjacent keys (keeping every Persian letter crisp!)
const SCREEN_WET_DROPS = [
  { x: 344, y: 636, r: 20, delay: 4 },
  { x: 452, y: 734, r: 24, delay: 2 },
  { x: 560, y: 632, r: 18, delay: 6 },
  { x: 350, y: 772, r: 16, delay: 8 },
  { x: 404, y: 356, r: 15, delay: 10 },
];

const SPLASH_DROPS = [
  { angle: -162, dist: 145, r: 10 },
  { angle: -132, dist: 180, r: 13 },
  { angle: -95, dist: 160, r: 9 },
  { angle: -52, dist: 170, r: 11 },
  { angle: -18, dist: 135, r: 8 },
  { angle: 148, dist: 155, r: 11 },
  { angle: 176, dist: 130, r: 9 },
];

const MYTH_SHARDS = Array.from({ length: 10 }, (_, i) => ({
  angle: (i * 36 + 18) * (Math.PI / 180),
  dist: 245 + (i % 3) * 48,
  size: 16 + (i % 2) * 10,
  color: i % 2 === 0 ? '#FF4D6D' : '#FDE047',
}));

const MYTH_FLYING_BOLTS = [
  { sx: -140, sy: -60, vx: -290, vy: -310, rot: -460, size: 19, type: 'hex' as const },
  { sx: 145, sy: -75, vx: 310, vy: -280, rot: 510, size: 17, type: 'bolt' as const },
  { sx: -125, sy: 65, vx: -225, vy: -225, rot: -350, size: 16, type: 'bolt' as const },
  { sx: 135, sy: 55, vx: 255, vy: -210, rot: 420, size: 20, type: 'hex' as const },
];

const GAUGE_STEAM_PUFFS = [
  { delay: 0, dx: 46, dy: -52, r: 22 },
  { delay: 8, dx: 78, dy: -88, r: 28 },
  { delay: 16, dx: 108, dy: -126, r: 20 },
];

export const Part1_Scenes1to3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // =========================================================================
  // SCENE 1: WET TOUCH HOOK — STUDIO KURZGESAGT PHONE + ANATOMICAL WET HAND
  // =========================================================================
  const s1Op =
    frame < S1_END + 14
      ? interpolate(frame, [0, 12, S1_END - 12, S1_END + 10], [0, 1, 1, 0], clamp)
      : 0;
  const s1PhonePop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 125, mass: 0.9 },
  });
  // Stage 1 -> Stage 2: Expressive approach glide from right, landing crisply at hookWetTouch (27f)
  const s1TouchApproach = interpolate(frame, [0, CUES.hookWetTouch], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s1TouchLocal = frame - CUES.hookWetTouch; // 27f
  const s1ImpactPop = spring({
    frame: Math.max(0, s1TouchLocal),
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.85 },
  });
  const s1WetSpread = spring({
    frame: Math.max(0, s1TouchLocal - 2),
    fps,
    config: { damping: 14, stiffness: 105, mass: 0.95 },
  });
  // Stage 3: Glitch chaos bursts at hookGlitchBurst (69f)
  const s1GlitchLocal = frame - CUES.hookGlitchBurst; // 69f
  const s1GlitchActive = interpolate(s1GlitchLocal, [0, 10], [0, 1], clamp);
  const s1PhoneShakeX =
    s1GlitchLocal > 0
      ? Math.sin(s1GlitchLocal * 1.9) * 6.5 * Math.min(1, s1GlitchActive)
      : 0;
  const s1PhoneShakeY =
    s1GlitchLocal > 0
      ? Math.cos(s1GlitchLocal * 2.3) * 4.5 * Math.min(1, s1GlitchActive)
      : 0;
  const s1SplashProg = interpolate(s1TouchLocal, [0, 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s1SplashOp = interpolate(s1TouchLocal, [0, 5, 26], [0, 1, 0], clamp);

  const typedStageIdx =
    s1GlitchLocal <= 0
      ? 0
      : Math.min(
          GIBBERISH_STAGES.length - 1,
          1 + Math.floor(s1GlitchLocal / 11)
        );
  const chatScrollJitter =
    s1GlitchLocal > 0
      ? -18 + Math.sin(s1GlitchLocal * 0.58) * 18 * s1GlitchActive
      : 0;
  // Pre-impact hanging teardrop stretching under fingertip before splash
  const s1HangingDropStretch = interpolate(frame, [4, CUES.hookWetTouch], [0.7, 1.25], clamp);
  const s1HangingDropOp = interpolate(s1TouchLocal, [-2, 3], [1, 0], clamp);

  // =========================================================================
  // SCENE 2: SMARTPHONE CROSS-SECTION MECHANICAL MYTH (150..300f)
  // =========================================================================
  const s2Local = frame - S2_START;
  const s2Op =
    frame >= S2_START - 12 && frame <= S2_END + 14
      ? interpolate(
          frame,
          [S2_START - 8, S2_START + 10, S2_END - 12, S2_END + 10],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const s2Enter = spring({
    frame: Math.max(0, s2Local),
    fps,
    config: { damping: 14, stiffness: 112, mass: 0.92 },
  });
  // Expressive finger descent from top-left onto phone glass before first press
  const s2FingerApproach = interpolate(s2Local, [2, 28], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s2PressLocal = frame - CUES.mythPressDown; // 186f
  const s2CrossLocal = frame - CUES.mythCrossOut; // 231f
  // Two weighty presses before debunk; cuts cleanly to zero at mythCrossOut (231f)
  const s2RawPress =
    s2PressLocal > -6
      ? interpolate(s2PressLocal, [-6, 8, 19, 29, 44], [0, 1, 0.26, 1, 0.94], clamp)
      : 0;
  const s2PressReleaseOnCross = interpolate(s2CrossLocal, [0, 6], [1, 0], clamp);
  const s2PressCycle = s2RawPress * s2PressReleaseOnCross;
  const s2FingerRecoil = interpolate(s2CrossLocal, [0, 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Camera choreography: Zoom-In entrance -> subtle Push-In on press -> Impact Shake & Pull-Back
  const s2PushIn = interpolate(s2PressLocal, [-6, 14, 42, 48], [0, 1, 1, 0], clamp);
  const s2PullBack = interpolate(s2CrossLocal, [0, 12], [0, 0.045], clamp);
  const s2CrossSpring = spring({
    frame: Math.max(0, s2CrossLocal),
    fps,
    config: { damping: 11, stiffness: 205, mass: 0.78 },
  });
  const s2ShockProg = interpolate(s2CrossLocal, [0, 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s2MythDim = interpolate(s2CrossLocal, [0, 14], [1, 0.54], clamp);
  const s2MythTilt = interpolate(s2CrossLocal, [0, 14], [0, -3.2], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s2RecoilX =
    s2CrossLocal > 0 && s2CrossLocal < 18
      ? Math.sin(s2CrossLocal * 2.6) * (1 - s2CrossLocal / 18) * 14
      : 0;
  const s2RecoilY =
    s2CrossLocal > 0 && s2CrossLocal < 18
      ? Math.cos(s2CrossLocal * 3.1) * (1 - s2CrossLocal / 18) * 8
      : 0;
  // Clean ejection handoff to Scene 3 in final 20 frames (280..300f)
  const s2ExitProg = interpolate(s2Local, [130, 148], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  // Gauge needle: spikes into redline with vibration, then drops dead to zero on debunk!
  const s2NeedleDrop = spring({
    frame: Math.max(0, s2CrossLocal),
    fps,
    config: { damping: 9, stiffness: 140, mass: 0.9 },
  });
  const s2NeedleJitter =
    s2PressCycle > 0.72 && s2CrossLocal < 0
      ? Math.sin(s2PressLocal * 2.9) * 5.2
      : 0;
  const s2NeedleAngle =
    s2CrossLocal < 0
      ? -118 + s2PressCycle * 198 + s2NeedleJitter
      : interpolate(s2NeedleDrop, [0, 1], [68, -122]);
  const s2CamScale =
    interpolate(s2Enter, [0, 1], [0.78, 1.0]) +
    s2PushIn * 0.05 -
    s2PullBack +
    s2ExitProg * 0.06;
  const s2CamY =
    interpolate(s2Enter, [0, 1], [95, 0]) - s2PushIn * 8 + s2RecoilY;
  const s2CamRot = 0;

  // =========================================================================
  // SCENE 3: 3-ACT KURZGESAGT EXPLODED PHONE + DIAMOND ITO ELECTRIC FIELD
  // =========================================================================
  const s3Local = frame - S3_START;
  const s3Op =
    frame >= S3_START - 12
      ? interpolate(
          frame,
          [S3_START - 8, S3_START + 12, 496, 510],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const s3Enter = spring({
    frame: Math.max(0, s3Local),
    fps,
    config: { damping: 14, stiffness: 112, mass: 0.92 },
  });
  // Act 1 (300..342f): sealed solid smartphone -> Act 2 (342..414f): staggered explode peel
  const s3PeelLocal = frame - CUES.gridPeelOpen; // 342f
  const s3PeelProg = spring({
    frame: Math.max(0, s3PeelLocal),
    fps,
    config: { damping: 14, stiffness: 92, mass: 1.02 },
  });
  const s3GlassLiftProg = spring({
    frame: Math.max(0, s3PeelLocal),
    fps,
    config: { damping: 13, stiffness: 102, mass: 0.95 },
  });
  const s3MidRevealProg = spring({
    frame: Math.max(0, s3PeelLocal - 6),
    fps,
    config: { damping: 14, stiffness: 105, mass: 0.96 },
  });
  // Act 3 (414..510f): scanner sweep + luminous 3D electric field awakening + macro camera push-in
  const s3PulseLocal = frame - CUES.gridFieldPulse; // 414f
  const s3PulseActive = interpolate(s3PulseLocal, [0, 20], [0, 1], clamp);
  const s3ScanProg = interpolate(s3PulseLocal, [0, 34], [-0.2, 1.2], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s3FocusZoom = interpolate(s3PulseLocal, [6, 54], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const s3ExitDive = interpolate(s3Local, [190, 210], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s3Float = Math.sin(s3Local * 0.05) * 6;
  const s3CamScale =
    interpolate(s3Enter, [0, 1], [0.8, 1.0]) -
    s3PeelProg * 0.06 +
    s3FocusZoom * 0.28 +
    s3ExitDive * 0.14;
  const s3CamY =
    interpolate(s3Enter, [0, 1], [75, 0]) + s3Float + s3FocusZoom * 14;

  return (
    <div style={stageWrapperStyle}>
      <svg viewBox="0 0 1080 1075" style={svgFillStyle}>
        <KurzgesagtV2Patterns prefix="p1" />
        <defs>
          <radialGradient id="p1HookAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#120E36" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p1PhoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2F2670" />
            <stop offset="56%" stopColor="#261E60" />
            <stop offset="56.5%" stopColor="#1E1650" />
            <stop offset="100%" stopColor="#1E1650" />
          </linearGradient>

          <linearGradient id="p1PhoneEdge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="58%" stopColor="#0EA5E9" />
            <stop offset="58.5%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="p1ScreenLuminous" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F0F7FF" />
            <stop offset="100%" stopColor="#DCF0FF" />
          </linearGradient>

          {/* Flat stepped Kurzgesagt warm peach skin (cel shadow planes handle volume) */}
          <linearGradient id="p1SkinMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFBC85" />
            <stop offset="68%" stopColor="#FF9E64" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p1SkinThumb" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD2A6" />
            <stop offset="72%" stopColor="#FFB076" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p1SkinBackFinger" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D94E5A" />
            <stop offset="100%" stopColor="#A62B45" />
          </linearGradient>

          {/* Stepped crisp flat turquoise water drop (zero plastic radial bloom) */}
          <radialGradient id="p1DropGrad" cx="34%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="58%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          <radialGradient id="p1PuddleFilm" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.56" />
            <stop offset="76%" stopColor="#0EA5E9" stopOpacity="0.46" />
            <stop offset="78%" stopColor="#0284C7" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.34" />
          </radialGradient>

          <linearGradient id="p1ButtonCap" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA94D" />
            <stop offset="60%" stopColor="#FB7130" />
            <stop offset="60.5%" stopColor="#E1462E" />
            <stop offset="100%" stopColor="#E1462E" />
          </linearGradient>

          <linearGradient id="p1CrossGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6B8B" />
            <stop offset="56%" stopColor="#FF4D6D" />
            <stop offset="56.5%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>

          <radialGradient id="p2WarmAura" cx="50%" cy="54%" r="52%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.36" />
            <stop offset="52%" stopColor="#FB7185" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0" />
          </radialGradient>

          {/* Flat stepped marigold brass ring */}
          <linearGradient id="p2BrassRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="52%" stopColor="#F59E0B" />
            <stop offset="52.5%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>

          <linearGradient id="p2GlassBar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="46%" stopColor="#38BDF8" />
            <stop offset="46.5%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          {/* Hue-shifted royal indigo cylinder base (replaces cold slate gray) */}
          <linearGradient id="p2SteelBase" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="56%" stopColor="#312E81" />
            <stop offset="56.5%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>

          <linearGradient id="p2SkinVert" x1="0%" y1="0%" x2="100%" y2="60%">
            <stop offset="0%" stopColor="#FFBC85" />
            <stop offset="68%" stopColor="#FF9E64" />
            <stop offset="100%" stopColor="#F9844A" />
          </linearGradient>

          <linearGradient id="p1GlassTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.34" />
          </linearGradient>

          <radialGradient id="p1GridAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.42" />
            <stop offset="52%" stopColor="#0EA5E9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#04395E" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p3ChassisSkirt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="52.5%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>

          <linearGradient id="p3OledFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E1654" />
            <stop offset="60%" stopColor="#150E3D" />
            <stop offset="100%" stopColor="#0D082B" />
          </linearGradient>

          <linearGradient id="p3CrystalGlass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.54" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.4" />
          </linearGradient>

          <linearGradient id="p3FieldArcGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.92" />
            <stop offset="58%" stopColor="#67E8F9" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="1" />
          </linearGradient>

          <clipPath id="p1PhoneScreenClip">
            <rect x={244} y={114} width={424} height={808} rx={42} />
          </clipPath>

          {/* Strict chat viewport clip so scrolling bubbles NEVER touch header or input box */}
          <clipPath id="p1ChatAreaClip">
            <rect x={244} y={210} width={424} height={248} />
          </clipPath>

          {/* Main hand silhouette clip for razor-sharp borderless cel-shading & stipple */}
          <clipPath id="p1HandMainClip">
            <path d="M 1140 546 L 912 522 C 856 516 804 526 750 554 L 548 648 C 512 665 504 708 532 726 C 556 742 592 736 634 720 L 758 672 C 776 734 812 802 886 832 L 1140 874 Z" />
          </clipPath>

          {/* Scene 2 cutaway chamber clip & vertical-pressing hand clip */}
          <clipPath id="p2CavityClip">
            <rect x={136} y={444} width={808} height={376} rx={28} />
          </clipPath>
          <clipPath id="p2HandLeftClip">
            <path d="M -90 -30 L 112 22 C 184 40 246 72 288 134 L 386 336 C 398 364 388 396 364 396 C 340 396 322 378 310 348 L 234 188 C 194 218 136 226 68 208 L -110 158 Z" />
          </clipPath>
        </defs>

        {/* =============================================================== */}
        {/* SCENE 1: WET TOUCH HOOK — STUDIO KURZGESAGT PHONE & WET HAND    */}
        {/* =============================================================== */}
        {s1Op > 0.01 ? (
          <g opacity={s1Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="violet" theme="cosmos" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet opacity={0.9} />

            {/* Authentic flat stepped concentric light halo behind tilted smartphone */}
            <KurzgesagtSteppedHalo cx={456} cy={518} rx={455} color="#38BDF8" accentColor="#22D3EE" opacity={0.95} />

            {/* Subtle orbital scientific telemetry rings behind phone */}
            <g transform={`translate(456, 518) rotate(${frame * 0.25})`} opacity={0.22}>
              <circle cx={0} cy={0} r={425} fill="none" stroke="#38BDF8" strokeWidth={3} strokeDasharray="18 22" />
              <circle cx={0} cy={0} r={475} fill="none" stroke="#C084FC" strokeWidth={2} strokeDasharray="6 20" />
            </g>

            {/* ---- DYNAMIC TILTED KURZGESAGT SMARTPHONE (NO REDUNDANT TOP PILL!) ---- */}
            <g
              transform={`translate(${456 + s1PhoneShakeX}, ${
                518 + s1PhoneShakeY + Math.sin(frame * 0.055) * 6
              }) rotate(-4.5) scale(${0.86 + 0.14 * s1PhonePop}) translate(-456, -518)`}
            >
              {/* Soft ground cast shadow */}
              <ellipse cx={472} cy={982} rx={235} ry={26} fill="#050314" opacity={0.52} />

              {/* 3D Extruded Metallic Side & Bottom Edge (borderless Kurzgesagt depth) */}
              <rect
                x={232}
                y={94}
                width={480}
                height={876}
                rx={62}
                fill="url(#p1PhoneEdge)"
              />
              {/* Side physical buttons */}
              <rect x={710} y={282} width={10} height={88} rx={5} fill="#7DD3FC" />
              <rect x={208} y={248} width={10} height={64} rx={5} fill="#38BDF8" />
              <rect x={208} y={332} width={10} height={64} rx={5} fill="#38BDF8" />

              {/* Main Slate-Indigo Phone Chassis */}
              <rect
                x={216}
                y={80}
                width={480}
                height={876}
                rx={62}
                fill="url(#p1PhoneBody)"
              />
              <rect
                x={216}
                y={80}
                width={480}
                height={876}
                rx={62}
                fill="url(#p1StippleDark)"
                mask="url(#p1StippleMaskDiag)"
                opacity={0.72}
              />
              {/* Subtle cyan rim gleam on top-left bezel */}
              <path
                d="M 278 82 L 634 82 Q 694 82 694 142"
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={3.5}
                opacity={0.55}
              />

              {/* Bright Luminous Icy-Sky Screen Base */}
              <rect
                x={244}
                y={114}
                width={424}
                height={808}
                rx={42}
                fill="url(#p1ScreenLuminous)"
              />

              {/* ---- INSIDE SCREEN CLIP ---- */}
              <g clipPath="url(#p1PhoneScreenClip)">
                {/* 1. TOP CHAT HEADER BAR (y=114..210) */}
                <rect x={244} y={114} width={424} height={96} fill="#0F766E" />
                {/* Subtle bottom cel-shade strip on header */}
                <rect x={244} y={202} width={424} height={8} fill="#064E3B" opacity={0.35} />
                {/* Dynamic Island */}
                <rect x={396} y={128} width={120} height={20} rx={10} fill="#042F2E" />
                {/* Contact Avatar & Title (Right) */}
                <circle cx={622} cy={175} r={22} fill="#FACC15" />
                <circle cx={622} cy={169} r={7.5} fill="#422006" />
                <path d="M 609 188 Q 622 177 635 188" fill="#422006" />
                <circle cx={603} cy={190} r={6} fill="#34D399" />
                <text
                  x={588}
                  y={183}
                  textAnchor="start"
                  fill="#FFFFFF"
                  fontSize={27}
                  fontWeight={900}
                  fontFamily="Vazirmatn, sans-serif"
                  direction="rtl"
                >
                  پیام جدید
                </text>
                {/* Clean Battery & Signal Icons (Left) */}
                <rect x={270} y={168} width={34} height={16} rx={5} fill="#5EEAD4" />
                <rect x={306} y={172} width={4} height={8} rx={2} fill="#5EEAD4" />

                {/* 2. STRICTLY CLIPPED CHAT MESSAGES VIEWPORT (y=210..458) */}
                <g clipPath="url(#p1ChatAreaClip)">
                  <g transform={`translate(0, ${chatScrollJitter})`}>
                    {/* Incoming message bubble (left, white with hue-shifted periwinkle shadow) */}
                    <rect x={264} y={236} width={258} height={70} rx={26} fill="#9AA8D6" opacity={0.44} />
                    <rect x={264} y={230} width={258} height={70} rx={26} fill="#FFFFFF" />
                    <text
                      x={498}
                      y={274}
                      textAnchor="start"
                      fill="#1B144A"
                      fontSize={26}
                      fontWeight={800}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      رسیدی خونه؟
                    </text>

                    {/* Outgoing message bubble (right, vibrant cerulean) */}
                    <rect x={362} y={324} width={286} height={70} rx={26} fill="#0369A1" opacity={0.32} />
                    <rect x={362} y={318} width={286} height={70} rx={26} fill="#0284C7" />
                    <text
                      x={624}
                      y={362}
                      textAnchor="start"
                      fill="#FFFFFF"
                      fontSize={26}
                      fontWeight={800}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      آره الان می‌رسم
                    </text>

                    {/* Accidental gibberish message firing ONLY during glitch chaos */}
                    {s1GlitchActive > 0.2 ? (
                      <g opacity={s1GlitchActive}>
                        <rect x={344} y={404} width={304} height={64} rx={24} fill="#F43F5E" />
                        <text
                          x={624}
                          y={445}
                          textAnchor="start"
                          fill="#FFFFFF"
                          fontSize={26}
                          fontWeight={900}
                          fontFamily="Vazirmatn, sans-serif"
                          direction="rtl"
                        >
                          غغثقپپپ!؟
                        </text>
                      </g>
                    ) : null}
                  </g>
                </g>

                {/* 3. TYPING INPUT BAR (y=462..546 — ALWAYS 100% CLEAR OF FINGER!) */}
                <rect x={244} y={460} width={424} height={88} fill="#DBEAFE" />
                <line x1={244} y1={460} x2={668} y2={460} stroke="#93C5FD" strokeWidth={2.5} />
                {/* Send button (left) */}
                <circle cx={286} cy={504} r={26} fill={s1GlitchActive > 0.15 ? '#F43F5E' : '#0284C7'} />
                <polygon points="276,504 295,492 291,504 295,516" fill="#FFFFFF" />
                {/* High-contrast white typing pill */}
                <rect
                  x={324}
                  y={476}
                  width={326}
                  height={56}
                  rx={28}
                  fill="#FFFFFF"
                  stroke={s1GlitchActive > 0.15 ? '#F43F5E' : '#38BDF8'}
                  strokeWidth={3.5}
                />
                <text
                  x={630}
                  y={513}
                  textAnchor="start"
                  fill={s1GlitchActive > 0.15 ? '#BE123C' : '#0F172A'}
                  fontSize={27}
                  fontWeight={900}
                  fontFamily="Vazirmatn, sans-serif"
                  direction="rtl"
                >
                  {GIBBERISH_STAGES[typedStageIdx]}
                </text>

                {/* 4. CHUNKY HIGH-CONTRAST KURZGESAGT KEYBOARD (hue-shifted periwinkle, zero slate gray) */}
                <rect x={244} y={548} width={424} height={374} fill="#D8E4FF" />
                {KB_ROWS.map((row, rIdx) => {
                  const keyW = 92;
                  const keyH = 66;
                  const gapX = 10;
                  const startX = 257;
                  const ky = 568 + rIdx * 78;
                  return row.map((ch, cIdx) => {
                    const kx = startX + cIdx * (keyW + gapX);
                    const isFingerTarget = rIdx === 1 && cIdx === 2; // key 'ل'
                    const isGhostKey =
                      s1GlitchActive > 0.08 &&
                      ((rIdx === 0 && (cIdx === 0 || cIdx === 3)) ||
                        (rIdx === 1 && cIdx === 0) ||
                        (rIdx === 2 && (cIdx === 0 || cIdx === 3))) &&
                      Math.sin(s1GlitchLocal * 0.55 + rIdx * 2.7 + cIdx * 1.9) > -0.3;

                    const isTargetPressed = isFingerTarget && s1TouchLocal >= 0;
                    const keyFill = isGhostKey
                      ? (rIdx + cIdx) % 2 === 0
                        ? '#FF4D6D'
                        : '#FACC15'
                      : isTargetPressed
                        ? '#0EA5E9'
                        : '#FFFFFF';
                    const lipFill = isGhostKey
                      ? (rIdx + cIdx) % 2 === 0
                        ? '#BE123C'
                        : '#CA8A04'
                      : isTargetPressed
                        ? '#0369A1'
                        : '#9AA8D6';
                    const textFill = isGhostKey
                      ? (rIdx + cIdx) % 2 === 0
                        ? '#FFFFFF'
                        : '#422006'
                      : isTargetPressed
                        ? '#FFFFFF'
                        : '#1B144A';
                    const pressY = isGhostKey || isTargetPressed ? 4 : 0;

                    return (
                      <g key={`kb-${rIdx}-${cIdx}`}>
                        {/* 3D chunky keycap shadow lip */}
                        <rect x={kx} y={ky + 6} width={keyW} height={keyH} rx={17} fill={lipFill} />
                        {/* Main keycap face */}
                        <rect
                          x={kx}
                          y={ky + pressY}
                          width={keyW}
                          height={keyH}
                          rx={17}
                          fill={keyFill}
                        />
                        <text
                          x={kx + keyW / 2}
                          y={ky + pressY + 43}
                          textAnchor="middle"
                          fill={textFill}
                          fontSize={33}
                          fontWeight={900}
                          fontFamily="Vazirmatn, sans-serif"
                        >
                          {ch}
                        </text>
                      </g>
                    );
                  });
                })}

                {/* Bottom Keyboard Action Row (Backspace / Spacebar / Enter) */}
                <rect x={257} y={810} width={82} height={54} rx={16} fill="#3730A3" />
                <rect x={257} y={805} width={82} height={54} rx={16} fill="#5C67B8" />
                <path d="M 310 832 L 288 832 M 297 823 L 288 832 L 297 841" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

                <rect x={349} y={810} width={214} height={54} rx={16} fill="#9AA8D6" />
                <rect x={349} y={805} width={214} height={54} rx={16} fill="#FFFFFF" />
                <text x={456} y={840} textAnchor="middle" fill="#4C5696" fontSize={22} fontWeight={800} fontFamily="Vazirmatn, sans-serif" direction="rtl">
                  فاصله
                </text>

                <rect x={573} y={810} width={82} height={54} rx={16} fill="#0369A1" />
                <rect x={573} y={805} width={82} height={54} rx={16} fill="#0EA5E9" />
                <path d="M 604 832 L 626 832 M 617 823 L 626 832 L 617 841" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

                {/* Home Indicator Pill */}
                <rect x={386} y={894} width={140} height={8} rx={4} fill="#5C67B8" opacity={0.65} />

                {/* 5. POST-IMPACT SPREADING WATER FILM & DROPLETS (APPEARS ONLY AT 27f!) */}
                {s1TouchLocal >= 0 ? (
                  <g>
                    {/* Organic translucent wet puddle film spreading radially from fingertip on key 'ل' */}
                    <g
                      transform={`translate(507, 683) scale(${0.15 + 0.85 * s1WetSpread}) translate(-507, -683)`}
                      opacity={Math.min(1, s1ImpactPop)}
                    >
                      <path
                        d="M 358 618 Q 436 566 534 584 Q 634 602 646 686 Q 652 778 538 788 Q 412 796 346 728 Q 308 672 358 618 Z"
                        fill="url(#p1PuddleFilm)"
                      />
                      {/* Glossy liquid specular highlight arc */}
                      <path
                        d="M 392 630 Q 456 598 524 610"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={7}
                        strokeLinecap="round"
                        opacity={0.72}
                      />
                    </g>

                    {/* Scattered glossy water beads popping onto keys & screen */}
                    {SCREEN_WET_DROPS.map((d, i) => {
                      const pop = spring({
                        frame: Math.max(0, s1TouchLocal - d.delay),
                        fps,
                        config: { damping: 12, stiffness: 170, mass: 0.7 },
                      });
                      if (pop <= 0.02) return null;
                      return (
                        <g
                          key={`wd-${i}`}
                          transform={`translate(${d.x}, ${d.y}) scale(${pop})`}
                        >
                          <ellipse cx={3} cy={6} rx={d.r * 1.05} ry={d.r * 0.88} fill="#0F172A" opacity={0.22} />
                          <ellipse cx={0} cy={0} rx={d.r * 1.06} ry={d.r * 0.92} fill="url(#p1DropGrad)" fillOpacity={0.85} />
                          <ellipse cx={-d.r * 0.3} cy={-d.r * 0.28} rx={d.r * 0.3} ry={d.r * 0.16} fill="#FFFFFF" opacity={0.92} />
                        </g>
                      );
                    })}
                  </g>
                ) : null}

                {/* 6. SIMULTANEOUS PHANTOM TOUCH RINGS FIRING FAR FROM FINGERTIP (69f+) */}
                {s1GlitchActive > 0.05
                  ? PHANTOM_TARGETS.map((pt, i) => {
                      const pulse = (s1GlitchLocal * 0.085 + pt.phase) % 1;
                      const rad = 22 + pulse * 56;
                      const op = (1 - pulse) * s1GlitchActive;
                      return (
                        <g key={`pt-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
                          <circle cx={0} cy={0} r={rad} fill="none" stroke={pt.color} strokeWidth={5.5} opacity={op} />
                          <circle cx={0} cy={0} r={24} fill={pt.color} fillOpacity={0.22 * s1GlitchActive} stroke={pt.color} strokeWidth={4} opacity={0.92 * s1GlitchActive} />
                          <circle cx={19} cy={-19} r={6} fill={pt.color} opacity={s1GlitchActive} />
                          <circle cx={19} cy={-19} r={2.5} fill="#FFFFFF" opacity={s1GlitchActive} />
                        </g>
                      );
                    })
                  : null}

                {/* Subtle electric-water scan flicker during peak chaos */}
                {s1GlitchActive > 0.1 ? (
                  <g opacity={s1GlitchActive * 0.45}>
                    {[0, 1].map((band) => {
                      const by = 225 + ((band * 290 + Math.floor(s1GlitchLocal * 16)) % 560);
                      return (
                        <rect
                          key={`gl-${band}`}
                          x={244}
                          y={by}
                          width={424}
                          height={9 + band * 6}
                          fill={band === 0 ? '#FF4D6D' : '#22D3EE'}
                        />
                      );
                    })}
                  </g>
                ) : null}

                {/* Clean diagonal glass reflection sheen */}
                <polygon
                  points="220,270 460,114 540,114 220,340"
                  fill="#FFFFFF"
                  opacity={0.18}
                />
              </g>
            </g>

            {/* ---- RADIAL WATER SPLASH BURST AT EXACT IMPACT FRAME (27f) ---- */}
            {s1SplashOp > 0.01 ? (
              <g transform="translate(528, 690)" opacity={s1SplashOp}>
                <circle
                  cx={0}
                  cy={0}
                  r={22 + s1SplashProg * 124}
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth={7 * (1 - s1SplashProg * 0.65)}
                  opacity={0.92}
                />
                {SPLASH_DROPS.map((sd, i) => {
                  const rad = (sd.angle * Math.PI) / 180;
                  const dist = 22 + sd.dist * s1SplashProg;
                  return (
                    <g key={`spl-${i}`} transform={`translate(${Math.cos(rad) * dist}, ${Math.sin(rad) * dist})`}>
                      <circle cx={0} cy={0} r={sd.r * (1 - s1SplashProg * 0.35)} fill="#38BDF8" />
                      <circle cx={-2.5} cy={-2.5} r={sd.r * 0.3} fill="#FFFFFF" opacity={0.9} />
                    </g>
                  );
                })}
              </g>
            ) : null}

            {/* ---- STUDIO KURZGESAGT BORDERLESS ANATOMICAL WET HAND ---- */}
            <g
              transform={`translate(${interpolate(
                s1TouchApproach,
                [0, 1],
                [340, 0]
              )}, ${interpolate(s1TouchApproach, [0, 1], [175, 0])}) rotate(${
                Math.sin(Math.max(0, s1GlitchLocal) * 0.45) * 1.8 * s1GlitchActive
              } 525 692)`}
            >
              {/* Layer 1: Soft Ambient Cast Shadow of Hand onto Phone & Space */}
              <path
                d="M 526 706 C 556 664 660 618 756 576 L 916 544 L 1140 568 L 1140 894 L 876 854 C 794 824 756 762 738 708 L 626 746 C 578 762 512 746 526 706 Z"
                fill="#07051A"
                opacity={0.22 + s1TouchApproach * 0.22}
              />
              {/* Crisp tactile glass-contact pad shadow appearing right upon impact */}
              {s1TouchLocal >= 0 ? (
                <ellipse
                  cx={534}
                  cy={718}
                  rx={30}
                  ry={11}
                  fill="#0369A1"
                  opacity={0.34 * Math.min(1, s1ImpactPop)}
                  transform="rotate(-12 534 718)"
                />
              ) : null}

              {/* Layer 2: Anatomically Tucked Curled Fingers beneath Palm (warm cel-shaded depth) */}
              <path
                d="M 744 686 C 708 706 708 754 748 764 L 866 774 L 866 672 Z"
                fill="url(#p1SkinBackFinger)"
              />
              {/* Subtle finger separation shadow */}
              <path
                d="M 776 748 C 742 766 746 812 788 820 L 908 830 L 908 740 Z"
                fill="#9A3412"
              />
              {/* Soft highlight curve on curled middle finger */}
              <path
                d="M 730 716 Q 748 702 794 708"
                fill="none"
                stroke="#FB923C"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.45}
              />

              {/* Layer 3: Main Continuous Palm & Extended Index Finger (ZERO WHITE OUTLINE!) */}
              <path
                d="M 1140 546 L 912 522 C 856 516 804 526 750 554 L 548 648 C 512 665 504 708 532 726 C 556 742 592 736 634 720 L 758 672 C 776 734 812 802 886 832 L 1140 874 Z"
                fill="url(#p1SkinMain)"
              />

              {/* Clipped Interior Cel-Shading, Rim Light, Directional Stipple & Knuckles */}
              <g clipPath="url(#p1HandMainClip)">
                {/* Hue-shifted warm berry-coral cel-shadow plane along underside */}
                <path
                  d="M 520 712 C 562 716 628 696 764 644 C 796 720 842 786 920 818 L 1140 854 L 1140 900 L 500 900 Z"
                  fill="#C83E4D"
                  opacity={0.42}
                />
                {/* Soft peach rim highlight along upper ridge of index finger */}
                <path
                  d="M 554 654 L 754 562 C 804 538 852 528 906 532"
                  fill="none"
                  stroke="#FFE8D6"
                  strokeWidth={11}
                  strokeLinecap="round"
                  opacity={0.68}
                />
                {/* Directional Kurzgesagt stipple concentrated strictly along lower shadow edge */}
                <rect
                  x={500}
                  y={510}
                  width={650}
                  height={380}
                  fill="url(#p1StippleWarm)"
                  mask="url(#p1StippleMaskBottom)"
                  opacity={0.78}
                />
                {/* Subtle curved anatomical knuckle creases */}
                <path
                  d="M 654 614 Q 666 640 660 666 M 734 584 Q 748 614 742 644"
                  fill="none"
                  stroke="#A62B45"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={0.36}
                />
              </g>

              {/* Layer 4: Natural Tapered Thumb resting smoothly beside index knuckle */}
              <path
                d="M 902 536 C 852 522 790 524 748 548 C 724 562 728 588 756 596 C 794 606 846 602 894 612 C 928 618 946 596 936 566 C 930 548 918 540 902 536 Z"
                fill="url(#p1SkinThumb)"
              />
              {/* Soft anatomical crease tucked under thumb */}
              <path
                d="M 748 592 C 786 604 836 600 882 612"
                fill="none"
                stroke="#C2410C"
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={0.44}
              />
              {/* Delicate subtle thumbnail accent */}
              <path
                d="M 742 560 C 747 550 762 544 776 546 C 779 554 770 564 756 567 C 748 568 742 566 742 560 Z"
                fill="#FFF7ED"
                opacity={0.58}
              />

              {/* Layer 5: Crisp Natural Side-Profile Index Fingernail */}
              <path
                d="M 523 674 C 529 660 547 650 567 648 C 573 657 568 669 555 675 C 541 681 527 682 523 674 Z"
                fill="#FFEAD8"
              />
              <path
                d="M 533 666 Q 547 657 560 655"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinecap="round"
                opacity={0.85}
              />

              {/* Layer 6: Tailored Kurzgesagt Teal-Indigo Sleeve Cuff (borderless cel-shaded!) */}
              <path
                d="M 992 504 L 1150 518 L 1150 896 L 966 862 Z"
                fill="#0F766E"
              />
              {/* Cel-shadow lower half of sleeve */}
              <path
                d="M 980 714 L 1150 742 L 1150 896 L 966 862 Z"
                fill="#064E3B"
                opacity={0.55}
              />
              {/* Crisp luminous teal cuff accent band */}
              <path
                d="M 986 504 L 1018 507 L 994 867 L 962 862 Z"
                fill="#2DD4BF"
              />
              <path
                d="M 974 712 L 1006 717 L 994 867 L 962 862 Z"
                fill="#0D9488"
                opacity={0.55}
              />

              {/* Layer 7: Glistening Wet Sheen & Animated Dripping Water Beads on Finger */}
              {/* Translucent wet cyan sheen hugging fingertip pad */}
              <path
                d="M 520 704 C 534 730 572 734 612 720 C 584 720 550 716 520 704 Z"
                fill="#7DD3FC"
                opacity={0.78}
              />
              {/* Small glistening water droplets clinging to finger */}
              <circle cx={614} cy={622} r={12} fill="url(#p1DropGrad)" />
              <circle cx={610} cy={618} r={3.5} fill="#FFFFFF" opacity={0.95} />
              <circle cx={686} cy={592} r={9} fill="url(#p1DropGrad)" />
              <circle cx={683} cy={589} r={2.8} fill="#FFFFFF" opacity={0.95} />

              {/* Animated heavy teardrop hanging from fingertip BEFORE impact (0..27f), detaches into splash! */}
              {s1HangingDropOp > 0.02 ? (
                <g
                  transform={`translate(562, 728) scale(${1 / Math.sqrt(Math.max(0.65, s1HangingDropStretch))}, ${s1HangingDropStretch})`}
                  opacity={s1HangingDropOp}
                >
                  <path
                    d="M 0 0 C 12 20 18 32 18 44 A 18 18 0 1 1 -18 44 C -18 32 -12 20 0 0 Z"
                    fill="url(#p1DropGrad)"
                  />
                  <ellipse cx={-5} cy={40} rx={4.5} ry={7.5} fill="#FFFFFF" opacity={0.9} transform="rotate(-12 -5 40)" />
                </g>
              ) : null}
            </g>

            {/* Crisp Kurzgesagt geometric pop-bursts on wet touch & screen glitch beats */}
            <KurzgesagtPopBurst
              x={507}
              y={683}
              localFrame={s1TouchLocal}
              color="#38BDF8"
              secondaryColor="#FEF08A"
              radius={125}
              count={8}
            />
            <KurzgesagtPopBurst
              x={456}
              y={420}
              localFrame={s1GlitchLocal}
              color="#FF4D6D"
              secondaryColor="#FACC15"
              radius={170}
              count={10}
            />

            {/* Recurring Kurzgesagt Bird Mascot watching from lower-left — startled when screen glitches! */}
            <g transform={`translate(118, 796) scale(${0.75 + 0.25 * s1PhonePop})`}>
              {/* Cute flat floating cosmic cloud perch */}
              <rect x={-56} y={40} width={116} height={24} rx={12} fill="#312E81" />
              <rect x={-52} y={34} width={108} height={22} rx={11} fill="#4F46E5" />
              <KurzgesagtBird
                frame={frame}
                scale={0.86}
                mood={s1GlitchActive > 0.12 ? 'surprised' : 'happy'}
              />
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 2: KURZGESAGT SMARTPHONE CROSS-SECTION MYTH (150..300f)   */}
        {/* =============================================================== */}
        {s2Op > 0.01 ? (
          <g opacity={s2Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="crimson" theme="workshop" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.8} />

            {/* Authentic flat stepped concentric light halo behind cutaway */}
            <KurzgesagtSteppedHalo cx={540} cy={580} rx={475} color="#F59E0B" accentColor="#FB7185" opacity={0.92} />

            {/* Subtle rotating scientific rays behind cutaway */}
            <g transform="translate(540, 580)" opacity={0.11}>
              {Array.from({ length: 12 }, (_, i) => (
                <polygon
                  key={`s2ray-${i}`}
                  points="0,0 -28,-540 28,-540"
                  fill="#FDE047"
                  transform={`rotate(${i * 30 + s2Local * 0.2})`}
                />
              ))}
            </g>

            {/* ---- MAIN CAMERA GROUP (LEVEL HORIZONTAL CUTAWAY -> PUSH-IN -> IMPACT SHAKE -> EXIT) ---- */}
            {(() => {
              // Single unified vertical stroke (0..40px) locking fingertip, flexing cover glass,
              // fixed-length push-rod, orange button dome, and coil spring in 1:1 physical contact!
              const pressTravel = s2PressCycle * 40;
              const cx = 364;
              return (
                <g
                  transform={`translate(${540 + s2RecoilX}, ${610 + s2CamY}) rotate(${s2CamRot}) scale(${s2CamScale}) translate(-540, -610)`}
                >
                  {/* Soft ground cast shadow under horizontal smartphone cross-section */}
                  <ellipse
                    cx={540}
                    cy={892}
                    rx={430}
                    ry={24}
                    fill="#1C030D"
                    opacity={0.48 * (1 - s2ExitProg)}
                  />

                  {/* ---- 1. TRUE HORIZONTAL SIDE-PROFILE SMARTPHONE CROSS-SECTION ---- */}
                  <g>
                    {/* Subtle rear camera module bump on underside-left (instant side-view phone cue!) */}
                    <rect
                      x={156}
                      y={848}
                      width={134}
                      height={22}
                      rx={10}
                      fill="#191145"
                      opacity={1 - s2ExitProg * 0.85}
                    />
                    <rect
                      x={172}
                      y={862}
                      width={102}
                      height={6}
                      rx={3}
                      fill="#38BDF8"
                      opacity={0.65 * (1 - s2ExitProg * 0.85)}
                    />

                    {/* 3D stepped cerulean-indigo metallic chassis rim */}
                    <rect
                      x={96}
                      y={422}
                      width={888}
                      height={442}
                      rx={46}
                      fill="url(#p1PhoneEdge)"
                      opacity={1 - s2ExitProg * 0.85}
                    />

                    {/* Main flat stepped indigo smartphone cross-section body */}
                    <rect
                      x={96}
                      y={410}
                      width={888}
                      height={442}
                      rx={46}
                      fill="url(#p1PhoneBody)"
                      opacity={1 - s2ExitProg * 0.85}
                    />
                    <rect
                      x={96}
                      y={410}
                      width={888}
                      height={442}
                      rx={46}
                      fill="url(#p1StippleDark)"
                      mask="url(#p1StippleMaskBottom)"
                      opacity={0.7 * (1 - s2ExitProg * 0.85)}
                    />

                    {/* Clean side-profile antenna seam lines on left & right metallic frame walls */}
                    <rect x={96} y={482} width={16} height={10} rx={3} fill="#38BDF8" opacity={0.55 * (1 - s2ExitProg)} />
                    <rect x={968} y={482} width={16} height={10} rx={3} fill="#38BDF8" opacity={0.55 * (1 - s2ExitProg)} />
                    <rect x={96} y={766} width={16} height={10} rx={3} fill="#38BDF8" opacity={0.42 * (1 - s2ExitProg)} />
                    <rect x={968} y={766} width={16} height={10} rx={3} fill="#38BDF8" opacity={0.42 * (1 - s2ExitProg)} />

                    {/* Recessed Cutaway Cavity Wall */}
                    <rect
                      x={136}
                      y={444}
                      width={808}
                      height={376}
                      rx={28}
                      fill="#120B38"
                      opacity={1 - s2ExitProg}
                    />

                    {/* ---- INSIDE CUTAWAY CHAMBER: THE MECHANICAL PRESSURE MYTH ---- */}
                    <g clipPath="url(#p2CavityClip)" opacity={1 - s2ExitProg}>
                      {/* Subtle blueprint grid lines inside cutaway cavity */}
                      <g opacity={0.13}>
                        {Array.from({ length: 19 }, (_, i) => (
                          <line
                            key={`gx-${i}`}
                            x1={136 + i * 44}
                            y1={444}
                            x2={136 + i * 44}
                            y2={820}
                            stroke="#38BDF8"
                            strokeWidth={1.5}
                          />
                        ))}
                        {Array.from({ length: 9 }, (_, i) => (
                          <line
                            key={`gy-${i}`}
                            x1={136}
                            y1={444 + i * 44}
                            x2={944}
                            y2={444 + i * 44}
                            stroke="#38BDF8"
                            strokeWidth={1.5}
                          />
                        ))}
                      </g>
                      {/* Inner recessed top-lip cast shadow */}
                      <rect x={136} y={444} width={808} height={16} fill="#090424" opacity={0.68} />

                      {/* Mechanical Myth Assembly (tilts & dims cleanly on debunk, ejects on exit) */}
                      <g
                        opacity={s2MythDim}
                        transform={`translate(540, ${626 + s2ExitProg * 190}) rotate(${s2MythTilt}) translate(-540, -626)`}
                      >
                        {/* --- A. CURVED BRASS HYDRAULIC PIPE WITH FLANGES & PRESSURE PULSE --- */}
                        <g>
                          {/* Pipe cast shadow */}
                          <path
                            d="M 488 762 L 686 762 Q 742 762 742 706 L 742 686"
                            fill="none"
                            stroke="#090424"
                            strokeWidth={34}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.45}
                          />
                          {/* Outer bronze pipe casing */}
                          <path
                            d="M 484 756 L 682 756 Q 736 756 736 702 L 736 682"
                            fill="none"
                            stroke="#92400E"
                            strokeWidth={30}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {/* Main brass body */}
                          <path
                            d="M 484 756 L 682 756 Q 736 756 736 702 L 736 682"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth={20}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {/* Top luminous specular highlight */}
                          <path
                            d="M 484 750 L 680 750 Q 730 750 730 702 L 730 682"
                            fill="none"
                            stroke="#FEF08A"
                            strokeWidth={5.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.82}
                          />
                          {/* Animated luminous hydraulic pressure pulse racing into gauge! */}
                          {s2PressCycle > 0.12 ? (
                            <path
                              d="M 484 756 L 682 756 Q 736 756 736 702 L 736 682"
                              fill="none"
                              stroke="#FFFBEB"
                              strokeWidth={11}
                              strokeLinecap="round"
                              strokeDasharray="46 260"
                              strokeDashoffset={-s2PressLocal * 18}
                              opacity={0.9 * s2PressCycle}
                            />
                          ) : null}
                          {/* Metallic Hex Collar Flanges at both pipe joints */}
                          <rect x={486} y={732} width={22} height={48} rx={6} fill="#D97706" />
                          <rect x={490} y={736} width={8} height={40} rx={3} fill="#FEF08A" opacity={0.75} />
                          <rect x={712} y={692} width={48} height={20} rx={6} fill="#D97706" />
                          <rect x={716} y={695} width={40} height={6} rx={3} fill="#FEF08A" opacity={0.75} />
                        </g>

                        {/* --- B. HEAVY HYDRAULIC CYLINDER BASE --- */}
                        <g>
                          <rect x={232} y={720} width={264} height={74} rx={20} fill="url(#p2SteelBase)" />
                          {/* Top cel-shaded bevel edge (vibrant periwinkle) */}
                          <rect x={246} y={720} width={236} height={9} rx={4.5} fill="#818CF8" opacity={0.72} />
                          {/* Recessed glowing pressure fluid window */}
                          <rect x={302} y={742} width={124} height={30} rx={13} fill="#120933" />
                          <rect
                            x={306}
                            y={746}
                            width={22 + s2PressCycle * 94}
                            height={22}
                            rx={9}
                            fill={s2PressCycle > 0.7 ? '#FF4D6D' : '#FACC15'}
                          />
                          <rect
                            x={310}
                            y={749}
                            width={Math.max(10, 14 + s2PressCycle * 84)}
                            height={5.5}
                            rx={3}
                            fill="#FFFFFF"
                            opacity={0.55}
                          />
                          {/* Warm marigold corner rivets */}
                          <circle cx={264} cy={757} r={10.5} fill="#B45309" />
                          <circle cx={262} cy={755} r={6.5} fill="#FACC15" />
                          <circle cx={464} cy={757} r={10.5} fill="#B45309" />
                          <circle cx={462} cy={755} r={6.5} fill="#FACC15" />
                        </g>

                        {/* --- C. HELICAL COIL SPRING + FIXED-LENGTH ACTUATOR ROD + PLUNGER (1:1 LOCK!) --- */}
                        {(() => {
                          const topY = 556 + pressTravel;
                          const botY = 720;
                          const turns = 4;
                          const step = (botY - topY) / turns;
                          const halfW = 68 * (1 + s2PressCycle * 0.09);
                          return (
                            <g>
                              {/* Pass 1: Deep Indigo Back Helix Coils */}
                              {Array.from({ length: turns }, (_, i) => {
                                const y1 = topY + i * step + step * 0.45;
                                const y2 = topY + (i + 1) * step;
                                return (
                                  <path
                                    key={`back-coil-${i}`}
                                    d={`M ${cx - halfW} ${y1} L ${cx + halfW} ${y2}`}
                                    fill="none"
                                    stroke="#3730A3"
                                    strokeWidth={20}
                                    strokeLinecap="round"
                                  />
                                );
                              })}

                              {/* Pass 2: Center Telescoping Cobalt Guide Rod */}
                              <rect x={cx - 14} y={topY - 12} width={28} height={botY - topY + 20} fill="#4F46E5" />
                              <rect x={cx - 9} y={topY - 12} width={8} height={botY - topY + 20} fill="#A5B4FC" opacity={0.82} />

                              {/* Pass 3: Bright Periwinkle Front Helix Coils (pure flat stepped shading) */}
                              {Array.from({ length: turns }, (_, i) => {
                                const y1 = topY + i * step;
                                const y2 = topY + i * step + step * 0.5;
                                return (
                                  <g key={`front-coil-${i}`}>
                                    <path
                                      d={`M ${cx + halfW} ${y1 + 3} L ${cx - halfW} ${y2 + 3}`}
                                      fill="none"
                                      stroke="#4F46E5"
                                      strokeWidth={22}
                                      strokeLinecap="round"
                                    />
                                    <path
                                      d={`M ${cx + halfW} ${y1} L ${cx - halfW} ${y2}`}
                                      fill="none"
                                      stroke="#C7D2FE"
                                      strokeWidth={18}
                                      strokeLinecap="round"
                                    />
                                    <path
                                      d={`M ${cx + halfW - 6} ${y1 - 3} L ${cx - halfW + 6} ${y2 - 3}`}
                                      fill="none"
                                      stroke="#FFFFFF"
                                      strokeWidth={5.5}
                                      strokeLinecap="round"
                                      opacity={0.9}
                                    />
                                  </g>
                                );
                              })}

                              {/* --- D. RIGID FIXED-LENGTH PUSH-ROD + MECHANICAL BUTTON PLUNGER (MOVES 1:1 WITH GLASS!) --- */}
                              <g transform={`translate(0, ${pressTravel})`}>
                                {/* Fixed-length cobalt actuator push-rod seated flush under OLED glass */}
                                <rect x={cx - 48} y={436} width={96} height={14} rx={6} fill="#6366F1" />
                                <rect x={cx - 26} y={442} width={52} height={38} rx={8} fill="#4338CA" />
                                <rect x={cx - 17} y={444} width={13} height={34} rx={5} fill="#C7D2FE" opacity={0.82} />
                                {s2PressCycle > 0.18 ? (
                                  <path
                                    d={`M ${cx - 10} 454 L ${cx} 465 L ${cx + 10} 454`}
                                    fill="none"
                                    stroke="#FDE047"
                                    strokeWidth={4.5}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    opacity={s2PressCycle}
                                  />
                                ) : null}

                                {/* Lower berry-crimson plunger collar */}
                                <rect x={242} y={530} width={244} height={30} rx={13} fill="#9F1239" />
                                <rect x={250} y={530} width={228} height={8} rx={4} fill="#FB7130" />
                                {/* Domed chunky coral-orange button cap */}
                                <path
                                  d="M 258 534 L 258 498 Q 258 470 364 470 Q 470 470 470 498 L 470 534 Z"
                                  fill="url(#p1ButtonCap)"
                                />
                                <path
                                  d="M 258 534 L 258 498 Q 258 470 364 470 Q 470 470 470 498 L 470 534 Z"
                                  fill="url(#p1StippleWarm)"
                                  mask="url(#p1StippleMaskBottom)"
                                  opacity={0.75}
                                />
                                {/* Top bronze socket ring receiving the fixed push-rod */}
                                <rect x={326} y={468} width={76} height={12} rx={6} fill="#9A3412" />
                                {/* Soft bottom shade lip on dome */}
                                <rect x={258} y={522} width={212} height={12} fill="#9A3412" opacity={0.35} />
                                {/* Crisp top curved specular gleam */}
                                <path
                                  d="M 286 496 Q 314 482 396 482"
                                  fill="none"
                                  stroke="#FFF7ED"
                                  strokeWidth={8.5}
                                  strokeLinecap="round"
                                  opacity={0.85}
                                />
                              </g>
                            </g>
                          );
                        })()}

                        {/* --- E. COLLECTIBLE BORDERLESS ANALOG PRESSURE GAUGE --- */}
                        <g transform="translate(736, 584)">
                          {/* Brass Over-Pressure Relief Valve Nub (upper-right) */}
                          <g transform="rotate(42)">
                            <rect x={-15} y={-144} width={30} height={24} rx={6} fill="#B45309" />
                            <rect x={-20} y={-152} width={40} height={13} rx={5} fill="#F59E0B" />
                          </g>

                          {/* Soft drop shadow beneath gauge housing */}
                          <circle cx={6} cy={10} r={126} fill="#090424" opacity={0.55} />
                          {/* Borderless 3D Stepped Brass Housing */}
                          <circle cx={0} cy={0} r={124} fill="url(#p2BrassRing)" />
                          <circle cx={0} cy={0} r={108} fill="#1E1B4B" />
                          <circle cx={0} cy={0} r={100} fill="#0F0933" />

                          {/* Tri-Color Segmented Gauge Arc */}
                          <path d="M -78 44 A 88 88 0 0 1 -25 -84" fill="none" stroke="#2DD4BF" strokeWidth={16} strokeLinecap="round" />
                          <path d="M -12 -86 A 88 88 0 0 1 56 -68" fill="none" stroke="#FACC15" strokeWidth={16} strokeLinecap="round" />
                          <path d="M 66 -58 A 88 88 0 0 1 78 44" fill="none" stroke="#FF4D6D" strokeWidth={16} strokeLinecap="round" />

                          {/* Crisp Radial Tick Marks */}
                          {Array.from({ length: 9 }, (_, i) => {
                            const ang = (-210 + i * 30) * (Math.PI / 180);
                            return (
                              <line
                                key={`s2tick-${i}`}
                                x1={Math.cos(ang) * 66}
                                y1={Math.sin(ang) * 66}
                                x2={Math.cos(ang) * 77}
                                y2={Math.sin(ang) * 77}
                                stroke="#E0E7FF"
                                strokeWidth={3.5}
                                strokeLinecap="round"
                              />
                            );
                          })}

                          {/* Clean Persian & PSI Dial Typography */}
                          <text
                            x={0}
                            y={48}
                            textAnchor="middle"
                            fill="#FDE68A"
                            fontSize={25}
                            fontWeight={900}
                            fontFamily="Vazirmatn, sans-serif"
                            direction="rtl"
                          >
                            فشار
                          </text>
                          <text
                            x={0}
                            y={74}
                            textAnchor="middle"
                            fill="#A5B4FC"
                            fontSize={18}
                            fontWeight={800}
                            fontFamily="Vazirmatn, sans-serif"
                            direction="ltr"
                            unicodeBidi="isolate"
                          >
                            PSI
                          </text>

                          {/* Dynamic Needle (spikes to redline with jitter, drops dead to zero on debunk!) */}
                          <g transform={`rotate(${s2NeedleAngle})`}>
                            <polygon points="-7.5,16 7.5,16 2.5,-78 -2.5,-78" fill="#FF4D6D" />
                            <polygon points="0,16 7.5,16 2.5,-78 0,-78" fill="#BE123C" opacity={0.45} />
                            <circle cx={0} cy={0} r={16} fill="#F59E0B" />
                            <circle cx={-3} cy={-3} r={6.5} fill="#FEF08A" />
                          </g>

                          {/* Curved Glass Reflection Arc */}
                          <path
                            d="M -70 -50 A 86 86 0 0 1 32 -78"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth={6.5}
                            strokeLinecap="round"
                            opacity={0.22}
                          />
                        </g>
                      </g>
                    </g>

                    {/* ---- 2. HORIZONTAL SMARTPHONE COVER GLASS SLAB (1:1 FLEX MATCHING FINGER & ROD!) ---- */}
                    {(() => {
                      // Quadratic bezier midpoint at t=0.5 is y0 + 0.5 * ctrlOffset -> ctrlOffset = pressTravel * 2
                      const ctrlOffset = pressTravel * 2;
                      return (
                        <g>
                          {/* Thin glowing cyan OLED display strip directly beneath cover glass */}
                          <path
                            d={`M 134 424 L 224 424 Q ${cx} ${424 + ctrlOffset} 504 424 L 946 424 L 946 438 L 504 438 Q ${cx} ${438 + ctrlOffset} 224 438 L 134 438 Z`}
                            fill="#0EA5E9"
                          />
                          {/* Flat stepped Cover Glass Slab flush on top of horizontal smartphone body */}
                          <path
                            d={`M 134 396 L 224 396 Q ${cx} ${396 + ctrlOffset} 504 396 L 946 396 Q 964 396 964 410 L 964 416 Q 964 426 946 426 L 504 426 Q ${cx} ${426 + ctrlOffset} 224 426 L 134 426 Q 116 426 116 416 L 116 410 Q 116 396 134 396 Z`}
                            fill="url(#p2GlassBar)"
                          />
                          {/* Bright white glass top rim specular gleam */}
                          <path
                            d={`M 142 403 L 224 403 Q ${cx} ${403 + ctrlOffset} 504 403 L 938 403`}
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth={4.5}
                            strokeLinecap="round"
                            opacity={0.86}
                          />
                          {/* Tactile golden pressure ripple centered right under fingertip contact */}
                          {s2PressCycle > 0.15 ? (
                            <ellipse
                              cx={cx}
                              cy={398 + pressTravel}
                              rx={38 + s2PressCycle * 58}
                              ry={9 + s2PressCycle * 5}
                              fill="none"
                              stroke="#FDE047"
                              strokeWidth={4}
                              opacity={0.85 * s2PressCycle}
                            />
                          ) : null}
                        </g>
                      );
                    })()}

                    {/* Unclipped Kurzgesagt Steam Puffs rising playfully above gauge valve at redline! */}
                    {s2PressCycle > 0.72 && s2CrossLocal < 0 ? (
                      <g transform="translate(836, 466)">
                        {GAUGE_STEAM_PUFFS.map((puff, idx) => {
                          const pPhase = ((s2PressLocal + puff.delay) % 24) / 24;
                          const px = puff.dx * pPhase;
                          const py = puff.dy * pPhase;
                          const pr = puff.r * (0.45 + pPhase * 0.9);
                          const pop = interpolate(pPhase, [0, 0.22, 1], [0, 0.95, 0], clamp);
                          return (
                            <g key={`puff-${idx}`} opacity={pop}>
                              <circle cx={px} cy={py} r={pr} fill="#FFF7ED" />
                              <circle cx={px - pr * 0.48} cy={py + pr * 0.24} r={pr * 0.68} fill="#FEF3C7" />
                              <circle cx={px + pr * 0.36} cy={py + pr * 0.18} r={pr * 0.52} fill="#FFFFFF" opacity={0.85} />
                            </g>
                          );
                        })}
                      </g>
                    ) : null}
                  </g>

                  {/* ---- 3. VERTICAL-PRESSING KURZGESAGT HAND (EXACT 1:1 CONTACT AT (364, 396 + pressTravel)!) ---- */}
                  {(() => {
                    const handX =
                      interpolate(s2FingerApproach, [0, 1], [-86, 0]) -
                      s2FingerRecoil * 140;
                    const handY =
                      interpolate(s2FingerApproach, [0, 1], [-220, 0]) +
                      pressTravel -
                      s2FingerRecoil * 220;
                    const handOp = 1 - s2FingerRecoil * 0.95;
                    if (handOp <= 0.02) return null;
                    return (
                      <g transform={`translate(${handX}, ${handY})`} opacity={handOp}>
                        {/* Crisp contact shadow sitting flush under fingertip pad on glass */}
                        <ellipse
                          cx={364}
                          cy={398}
                          rx={38 + s2PressCycle * 10}
                          ry={8}
                          fill="#0C0728"
                          opacity={0.28 + s2PressCycle * 0.22}
                        />

                        {/* Layer 1: Anatomically Tucked Curled Fingers beneath Palm (well clear of glass!) */}
                        <path
                          d="M 244 176 C 288 196 286 242 246 254 L 154 242 L 154 166 Z"
                          fill="url(#p1SkinBackFinger)"
                        />
                        <path
                          d="M 218 222 C 254 240 248 278 210 286 L 122 272 L 122 214 Z"
                          fill="#9F1239"
                          opacity={0.78}
                        />
                        <path
                          d="M 260 206 Q 242 192 204 196"
                          fill="none"
                          stroke="#FFBC85"
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          opacity={0.45}
                        />

                        {/* Layer 2: Continuous Borderless Palm & Steeply Downward-Angled Index Finger */}
                        <path
                          d="M -90 -30 L 112 22 C 184 40 246 72 288 134 L 386 336 C 398 364 388 396 364 396 C 340 396 322 378 310 348 L 234 188 C 194 218 136 226 68 208 L -110 158 Z"
                          fill="url(#p1SkinMain)"
                        />

                        {/* Clipped Interior Cel-Shading, Peach Rim Light, Directional Stipple & Knuckles */}
                        <g clipPath="url(#p2HandLeftClip)">
                          {/* Warm berry-coral underside shadow plane */}
                          <path
                            d="M -110 118 L 76 172 C 138 188 192 180 232 152 L 324 342 C 338 372 356 382 384 374 L 398 412 L -110 260 Z"
                            fill="#C83E4D"
                            opacity={0.42}
                          />
                          {/* Soft peach upper rim highlight along index finger */}
                          <path
                            d="M 18 14 L 112 36 C 176 52 232 82 274 140 L 368 334"
                            fill="none"
                            stroke="#FFE8D6"
                            strokeWidth={11}
                            strokeLinecap="round"
                            opacity={0.68}
                          />
                          {/* Directional Kurzgesagt warm stipple concentrated along bottom shadow */}
                          <rect
                            x={-110}
                            y={-40}
                            width={520}
                            height={450}
                            fill="url(#p1StippleWarm)"
                            mask="url(#p1StippleMaskBottom)"
                            opacity={0.76}
                          />
                          {/* Subtle curved anatomical knuckle creases */}
                          <path
                            d="M 326 244 Q 302 254 284 268 M 288 174 Q 264 186 248 202"
                            fill="none"
                            stroke="#A62B45"
                            strokeWidth={3.5}
                            strokeLinecap="round"
                            opacity={0.38}
                          />
                        </g>

                        {/* Layer 3: Natural Tapered Thumb resting smoothly beside index knuckle */}
                        <path
                          d="M 118 76 C 166 78 214 102 236 138 C 248 158 232 184 206 180 C 172 174 134 152 94 144 C 66 138 60 110 78 88 C 90 74 104 75 118 76 Z"
                          fill="url(#p1SkinThumb)"
                        />
                        <path
                          d="M 210 176 C 176 172 138 152 100 144"
                          fill="none"
                          stroke="#A62B45"
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          opacity={0.42}
                        />
                        <path
                          d="M 232 146 C 230 136 220 126 208 126 C 202 132 206 144 216 150 C 224 154 232 154 232 146 Z"
                          fill="#FFEAD8"
                          opacity={0.6}
                        />

                        {/* Layer 4: Crisp Side-Profile Index Fingernail on upper-right edge of fingertip */}
                        <path
                          d="M 374 330 C 388 338 392 356 384 368 C 374 370 364 358 358 344 C 356 334 364 324 374 330 Z"
                          fill="#FFEAD8"
                        />
                        <path
                          d="M 374 338 Q 382 348 380 360"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={3}
                          strokeLinecap="round"
                          opacity={0.85}
                        />

                        {/* Layer 5: Matching Borderless Kurzgesagt Teal Sleeve Cuff angled off upper-left */}
                        <path d="M -160 -74 L 18 -24 L -32 198 L -160 162 Z" fill="#0F766E" />
                        <path d="M -160 52 L -6 96 L -32 198 L -160 162 Z" fill="#064E3B" opacity={0.55} />
                        <path d="M -2 -30 L 28 -21 L -22 201 L -52 192 Z" fill="#2DD4BF" />
                        <path d="M -26 90 L 4 99 L -22 201 L -52 192 Z" fill="#0D9488" opacity={0.55} />

                        {/* Vertical Downward Force Chevrons reinforcing crisp perpendicular press direction */}
                        {s2PressCycle > 0.15 ? (
                          <g opacity={s2PressCycle * 0.92}>
                            <path
                              d="M 418 308 L 434 324 L 450 308"
                              fill="none"
                              stroke="#FDE047"
                              strokeWidth={6}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M 418 332 L 434 348 L 450 332"
                              fill="none"
                              stroke="#FACC15"
                              strokeWidth={6}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        ) : null}
                      </g>
                    );
                  })()}

              {/* ---- 4. DYNAMIC DEBUNK: FLYING BOLTS + BORDERLESS 3D CORAL X (231f+) ---- */}
              {s2CrossLocal >= 0 ? (
                <g
                  transform={`translate(540, ${626 + s2ExitProg * 210})`}
                  opacity={1 - s2ExitProg}
                >
                  {/* Expanding golden shockwave ring */}
                  <circle
                    cx={0}
                    cy={0}
                    r={64 + s2ShockProg * 365}
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth={14 * (1 - s2ShockProg)}
                    opacity={1 - s2ShockProg}
                  />

                  {/* Geometric Kurzgesagt Starburst Shards */}
                  {MYTH_SHARDS.map((sh, i) => {
                    const d = 84 + sh.dist * s2ShockProg;
                    const sx = Math.cos(sh.angle) * d;
                    const sy = Math.sin(sh.angle) * d;
                    const op = interpolate(s2ShockProg, [0, 0.25, 1], [0, 1, 0], clamp);
                    return (
                      <rect
                        key={`sh-${i}`}
                        x={sx - sh.size / 2}
                        y={sy - sh.size / 2}
                        width={sh.size}
                        height={sh.size * 0.48}
                        rx={6}
                        fill={sh.color}
                        opacity={op}
                        transform={`rotate(${(sh.angle * 180) / Math.PI} ${sx} ${sy})`}
                      />
                    );
                  })}

                  {/* Flying Miniature Cel-Shaded Bolts & Hex Nuts popping loose! */}
                  {MYTH_FLYING_BOLTS.map((b, i) => {
                    const t = Math.min(1.4, s2CrossLocal / 24);
                    const bx = b.sx + b.vx * t;
                    const by = b.sy + b.vy * t + 310 * t * t;
                    const bOp = interpolate(s2CrossLocal, [0, 3, 30, 46], [0, 1, 1, 0], clamp);
                    if (bOp <= 0.01) return null;
                    return (
                      <g
                        key={`bolt-${i}`}
                        transform={`translate(${bx}, ${by}) rotate(${b.rot * t})`}
                        opacity={bOp}
                      >
                        {b.type === 'hex' ? (
                          <g>
                            <polygon
                              points={`${-b.size},0 ${-b.size * 0.5},${-b.size * 0.86} ${b.size * 0.5},${-b.size * 0.86} ${b.size},0 ${b.size * 0.5},${b.size * 0.86} ${-b.size * 0.5},${b.size * 0.86}`}
                              fill="#E0E7FF"
                            />
                            <circle cx={0} cy={0} r={b.size * 0.42} fill="#1E1B4B" />
                          </g>
                        ) : (
                          <g>
                            <rect x={-b.size * 0.35} y={-b.size * 0.9} width={b.size * 0.7} height={b.size * 1.8} rx={4} fill="#C7D2FE" />
                            <rect x={-b.size * 0.8} y={-b.size * 1.05} width={b.size * 1.6} height={b.size * 0.65} rx={4} fill="#F59E0B" />
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Sculpted Borderless 3D Cel-Shaded Coral X (ZERO white sticker outline!) */}
                  <g transform={`scale(${s2CrossSpring})`}>
                    {/* Soft ambient drop shadow */}
                    <g transform="translate(12, 18)" opacity={0.48}>
                      <rect x={-218} y={-30} width={436} height={60} rx={30} fill="#2A0412" transform="rotate(45)" />
                      <rect x={-218} y={-30} width={436} height={60} rx={30} fill="#2A0412" transform="rotate(-45)" />
                    </g>
                    {/* 3D dark crimson depth extrusion */}
                    <g transform="translate(7, 11)">
                      <rect x={-218} y={-30} width={436} height={60} rx={30} fill="#881337" transform="rotate(45)" />
                      <rect x={-218} y={-30} width={436} height={60} rx={30} fill="#881337" transform="rotate(-45)" />
                    </g>
                    {/* Main vibrant coral-rose bars */}
                    <rect x={-218} y={-30} width={436} height={60} rx={30} fill="url(#p1CrossGrad)" transform="rotate(45)" />
                    <rect x={-218} y={-30} width={436} height={60} rx={30} fill="url(#p1CrossGrad)" transform="rotate(-45)" />
                    {/* Subtle crisp upper specular rim highlights along the sculpted arms */}
                    <line
                      x1={-128}
                      y1={-136}
                      x2={120}
                      y2={112}
                      stroke="#FFE4E6"
                      strokeWidth={7}
                      strokeLinecap="round"
                      opacity={0.72}
                    />
                    <line
                      x1={128}
                      y1={-136}
                      x2={-120}
                      y2={112}
                      stroke="#FFE4E6"
                      strokeWidth={7}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                  </g>
                  <KurzgesagtPopBurst
                    x={0}
                    y={0}
                    localFrame={s2CrossLocal}
                    color="#FACC15"
                    secondaryColor="#FFE4E6"
                    radius={240}
                    count={12}
                    duration={22}
                  />
                </g>
              ) : null}
                </g>
              );
            })()}
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 3: 3-ACT KURZGESAGT EXPLODED PHONE + DIAMOND ITO FIELD    */}
        {/* =============================================================== */}
        {s3Op > 0.01 ? (
          <g opacity={s3Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="cyan" theme="quantum" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet opacity={0.9} />

            {/* Central quantum flat stepped concentric energy halo */}
            <KurzgesagtSteppedHalo
              cx={540}
              cy={550}
              rx={445 + s3PulseActive * 75}
              ry={330 + s3PulseActive * 60}
              color="#38BDF8"
              accentColor="#FACC15"
              opacity={0.95}
            />
            <KurzgesagtPopBurst
              x={540}
              y={545}
              localFrame={s3PulseLocal}
              color="#22D3EE"
              secondaryColor="#FACC15"
              radius={220}
              count={10}
            />

            {/* Subtle scientific orbital rings in deep space */}
            <g transform={`translate(540, 550) rotate(${s3Local * 0.22})`} opacity={0.18 + s3PulseActive * 0.14}>
              <circle cx={0} cy={0} r={420} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="16 20" />
              <circle cx={0} cy={0} r={485} fill="none" stroke="#FACC15" strokeWidth={2} strokeDasharray="6 24" />
            </g>

            {/* ---- MAIN CAMERA GROUP (SEALED -> EXPLODED PEEL -> MACRO FIELD PUSH-IN) ---- */}
            <g
              transform={`translate(540, ${545 + s3CamY}) scale(${s3CamScale}) translate(-540, -545)`}
            >
              {/* ---- LAYER 1 (BOTTOM): SOLID BORDERLESS 3D EXTRUDED SMARTPHONE ---- */}
              {(() => {
                const yBot = 585 + s3PeelProg * 185;
                const sc = 1.02;
                const pTopLeft = isoPhonePt(-0.5, -0.5, 540, yBot, sc);
                const pTopRight = isoPhonePt(0.5, -0.5, 540, yBot, sc);
                const pBottomRight = isoPhonePt(0.5, 0.5, 540, yBot, sc);
                const pBottomLeft = isoPhonePt(-0.5, 0.5, 540, yBot, sc);
                const cam = isoPhonePt(0.0, -0.4, 540, yBot, sc);
                const home = isoPhonePt(0.0, 0.42, 540, yBot, sc);
                const chassisDim = 1 - s3FocusZoom * 0.35;
                return (
                  <g opacity={chassisDim}>
                    {/* Soft ambient floating shadow */}
                    <path
                      d={isoRoundedPhonePath(540, yBot + 72, sc * 0.96, 0.12)}
                      fill="#021526"
                      opacity={0.52}
                    />
                    {/* TRUE SOLID 3D Rounded Extruded Side Skirt (ZERO sharp corner tabs!) */}
                    {[34, 28, 22, 16, 10, 4].map((d) => (
                      <path
                        key={`s3-skirt-${d}`}
                        d={isoRoundedPhonePath(540, yBot + d, sc, 0.12)}
                        fill={d === 34 ? '#072245' : 'url(#p3ChassisSkirt)'}
                      />
                    ))}
                    {/* Main top chassis slab (borderless!) */}
                    <path
                      d={isoRoundedPhonePath(540, yBot, sc, 0.12)}
                      fill="url(#p1PhoneBody)"
                    />
                    <path
                      d={isoRoundedPhonePath(540, yBot, sc, 0.12)}
                      fill="url(#p1StippleDark)"
                      mask="url(#p1StippleMaskDiag)"
                      opacity={0.68}
                    />
                    {/* Crisp cyan machined edge gleam cleanly inset inside rounded front-bottom bezels */}
                    {(() => {
                      const gL1 = isoPhonePt(-0.485, -0.34, 540, yBot + 2, sc);
                      const gL2 = isoPhonePt(-0.485, 0.34, 540, yBot + 2, sc);
                      const gB1 = isoPhonePt(-0.34, 0.485, 540, yBot + 2, sc);
                      const gB2 = isoPhonePt(0.34, 0.485, 540, yBot + 2, sc);
                      return (
                        <g opacity={0.55}>
                          <line
                            x1={gL1.x}
                            y1={gL1.y}
                            x2={gL2.x}
                            y2={gL2.y}
                            stroke="#7DD3FC"
                            strokeWidth={3.5}
                            strokeLinecap="round"
                          />
                          <line
                            x1={gB1.x}
                            y1={gB1.y}
                            x2={gB2.x}
                            y2={gB2.y}
                            stroke="#7DD3FC"
                            strokeWidth={3.5}
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })()}

                    {/* Inner Luminous OLED Display Area */}
                    <path
                      d={isoRoundedPhonePath(540, yBot, sc * 0.91, 0.09)}
                      fill="url(#p3OledFace)"
                    />
                    {/* Bright Borderless Kurzgesagt App Icons & Notification Widget on OLED */}
                    {(() => {
                      const widget = isoPhonePt(0, -0.25, 540, yBot, sc * 0.88);
                      return (
                        <path
                          d={isoRoundedPhonePath(widget.x, widget.y, 0.28, 0.2)}
                          fill="#0EA5E9"
                          opacity={0.52}
                        />
                      );
                    })()}
                    {[
                      { u: -0.24, v: -0.02, c: '#2DD4BF' },
                      { u: 0.0, v: -0.02, c: '#FACC15' },
                      { u: 0.24, v: -0.02, c: '#FB7185' },
                      { u: -0.24, v: 0.18, c: '#818CF8' },
                      { u: 0.0, v: 0.18, c: '#38BDF8' },
                      { u: 0.24, v: 0.18, c: '#34D399' },
                    ].map((ic, idx) => {
                      const pt = isoPhonePt(ic.u, ic.v, 540, yBot, sc * 0.88);
                      return (
                        <path
                          key={`ph-ic-${idx}`}
                          d={isoRoundedPhonePath(pt.x, pt.y, 0.145, 0.26)}
                          fill={ic.c}
                          opacity={0.82}
                        />
                      );
                    })}
                    {/* Dynamic Island & Home Gesture Bar */}
                    <ellipse
                      cx={cam.x}
                      cy={cam.y}
                      rx={22}
                      ry={8.5}
                      fill="#020617"
                      transform={`rotate(25 ${cam.x} ${cam.y})`}
                    />
                    <line
                      x1={home.x - 32}
                      y1={home.y - 15}
                      x2={home.x + 32}
                      y2={home.y + 15}
                      stroke="#7DD3FC"
                      strokeWidth={5}
                      strokeLinecap="round"
                      opacity={0.82}
                    />

                    {/* Clean dashed explosion guide hairlines connecting separated layers */}
                    {s3PeelProg > 0.06
                      ? [pTopLeft, pTopRight, pBottomLeft, pBottomRight].map((corner, i) => (
                          <line
                            key={`g-c-${i}`}
                            x1={corner.x}
                            y1={corner.y}
                            x2={corner.x}
                            y2={corner.y - s3PeelProg * 440}
                            stroke="#7DD3FC"
                            strokeWidth={2}
                            strokeDasharray="6 10"
                            opacity={s3PeelProg * 0.35 * (1 - s3FocusZoom * 0.6)}
                          />
                        ))
                      : null}
                  </g>
                );
              })()}

              {/* ---- LAYER 2 (MIDDLE): DIAMOND-PAD CAPACITIVE ITO MATRIX + 3D ELECTRIC FIELD ---- */}
              {s3MidRevealProg > 0.02 ? (
                (() => {
                  const yMid = 576 - s3MidRevealProg * 36;
                  const sc = 0.96;
                  const cols = 4;
                  const rows = 5;
                  return (
                    <g opacity={Math.min(1, s3MidRevealProg * 1.4)}>
                      {/* Translucent borderless ITO substrate slab with subtle edge thickness */}
                      <path
                        d={isoRoundedPhonePath(540, yMid + 10, sc, 0.11)}
                        fill="#082F49"
                        fillOpacity={0.76}
                      />
                      <path
                        d={isoRoundedPhonePath(540, yMid, sc, 0.11)}
                        fill="#0C4A6E"
                        fillOpacity={0.68}
                      />
                      <path
                        d={isoRoundedPhonePath(540, yMid, sc, 0.11)}
                        fill="url(#p1StippleCyan)"
                        mask="url(#p1StippleMaskDiag)"
                        opacity={0.68}
                      />

                      {/* Sleek Gold (TX) & Cyan (RX) interconnecting bus lines */}
                      {Array.from({ length: cols }, (_, c) => {
                        const u = (c + 0.5) / cols - 0.5;
                        const a = isoPhonePt(u, -0.44, 540, yMid, sc * 0.91);
                        const b = isoPhonePt(u, 0.44, 540, yMid, sc * 0.91);
                        return (
                          <line
                            key={`mx-u-${c}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke="#FACC15"
                            strokeWidth={3}
                            opacity={0.45 + s3PulseActive * 0.4}
                          />
                        );
                      })}
                      {Array.from({ length: rows }, (_, r) => {
                        const v = (r + 0.5) / rows - 0.5;
                        const a = isoPhonePt(-0.44, v, 540, yMid, sc * 0.91);
                        const b = isoPhonePt(0.44, v, 540, yMid, sc * 0.91);
                        return (
                          <line
                            key={`mx-v-${r}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke="#22D3EE"
                            strokeWidth={3}
                            opacity={0.45 + s3PulseActive * 0.4}
                          />
                        );
                      })}

                      {/* REAL INTERLOCKING DIAMOND ITO ELECTRODE PADS (+ Gold / - Cyan) */}
                      {Array.from({ length: cols }, (_, c) =>
                        Array.from({ length: rows }, (_, r) => {
                          const u = (c + 0.5) / cols - 0.5;
                          const v = (r + 0.5) / rows - 0.5;
                          const isGold = (r + c) % 2 === 0;
                          const diagNorm = (c / (cols - 1) + r / (rows - 1)) / 2;
                          const scanned = interpolate(
                            s3ScanProg - diagNorm,
                            [-0.12, 0.14],
                            [0, 1],
                            clamp
                          );
                          const wave =
                            0.5 + 0.5 * Math.sin(s3Local * 0.14 - (r + c) * 0.65);
                          const dSize = 0.068;
                          const pN = isoPhonePt(u, v - dSize, 540, yMid, sc * 0.91);
                          const pE = isoPhonePt(u + dSize, v, 540, yMid, sc * 0.91);
                          const pS = isoPhonePt(u, v + dSize, 540, yMid, sc * 0.91);
                          const pW = isoPhonePt(u - dSize, v, 540, yMid, sc * 0.91);
                          const pt = isoPhonePt(u, v, 540, yMid, sc * 0.91);

                          return (
                            <g key={`dia-${c}-${r}`}>
                              {/* Soft electrode energy halo when scanned & awake */}
                              {scanned > 0.05 ? (
                                <ellipse
                                  cx={pt.x}
                                  cy={pt.y}
                                  rx={24 + wave * 6}
                                  ry={12 + wave * 3}
                                  fill={isGold ? '#FACC15' : '#22D3EE'}
                                  opacity={0.28 * scanned}
                                />
                              ) : null}
                              {/* Solid borderless isometric diamond pad */}
                              <polygon
                                points={`${pN.x},${pN.y} ${pE.x},${pE.y} ${pS.x},${pS.y} ${pW.x},${pW.y}`}
                                fill={isGold ? '#F59E0B' : '#0EA5E9'}
                                opacity={0.72 + scanned * 0.28}
                              />
                              {/* Luminous inner diamond core */}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={5.5 + scanned * 2.5 * wave}
                                fill={isGold ? '#FEF08A' : '#A5F3FC'}
                              />
                            </g>
                          );
                        })
                      )}

                      {/* Diagonal Quantum Scanner Beam awakening the electric field (414..448f) */}
                      {s3PulseLocal >= 0 && s3PulseLocal <= 36 ? (
                        (() => {
                          const vScan = interpolate(s3ScanProg, [0, 1], [-0.48, 0.48], clamp);
                          const a = isoPhonePt(-0.48, vScan, 540, yMid, sc);
                          const b = isoPhonePt(0.48, vScan, 540, yMid, sc);
                          const scanOp = interpolate(s3PulseLocal, [0, 6, 28, 36], [0, 0.95, 0.85, 0], clamp);
                          return (
                            <g opacity={scanOp}>
                              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22D3EE" strokeWidth={24} strokeLinecap="round" opacity={0.35} />
                              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FEF08A" strokeWidth={7} strokeLinecap="round" />
                            </g>
                          );
                        })()
                      ) : null}

                      {/* LUMINOUS 3D ARCHING FRINGING ELECTRIC FIELD BRIDGES BETWEEN ADJACENT PADS! */}
                      {s3PulseActive > 0.02
                        ? Array.from({ length: cols - 1 }, (_, c) =>
                            Array.from({ length: rows }, (_, r) => {
                              const u1 = (c + 0.5) / cols - 0.5;
                              const u2 = (c + 1.5) / cols - 0.5;
                              const v = (r + 0.5) / rows - 0.5;
                              const diagNorm = (c / (cols - 1) + r / (rows - 1)) / 2;
                              const awake = interpolate(
                                s3ScanProg - diagNorm,
                                [-0.08, 0.18],
                                [0, 1],
                                clamp
                              );
                              if (awake <= 0.02) return null;
                              const p1 = isoPhonePt(u1, v, 540, yMid, sc * 0.91);
                              const p2 = isoPhonePt(u2, v, 540, yMid, sc * 0.91);
                              const xm = (p1.x + p2.x) / 2;
                              const ym = (p1.y + p2.y) / 2;
                              const wave = 0.5 + 0.5 * Math.sin(s3Local * 0.15 - (c + r) * 0.8);
                              const arcH = (56 + wave * 18) * awake;
                              const orbT = ((s3Local * 0.028 + c * 0.31 + r * 0.19) % 1);
                              const invT = 1 - orbT;
                              const orbX = invT * invT * p1.x + 2 * invT * orbT * xm + orbT * orbT * p2.x;
                              const orbY = invT * invT * p1.y + 2 * invT * orbT * (ym - arcH) + orbT * orbT * p2.y;
                              return (
                                <g key={`farc-${c}-${r}`} opacity={awake * (0.68 + wave * 0.32)}>
                                  {/* Soft outer luminous field ribbon */}
                                  <path
                                    d={`M ${p1.x} ${p1.y} Q ${xm} ${ym - arcH} ${p2.x} ${p2.y}`}
                                    fill="none"
                                    stroke="#22D3EE"
                                    strokeWidth={9}
                                    strokeLinecap="round"
                                    opacity={0.22}
                                  />
                                  {/* Primary electric field arc */}
                                  <path
                                    d={`M ${p1.x} ${p1.y} Q ${xm} ${ym - arcH} ${p2.x} ${p2.y}`}
                                    fill="none"
                                    stroke="url(#p3FieldArcGrad)"
                                    strokeWidth={3.8}
                                    strokeLinecap="round"
                                    strokeDasharray="10 7"
                                    strokeDashoffset={-s3Local * 2.2}
                                  />
                                  {/* Secondary inner lower arc */}
                                  <path
                                    d={`M ${p1.x} ${p1.y} Q ${xm} ${ym - arcH * 0.55} ${p2.x} ${p2.y}`}
                                    fill="none"
                                    stroke="#67E8F9"
                                    strokeWidth={2}
                                    opacity={0.55}
                                  />
                                  {/* Gliding luminous micro-charge spark along the arch */}
                                  <circle cx={orbX} cy={orbY} r={4.5} fill="#FEF08A" />
                                </g>
                              );
                            })
                          )
                        : null}
                    </g>
                  );
                })()
              ) : null}

              {/* ---- LAYER 3 (TOP): BORDERLESS CRYSTAL COVER GLASS LIFTING UP ---- */}
              {(() => {
                const yGlass = 568 - s3GlassLiftProg * 270 - s3FocusZoom * 68;
                const sc = 1.0;
                const spk = isoPhonePt(0, -0.42, 540, yGlass, sc);
                const glassOp = 1 - s3FocusZoom * 0.45;
                return (
                  <g opacity={glassOp}>
                    {/* Crisp solid translucent glass bevel thickness */}
                    <path
                      d={isoRoundedPhonePath(540, yGlass + 9, sc, 0.12)}
                      fill="#0EA5E9"
                      fillOpacity={0.34}
                    />
                    <path
                      d={isoRoundedPhonePath(540, yGlass, sc, 0.12)}
                      fill="url(#p3CrystalGlass)"
                    />
                    {/* Delicate frosted edge gleam (NO chunky wireframe stroke!) */}
                    <path
                      d={isoRoundedPhonePath(540, yGlass, sc, 0.12)}
                      fill="none"
                      stroke="#E0F2FE"
                      strokeWidth={2.5}
                      opacity={0.78}
                    />
                    {/* Speaker slit detail */}
                    <ellipse
                      cx={spk.x}
                      cy={spk.y}
                      rx={20}
                      ry={6.5}
                      fill="#E0F2FE"
                      opacity={0.78}
                      transform={`rotate(25 ${spk.x} ${spk.y})`}
                    />
                    {/* Crisp diagonal prism glass reflection bands */}
                    <path
                      d={`M ${540 - 155} ${yGlass - 26} L ${540 + 42} ${yGlass - 116} L ${540 + 132} ${yGlass - 72} L ${540 - 65} ${yGlass + 18} Z`}
                      fill="#FFFFFF"
                      opacity={0.22}
                    />
                    <path
                      d={`M ${540 - 30} ${yGlass + 36} L ${540 + 158} ${yGlass - 52} L ${540 + 184} ${yGlass - 38} L ${540 - 4} ${yGlass + 50} Z`}
                      fill="#FFFFFF"
                      opacity={0.14}
                    />
                  </g>
                );
              })()}

              {/* ---- MINIMALIST KURZGESAGT EDITORIAL CALLOUTS (AIRY, DECLUTTERED) ---- */}
              {s3PeelProg > 0.35 ? (
                <g
                  opacity={
                    interpolate(s3PeelProg, [0.35, 0.9], [0, 1], clamp) *
                    interpolate(s3FocusZoom, [0, 0.35], [1, 0], clamp)
                  }
                >
                  {/* 1. Top Cover Glass Callout */}
                  <line x1={748} y1={274} x2={822} y2={212} stroke="#BAE6FD" strokeWidth={2.5} strokeDasharray="6 6" />
                  <circle cx={748} cy={274} r={6.5} fill="#E0F2FE" />
                  <text
                    x={985}
                    y={202}
                    textAnchor="start"
                    fill="#FFFFFF"
                    fontSize={26}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    شیشه محافظ
                  </text>

                  {/* 2. Middle Capacitive Matrix Callout */}
                  <line x1={276} y1={542} x2={220} y2={492} stroke="#FACC15" strokeWidth={2.5} strokeDasharray="6 6" />
                  <circle cx={276} cy={542} r={7} fill="#FACC15" />
                  <text
                    x={220}
                    y={484}
                    textAnchor="start"
                    fill="#FEF08A"
                    fontSize={26}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    شبکه خازنی
                  </text>

                  {/* 3. Bottom Display Callout */}
                  <line x1={752} y1={792} x2={816} y2={848} stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="6 6" />
                  <circle cx={752} cy={792} r={6.5} fill="#38BDF8" />
                  <text
                    x={990}
                    y={856}
                    textAnchor="start"
                    fill="#BAE6FD"
                    fontSize={25}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    نمایشگر گوشی
                  </text>
                </g>
              ) : null}
            </g>
          </g>
        ) : null}
      </svg>
    </div>
  );
};
