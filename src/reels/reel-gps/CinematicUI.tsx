import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PALETTE, SAFE_ZONE, TIMING, TYPOGRAPHY } from './constants';

/**
 * محفظه اصلی هر صحنه:
 * ترنزیشن نرم ورود و خروج (Fade + زوم بسیار ظریف سینمایی) و رعایت Safe Zone اینستاگرام
 */
export interface SceneContainerProps {
  durationInFrames: number;
  children: React.ReactNode;
  /** لایه پیش‌زمینه (مثل سیلوئت‌ها) که خارج از پدینگ Safe Zone قرار می‌گیرد */
  foregroundOverlay?: React.ReactNode;
  fadeIn?: boolean;
  fadeOut?: boolean;
}

export const SceneContainer: React.FC<SceneContainerProps> = ({
  durationInFrames,
  children,
  foregroundOverlay,
  fadeIn = true,
  fadeOut = true,
}) => {
  const frame = useCurrentFrame();
  const fade = TIMING.transitionFrames;

  const opacityIn = fadeIn
    ? interpolate(frame, [0, fade], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const opacityOut = fadeOut
    ? interpolate(
        frame,
        [Math.max(0, durationInFrames - fade), durationInFrames],
        [1, 0],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      )
    : 1;

  const opacity = Math.min(opacityIn, opacityOut);

  // حرکت بسیار نرم دوربین در طول هر صحنه برای جلوگیری از ایستایی تصویر
  const subtleScale = interpolate(frame, [0, durationInFrames], [1, 1.028], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        color: PALETTE.textPrimary,
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${subtleScale})`,
          paddingTop: SAFE_ZONE.paddingTop,
          paddingBottom: SAFE_ZONE.paddingBottom,
          paddingLeft: SAFE_ZONE.paddingLeft,
          paddingRight: SAFE_ZONE.paddingRight,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </AbsoluteFill>

      {foregroundOverlay}
    </AbsoluteFill>
  );
};

/**
 * تیتر سینمایی فارسی با ورود فنری نرم و خط نورانی ظریف زیر تیتر
 */
export interface CinematicTitleProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  delay?: number;
  accentColor?: string;
  align?: 'center' | 'right';
}

export const CinematicTitle: React.FC<CinematicTitleProps> = ({
  kicker,
  title,
  subtitle,
  delay = 4,
  accentColor = PALETTE.amberGlow,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 110, mass: 0.9 },
  });

  const translateY = interpolate(progress, [0, 1], [28, 0]);
  const lineScale = spring({
    frame: Math.max(0, frame - delay - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        opacity: progress,
        transform: `translateY(${translateY}px)`,
      }}
    >
      {kicker && (
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: accentColor,
            letterSpacing: 0.4,
            marginBottom: 10,
            textShadow: `0 0 18px ${accentColor}66`,
          }}
        >
          {kicker}
        </div>
      )}

      <div
        style={{
          fontSize: 52,
          fontWeight: 800,
          lineHeight: 1.32,
          color: PALETTE.textPrimary,
          textShadow: '0 8px 28px rgba(4, 11, 14, 0.78)',
        }}
      >
        {title}
      </div>

      <div
        style={{
          width: 110,
          height: 4,
          borderRadius: 99,
          marginTop: 14,
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
          transform: `scaleX(${lineScale})`,
          boxShadow: `0 0 16px ${accentColor}99`,
        }}
      />

      {subtitle && (
        <div
          style={{
            marginTop: 14,
            fontSize: 28,
            fontWeight: 500,
            lineHeight: 1.55,
            color: PALETTE.textSecondary,
            maxWidth: 760,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

/**
 * کارت شیشه‌ای تیره با لبه نورانی گرم
 */
export interface GlassCardProps {
  children: React.ReactNode;
  delay?: number;
  borderColor?: string;
  style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  delay = 0,
  borderColor = PALETTE.cardBorder,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 17, stiffness: 120, mass: 0.85 },
  });

  const translateY = interpolate(entry, [0, 1], [26, 0]);
  const scale = interpolate(entry, [0, 1], [0.96, 1]);

  return (
    <div
      style={{
        background: `linear-gradient(160deg, rgba(16, 46, 56, 0.86) 0%, ${PALETTE.cardBg} 100%)`,
        border: `1.5px solid ${borderColor}`,
        borderRadius: 28,
        padding: '24px 30px',
        boxShadow:
          '0 22px 50px rgba(3, 10, 13, 0.58), inset 0 1px 0 rgba(245, 239, 230, 0.14)',
        backdropFilter: 'blur(12px)',
        opacity: entry,
        transform: `translateY(${translateY}px) scale(${scale})`,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * برچسب وضعیت کپسولی (مثل «حالت هواپیما» یا «فقط گیرنده»)
 */
export interface StatusBadgeProps {
  label: string;
  color?: string;
  delay?: number;
  pulse?: boolean;
  icon?: React.ReactNode;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  color = PALETTE.amberGlow,
  delay = 0,
  pulse = true,
  icon,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const dotOpacity = pulse ? 0.55 + 0.45 * Math.sin(frame * 0.16) : 1;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 22px',
        borderRadius: 999,
        backgroundColor: 'rgba(6, 21, 26, 0.82)',
        border: `1.5px solid ${color}88`,
        boxShadow: `0 8px 24px rgba(0, 0, 0, 0.4), 0 0 18px ${color}33`,
        opacity: entry,
        transform: `scale(${interpolate(entry, [0, 1], [0.88, 1])})`,
      }}
    >
      {icon ? (
        icon
      ) : (
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: '50%',
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}`,
            opacity: dotOpacity,
            display: 'inline-block',
          }}
        />
      )}
      <span
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: PALETTE.textPrimary,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * نقطه آبی GPS با امواج تپنده و هاله نور سینمایی (قابل استفاده داخل SVG)
 */
