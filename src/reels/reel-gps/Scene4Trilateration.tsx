import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PALETTE, TIMING, TYPOGRAPHY, toPersianDigits } from './constants';

// هندسه دقیق ریاضی (فیثاغورثی) در ابعاد 1080x1920 تا هر سه دایره دقیقاً روی TARGET هم را قطع کنند:
// فاصله SAT1 و SAT2 تا TARGET دقیقاً 240 (مثلث 3-4-5 × 48)
// فاصله SAT3 تا TARGET دقیقاً 221 (مثلث 8-15-17 × 13)
const TARGET = { x: 540, y: 1090 };
const FALSE_POINT = { x: 540, y: 802 };

const SAT1 = { x: 348, y: 946, r: 240, color: PALETTE.amberGlow };
const SAT2 = { x: 732, y: 946, r: 240, color: PALETTE.goldLight };
const SAT3 = { x: 436, y: 1285, r: 221, color: PALETTE.tealAccent };
const SAT4 = { x: 808, y: 1298, color: PALETTE.gpsBlue };

// چراغ‌های بسیار محو شهرها روی سطح تاریک زمین در شب
const NIGHT_CLUSTERS = Array.from({ length: 34 }, (_, i) => {
  const s1 = Math.sin(i * 41.3 + 1.9) * 28412.7;
  const s2 = Math.sin(i * 73.1 + 6.4) * 19384.2;
  const s3 = Math.sin(i * 19.7 + 3.2) * 14921.5;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    id: i,
    x: 80 + r1 * 920,
    y: 520 + r2 * 980,
    r: 1.4 + r3 * 2.6,
    op: 0.14 + r3 * 0.28,
  };
});

// ذرات ریز محو شدن نقطه اشتباه (FALSE_POINT) پس از ورود ماهواره سوم
const DISSOLVE_SPARKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + 0.25;
  const dist = 34 + (i % 3) * 18;
  return {
    id: i,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist,
    r: 1.8 + (i % 2) * 1.4,
  };
});

interface MinimalSatNodeProps {
  x: number;
  y: number;
  color: string;
  label: string;
  entry: number;
  rotation?: number;
  frame: number;
}

/**
 * ماهواره مینیمال و لوکس بدون خط دور (نود مداری درخشان)
 */
const MinimalSatNode: React.FC<MinimalSatNodeProps> = ({
  x,
  y,
  color,
  label,
  entry,
  rotation = 0,
  frame,
}) => {
  if (entry <= 0.01) return null;
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.16);
  const scale = interpolate(entry, [0, 1], [0.45, 1]);

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={entry}
    >
      {/* هاله نوری محیطی */}
      <circle cx="0" cy="0" r="56" fill={color} opacity={0.14 * pulse} />
      <circle
        cx="0"
        cy="0"
        r="32"
        fill="none"
        stroke={color}
        strokeWidth={1.2}
        opacity={0.35}
      />

      {/* بدنه هندسی ظریف ماهواره */}
      <g transform={`rotate(${rotation + Math.sin(frame * 0.035) * 3})`}>
        {/* بال‌های خورشیدی مینیمال */}
        <rect x="-34" y="-7" width="20" height="14" rx="3" fill="#1D6070" />
        <rect x="14" y="-7" width="20" height="14" rx="3" fill="#1D6070" />
        <rect x="-15" y="-1.5" width="30" height="3" fill={color} opacity={0.85} />
        {/* هسته درخشان */}
        <rect x="-8" y="-11" width="16" height="22" rx="4.5" fill="#F2E9DB" />
        <circle cx="0" cy="0" r="4.5" fill={color} />
        <circle cx="0" cy="0" r="2" fill="#FFFFFF" opacity={pulse} />
      </g>

      {/* برچسب خیلی خلوت و بی‌قاب بالای ماهواره */}
      <text
        x="0"
        y="-40"
        textAnchor="middle"
        fill={color}
        fontSize="21"
        fontWeight="800"
        fontFamily={TYPOGRAPHY.fontFamily}
        style={{ filter: 'drop-shadow(0 4px 12px rgba(2, 8, 11, 0.95))' }}
      >
        {label}
      </text>
    </g>
  );
};

