import React, { useId, useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  useCinemaTheme,
  withAlpha,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface MagSafeRingPropProps {
  /** عرض رندر حلقه مگ‌سیف (پیکسل) */
  width?: number;
  /** ارتفاع رندر حلقه مگ‌سیف (پیکسل) */
  height?: number;
  /** نسبت فشردگی عمودی برای نمای سه‌بعدی (1 = مستقیم بالا، 0.45 = ایزومتریک) */
  tiltRatio?: number;
  /** میزان آشکارشدن و درخشش آهن‌رباها (۰ تا ۱) */
  reveal?: number;
  /** وضعیت قفل‌شدن کامل (۰ = در حال کشش، ۱ = قفل‌شده روی مرکز) */
  lockProgress?: number;
  /** جابه‌جایی افقی هدف برای رسم قوس‌های جاذبه مغناطیسی قبل از قفل */
  pullOffsetX?: number;
  /** رنگ نور اصلی مگ‌سیف (پیش‌فرض theme.primary) */
  accentColor?: string;
  style?: React.CSSProperties;
}

const MAGNET_SEGMENTS = 18;

/**
 * تولید مسیر کمانی یک قطعه آهن‌ربای نئودیمیوم با پخ دقیق در پرسپکتیو بیضوی
 */
const buildArcSegmentPath = (
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
  tiltRatio: number
): string => {
  const rad1 = (startDeg * Math.PI) / 180;
  const rad2 = (endDeg * Math.PI) / 180;

  const x1o = cx + Math.cos(rad1) * rOuter;
  const y1o = cy + Math.sin(rad1) * rOuter * tiltRatio;
  const x2o = cx + Math.cos(rad2) * rOuter;
  const y2o = cy + Math.sin(rad2) * rOuter * tiltRatio;

  const x2i = cx + Math.cos(rad2) * rInner;
  const y2i = cy + Math.sin(rad2) * rInner * tiltRatio;
  const x1i = cx + Math.cos(rad1) * rInner;
  const y1i = cy + Math.sin(rad1) * rInner * tiltRatio;

  return [
    `M ${x1o.toFixed(2)} ${y1o.toFixed(2)}`,
    `A ${rOuter.toFixed(2)} ${(rOuter * tiltRatio).toFixed(2)} 0 0 1 ${x2o.toFixed(
      2
    )} ${y2o.toFixed(2)}`,
    `L ${x2i.toFixed(2)} ${y2i.toFixed(2)}`,
    `A ${rInner.toFixed(2)} ${(rInner * tiltRatio).toFixed(2)} 0 0 0 ${x1i.toFixed(
      2
    )} ${y1i.toFixed(2)}`,
    'Z',
  ].join(' ');
};

export const MagSafeRingProp: React.FC<MagSafeRingPropProps> = ({
  width = 520,
  height = 520,
  tiltRatio = 1,
  reveal = 1,
  lockProgress = 0,
  pullOffsetX = 0,
  accentColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();
  const uid = sanitizeId(useId());

  const safeReveal = clamp(reveal, 0, 1);
  const safeTilt = clamp(tiltRatio, 0.34, 1);
  const safeLock = clamp(lockProgress, 0, 1);
  const glowColor = accentColor ?? theme.primary;
  const breath = breathingWave(frame, 0.055, 0.85, 1.05);

  const cx = 260;
  const cy = 228;
  const rInner = 148;
  const rOuter = 178;

  // ساخت ۱۸ قطعه آهن‌ربای نئودیمیوم با شکاف دقیق برای میله تراز پایینی (در زاویه ۹۰ درجه)
  const segments = useMemo(() => {
    const list: Array<{
      id: number;
      path: string;
      midX: number;
      midY: number;
      angleDeg: number;
    }> = [];
    const step = 360 / MAGNET_SEGMENTS;
    const gap = 4.2;

    for (let i = 0; i < MAGNET_SEGMENTS; i++) {
      const startDeg = i * step + gap * 0.5;
      const endDeg = (i + 1) * step - gap * 0.5;
      const midDeg = (startDeg + endDeg) * 0.5;

      // باز گذاشتن شکاف ظریف پایین حلقه دقیقاً بالای میله تراز عمودی (مگ‌سیف واقعی)
      if (Math.abs(midDeg - 90) < 12) {
        continue;
      }

      const midRad = (midDeg * Math.PI) / 180;
      const midR = (rInner + rOuter) * 0.5;
      list.push({
        id: i,
        path: buildArcSegmentPath(cx, cy, rInner, rOuter, startDeg, endDeg, safeTilt),
        midX: cx + Math.cos(midRad) * midR,
        midY: cy + Math.sin(midRad) * midR * safeTilt,
        angleDeg: midDeg,
      });
    }
    return list;
  }, [safeTilt]);

  if (safeReveal <= 0.005) {
    return null;
  }

  const alignBarTopY = cy + (rOuter + 14) * safeTilt;
  const alignBarH = Math.max(26, 62 * safeTilt);
  const shimmerIndex = (frame * 0.35) % MAGNET_SEGMENTS;

  const idMagnetMetal = `ms-metal-${uid}`;
  const idMagnetBevel = `ms-bevel-${uid}`;
  const idLockHalo = `ms-halo-${uid}`;
  const idGlowFilter = `ms-glow-${uid}`;

  const svgStyle: React.CSSProperties = {
    width,
    height,
    overflow: 'visible',
    display: 'block',
    pointerEvents: 'none',
    ...style,
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 520 520"
      style={svgStyle}
      aria-label="MagSafe Neodymium Magnet Array"
    >
      <defs>
        {/* آلیاژ نئودیمیوم آب‌کاری‌شده نیکل-نقره‌ای با جلای سرد */}
        <linearGradient id={idMagnetMetal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E2EEFA" />
          <stop offset="22%" stopColor="#8DA5BF" />
          <stop offset="48%" stopColor="#3B4E66" />
          <stop offset="74%" stopColor="#B8D2EC" />
          <stop offset="100%" stopColor="#556B85" />
        </linearGradient>

        {/* هایلایت لبه‌ای آبی الکتریکی در لحظه قفل */}
        <linearGradient id={idMagnetBevel} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.glowCore} />
          <stop offset="50%" stopColor={glowColor} />
          <stop offset="100%" stopColor={theme.secondarySoft} />
        </linearGradient>

        {/* هاله قفل‌شدن مگ‌سیف */}
        <radialGradient id={idLockHalo} cx="50%" cy="50%" r="50%">
          <stop offset="68%" stopColor={glowColor} stopOpacity="0" />
          <stop offset="86%" stopColor={glowColor} stopOpacity="0.48" />
          <stop offset="93%" stopColor={theme.glowCore} stopOpacity="0.34" />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>

        <filter id={idGlowFilter} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      <g opacity={safeReveal}>
        {/* ۱. هاله نوری حلقه‌ای پشت آرایه آهن‌رباها */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rOuter + 24}
          ry={(rOuter + 24) * safeTilt}
          fill={`url(#${idLockHalo})`}
          opacity={clamp((0.36 + safeLock * 0.64) * breath, 0, 1)}
        />

        {/* ۲. قوس‌های کشش مغناطیسی (وقتی گوشی هنوز منحرف است و به مرکز کشیده می‌شود) */}
        {Math.abs(pullOffsetX) > 4 ? (
          <g opacity={clamp(Math.abs(pullOffsetX) / 85, 0.2, 0.92)}>
            {[-120, -45, 45, 120].map((angleDeg, idx) => {
              const rad = (angleDeg * Math.PI) / 180;
              const anchorX = cx + Math.cos(rad) * ((rInner + rOuter) * 0.5);
              const anchorY = cy + Math.sin(rad) * ((rInner + rOuter) * 0.5) * safeTilt;
              const targetX = anchorX + pullOffsetX;
              const ctrlX = (anchorX + targetX) * 0.5;
              const ctrlY = anchorY - (idx % 2 === 0 ? 22 : -22) * safeTilt;

              return (
                <g key={idx}>
                  <path
                    d={`M ${targetX.toFixed(1)} ${anchorY.toFixed(
                      1
                    )} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${anchorX.toFixed(
                      1
                    )} ${anchorY.toFixed(1)}`}
                    fill="none"
                    stroke={glowColor}
                    strokeWidth="4.2"
                    opacity="0.3"
                    filter={`url(#${idGlowFilter})`}
                  />
                  <path
                    d={`M ${targetX.toFixed(1)} ${anchorY.toFixed(
                      1
                    )} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${anchorX.toFixed(
                      1
                    )} ${anchorY.toFixed(1)}`}
                    fill="none"
                    stroke={theme.glowCore}
                    strokeWidth="2.1"
                    strokeDasharray="10 10"
                    strokeDashoffset={-frame * 4.5}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </g>
        ) : null}

        {/* ۳. رینگ پیوسته راهنما زیر قطعات نئودیمیوم */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={(rInner + rOuter) * 0.5}
          ry={(rInner + rOuter) * 0.5 * safeTilt}
          fill="none"
          stroke={withAlpha(glowColor, 0.35 + safeLock * 0.45)}
          strokeWidth={lerp(2, 4.2, safeLock)}
          filter={`url(#${idGlowFilter})`}
        />

        {/* ۴. قطعات ۱۸گانه آهن‌ربای نئودیمیوم با درخشش گردشی */}
        {segments.map((seg) => {
          const dist = Math.min(
            Math.abs(seg.id - shimmerIndex),
            MAGNET_SEGMENTS - Math.abs(seg.id - shimmerIndex)
          );
          const waveHighlight = clamp(1 - dist / 3.2, 0, 1);

          return (
            <g key={seg.id}>
              {/* سایه عمقی قطعه آهن‌ربا */}
              <path
                d={seg.path}
                fill="#050A14"
                transform="translate(0, 3.5)"
                opacity="0.72"
              />
              {/* بدنه فلزی قطعه آهن‌ربا */}
              <path
                d={seg.path}
                fill={`url(#${idMagnetMetal})`}
                stroke={`url(#${idMagnetBevel})`}
                strokeWidth={lerp(1.2, 2.2, safeLock + waveHighlight * 0.4)}
              />
              {/* درخشش لحظه‌ای روی قطعه هنگام چرخش موج یا قفل */}
              {waveHighlight > 0.05 || safeLock > 0.2 ? (
                <path
                  d={seg.path}
                  fill={glowColor}
                  opacity={clamp(
                    waveHighlight * 0.34 + safeLock * 0.22 * breath,
                    0,
                    0.65
                  )}
                />
              ) : null}
            </g>
          );
        })}

        {/* ۵. میله تراز پایینی مگ‌سیف (Alignment Magnet Bar) */}
        <g>
          <rect
            x={cx - 12}
            y={alignBarTopY + 3}
            width="24"
            height={alignBarH}
            rx="11"
            fill="#050A14"
            opacity="0.72"
          />
          <rect
            x={cx - 12}
            y={alignBarTopY}
            width="24"
            height={alignBarH}
            rx="11"
            fill={`url(#${idMagnetMetal})`}
            stroke={`url(#${idMagnetBevel})`}
            strokeWidth={lerp(1.4, 2.3, safeLock)}
          />
          {safeLock > 0.15 ? (
            <rect
              x={cx - 6}
              y={alignBarTopY + 6}
              width="12"
              height={Math.max(10, alignBarH - 12)}
              rx="6"
              fill={glowColor}
              opacity={clamp(safeLock * 0.52 * breath, 0, 0.72)}
            />
          ) : null}
        </g>

        {/* ۶. رینگ تیز تأیید قفل دقیق (Precision Lock Reticle) */}
        {safeLock > 0.25 ? (
          <ellipse
            cx={cx}
            cy={cy}
            rx={rOuter + 12}
            ry={(rOuter + 12) * safeTilt}
            fill="none"
            stroke={theme.glowCore}
            strokeWidth="1.6"
            strokeDasharray="24 14 6 14"
            strokeDashoffset={-frame * 1.8}
            opacity={clamp((safeLock - 0.25) * 1.15, 0, 0.85)}
          />
        ) : null}
      </g>
    </svg>
  );
};
