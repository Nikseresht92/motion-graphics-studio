/**
 * سطح کیفیت رندر انجین:
 * - preview: حذف یا سبک‌سازی افکت‌های سنگین (مثل فیلم‌گرین و بلورهای بالا) برای پیش‌نمایش روان در استودیو
 * - final: فعال‌سازی تمام لایه‌های نوری، عمق میدان و بافت سینمایی برای خروجی نهایی
 */
export type EngineQuality = 'preview' | 'final';

/**
 * جهت چیدمان متن و کامپوننت‌ها
 */
export type TextDirection = 'rtl' | 'ltr';

/**
 * حاشیه امن پلتفرم‌های ویدئو عمودی (بر حسب پیکسل در بوم 1080x1920)
 */
export interface SafeZone {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export type SafeZonePreset =
  | 'instagram-reels'
  | 'youtube-shorts'
  | 'tiktok'
  | 'clean';

/**
 * پالت سینمایی کامل و بی‌طرف نسبت به موضوع.
 * تمام کامپوننت‌های انجین (اتمسفر، نور، تیتر و سیلوئت) رنگ خود را از این ساختار می‌گیرند.
 */
export interface CinemaTheme {
  id: string;
  name: string;

  /** طیف عمودی پس‌زمینه از بالا تا عمق پایین */
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  bgDeepest: string;

  /** رنگ‌های اصلی نورپردازی، سوژه و تاکید */
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  accent: string;
  alert: string;
  success: string;

  /** سلسله‌مراتب تایپوگرافی روی پس‌زمینه تیره */
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  /** لایه‌های اتمسفر، مه حجمی، هاله و سیلوئت پیش‌زمینه */
  mistPrimary: string;
  mistSecondary: string;
  glowCore: string;
  silhouette: string;
  silhouetteEdge: string;
  vignetteColor: string;
  grainOpacity: number;
}

/**
 * تنظیمات فعال انجین که از طریق Context در کل درخت صحنه‌ها تزریق می‌شود
 */
export interface EngineConfig {
  theme: CinemaTheme;
  quality: EngineQuality;
  safeZone: SafeZone;
  direction: TextDirection;
  fontFamily: string;
  monoFamily: string;
}

/* ============================================================================
   تایپ‌های زمان‌بندی و صحنه‌آرایی (Timeline & Scenes)
============================================================================ */

/**
 * بازه زمانی دقیق یک صحنه بر حسب فریم
 */
export interface SceneWindow {
  from: number;
  duration: number;
  end: number;
}

/**
 * نقشه تایم‌کدهای خام نریشن (بر حسب ثانیه قبل از اعمال سرعت پخش)
 */
export type RawCueMap = Record<string, number>;

/**
 * پیکربندی فیزیک فنری (Spring) قابل استفاده در سراسر انجین و آبجکت‌ها
 */
export interface MotionSpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
  overshootClamping?: boolean;
}

/* ============================================================================
   تایپ‌های دوربین سینمایی و عمق میدان (Camera & Depth)
============================================================================ */

export type CameraEasingPreset =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'cinematic'
  | 'dramatic';

export interface CameraKeyframe {
  /** شماره فریم نسبی داخل صحنه */
  frame: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  /** چرخش صفحه‌ای (Roll / Dutch Angle) به درجه */
  rotate?: number;
  /** چرخش سه‌بعدی عمودی (Pitch) به درجه */
  tiltX?: number;
  /** چرخش سه‌بعدی افقی (Yaw) به درجه */
  tiltY?: number;
  /** تاری لنز (Rack Focus) به پیکسل */
  blur?: number;
  /** منحنی شتاب برای رسیدن به این کی‌فریم */
  easing?: CameraEasingPreset;
}