export const Scene4Trilateration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { duration, sat2Offset, sat3Offset, sat4Offset } =
    TIMING.scene4Trilateration;
  const fade = TIMING.transitionFrames;

  // ورود و خروج نرم صحنه
  const fadeIn = interpolate(frame, [0, fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, duration - fade), duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  // تعیین مرحله فعال (۱ تا ۴)
  const activeStep =
    frame >= sat4Offset
      ? 4
      : frame >= sat3Offset
      ? 3
      : frame >= sat2Offset
      ? 2
      : 1;

  // --- کارگردانی دوربین سینمایی (زوم تدریجی روی نقطه تقاطع TARGET از مرحله ۳ به بعد) ---
  const baseDrift = interpolate(frame, [0, sat3Offset], [1.0, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lockZoom = interpolate(frame, [sat3Offset + 20, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = baseDrift + lockZoom * 0.13;
  const cameraShiftY = interpolate(lockZoom, [0, 1], [0, -34]);

  // --- مرحله ۱: ماهواره اول و دایره آمبر ---
  const sat1Entry = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 100 },
  });
  const c1Draw = interpolate(frame, [10, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const c1Circum = 2 * Math.PI * SAT1.r;
  const c1HeadAngle = -Math.PI / 2 + c1Draw * Math.PI * 2;
  const c1HeadX = SAT1.x + Math.cos(c1HeadAngle) * SAT1.r;
  const c1HeadY = SAT1.y + Math.sin(c1HeadAngle) * SAT1.r;

  // نقطه سرگردان روی محیط دایره ۱ (نشان می‌دهد هنوز دقیقاً معلوم نیست کجایی)
  const wanderAngle = frame * 0.048;
  const wanderX = SAT1.x + Math.cos(wanderAngle) * SAT1.r;
  const wanderY = SAT1.y + Math.sin(wanderAngle) * SAT1.r;
  const wanderOpacity = interpolate(
    frame,
    [48, 66, sat2Offset + 12, sat2Offset + 30],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // --- مرحله ۲: ماهواره دوم و دو نقطه تقاطع ---
  const sat2Entry = spring({
    frame: Math.max(0, frame - sat2Offset),
    fps,
    config: { damping: 18, stiffness: 105 },
  });
  const c2Draw = interpolate(frame, [sat2Offset + 6, sat2Offset + 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const c2Circum = 2 * Math.PI * SAT2.r;
  const c2HeadAngle = -Math.PI / 2 + c2Draw * Math.PI * 2;
  const c2HeadX = SAT2.x + Math.cos(c2HeadAngle) * SAT2.r;
  const c2HeadY = SAT2.y + Math.sin(c2HeadAngle) * SAT2.r;

  const twoPointsPop = spring({
    frame: Math.max(0, frame - (sat2Offset + 32)),
    fps,
    config: { damping: 15, stiffness: 135 },
  });

  // --- مرحله ۳: ماهواره سوم، حذف نقطه غلط و قفل آنامورفیک روی TARGET ---
  const sat3Entry = spring({
    frame: Math.max(0, frame - sat3Offset),
    fps,
    config: { damping: 18, stiffness: 105 },
  });
  const c3Draw = interpolate(frame, [sat3Offset + 6, sat3Offset + 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const c3Circum = 2 * Math.PI * SAT3.r;
  const c3HeadAngle = -Math.PI / 2 + c3Draw * Math.PI * 2;
  const c3HeadX = SAT3.x + Math.cos(c3HeadAngle) * SAT3.r;
  const c3HeadY = SAT3.y + Math.sin(c3HeadAngle) * SAT3.r;

  const lockFrame = sat3Offset + 34;
  const lockPop = spring({
    frame: Math.max(0, frame - lockFrame),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  // فلش نوری آنامورفیک در لحظه قفل شدن روی جای پای تو
  const lockFlareOpacity =
    frame >= lockFrame
      ? interpolate(frame, [lockFrame, lockFrame + 5, lockFrame + 32], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const lockFlareWidth = interpolate(
    frame,
    [lockFrame, lockFrame + 28],
    [60, 580],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // متلاشی شدن نرم نقطه اضافی (FALSE_POINT)
  const dissolveProgress = interpolate(
    frame,
    [lockFrame - 4, lockFrame + 28],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  // --- مرحله ۴: ماهواره چهارم، اصلاح خطای ساعت و محور ارتفاع ---
  const sat4Entry = spring({
    frame: Math.max(0, frame - sat4Offset),
    fps,
    config: { damping: 18, stiffness: 105 },
  });
  const syncBeamDraw = interpolate(
    frame,
    [sat4Offset + 8, sat4Offset + 46],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );
  const precisionLock = spring({
    frame: Math.max(0, frame - (sat4Offset + 38)),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  // انقباض هاله خطای ساعت از 76px (±۱۸۰ متر) به 24px (±۳ متر)
  const errorHaloR = interpolate(precisionLock, [0, 1], [76, 24]);
  const errorMeters = Math.round(interpolate(precisionLock, [0, 1], [180, 3]));
  const syncPulseX = interpolate(syncBeamDraw, [0, 1], [SAT4.x, TARGET.x]);
  const syncPulseY = interpolate(syncBeamDraw, [0, 1], [SAT4.y, TARGET.y]);

  // امواج تپنده نقطه آبی قفل‌شده
  const gpsWave = (frame % 48) / 48;

  // --- تایپوگرافی ۴ مرحله‌ای معلق و بدون باکس ---
  const title1Op = Math.min(
    interpolate(frame, [6, 22], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [sat2Offset - 10, sat2Offset + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const title2Op = Math.min(
    interpolate(frame, [sat2Offset, sat2Offset + 16], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [sat3Offset - 10, sat3Offset + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const title3Op = Math.min(
    interpolate(frame, [sat3Offset, sat3Offset + 16], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [sat4Offset - 10, sat4Offset + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const title4Op = interpolate(frame, [sat4Offset, sat4Offset + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hudSteps = [
    { num: 1, label: '۱ ماهواره', color: PALETTE.amberGlow },
    { num: 2, label: '۲ ماهواره', color: PALETTE.goldLight },
    { num: 3, label: '۳ ماهواره', color: PALETTE.tealAccent },
    { num: 4, label: '۴ ماهواره', color: PALETTE.gpsBlue },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        overflow: 'hidden',
      }}
    >
      {/* =================================================================
          بوم تمام‌صفحه: نمای شبانه زمین از بالا و تقاطع حلقه‌های نوری
      ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `translate(0px, ${cameraShiftY}px) scale(${cameraScale})`,
          transformOrigin: `${TARGET.x}px ${TARGET.y}px`,
        }}
      >
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {/* نور عمقی سطح زمین در شب */}
            <radialGradient id="s4-surfaceGlow" cx="50%" cy="56%" r="48%">
              <stop offset="0%" stopColor="#144452" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#09212A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#030C10" stopOpacity="0" />
            </radialGradient>

            {/* فلش افقی آنامورفیک لحظه قفل شدن */}
            <linearGradient id="s4-lockFlare" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
              <stop offset="35%" stopColor={PALETTE.gpsBlue} stopOpacity="0.85" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="65%" stopColor={PALETTE.tealAccent} stopOpacity="0.85" />
              <stop offset="100%" stopColor={PALETTE.tealAccent} stopOpacity="0" />
            </linearGradient>

            {/* خط محور ارتفاع سه‌بعدی در مرحله ۴ */}
            <linearGradient id="s4-altBeam" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.gpsBlue} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* بوم تاریک و ارگانیک سطح زمین از بالا */}
          <ellipse cx="540" cy="1060" rx="640" ry="620" fill="url(#s4-surfaceGlow)" />

          {/* خطوط توپوگرافی نرم و منحنی‌های سطح زمین (بدون شطرنجی خشک) */}
          <g fill="none" stroke="#1E5A6A" strokeWidth={1.4} opacity={0.34}>
            <path d="M -80 760 C 180 680 390 810 660 725 C 880 655 1020 740 1160 695" />
            <path d="M -60 890 C 210 815 410 950 690 860 C 900 795 1030 875 1160 840" />
            <path d="M -80 1040 C 170 970 385 1110 675 1025 C 895 960 1025 1035 1160 1010" />
            <path d="M -60 1200 C 195 1135 425 1275 710 1190 C 920 1125 1045 1200 1160 1170" />
            <path d="M -40 1370 C 225 1305 450 1440 740 1355 C 930 1300 1050 1365 1160 1345" />
            <ellipse cx="540" cy="1070" rx="445" ry="380" strokeDasharray="4 14" opacity={0.45} />
            <ellipse cx="540" cy="1070" rx="285" ry="240" strokeDasharray="3 12" opacity={0.35} />
          </g>

          {/* خوشه‌های بسیار لطیف چراغ شهرها در شب */}
          <g>
            {NIGHT_CLUSTERS.map((c) => (
              <circle
                key={`nc-${c.id}`}
                cx={c.x}
                cy={c.y}
                r={c.r}
                fill="#FFD699"
                opacity={c.op}
              />
            ))}
          </g>

          {/* ==========================================================
              حلقه نوری ۱ (ماهواره اول — آمبر گرم)
          ========================================================== */}
          <g opacity={sat1Entry}>
            <circle
              cx={SAT1.x}
              cy={SAT1.y}
              r={SAT1.r}
              fill={SAT1.color}
              opacity={0.055 * c1Draw}
            />
            {/* هاله پهن نورانی پشت خط حلقه */}
            <circle
              cx={SAT1.x}
              cy={SAT1.y}
              r={SAT1.r}
              fill="none"
              stroke={SAT1.color}
              strokeWidth={14}
              strokeDasharray={c1Circum}
              strokeDashoffset={c1Circum * (1 - c1Draw)}
              transform={`rotate(-90 ${SAT1.x} ${SAT1.y})`}
              opacity={0.18}
              style={{ mixBlendMode: 'screen' }}
            />
            {/* خط تیز و درخشان حلقه ۱ */}
            <circle
              cx={SAT1.x}
              cy={SAT1.y}
              r={SAT1.r}
              fill="none"
              stroke={SAT1.color}
              strokeWidth={3.4}
              strokeDasharray={c1Circum}
              strokeDashoffset={c1Circum * (1 - c1Draw)}
              transform={`rotate(-90 ${SAT1.x} ${SAT1.y})`}
              opacity={0.92}
            />
            {/* سر نورانی متحرک هنگام رسم حلقه */}
            {c1Draw > 0.02 && c1Draw < 0.99 && (
              <g>
                <circle cx={c1HeadX} cy={c1HeadY} r="16" fill={SAT1.color} opacity={0.45} />
                <circle cx={c1HeadX} cy={c1HeadY} r="5.5" fill="#FFF7E5" />
              </g>
            )}

            {/* نقطه سرگردان در مرحله ۱ (نشانگر نامشخص بودن مکان روی دایره) */}
            {wanderOpacity > 0.01 && (
              <g opacity={wanderOpacity}>
                <line
                  x1={SAT1.x}
                  y1={SAT1.y}
                  x2={wanderX}
                  y2={wanderY}
                  stroke={SAT1.color}
                  strokeWidth={1.6}
                  strokeDasharray="6 8"
                  opacity={0.5}
                />
                <circle cx={wanderX} cy={wanderY} r="28" fill={PALETTE.gpsBlue} opacity={0.28} />
                <circle cx={wanderX} cy={wanderY} r="10" fill="#FFFFFF" />
                <circle cx={wanderX} cy={wanderY} r="7" fill={PALETTE.gpsBlue} />
              </g>
            )}
          </g>

          {/* ==========================================================
              حلقه نوری ۲ (ماهواره دوم — طلایی روشن)
          ========================================================== */}
          {frame >= sat2Offset && (
            <g opacity={sat2Entry}>
              <circle
                cx={SAT2.x}
                cy={SAT2.y}
                r={SAT2.r}
                fill={SAT2.color}
                opacity={0.055 * c2Draw}
              />
              <circle
                cx={SAT2.x}
                cy={SAT2.y}
                r={SAT2.r}
                fill="none"
                stroke={SAT2.color}
                strokeWidth={14}
                strokeDasharray={c2Circum}
                strokeDashoffset={c2Circum * (1 - c2Draw)}
                transform={`rotate(-90 ${SAT2.x} ${SAT2.y})`}
                opacity={0.18}
                style={{ mixBlendMode: 'screen' }}
              />
              <circle
                cx={SAT2.x}
                cy={SAT2.y}
                r={SAT2.r}
                fill="none"
                stroke={SAT2.color}
                strokeWidth={3.4}
                strokeDasharray={c2Circum}
                strokeDashoffset={c2Circum * (1 - c2Draw)}
                transform={`rotate(-90 ${SAT2.x} ${SAT2.y})`}
                opacity={0.92}
              />
              {c2Draw > 0.02 && c2Draw < 0.99 && (
                <g>
                  <circle cx={c2HeadX} cy={c2HeadY} r="16" fill={SAT2.color} opacity={0.45} />
                  <circle cx={c2HeadX} cy={c2HeadY} r="5.5" fill="#FFF7E5" />
                </g>
              )}
            </g>
          )}

          {/* ==========================================================
              حلقه نوری ۳ (ماهواره سوم — فیروزه‌ای درخشان)
          ========================================================== */}
          {frame >= sat3Offset && (
            <g opacity={sat3Entry}>
              <circle
                cx={SAT3.x}
                cy={SAT3.y}
                r={SAT3.r}
                fill={SAT3.color}
                opacity={0.06 * c3Draw}
              />
              <circle
                cx={SAT3.x}
                cy={SAT3.y}
                r={SAT3.r}
                fill="none"
                stroke={SAT3.color}
                strokeWidth={15}
                strokeDasharray={c3Circum}
                strokeDashoffset={c3Circum * (1 - c3Draw)}
                transform={`rotate(-90 ${SAT3.x} ${SAT3.y})`}
                opacity={0.2}
                style={{ mixBlendMode: 'screen' }}
              />
              <circle
                cx={SAT3.x}
                cy={SAT3.y}
                r={SAT3.r}
                fill="none"
                stroke={SAT3.color}
                strokeWidth={3.6}
                strokeDasharray={c3Circum}
                strokeDashoffset={c3Circum * (1 - c3Draw)}
                transform={`rotate(-90 ${SAT3.x} ${SAT3.y})`}
                opacity={0.95}
              />
              {c3Draw > 0.02 && c3Draw < 0.99 && (
                <g>
                  <circle cx={c3HeadX} cy={c3HeadY} r="16" fill={SAT3.color} opacity={0.45} />
                  <circle cx={c3HeadX} cy={c3HeadY} r="5.5" fill="#E6FFFA" />
                </g>
              )}
            </g>
          )}

          {/* ==========================================================
              دو نقطه تقاطع در مرحله ۲ + محو شدن نقطه اشتباه در مرحله ۳
          ========================================================== */}
          {frame >= sat2Offset + 28 && (
            <g>
              {/* خط ظریف ارتباطی بین دو نقطه احتمالی (فقط در مرحله ۲) */}
              {frame < lockFrame + 10 && (
                <line
                  x1={FALSE_POINT.x}
                  y1={FALSE_POINT.y + 24}
                  x2={TARGET.x}
                  y2={TARGET.y - 24}
                  stroke={PALETTE.goldLight}
                  strokeWidth={1.5}
                  strokeDasharray="4 10"
                  opacity={twoPointsPop * (1 - dissolveProgress) * 0.4}
                />
              )}

              {/* نقطه تقاطع بالایی (FALSE_POINT) که با آمدن ماهواره ۳ متلاشی و خاموش می‌شود */}
              <g
                transform={`translate(${FALSE_POINT.x}, ${FALSE_POINT.y})`}
                opacity={twoPointsPop}
              >
                {dissolveProgress < 0.95 && (
                  <g
                    opacity={1 - dissolveProgress}
                    transform={`scale(${interpolate(twoPointsPop, [0, 1], [0.4, 1])})`}
                  >
                    <circle cx="0" cy="0" r="34" fill={PALETTE.goldLight} opacity={0.2} />
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill="#041117"
                      stroke={PALETTE.goldLight}
                      strokeWidth={3.5}
                    />
                    <circle cx="0" cy="0" r="5" fill="#FFF4D1" />
                  </g>
                )}

                {/* ذرات خاموش شدن نقطه اضافی در لحظه قفل مرحله ۳ */}
                {dissolveProgress > 0.02 && dissolveProgress < 1 && (
                  <g opacity={(1 - dissolveProgress) * 0.85}>
                    {DISSOLVE_SPARKS.map((sp) => (
                      <circle
                        key={`dsp-${sp.id}`}
                        cx={sp.dx * dissolveProgress}
                        cy={sp.dy * dissolveProgress}
                        r={sp.r * (1 - dissolveProgress * 0.5)}
                        fill={PALETTE.coralAlert}
                      />
                    ))}
                  </g>
                )}
              </g>

              {/* نقطه تقاطع پایینی پیش از قفل کامل (فقط در مرحله ۲) */}
              {frame < lockFrame && (
                <g
                  transform={`translate(${TARGET.x}, ${TARGET.y}) scale(${interpolate(
                    twoPointsPop,
                    [0, 1],
                    [0.4, 1]
                  )})`}
                  opacity={twoPointsPop}
                >
                  <circle cx="0" cy="0" r="34" fill={PALETTE.goldLight} opacity={0.22} />
                  <circle
                    cx="0"
                    cy="0"
                    r="14"
                    fill="#041117"
                    stroke={PALETTE.goldLight}
                    strokeWidth={3.5}
                  />
                  <circle cx="0" cy="0" r="5" fill="#FFF4D1" />
                </g>
              )}
            </g>
          )}

          {/* ==========================================================
              پرتو همگام‌سازی ماهواره چهارم (اصلاح ساعت و محاسبه ارتفاع)
          ========================================================== */}
          {frame >= sat4Offset && (
            <g opacity={sat4Entry}>
              {/* خط ارتباطی دقیق ساعت از ماهواره ۴ به نقطه TARGET */}
              <line
                x1={SAT4.x}
                y1={SAT4.y}
                x2={TARGET.x}
                y2={TARGET.y}
                stroke={PALETTE.gpsBlue}
                strokeWidth={2.2}
                strokeDasharray="6 10"
                opacity={0.62}
              />
              {/* پالس نورانی در حال سفر به سمت گوشی برای تنظیم ساعت */}
              {syncBeamDraw > 0.01 && syncBeamDraw < 0.99 && (
                <g>
                  <circle
                    cx={syncPulseX}
                    cy={syncPulseY}
                    r="24"
                    fill={PALETTE.gpsBlue}
                    opacity={0.35}
                  />
                  <circle cx={syncPulseX} cy={syncPulseY} r="7" fill="#FFFFFF" />
                </g>
              )}
            </g>
          )}

          {/* ==========================================================
              قفل نهایی روی جای پای تو (TARGET) + انقباض خطا + محور ارتفاع
          ========================================================== */}
          {frame >= lockFrame && (
            <g transform={`translate(${TARGET.x}, ${TARGET.y})`} opacity={lockPop}>
              {/* فلش نوری آنامورفیک در لحظه قفل شدن */}
              {lockFlareOpacity > 0.01 && (
                <g opacity={lockFlareOpacity}>
                  <rect
                    x={-lockFlareWidth / 2}
                    y="-4"
                    width={lockFlareWidth}
                    height="8"
                    rx="4"
                    fill="url(#s4-lockFlare)"
                    style={{ mixBlendMode: 'screen' }}
                  />
                  <circle cx="0" cy="0" r="78" fill={PALETTE.gpsBlue} opacity={0.28} />
                </g>
              )}

              {/* محور عمودی ارتفاع سه‌بعدی (ظاهر می‌شود هنگام ورود ماهواره ۴) */}
              {precisionLock > 0.02 && (
                <g opacity={precisionLock}>
                  <line
                    x1="0"
                    y1="-14"
                    x2="0"
                    y2={-14 - 110 * precisionLock}
                    stroke="url(#s4-altBeam)"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle
                    cx="0"
                    cy={-14 - 110 * precisionLock}
                    r="4.5"
                    fill="#E0F2FE"
                  />
                  <text
                    x="0"
                    y={-30 - 110 * precisionLock}
                    textAnchor="middle"
                    fill="#BAE6FD"
                    fontSize="22"
                    fontWeight="800"
                    fontFamily={TYPOGRAPHY.fontFamily}
                    style={{
                      filter: 'drop-shadow(0 4px 14px rgba(2, 8, 11, 0.95))',
                    }}
                  >
                    ارتفاع + ساعت دقیق ✓
                  </text>
                </g>
              )}

              {/* حلقه خطای ساعت که در مرحله ۴ از ±۱۸۰ متر به ±۳ متر جمع می‌شود */}
              <circle
                cx="0"
                cy="0"
                r={errorHaloR}
                fill={precisionLock > 0.5 ? PALETTE.gpsBlue : PALETTE.amberGlow}
                opacity={precisionLock > 0.5 ? 0.14 : 0.16}
                stroke={precisionLock > 0.5 ? PALETTE.gpsBlue : PALETTE.amberGlow}
                strokeWidth={2.2}
                strokeDasharray={precisionLock > 0.72 ? undefined : '6 7'}
              />

              {/* موج تپنده GPS */}
              <circle
                cx="0"
                cy="0"
                r={interpolate(gpsWave, [0, 1], [15, 92])}
                fill="none"
                stroke={PALETTE.gpsBlue}
                strokeWidth={2.2}
                opacity={interpolate(gpsWave, [0, 0.2, 1], [0, 0.68, 0])}
              />

              {/* هسته درخشان نقطه آبی GPS */}
              <circle cx="0" cy="0" r="34" fill={PALETTE.gpsBlue} opacity={0.28} />
              <circle cx="0" cy="0" r="16" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="11.5" fill={PALETTE.gpsBlue} />

              {/* برچسب معلق و بدون باکس کنار نقطه قفل‌شده */}
              <g
                transform={`translate(116, -8) scale(${interpolate(
                  lockPop,
                  [0, 1],
                  [0.78, 1]
                )})`}
              >
                <line
                  x1="-84"
                  y1="8"
                  x2="-22"
                  y2="8"
                  stroke={precisionLock > 0.5 ? PALETTE.gpsBlue : PALETTE.tealAccent}
                  strokeWidth={1.6}
                  opacity={0.75}
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="start"
                  fill="#F5EFE6"
                  fontSize="26"
                  fontWeight="900"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{
                    filter: 'drop-shadow(0 6px 18px rgba(2, 8, 11, 0.95))',
                  }}
                >
                  {precisionLock > 0.45
                    ? `دقت ±${toPersianDigits(errorMeters)} متر`
                    : 'جای پای تو!'}
                </text>
              </g>
            </g>
          )}

          {/* ==========================================================
              نودهای مینیمال چهار ماهواره روی مراکز دایره‌ها
          ========================================================== */}
          <MinimalSatNode
            x={SAT1.x}
            y={SAT1.y}
            color={SAT1.color}
            label="ماهواره ۱"
            entry={sat1Entry}
            rotation={-18}
            frame={frame}
          />
          <MinimalSatNode
            x={SAT2.x}
            y={SAT2.y}
            color={SAT2.color}
            label="ماهواره ۲"
            entry={frame >= sat2Offset ? sat2Entry : 0}
            rotation={18}
            frame={frame}
          />
          <MinimalSatNode
            x={SAT3.x}
            y={SAT3.y}
            color={SAT3.color}
            label="ماهواره ۳"
            entry={frame >= sat3Offset ? sat3Entry : 0}
            rotation={-12}
            frame={frame}
          />
          <MinimalSatNode
            x={SAT4.x}
            y={SAT4.y}
            color={SAT4.color}
            label="ماهواره ۴"
            entry={frame >= sat4Offset ? sat4Entry : 0}
            rotation={14}
            frame={frame}
          />
        </svg>
      </AbsoluteFill>

      {/* =================================================================
          لایه تایپوگرافی سینمایی معلق در بخش بالایی (Safe Zone)
      ================================================================= */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {title1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title1Op,
              transform: `translateY(${interpolate(title1Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.amberSoft,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(255, 138, 61, 0.58)',
              }}
            >
              با یک ماهواره
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.3,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              یه جایی روی یه دایره بزرگ
            </div>
          </div>
        )}

        {title2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title2Op,
              transform: `translateY(${interpolate(title2Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.goldLight,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(244, 193, 82, 0.62)',
              }}
            >
              با ماهواره دوم
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.3,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              محدود به فقط دو نقطه
            </div>
          </div>
        )}

        {title3Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title3Op,
              transform: `translateY(${interpolate(title3Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.tealAccent,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(45, 212, 191, 0.65)',
              }}
            >
              با ماهواره سوم
            </div>
            <div
              style={{
                fontSize: 56,
                fontWeight: 900,
                lineHeight: 1.3,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              فقط یه نقطه؛ دقیقاً جای تو!
            </div>
          </div>
        )}

        {title4Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title4Op,
              transform: `translateY(${interpolate(title4Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.gpsBlue,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(56, 189, 248, 0.68)',
              }}
            >
              و ماهواره چهارم...
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.32,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              اصلاح خطای ساعت و ارتفاع
            </div>
          </div>
        )}
      </div>

      {/* =================================================================
          نوار پیشرفت بسیار ظریف و سینمایی (۴ نقطه نورانی بدون باکس)
      ================================================================= */}
      <div
        style={{
          position: 'absolute',
          bottom: 430,
          left: 140,
          right: 140,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        {/* خط پس‌زمینه بسیار نازک */}
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            top: 9,
            height: 2,
            background: 'rgba(182, 205, 210, 0.16)',
          }}
        />
        {hudSteps.map((s) => {
          const reached = activeStep >= s.num;
          const isCurrent = activeStep === s.num;
          return (
            <div
              key={`hud-${s.num}`}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: reached ? 1 : 0.32,
              }}
            >
              <div
                style={{
                  width: isCurrent ? 18 : 12,
                  height: isCurrent ? 18 : 12,
                  marginTop: isCurrent ? 0 : 3,
                  borderRadius: '50%',
                  backgroundColor: reached ? s.color : PALETTE.textMuted,
                  boxShadow: isCurrent ? `0 0 22px ${s.color}` : 'none',
                }}
              />
              <span
                style={{
                  fontSize: 21,
                  fontWeight: isCurrent ? 800 : 600,
                  color: reached ? PALETTE.textPrimary : PALETTE.textMuted,
                  textShadow: '0 4px 12px rgba(2, 8, 11, 0.95)',
                  whiteSpace: 'nowrap',
                }}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};