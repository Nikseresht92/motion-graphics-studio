import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  KurzgesagtV2Nebula,
  KurzgesagtV2Patterns,
  KurzgesagtV2Starfield,
} from './kurzgesagtDefs';
import { CUES, LAYOUT_ZONES, PAGE_HANDLE } from './timings';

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

// Part 4 starts at global frame 1440 (CUES.scene9Start), duration = 660f (1440..2100f)
const PART_ORIGIN = CUES.scene9Start; // 1440
const S9_END = CUES.scene10Start - PART_ORIGIN; // 360
const S10_START = CUES.scene10Start - PART_ORIGIN; // 360

// Exact same 7 electrode cell centers as Scene 5 & Scene 7 for 100% continuity
const ELECTRODE_XS = [150, 280, 410, 540, 670, 800, 930];

const FACE_ID_DOTS = Array.from({ length: 15 }, (_, i) => ({
  cx: -30 + (i % 5) * 15,
  cy: -22 + Math.floor(i / 5) * 22,
  phase: i * 0.45,
}));

const WIN_SHARDS = Array.from({ length: 12 }, (_, i) => ({
  angle: (i * 30 + 15) * (Math.PI / 180),
  dist: 205 + (i % 2) * 52,
  size: 14 + (i % 3) * 4,
  color: i % 2 === 0 ? '#5EEAD4' : '#FACC15',
}));