export interface GpsPulseDotProps {
  cx: number;
  cy: number;
  radius?: number;
  color?: string;
  maxWaveRadius?: number;
}

export const GpsPulseDot: React.FC<GpsPulseDotProps> = ({
  cx,
  cy,
  radius = 12,
  color = PALETTE.gpsBlue,
  maxWaveRadius = 56,
}) => {
  const frame = useCurrentFrame();

  const wave1 = (frame % 48) / 48;
  const wave2 = ((frame + 24) % 48) / 48;

  const r1 = interpolate(wave1, [0, 1], [radius, maxWaveRadius]);
  const op1 = interpolate(wave1, [0, 0.2, 1], [0, 0.65, 0]);

  const r2 = interpolate(wave2, [0, 1], [radius, maxWaveRadius]);
  const op2 = interpolate(wave2, [0, 0.2, 1], [0, 0.55, 0]);

  return (
    <g>
      <circle cx={cx} cy={cy} r={r1} fill={color} opacity={op1 * 0.35} />
      <circle
        cx={cx}
        cy={cy}
        r={r1}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        opacity={op1}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r2}
        fill="none"
        stroke={color}
        strokeWidth={2}
        opacity={op2}
      />
      {/* هاله ثابت پشت نقطه */}
      <circle cx={cx} cy={cy} r={radius * 1.9} fill={color} opacity={0.28} />
      {/* حلقه سفید دور نقطه دقیقاً شبیه نقشه */}
      <circle cx={cx} cy={cy} r={radius + 4} fill={PALETTE.textPrimary} />
      {/* هسته آبی GPS */}
      <circle cx={cx} cy={cy} r={radius} fill={color} />
    </g>
  );
};

/**
 * ماهواره هندسی بدون خط دور (سبک Mid-Century Modern) قابل استفاده در چند صحنه
 */
export interface SatelliteIconProps {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  glowColor?: string;
  label?: string;
  opacity?: number;
}

export const SatelliteIcon: React.FC<SatelliteIconProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  glowColor = PALETTE.amberGlow,
  label,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const blink = 0.5 + 0.5 * Math.sin(frame * 0.22);

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}
      opacity={opacity}
    >
      {/* هاله نور گرم اطراف ماهواره */}
      <circle cx={0} cy={0} r={46} fill={glowColor} opacity={0.14} />

      {/* بال خورشیدی چپ */}
      <rect
        x={-68}
        y={-15}
        width={42}
        height={30}
        rx={5}
        fill="#1D5C6B"
      />
      <rect x={-64} y={-11} width={15} height={22} rx={2} fill="#2B7A8C" />
      <rect x={-45} y={-11} width={15} height={22} rx={2} fill="#2B7A8C" />

      {/* بال خورشیدی راست */}
      <rect x={26} y={-15} width={42} height={30} rx={5} fill="#1D5C6B" />
      <rect x={30} y={-11} width={15} height={22} rx={2} fill="#2B7A8C" />
      <rect x={49} y={-11} width={15} height={22} rx={2} fill="#2B7A8C" />

      {/* میله اتصال بال‌ها */}
      <rect x={-28} y={-3} width={56} height={6} fill={PALETTE.goldLight} />

      {/* بدنه مرکزی هندسی */}
      <rect
        x={-18}
        y={-22}
        width={36}
        height={44}
        rx={8}
        fill={PALETTE.textPrimary}
      />
      {/* سایه میانی بدون خط دور */}
      <path
        d="M0 -22 H10 A8 8 0 0 1 18 -14 V14 A8 8 0 0 1 10 22 H0 Z"
        fill="#D8CFC2"
      />

      {/* هسته درخشان نارنجی */}
      <circle cx={0} cy={-3} r={8} fill={glowColor} />
      <circle
        cx={0}
        cy={-3}
        r={4}
        fill="#FFF6E5"
        opacity={0.7 + 0.3 * blink}
      />

      {/* دیش گیرنده/فرستنده رو به پایین */}
      <path
        d="M-12 24 Q0 36 12 24 Z"
        fill={PALETTE.goldLight}
      />
      <circle
        cx={0}
        cy={35}
        r={4}
        fill={glowColor}
        opacity={0.45 + 0.55 * blink}
      />

      {/* برچسب اختیاری بالای ماهواره */}
      {label && (
        <g transform={`rotate(${-rotation})`}>
          <rect
            x={-36}
            y={-58}
            width={72}
            height={28}
            rx={14}
            fill="rgba(6, 21, 26, 0.88)"
            stroke={glowColor}
            strokeWidth={1.5}
          />
          <text
            x={0}
            y={-39}
            textAnchor="middle"
            fill={PALETTE.textPrimary}
            fontSize={16}
            fontWeight={700}
            fontFamily={TYPOGRAPHY.fontFamily}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};