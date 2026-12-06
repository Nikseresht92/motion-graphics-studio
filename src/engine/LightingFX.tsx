import React, { useId, useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useCinemaEngine } from './context';
import { LightBlendMode } from './types';
import {
  MOTION_SPRINGS,
  breathingWave,
  clamp,
  lerp,
  progressInRange,
  resolveEasing,
  seededRange,
  withAlpha,
} from './utils';

const sanitizeId = (raw: string): string => {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
};

/* ============================================================================
   ۱. پرتوهای نور حجمی (VolumetricRays / God Rays)
============================================================================ */

interface RaySpec {
  id: number;
  angleOffset: number;
  widthDeg: number;
  lengthFactor: number;
  opacityWeight: number;
  swayPhase: number;
  swaySpeed: number;
}

export interface VolumetricRaysProps {
  /** مختصات نقطه شروع پرتوها در بوم (پیکسل، پیش‌فرض بالای مرکز کادر) */
  originX?: number;
  originY?: number;
  /** زاویه مرکزی تابش به درجه (90 = مستقیم رو به پایین، 0 = به سمت راست) */
  angle?: number;
  /** زاویه باز شدن کل مخروط پرتوها به درجه */
  spread?: number;
  /** تعداد تیغه‌های نور داخل مخروط */
  rayCount?: number;
  /** طول پرتوها به پیکسل */
  length?: number;
  /** رنگ نور (پیش‌فرض theme.primary) */
  color?: string;
  /** رنگ هسته درخشان‌تر نزدیک منبع (پیش‌فرض theme.glowCore) */
  coreColor?: string;
  /** شدت کلی نور (۰ تا ۱.۵) */
  intensity?: number;
  /** شدت نوسان و حرکت آرام پرتوها به درجه */
  sway?: number;
  /** ضریب سرعت نوسان */
  speed?: number;
  /** حالت ترکیب نوری */
  blendMode?: LightBlendMode;
  /** بذر تصادفی برای تفاوت الگوی پرتوها */
  seed?: number;
}

