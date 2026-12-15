import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, toPersianDigits } from '../../../engine';
import {
  KurzgesagtHeadline,
  KurzgesagtListener,
  KurzgesagtR50iBud,
  KurzgesagtTappingHand,
  LtrMetricText,
} from '../props/Cast';
import {
  AncV5WorldStage,
  KurzgesagtV5Defs,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { KEY_FRAMES } from '../timings';

// Act 2 spans frames 390..930 (local 0..540)
const S3A_END = 150; // 390..540
const S3B_END = 210; // 540..600
const S3C_END = 300; // 600..690
const S4A_END = 420; // 690..810

/**
 * Scene 3A (390..540f): 15-Microsecond Relay Speedway & 1-Second Slicer Ruler
 */
const Scene3ASpeedway: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const revealStart = 58;
  const lockAt = KEY_FRAMES.s3CounterLock - 390; // 90f
  const revealed = localFrame >= revealStart;
  const locked = localFrame >= lockAt;

  const revealPop = spring({ frame: Math.max(0, localFrame - revealStart), fps, config: { damping: 11, stiffness: 175 } });
  const lockPop = spring({ frame: Math.max(0, localFrame - lockAt), fps, config: { damping: 9, stiffness: 215 } });

  const usValue = locked
    ? 15
    : revealed
      ? Math.max(1, Math.round(interpolate(localFrame, [revealStart, lockAt], [1, 15], clampOpts)))
      : 0;

  const lapP = (localFrame * 0.048) % 1;
  const courierX = interpolate(lapP, [0, 1], [195, 810]);
  const courierY = 1045 - Math.sin(lapP * Math.PI) * 140;

  const camScale = 1.02 + interpolate(localFrame, [0, S3A_END], [0, 0.035], clampOpts);

  return (
    <AncV5WorldStage motif="cobaltSpeedway" frame={localFrame + 390} cameraScale={camScale}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S3A" />

        <g>
          <path d="M -60 1110 L 1140 1110 L 1140 1960 L -60 1960 Z" fill="#071238" />
          <line x1={-60} y1={1110} x2={1140} y2={1110} stroke="#2563EB" strokeWidth={4} opacity={0.55} />
          {[120, 280, 440, 600, 760, 920].map((gx, i) => (
            <line
              key={`s3g-${i}`}
              x1={515 + (gx - 515) * 0.45}
              y1={1110}
              x2={gx}
              y2={1560}
              stroke="#38BDF8"
              strokeWidth={2}
              opacity={0.16}
            />
          ))}
        </g>

        <g transform="translate(505, 650)">
          {!revealed ? (
            <g>
              <line x1={-310} y1={0} x2={310} y2={0} stroke="#38BDF8" strokeWidth={8} strokeLinecap="round" />
              {Array.from({ length: 11 }, (_, ti) => {
                const tx = -300 + ti * 60;
                const tall = ti % 5 === 0 ? 34 : 18;
                return <line key={`tk-${ti}`} x1={tx} y1={-tall} x2={tx} y2={tall} stroke="#7DD3FC" strokeWidth={4} strokeLinecap="round" />;
              })}
              <rect x={interpolate(localFrame, [0, 58], [-290, -24], clampOpts)} y={-42} width={18} height={84} rx={6} fill="#FACC15" />
              <text
                x={0}
                y={-68}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={44}
                fontWeight={900}
                fill="#FEF08A"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 13, 46, 0.96))' }}
              >
                کلِ این چرخه در چه زمانی؟
              </text>
              <text x={0} y={82} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={32} fontWeight={800} fill="#BAE6FD" direction="rtl">
                یک ثانیه تقسیم بر یک میلیون!
              </text>
            </g>
          ) : (
            <g transform={`scale(${clamp(revealPop, 0, 1.04) * (locked ? 1 + clamp(lockPop, 0, 1) * 0.06 : 1)})`}>
              <g transform={`rotate(${localFrame * 3.5})`}>
                <circle cx={0} cy={0} r={184} fill="none" stroke="#38BDF8" strokeWidth={6} strokeDasharray="36 22" opacity={0.48} />
              </g>
              <g transform={`rotate(${-localFrame * 5.2})`}>
                <circle cx={0} cy={0} r={152} fill="none" stroke="#FACC15" strokeWidth={5} strokeDasharray="16 20" opacity={0.62} />
              </g>
              <SteppedHalo cx={0} cy={0} rx={162} color={locked ? '#2EE6A6' : '#38BDF8'} innerColor="#FEF08A" opacity={0.55} />

              <text
                x={0}
                y={30}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={156}
                fontWeight={900}
                fill={locked ? '#FEF08A' : '#FFFFFF'}
                style={{ filter: 'drop-shadow(0 8px 0 rgba(7, 13, 46, 0.96))' }}
              >
                {toPersianDigits(String(usValue))}
              </text>
              <text
                x={0}
                y={96}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={42}
                fontWeight={900}
                fill="#5EEAD4"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 13, 46, 0.96))' }}
              >
                میلیونمِ ثانیه!
              </text>
              <LtrMetricText x={0} y={138} text="0.000015 s  (15 μs)" size={23} color="#7DD3FC" />
            </g>
          )}
        </g>

        <g>
          <path d="M 195 1045 Q 502 765 810 1045" fill="none" stroke="#1E3A8A" strokeWidth={22} strokeLinecap="round" />
          <path
            d="M 195 1045 Q 502 765 810 1045"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={7}
            strokeDasharray="24 18"
            strokeDashoffset={-localFrame * 14}
            strokeLinecap="round"
          />

          {[
            { x: 195, y: 1045, label: '۱. میکروفون', accent: '#FB7185', active: lapP < 0.34, kind: 'mic' as const },
            { x: 502, y: 905, label: '۲. چیپ ANC', accent: '#FACC15', active: lapP >= 0.34 && lapP < 0.72, kind: 'chip' as const },
            { x: 810, y: 1045, label: '۳. ضدِ صدا', accent: '#2EE6A6', active: lapP >= 0.72, kind: 'driver' as const },
          ].map((st, idx) => (
            <g key={`st-${idx}`} transform={`translate(${st.x}, ${st.y})`}>
              <ellipse cx={0} cy={66} rx={72} ry={20} fill="#040B24" opacity={0.62} />
              <circle cx={0} cy={0} r={58} fill="#0C1C4A" stroke={st.accent} strokeWidth={st.active ? 8 : 4.5} />
              <circle cx={0} cy={0} r={46} fill="#142B66" />

              {st.kind === 'mic' ? (
                <g>
                  <rect x={-14} y={-28} width={28} height={38} rx={14} fill="#FB7185" />
                  <line x1={-9} y1={-16} x2={9} y2={-16} stroke="#881337" strokeWidth={3} strokeLinecap="round" />
                  <line x1={-9} y1={-8} x2={9} y2={-8} stroke="#881337" strokeWidth={3} strokeLinecap="round" />
                  <path d="M -22 -4 A 22 22 0 0 0 22 -4" fill="none" stroke="#FECDD3" strokeWidth={4.5} strokeLinecap="round" />
                  <line x1={0} y1={18} x2={0} y2={28} stroke="#FECDD3" strokeWidth={4.5} strokeLinecap="round" />
                  <line x1={-12} y1={28} x2={12} y2={28} stroke="#FECDD3" strokeWidth={4.5} strokeLinecap="round" />
                </g>
              ) : st.kind === 'chip' ? (
                <g>
                  {[-14, 0, 14].map((p, pi) => (
                    <g key={`pin-${pi}`}>
                      <line x1={p} y1={-32} x2={p} y2={-22} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                      <line x1={p} y1={22} x2={p} y2={32} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                      <line x1={-32} y1={p} x2={-22} y2={p} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                      <line x1={22} y1={p} x2={32} y2={p} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                    </g>
                  ))}
                  <rect x={-22} y={-22} width={44} height={44} rx={8} fill="#1E293B" stroke="#FACC15" strokeWidth={4} />
                  <rect x={-11} y={-11} width={22} height={22} rx={4} fill="#F59E0B" />
                  <circle cx={0} cy={0} r={5} fill="#FEF08A" />
                </g>
              ) : (
                <g>
                  <path d="M -24 -10 L -10 -10 L 6 -24 L 6 24 L -10 10 L -24 10 Z" fill="#2EE6A6" />
                  <path d="M 14 -14 Q 26 0 14 14" fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" />
                  <path d="M 22 -22 Q 38 0 22 22" fill="none" stroke="#5EEAD4" strokeWidth={4} strokeLinecap="round" />
                </g>
              )}

              <text
                x={0}
                y={102}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={29}
                fontWeight={900}
                fill="#FFFFFF"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 13, 46, 0.96))' }}
              >
                {st.label}
              </text>
            </g>
          ))}

          <g transform={`translate(${courierX}, ${courierY})`}>
            <circle cx={0} cy={0} r={20} fill="#FEF08A" />
            <circle cx={0} cy={0} r={34} fill="#FACC15" opacity={0.28} />
          </g>
        </g>

        <PopBurst x={505} y={650} localFrame={localFrame - lockAt} color="#FEF08A" secondary="#2EE6A6" radius={225} rays={14} />
        <KurzgesagtHeadline text="سرعتِ باورنکردنی!" subText="کلِ پردازش در ۱۵ میکروثانیه" size={72} y={336} />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 3B (540..600f): Authentic Anatomical Kurzgesagt Blinking Eye + Properly Aligned RTL Bars!
 * Fixes from Visual Audit:
 * - FIXED clipped RTL text (`textAnchor="start"` with `direction="rtl"` anchors cleanly at right edge x=+335
 *   and flows leftward strictly inside the 680px bar track!).
 * - Redesigned the eye completely so it reads unmistakably as an authentic human eye (warm skin eyelid,
 *   arched dark eyebrow, sleek dark-navy lash line, rich amber-hazel iris with dark limbal ring — ZERO purple-lip look!).
 */