export const Part4_Scenes9to10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // =========================================================================
  // SCENE 9: BORDERLESS KNITTED WINTER GLOVE BLOCKING FIELD (0..360f)
  // =========================================================================
  const s9Op =
    frame < S9_END + 14
      ? interpolate(frame, [0, 12, S9_END - 12, S9_END + 10], [0, 1, 1, 0], clamp)
      : 0;
  const s9Enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 118, mass: 0.92 },
  });
  const s9GloveLocal = frame - (CUES.gloveDescend - PART_ORIGIN); // 72f
  const s9GloveDescend = spring({
    frame: Math.max(0, s9GloveLocal),
    fps,
    config: { damping: 15, stiffness: 92, mass: 1.05 },
  });
  const s9BarrierLocal = frame - (CUES.gloveBarrierScan - PART_ORIGIN); // 180f
  const s9BarrierActive = interpolate(s9BarrierLocal, [0, 20], [0, 1], clamp);
  const s9ZeroLocal = frame - (CUES.gloveZeroTouch - PART_ORIGIN); // 264f
  const s9ZeroPop = spring({
    frame: Math.max(0, s9ZeroLocal),
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.8 },
  });
  const s9Exit = interpolate(frame, [S9_END - 16, S9_END], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  const s9GloveDX = interpolate(s9GloveDescend, [0, 1], [230, 0]);
  const s9GloveDY = interpolate(s9GloveDescend, [0, 1], [-210, 0]);
  const s9CamScale =
    interpolate(s9Enter, [0, 1], [0.88, 1.0]) +
    s9BarrierActive * 0.055 -
    s9Exit * 0.06;
  const s9CamY =
    interpolate(s9Enter, [0, 1], [58, 0]) - s9BarrierActive * 16;

  // =========================================================================
  // SCENE 10: SUMMARY DUEL + 2-OPTION NEXT-VIDEO CTA (local 360..660f)
  // =========================================================================
  const s10Local = frame - S10_START;
  const s10Op =
    frame >= S10_START - 12
      ? interpolate(frame, [S10_START - 8, S10_START + 12], [0, 1], clamp)
      : 0;
  const s10DuelEnter = spring({
    frame: Math.max(0, s10Local),
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });
  const s10WinLocal = frame - (CUES.summaryFieldWin - PART_ORIGIN); // 426f
  const s10WinProg = spring({
    frame: Math.max(0, s10WinLocal),
    fps,
    config: { damping: 12, stiffness: 160, mass: 0.82 },
  });
  const s10WinShock = interpolate(s10WinLocal, [0, 28], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s10CtaLocal = frame - (CUES.ctaReveal - PART_ORIGIN); // 492f
  const s10DuelExit = interpolate(s10CtaLocal, [-10, 12], [1, 0], clamp);
  const s10CtaEnter = spring({
    frame: Math.max(0, s10CtaLocal),
    fps,
    config: { damping: 14, stiffness: 142, mass: 0.88 },
  });
  const s10Opt1Pop = spring({
    frame: Math.max(0, s10CtaLocal - 6),
    fps,
    config: { damping: 13, stiffness: 152, mass: 0.84 },
  });
  const s10Opt2Pop = spring({
    frame: Math.max(0, s10CtaLocal - 16),
    fps,
    config: { damping: 13, stiffness: 152, mass: 0.84 },
  });
  const s10FollowLocal = frame - (CUES.ctaFollowBeat - PART_ORIGIN); // 582f
  const s10FollowPop = spring({
    frame: Math.max(0, s10FollowLocal),
    fps,
    config: { damping: 12, stiffness: 165, mass: 0.8 },
  });

  return (
    <div style={stageWrapperStyle}>
      <svg viewBox="0 0 1080 1075" style={svgFillStyle}>
        <KurzgesagtV2Patterns prefix="p4" />
        <defs>
          {/* Scene 9 Flat Stepped Kurzgesagt Phone + Winter Glove Gradients */}
          <linearGradient id="p4PhoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2F2670" />
            <stop offset="54%" stopColor="#261E60" />
            <stop offset="54.5%" stopColor="#1E1650" />
            <stop offset="100%" stopColor="#1E1650" />
          </linearGradient>

          <linearGradient id="p4PhoneEdge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="54%" stopColor="#0EA5E9" />
            <stop offset="54.5%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="p4GlassBand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.34" />
          </linearGradient>

          <linearGradient id="p4GloveBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="52%" stopColor="#EC4899" />
            <stop offset="52.5%" stopColor="#DB2777" />
            <stop offset="100%" stopColor="#9D174D" />
          </linearGradient>

          <linearGradient id="p4GloveThumb" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9A8D4" />
            <stop offset="54%" stopColor="#EC4899" />
            <stop offset="54.5%" stopColor="#BE185D" />
            <stop offset="100%" stopColor="#9D174D" />
          </linearGradient>

          <linearGradient id="p4GloveCuff" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="54%" stopColor="#FACC15" />
            <stop offset="54.5%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <radialGradient id="p4InsulateAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.42" />
            <stop offset="58%" stopColor="#6D28D9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#3B1378" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="p4IonGold" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="56%" stopColor="#FACC15" />
            <stop offset="56.5%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>

          <radialGradient id="p4IonCyan" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="56%" stopColor="#22D3EE" />
            <stop offset="56.5%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>

          {/* Scene 10 Finale & Flat Stepped Editorial CTA Gradients */}
          <radialGradient id="p4WinHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.5" />
            <stop offset="58%" stopColor="#14B8A6" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0D6B63" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="p4MedalWin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="54%" stopColor="#14B8A6" />
            <stop offset="54.5%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>

          <linearGradient id="p4MedalLose" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6B8B" />
            <stop offset="54%" stopColor="#FF4D6D" />
            <stop offset="54.5%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>

          {/* Vibrant Flat Stepped Kurzgesagt Editorial Choice Banners */}
          <linearGradient id="p4Card1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="56%" stopColor="#0284C7" />
            <stop offset="56.5%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          <linearGradient id="p4Card2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="56%" stopColor="#4F46E5" />
            <stop offset="56.5%" stopColor="#3730A3" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>

          <linearGradient id="p4FollowBar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="56%" stopColor="#0F766E" />
            <stop offset="56.5%" stopColor="#115E59" />
            <stop offset="100%" stopColor="#115E59" />
          </linearGradient>

          <clipPath id="p4MittenClip">
            <path d="M 852 122 L 992 266 L 788 466 C 722 530 618 594 542 594 C 464 594 426 534 452 464 C 472 408 524 348 588 292 L 734 166 Z" />
          </clipPath>
          <clipPath id="p4XrayClip">
            <circle cx={0} cy={0} r={66} />
          </clipPath>
        </defs>

        {/* =============================================================== */}
        {/* SCENE 9: BORDERLESS KNITTED WINTER GLOVE BLOCKING FIELD         */}
        {/* =============================================================== */}
        {s9Op > 0.01 ? (
          <g opacity={s9Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="violet" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.85} />

            {/* Soft insulated violet aura */}
            <circle cx={540} cy={520} r={430} fill="url(#p4InsulateAura)" opacity={0.55 + s9BarrierActive * 0.45} />

            {/* ---- MAIN CAMERA GROUP (ENTER -> INSULATION FOCUS -> EXIT) ---- */}
            <g
              transform={`translate(540, ${600 + s9CamY}) scale(${s9CamScale}) translate(-540, -600)`}
            >
              {/* Soft ground cast shadow */}
              <ellipse cx={540} cy={894} rx={465} ry={24} fill="#14062E" opacity={0.5} />

              {/* ---- 1. BORDERLESS 3D SMARTPHONE CROSS-SECTION CHASSIS (MATCHES SCENE 5 & 7!) ---- */}
              <rect x={44} y={604} width={992} height={262} rx={44} fill="url(#p4PhoneEdge)" />
              <rect x={36} y={592} width={1008} height={260} rx={44} fill="url(#p4PhoneBody)" />
              <rect
                x={36}
                y={592}
                width={1008}
                height={260}
                rx={44}
                fill="url(#p4StippleDark)"
                mask="url(#p4StippleMaskBottom)"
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
                fill={s9BarrierActive > 0.35 ? '#DDD6FE' : '#A5B4FC'}
                fontSize={22}
                fontWeight={900}
                fontFamily="Vazirmatn, sans-serif"
                direction="rtl"
              >
                {s9BarrierActive > 0.35 ? '۰٪ تغییر میدان الکتریکی' : 'حسگر خازنی صفحه'}
              </text>

              {/* ---- 2. 7 COMPLETELY CALM UNTOUCHED BORDERLESS CEL-SHADED ELECTRODES ---- */}
              {ELECTRODE_XS.map((ex, i) => {
                const isGold = i % 2 === 0;
                return (
                  <g key={`el-s9-${i}`}>
                    <rect
                      x={ex - 42}
                      y={728}
                      width={84}
                      height={48}
                      rx={13}
                      fill={isGold ? '#92400E' : '#0369A1'}
                    />
                    <rect
                      x={ex - 42}
                      y={720}
                      width={84}
                      height={46}
                      rx={13}
                      fill={isGold ? '#F59E0B' : '#0EA5E9'}
                      opacity={0.78}
                    />
                    <rect
                      x={ex - 34}
                      y={724}
                      width={68}
                      height={6}
                      rx={3}
                      fill="#FFFFFF"
                      opacity={0.32}
                    />
                    <circle cx={ex} cy={744} r={5.5} fill="#0B1029" opacity={0.55} />
                  </g>
                );
              })}

              {/* ---- 3. BORDERLESS TRANSLUCENT PROTECTIVE COVER GLASS SLAB ---- */}
              <rect x={54} y={592} width={972} height={106} rx={18} fill="url(#p4GlassBand)" />
              <line x1={74} y1={596} x2={1006} y2={596} stroke="#E0F2FE" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
              <polygon points="150,594 234,594 170,696 86,696" fill="#FFFFFF" opacity={0.14} />
              <polygon points="790,594 888,594 824,696 726,696" fill="#FFFFFF" opacity={0.14} />

              {/* ---- 4. 100% CALM, UNDISTURBED BLUE ELECTRIC FIELD ARCHES! ---- */}
              {ELECTRODE_XS.slice(0, -1).map((ex, i) => {
                const x1 = ex;
                const x2 = ELECTRODE_XS[i + 1];
                const xm = (x1 + x2) / 2;
                const calmBreath = Math.sin(frame * 0.08 + i * 0.7) * 3;
                return (
                  <g key={`arc-s9-${i}`}>
                    <path
                      d={`M ${x1} 720 Q ${xm} ${564 + calmBreath} ${x2} 720`}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={4.2}
                      strokeDasharray="12 12"
                      strokeDashoffset={-frame * 1.6}
                      opacity={0.78}
                    />
                    <path
                      d={`M ${x1} 720 Q ${xm} ${622 + calmBreath * 0.6} ${x2} 720`}
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth={2.6}
                      opacity={0.48}
                    />
                  </g>
                );
              })}

              {/* ---- 5. SCULPTED BORDERLESS COZY KNITTED WINTER MITTEN (ZERO STICKER OUTLINES!) ---- */}
              <g transform={`translate(${s9GloveDX}, ${s9GloveDY})`}>
                {/* Soft contact shadow on glass */}
                <ellipse
                  cx={542}
                  cy={594}
                  rx={122 * s9GloveDescend}
                  ry={11 * s9GloveDescend}
                  fill="#09041C"
                  opacity={0.46}
                />

                {/* Cozy Deep-Indigo Winter Jacket Sleeve tucked seamlessly behind cuff */}
                <g transform="translate(888, 214) rotate(45)">
                  <rect x={-106} y={-360} width={212} height={360} rx={22} fill="#2A1F66" />
                  <rect x={14} y={-360} width={92} height={360} rx={18} fill="#160E42" opacity={0.72} />
                  <rect x={-94} y={-350} width={16} height={340} rx={8} fill="#818CF8" opacity={0.42} />
                </g>

                {/* Distinct Protruding Knitted Thumb (borderless cel-shaded!) */}
                <path
                  d="M 656 256 C 584 208 524 192 496 228 C 468 264 502 316 558 348 L 622 382 Z"
                  fill="url(#p4GloveThumb)"
                />
                {/* Thumb underside shadow + soft top rim gleam */}
                <path
                  d="M 498 286 C 516 312 544 334 576 352 L 622 382 L 602 332 C 562 318 524 302 498 286 Z"
                  fill="#831843"
                  opacity={0.42}
                />
                <path
                  d="M 526 238 Q 558 228 598 256"
                  fill="none"
                  stroke="#FBCFE8"
                  strokeWidth={7}
                  strokeLinecap="round"
                  opacity={0.62}
                />

                {/* Main Plump Borderless Winter Mitten Body */}
                <path
                  d="M 852 122 L 992 266 L 788 466 C 722 530 618 594 542 594 C 464 594 426 534 452 464 C 472 408 524 348 588 292 L 734 166 Z"
                  fill="url(#p4GloveBody)"
                />

                {/* Clipped Cel-Shading, Scandinavian Knit Band & Tactile Wool Stipple */}
                <g clipPath="url(#p4MittenClip)">
                  {/* Warm underside cel shadow */}
                  <path
                    d="M 992 266 L 788 466 C 722 530 618 594 542 594 L 502 546 L 916 196 Z"
                    fill="#4C0519"
                    opacity={0.38}
                  />
                  {/* Upper peach-pink rim highlight along mitten back */}
                  <path
                    d="M 464 472 C 482 418 532 362 594 306 L 742 178"
                    fill="none"
                    stroke="#FBCFE8"
                    strokeWidth={11}
                    strokeLinecap="round"
                    opacity={0.46}
                  />
                  {/* Scandinavian geometric knit zig-zag band cleanly positioned above X-ray window */}
                  <path
                    d="M 654 226 L 690 236 L 694 274 L 730 284 L 734 322 L 770 332 L 774 370 L 810 380 L 814 418 L 850 428"
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.86}
                  />
                  <path
                    d="M 698 184 L 734 194 L 738 232 L 774 242 L 778 280 L 814 290 L 818 328 L 854 338 L 858 376 L 894 386"
                    fill="none"
                    stroke="#FBCFE8"
                    strokeWidth={7.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.74}
                  />
                  {/* Directional Kurzgesagt wool stipple concentrated along bottom shadow */}
                  <rect
                    x={420}
                    y={110}
                    width={600}
                    height={500}
                    fill="url(#p4StippleWarm)"
                    mask="url(#p4StippleMaskBottom)"
                    opacity={0.78}
                  />
                </g>

                {/* Chunky Borderless Ribbed Golden Wool Wrist Cuff */}
                <g transform="translate(888, 214) rotate(45)">
                  <rect x={-118} y={-36} width={236} height={84} rx={24} fill="#92400E" />
                  <rect x={-118} y={-44} width={236} height={84} rx={24} fill="url(#p4GloveCuff)" />
                  <rect x={-106} y={-38} width={212} height={10} rx={5} fill="#FEF9C3" opacity={0.62} />
                  {Array.from({ length: 8 }, (_, r) => (
                    <line
                      key={`cuff-rib-${r}`}
                      x1={-90 + r * 26}
                      y1={-32}
                      x2={-90 + r * 26}
                      y2={32}
                      stroke="#92400E"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      opacity={0.5}
                    />
                  ))}
                </g>

                {/* Borderless Stepped X-Ray Cutaway Portal showing Fingertip Trapped FAR from Glass! */}
                <g transform="translate(560, 444)">
                  <circle cx={4} cy={6} r={76} fill="#3B0764" opacity={0.52} />
                  <circle cx={0} cy={0} r={74} fill="#C084FC" opacity={0.85} />
                  <circle cx={0} cy={0} r={66} fill="#1E0B4B" />
                  <g clipPath="url(#p4XrayClip)">
                    {/* Continuous warm cel-shaded fingertip extending seamlessly from upper-right rim */}
                    <path
                      d="M 64 -66 L -6 4 C -30 28 -14 54 18 40 L 84 -24 Z"
                      fill="#FB923C"
                    />
                    <path
                      d="M -6 36 C 6 42 20 38 34 26 L 84 -24 L 84 6 L 14 52 Z"
                      fill="#C2410C"
                      opacity={0.35}
                    />
                    <path
                      d="M 0 0 L 58 -58"
                      fill="none"
                      stroke="#FFEDD5"
                      strokeWidth={6}
                      strokeLinecap="round"
                      opacity={0.62}
                    />
                    {/* Crisp profile fingernail inside X-ray */}
                    <path
                      d="M -16 14 C -13 4 -2 -4 8 -6 C 12 -2 9 8 2 14 C -5 20 -13 21 -16 14 Z"
                      fill="#FFEAD8"
                    />
                    {/* Trapped + / - ions unable to reach the glass */}
                    {[
                      { x: 12, y: 12, s: '+' },
                      { x: 38, y: -14, s: '−' },
                    ].map((ti, idx) => (
                      <g
                        key={`trapped-${idx}`}
                        transform={`translate(${ti.x}, ${
                          ti.y + Math.sin(frame * 0.14 + idx * 1.5) * 3.5
                        })`}
                      >
                        <circle cx={0} cy={0} r={12.5} fill={ti.s === '+' ? 'url(#p4IonGold)' : 'url(#p4IonCyan)'} />
                        <text
                          x={0}
                          y={5}
                          textAnchor="middle"
                          fill="#1B1248"
                          fontSize={16}
                          fontWeight={900}
                          direction="ltr"
                          unicodeBidi="isolate"
                        >
                          {ti.s}
                        </text>
                      </g>
                    ))}
                  </g>
                </g>
              </g>

              {/* ---- 6. INSULATION BARRIER SCAN WAVE + CLEAN BORDERLESS CALLOUT (180f+) ---- */}
              {s9BarrierActive > 0.02 ? (
                <g opacity={s9BarrierActive}>
                  {/* Glowing horizontal insulation barrier ribbon right between wool and glass */}
                  <line
                    x1={340}
                    y1={588}
                    x2={740}
                    y2={588}
                    stroke="#C084FC"
                    strokeWidth={16}
                    strokeLinecap="round"
                    opacity={0.34}
                  />
                  <line
                    x1={340}
                    y1={588}
                    x2={740}
                    y2={588}
                    stroke="#FDE047"
                    strokeWidth={5.5}
                    strokeDasharray="16 12"
                    strokeDashoffset={-frame * 2.5}
                    strokeLinecap="round"
                  />

                  {/* Crisp vertical double-headed distance dimension (↔) visualizing wool thickness gap */}
                  <g>
                    {/* Soft glow behind dimension shaft */}
                    <line
                      x1={560}
                      y1={522}
                      x2={560}
                      y2={582}
                      stroke="#C084FC"
                      strokeWidth={12}
                      strokeLinecap="round"
                      opacity={0.38}
                    />
                    {/* Top and bottom end caps */}
                    <line x1={542} y1={522} x2={578} y2={522} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
                    <line x1={542} y1={582} x2={578} y2={582} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
                    {/* Central vertical double-headed measurement arrow */}
                    <line x1={560} y1={526} x2={560} y2={578} stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" />
                    <path
                      d="M 550 536 L 560 524 L 570 536"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 550 568 L 560 580 L 570 568"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Clean borderless left scientific callout (NO oval pill!) */}
                  <line x1={382} y1={584} x2={334} y2={486} stroke="#C084FC" strokeWidth={3} />
                  <circle cx={382} cy={584} r={6.5} fill="#FDE047" />
                  <g transform="translate(86, 456)">
                    {/* Sculpted borderless purple-gold insulation Shield icon */}
                    <path
                      d="M 20 -14 L 36 -8 L 36 4 C 36 16 28 23 20 26 C 12 23 4 16 4 4 L 4 -8 Z"
                      fill="#7E22CE"
                      transform="translate(0, 2)"
                    />
                    <path
                      d="M 20 -14 L 36 -8 L 36 4 C 36 16 28 23 20 26 C 12 23 4 16 4 4 L 4 -8 Z"
                      fill="#A855F7"
                    />
                    <path
                      d="M 20 -8 L 30 -4 L 30 4 C 30 12 25 17 20 19 L 20 -8 Z"
                      fill="#C084FC"
                      opacity={0.5}
                    />
                    <path
                      d="M 13 4 L 27 4 M 20 -3 L 20 11"
                      stroke="#FEF08A"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      opacity={0.92}
                    />
                    <text
                      x={286}
                      y={12}
                      textAnchor="start"
                      fill="#F3E8FF"
                      fontSize={29}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      ضخامت عایق پشمی
                    </text>
                    <rect x={4} y={28} width={284} height={4.5} rx={2.5} fill="#C084FC" />
                  </g>
                </g>
              ) : null}

              {/* ---- 7. CLEAN BORDERLESS "0% تغییر میدان" HERO READOUT (264f+) ---- */}
              {s9ZeroLocal >= 0 ? (
                <g transform={`translate(870, 492) scale(${s9ZeroPop})`}>
                  <text
                    x={0}
                    y={-6}
                    textAnchor="middle"
                    fill="#FACC15"
                    fontSize={62}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="ltr"
                    unicodeBidi="isolate"
                  >
                    0%
                  </text>
                  <rect x={-96} y={10} width={192} height={5} rx={2.5} fill="#FACC15" />
                  <text
                    x={0}
                    y={46}
                    textAnchor="middle"
                    fill="#F3E8FF"
                    fontSize={27}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    تغییر میدان
                  </text>
                </g>
              ) : null}
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 10: SUMMARY DUEL + 2-OPTION NEXT-VIDEO CTA (360..660f)    */}
        {/* =============================================================== */}
        {s10Op > 0.01 ? (
          <g opacity={s10Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="emerald" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet opacity={0.88} />

            {/* ---- PHASE A: BORDERLESS 3D SCIENTIFIC VERDICT DUEL (360..492f) ---- */}
            {s10DuelExit > 0.01 ? (
              <g
                opacity={s10DuelExit}
                transform={`translate(540, ${
                  510 - (1 - s10DuelExit) * 90
                }) scale(${
                  (0.86 + 0.14 * s10DuelEnter) * (0.85 + 0.15 * s10DuelExit)
                }) translate(-540, -510)`}
              >
                {/* Rotating victorious rays behind Electric Field */}
                <g
                  transform={`translate(730, 488) rotate(${s10Local * 0.4})`}
                  opacity={0.16 + s10WinProg * 0.2}
                >
                  {Array.from({ length: 14 }, (_, i) => (
                    <polygon
                      key={`win-ray-${i}`}
                      points="0,0 -26,-430 26,-430"
                      fill="#5EEAD4"
                      transform={`rotate(${i * (360 / 14)})`}
                    />
                  ))}
                </g>

                <circle cx={730} cy={488} r={275 + s10WinProg * 52} fill="url(#p4WinHalo)" />

                {/* LEFT MEDALLION: MECHANICAL PRESSURE (LOSER — BORDERLESS 3D!) */}
                <g
                  transform={`translate(316, 502) scale(${1 - s10WinProg * 0.12})`}
                  opacity={1 - s10WinProg * 0.44}
                >
                  <circle cx={6} cy={14} r={164} fill="#0C0728" opacity={0.5} />
                  <circle cx={0} cy={0} r={164} fill="url(#p4MedalLose)" />
                  <circle cx={0} cy={0} r={146} fill="#1E1248" />
                  <circle
                    cx={0}
                    cy={0}
                    r={146}
                    fill="url(#p4StippleDark)"
                    mask="url(#p4StippleMaskDiag)"
                    opacity={0.72}
                  />

                  {/* Mini 3D Cel-Shaded Orange Button & Helical Spring (callback to Scene 2!) */}
                  <rect x={-52} y={-28} width={104} height={18} rx={7} fill="#9F1239" />
                  <path d="M -46 -22 L -46 -44 Q -46 -62 0 -62 Q 46 -62 46 -44 L 46 -22 Z" fill="#FB7130" />
                  <path d="M -32 -48 Q -8 -56 26 -54" fill="none" stroke="#FFF7ED" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
                  <path
                    d="M -32 -4 L 32 16 L -32 36 L 32 56"
                    fill="none"
                    stroke="#C7D2FE"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x={-56} y={58} width={112} height={24} rx={10} fill="#4338CA" />

                  {/* Sculpted Borderless 3D Coral X slamming across loser medallion */}
                  <g transform={`scale(${0.7 + 0.3 * s10WinProg})`}>
                    <line x1={-66} y1={-62} x2={66} y2={70} stroke="#881337" strokeWidth={24} strokeLinecap="round" />
                    <line x1={66} y1={-62} x2={-66} y2={70} stroke="#881337" strokeWidth={24} strokeLinecap="round" />
                    <line x1={-66} y1={-68} x2={66} y2={64} stroke="#FF4D6D" strokeWidth={22} strokeLinecap="round" />
                    <line x1={66} y1={-68} x2={-66} y2={64} stroke="#FF4D6D" strokeWidth={22} strokeLinecap="round" />
                  </g>

                  {/* Clean Borderless Typographic Label Below (ZERO pill!) */}
                  <text
                    x={0}
                    y={218}
                    textAnchor="middle"
                    fill="#FFE4E6"
                    fontSize={31}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    فشار مکانیکی
                  </text>
                  <rect x={-86} y={234} width={172} height={5} rx={2.5} fill="#FB7185" />
                </g>

                {/* RIGHT MEDALLION: ELECTRIC FIELD (HERO WINNER — BORDERLESS 3D!) */}
                <g transform={`translate(730, 488) scale(${0.96 + s10WinProg * 0.11})`}>
                  {/* Victory Shockwave Ring & Spark Shards at 426f! */}
                  {s10WinLocal >= 0 ? (
                    <g>
                      <circle
                        cx={0}
                        cy={0}
                        r={196 + s10WinShock * 150}
                        fill="none"
                        stroke="#5EEAD4"
                        strokeWidth={12 * (1 - s10WinShock)}
                        opacity={1 - s10WinShock}
                      />
                      {WIN_SHARDS.map((sh, i) => {
                        const d = 192 + sh.dist * s10WinShock;
                        const sx = Math.cos(sh.angle) * d;
                        const sy = Math.sin(sh.angle) * d;
                        const op = interpolate(s10WinShock, [0, 0.25, 1], [0, 1, 0], clamp);
                        return (
                          <rect
                            key={`wsh-${i}`}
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
                    </g>
                  ) : null}

                  {/* Borderless 3D Stepped Emerald-Teal Medallion */}
                  <circle cx={8} cy={16} r={198} fill="#07152E" opacity={0.52} />
                  <circle cx={0} cy={0} r={198} fill="url(#p4MedalWin)" />
                  <circle cx={0} cy={0} r={178} fill="#083B3D" />
                  <circle
                    cx={0}
                    cy={0}
                    r={178}
                    fill="url(#p4StippleCyan)"
                    mask="url(#p4StippleMaskDiag)"
                    opacity={0.68}
                  />

                  {/* 3 Cel-Shaded ITO Pads inside winner medallion */}
                  <rect x={-100} y={62} width={56} height={26} rx={9} fill="#92400E" />
                  <rect x={-100} y={56} width={56} height={26} rx={9} fill="#F59E0B" />
                  <rect x={-28} y={62} width={56} height={26} rx={9} fill="#047857" />
                  <rect x={-28} y={56} width={56} height={26} rx={9} fill="#10B981" />
                  <rect x={44} y={62} width={56} height={26} rx={9} fill="#92400E" />
                  <rect x={44} y={56} width={56} height={26} rx={9} fill="#F59E0B" />

                  {/* Vibrant Animated Fringing Electric Field Arches */}
                  <path
                    d="M -72 56 Q -36 -66 0 56"
                    fill="none"
                    stroke="#5EEAD4"
                    strokeWidth={14}
                    strokeLinecap="round"
                    opacity={0.22}
                  />
                  <path
                    d="M 0 56 Q 36 -66 72 56"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={14}
                    strokeLinecap="round"
                    opacity={0.22}
                  />
                  <path
                    d="M -72 56 Q -36 -66 0 56"
                    fill="none"
                    stroke="#5EEAD4"
                    strokeWidth={8.5}
                    strokeDasharray="16 10"
                    strokeDashoffset={-s10Local * 3.2}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 0 56 Q 36 -66 72 56"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth={8.5}
                    strokeDasharray="16 10"
                    strokeDashoffset={-s10Local * 3.2}
                    strokeLinecap="round"
                  />

                  {/* Borderless Glowing Golden + Charge Orb */}
                  <circle cx={0} cy={-56} r={34} fill="#FACC15" opacity={0.26} />
                  <circle cx={0} cy={-56} r={24} fill="url(#p4IonGold)" />
                  <text
                    x={0}
                    y={-47}
                    textAnchor="middle"
                    fill="#422006"
                    fontSize={29}
                    fontWeight={900}
                    direction="ltr"
                    unicodeBidi="isolate"
                  >
                    +
                  </text>

                  {/* Sculpted Borderless 3D Emerald Checkmark Seal */}
                  <g transform={`translate(136, -136) scale(${0.5 + 0.5 * s10WinProg})`}>
                    <circle cx={4} cy={8} r={46} fill="#02191A" opacity={0.48} />
                    <circle cx={0} cy={4} r={46} fill="#047857" />
                    <circle cx={0} cy={0} r={46} fill="#10B981" />
                    <path
                      d="M -26 -20 A 35 35 0 0 1 18 -30"
                      fill="none"
                      stroke="#A7F3D0"
                      strokeWidth={5}
                      strokeLinecap="round"
                      opacity={0.78}
                    />
                    <path
                      d="M -18 2 L -4 16 L 20 -14"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={9.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Clean Borderless Hero Title Below (ZERO pill!) */}
                  <text
                    x={0}
                    y={248}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={35}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    میدان الکتریکی
                  </text>
                  <rect x={-106} y={266} width={212} height={6} rx={3} fill="#5EEAD4" />
                </g>
              </g>
            ) : null}

            {/* ---- PHASE B: STUDIO BORDERLESS 2-OPTION NEXT-VIDEO CTA (492..660f) ---- */}
            {s10CtaLocal >= 0 ? (
              <g
                opacity={interpolate(s10CtaLocal, [0, 12], [0, 1], clamp)}
                transform={`translate(0, ${interpolate(s10CtaEnter, [0, 1], [48, 0])})`}
              >
                <text
                  x={540}
                  y={170}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={47}
                  fontWeight={900}
                  fontFamily="Vazirmatn, sans-serif"
                  direction="rtl"
                >
                  بعدی درباره کدوم سنسور گوشی باشه؟
                </text>
                <rect x={370} y={198} width={340} height={7} rx={3.5} fill="#5EEAD4" opacity={0.92} />

                {/* ---- OPTION 1 FLAT STEPPED KURZGESAGT EDITORIAL BANNER: FACE ID ---- */}
                <g
                  transform={`translate(540, 392) scale(${0.86 + 0.14 * s10Opt1Pop}) translate(-540, -392)`}
                  opacity={s10Opt1Pop}
                >
                  {/* Hard cel offset shadow + stepped cerulean base lip + vibrant flat cerulean banner */}
                  <rect x={92} y={282} width={904} height={240} rx={42} fill="#0A0624" opacity={0.5} />
                  <rect x={86} y={276} width={908} height={240} rx={42} fill="#075985" />
                  <rect x={86} y={264} width={908} height={240} rx={42} fill="url(#p4Card1)" />
                  <rect
                    x={86}
                    y={264}
                    width={908}
                    height={240}
                    rx={42}
                    fill="url(#p4StippleCyan)"
                    mask="url(#p4StippleMaskBottom)"
                    opacity={0.52}
                  />
                  {/* Crisp flat editorial sky accent bar */}
                  <rect x={134} y={264} width={812} height={9} rx={4.5} fill="#38BDF8" />

                  {/* Flat Stepped Numeral Medallion ۱ */}
                  <g transform="translate(902, 384)">
                    <circle cx={0} cy={7} r={48} fill="#075985" />
                    <circle cx={0} cy={0} r={48} fill="#FACC15" />
                    <path d="M -28 -22 A 36 36 0 0 1 18 -32" fill="none" stroke="#FEF9C3" strokeWidth={5} strokeLinecap="round" opacity={0.82} />
                    <text
                      x={0}
                      y={17}
                      textAnchor="middle"
                      fill="#1E1448"
                      fontSize={48}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                    >
                      ۱
                    </text>
                  </g>

                  {/* Flat Stepped Face ID Infrared Dot Projector Emblem */}
                  <g transform="translate(196, 384)">
                    <circle cx={0} cy={6} r={72} fill="#075985" />
                    <circle cx={0} cy={0} r={72} fill="#141046" />
                    <path
                      d="M -40 -21 L -40 -40 L -21 -40 M 21 -40 L 40 -40 L 40 -21 M -40 21 L -40 40 L -21 40 M 21 40 L 40 40 L 40 21"
                      fill="none"
                      stroke="#5EEAD4"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                    />
                    {FACE_ID_DOTS.map((d, i) => (
                      <circle
                        key={`fid-${i}`}
                        cx={d.cx * 0.94}
                        cy={d.cy * 0.94}
                        r={4.2}
                        fill="#38BDF8"
                        opacity={0.52 + 0.48 * Math.sin(s10Local * 0.24 + d.phase)}
                      />
                    ))}
                    <line
                      x1={-40}
                      y1={Math.sin(s10Local * 0.14) * 30}
                      x2={40}
                      y2={Math.sin(s10Local * 0.14) * 30}
                      stroke="#FACC15"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                  </g>

                  <text
                    x={824}
                    y={362}
                    textAnchor="start"
                    fill="#FFFFFF"
                    fontSize={42}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    سنسور فیس‌آیدی (Face ID)
                  </text>
                  <rect x={302} y={385} width={522} height={4} rx={2} fill="#7DD3FC" opacity={0.55} />
                  <text
                    x={824}
                    y={432}
                    textAnchor="start"
                    fill="#E0F2FE"
                    fontSize={27}
                    fontWeight={800}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    چطور با ۳۰ هزار نقطه نامرئی صورتت رو می‌شناسه؟
                  </text>
                </g>

                {/* ---- OPTION 2 FLAT STEPPED KURZGESAGT EDITORIAL BANNER: GYROSCOPE ---- */}
                <g
                  transform={`translate(540, 676) scale(${0.86 + 0.14 * s10Opt2Pop}) translate(-540, -676)`}
                  opacity={s10Opt2Pop}
                >
                  {/* Hard cel offset shadow + deep indigo base lip + vibrant flat royal-indigo banner */}
                  <rect x={92} y={566} width={904} height={240} rx={42} fill="#0A0624" opacity={0.5} />
                  <rect x={86} y={560} width={908} height={240} rx={42} fill="#251C6B" />
                  <rect x={86} y={548} width={908} height={240} rx={42} fill="url(#p4Card2)" />
                  <rect
                    x={86}
                    y={548}
                    width={908}
                    height={240}
                    rx={42}
                    fill="url(#p4StippleWarm)"
                    mask="url(#p4StippleMaskBottom)"
                    opacity={0.44}
                  />
                  {/* Crisp flat editorial marigold accent bar */}
                  <rect x={134} y={548} width={812} height={9} rx={4.5} fill="#FACC15" />

                  {/* Flat Stepped Numeral Medallion ۲ */}
                  <g transform="translate(902, 668)">
                    <circle cx={0} cy={7} r={48} fill="#B45309" />
                    <circle cx={0} cy={0} r={48} fill="#FACC15" />
                    <path d="M -28 -22 A 36 36 0 0 1 18 -32" fill="none" stroke="#FEF9C3" strokeWidth={5} strokeLinecap="round" opacity={0.82} />
                    <text
                      x={0}
                      y={17}
                      textAnchor="middle"
                      fill="#1E1448"
                      fontSize={48}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                    >
                      ۲
                    </text>
                  </g>

                  {/* Flat Stepped Animated Multi-Axis Gyroscope Emblem */}
                  <g transform="translate(196, 668)">
                    <circle cx={0} cy={6} r={72} fill="#251C6B" />
                    <circle cx={0} cy={0} r={72} fill="#141046" />
                    <g transform={`rotate(${s10Local * 1.4})`}>
                      <ellipse cx={0} cy={0} rx={48} ry={20} fill="none" stroke="#FACC15" strokeWidth={5} />
                    </g>
                    <g transform={`rotate(${-s10Local * 1.1 + 60})`}>
                      <ellipse cx={0} cy={0} rx={48} ry={20} fill="none" stroke="#38BDF8" strokeWidth={5} />
                    </g>
                    <g transform={`rotate(${s10Local * 0.8 + 120})`}>
                      <ellipse cx={0} cy={0} rx={48} ry={20} fill="none" stroke="#5EEAD4" strokeWidth={5} />
                    </g>
                    <circle cx={0} cy={0} r={14.5} fill="url(#p4IonGold)" />
                    <circle cx={-3} cy={-3} r={4.5} fill="#FFFFFF" opacity={0.9} />
                  </g>

                  <text
                    x={824}
                    y={646}
                    textAnchor="start"
                    fill="#FFFFFF"
                    fontSize={42}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    سنسور ژیروسکوپ گوشی
                  </text>
                  <rect x={302} y={669} width={522} height={4} rx={2} fill="#FACC15" opacity={0.55} />
                  <text
                    x={824}
                    y={716}
                    textAnchor="start"
                    fill="#FEF08A"
                    fontSize={27}
                    fontWeight={800}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    چطور گوشی می‌فهمه کج شده یا چرخیده؟
                  </text>
                </g>

                {/* ---- BOTTOM FLAT STEPPED EDITORIAL FOLLOW BANNER (582f+) ---- */}
                {s10FollowLocal >= 0 ? (
                  <g
                    transform={`translate(540, 932) scale(${
                      (0.8 + 0.2 * s10FollowPop) *
                      (1 + Math.sin(Math.max(0, s10FollowLocal) * 0.1) * 0.012)
                    }) translate(-540, -932)`}
                    opacity={s10FollowPop}
                  >
                    <rect x={106} y={888} width={868} height={106} rx={36} fill="#0A0624" opacity={0.52} />
                    <rect x={106} y={880} width={868} height={106} rx={36} fill="#064E3B" />
                    <rect x={106} y={872} width={868} height={106} rx={36} fill="url(#p4FollowBar)" />
                    <rect x={146} y={872} width={788} height={7} rx={3.5} fill="#5EEAD4" />

                    {/* Flat Stepped Warm Marigold Handle Block */}
                    <rect x={126} y={894} width={254} height={68} rx={24} fill="#B45309" />
                    <rect x={126} y={888} width={254} height={68} rx={24} fill="#FACC15" />
                    <text
                      x={253}
                      y={934}
                      textAnchor="middle"
                      fill="#1E1448"
                      fontSize={33}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="ltr"
                      unicodeBidi="isolate"
                    >
                      {PAGE_HANDLE}
                    </text>

                    <text
                      x={676}
                      y={936}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={32}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                      direction="rtl"
                    >
                      شماره‌شو کامنت کن و فالو داشته باش
                    </text>
                  </g>
                ) : null}
              </g>
            ) : null}
          </g>
        ) : null}
      </svg>
    </div>
  );
};
