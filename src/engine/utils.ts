import { Easing } from 'remotion';
import {
  CameraEasingPreset,
  MotionSpringConfig,
  RawCueMap,
  SafeZone,
  SafeZonePreset,
  SceneWindow,
} from './types';

/* ============================================================================
   ۱. توابع ریاضی و رندوم قطعی (Deterministic Math & PRNG)
============================================================================ */

/**
 * محدود کردن عدد به بازه [min, max]
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(max, Math.max(min, value));
};

/**
 * درون‌یابی خطی ساده بین a و b با ضریب t (معمولاً بین ۰ و ۱)
 */
export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

/**
 * محاسبه درصد پیشرفت یک مقدار داخل بازه [inMin, inMax] (خروجی محدود به ۰ تا ۱)
 */
export const progressInRange = (
  value: number,
  inMin: number,
  inMax: number
): number => {
  if (inMax === inMin) {
    return value >= inMax ? 1 : 0;
  }
  return clamp((value - inMin) / (inMax - inMin), 0, 1);
};

/**
 * منحنی نرم Hermite بین ۰ و ۱ برای انتقال‌های بسیار لطیف بدون گوشه تیز
 */
export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = progressInRange(x, edge0, edge1);
  return t * t * (3 - 2 * t);
};

/**
 * تولید عدد شبه‌تصادفی قطعی (Deterministic) در بازه [0, 1).
 * در رندر چندرشته‌ای Remotion همیشه برای یک seed خروجی یکسان می‌دهد.
 */
export const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
};

/**
 * تولید عدد اعشاری قطعی در بازه دلخواه [min, max]
 */
export const seededRange = (seed: number, min: number, max: number): number => {
  return min + seededRandom(seed) * (max - min);
};

/**
 * تولید عدد صحیح قطعی در بازه بسته [min, max]
 */
export const seededInt = (seed: number, min: number, max: number): number => {
  return Math.floor(seededRange(seed, min, max + 0.9999));
};

/**
 * انتخاب قطعی یک عضو از آرایه بر اساس seed
 */
export const seededPick = <T>(seed: number, items: readonly T[]): T => {
  const index = Math.floor(seededRandom(seed) * items.length);
  return items[clamp(index, 0, items.length - 1)];
};

/* ============================================================================
   ۲. منحنی‌های شتاب و پوش شفافیت صحنه (Easing & Scene Envelopes)
============================================================================ */

/**
 * تبدیل نام پریست شتاب به تابع Easing استاندارد ریموشن
 */
export const resolveEasing = (
  preset: CameraEasingPreset = 'cinematic'
): ((t: number) => number) => {
  switch (preset) {
    case 'linear':
      return Easing.linear;
    case 'easeIn':
      return Easing.in(Easing.cubic);
    case 'easeOut':
      return Easing.out(Easing.cubic);
    case 'easeInOut':
      return Easing.inOut(Easing.cubic);
    case 'dramatic':
      return Easing.bezier(0.65, 0, 0.35, 1);
    case 'cinematic':
    default:
      return Easing.bezier(0.22, 1, 0.36, 1);
  }
};

/**
 * محاسبه شفافیت نرم ورود و خروج (Fade-in / Fade-out) برای هر صحنه یا المان
 */
export const sceneEnvelope = (
  frame: number,
  durationInFrames: number,
  fadeInFrames = 14,
  fadeOutFrames = 14
): number => {
  const fadeIn =
    fadeInFrames > 0 ? progressInRange(frame, 0, fadeInFrames) : 1;
  const fadeOut =
    fadeOutFrames > 0
      ? 1 -
        progressInRange(
          frame,
          Math.max(0, durationInFrames - fadeOutFrames),
          durationInFrames
        )
      : 1;

  return clamp(Math.min(fadeIn, fadeOut), 0, 1);
};

/**
 * موج تنفس نرم (Breathing Wave) بین min و max برای نورپردازی زنده و شناور
 */
export const breathingWave = (
  frame: number,
  speed = 0.04,
  min = 0.85,
  max = 1,
  phase = 0
): number => {
  const t = 0.5 + 0.5 * Math.sin(frame * speed + phase);
  return lerp(min, max, t);
};

/* ============================================================================
   ۳. زمان‌بندی خودکار با سرعت نریشن (Timeline & Voiceover Sync)
============================================================================ */

/**
 * تبدیل ثانیه خام فایل صوتی به شماره فریم دقیق با اعمال سرعت پخش (مثلاً 1.15x)
 */
export const cueToFrame = (
  rawSeconds: number,
  fps: number,
  playbackRate = 1
): number => {
  const safeRate = Math.max(0.1, playbackRate);
  return Math.max(0, Math.round((rawSeconds / safeRate) * fps));
};

/**
 * تبدیل ثانیه واقعی تایم‌لاین (بدون ضریب سرعت) به فریم
 */
export const secondsToFrames = (seconds: number, fps: number): number => {
  return Math.max(0, Math.round(seconds * fps));
};

/**
 * ساخت بازه کامل یک صحنه (from, duration, end) از روی ثانیه شروع و پایان خام
 * با امکان همپوشانی (overlapFrames) برای ترنزیشن نرم بین دو صحنه
 */
