import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  useCinemaTheme,
  withAlpha,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface MagneticFieldPropProps {
  /** عرض بوم خطوط میدان مغناطیسی (پیکسل) */
  width?: number;
  /** ارتفاع بوم خطوط میدان مغناطیسی (پیکسل) */
  height?: number;
  /** شدت کلی و بازشدن میدان مغناطیسی (۰ تا ۱) */
  strength?: number;
  /** جابه‌جایی افقی نسبی سیم‌پیچ بالایی برای شبیه‌سازی انحراف (-1 تا 1، 0 = هم‌تراز کامل) */
  misalignment?: number;
  /** شدت نمایش هاله گرما و نشت انرژی هنگام انحراف (۰ تا ۱) */
  heatLevel?: number;
  /** تغییر قطبیت متناوب AC (آبی الکتریکی ↔ طلایی) */
  oscillatePolarity?: boolean;
  /** شدت عبور خطوط شار از سیم‌پیچ بالایی (برای سکانس القا) */
  couplingReach?: number;
  /** رنگ فاز مثبت (پیش‌فرض theme.primary) */
  primaryColor?: string;
  /** رنگ فاز منفی / مکمل (پیش‌فرض theme.secondary) */
  secondaryColor?: string;
  style?: React.CSSProperties;
}

interface FluxLoopSpec {
  side: -1 | 1;
  spreadX: number;
  archTopY: number;
  archBottomY: number;
  coreOffsetX: number;
  strokeWidth: number;
  opacityWeight: number;
  speed: number;
  phase: number;
}

const TOROIDAL_LOOPS: FluxLoopSpec[] = [
  // حلقه‌های داخلی پرانرژی
  {
    side: -1,
    spreadX: 122,
    archTopY: 165,
    archBottomY: 165,
    coreOffsetX: 28,
    strokeWidth: 3.0,
    opacityWeight: 1,
    speed: 4.8,
    phase: 0,
  },
  {
    side: 1,
    spreadX: 122,
    archTopY: 165,
    archBottomY: 165,
    coreOffsetX: 28,
    strokeWidth: 3.0,
    opacityWeight: 1,
    speed: 4.8,
    phase: 16,
  },
  // حلقه‌های میانی سینمایی
  {
    side: -1,
    spreadX: 210,
    archTopY: 225,
    archBottomY: 210,
    coreOffsetX: 46,
    strokeWidth: 2.3,
    opacityWeight: 0.82,
    speed: 3.8,
    phase: 32,
  },
  {
    side: 1,
    spreadX: 210,
    archTopY: 225,
    archBottomY: 210,
    coreOffsetX: 46,
    strokeWidth: 2.3,
    opacityWeight: 0.82,
    speed: 3.8,
    phase: 48,
  },
  // حلقه‌های بیرونی حجمی
  {
    side: -1,
    spreadX: 295,
    archTopY: 278,
    archBottomY: 245,
    coreOffsetX: 64,
    strokeWidth: 1.65,
    opacityWeight: 0.56,
    speed: 3.1,
    phase: 66,
  },
  {
    side: 1,
    spreadX: 295,
    archTopY: 278,
    archBottomY: 245,
    coreOffsetX: 64,
    strokeWidth: 1.65,
    opacityWeight: 0.56,
    speed: 3.1,
    phase: 82,
  },
];

const STRAY_LEAK_LINES = [
  { startX: 430, ctrlX: 590, ctrlY: 230, endX: 680, endY: 145, width: 2.6 },
  { startX: 455, ctrlX: 620, ctrlY: 310, endX: 705, endY: 280, width: 2.2 },
  { startX: 418, ctrlX: 565, ctrlY: 390, endX: 675, endY: 425, width: 1.9 },
  { startX: 268, ctrlX: 145, ctrlY: 220, endX: 85, endY: 160, width: 2.1 },
  { startX: 255, ctrlX: 120, ctrlY: 340, endX: 68, endY: 380, width: 1.8 },
] as const;

