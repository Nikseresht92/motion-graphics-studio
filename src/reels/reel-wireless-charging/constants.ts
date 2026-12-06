import { BGM, SFX } from '../../assets/audio';
import {
  BgmDuckWindow,
  SceneWindow,
  SfxCue,
  buildSceneWindow,
  cueToFrame,
  mapCuesToFrames,
} from '../../engine';
import voiceover from './voiceover.wav';

/**
 * سرعت پخش نریشن.
 * با تغییر همین یک عدد، تمام پنجره‌های صحنه، افکت‌های صوتی و کیوهای انیمیشن خودکار سینک می‌شوند.
 */
export const VOICEOVER_RATE = 1;

export const FPS = 30;

/**
 * همپوشانی نرم بین صحنه‌ها (بر حسب فریم) برای ترنزیشن بدون کات خشک
 */
export const SCENE_OVERLAP_FRAMES = 12;

/**
 * آیدی پیج در نوار CTA انتهای ریلز
 */
export const PAGE_HANDLE = '@pixlod.ir';

/**
 * تایم‌کدهای دقیق نریشن (ثانیه خام از 00:00 تا 01:13)
 */
export const RAW_CUES = {
  // سکانس ۱: قلاب بصری و نریشن شروع (0:00 - 0:10)
  scene1Start: 0,
  hookPadContact: 1.3,
  voiceoverStart: 3,
  hookNoSpark: 4.4,
  hookQuestion: 7.0,

  // سکانس ۲: ابطال باور وای‌فای + کالبدشکافی X-Ray دو سیم‌پیچ (0:10 - 0:22)
  scene2Start: 10,
  mythWifiPeak: 11.8,
  mythScanSweep: 15.4,
  mythXrayOpen: 16.8,

  // سکانس ۳: میدان مغناطیسی متغیر + تشبیه لرزش استخر آب (0:22 - 0:32)
  scene3Start: 22,
  fieldAcStart: 23.1,
  fieldFluxBloom: 24.8,
  fieldWaterMorph: 27.6,

  // سکانس ۴: القای الکترومغناطیسی در حلقه گوشی بدون سیم (0:32 - 0:43)
  scene4Start: 32,
  inductResonance: 34.0,
  inductBatteryFlow: 36.8,
  inductNoWire: 39.5,

  // سکانس ۵: انحراف، هدررفت گرمایی و قفل دقیق مگ‌سیف (0:43 - 1:00)
  scene5Start: 43,
  misalignDriftStart: 44.8,
  misalignHeatPeak: 48.2,
  magsafeReveal: 52.4,
  magsafeSnapLock: 55.6,

  // سکانس ۶: جمع‌بندی و CTA دوگزینه‌ای پایان (1:00 - 1:13)
  scene6Start: 60,
  ctaChoice1: 62.4,
  ctaChoice2: 65.6,
  ctaFollow: 68.6,

  // پایان نهایی ریلز (دقیقاً 1:13)
  videoEnd: 73,
} as const;

/**
 * تبدیل خودکار تمام تایم‌کدهای خام به شماره فریم دقیق
 */
export const CUES = mapCuesToFrames(RAW_CUES, FPS, VOICEOVER_RATE);

/**
 * تنظیمات اصلی کامپوزیشن ریموشن (عمودی 9:16 برای اینستاگرام ریلز)
 */
export const VIDEO_CONFIG = {
  id: 'ReelWirelessCharging',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: cueToFrame(RAW_CUES.videoEnd, FPS, VOICEOVER_RATE),
} as const;

/**
 * پنجره زمانی هر ۶ سکانس با همپوشانی نرم برای ترنزیشن
 */
export const SCENE_WINDOWS: Record<
  | 'scene1Hook'
  | 'scene2MythCutaway'
  | 'scene3FieldRipple'
  | 'scene4Induction'
  | 'scene5MisalignMagSafe'
  | 'scene6OutroCta',
  SceneWindow