export const buildSceneWindow = (
  rawStartSec: number,
  rawEndSec: number,
  fps: number,
  playbackRate = 1,
  overlapFrames = 0
): SceneWindow => {
  const from = cueToFrame(rawStartSec, fps, playbackRate);
  const rawEnd = cueToFrame(rawEndSec, fps, playbackRate);
  const end = Math.max(from + 1, rawEnd + overlapFrames);
  return {
    from,
    duration: end - from,
    end,
  };
};

/**
 * تبدیل یکجا و تایپ‌سیف کل آبجکت تایم‌کدهای خام نریشن به فریم‌های دقیق
 */
export const mapCuesToFrames = <T extends RawCueMap>(
  rawCues: T,
  fps: number,
  playbackRate = 1
): Record<keyof T, number> => {
  const result = {} as Record<keyof T, number>;
  const keys = Object.keys(rawCues) as Array<keyof T>;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    result[key] = cueToFrame(rawCues[key], fps, playbackRate);
  }

  return result;
};

/* ============================================================================
   ۴. ابزارهای رنگ و نورپردازی (Color & Glow Helpers)
============================================================================ */

/**
 * اعمال شفافیت (alpha بین ۰ تا ۱) روی رنگ‌های HEX سه/شش رقمی یا rgb/rgba.
 * بسیار مطمئن‌تر از چسباندن پسوند هگز به رشته رنگ.
 */
export const withAlpha = (color: string, alpha: number): string => {
  const a = Number(clamp(alpha, 0, 1).toFixed(4));
  const trimmed = color.trim();

  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${a})`;
      }
    }
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/i
  );
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${a})`;
  }

  return trimmed;
};

/* ============================================================================
   ۵. اعداد و فرمت فارسی (Persian Typography Helpers)
============================================================================ */

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/**
 * تبدیل تمام ارقام انگلیسی یک عدد یا متن به ارقام فارسی
 */
export const toPersianDigits = (input: string | number): string => {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
};

/**
 * فرمت عدد با جداکننده هزارگان فارسی (مثلاً 20000 -> «۲۰٬۰۰۰»)
 */
export const formatPersianNumber = (
  value: number,
  fractionDigits?: number
): string => {
  const fixed =
    typeof fractionDigits === 'number'
      ? value.toFixed(fractionDigits)
      : String(value);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  const combined = decPart ? `${formattedInt}٫${decPart}` : formattedInt;
  return toPersianDigits(combined);
};

/* ============================================================================
   ۶. پریست‌های حاشیه امن و فیزیک حرکت (Safe Zones & Springs)
============================================================================ */

export const SAFE_ZONES: Record<SafeZonePreset, SafeZone> = {
  /** حاشیه امن دقیق ریلز اینستاگرام (سمت راست برای آیکون‌های لایک/کامنت/شیر بازتر است) */
  'instagram-reels': {
    top: 225,
    bottom: 425,
    left: 72,
    right: 116,
  },
  /** حاشیه امن یوتیوب شورتس */
  'youtube-shorts': {
    top: 210,
    bottom: 390,
    left: 68,
    right: 120,
  },
  /** حاشیه امن تیک‌تاک */
  tiktok: {
    top: 220,
    bottom: 450,
    left: 72,
    right: 124,
  },
  /** حاشیه تمیز بدون رابط کاربری شبکه‌های اجتماعی */
  clean: {
    top: 120,
    bottom: 120,
    left: 80,
    right: 80,
  },
};

export const INSTAGRAM_SAFE_ZONE: SafeZone = SAFE_ZONES['instagram-reels'];

/**
 * پریست‌های آماده فیزیک حرکت (Spring) برای حفظ حس یکدست و سینمایی در کل پروژه‌ها
 */
export const MOTION_SPRINGS: Record<
  'cinematic' | 'snappy' | 'heavy' | 'smooth' | 'pop' | 'settle',
  MotionSpringConfig
> = {
  /** ورود نرم و باوقار سینمایی برای سوژه‌های اصلی */
  cinematic: { damping: 22, stiffness: 68, mass: 1.15 },
  /** ورود سریع و دقیق برای لحظه‌های تاکید، قفل شدن و کات */
  snappy: { damping: 16, stiffness: 160, mass: 0.9 },
  /** حس وزن و اینرسی بالا برای قطعات سنگین، سیارات یا سازه‌های بزرگ */
  heavy: { damping: 25, stiffness: 52, mass: 1.55 },
  /** حرکت روان و بی‌جهش برای تیترها و المان‌های رابط کاربری */
  smooth: { damping: 22, stiffness: 105, mass: 1, overshootClamping: true },
  /** جهش کوتاه و کنترل‌شده برای پین‌ها، نودها و نقاط کلیدی */
  pop: { damping: 13, stiffness: 145, mass: 0.85 },
  /** نشستن آرام و پیوسته روی جای نهایی (مثل قفل شدن لایه نقشه) */
  settle: { damping: 20, stiffness: 82, mass: 1.1 },
};