export const VolumetricRays: React.FC<VolumetricRaysProps> = ({
  originX = 540,
  originY = -60,
  angle = 90,
  spread = 58,
  rayCount = 7,
  length = 1550,
  color,
  coreColor,
  intensity = 0.72,
  sway = 3.2,
  speed = 1,
  blendMode = 'screen',
  seed = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { theme, quality } = useCinemaEngine();
  const rawUid = useId();
  const uid = sanitizeId(rawUid);

  const resolvedColor = color ?? theme.primary;
  const resolvedCore = coreColor ?? theme.glowCore;
  const effectiveCount =
    quality === 'preview' ? Math.max(3, Math.ceil(rayCount * 0.6)) : rayCount;

  const rays = useMemo<RaySpec[]>(() => {
    const list: RaySpec[] = [];
    for (let i = 0; i < effectiveCount; i++) {
      const s = seed * 500 + i * 23.7;
      const normalizedPos =
        effectiveCount === 1 ? 0 : (i / (effectiveCount - 1)) * 2 - 1;
      const jitter = seededRange(s + 1, -0.14, 0.14);
      const centerWeight = 1 - Math.abs(normalizedPos) * 0.45;

      list.push({
        id: i,
        angleOffset: (normalizedPos + jitter) * (spread * 0.5),
        widthDeg: seededRange(s + 2, 5.5, 13.5),
        lengthFactor: seededRange(s + 3, 0.76, 1.08),
        opacityWeight: centerWeight * seededRange(s + 4, 0.48, 0.95),
        swayPhase: seededRange(s + 5, 0, Math.PI * 2),
        swaySpeed: seededRange(s + 6, 0.016, 0.032),
      });
    }
    return list;
  }, [effectiveCount, spread, seed]);

  if (intensity <= 0.005) {
    return null;
  }

  const gradId = `vr-beam-${uid}`;
  const coreId = `vr-core-${uid}`;
  const breath = breathingWave(frame, 0.025 * speed, 0.86, 1);

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    mixBlendMode: blendMode,
    pointerEvents: 'none',
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={svgStyle}>
      <defs>
        <radialGradient
          id={gradId}
          cx={originX}
          cy={originY}
          r={length}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={resolvedCore} stopOpacity="0.62" />
          <stop offset="22%" stopColor={resolvedColor} stopOpacity="0.32" />
          <stop offset="68%" stopColor={resolvedColor} stopOpacity="0.08" />
          <stop offset="100%" stopColor={resolvedColor} stopOpacity="0" />
        </radialGradient>

        <radialGradient
          id={coreId}
          cx={originX}
          cy={originY}
          r={Math.min(420, length * 0.35)}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={resolvedCore} stopOpacity="0.55" />
          <stop offset="45%" stopColor={resolvedColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={resolvedColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* هاله منبع نور در نقطه مبدأ */}
      <circle
        cx={originX}
        cy={originY}
        r={Math.min(420, length * 0.35)}
        fill={`url(#${coreId})`}
        opacity={clamp(intensity * 0.75 * breath, 0, 1)}
      />

      {/* تیغه‌های نور حجمی */}
      {rays.map((ray) => {
        const dynamicSway =
          Math.sin(frame * ray.swaySpeed * speed + ray.swayPhase) * sway;
        const centerDeg = angle + ray.angleOffset + dynamicSway;
        const halfW = ray.widthDeg * 0.5;
        const rLen = length * ray.lengthFactor;

        const radA = ((centerDeg - halfW) * Math.PI) / 180;
        const radB = ((centerDeg + halfW) * Math.PI) / 180;

        const x1 = originX + Math.cos(radA) * rLen;
        const y1 = originY + Math.sin(radA) * rLen;
        const x2 = originX + Math.cos(radB) * rLen;
        const y2 = originY + Math.sin(radB) * rLen;

        const shimmer =
          0.74 + 0.26 * Math.sin(frame * ray.swaySpeed * 1.4 + ray.swayPhase);
        const rayOpacity = clamp(
          intensity * ray.opacityWeight * shimmer * breath,
          0,
          1
        );

        const points = `${originX.toFixed(1)},${originY.toFixed(
          1
        )} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;

        return (
          <polygon
            key={ray.id}
            points={points}
            fill={`url(#${gradId})`}
            opacity={rayOpacity}
          />
        );
      })}
    </svg>
  );
};

/* ============================================================================
   ۲. فلر افقی لنز آنامورفیک (AnamorphicFlare)
============================================================================ */

export interface AnamorphicFlareProps {
  /** مختصات مرکز فلر (پیکسل) */
  x?: number;
  y?: number;
  /** عرض کامل خط نور افقی (پیکسل) */
  width?: number;
  /** ضخامت هسته خط نور (پیکسل) */
  thickness?: number;
  /** زاویه چرخش خط نور به درجه (پیش‌فرض ۰ افقی، قابل کج کردن برای برش نوری) */
  rotation?: number;
  /** رنگ اصلی فلر (پیش‌فرض theme.primary) */
  color?: string;
  /** رنگ هسته مرکزی (پیش‌فرض theme.glowCore) */
  coreColor?: string;
  /** شدت کلی نور (۰ تا ۱.۵) */
  intensity?: number;
  /**
   * اگر triggerFrame داده شود، فلر در همان فریم با انیمیشن باز و بسته (یا ماندگار) فعال می‌شود.
   * اگر خالی باشد، فلر به‌صورت پیوسته با تنفس ملایم روشن است.
   */
  triggerFrame?: number;
  /** طول نمایش فلر در حالت لحظه‌ای (اگر 0 باشد بعد از باز شدن ماندگار می‌ماند) */
  durationInFrames?: number;
  /** نمایش حلقه‌های ظریف انعکاس لنز روی محور افقی */
  showLensArtifacts?: boolean;
  blendMode?: LightBlendMode;
}

export const AnamorphicFlare: React.FC<AnamorphicFlareProps> = ({
  x = 540,
  y = 960,
  width: flareWidth = 860,
  thickness = 6,
  rotation = 0,
  color,
  coreColor,
  intensity = 1,
  triggerFrame,
  durationInFrames = 0,
  showLensArtifacts = true,
  blendMode = 'screen',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme } = useCinemaEngine();

  const resolvedColor = color ?? theme.primary;
  const resolvedCore = coreColor ?? theme.glowCore;

  let reveal = 1;
  let stretch = 1;

  if (typeof triggerFrame === 'number') {
    if (frame < triggerFrame) {
      return null;
    }
    const localF = frame - triggerFrame;

    if (durationInFrames > 0) {
      if (localF > durationInFrames) {
        return null;
      }
      const peakFrame = Math.max(4, Math.round(durationInFrames * 0.22));
      reveal = interpolate(
        localF,
        [0, peakFrame, durationInFrames],
        [0, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      stretch = interpolate(
        localF,
        [0, peakFrame, durationInFrames],
        [0.18, 1.06, 0.72],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: resolveEasing('easeOut'),
        }
      );
    } else {
      const pop = spring({
        frame: localF,
        fps,
        config: MOTION_SPRINGS.snappy,
      });
      reveal = clamp(pop, 0, 1);
      stretch = lerp(0.15, 1, pop);
    }
  } else {
    const breath = breathingWave(frame, 0.045, 0.85, 1);
    reveal = breath;
    stretch = lerp(0.96, 1.02, (breath - 0.85) / 0.15);
  }

  const finalOpacity = clamp(reveal * intensity, 0, 1);
  if (finalOpacity <= 0.005) {
    return null;
  }

  const activeWidth = flareWidth * stretch;
  const haloHeight = Math.max(46, thickness * 11);

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: x,
    top: y,
    width: 0,
    height: 0,
    transform: `rotate(${rotation}deg)`,
    opacity: finalOpacity,
    mixBlendMode: blendMode,
    pointerEvents: 'none',
  };

  const softHaloStyle: React.CSSProperties = {
    position: 'absolute',
    left: -activeWidth * 0.5,
    top: -haloHeight * 0.5,
    width: activeWidth,
    height: haloHeight,
    borderRadius: '50%',
    background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${withAlpha(
      resolvedColor,
      0.52
    )} 0%, ${withAlpha(resolvedColor, 0.16)} 48%, transparent 78%)`,
  };

  const mainStreakStyle: React.CSSProperties = {
    position: 'absolute',
    left: -activeWidth * 0.5,
    top: -thickness * 0.5,
    width: activeWidth,
    height: thickness,
    borderRadius: 999,
    background: `linear-gradient(90deg, transparent 0%, ${withAlpha(
      resolvedColor,
      0.88
    )} 32%, ${resolvedCore} 50%, ${withAlpha(
      resolvedColor,
      0.88
    )} 68%, transparent 100%)`,
    boxShadow: `0 0 ${Math.round(thickness * 4.5)}px ${withAlpha(
      resolvedColor,
      0.85
    )}`,
  };

  const corePinStyle: React.CSSProperties = {
    position: 'absolute',
    left: -activeWidth * 0.22,
    top: -Math.max(1.5, thickness * 0.28),
    width: activeWidth * 0.44,
    height: Math.max(3, thickness * 0.56),
    borderRadius: 999,
    background: `linear-gradient(90deg, transparent 0%, ${resolvedCore} 50%, transparent 100%)`,
  };

  const centerBloomSize = Math.max(64, thickness * 14);
  const centerBloomStyle: React.CSSProperties = {
    position: 'absolute',
    left: -centerBloomSize * 0.5,
    top: -centerBloomSize * 0.5,
    width: centerBloomSize,
    height: centerBloomSize,
    borderRadius: '50%',
    background: `radial-gradient(circle, ${withAlpha(
      resolvedCore,
      0.92
    )} 0%, ${withAlpha(resolvedColor, 0.35)} 34%, transparent 72%)`,
  };

  const artifactLeftStyle: React.CSSProperties = {
    position: 'absolute',
    left: -activeWidth * 0.32 - 22,
    top: -22,
    width: 44,
    height: 44,
    borderRadius: '50%',
    border: `1.5px solid ${withAlpha(resolvedColor, 0.36)}`,
    background: `radial-gradient(circle, ${withAlpha(
      resolvedColor,
      0.16
    )} 0%, transparent 70%)`,
  };

  const artifactRightStyle: React.CSSProperties = {
    position: 'absolute',
    left: activeWidth * 0.27 - 15,
    top: -15,
    width: 30,
    height: 30,
    borderRadius: '50%',
    border: `1.2px solid ${withAlpha(theme.secondary, 0.35)}`,
    background: `radial-gradient(circle, ${withAlpha(
      theme.secondary,
      0.14
    )} 0%, transparent 70%)`,
  };

  return (
    <div style={wrapperStyle}>
      <div style={softHaloStyle} />
      <div style={centerBloomStyle} />
      <div style={mainStreakStyle} />
      <div style={corePinStyle} />
      {showLensArtifacts ? (
        <>
          <div style={artifactLeftStyle} />
          <div style={artifactRightStyle} />
        </>
      ) : null}
    </div>
  );
};

/* ============================================================================
   ۳. موج شوک نوری (LightShockwave) - مناسب قفل شدن، برخورد و پالس انرژی
============================================================================ */

export interface LightShockwaveProps {
  /** مختصات مرکز موج (پیکسل) */
  x?: number;
  y?: number;
  /** فریم شروع موج (نسبی داخل صحنه) */
  triggerFrame: number;
  /** طول عمر موج به فریم */
  durationInFrames?: number;
  /** شعاع اولیه و نهایی موج (پیکسل) */
  minRadius?: number;
  maxRadius?: number;
  /** نسبت ارتفاع به عرض (1 = دایره کامل، 0.56 = بیضی دقیق برای سطوح ایزومتریک) */
  aspectRatio?: number;
  /** تعداد حلقه‌های هم‌مرکز پی‌درپی (۱ تا ۳) */
  ringCount?: number;
  /** ضخامت اولیه خط حلقه */
  strokeWidth?: number;
  /** رنگ موج (پیش‌فرض theme.accent) */
  color?: string;
  /** شدت کلی نور */
  intensity?: number;
  blendMode?: LightBlendMode;
}

export const LightShockwave: React.FC<LightShockwaveProps> = ({
  x = 540,
  y = 960,
  triggerFrame,
  durationInFrames = 42,
  minRadius = 24,
  maxRadius = 460,
  aspectRatio = 1,
  ringCount = 2,
  strokeWidth = 6,
  color,
  intensity = 0.9,
  blendMode = 'screen',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { theme } = useCinemaEngine();

  const localF = frame - triggerFrame;
  const safeCount = clamp(Math.round(ringCount), 1, 3);
  const stagger = Math.round(durationInFrames * 0.16);
  const totalSpan = durationInFrames + stagger * (safeCount - 1);

  if (localF < 0 || localF > totalSpan || intensity <= 0.005) {
    return null;
  }

  const resolvedColor = color ?? theme.accent;
  const easeOut = resolveEasing('easeOut');

  // درخشش نرم مرکزی در ثانیه اول برخورد
  const flashProgress = progressInRange(localF, 0, Math.max(8, durationInFrames * 0.45));
  const flashOpacity =
    interpolate(flashProgress, [0, 0.2, 1], [0, 0.55, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * intensity;

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    mixBlendMode: blendMode,
    pointerEvents: 'none',
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={svgStyle}>
      {/* هاله اولیه لحظه برخورد */}
      {flashOpacity > 0.01 ? (
        <ellipse
          cx={x}
          cy={y}
          rx={lerp(minRadius, maxRadius * 0.36, easeOut(flashProgress))}
          ry={
            lerp(minRadius, maxRadius * 0.36, easeOut(flashProgress)) *
            aspectRatio
          }
          fill={resolvedColor}
          opacity={flashOpacity * 0.38}
        />
      ) : null}

      {/* حلقه‌های موج شوک */}
      {Array.from({ length: safeCount }, (_, idx) => {
        const ringF = localF - idx * stagger;
        if (ringF < 0 || ringF > durationInFrames) {
          return null;
        }
        const t = easeOut(progressInRange(ringF, 0, durationInFrames));
        const rx = lerp(minRadius, maxRadius * (1 - idx * 0.14), t);
        const ry = rx * aspectRatio;
        const opacity =
          interpolate(t, [0, 0.12, 1], [0, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }) *
          intensity *
          (idx === 0 ? 1 : 0.62);
        const currentStroke = lerp(strokeWidth * (idx === 0 ? 1 : 0.65), 1, t);

        return (
          <g key={idx} opacity={opacity}>
            {/* هاله پهن نرم پشت حلقه */}
            <ellipse
              cx={x}
              cy={y}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={resolvedColor}
              strokeWidth={currentStroke * 3.4}
              opacity={0.22}
            />
            {/* خط تیز و درخشان حلقه */}
            <ellipse
              cx={x}
              cy={y}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={idx === 0 ? theme.glowCore : resolvedColor}
              strokeWidth={currentStroke}
              opacity={0.9}
            />
          </g>
        );
      })}
    </svg>
  );
};

/* ============================================================================
   ۴. منبع نور نقطه‌ای و هاله محیطی (RimGlow) - مناسب پشت سوژه‌های قهرمان
============================================================================ */

export interface RimGlowProps {
  x?: number;
  y?: number;
  /** شعاع افقی و عمودی هاله نور (پیکسل) */
  radiusX?: number;
  radiusY?: number;
  color?: string;
  coreColor?: string;
  opacity?: number;
  /** فعال‌سازی تنفس ملایم نور */
  pulse?: boolean;
  pulseSpeed?: number;
  pulsePhase?: number;
  blendMode?: LightBlendMode;
}

export const RimGlow: React.FC<RimGlowProps> = ({
  x = 540,
  y = 960,
  radiusX = 360,
  radiusY,
  color,
  coreColor,
  opacity = 0.55,
  pulse = true,
  pulseSpeed = 0.04,
  pulsePhase = 0,
  blendMode = 'screen',
}) => {
  const frame = useCurrentFrame();
  const { theme } = useCinemaEngine();

  if (opacity <= 0.005) {
    return null;
  }

  const resolvedColor = color ?? theme.primary;
  const resolvedCore = coreColor ?? theme.glowCore;
  const ry = radiusY ?? radiusX;
  const breath = pulse
    ? breathingWave(frame, pulseSpeed, 0.84, 1.04, pulsePhase)
    : 1;

  const glowStyle: React.CSSProperties = {
    position: 'absolute',
    left: x - radiusX,
    top: y - ry,
    width: radiusX * 2,
    height: ry * 2,
    borderRadius: '50%',
    background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${withAlpha(
      resolvedCore,
      0.34
    )} 0%, ${withAlpha(resolvedColor, 0.42)} 28%, ${withAlpha(
      resolvedColor,
      0.12
    )} 58%, transparent 78%)`,
    opacity: clamp(opacity * breath, 0, 1),
    transform: `scale(${lerp(0.97, 1.03, (breath - 0.84) / 0.2).toFixed(3)})`,
    mixBlendMode: blendMode,
    pointerEvents: 'none',
  };

  return <div style={glowStyle} />;
};

