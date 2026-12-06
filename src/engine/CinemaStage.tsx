import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { useCameraState } from './CameraRig';
import { useCinemaEngine } from './context';
import { buildBackdropGradient, buildRadialGlow } from './themes';
import { AtmospherePreset, DepthParticleSpec } from './types';
import {
  breathingWave,
  clamp,
  seededRandom,
  seededRange,
  withAlpha,
} from './utils';

/* ============================================================================
   تنظیمات داخلی ۵ پریست اتمسفر سینمایی
============================================================================ */

interface PresetProfile {
  starCount: number;
  dustCount: number;
  bokehCount: number;
  starOpacity: number;
  mistOpacity: number;
  mistSpeed: number;
  auraIntensity: number;
  studioSpotOpacity: number;
  horizonGlowOpacity: number;
  vignetteStrength: number;
  dustDriftY: number;
}

const PRESET_PROFILES: Record<AtmospherePreset, PresetProfile> = {
  /** فضای عمیق و ستاره‌باران برای موضوعات نجومی، ماهواره و مقیاس بزرگ */
  space: {
    starCount: 72,
    dustCount: 22,
    bokehCount: 8,
    starOpacity: 0.85,
    mistOpacity: 0.72,
    mistSpeed: 0.85,
    auraIntensity: 0.3,
    studioSpotOpacity: 0,
    horizonGlowOpacity: 0.14,
    vignetteStrength: 1,
    dustDriftY: -0.25,
  },
  /** اتمسفر مه‌آلود و دراماتیک با نور گرم و سرد درهم‌تنیده */
  nebula: {
    starCount: 46,
    dustCount: 28,
    bokehCount: 11,
    starOpacity: 0.55,
    mistOpacity: 1.05,
    mistSpeed: 1,
    auraIntensity: 0.38,
    studioSpotOpacity: 0.12,
    horizonGlowOpacity: 0.22,
    vignetteStrength: 0.96,
    dustDriftY: -0.32,
  },
  /** نورپردازی استودیویی تمیز با کانون نور از بالا و بازتاب کف؛ عالی برای گجت و سخت‌افزار */
  studio: {
    starCount: 0,
    dustCount: 24,
    bokehCount: 7,
    starOpacity: 0,
    mistOpacity: 0.62,
    mistSpeed: 0.7,
    auraIntensity: 0.34,
    studioSpotOpacity: 0.36,
    horizonGlowOpacity: 0.32,
    vignetteStrength: 1.05,
    dustDriftY: -0.2,
  },
  /** فضای سنگین، پرتلاطم و سینمایی برای طوفان، انرژی و تنش بصری */
  storm: {
    starCount: 16,
    dustCount: 30,
    bokehCount: 9,
    starOpacity: 0.25,
    mistOpacity: 1.15,
    mistSpeed: 1.65,
    auraIntensity: 0.28,
    studioSpotOpacity: 0.08,
    horizonGlowOpacity: 0.18,
    vignetteStrength: 1.1,
    dustDriftY: -0.45,
  },
  /** پس‌زمینه خلوت و فوق‌تمیز برای صحنه‌های تایپوگرافی یا جزئیات بسیار ریز */
  minimal: {
    starCount: 18,
    dustCount: 12,
    bokehCount: 4,
    starOpacity: 0.3,
    mistOpacity: 0.42,
    mistSpeed: 0.6,
    auraIntensity: 0.22,
    studioSpotOpacity: 0.14,
    horizonGlowOpacity: 0.1,
    vignetteStrength: 0.88,
    dustDriftY: -0.15,
  },
};

/* ============================================================================
   تولید قطعی ذرات سه‌عمقی (Tier 0: دور، Tier 1: میانه، Tier 2: بوکه نزدیک)
============================================================================ */