const Scene3BBlinkRace: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const dur = S3B_END - S3A_END; // 60f
  const progress = clamp(localFrame / (dur - 4), 0, 1);
  // Natural fast-down, smooth-open blink curve (shows open eye clearly, closes gently, reopens)
  const blinkP = interpolate(localFrame, [6, 26, 36, 56], [0, 0.92, 0.92, 0.08], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const upperLidY = interpolate(blinkP, [0, 1], [-172, 34], clampOpts);
  const lowerLidY = interpolate(blinkP, [0, 1], [172, 20], clampOpts);
  const cycles = Math.round(progress * 20000);
  const fastLap = (localFrame * 0.22) % 1;

  return (
    <AncV5WorldStage motif="amberBlink" frame={localFrame + 540} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S3B" />
        <defs>
          <clipPath id="v5EyeAperture">
            <path d="M -255 0 C -175 -138 175 -138 255 0 C 175 138 -175 138 -255 0 Z" />
          </clipPath>
        </defs>

        {/* AUTHENTIC HUMAN KURZGESAGT EYE WITH EYEBROW, SKIN EYELID & DARK LASHES */}
        <g transform="translate(505, 690) scale(0.92)">
          {/* Soft warm skin-toned eye-socket medallion */}
          <ellipse cx={0} cy={-16} rx={320} ry={220} fill="#46183D" opacity={0.55} />
          <ellipse cx={0} cy={-8} rx={296} ry={192} fill="#E69D73" opacity={0.14} />

          {/* Expressive Arched Eyebrow (Instantly signals "human eye"!) */}
          <path
            d={`M -238 ${-170 + blinkP * 14} Q -18 ${-238 + blinkP * 18} 238 ${-160 + blinkP * 14}`}
            fill="none"
            stroke="#1E103B"
            strokeWidth={28}
            strokeLinecap="round"
          />
          <path
            d={`M -216 ${-174 + blinkP * 14} Q -18 ${-232 + blinkP * 18} 206 ${-166 + blinkP * 14}`}
            fill="none"
            stroke="#3B1A54"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.65}
          />

          {/* Soft recessed orbital crease above upper eyelid */}
          <path
            d="M -250 -46 Q 0 -186 250 -46"
            fill="none"
            stroke="#9C4D4B"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.7}
          />

          <g clipPath="url(#v5EyeAperture)">
            {/* Clean White Sclera with subtle top cast shadow */}
            <rect x={-270} y={-160} width={540} height={320} fill="#FFFDF7" />
            <ellipse cx={0} cy={-110 + blinkP * 75} rx={280} ry={88} fill="#CBD5E1" opacity={0.5} />

            {/* Detailed Honey-Amber Iris + Dark Limbal Ring */}
            <circle cx={0} cy={0} r={104} fill="#78350F" />
            <circle cx={0} cy={0} r={94} fill="#D97706" />
            <circle cx={0} cy={0} r={76} fill="#F59E0B" />
            {Array.from({ length: 16 }, (_, i) => (
              <line
                key={`iris-${i}`}
                x1={Math.cos((i / 16) * Math.PI * 2) * 48}
                y1={Math.sin((i / 16) * Math.PI * 2) * 48}
                x2={Math.cos((i / 16) * Math.PI * 2) * 90}
                y2={Math.sin((i / 16) * Math.PI * 2) * 90}
                stroke="#92400E"
                strokeWidth={3.5}
                opacity={0.42}
              />
            ))}
            <circle cx={0} cy={0} r={44} fill="#140B29" />
            {/* Crisp wet cornea catchlights */}
            <circle cx={-26} cy={-26} r={17} fill="#FFFFFF" opacity={0.95} />
            <circle cx={22} cy={22} r={8.5} fill="#FEF08A" opacity={0.78} />

            {/* Warm Skin-Toned Upper Eyelid sweeping naturally downward */}
            <path d={`M -270 -180 L 270 -180 L 270 0 Q 0 ${upperLidY} -270 0 Z`} fill="#E89D72" />
            <path d={`M -270 -180 L 270 -180 L 270 -28 Q 0 ${upperLidY - 26} -270 -28 Z`} fill="#D4845C" opacity={0.65} />
            {/* Crisp dark-navy upper lash rim */}
            <path d={`M -262 0 Q 0 ${upperLidY} 262 0`} fill="none" stroke="#1E103B" strokeWidth={13} strokeLinecap="round" />

            {/* Subtle Lower Eyelid */}
            <path d={`M -270 180 L 270 180 L 270 0 Q 0 ${lowerLidY} -270 0 Z`} fill="#D6865E" />
            <path d={`M -262 0 Q 0 ${lowerLidY} 262 0`} fill="none" stroke="#591C42" strokeWidth={6} strokeLinecap="round" />
          </g>

          {/* Subtle clean dark-navy outer eye contour (NO thick yellow lips!) */}
          <path d="M -255 0 C -175 -138 175 -138 255 0" fill="none" stroke="#1E103B" strokeWidth={12} strokeLinecap="round" />
          <path d="M -255 0 C -175 138 175 138 255 0" fill="none" stroke="#783556" strokeWidth={6} strokeLinecap="round" opacity={0.8} />

          {/* Swept Dark Eyelashes along outer upper corner */}
          {[
            [175, -52, 212, -84],
            [212, -30, 254, -54],
            [238, -8, 278, -22],
          ].map(([x1, y1, x2, y2], li) => (
            <line
              key={`elash-${li}`}
              x1={x1}
              y1={y1 + blinkP * 32}
              x2={x2}
              y2={y2 + blinkP * 44}
              stroke="#1E103B"
              strokeWidth={8}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* SIDE-BY-SIDE RACE TRACK COMPARISON (FIXED RTL ALIGNMENT — ZERO CLIPPING!) */}
        <g transform="translate(505, 995)">
          <text
            x={336}
            y={-20}
            textAnchor="start"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={31}
            fontWeight={900}
            fill="#FDE68A"
            direction="rtl"
          >
            یک پلک زدن (۳۰۰ میلی‌ثانیه)
          </text>
          <rect x={-340} y={0} width={680} height={38} rx={19} fill="#2A0F3B" stroke="#F59E0B" strokeWidth={3} />
          <rect x={-340} y={0} width={Math.max(42, 680 * progress)} height={38} rx={19} fill="#F59E0B" />
          <circle cx={-340 + Math.max(42, 680 * progress)} cy={19} r={14} fill="#FEF08A" />

          <g transform="translate(0, 126)">
            <text
              x={336}
              y={-20}
              textAnchor="start"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={31}
              fontWeight={900}
              fill="#5EEAD4"
              direction="rtl"
            >
              چرخه‌ی حذف نویز ANC در همین لحظه:
            </text>
            <rect x={-340} y={0} width={680} height={44} rx={22} fill="#0F2A38" stroke="#2EE6A6" strokeWidth={4} />
            <rect x={-330 + fastLap * 510} y={6} width={150} height={32} rx={16} fill="#2EE6A6" />
            <rect x={-330 + ((fastLap + 0.5) % 1) * 510} y={11} width={96} height={22} rx={11} fill="#FEF08A" opacity={0.85} />

            <text
              x={0}
              y={114}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={72}
              fontWeight={900}
              fill="#2EE6A6"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(16, 8, 36, 0.96))' }}
            >
              {`${toPersianDigits(cycles.toLocaleString('en-US'))} بار سریع‌تر!`}
            </text>
          </g>
        </g>

        <KurzgesagtHeadline text="سریع‌تر از یک پلک زدن" size={74} y={336} />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 3C (600..690f): Seamless Organic Side-Profile Ear & Canal Medical Cutaway!
 * Fixes from Visual Audit:
 * - Eliminated the sharp artificial vertical seam between the yellow ear and pink block!
 *   Now a continuous warm skin-toned side-profile head silhouette seamlessly frames the outer ear,
 *   with a clean rounded anatomical cutaway window inset inside revealing the ear canal & eardrum!
 * - True-to-life matte Anker Soundcore R50i NC earbud seated snugly in the concha bowl!
 */
const Scene3CEarCanal: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const interceptAt = 52;
  const attackP = interpolate(localFrame, [4, interceptAt], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const intercepted = localFrame >= interceptAt;
  const calmPop = spring({ frame: Math.max(0, localFrame - interceptAt), fps, config: { damping: 10, stiffness: 195 } });

  const noiseX = interpolate(attackP, [0, 0.35, 1], [155, 365, 602]);
  const noiseY = interpolate(attackP, [0, 0.35, 0.65, 1], [772, 798, 868, 868]);
  const antiX = interpolate(localFrame, [22, interceptAt], [385, 602], clampOpts);

  return (
    <AncV5WorldStage motif="anatomyRose" frame={localFrame + 600} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S3C" />

        <g transform="translate(0, 30)">
          {/* 1. CONTINUOUS WARM SKIN-TONED SIDE-PROFILE HEAD & OUTER EAR SILHOUETTE (No hard vertical cut!) */}
          <path
            d="M 248 566 C 142 548 82 652 92 796 C 100 896 122 975 130 1044 C 138 1126 196 1160 256 1134 C 425 1196 670 1198 866 1152 C 918 1134 934 1034 934 872 C 934 710 916 612 864 592 C 670 540 420 538 248 566 Z"
            fill="#F5A670"
          />
          {/* Subtle warm cheek/temple shading around cutaway edge */}
          <path
            d="M 248 566 C 420 538 670 540 864 592 C 916 612 934 710 934 872 C 934 1034 918 1134 866 1152 C 670 1198 425 1196 256 1134 C 242 965 242 745 248 566 Z"
            fill="#EA955E"
            opacity={0.55}
          />

          {/* Sculpted Outer Ear Helix, Antihelix & Earlobe seamlessly part of the skin contour */}
          <path
            d="M 240 622 C 156 612 122 690 130 800 C 136 882 156 944 164 1016 C 170 1070 206 1092 246 1076"
            fill="none"
            stroke="#D9824C"
            strokeWidth={20}
            strokeLinecap="round"
          />
          <path
            d="M 246 686 C 190 684 172 742 182 815 C 190 874 208 918 232 944"
            fill="none"
            stroke="#C26A38"
            strokeWidth={13}
            strokeLinecap="round"
            opacity={0.72}
          />

          {/* 2. INSET ROUNDED MEDICAL CUTAWAY WINDOW (Clean beveled rim revealing inner tissue!) */}
          <path
            d="M 262 628 C 412 586 645 588 838 632 C 884 646 894 726 894 872 C 894 1018 878 1098 834 1114 C 642 1156 410 1154 262 1110 C 234 975 234 762 262 628 Z"
            fill="#88284B"
            stroke="#FDBA74"
            strokeWidth={10}
          />
          <path
            d="M 274 646 C 418 608 640 610 824 650 C 864 662 872 734 872 872 C 872 1008 858 1080 820 1094 C 638 1134 416 1132 274 1092 C 250 968 250 770 274 646 Z"
            fill="#B8385A"
          />
          <path
            d="M 274 646 C 418 608 640 610 824 650 C 864 662 872 734 872 872 C 872 1008 858 1080 820 1094 C 638 1134 416 1132 274 1092 C 250 968 250 770 274 646 Z"
            fill="url(#v5S3CStippleWarm)"
            mask="url(#v5S3CStippleMaskDiag)"
          />

          {/* Concha bowl entrance & tapered organic ear canal */}
          <ellipse cx={264} cy={872} rx={52} ry={90} fill="#5C1838" />
          <path
            d="M 264 780 C 418 772 566 756 742 780 L 742 960 C 566 984 418 968 264 960 Z"
            fill="#38102C"
            stroke="#FDA4AF"
            strokeWidth={5.5}
          />
          <path
            d="M 274 808 C 418 800 566 788 732 808 L 732 932 C 566 952 418 940 274 932 Z"
            fill="#240920"
          />

          {/* Translucent Glowing Eardrum + Cochlea */}
          <g transform="translate(748, 868)">
            <SteppedHalo cx={0} cy={0} rx={98} ry={116} color={intercepted ? '#2EE6A6' : '#FEF08A'} opacity={0.55} />
            <ellipse cx={0} cy={0} rx={24} ry={96} fill={intercepted ? '#5EEAD4' : '#FDE68A'} stroke="#FFFFFF" strokeWidth={5.5} transform="rotate(-10)" />
            <ellipse cx={-4} cy={0} rx={10} ry={52} fill="#FFFFFF" opacity={0.5} transform="rotate(-10)" />
            <path
              d="M 36 -18 C 72 -50 108 -22 96 20 C 84 52 52 42 62 14 C 68 -4 86 2 78 16"
              fill="none"
              stroke="#FECDD3"
              strokeWidth={8}
              strokeLinecap="round"
              opacity={0.78}
            />
            <text
              x={8}
              y={144}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={31}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(36, 9, 32, 0.96))' }}
            >
              پرده‌ی گوش (ایمن!)
            </text>
          </g>

          {/* Authentic Matte Anker Soundcore R50i NC Earbud Nestled Snugly in Concha Bowl */}
          <g transform="translate(278, 882) rotate(5) scale(0.86)">
            <KurzgesagtR50iBud x={0} y={0} scale={1} flipX frame={localFrame} accentGlow="#2EE6A6" stipplePrefix="v5S3C" />
          </g>

          <path
            d="M 155 772 Q 290 754 378 848 L 602 868"
            fill="none"
            stroke="#FB7185"
            strokeWidth={3.5}
            strokeDasharray="10 10"
            opacity={intercepted ? 0.16 : 0.45}
          />

          {/* Curved Acoustic Pressure Wavefronts */}
          {!intercepted ? (
            <g>
              <g transform={`translate(${noiseX}, ${noiseY})`}>
                <path d="M -26 -42 Q 12 0 -26 42" fill="none" stroke="#FB7185" strokeWidth={11} strokeLinecap="round" />
                <path d="M -4 -54 Q 40 0 -4 54" fill="none" stroke="#FDA4AF" strokeWidth={8} strokeLinecap="round" />
                <path d="M 18 -32 Q 46 0 18 32" fill="none" stroke="#FFE4E6" strokeWidth={5} strokeLinecap="round" />
              </g>
              {localFrame >= 22 ? (
                <g transform={`translate(${antiX}, 868)`}>
                  <path d="M 22 -56 Q -24 0 22 56" fill="none" stroke="#2EE6A6" strokeWidth={12} strokeLinecap="round" />
                  <path d="M -4 -40 Q -40 0 -4 40" fill="none" stroke="#5EEAD4" strokeWidth={7.5} strokeLinecap="round" opacity={0.82} />
                </g>
              ) : null}
            </g>
          ) : (
            <g transform={`translate(602, 868) scale(${clamp(calmPop, 0, 1.08)})`}>
              <circle cx={0} cy={0} r={44} fill="#064E3B" stroke="#2EE6A6" strokeWidth={7} />
              <path d="M -16 2 L -4 15 L 19 -13" fill="none" stroke="#FEF08A" strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" />
              <text
                x={0}
                y={-68}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={33}
                fontWeight={900}
                fill="#5EEAD4"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(36, 9, 32, 0.96))' }}
              >
                قبل از رسیدن حذف شد!
              </text>
            </g>
          )}

          <PopBurst x={602} y={868} localFrame={localFrame - interceptAt} color="#2EE6A6" secondary="#FEF08A" radius={185} rays={12} />
        </g>

        <KurzgesagtHeadline text="قبل از رسیدن به گوش!" subText="مهارِ صدا درست داخلِ کانالِ گوش" size={72} y={336} />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 4A (690..810f): Clean Sunlit Street Promenade with Distinct Standing Characters!
 * Fixes from Visual Audit:
 * - Differentiated the two characters (waving friend has wavy hair + designer glasses + terracotta jacket;
 *   hero has quiff hair + sky hoodie + R50i NC) with natural tapered trousers and rounded sneakers.
 * - Softened and de-cluttered background buildings/trees so the foreground character interaction
 *   and golden acoustic shock-wave arcs pop cleanly!
 */
const Scene4ASuddenCall: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const shoutAt = KEY_FRAMES.s4SpikeJump - 690; // 35f
  const shouted = localFrame >= shoutAt;
  const shoutPop = spring({ frame: Math.max(0, localFrame - shoutAt), fps, config: { damping: 9, stiffness: 220 } });
  const lagAt = shoutAt + KEY_FRAMES.s4MintDelayFrames; // 43f
  const boltP = interpolate(localFrame, [shoutAt, shoutAt + 26], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const turnedBack = localFrame >= shoutAt + 22;
  const shake = localFrame >= shoutAt && localFrame <= shoutAt + 10 ? (shoutAt + 10 - localFrame) * 0.8 : 0;

  return (
    <AncV5WorldStage motif="sunlitStreet" frame={localFrame + 690} cameraScale={1.03} shake={shake}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S4A" />

        {/* 1. CLEAN ATMOSPHERIC BACKGROUND TOWNHOUSES (Pushed softly back so foreground cast pops!) */}
        <g opacity={0.78}>
          <g transform={`translate(${localFrame * 0.32}, 0)`}>
            <path d="M 110 515 L 295 515 C 312 515 318 489 298 481 C 296 457 264 447 244 463 C 228 437 180 441 168 471 C 142 467 110 487 110 515 Z" fill="#E0F2FE" opacity={0.85} />
          </g>

          {/* Left Townhouse */}
          <polygon points="10,700 135,624 260,700" fill="#9A3412" />
          <rect x={24} y={700} width={222} height={384} fill="#184368" />
          <rect x={165} y={700} width={81} height={384} fill="#123452" />
          <path d="M 54 795 L 54 745 A 22 22 0 0 1 98 745 L 98 795 Z" fill="#FEF08A" opacity={0.58} />
          <path d="M 122 795 L 122 745 A 22 22 0 0 1 166 745 L 166 795 Z" fill="#BAE6FD" opacity={0.5} />

          {/* Center-Left Apartment */}
          <rect x={268} y={625} width={220} height={459} fill="#184F70" />
          <rect x={258} y={612} width={240} height={16} rx={5} fill="#38BDF8" opacity={0.42} />
          <rect x={412} y={625} width={76} height={459} fill="#113A54" />
          {[665, 745].map((wy, i) => (
            <g key={`b2w-${i}`}>
              <rect x={294} y={wy} width={44} height={52} rx={8} fill="#BAE6FD" opacity={0.48} />
              <rect x={358} y={wy} width={44} height={52} rx={8} fill={i === 1 ? '#FEF08A' : '#BAE6FD'} opacity={0.55} />
            </g>
          ))}

          {/* Center-Right Café Building */}
          <rect x={515} y={695} width={250} height={389} fill="#1C4B70" />
          <rect x={685} y={695} width={80} height={389} fill="#143854" />
          <path d="M 555 830 L 555 755 A 45 45 0 0 1 645 755 L 645 830 Z" fill="#FDE68A" opacity={0.45} />

          {/* Right Tower */}
          <rect x={785} y={645} width={250} height={439} fill="#153E61" />
          <rect x={810} y={614} width={160} height={32} fill="#235780" />

          {/* Two cleanly positioned edge trees (NO trees stuck behind the characters' heads!) */}
          {[76, 945].map((tx, i) => (
            <g key={`otree-${i}`} transform={`translate(${tx}, 1082)`}>
              <path d="M -8 0 L -5 -105 L 5 -105 L 10 0 Z" fill="#78350F" />
              <circle cx={-26} cy={-112} r={38} fill="#059669" />
              <circle cx={28} cy={-106} r={34} fill="#047857" />
              <circle cx={0} cy={-138} r={46} fill="#10B981" />
            </g>
          ))}

          {/* Vintage Streetlamp tucked cleanly between buildings */}
          <g transform="translate(448, 1082)">
            <rect x={-4.5} y={-225} width={9} height={225} fill="#1E293B" />
            <path d="M 0 -225 Q 0 -252 30 -248" fill="none" stroke="#1E293B" strokeWidth={7} strokeLinecap="round" />
            <circle cx={32} cy={-240} r={12} fill="#FEF08A" opacity={0.8} />
          </g>
        </g>

        {/* Grounded Tiled Promenade Sidewalk */}
        <g>
          <rect x={-40} y={1082} width={1160} height={860} fill="#0E3052" />
          <rect x={-40} y={1082} width={1160} height={24} fill="#38BDF8" opacity={0.32} />
          {[140, 340, 540, 740, 940].map((sx, i) => (
            <line key={`swl-${i}`} x1={sx} y1={1106} x2={sx + (sx - 540) * 0.28} y2={1450} stroke="#1E4E79" strokeWidth={3} opacity={0.48} />
          ))}
        </g>

        {/* 2. STEADY AMBIENT TRAFFIC HUM BOUNCING OFF RIGHT EDGE OF QUIET BUBBLE */}
        <g transform="translate(888, 920)" opacity={0.78}>
          {[0, 1].map((ri) => {
            const p = ((localFrame * 0.05 + ri * 0.5) % 1 + 1) % 1;
            const wx = interpolate(p, [0, 1], [54, -12]);
            return (
              <path
                key={`hum-${ri}`}
                d={`M ${wx} -38 Q ${wx - 20} 0 ${wx} 38`}
                fill="none"
                stroke="#FB7185"
                strokeWidth={5.5}
                strokeLinecap="round"
                opacity={Math.sin(p * Math.PI)}
              />
            );
          })}
        </g>

        {/* 3. SLEEK HERO QUIET BUBBLE (Clean subtle rim, zero visual clutter) */}
        <g transform="translate(682, 958)">
          <circle
            cx={0}
            cy={0}
            r={178}
            fill="#0D9488"
            fillOpacity={0.18}
            stroke={shouted ? '#FACC15' : '#2EE6A6'}
            strokeWidth={5}
            strokeDasharray={shouted ? '18 14' : 'none'}
            opacity={0.85}
          />
          {localFrame >= lagAt ? (
            <circle
              cx={0}
              cy={0}
              r={interpolate(localFrame, [lagAt, lagAt + 24], [48, 198], clampOpts)}
              fill="none"
              stroke="#2EE6A6"
              strokeWidth={6}
              opacity={interpolate(localFrame, [lagAt, lagAt + 24], [0.85, 0], clampOpts)}
            />
          ) : null}
        </g>

        {/* 4. DISTINCT STANDING FRIEND WAVING (Wavy Hair + Glasses + Warm Terracotta Jacket!) */}
        <KurzgesagtListener
          x={222}
          y={940}
          scale={0.88}
          facing="right"
          pose="standing"
          mood="happy"
          jacketColor="#EA580C"
          jacketShade="#C2410C"
          pantsColor="#334155"
          hairColor="#3B1A4A"
          hairStyle="wavy"
          glasses
          wearingBud={false}
          waving
          frame={localFrame}
        />

        {/* 5. DISTINCT STANDING HERO LISTENER TURNING BACK WHEN SHOUT SLIPS PAST ANC */}
        <KurzgesagtListener
          x={682}
          y={940}
          scale={0.92}
          facing={turnedBack ? 'left' : 'right'}
          pose="standing"
          mood={turnedBack ? 'surprised' : 'peaceful'}
          jacketColor="#0EA5E9"
          jacketShade="#0369A1"
          pantsColor="#0F172A"
          hairStyle="quiff"
          wearingBud
          frame={localFrame}
        />

        {/* 6. DYNAMIC CURVED GOLDEN ACOUSTIC SHOCK-WAVE ARCS */}
        {shouted ? (
          <g>
            {[0, 1, 2, 3].map((wi) => {
              const dist = interpolate(boltP, [0, 1], [40, 336]) - wi * 56;
              if (dist < 10) return null;
              const wx = 290 + dist;
              const wy = 885 + Math.sin(wi * 1.1) * 5;
              const h = 26 + wi * 13;
              return (
                <path
                  key={`sharc-${wi}`}
                  d={`M ${wx} ${wy - h} Q ${wx + 32} ${wy} ${wx} ${wy + h}`}
                  fill="none"
                  stroke={wi === 0 ? '#FFFFFF' : '#FACC15'}
                  strokeWidth={wi === 0 ? 9.5 : 7.5 - wi}
                  strokeLinecap="round"
                  opacity={1 - wi * 0.16}
                />
              );
            })}

            <g transform={`translate(345, 700) scale(${clamp(shoutPop, 0, 1.06)})`}>
              <polygon points="-72,44 -106,86 -34,50" fill="#FACC15" />
              <rect x={-154} y={-50} width={308} height={100} rx={34} fill="#FACC15" />
              <text x={0} y={16} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={46} fontWeight={900} fill="#1E103B" direction="rtl">
                «هی! صبر کن!»
              </text>
            </g>
          </g>
        ) : null}

        <PopBurst x={608} y={885} localFrame={localFrame - (shoutAt + 18)} color="#FACC15" secondary="#FB7185" radius={148} />
        <KurzgesagtHeadline
          text="صدای ناگهانی رد می‌شه!"
          subText="نویز یکنواخت حذف، ولی صدای ناگهانی شنیده می‌شه"
          size={72}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 4B (810..930f): Anatomical Kurzgesagt Hand Tapping True-to-Life R50i NC Stem Touch Pad!
 */
const Scene4BTransparency: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const tapAt = KEY_FRAMES.s4TouchRipple - 810; // 50f
  const tapped = localFrame >= tapAt;
  const bloomP = spring({ frame: Math.max(0, localFrame - tapAt), fps, config: { damping: 11, stiffness: 145 } });
  const handP = interpolate(localFrame, [10, tapAt, tapAt + 24], [0, 1, 0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  // Aim fingertip directly onto the Soundcore 'd' touch pad on the real R50i NC stem!
  const handX = interpolate(handP, [0, 1], [150, 466]);
  const handY = interpolate(handP, [0, 1], [1145, 982]);
  const rippleP = interpolate(localFrame, [tapAt, tapAt + 34], [0, 1], clampOpts);

  return (
    <AncV5WorldStage motif="goldenTransparency" frame={localFrame + 810} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S4B" />

        <SteppedHalo
          cx={515}
          cy={895}
          rx={205 + clamp(bloomP, 0, 1) * 255}
          color={tapped ? '#FDE047' : '#2EE6A6'}
          innerColor="#FEF9C3"
          opacity={tapped ? 0.62 : 0.35}
        />

        {/* 8-BLADE CIRCULAR ACOUSTIC IRIS SHUTTER */}
        <g transform="translate(515, 895)">
          <circle
            cx={0}
            cy={0}
            r={interpolate(clamp(bloomP, 0, 1), [0, 1], [192, 298])}
            fill="none"
            stroke={tapped ? '#FEF08A' : '#5EEAD4'}
            strokeWidth={5}
            strokeDasharray="18 16"
            opacity={0.62}
          />
          {Array.from({ length: 8 }, (_, idx) => {
            const angle = idx * 45 + interpolate(clamp(bloomP, 0, 1), [0, 1], [0, 32]);
            const bladeOffset = interpolate(clamp(bloomP, 0, 1), [0, 1], [132, 265]);
            return (
              <g key={`irisb-${idx}`} transform={`rotate(${angle}) translate(0, ${-bladeOffset})`}>
                <path
                  d="M -54 18 Q 0 -42 54 18 L 28 46 Q 0 18 -28 46 Z"
                  fill={tapped ? (idx % 2 === 0 ? '#FACC15' : '#5EEAD4') : '#0F766E'}
                  stroke="#FEF08A"
                  strokeWidth={tapped ? 3.5 : 2.5}
                  opacity={tapped ? 0.9 : 0.74}
                />
              </g>
            );
          })}
        </g>

        <KurzgesagtR50iBud
          x={518}
          y={895}
          scale={1.42}
          rotate={-6}
          frame={localFrame}
          accentGlow={tapped ? '#FACC15' : '#2EE6A6'}
          stipplePrefix="v5S4B"
        />

        {tapped && rippleP < 1 ? (
          <circle
            cx={558}
            cy={935}
            r={16 + rippleP * 145}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={8 * (1 - rippleP)}
            opacity={1 - rippleP}
          />
        ) : null}

        {tapped ? (
          <g opacity={clamp(bloomP, 0, 1)}>
            <g transform={`translate(760, ${645 + Math.sin(localFrame * 0.16) * 8})`}>
              <ellipse cx={0} cy={0} rx={36} ry={28} fill="#38BDF8" />
              <ellipse cx={-10} cy={8} rx={22} ry={16} fill="#FEF08A" />
              <polygon points="-34,-4 -54,4 -32,12" fill="#F97316" />
              <circle cx={-16} cy={-8} r={5} fill="#0F172A" />
              <circle cx={-17.5} cy={-9.5} r={1.8} fill="#FFFFFF" />
              <polygon points="30,-6 58,-18 46,12" fill="#0284C7" />
            </g>
            <g transform="translate(235, 815)">
              <path d="M -20 -45 Q 25 0 -20 45" fill="none" stroke="#FEF08A" strokeWidth={8} strokeLinecap="round" />
              <path d="M 10 -65 Q 68 0 10 65" fill="none" stroke="#5EEAD4" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
            </g>
          </g>
        ) : null}

        {handP > 0.02 ? (
          <KurzgesagtTappingHand x={handX} y={handY} rotate={-24} opacity={clamp(handP * 2.2, 0, 1)} />
        ) : null}

        <PopBurst x={558} y={935} localFrame={localFrame - tapAt} color="#FACC15" secondary="#5EEAD4" radius={148} rays={10} />

        <KurzgesagtHeadline
          text={tapped ? 'صدای محیط باز شد!' : 'با یک لمسِ ساده'}
          subText={tapped ? 'حالتِ شفافیت (Transparency) فعال' : 'هر وقت بخوای، دنیا رو می‌شنوی'}
          size={74}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

export const Act2SpeedAndLimits: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < S3A_END) {
    return <Scene3ASpeedway localFrame={local} fps={fps} />;
  }
  if (local < S3B_END) {
    return <Scene3BBlinkRace localFrame={local - S3A_END} />;
  }
  if (local < S3C_END) {
    return <Scene3CEarCanal localFrame={local - S3B_END} fps={fps} />;
  }
  if (local < S4A_END) {
    return <Scene4ASuddenCall localFrame={local - S3C_END} fps={fps} />;
  }
  return <Scene4BTransparency localFrame={local - S4A_END} fps={fps} />;
};
