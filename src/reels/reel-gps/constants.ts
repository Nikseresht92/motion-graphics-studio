import voiceover from './voiceover.wav';

/**
 * سرعت پخش نریشن (1.15 = ۱۵٪ تندتر و خوش‌ریتم‌تر برای ریلز).
 * با تغییر همین یک عدد، تمام صحنه‌ها، کیوهای انیمیشن و افکت‌های صوتی خودکار دوباره سینک می‌شوند.
 */
export const VOICEOVER_RATE = 1.15;

export const FPS = 30;

/**
 * تبدیل ثانیه اصلی فایل صوتی به شماره فریم دقیق پس از اعمال سرعت پخش
 */
export const secToFrame = (originalSeconds: number): number =>
  Math.round((originalSeconds / VOICEOVER_RATE) * FPS);

// زمان‌بندی دقیق بر اساس تایم‌کدهای فایل voiceover.wav (طول خام: ۱:۵۷ = ۱۱۷ ثانیه)
const RAW_CUES = {
  scene1Start: 0,      // 0:00 - وسط جاده، حالت هواپیما...
  scene2Start: 13,     // 0:13 - خیلی‌ها فکر می‌کنن گوشی یه سیگنال می‌فرسته...
  scene3Start: 28,     // 0:28 - حدود بیست هزار کیلومتر بالای سرمون...
  lightningStart: 48,  // 0:48 - دقیقاً مثل وقتی که نور رعد و برق رو می‌بینی...
  scene4Start: 61,     // 1:01 - حالا با یه ماهواره...
  sat2Start: 67,       // 1:07 - ماهواره دوم که اضافه می‌شه...
  sat3Start: 72,       // 1:12 - ماهواره سوم که میاد...
  sat4Start: 79,       // 1:19 - ماهواره چهارم هم...
  scene5Start: 88,     // 1:28 - پس چرا وقتی اینترنت نداری، نقشه باز نمی‌شه؟
  scene6Start: 108,    // 1:48 - پس هر وقت یه جای بی‌آنتن بودی...
  audioEnd: 117,       // 1:57 - پایان صدا
  videoEnd: 118.5,     // ۱.۵ ثانیه تنفس سینمایی در پایان ریلز
} as const;

const F = {
  s1: secToFrame(RAW_CUES.scene1Start),
  s2: secToFrame(RAW_CUES.scene2Start),
  s3: secToFrame(RAW_CUES.scene3Start),
  lightning: secToFrame(RAW_CUES.lightningStart),
  s4: secToFrame(RAW_CUES.scene4Start),
  sat2: secToFrame(RAW_CUES.sat2Start),
  sat3: secToFrame(RAW_CUES.sat3Start),
  sat4: secToFrame(RAW_CUES.sat4Start),
  s5: secToFrame(RAW_CUES.scene5Start),
  s6: secToFrame(RAW_CUES.scene6Start),
  total: secToFrame(RAW_CUES.videoEnd),
} as const;

export const VIDEO_CONFIG = {
  id: 'ReelGPS',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: F.total,
} as const;

export const AUDIO_ASSETS = {
  voiceover,
} as const;

export const TIMING = {
  transitionFrames: 18,
  scene1Hook: {
    from: F.s1,
    duration: F.s2 - F.s1,
  },
  scene2Myth: {
    from: F.s2,
    duration: F.s3 - F.s2,
  },
  scene3OrbitLightning: {
    from: F.s3,
    duration: F.s4 - F.s3,
    // لحظه ورود مثال رعد و برق (نسبت به شروع صحنه ۳)
    lightningOffset: F.lightning - F.s3,
  },
  scene4Trilateration: {
    from: F.s4,
    duration: F.s5 - F.s4,
    // لحظه ورود ماهواره‌های ۲، ۳ و ۴ (نسبت به شروع صحنه ۴)
    sat2Offset: F.sat2 - F.s4,
    sat3Offset: F.sat3 - F.s4,
    sat4Offset: F.sat4 - F.s4,
  },
  scene5MapVsCoords: {
    from: F.s5,
    duration: F.s6 - F.s5,
  },
  scene6Outro: {
    from: F.s6,
    duration: F.total - F.s6,
  },
} as const;

/**
 * پالت رنگی تیره و سینمایی (الهام‌گرفته از تصویرسازی Mid-Century مدرن)
 * کنتراست عمیق سبز نفتی مه‌آلود در برابر نورهای گرم نارنجی/طلایی و سیلوئت‌های سیاه
 */
export const PALETTE = {
  // پس‌زمینه‌های عمقی
  bgDeepest: '#06151A',
  bgTealDark: '#0A2229',
  bgTealMid: '#123842',
  bgMist: '#1E525E',

  // سیلوئت پیش‌زمینه (برای حس عمق و پارالاکس)
  silhouette: '#040B0E',
  silhouetteEdge: '#15343D',

  // نورها و رنگ‌های تاکیدی گرم
  amberGlow: '#FF8A3D',
  amberSoft: '#FFB067',
  goldLight: '#F4C152',
  coralAlert: '#E85D4A',

  // رنگ نقطه GPS و المان‌های دیجیتال
  gpsBlue: '#38BDF8',
  gpsBlueGlow: '#0EA5E9',
  tealAccent: '#2DD4BF',

  // تایپوگرافی و کارت‌های شیشه‌ای تیره
  textPrimary: '#F5EFE6',
  textSecondary: '#B6CDD2',
  textMuted: '#789AA3',
  cardBg: 'rgba(10, 30, 37, 0.78)',
  cardBgSolid: '#0C252E',
  cardBorder: 'rgba(244, 193, 82, 0.28)',
  cardBorderStrong: 'rgba(255, 138, 61, 0.55)',
} as const;

/**
 * حاشیه امن اینستاگرام ریلز (Safe Zone)
 */
export const SAFE_ZONE = {
  paddingTop: 220,
  paddingBottom: 420,
  paddingLeft: 64,
  paddingRight: 165,
} as const;

export const TYPOGRAPHY = {
  fontFamily: "'Vazirmatn', 'Vazir', Tahoma, sans-serif",
  monoFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
} as const;

export const PAGE_HANDLE = '@pixlod.ir';

/**
 * تبدیل اعداد انگلیسی به فارسی برای نمایش تمیز در متن‌ها
 */
export const toPersianDigits = (input: string | number): string => {
  const persianMap = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/\d/g, (digit) => persianMap[Number(digit)]);
};