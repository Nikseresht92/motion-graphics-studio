import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  seededRange,
  useCinemaTheme,
  withAlpha,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface WaterRipplePropProps {
  /** عرض سطح آب در صحنه (پیکسل) */
  width?: number;
  /** ارتفاع سطح آب در صحنه (پیکسل) */
  height?: number;
  /** میزان آشکار شدن سطح آب و امواج (۰ تا ۱) */
  intensity?: number;
  /** ضریب سرعت انتشار موج‌ها */
  speed?: number;
  /** نمایش یک نقطه شناور ثانویه که با رسیدن موج‌ها به ارتعاش درمی‌آید */
  showResonatorRing?: boolean;
  /** رنگ اصلی بازتاب نور روی موج (پیش‌فرض theme.primary) */
  accentColor?: string;
  /** رنگ بازتاب گرم مکمل (پیش‌فرض theme.secondary) */
  secondaryColor?: string;
  style?: React.CSSProperties;
}

const WAVE_COUNT = 8;

const MICRO_CAUSTICS = Array.from({ length: 18 }, (_, i) => ({
  angle: seededRange(400 + i * 11, 0, Math.PI * 2),
  radiusNorm: seededRange(500 + i * 13, 0.22, 0.88),
  size: seededRange(600 + i * 17, 2.2, 5.4),
  phase: seededRange(700 + i * 19, 0, Math.PI * 2),
  warm: i % 3 === 0,
}));

