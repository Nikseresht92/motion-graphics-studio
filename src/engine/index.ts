/**
 * Cinema Engine for Remotion
 * نقطه ورود مرکزی کل انجین — تمام ریلزها فقط از این فایل ایمپورت می‌کنند.
 */
export const ENGINE_VERSION = '1.0.0' as const;

/* ============================================================================
   ۱. تایپ‌ها و قراردادها (types.ts)
============================================================================ */
export type {
  AtmospherePreset,
  BgmConfig,
  BgmDuckWindow,
  CameraEasingPreset,
  CameraImpact,
  CameraKeyframe,
  CameraState,
  CinemaTheme,
  DepthParticleSpec,
  EngineConfig,
  EngineQuality,
  LightBlendMode,
  MotionSpringConfig,
  RawCueMap,
  SafeZone,
  SafeZonePreset,
  SceneWindow,
  SfxCue,
  TextDirection,
  TitleRevealPreset,
  TitleToken,
  TitleVerticalSlot,
  VoiceoverConfig,
} from './types';

/* ============================================================================
   ۲. توابع ریاضی، زمان‌بندی، رنگ و فیزیک حرکت (utils.ts)
============================================================================ */
export {
  INSTAGRAM_SAFE_ZONE,
  MOTION_SPRINGS,
  SAFE_ZONES,
  breathingWave,
  buildSceneWindow,
  clamp,
  cueToFrame,
  formatPersianNumber,
  lerp,
  mapCuesToFrames,
  progressInRange,
  resolveEasing,
  sceneEnvelope,
  secondsToFrames,
  seededInt,
  seededPick,
  seededRandom,
  seededRange,
  smoothstep,
  toPersianDigits,
  withAlpha,
} from './utils';

/* ============================================================================
   ۳. سیستم تم‌های سینمایی (themes.ts)
============================================================================ */
export {
  THEMES,
  blendHexColors,
  buildBackdropGradient,
  buildRadialGlow,
  createTheme,
  resolveTheme,
} from './themes';
export type { ThemeId } from './themes';

/* ============================================================================
   ۴. هسته انجین و هوک‌ها (context.tsx)
============================================================================ */
export {
  CinemaEngine,
  DEFAULT_FONT_FAMILY,
  DEFAULT_MONO_FAMILY,
  useCinemaEngine,
  useCinemaTheme,
  useEngineQuality,
  useSafeZone,
} from './context';
export type { CinemaEngineProps } from './context';

/* ============================================================================
   ۵. دوربین سینمایی، عمق میدان و تعقیب سوژه (CameraRig.tsx)
============================================================================ */
export {
  CameraFollow,
  CameraRig,
  DepthLayer,
  useCameraState,
} from './CameraRig';
export type {
  CameraFollowProps,
  CameraRigProps,
  DepthLayerProps,
} from './CameraRig';

/* ============================================================================
   ۶. صحنه اتمسفریک و ذرات سه‌عمقی (CinemaStage.tsx)
============================================================================ */
export { CinemaStage, DepthParticles } from './CinemaStage';
export type { CinemaStageProps, DepthParticlesProps } from './CinemaStage';

/* ============================================================================
   ۷. افکت‌های نورپردازی حجمی و لنز (LightingFX.tsx)
============================================================================ */
export {
  AnamorphicFlare,
  ChromaticImpact,
  CutFlash,
  LightShockwave,
  RimGlow,
  VolumetricRays,
} from './LightingFX';
export type {
  AnamorphicFlareProps,
  ChromaticImpactProps,
  CutFlashProps,
  LightShockwaveProps,
  RimGlowProps,
  VolumetricRaysProps,
} from './LightingFX';

/* ============================================================================
   ۸. تایپوگرافی سینمایی فارسی و نوار CTA (KineticTitle.tsx)
============================================================================ */
export { HeroCallout, KineticTitle, MinimalCtaBar } from './KineticTitle';
export type {
  CtaChoice,
  HeroCalloutProps,
  KineticTitleProps,
  MinimalCtaBarProps,
} from './KineticTitle';

/* ============================================================================
   ۹. موتور میکس صدا و افکت‌ها (AudioMixer.tsx)
============================================================================ */
export {
  AudioMixer,
  SfxTrack,
  computeBgmVolumeAtFrame,
  shiftSfxCues,
} from './AudioMixer';
export type {
  AudioMixerProps,
  BgmVolumeParams,
  SfxTrackProps,
} from './AudioMixer';