export interface CameraImpact {
  /** فریم لحظه برخورد یا ضربه صوتی */
  frame: number;
  /** شدت لرزش بر حسب پیکسل */
  intensity?: number;
  /** طول لرزش به فریم */
  duration?: number;
  /** فرکانس نوسان لرزش */
  frequency?: number;
  /** نوع ضربه: همه‌جهته، افقی، عمودی یا ضربه زوم سریع */
  mode?: 'omni' | 'horizontal' | 'vertical' | 'punch';
}

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
  rotate: number;
  tiltX: number;
  tiltY: number;
  blur: number;
  shakeX: number;
  shakeY: number;
  driftX: number;
  driftY: number;
}

/* ============================================================================
   تایپ‌های اتمسفر و نورپردازی (Stage & Lighting)
============================================================================ */

export type LightBlendMode = 'screen' | 'lighten' | 'plus-lighter' | 'overlay';

export type AtmospherePreset = 'space' | 'nebula' | 'studio' | 'storm' | 'minimal';

export interface DepthParticleSpec {
  id: number;
  /** موقعیت افقی اولیه (۰ تا ۱۰۸۰) */
  x: number;
  /** موقعیت عمودی اولیه (۰ تا ۱۹۲۰) */
  y: number;
  /** شعاع پایه ذره */
  radius: number;
  /** لایه عمق: 0 پس‌زمینه دور، 1 میانه شارپ، 2 پیش‌زمینه نزدیک و بوکه */
  tier: 0 | 1 | 2;
  /** سرعت حرکت تدریجی */
  driftX: number;
  driftY: number;
  /** فاز چشمک‌زدن */
  phase: number;
  twinkleSpeed: number;
  baseOpacity: number;
  /** استفاده از رنگ گرم تم به جای رنگ خنثی */
  warm: boolean;
}

/* ============================================================================
   تایپ‌های تایپوگرافی سینمایی (Kinetic Typography)
============================================================================ */

export type TitleVerticalSlot = 'top' | 'center' | 'bottom' | 'custom';

export type TitleRevealPreset = 'rise' | 'blur-in' | 'scale-pop' | 'mask-wipe';

export interface TitleToken {
  text: string;
  /** اگر true باشد، کلمه با رنگ تاکید و درخشش نوری متمایز می‌شود */
  highlight?: boolean;
  /** رنگ سفارشی فقط برای همین کلمه */
  color?: string;
}

/* ============================================================================
   تایپ‌های موتور صدا (Audio Mixer)
============================================================================ */

export interface VoiceoverConfig {
  src: string;
  /** سرعت پخش نریشن (مثلاً 1.15) */
  playbackRate?: number;
  /** ولوم نریشن (پیش‌فرض 1) */
  volume?: number;
  /** فریم شروع پخش نریشن روی تایم‌لاین */
  from?: number;
}

export interface BgmDuckWindow {
  /** فریم شروع کم شدن صدای موسیقی (مثلاً لحظه مکث مهم یا اوج) */
  from: number;
  /** فریم پایان بازه کم‌صدا */
  to: number;
  /** ضریب ولوم در این بازه (مثلاً 0.4 یعنی ۴۰ درصد ولوم عادی موسیقی) */
  level?: number;
  /** طول نرمِ انتقال به فریم */
  rampFrames?: number;
}

export interface BgmConfig {
  src: string;
  /** حداکثر ولوم موسیقی زمینه زیر صدای گوینده (پیشنهاد استاندارد: 0.06 تا 0.085) */
  maxVolume?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  loop?: boolean;
  /** بازه‌های کاهش موقت صدای آهنگ (Audio Ducking) */
  duckWindows?: BgmDuckWindow[];
}

export interface SfxCue {
  id: string;
  src: string;
  /** فریم شروع دقیق روی تایم‌لاین کل ریلز */
  from: number;
  /** ولوم پایه افکت (۰ تا ۱) */
  volume?: number;
  /** حداکثر طول مجاز پخش افکت به فریم (پیش‌فرض ۹۰ فریم) */
  durationInFrames?: number;
  /** سرعت پخش افکت برای تغییر زیر و بمی صدا (مثلاً 1.12 برای پاپ تیزتر) */
  playbackRate?: number;
}