const generateParticles = (
  width: number,
  height: number,
  seed: number,
  starCount: number,
  dustCount: number,
  bokehCount: number,
  baseDriftY: number
): DepthParticleSpec[] => {
  const list: DepthParticleSpec[] = [];
  let idCounter = 0;

  // لایه ۰: ستاره‌ها و ذرات خیلی دور
  for (let i = 0; i < starCount; i++) {
    const s = seed * 1000 + i * 17.31;
    list.push({
      id: idCounter++,
      x: seededRange(s + 1, width * 0.02, width * 0.98),
      y: seededRange(s + 2, height * 0.02, height * 0.72),
      radius: seededRange(s + 3, 0.85, 2.2),
      tier: 0,
      driftX: seededRange(s + 4, -0.05, 0.05),
      driftY: seededRange(s + 5, -0.04, 0.02),
      phase: seededRange(s + 6, 0, Math.PI * 2),
      twinkleSpeed: seededRange(s + 7, 0.025, 0.068),
      baseOpacity: seededRange(s + 8, 0.2, 0.76),
      warm: seededRandom(s + 9) > 0.72,
    });
  }

  // لایه ۱: ذرات معلق در میانه هوا که در پرتو نور می‌درخشند
  for (let i = 0; i < dustCount; i++) {
    const s = seed * 2000 + i * 31.17;
    list.push({
      id: idCounter++,
      x: seededRange(s + 1, 0, width),
      y: seededRange(s + 2, height * 0.12, height * 0.92),
      radius: seededRange(s + 3, 1.8, 4.1),
      tier: 1,
      driftX: seededRange(s + 4, -0.35, 0.35),
      driftY: baseDriftY + seededRange(s + 5, -0.35, 0.08),
      phase: seededRange(s + 6, 0, Math.PI * 2),
      twinkleSpeed: seededRange(s + 7, 0.03, 0.06),
      baseOpacity: seededRange(s + 8, 0.14, 0.34),
      warm: seededRandom(s + 9) > 0.38,
    });
  }

  // لایه ۲: ذرات بزرگ‌تر و نرم پیش‌زمینه (Bokeh Orbs) برای عمق میدان سینمایی
  for (let i = 0; i < bokehCount; i++) {
    const s = seed * 3000 + i * 53.41;
    list.push({
      id: idCounter++,
      x: seededRange(s + 1, 0, width),
      y: seededRange(s + 2, height * 0.15, height * 0.9),
      radius: seededRange(s + 3, 14, 34),
      tier: 2,
      driftX: seededRange(s + 4, -0.55, 0.55),
      driftY: baseDriftY * 1.45 + seededRange(s + 5, -0.45, -0.1),
      phase: seededRange(s + 6, 0, Math.PI * 2),
      twinkleSpeed: seededRange(s + 7, 0.018, 0.042),
      baseOpacity: seededRange(s + 8, 0.07, 0.16),
      warm: seededRandom(s + 9) > 0.45,
    });
  }

  return list;
};

const wrapCoord = (value: number, limit: number): number => {
  return ((value % limit) + limit) % limit;
};

/* ============================================================================
   ۱. کامپوننت مستقل ذرات عمق‌دار (قابل استفاده هم در پس‌زمینه و هم جلوی سوژه)
============================================================================ */

export interface DepthParticlesProps {
  /** انتخاب کدام لایه‌های عمق رندر شوند: 0 (دور)، 1 (میانه)، 2 (بوکه پیش‌زمینه) */
  tiers?: Array<0 | 1 | 2>;
  /** تعداد ذرات هر لایه (در صورت خالی بودن از مقادیر پیش‌فرض استفاده می‌شود) */
  starCount?: number;
  dustCount?: number;
  bokehCount?: number;
  /** رنگ ذرات گرم و سرد (پیش‌فرض از تم فعال گرفته می‌شود) */
  warmColor?: string;
  coolColor?: string;
  /** شفافیت کلی لایه ذرات */
  opacity?: number;
  /** ضریب سرعت حرکت ذرات */
  speed?: number;
  /** بذر تصادفی برای تفاوت چیدمان بین صحنه‌ها */
  seed?: number;
  /** جابه‌جایی دستی پارالاکس (اگر داخل CameraRig باشد خودکار با دوربین هم هماهنگ می‌شود) */
  parallaxX?: number;
  parallaxY?: number;
}