/* ============================================================================
   ۵. فلش کات و نشت نور سینمایی (CutFlash) - برای ترنزیشن و اوج صحنه‌ها
============================================================================ */

export interface CutFlashProps {
  /** فریم شروع افکت */
  triggerFrame: number;
  /** مدت کل افکت به فریم (پیش‌فرض ۱۸ فریم) */
  durationInFrames?: number;
  /** نوع افکت نوری: flash (تمام صفحه)، light-leak (نشت نور گوشه لنز)، sweep (نوار نور عبوری) */
  mode?: 'flash' | 'light-leak' | 'sweep';
  /** رنگ نور (پیش‌فرض theme.primary) */
  color?: string;
  /** حداکثر شدت روشنایی (۰ تا ۱) */
  peakOpacity?: number;
  blendMode?: LightBlendMode;
}

export const CutFlash: React.FC<CutFlashProps> = ({
  triggerFrame,
  durationInFrames = 18,
  mode = 'light-leak',
  color,
  peakOpacity = 0.72,
  blendMode = 'screen',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { theme } = useCinemaEngine();

  const localF = frame - triggerFrame;
  if (localF < 0 || localF > durationInFrames || peakOpacity <= 0.005) {
    return null;
  }

  const resolvedColor = color ?? theme.primary;
  const peakFrame = Math.max(2, Math.round(durationInFrames * 0.24));
  const envelope = interpolate(
    localF,
    [0, peakFrame, durationInFrames],
    [0, peakOpacity, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  if (mode === 'flash') {
    const flashStyle: React.CSSProperties = {
      background: `radial-gradient(ellipse 85% 75% at 50% 50%, ${withAlpha(
        theme.glowCore,
        0.92
      )} 0%, ${withAlpha(resolvedColor, 0.55)} 52%, ${withAlpha(
        resolvedColor,
        0.15
      )} 100%)`,
      opacity: envelope,
      mixBlendMode: blendMode,
      pointerEvents: 'none',
    };
    return <AbsoluteFill style={flashStyle} />;
  }

  if (mode === 'sweep') {
    const t = resolveEasing('easeInOut')(
      progressInRange(localF, 0, durationInFrames)
    );
    const bandWidth = Math.round(width * 0.55);
    const posX = lerp(-bandWidth, width + bandWidth * 0.4, t);
    const sweepStyle: React.CSSProperties = {
      position: 'absolute',
      top: -height * 0.15,
      left: posX,
      width: bandWidth,
      height: height * 1.3,
      transform: 'rotate(14deg)',
      background: `linear-gradient(90deg, transparent 0%, ${withAlpha(
        resolvedColor,
        0.65
      )} 38%, ${withAlpha(theme.glowCore, 0.9)} 50%, ${withAlpha(
        resolvedColor,
        0.65
      )} 62%, transparent 100%)`,
      opacity: envelope,
      mixBlendMode: blendMode,
      pointerEvents: 'none',
    };
    return (
      <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={sweepStyle} />
      </AbsoluteFill>
    );
  }

  // حالت پیش‌فرض: نشت نور لنز گرم و سینمایی از دو گوشه کادر (Light Leak)
  const drift = progressInRange(localF, 0, durationInFrames);
  const leakStyle: React.CSSProperties = {
    background: `radial-gradient(ellipse 75% 58% at ${lerp(
      18,
      36,
      drift
    ).toFixed(1)}% ${lerp(18, 28, drift).toFixed(1)}%, ${withAlpha(
      theme.glowCore,
      0.85
    )} 0%, ${withAlpha(resolvedColor, 0.62)} 34%, transparent 72%),
    radial-gradient(ellipse 68% 54% at ${lerp(88, 68, drift).toFixed(
      1
    )}% ${lerp(82, 70, drift).toFixed(1)}%, ${withAlpha(
      theme.secondary,
      0.48
    )} 0%, ${withAlpha(resolvedColor, 0.24)} 42%, transparent 74%)`,
    opacity: envelope,
    mixBlendMode: blendMode,
    pointerEvents: 'none',
  };

  return <AbsoluteFill style={leakStyle} />;
};

/* ============================================================================
   ۶. افکت جداسازی رنگی لحظه‌ای (ChromaticImpact / Chromatic Aberration)
============================================================================ */

export interface ChromaticImpactProps {
  /** فریم شروع ضربه (در این حالت افکت به شکل پالس کوتاه اجرا و خودکار خاموش می‌شود) */
  triggerFrame?: number;
  /** مدت زمان افکت به فریم (پیش‌فرض ۱۴ فریم) */
  durationInFrames?: number;
  /** بیشترین میزان جابه‌جایی کانال‌های قرمز و آبی به پیکسل (پیشنهاد سینمایی: ۳ تا ۸) */
  maxShiftPx?: number;
  /** اگر بخواهی شدت افکت را دستی (۰ تا ۱) کنترل کنی به‌جای triggerFrame */
  manualAmount?: number;
  children: React.ReactNode;
}

export const ChromaticImpact: React.FC<ChromaticImpactProps> = ({
  triggerFrame,
  durationInFrames = 14,
  maxShiftPx = 5.5,
  manualAmount,
  children,
}) => {
  const frame = useCurrentFrame();
  const { quality } = useCinemaEngine();
  const rawUid = useId();
  const filterId = `chroma-fx-${sanitizeId(rawUid)}`;

  let shift = 0;

  if (typeof manualAmount === 'number') {
    shift = clamp(manualAmount, 0, 1) * maxShiftPx;
  } else if (typeof triggerFrame === 'number') {
    const localF = frame - triggerFrame;
    if (localF >= 0 && localF <= durationInFrames) {
      const peakF = Math.max(1, Math.round(durationInFrames * 0.2));
      const curve = interpolate(
        localF,
        [0, peakF, durationInFrames],
        [0, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      shift = curve * maxShiftPx;
    }
  }

  // در حالت preview یا زمانی که افکت غیرفعال است، بدون هیچ فیلتری مستقیم children را برمی‌گرداند
  if (quality === 'preview' || shift < 0.2) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const dx = Number(shift.toFixed(2));

  const hiddenSvgStyle: React.CSSProperties = {
    position: 'absolute',
    width: 0,
    height: 0,
    pointerEvents: 'none',
  };

  const filteredStyle: React.CSSProperties = {
    filter: `url(#${filterId})`,
  };

  return (
    <>
      <svg style={hiddenSvgStyle} aria-hidden="true">
        <defs>
          <filter
            id={filterId}
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            {/* استخراج کانال قرمز و جابه‌جایی به راست */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redChannel"
            />
            <feOffset in="redChannel" dx={dx} dy={0} result="redShifted" />

            {/* استخراج کانال سبز بدون جابه‌جایی (لنگر اصلی تصویر) */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="greenChannel"
            />

            {/* استخراج کانال آبی و جابه‌جایی به چپ */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blueChannel"
            />
            <feOffset in="blueChannel" dx={-dx} dy={0} result="blueShifted" />

            {/* ترکیب دوباره سه کانال با حالت Screen */}
            <feBlend
              in="redShifted"
              in2="greenChannel"
              mode="screen"
              result="rgCombined"
            />
            <feBlend in="rgCombined" in2="blueShifted" mode="screen" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={filteredStyle}>{children}</AbsoluteFill>
    </>
  );
};