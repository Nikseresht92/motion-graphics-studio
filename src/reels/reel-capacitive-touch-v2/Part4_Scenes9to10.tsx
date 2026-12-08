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
  KurzgesagtFace,
  KurzgesagtPopBurst,
  KurzgesagtSteppedHalo,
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

          <clipPath id="p4GlovePalmClip">
            <path d="M 756 172 L 882 246 L 854 334 C 844 366 820 384 786 382 L 702 356 L 648 294 C 658 250 694 206 756 172 Z" />
          </clipPath>
          <clipPath id="p4XrayClip">
            <circle cx={0} cy={0} r={52} />
          </clipPath>
        </defs>

        {/* =============================================================== */}
        {/* SCENE 9: BORDERLESS KNITTED WINTER GLOVE BLOCKING FIELD         */}
        {/* =============================================================== */}
        {s9Op > 0.01 ? (
          <g opacity={s9Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="violet" theme="winter" opacity={0.95} />
            <KurzgesagtV2Starfield localFrame={frame} showComet={false} opacity={0.85} />

            {/* Flat stepped concentric insulated violet halo */}
            <KurzgesagtSteppedHalo cx={540} cy={520} rx={425} color="#C084FC" accentColor="#FDE047" opacity={0.65 + s9BarrierActive * 0.35} />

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

              {/* ---- 5. CLEAR 5-FINGERED KURZGESAGT KNITTED WINTER GLOVE (SEPARATED FINGERS!) ---- */}
              <g
                transform={`translate(${s9GloveDX}, ${s9GloveDY}) translate(540, 592) scale(${
                  1 +
                  (s9GloveDescend > 0.72
                    ? Math.sin(Math.min(1, (s9GloveDescend - 0.72) / 0.28) * Math.PI) * 0.045
                    : 0)
                }, ${
                  1 -
                  (s9GloveDescend > 0.72
                    ? Math.sin(Math.min(1, (s9GloveDescend - 0.72) / 0.28) * Math.PI) * 0.04
                    : 0)
                }) translate(-540, -592)`}
              >
                {/* Soft contact shadow directly beneath gloved index fingertip on glass */}
                <ellipse
                  cx={542}
                  cy={594}
                  rx={62 * s9GloveDescend}
                  ry={9 * s9GloveDescend}
                  fill="#09041C"
                  opacity={0.48}
                />

                {/* Cozy Deep-Indigo Winter Jacket Sleeve tucked seamlessly behind wrist cuff */}
                <g transform="translate(838, 192) rotate(32)">
                  <rect x={-98} y={-340} width={196} height={340} rx={22} fill="#2A1F66" />
                  <rect x={12} y={-340} width={86} height={340} rx={18} fill="#160E42" opacity={0.72} />
                  <rect x={-86} y={-330} width={15} height={320} rx={7.5} fill="#818CF8" opacity={0.42} />
                </g>

                {/* --- FINGER 5: SEPARATED PINKY FINGER (Back-Right) --- */}
                <g>
                  <path
                    d="M 854 328 L 834 410 C 826 436 814 452 796 454 C 776 456 764 438 772 418 L 802 346 Z"
                    fill="#9D174D"
                  />
                  {/* Pinky cel highlight & contrasting knit fingertip cap */}
                  <path
                    d="M 796 454 C 776 456 764 438 772 418 L 784 394 C 794 402 812 406 832 412 C 826 436 814 452 796 454 Z"
                    fill="#F472B6"
                    opacity={0.72}
                  />
                  <path
                    d="M 812 362 L 792 412"
                    fill="none"
                    stroke="#FBCFE8"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    opacity={0.45}
                  />
                </g>

                {/* --- FINGER 4: SEPARATED RING FINGER --- */}
                <g>
                  {/* Crisp dark valley shadow separating Ring from Pinky */}
                  <path
                    d="M 808 352 L 774 446 C 766 472 752 490 732 492 C 710 494 696 476 706 452 L 750 344 Z"
                    fill="#BE185D"
                  />
                  {/* Ring underside shade */}
                  <path
                    d="M 808 352 L 774 446 C 766 472 752 490 732 492 L 748 450 L 792 348 Z"
                    fill="#831843"
                    opacity={0.52}
                  />
                  {/* Contrasting rose-pink knitted fingertip cap */}
                  <path
                    d="M 732 492 C 710 494 696 476 706 452 L 718 426 C 734 436 752 440 774 446 C 766 472 752 490 732 492 Z"
                    fill="#F9A8D4"
                    opacity={0.78}
                  />
                  <path
                    d="M 754 366 L 724 442"
                    fill="none"
                    stroke="#FBCFE8"
                    strokeWidth={6}
                    strokeLinecap="round"
                    opacity={0.5}
                  />
                </g>

                {/* --- FINGER 3: SEPARATED MIDDLE FINGER --- */}
                <g>
                  <path
                    d="M 756 346 L 700 476 C 690 500 676 516 656 518 C 632 520 618 500 628 476 L 696 330 Z"
                    fill="#DB2777"
                  />
                  {/* Middle finger underside shadow plane */}
                  <path
                    d="M 756 346 L 700 476 C 690 500 676 516 656 518 L 672 474 L 738 340 Z"
                    fill="#831843"
                    opacity={0.48}
                  />
                  {/* Contrasting rose-pink knitted fingertip cap */}
                  <path
                    d="M 656 518 C 632 520 618 500 628 476 L 642 448 C 660 458 680 464 700 472 C 690 498 676 516 656 518 Z"
                    fill="#F9A8D4"
                    opacity={0.82}
                  />
                  <path
                    d="M 696 356 L 650 458"
                    fill="none"
                    stroke="#FBCFE8"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    opacity={0.55}
                  />
                </g>

                {/* --- FINGER 1: CLEARLY SEPARATED THUMB (Upper-Left) --- */}
                <g>
                  <path
                    d="M 724 226 C 662 214 594 228 548 258 C 522 276 530 316 564 320 C 606 324 654 306 704 302 Z"
                    fill="url(#p4GloveThumb)"
                  />
                  {/* Thumb underside shadow */}
                  <path
                    d="M 544 304 C 554 316 566 322 586 320 C 622 316 664 304 704 302 L 694 282 C 646 286 594 300 544 304 Z"
                    fill="#831843"
                    opacity={0.44}
                  />
                  {/* Contrasting knitted thumb cap */}
                  <path
                    d="M 564 320 C 530 316 522 276 548 258 C 562 248 578 242 592 238 C 588 262 592 288 602 314 C 588 318 574 321 564 320 Z"
                    fill="#F9A8D4"
                    opacity={0.85}
                  />
                  <path
                    d="M 568 258 Q 622 236 686 244"
                    fill="none"
                    stroke="#FCE7F3"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    opacity={0.65}
                  />
                </g>

                {/* --- FINGER 2: EXTENDED INDEX FINGER (Pointing Down to Glass at (540, 592)!) --- */}
                <g>
                  <path
                    d="M 652 286 L 716 328 L 588 552 C 578 576 564 592 540 592 C 512 592 496 566 508 540 L 634 300 Z"
                    fill="url(#p4GloveBody)"
                  />
                  {/* Hard cel-shaded underside shadow along right edge of index finger */}
                  <path
                    d="M 716 328 L 588 552 C 578 576 564 592 540 592 L 558 548 L 694 318 Z"
                    fill="#831843"
                    opacity={0.42}
                  />
                  {/* Thick contrasting knitted wool fingertip pad resting flush on glass! */}
                  <path
                    d="M 540 592 C 512 592 496 566 508 540 L 522 516 C 542 528 566 536 592 544 L 588 552 C 578 576 564 592 540 592 Z"
                    fill="#F9A8D4"
                    opacity={0.88}
                  />
                  {/* Upper highlight along index finger back */}
                  <path
                    d="M 638 312 L 522 530"
                    fill="none"
                    stroke="#FCE7F3"
                    strokeWidth={8.5}
                    strokeLinecap="round"
                    opacity={0.62}
                  />
                </g>

                {/* --- MAIN KNITTED PALM / BACK OF HAND JOINING ALL 5 FINGERS --- */}
                <g>
                  <path
                    d="M 756 172 L 882 246 L 854 334 C 844 366 820 384 786 382 L 702 356 L 648 294 C 658 250 694 206 756 172 Z"
                    fill="url(#p4GloveBody)"
                  />
                  <g clipPath="url(#p4GlovePalmClip)">
                    {/* Cel-shaded underside palm shadow */}
                    <path
                      d="M 882 246 L 854 334 C 844 366 820 384 786 382 L 702 356 L 844 222 Z"
                      fill="#831843"
                      opacity={0.34}
                    />
                    {/* Scandinavian geometric knit zig-zag band cleanly across back of glove */}
                    <path
                      d="M 692 224 L 722 230 L 728 260 L 758 266 L 764 296 L 794 302 L 800 332 L 830 338 L 836 368 L 866 374"
                      fill="none"
                      stroke="#FDE047"
                      strokeWidth={9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.9}
                    />
                    <path
                      d="M 724 192 L 754 198 L 760 228 L 790 234 L 796 264 L 826 270 L 832 300 L 862 306"
                      fill="none"
                      stroke="#FBCFE8"
                      strokeWidth={6.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.76}
                    />
                    {/* Directional Kurzgesagt wool stipple along palm shadow */}
                    <rect
                      x={640}
                      y={165}
                      width={260}
                      height={240}
                      fill="url(#p4StippleWarm)"
                      mask="url(#p4StippleMaskBottom)"
                      opacity={0.75}
                    />
                  </g>

                  {/* Crisp knuckle-web separation notches between fingers so every finger reads instantly! */}
                  <path
                    d="M 700 334 L 686 362 M 754 348 L 742 376 M 804 352 L 796 376"
                    fill="none"
                    stroke="#6B0F39"
                    strokeWidth={5}
                    strokeLinecap="round"
                    opacity={0.82}
                  />
                </g>

                {/* Chunky Flat Stepped Ribbed Golden Wool Wrist Cuff */}
                <g transform="translate(822, 206) rotate(32)">
                  <rect x={-104} y={-34} width={208} height={74} rx={22} fill="#92400E" />
                  <rect x={-104} y={-42} width={208} height={74} rx={22} fill="url(#p4GloveCuff)" />
                  <rect x={-92} y={-36} width={184} height={9} rx={4.5} fill="#FEF9C3" opacity={0.68} />
                  {Array.from({ length: 7 }, (_, r) => (
                    <line
                      key={`cuff-rib-${r}`}
                      x1={-78 + r * 26}
                      y1={-30}
                      x2={-78 + r * 26}
                      y2={24}
                      stroke="#92400E"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      opacity={0.5}
                    />
                  ))}
                </g>

                {/* Compact Stepped X-Ray Portal right on the Index Finger showing Bare Fingertip Trapped inside Wool! */}
                <g transform="translate(568, 474)">
                  <circle cx={4} cy={6} r={60} fill="#3B0764" opacity={0.52} />
                  <circle cx={0} cy={0} r={58} fill="#C084FC" opacity={0.9} />
                  <circle cx={0} cy={0} r={52} fill="#1B0D48" />
                  <g clipPath="url(#p4XrayClip)">
                    {/* Bare warm fingertip pointing down-left inside the knitted finger, stopped short of glass! */}
                    <path
                      d="M 46 -60 L -6 14 C -20 34 2 52 24 34 L 68 -36 Z"
                      fill="#FF9E64"
                    />
                    <path
                      d="M -2 32 C 8 38 18 36 28 26 L 68 -36 L 70 -10 L 22 44 Z"
                      fill="#C83E4D"
                      opacity={0.42}
                    />
                    <path
                      d="M 2 6 L 44 -54"
                      fill="none"
                      stroke="#FFE8D6"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      opacity={0.68}
                    />
                    {/* Crisp profile fingernail inside X-ray */}
                    <path
                      d="M -11 16 C -10 6 -2 -3 6 -5 C 10 -2 9 7 4 14 C -2 20 -9 22 -11 16 Z"
                      fill="#FFEAD8"
                    />
                    {/* Trapped + / - ions unable to cross the thick wool layer */}
                    {[
                      { x: 10, y: 12, s: '+' },
                      { x: 30, y: -18, s: '−' },
                    ].map((ti, idx) => (
                      <g
                        key={`trapped-${idx}`}
                        transform={`translate(${ti.x}, ${
                          ti.y + Math.sin(frame * 0.14 + idx * 1.5) * 3
                        })`}
                      >
                        <circle cx={0} cy={0} r={11} fill={ti.s === '+' ? 'url(#p4IonGold)' : 'url(#p4IonCyan)'} />
                        <text
                          x={0}
                          y={4.5}
                          textAnchor="middle"
                          fill="#1B1248"
                          fontSize={14.5}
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

                  {/* Crisp vertical double-headed distance dimension (↔) visualizing wool thickness between X-ray tip & glass */}
                  <g>
                    {/* Dashed horizontal guide from bare fingertip bottom inside X-ray to dimension bracket */}
                    <line
                      x1={474}
                      y1={518}
                      x2={554}
                      y2={518}
                      stroke="#FDE047"
                      strokeWidth={3}
                      strokeDasharray="6 6"
                      opacity={0.78}
                    />
                    {/* Soft glow behind dimension shaft */}
                    <line
                      x1={474}
                      y1={518}
                      x2={474}
                      y2={584}
                      stroke="#C084FC"
                      strokeWidth={11}
                      strokeLinecap="round"
                      opacity={0.38}
                    />
                    {/* Top and bottom end caps */}
                    <line x1={458} y1={518} x2={490} y2={518} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
                    <line x1={458} y1={584} x2={490} y2={584} stroke="#FDE047" strokeWidth={4} strokeLinecap="round" />
                    {/* Central vertical double-headed measurement arrow */}
                    <line x1={474} y1={522} x2={474} y2={580} stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" />
                    <path
                      d="M 464 532 L 474 520 L 484 532"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 464 570 L 474 582 L 484 570"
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
                <g transform={`translate(916, 506) scale(${s9ZeroPop})`}>
                  <text
                    x={0}
                    y={-6}
                    textAnchor="middle"
                    fill="#FACC15"
                    fontSize={60}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="ltr"
                    unicodeBidi="isolate"
                  >
                    0%
                  </text>
                  <rect x={-90} y={10} width={180} height={5} rx={2.5} fill="#FACC15" />
                  <text
                    x={0}
                    y={46}
                    textAnchor="middle"
                    fill="#F3E8FF"
                    fontSize={26}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                    direction="rtl"
                  >
                    تغییر میدان
                  </text>
                </g>
              ) : null}

              {/* Comedic futile-tap pop ticks when insulated winter glove touches glass */}
              <KurzgesagtPopBurst
                x={540}
                y={592}
                localFrame={s9BarrierLocal}
                color="#E9D5FF"
                secondaryColor="#FACC15"
                radius={115}
                count={8}
              />

              {/* Recurring Kurzgesagt Bird Mascot in knitted winter beanie & scarf shivering on phone edge! */}
              <g transform={`translate(148, 546) scale(${0.75 + 0.25 * s9Enter})`}>
                <KurzgesagtBird
                  frame={frame}
                  scale={0.86}
                  mood="shiver"
                  accessory="winter-hat"
                />
              </g>
            </g>
          </g>
        ) : null}

        {/* =============================================================== */}
        {/* SCENE 10: SUMMARY DUEL + 2-OPTION NEXT-VIDEO CTA (360..660f)    */}
        {/* =============================================================== */}
        {s10Op > 0.01 ? (
          <g opacity={s10Op}>
            <KurzgesagtV2Nebula localFrame={frame} tint="emerald" theme="finale" opacity={0.95} />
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

                <KurzgesagtSteppedHalo
                  cx={730}
                  cy={488}
                  rx={275 + s10WinProg * 52}
                  color="#5EEAD4"
                  accentColor="#FACC15"
                  opacity={0.95}
                />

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
                      <KurzgesagtPopBurst
                        x={0}
                        y={0}
                        localFrame={s10WinLocal}
                        color="#FACC15"
                        secondaryColor="#5EEAD4"
                        radius={265}
                        count={12}
                        duration={24}
                      />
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

                  {/* Borderless Glowing Golden + Charge Hero Orb with Proud Kurzgesagt Face */}
                  <circle cx={0} cy={-56} r={42} fill="#FACC15" opacity={0.26} />
                  <circle cx={0} cy={-56} r={30} fill="url(#p4IonGold)" />
                  <g transform="translate(0, -54)">
                    <KurzgesagtFace
                      mood={s10WinProg > 0.35 ? 'proud' : 'happy'}
                      frame={frame}
                      scale={0.38}
                      darkSurface={false}
                    />
                  </g>
                  {/* Crisp tiny golden + emblem orbiting upper-right of hero charge orb */}
                  <g transform={`translate(34, ${-86 + Math.sin(s10Local * 0.16) * 4})`}>
                    <circle cx={0} cy={0} r={12} fill="#FEF08A" />
                    <text
                      x={0}
                      y={6}
                      textAnchor="middle"
                      fill="#422006"
                      fontSize={19}
                      fontWeight={900}
                      direction="ltr"
                      unicodeBidi="isolate"
                    >
                      +
                    </text>
                  </g>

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

                    {/* Iconic Animated Kurzgesagt Bird Mascot perched cheerfully on follow banner */}
                    <g transform="translate(174, 836)">
                      <KurzgesagtBird frame={frame} scale={0.92} />
                    </g>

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