> = {
  scene1Hook: buildSceneWindow(
    RAW_CUES.scene1Start,
    RAW_CUES.scene2Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene2MythCutaway: buildSceneWindow(
    RAW_CUES.scene2Start,
    RAW_CUES.scene3Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene3FieldRipple: buildSceneWindow(
    RAW_CUES.scene3Start,
    RAW_CUES.scene4Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene4Induction: buildSceneWindow(
    RAW_CUES.scene4Start,
    RAW_CUES.scene5Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene5MisalignMagSafe: buildSceneWindow(
    RAW_CUES.scene5Start,
    RAW_CUES.scene6Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene6OutroCta: buildSceneWindow(
    RAW_CUES.scene6Start,
    RAW_CUES.videoEnd,
    FPS,
    VOICEOVER_RATE,
    0
  ),
};

/**
 * آفست‌های محلی (نسبی به شروع هر صحنه) برای سینک دقیق انیمیشن‌های داخلی
 */
export const SCENE_OFFSETS = {
  scene1: {
    padContact: CUES.hookPadContact - SCENE_WINDOWS.scene1Hook.from,
    voiceStart: CUES.voiceoverStart - SCENE_WINDOWS.scene1Hook.from,
    noSpark: CUES.hookNoSpark - SCENE_WINDOWS.scene1Hook.from,
    question: CUES.hookQuestion - SCENE_WINDOWS.scene1Hook.from,
  },
  scene2: {
    wifiPeak: CUES.mythWifiPeak - SCENE_WINDOWS.scene2MythCutaway.from,
    scanSweep: CUES.mythScanSweep - SCENE_WINDOWS.scene2MythCutaway.from,
    xrayOpen: CUES.mythXrayOpen - SCENE_WINDOWS.scene2MythCutaway.from,
  },
  scene3: {
    acStart: CUES.fieldAcStart - SCENE_WINDOWS.scene3FieldRipple.from,
    fluxBloom: CUES.fieldFluxBloom - SCENE_WINDOWS.scene3FieldRipple.from,
    waterMorph: CUES.fieldWaterMorph - SCENE_WINDOWS.scene3FieldRipple.from,
  },
  scene4: {
    resonance: CUES.inductResonance - SCENE_WINDOWS.scene4Induction.from,
    batteryFlow: CUES.inductBatteryFlow - SCENE_WINDOWS.scene4Induction.from,
    noWire: CUES.inductNoWire - SCENE_WINDOWS.scene4Induction.from,
  },
  scene5: {
    driftStart: CUES.misalignDriftStart - SCENE_WINDOWS.scene5MisalignMagSafe.from,
    heatPeak: CUES.misalignHeatPeak - SCENE_WINDOWS.scene5MisalignMagSafe.from,
    magsafeReveal: CUES.magsafeReveal - SCENE_WINDOWS.scene5MisalignMagSafe.from,
    snapLock: CUES.magsafeSnapLock - SCENE_WINDOWS.scene5MisalignMagSafe.from,
  },
  scene6: {
    choice1: CUES.ctaChoice1 - SCENE_WINDOWS.scene6OutroCta.from,
    choice2: CUES.ctaChoice2 - SCENE_WINDOWS.scene6OutroCta.from,
    follow: CUES.ctaFollow - SCENE_WINDOWS.scene6OutroCta.from,
  },
} as const;

/**
 * منابع صوتی ریلز
 */
export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

/**
 * بازه‌های کاهش موقت موسیقی پس‌زمینه (Audio Ducking) در لحظات کلیدی نریشن و ضربه‌ها
 */
export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  {
    from: CUES.hookNoSpark - 4,
    to: CUES.hookQuestion + 12,
    level: 0.42,
    rampFrames: 10,
  },
  {
    from: CUES.misalignHeatPeak - 6,
    to: CUES.magsafeSnapLock + 14,
    level: 0.35,
    rampFrames: 12,
  },
  {
    from: CUES.scene6Start,
    to: CUES.videoEnd - 24,
    level: 0.5,
    rampFrames: 14,
  },
];

/**
 * نقشه کامل افکت‌های صوتی (SFX) سینک‌شده با تایم‌کدهای نریشن و کات‌های نوری
 */
export const SFX_CUES: SfxCue[] = [
  // سکانس ۱: فرود گوشی روی پد، ابطال جرقه و زوم روی شکاف
  {
    id: 's1-pad-contact',
    src: SFX.pop,
    from: CUES.hookPadContact,
    volume: 0.22,
    playbackRate: 0.94,
  },
  {
    id: 's1-no-spark',
    src: SFX.alert,
    from: CUES.hookNoSpark,
    volume: 0.18,
    playbackRate: 1.05,
  },
  {
    id: 's1-zoom-gap',
    src: SFX.whoosh,
    from: CUES.hookQuestion,
    volume: 0.2,
    playbackRate: 1.0,
  },

  // سکانس ۲: ورود، اسکن X-Ray و آشکارسازی دو حلقه مسی
  {
    id: 's2-enter',
    src: SFX.whoosh,
    from: CUES.scene2Start,
    volume: 0.18,
    playbackRate: 1.04,
  },
  {
    id: 's2-wifi-bust',
    src: SFX.alert,
    from: CUES.mythScanSweep - 4,
    volume: 0.16,
    playbackRate: 0.96,
  },
  {
    id: 's2-xray-sweep',
    src: SFX.whoosh,
    from: CUES.mythScanSweep,
    volume: 0.24,
    playbackRate: 1.1,
  },
  {
    id: 's2-coils-reveal',
    src: SFX.ding,
    from: CUES.mythXrayOpen + 12,
    volume: 0.2,
    playbackRate: 1.02,
  },

  // سکانس ۳: جریان AC در حلقه فرستنده، میدان توروئیدی و تشبیه لرزش آب
  {
    id: 's3-enter',
    src: SFX.whoosh,
    from: CUES.scene3Start,
    volume: 0.17,
    playbackRate: 0.98,
  },
  {
    id: 's3-ac-pulse',
    src: SFX.pop,
    from: CUES.fieldAcStart,
    volume: 0.2,
    playbackRate: 1.08,
  },
  {
    id: 's3-flux-bloom',
    src: SFX.whoosh,
    from: CUES.fieldFluxBloom,
    volume: 0.22,
    playbackRate: 0.92,
  },
  {
    id: 's3-water-ripple',
    src: SFX.ding,
    from: CUES.fieldWaterMorph,
    volume: 0.18,
    playbackRate: 0.9,
  },

  // سکانس ۴: القا در حلقه گوشی، جریان به باتری و تاکید بدون سیم
  {
    id: 's4-enter',
    src: SFX.whoosh,
    from: CUES.scene4Start,
    volume: 0.18,
    playbackRate: 1.02,
  },
  {
    id: 's4-resonance',
    src: SFX.pop,
    from: CUES.inductResonance,
    volume: 0.22,
    playbackRate: 1.05,
  },
  {
    id: 's4-battery-charge',
    src: SFX.ding,
    from: CUES.inductBatteryFlow,
    volume: 0.24,
    playbackRate: 1.06,
  },
  {
    id: 's4-air-gap',
    src: SFX.whoosh,
    from: CUES.inductNoWire,
    volume: 0.19,
    playbackRate: 0.96,
  },

  // سکانس ۵: انحراف، هشدار گرما، رونمایی مگ‌سیف و قفل مغناطیسی
  {
    id: 's5-enter',
    src: SFX.whoosh,
    from: CUES.scene5Start,
    volume: 0.18,
    playbackRate: 1.0,
  },
  {
    id: 's5-heat-alert',
    src: SFX.alert,
    from: CUES.misalignHeatPeak,
    volume: 0.24,
    playbackRate: 0.95,
  },
  {
    id: 's5-magsafe-reveal',
    src: SFX.whoosh,
    from: CUES.magsafeReveal,
    volume: 0.22,
    playbackRate: 1.12,
  },
  {
    id: 's5-magsafe-snap',
    src: SFX.pop,
    from: CUES.magsafeSnapLock - 1,
    volume: 0.28,
    playbackRate: 1.25,
  },
  {
    id: 's5-magsafe-lock-ding',
    src: SFX.ding,
    from: CUES.magsafeSnapLock + 2,
    volume: 0.26,
    playbackRate: 1.08,
  },

  // سکانس ۶: ورود CTA و پاپ هماهنگ با گزینه‌های ۱ و ۲
  {
    id: 's6-enter',
    src: SFX.whoosh,
    from: CUES.scene6Start,
    volume: 0.18,
    playbackRate: 1.04,
  },
  {
    id: 's6-choice-1',
    src: SFX.pop,
    from: CUES.ctaChoice1,
    volume: 0.22,
    playbackRate: 1.08,
  },
  {
    id: 's6-choice-2',
    src: SFX.pop,
    from: CUES.ctaChoice2,
    volume: 0.22,
    playbackRate: 1.16,
  },
  {
    id: 's6-follow-ding',
    src: SFX.ding,
    from: CUES.ctaFollow,
    volume: 0.2,
    playbackRate: 1.04,
  },
];

/**
 * متون تایپوگرافی کوتاه و کوبنده برای هر سکانس (هماهنگ با Safe Zone و نریشن)
 */
export const REEL_COPY = {
  scene1: {
    eyebrow: 'فیزیکِ پنهانِ شارژ بی‌سیم',
    title: 'توی هوا *هیچ برقی*\nپرواز نمی‌کنه!',
    subtitle: 'پس انرژی چطوری به باتری می‌رسه؟',
  },
  scene2: {
    mythEyebrow: 'باورِ رایجِ اشتباه',
    mythTitle: 'مثلِ *وای‌فای* موجِ برق می‌فرسته؟',
    truthEyebrow: 'کالبدشکافیِ واقعی',
    truthTitle: 'فقط دو *حلقه‌ی مِسی*\nروبه‌روی هم',
  },
  scene3: {
    eyebrow: 'گام اول · سیم‌پیچ فرستنده',
    title: 'میدانِ مغناطیسیِ *متغیر*',
    analogyTitle: 'درست مثلِ *لرزشِ آب*\nتوی یه استخر',
  },
  scene4: {
    eyebrow: 'گام دوم · القای الکترومغناطیسی',
    title: 'تبدیلِ لرزش به *جریانِ برق*',
    noWireTitle: 'بدونِ اینکه *یک سیم*\nوسط باشه',
  },
  scene5: {
    heatEyebrow: 'انحرافِ میلی‌متری دو حلقه',
    heatTitle: 'هدررفتِ میدان = *گرما*',
    magsafeEyebrow: 'راه‌حلِ مهندسی',
    magsafeTitle: 'قفلِ دقیق با *مَگ‌سِیف*',
  },
  scene6: {
    heroEyebrow: 'القای دقیق · بدون تماس',
    heroTitle: 'انرژیِ *نامرئی*\nقفل‌شده با *آهن‌ربا*',
    ctaPrompt: 'قسمتِ بعدی کدوم باشه؟',
    choice1Label: 'چرا شارژ سیمی هنوز سریع‌تره؟',
    choice2Label: 'راز شارژ ۱۲۰ واتی',
    followText: 'عددش رو کامنت کن و فالو داشته باش',
  },
} as const;