export const MagneticFieldProp: React.FC<MagneticFieldPropProps> = ({
  width = 760,
  height = 640,
  strength = 1,
  misalignment = 0,
  heatLevel = 0,
  oscillatePolarity = true,
  couplingReach = 1,
  primaryColor,
  secondaryColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();
  const uid = sanitizeId(useId());

  const safeStrength = clamp(strength, 0, 1);
  const safeMisalign = clamp(misalignment, -1, 1);
  const absMisalign = Math.abs(safeMisalign);
  const safeHeat = clamp(heatLevel, 0, 1);
  const safeReach = clamp(couplingReach, 0.35, 1.25);

  if (safeStrength <= 0.005) {
    return null;
  }

  const cx = 380;
  const cy = 320;

  // نوسان قطبیت میدان مغناطیسی متغیر (AC)
  const polaritySin = oscillatePolarity ? Math.sin(frame * 0.12) : 1;
  const polarityBlend = 0.5 + 0.5 * polaritySin;
  const activeColorA = primaryColor ?? theme.primary;
  const activeColorB = secondaryColor ?? theme.secondary;
  const fieldColor =
    safeHeat > 0.52
      ? theme.alert
      : polarityBlend > 0.45
        ? activeColorA
        : activeColorB;

  const breath = breathingWave(frame, 0.055, 0.86, 1.06);
  const pulseDirection = oscillatePolarity ? (polaritySin >= 0 ? 1 : -1) : 1;

  const idCoreColumn = `mf-col-${uid}`;
  const idThermalCore = `mf-heat-${uid}`;
  const idSoftGlow = `mf-glow-${uid}`;

  const svgStyle: React.CSSProperties = {
    width,
    height,
    overflow: 'visible',
    display: 'block',
    mixBlendMode: 'screen',
    pointerEvents: 'none',
    ...style,
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 760 640"
      style={svgStyle}
      aria-label="Toroidal Electromagnetic Flux Field"
    >
      <defs>
        {/* ستون نور حجمی مرکزی شار مغناطیسی */}
        <radialGradient id={idCoreColumn} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.68" />
          <stop offset="32%" stopColor={fieldColor} stopOpacity="0.42" />
          <stop offset="68%" stopColor={activeColorA} stopOpacity="0.12" />
          <stop offset="100%" stopColor={activeColorA} stopOpacity="0" />
        </radialGradient>

        {/* هاله گرمایی هدررفت میدان در زمان انحراف */}
        <radialGradient id={idThermalCore} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE4B5" stopOpacity="0.55" />
          <stop offset="28%" stopColor="#FF5E3A" stopOpacity="0.58" />
          <stop offset="62%" stopColor={theme.alert} stopOpacity="0.22" />
          <stop offset="100%" stopColor={theme.alert} stopOpacity="0" />
        </radialGradient>

        <filter id={idSoftGlow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6.5" />
        </filter>
      </defs>

      {/* ۱. ستون مرکزی شار حجمی بین دو حلقه */}
      <ellipse
        cx={cx + safeMisalign * 36}
        cy={cy}
        rx={128 * (0.85 + safeStrength * 0.25)}
        ry={196 * safeReach * (0.8 + safeStrength * 0.2)}
        fill={`url(#${idCoreColumn})`}
        opacity={clamp(safeStrength * (0.58 - absMisalign * 0.22) * breath, 0, 0.85)}
      />

      {/* ۲. حلقه‌های افقی چگالی شار (Horizontal Equipotential Rings) */}
      {[0, 1, 2, 3].map((idx) => {
        const travel = ((frame * 0.022 + idx * 0.25) % 1);
        const yPos = lerp(cy + 115, cy - 175 * safeReach, travel);
        const bell = Math.sin(travel * Math.PI);
        const rx = lerp(64, 152, Math.sin(travel * Math.PI * 0.85)) * (1 + absMisalign * 0.12);
        const ry = rx * 0.34;
        const shiftX = safeMisalign * travel * 88;
        const ringAlpha = clamp(
          safeStrength * bell * (0.58 - absMisalign * 0.24),
          0,
          0.75
        );

        return (
          <g key={idx} opacity={ringAlpha}>
            <ellipse
              cx={cx + shiftX}
              cy={yPos}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={fieldColor}
              strokeWidth="4.5"
              opacity="0.25"
              filter={`url(#${idSoftGlow})`}
            />
            <ellipse
              cx={cx + shiftX}
              cy={yPos}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={idx % 2 === 0 ? activeColorA : activeColorB}
              strokeWidth="1.8"
              strokeDasharray="18 14"
              strokeDashoffset={frame * (idx % 2 === 0 ? -2.2 : 2.2)}
            />
          </g>
        );
      })}

      {/* ۳. حلقه‌های توروئیدی دوقطبی اصلی (Toroidal Dipole Flux Loops) */}
      {TOROIDAL_LOOPS.map((loop, idx) => {
        const stretchScale = 0.72 + safeStrength * 0.34;
        const dir = loop.side;
        const skewTopX = safeMisalign * 115;
        const asymmetry =
          1 + (dir * safeMisalign > 0 ? absMisalign * 0.28 : -absMisalign * 0.16);

        const topAnchorX = cx + dir * loop.coreOffsetX + skewTopX;
        const bottomAnchorX = cx + dir * loop.coreOffsetX;
        const outerX = cx + dir * loop.spreadX * stretchScale * asymmetry;
        const topY = cy - loop.archTopY * safeReach * stretchScale;
        const bottomY = cy + loop.archBottomY * stretchScale * 0.72;

        // منحنی بسته دوقطبی نرم از هسته مرکزی به بیرون و بازگشت
        const pathD = [
          `M ${bottomAnchorX.toFixed(1)} ${(cy + 42).toFixed(1)}`,
          `C ${bottomAnchorX.toFixed(1)} ${(cy - 24).toFixed(1)}, ${topAnchorX.toFixed(
            1
          )} ${(topY + 46).toFixed(1)}, ${(
            topAnchorX +
            dir * loop.spreadX * 0.42
          ).toFixed(1)} ${topY.toFixed(1)}`,
          `C ${outerX.toFixed(1)} ${(topY + 12).toFixed(1)}, ${outerX.toFixed(1)} ${(
            bottomY - 12
          ).toFixed(1)}, ${(bottomAnchorX + dir * loop.spreadX * 0.4).toFixed(
            1
          )} ${bottomY.toFixed(1)}`,
          `C ${(bottomAnchorX + dir * 24).toFixed(1)} ${(bottomY - 10).toFixed(
            1
          )}, ${bottomAnchorX.toFixed(1)} ${(cy + 95).toFixed(1)}, ${bottomAnchorX.toFixed(
            1
          )} ${(cy + 42).toFixed(1)}`,
        ].join(' ');

        const dashOffset =
          -frame * loop.speed * pulseDirection + loop.phase * 4;
        const loopColor =
          safeHeat > 0.5 && dir * safeMisalign > 0
            ? theme.alert
            : idx % 2 === 0
              ? fieldColor
              : activeColorA;
        const loopOpacity = clamp(
          safeStrength * loop.opacityWeight * (1 - absMisalign * 0.18) * breath,
          0,
          1
        );

        return (
          <g key={idx} opacity={loopOpacity}>
            {/* هاله پهن حجمی پشت خط شار */}
            <path
              d={pathD}
              fill="none"
              stroke={loopColor}
              strokeWidth={loop.strokeWidth * 3.4}
              opacity="0.18"
              filter={`url(#${idSoftGlow})`}
            />
            {/* خط پایه ظریف شار مغناطیسی */}
            <path
              d={pathD}
              fill="none"
              stroke={withAlpha(loopColor, 0.48)}
              strokeWidth={loop.strokeWidth * 0.72}
            />
            {/* پالس‌های نورانی متحرک در امتداد خطوط شار */}
            <path
              d={pathD}
              fill="none"
              stroke={theme.glowCore}
              strokeWidth={loop.strokeWidth}
              strokeDasharray="28 92"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              opacity="0.92"
            />
          </g>
        );
      })}

      {/* ۴. خطوط نشت شار و هدررفت گرمایی هنگام انحراف دو حلقه (Scene 5) */}
      {absMisalign > 0.08 || safeHeat > 0.08 ? (
        <g opacity={clamp(Math.max(absMisalign, safeHeat), 0, 1)}>
          {/* هاله حرارتی قرمز-نارنجی در ناحیه ناهمترازی */}
          <ellipse
            cx={cx + safeMisalign * 76}
            cy={cy - 18}
            rx={178 * (0.8 + safeHeat * 0.35)}
            ry={142 * (0.8 + safeHeat * 0.35)}
            fill={`url(#${idThermalCore})`}
            opacity={clamp(safeHeat * 0.92 * breath, 0, 1)}
          />

          {/* خطوط شار فراری (Stray Flux) که از سیم‌پیچ گیرنده عبور نمی‌کنند و هدر می‌روند */}
          {STRAY_LEAK_LINES.map((leak, idx) => {
            const wobble = Math.sin(frame * 0.18 + idx * 1.7) * 14 * safeHeat;
            const d = `M ${leak.startX} ${cy} Q ${leak.ctrlX} ${
              leak.ctrlY + wobble
            } ${leak.endX} ${leak.endY - wobble * 0.6}`;

            return (
              <g key={idx}>
                <path
                  d={d}
                  fill="none"
                  stroke={theme.alert}
                  strokeWidth={leak.width * 2.8}
                  opacity="0.26"
                  filter={`url(#${idSoftGlow})`}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#FF8A5B"
                  strokeWidth={leak.width}
                  strokeDasharray="16 24"
                  strokeDashoffset={-frame * (4.2 + idx * 0.5)}
                  strokeLinecap="round"
                  opacity="0.88"
                />
              </g>
            );
          })}

          {/* خطوط موج‌دار گرمای صعودی (Heat Shimmer Waves) */}
          {[-72, -18, 42, 98].map((dx, idx) => {
            const rise = ((frame * 2.4 + idx * 28) % 110);
            const fade = Math.sin((rise / 110) * Math.PI);
            const xBase = cx + safeMisalign * 54 + dx;
            const yBase = cy + 30 - rise;
            const sway = Math.sin(frame * 0.22 + idx * 2.1) * 9;

            return (
              <path
                key={idx}
                d={`M ${xBase} ${yBase} Q ${xBase + sway} ${yBase - 24} ${
                  xBase - sway * 0.6
                } ${yBase - 52}`}
                fill="none"
                stroke="#FFB088"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity={clamp(safeHeat * fade * 0.72, 0, 0.8)}
              />
            );
          })}
        </g>
      ) : null}
    </svg>
  );
};