export const WaterRippleProp: React.FC<WaterRipplePropProps> = ({
  width = 960,
  height = 520,
  intensity = 1,
  speed = 1,
  showResonatorRing = true,
  accentColor,
  secondaryColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();
  const uid = sanitizeId(useId());

  const safeIntensity = clamp(intensity, 0, 1);
  if (safeIntensity <= 0.005) {
    return null;
  }

  const primary = accentColor ?? theme.primary;
  const secondary = secondaryColor ?? theme.secondary;

  const cx = 480;
  const cy = 266;
  const maxRx = 435;
  const aspect = 0.41;

  const breath = breathingWave(frame, 0.06, 0.86, 1.05);
  const centerOsc = Math.sin(frame * 0.2 * speed);

  const idPoolBg = `wr-pool-${uid}`;
  const idCenterBloom = `wr-bloom-${uid}`;
  const idSheen = `wr-sheen-${uid}`;
  const idGlow = `wr-glow-${uid}`;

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
      viewBox="0 0 960 520"
      style={svgStyle}
      aria-label="Cinematic Liquid Pool Ripples"
    >
      <defs>
        {/* سطح آب عمیق و آینه‌ای تیره */}
        <radialGradient id={idPoolBg} cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor={withAlpha(primary, 0.24)} />
          <stop offset="34%" stopColor="#09213A" stopOpacity="0.68" />
          <stop offset="70%" stopColor="#041022" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#02050C" stopOpacity="0" />
        </radialGradient>

        {/* نور هسته ارتعاش در مرکز استخر */}
        <radialGradient id={idCenterBloom} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.9" />
          <stop offset="28%" stopColor={primary} stopOpacity="0.58" />
          <stop offset="62%" stopColor={secondary} stopOpacity="0.16" />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>

        {/* بازتاب افقی نور ماه/استودیو روی تاج امواج */}
        <linearGradient id={idSheen} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.08" />
          <stop offset="25%" stopColor={theme.glowCore} stopOpacity="0.92" />
          <stop offset="50%" stopColor={primary} stopOpacity="0.48" />
          <stop offset="75%" stopColor={secondary} stopOpacity="0.88" />
          <stop offset="100%" stopColor={primary} stopOpacity="0.08" />
        </linearGradient>

        <filter id={idGlow} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      <g opacity={safeIntensity}>
        {/* ۱. بستر آینه‌ای تیره آب */}
        <ellipse cx={cx} cy={cy} rx={maxRx * 1.06} ry={maxRx * 1.06 * aspect} fill={`url(#${idPoolBg})`} />

        {/* ۲. حلقه‌های موج پیوسته با هایلایت تاج و سایه دره موج */}
        {Array.from({ length: WAVE_COUNT }, (_, idx) => {
          const cycle = ((frame * 0.0145 * speed + idx / WAVE_COUNT) % 1);
          const easedCycle = Math.pow(cycle, 0.88);
          const rx = lerp(24, maxRx, easedCycle);
          const ry = rx * aspect;

          const envelope =
            Math.sin(Math.min(1, cycle * 4) * Math.PI * 0.5) *
            Math.pow(1 - cycle, 1.15);
          const crestWidth = lerp(4.6, 1.1, easedCycle);
          const waveColor = idx % 2 === 0 ? primary : secondary;

          return (
            <g key={idx} opacity={clamp(envelope * 0.95, 0, 1)}>
              {/* دره تاریک زیر موج برای ایجاد حس عمق واقعی مایع */}
              <ellipse
                cx={cx}
                cy={cy + 4.5}
                rx={rx}
                ry={ry}
                fill="none"
                stroke="#01050D"
                strokeWidth={crestWidth * 2.2}
                opacity="0.58"
              />
              {/* هاله نرم شکست نور در آب */}
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={waveColor}
                strokeWidth={crestWidth * 3.1}
                opacity="0.22"
                filter={`url(#${idGlow})`}
              />
              {/* خط اصلی تاج موج با بازتاب استودیویی */}
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={`url(#${idSheen})`}
                strokeWidth={crestWidth}
                opacity="0.92"
              />
              {/* درخشش تیز نقطه‌ای روی قله جلوی موج */}
              <path
                d={`M ${(cx - rx * 0.42).toFixed(1)} ${(
                  cy +
                  ry * 0.91
                ).toFixed(1)} A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(
                  cx +
                  rx * 0.42
                ).toFixed(1)} ${(cy + ry * 0.91).toFixed(1)}`}
                fill="none"
                stroke={theme.glowCore}
                strokeWidth={Math.max(1, crestWidth * 0.55)}
                strokeLinecap="round"
                opacity="0.66"
              />
            </g>
          );
        })}

        {/* ۳. نقاط درخشان شکست نور (Caustic Sparkles) روی سطح موج‌دار */}
        {MICRO_CAUSTICS.map((pt, idx) => {
          const r = maxRx * pt.radiusNorm;
          const x = cx + Math.cos(pt.angle) * r;
          const bob = Math.sin(frame * 0.14 * speed - pt.radiusNorm * 10 + pt.phase) * 5;
          const y = cy + Math.sin(pt.angle) * r * aspect + bob;
          const sparkle =
            0.25 + 0.75 * Math.max(0, Math.sin(frame * 0.12 * speed + pt.phase));

          return (
            <ellipse
              key={idx}
              cx={x}
              cy={y}
              rx={pt.size * 1.45}
              ry={pt.size * 0.55}
              fill={pt.warm ? secondary : theme.glowCore}
              opacity={sparkle * 0.65}
            />
          );
        })}

        {/* ۴. کانون تپنده مرکز استخر (منبع ارتعاش هم‌فاز با جریان AC) */}
        <ellipse
          cx={cx}
          cy={cy + centerOsc * 3.5}
          rx={62 + centerOsc * 10}
          ry={(62 + centerOsc * 10) * aspect}
          fill={`url(#${idCenterBloom})`}
          opacity={clamp(0.85 * breath, 0, 1)}
        />
        <ellipse
          cx={cx}
          cy={cy + centerOsc * 3.5}
          rx={16 + centerOsc * 4}
          ry={(16 + centerOsc * 4) * aspect}
          fill={theme.glowCore}
          opacity="0.92"
        />

        {/* ۵. حلقه شناور حسگر در فاصله دورتر (نشان می‌دهد ارتعاش بدون جابه‌جایی آب، آن را می‌لرزاند) */}
        {showResonatorRing ? (
          <g
            transform={`translate(${cx + 215}, ${
              cy - 18 + Math.sin(frame * 0.16 * speed - 2.6) * 7.5
            })`}
          >
            <ellipse
              cx="0"
              cy="0"
              rx="42"
              ry={42 * aspect}
              fill="none"
              stroke={secondary}
              strokeWidth="4.2"
              opacity="0.34"
              filter={`url(#${idGlow})`}
            />
            <ellipse
              cx="0"
              cy="0"
              rx="42"
              ry={42 * aspect}
              fill="none"
              stroke={secondary}
              strokeWidth="2.2"
              opacity="0.92"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="26"
              ry={26 * aspect}
              fill="none"
              stroke={theme.glowCore}
              strokeWidth="1.2"
              strokeDasharray="6 6"
              opacity="0.72"
            />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