export const DepthParticles: React.FC<DepthParticlesProps> = ({
  tiers = [0, 1, 2],
  starCount = 56,
  dustCount = 24,
  bokehCount = 8,
  warmColor,
  coolColor,
  opacity = 1,
  speed = 1,
  seed = 1,
  parallaxX = 0,
  parallaxY = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { theme, quality } = useCinemaEngine();
  const cam = useCameraState();

  const resolvedWarm = warmColor ?? theme.primarySoft;
  const resolvedCool = coolColor ?? theme.secondarySoft;

  const qualityScale = quality === 'preview' ? 0.55 : 1;
  const effectiveStars = tiers.includes(0)
    ? Math.round(starCount * qualityScale)
    : 0;
  const effectiveDust = tiers.includes(1)
    ? Math.round(dustCount * qualityScale)
    : 0;
  const effectiveBokeh = tiers.includes(2)
    ? Math.round(bokehCount * qualityScale)
    : 0;

  const particles = useMemo(
    () =>
      generateParticles(
        width,
        height,
        seed,
        effectiveStars,
        effectiveDust,
        effectiveBokeh,
        -0.28
      ),
    [width, height, seed, effectiveStars, effectiveDust, effectiveBokeh]
  );

  if (opacity <= 0.005 || particles.length === 0) {
    return null;
  }

  const gradWarmId = `dp-bokeh-warm-${seed}`;
  const gradCoolId = `dp-bokeh-cool-${seed}`;

  const totalShiftX = parallaxX + cam.panX;
  const totalShiftY = parallaxY + cam.panY;

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    opacity,
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={svgStyle}>
      <defs>
        <radialGradient id={gradWarmId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.9" />
          <stop offset="35%" stopColor={resolvedWarm} stopOpacity="0.48" />
          <stop offset="100%" stopColor={resolvedWarm} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gradCoolId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.85" />
          <stop offset="38%" stopColor={resolvedCool} stopOpacity="0.45" />
          <stop offset="100%" stopColor={resolvedCool} stopOpacity="0" />
        </radialGradient>
      </defs>

      {particles.map((p) => {
        const tierParallax = p.tier === 0 ? 0.08 : p.tier === 1 ? 0.28 : 0.65;
        const x = wrapCoord(
          p.x + frame * p.driftX * speed + totalShiftX * tierParallax,
          width
        );
        const y = wrapCoord(
          p.y + frame * p.driftY * speed + totalShiftY * tierParallax,
          height
        );
        const twinkle =
          0.42 + 0.58 * Math.sin(frame * p.twinkleSpeed * speed + p.phase);
        const alpha = clamp(p.baseOpacity * twinkle, 0, 1);

        if (p.tier === 2) {
          return (
            <circle
              key={p.id}
              cx={x}
              cy={y}
              r={p.radius}
              fill={`url(#${p.warm ? gradWarmId : gradCoolId})`}
              opacity={alpha}
            />
          );
        }

        return (
          <circle
            key={p.id}
            cx={x}
            cy={y}
            r={p.radius}
            fill={p.warm ? resolvedWarm : resolvedCool}
            opacity={alpha}
          />
        );
      })}
    </svg>
  );
};

/* ============================================================================
   ۲. صحنه اتمسفریک کامل (CinemaStage)
============================================================================ */

export interface CinemaStageProps {
  /** انتخاب حال‌وهوای کلی پس‌زمینه */
  preset?: AtmospherePreset;
  /** رنگ نور اصلی اتمسفر (در صورت خالی بودن از theme.primary استفاده می‌شود) */
  accentColor?: string;
  /** رنگ نور مکمل (در صورت خالی بودن از theme.secondary استفاده می‌شود) */
  secondaryColor?: string;
  /** موقعیت افقی کانون نور محیطی (مثلاً '50%') */
  focusX?: string;
  /** موقعیت عمودی کانون نور محیطی (مثلاً '44%') */
  focusY?: string;
  /** ضریب شدت ستاره‌ها و ذرات دور (۰ تا ۲) */
  starOpacity?: number;
  /** ضریب شدت ابرهای مِه حجمی (۰ تا ۲) */
  mistOpacity?: number;
  /** ضریب شدت ذرات میانه و بوکه (۰ تا ۲) */
  dustOpacity?: number;
  /** ضریب شدت وینیِت لنز دور کادر (۰ تا ۱.۵) */
  vignetteIntensity?: number;
  /** ضریب شدت بافت فیلم‌گرین (۰ = خاموش، ۱ = مطابق تم فعال) */
  grainIntensity?: number;
  /** روشن/خاموش کردن هاله ملایم کف صحنه (بسیار مناسب برای اشیای معلق و استودیویی) */
  floorGlow?: boolean;
  /** بذر تصادفی برای تنوع چیدمان ذرات */
  seed?: number;
  /** جابه‌جایی دستی پارالاکس پس‌زمینه */
  parallaxX?: number;
  parallaxY?: number;
  children?: React.ReactNode;
}

export const CinemaStage: React.FC<CinemaStageProps> = ({
  preset = 'nebula',
  accentColor,
  secondaryColor,
  focusX = '50%',
  focusY = '44%',
  starOpacity = 1,
  mistOpacity = 1,
  dustOpacity = 1,
  vignetteIntensity = 1,
  grainIntensity = 1,
  floorGlow = false,
  seed = 1,
  parallaxX = 0,
  parallaxY = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { theme, quality } = useCinemaEngine();
  const cam = useCameraState();

  const profile = PRESET_PROFILES[preset] ?? PRESET_PROFILES.nebula;
  const keyColor = accentColor ?? theme.primary;
  const fillColor = secondaryColor ?? theme.secondary;

  // حرکت نرم و پیوسته توده‌های مِه در فضا
  const speed = profile.mistSpeed;
  const fog1X = Math.sin(frame * 0.0058 * speed) * 86 + (parallaxX + cam.panX) * 0.12;
  const fog1Y = Math.cos(frame * 0.0046 * speed) * 38 + (parallaxY + cam.panY) * 0.1;

  const fog2X = Math.cos(frame * 0.0052 * speed + 1.9) * 98 + (parallaxX + cam.panX) * 0.18;
  const fog2Y = Math.sin(frame * 0.0041 * speed + 0.8) * 46 + (parallaxY + cam.panY) * 0.14;

  const fog3X = Math.sin(frame * 0.0068 * speed + 3.2) * 70 + (parallaxX + cam.panX) * 0.08;
  const fog3Y = Math.cos(frame * 0.0049 * speed + 2.1) * 32 + (parallaxY + cam.panY) * 0.08;

  const breath = breathingWave(frame, 0.026, 0.86, 1.0);

  const effectiveMist = clamp(profile.mistOpacity * mistOpacity, 0, 1.5);
  const effectiveStars = clamp(profile.starOpacity * starOpacity, 0, 1.5);
  const effectiveDust = clamp(dustOpacity, 0, 1.5);
  const effectiveVignette = clamp(
    profile.vignetteStrength * vignetteIntensity,
    0,
    1.4
  );

  // فیلم‌گرین در حالت preview خاموش می‌شود تا فریم‌ریت استودیو کاملاً روان باشد
  const showGrain = quality === 'final' && grainIntensity > 0.02 && theme.grainOpacity > 0;
  const grainFilterId = `cinema-stage-grain-${seed}`;

  const backdropStyle: React.CSSProperties = {
    background: buildBackdropGradient(theme),
    overflow: 'hidden',
  };

  const auraStyle: React.CSSProperties = {
    position: 'absolute',
    inset: -160,
    background: buildRadialGlow(keyColor, profile.auraIntensity, focusX, focusY),
    mixBlendMode: 'screen',
    opacity: breath,
    transform: `translate3d(${(fog3X * 0.45).toFixed(1)}px, ${(
      fog3Y * 0.45
    ).toFixed(1)}px, 0px)`,
    pointerEvents: 'none',
  };

  const spotStyle: React.CSSProperties = {
    position: 'absolute',
    top: '-12%',
    left: '6%',
    right: '6%',
    height: '68%',
    background: `radial-gradient(ellipse 68% 72% at 50% 8%, ${withAlpha(
      theme.glowCore,
      profile.studioSpotOpacity * 0.45
    )} 0%, ${withAlpha(
      keyColor,
      profile.studioSpotOpacity * 0.42
    )} 38%, transparent 74%)`,
    mixBlendMode: 'screen',
    opacity: breath,
    pointerEvents: 'none',
  };

  const mistCloud1Style: React.CSSProperties = {
    position: 'absolute',
    top: '4%',
    left: '-24%',
    width: Math.round(width * 1.05),
    height: Math.round(height * 0.48),
    borderRadius: '50%',
    background: `radial-gradient(circle, ${theme.mistPrimary} 0%, ${withAlpha(
      fillColor,
      0.12
    )} 48%, transparent 74%)`,
    opacity: clamp(0.72 * effectiveMist, 0, 1),
    transform: `translate3d(${fog1X.toFixed(1)}px, ${fog1Y.toFixed(
      1
    )}px, 0px) rotate(-8deg)`,
    mixBlendMode: 'screen',
    pointerEvents: 'none',
  };

  const mistCloud2Style: React.CSSProperties = {
    position: 'absolute',
    top: '34%',
    right: '-28%',
    width: Math.round(width * 1.1),
    height: Math.round(height * 0.52),
    borderRadius: '50%',
    background: `radial-gradient(circle, ${theme.mistPrimary} 0%, ${withAlpha(
      keyColor,
      0.1
    )} 52%, transparent 76%)`,
    opacity: clamp(0.78 * effectiveMist, 0, 1),
    transform: `translate3d(${fog2X.toFixed(1)}px, ${fog2Y.toFixed(
      1
    )}px, 0px) rotate(12deg)`,
    mixBlendMode: 'screen',
    pointerEvents: 'none',
  };

  const mistWarmCoreStyle: React.CSSProperties = {
    position: 'absolute',
    top: '42%',
    left: '8%',
    width: Math.round(width * 0.84),
    height: Math.round(height * 0.34),
    borderRadius: '50%',
    background: `radial-gradient(circle, ${theme.mistSecondary} 0%, ${withAlpha(
      keyColor,
      0.06
    )} 46%, transparent 72%)`,
    opacity: clamp(0.8 * effectiveMist * breath, 0, 1),
    transform: `translate3d(${fog3X.toFixed(1)}px, ${fog3Y.toFixed(1)}px, 0px)`,
    mixBlendMode: 'screen',
    pointerEvents: 'none',
  };

  const horizonGlowStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: '-10%',
    left: '-12%',
    right: '-12%',
    height: '42%',
    background: `radial-gradient(ellipse 74% 58% at 50% 65%, ${withAlpha(
      keyColor,
      floorGlow ? 0.28 : profile.horizonGlowOpacity
    )} 0%, ${withAlpha(fillColor, 0.08)} 46%, transparent 74%)`,
    mixBlendMode: 'screen',
    opacity: breath,
    pointerEvents: 'none',
  };

  const vignetteStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    background: `radial-gradient(ellipse 84% 72% at 50% 48%, transparent 36%, ${withAlpha(
      theme.bgDeepest,
      0.52 * effectiveVignette
    )} 78%, ${theme.vignetteColor} 100%)`,
    opacity: clamp(effectiveVignette, 0, 1),
    pointerEvents: 'none',
  };

  const grainSvgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    opacity: clamp(theme.grainOpacity * grainIntensity, 0, 0.2),
    mixBlendMode: 'overlay',
    pointerEvents: 'none',
  };

  return (
    <AbsoluteFill style={backdropStyle}>
      {/* ۱. هاله حجمی محیطی متمرکز روی نقطه کانونی */}
      <div style={auraStyle} />

      {/* ۲. نور موضعی از بالا (برای فضای استودیویی و محصول) */}
      {profile.studioSpotOpacity > 0.01 ? <div style={spotStyle} /> : null}

      {/* ۳. سه لایه مِه حجمی متحرک */}
      {effectiveMist > 0.01 ? (
        <>
          <div style={mistCloud1Style} />
          <div style={mistCloud2Style} />
          <div style={mistWarmCoreStyle} />
        </>
      ) : null}

      {/* ۴. بازتاب ملایم افق / کف صحنه */}
      {floorGlow || profile.horizonGlowOpacity > 0.05 ? (
        <div style={horizonGlowStyle} />
      ) : null}

      {/* ۵. لایه ستاره‌ها و نقاط دوردست (Tier 0) */}
      {profile.starCount > 0 && effectiveStars > 0.01 ? (
        <DepthParticles
          tiers={[0]}
          starCount={profile.starCount}
          opacity={effectiveStars}
          seed={seed + 11}
          parallaxX={parallaxX}
          parallaxY={parallaxY}
        />
      ) : null}

      {/* ۶. لایه ذرات معلق میانه و بوکه نرم (Tier 1 & 2) */}
      {effectiveDust > 0.01 ? (
        <DepthParticles
          tiers={[1, 2]}
          dustCount={profile.dustCount}
          bokehCount={profile.bokehCount}
          warmColor={keyColor}
          coolColor={fillColor}
          opacity={effectiveDust}
          speed={profile.mistSpeed}
          seed={seed + 29}
          parallaxX={parallaxX}
          parallaxY={parallaxY}
        />
      ) : null}

      {/* محتوای اختیاری داخل استیج */}
      {children}

      {/* ۷. وینیِت سینمایی لنز */}
      {effectiveVignette > 0.01 ? <div style={vignetteStyle} /> : null}

      {/* ۸. بافت ظریف فیلم‌گرین (فقط در رندر نهایی برای حفظ سرعت استودیو) */}
      {showGrain ? (
        <svg width="100%" height="100%" style={grainSvgStyle}>
          <filter id={grainFilterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves={3}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};