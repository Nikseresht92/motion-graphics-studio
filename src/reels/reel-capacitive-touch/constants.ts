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
 * سرعت پخش نریشن دقیقاً ۱.۰ تا تایم‌کدهای ۱۰ سکانس فریم‌به‌فریم با صدای اصلی سینک باشند.
 */
export const VOICEOVER_RATE = 1;

export const FPS = 30;

/**
 * همپوشانی کوتاه و تیز بین سکانس‌ها (۶ فریم = ۰.۲ ثانیه) برای ریتم سریع و بدون کندی
 */
export const SCENE_OVERLAP_FRAMES = 6;

/**
 * آیدی پیج در نوار CTA انتهای ریلز
 */
export const PAGE_HANDLE = '@pixlod.ir';

/**
 * تایم‌کدهای دقیق ۱۰ سکانس نریشن (۰ تا ۷۰ ثانیه / 00:00 تا 01:10)
 */
export const RAW_CUES = {
  // سکانس ۱: قلاب لمس خیس و قاطی کردن صفحه (00:00 - 00:05)
  scene1Start: 0,
  hookWetTouch: 0.9,
  hookGlitchBurst: 2.3,

  // سکانس ۲: ابطال باور دکمه مکانیکی و فشارسنج (00:05 - 00:10)
  scene2Start: 5,
  mythPressDown: 6.2,
  mythCrossOut: 7.7,

  // سکانس ۳: شبکه نامرئی خازنی زیر شیشه (00:10 - 00:17)
  scene3Start: 10,
  gridPeelOpen: 11.4,
  gridFieldPulse: 13.8,

  // سکانس ۴: رسانایی بدن انسان با آب و یون‌ها (00:17 - 00:22)
  scene4Start: 17,
  ionsIlluminate: 18.5,
  ionsChargeFlow: 20.1,

  // سکانس ۵: نزدیک شدن انگشت خشک و کشش میدان الکتریکی (00:22 - 00:29)
  scene5Start: 22,
  dryApproach: 23.2,
  dryFieldPull: 25.3,

  // سکانس ۶: ارسال سیگنال به تراشه و قفل مختصات (X, Y) (00:29 - 00:32)
  scene6Start: 29,
  chipSignalArrive: 29.9,
  chipCoordLock: 30.7,

  // سکانس ۷: پخش شدن قطره‌های آب و کشیده شدن تغییر میدان به اطراف (00:32 - 00:39)
  scene7Start: 32,
  waterDropImpact: 33.2,
  waterSpreadWide: 35.1,

  // سکانس ۸: خطای تاچ پراکنده، جابه‌جا و چندگانه در تراشه (00:39 - 00:48)
  scene8Start: 39,
  ghostNodesFire: 41.2,
  ghostChaosPeak: 44.3,

  // سکانس ۹: دستکش ضخیم و نارسانا — فاصله و مسدود شدن کشش بار (00:48 - 01:00)
  scene9Start: 48,
  gloveDescend: 50.4,
  gloveBarrierScan: 54.0,
  gloveZeroTouch: 56.8,

  // سکانس ۱۰: جمع‌بندی میدان الکتریکی در برابر فشار + CTA دوگزینه‌ای (01:00 - 01:10)
  scene10Start: 60,
  summaryFieldWin: 62.2,
  ctaReveal: 64.4,
  ctaFollowBeat: 67.4,

  // پایان ریلز (دقیقاً ۷۰ ثانیه = 01:10)
  videoEnd: 70,
} as const;

export const CUES = mapCuesToFrames(RAW_CUES, FPS, VOICEOVER_RATE);

export const VIDEO_CONFIG = {
  id: 'ReelCapacitiveTouch',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: cueToFrame(RAW_CUES.videoEnd, FPS, VOICEOVER_RATE),
} as const;

export const SCENE_WINDOWS: Record<
  | 'scene1Hook'
  | 'scene2Misconception'
  | 'scene3HiddenGrid'
  | 'scene4BodyConductivity'
  | 'scene5DryFingerTouch'
  | 'scene6CoordinateDetect'
  | 'scene7WaterSpreading'
  | 'scene8MultiTouchError'
  | 'scene9InsulatingGlove'
  | 'scene10SummaryCta',
  SceneWindow
> = {
  scene1Hook: buildSceneWindow(
    RAW_CUES.scene1Start,
    RAW_CUES.scene2Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene2Misconception: buildSceneWindow(
    RAW_CUES.scene2Start,
    RAW_CUES.scene3Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene3HiddenGrid: buildSceneWindow(
    RAW_CUES.scene3Start,
    RAW_CUES.scene4Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene4BodyConductivity: buildSceneWindow(
    RAW_CUES.scene4Start,
    RAW_CUES.scene5Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene5DryFingerTouch: buildSceneWindow(
    RAW_CUES.scene5Start,
    RAW_CUES.scene6Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene6CoordinateDetect: buildSceneWindow(
    RAW_CUES.scene6Start,
    RAW_CUES.scene7Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene7WaterSpreading: buildSceneWindow(
    RAW_CUES.scene7Start,
    RAW_CUES.scene8Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene8MultiTouchError: buildSceneWindow(
    RAW_CUES.scene8Start,
    RAW_CUES.scene9Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene9InsulatingGlove: buildSceneWindow(
    RAW_CUES.scene9Start,
    RAW_CUES.scene10Start,
    FPS,
    VOICEOVER_RATE,
    SCENE_OVERLAP_FRAMES
  ),
  scene10SummaryCta: buildSceneWindow(
    RAW_CUES.scene10Start,
    RAW_CUES.videoEnd,
    FPS,
    VOICEOVER_RATE,
    0
  ),
};

export const SCENE_OFFSETS = {
  scene1: {
    wetTouch: CUES.hookWetTouch - SCENE_WINDOWS.scene1Hook.from,
    glitchBurst: CUES.hookGlitchBurst - SCENE_WINDOWS.scene1Hook.from,
  },
  scene2: {
    pressDown: CUES.mythPressDown - SCENE_WINDOWS.scene2Misconception.from,
    crossOut: CUES.mythCrossOut - SCENE_WINDOWS.scene2Misconception.from,
  },
  scene3: {
    peelOpen: CUES.gridPeelOpen - SCENE_WINDOWS.scene3HiddenGrid.from,
    fieldPulse: CUES.gridFieldPulse - SCENE_WINDOWS.scene3HiddenGrid.from,
  },
  scene4: {
    ionsIlluminate:
      CUES.ionsIlluminate - SCENE_WINDOWS.scene4BodyConductivity.from,
    ionsChargeFlow:
      CUES.ionsChargeFlow - SCENE_WINDOWS.scene4BodyConductivity.from,
  },
  scene5: {
    dryApproach: CUES.dryApproach - SCENE_WINDOWS.scene5DryFingerTouch.from,
    dryFieldPull: CUES.dryFieldPull - SCENE_WINDOWS.scene5DryFingerTouch.from,
  },
  scene6: {
    signalArrive:
      CUES.chipSignalArrive - SCENE_WINDOWS.scene6CoordinateDetect.from,
    coordLock: CUES.chipCoordLock - SCENE_WINDOWS.scene6CoordinateDetect.from,
  },
  scene7: {
    dropImpact: CUES.waterDropImpact - SCENE_WINDOWS.scene7WaterSpreading.from,
    spreadWide: CUES.waterSpreadWide - SCENE_WINDOWS.scene7WaterSpreading.from,
  },
  scene8: {
    ghostNodesFire:
      CUES.ghostNodesFire - SCENE_WINDOWS.scene8MultiTouchError.from,
    ghostChaosPeak:
      CUES.ghostChaosPeak - SCENE_WINDOWS.scene8MultiTouchError.from,
  },
  scene9: {
    gloveDescend: CUES.gloveDescend - SCENE_WINDOWS.scene9InsulatingGlove.from,
    barrierScan:
      CUES.gloveBarrierScan - SCENE_WINDOWS.scene9InsulatingGlove.from,
    zeroTouch: CUES.gloveZeroTouch - SCENE_WINDOWS.scene9InsulatingGlove.from,
  },
  scene10: {
    fieldWin: CUES.summaryFieldWin - SCENE_WINDOWS.scene10SummaryCta.from,
    ctaReveal: CUES.ctaReveal - SCENE_WINDOWS.scene10SummaryCta.from,
    ctaFollowBeat: CUES.ctaFollowBeat - SCENE_WINDOWS.scene10SummaryCta.from,
  },
} as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

/**
 * پنجره‌های کاهش ولوم خودکار موسیقی زمینه (Audio Ducking) در لحظات کلیدی نریشن
 */
export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  {
    from: CUES.scene1Start,
    to: CUES.scene2Start,
    level: 0.42,
    rampFrames: 10,
  },
  {
    from: CUES.scene5Start,
    to: CUES.scene7Start,
    level: 0.36,
    rampFrames: 12,
  },
  {
    from: CUES.scene9Start,
    to: CUES.videoEnd - 24,
    level: 0.35,
    rampFrames: 14,
  },
];

/**
 * لیست کامل افکت‌های صوتی سینک‌شده با نقاط کلیدی ۱۰ سکانس
 */
export const SFX_CUES: SfxCue[] = [
  // سکانس ۱: تماس انگشت خیس و خطاهای پرشی
  {
    id: 's1-wet-touch',
    src: SFX.pop,
    from: CUES.hookWetTouch,
    volume: 0.24,
    playbackRate: 0.92,
  },
  {
    id: 's1-glitch-1',
    src: SFX.alert,
    from: CUES.hookGlitchBurst,
    volume: 0.2,
    playbackRate: 1.18,
  },
  {
    id: 's1-glitch-2',
    src: SFX.pop,
    from: CUES.hookGlitchBurst + 16,
    volume: 0.16,
    playbackRate: 1.35,
  },

  // سکانس ۲: ورود دکمه مکانیکی و ضربدر قرمز
  {
    id: 's2-in',
    src: SFX.whoosh,
    from: CUES.scene2Start,
    volume: 0.2,
    playbackRate: 1.12,
  },
  {
    id: 's2-press',
    src: SFX.pop,
    from: CUES.mythPressDown,
    volume: 0.22,
    playbackRate: 0.85,
  },
  {
    id: 's2-cross',
    src: SFX.alert,
    from: CUES.mythCrossOut,
    volume: 0.25,
    playbackRate: 0.95,
  },

  // سکانس ۳: باز شدن لایه‌های شیشه و آشکار شدن شبکه خازنی
  {
    id: 's3-peel',
    src: SFX.whoosh,
    from: CUES.gridPeelOpen,
    volume: 0.24,
    playbackRate: 0.94,
  },
  {
    id: 's3-grid-hum',
    src: SFX.ding,
    from: CUES.gridFieldPulse,
    volume: 0.17,
    playbackRate: 1.16,
  },

  // سکانس ۴: زوم روی نوک انگشت و روشن شدن یون‌ها
  {
    id: 's4-zoom',
    src: SFX.whoosh,
    from: CUES.scene4Start,
    volume: 0.22,
    playbackRate: 1.08,
  },
  {
    id: 's4-ions',
    src: SFX.pop,
    from: CUES.ionsIlluminate,
    volume: 0.18,
    playbackRate: 1.24,
  },

  // سکانس ۵: نزدیک شدن انگشت خشک و کشش خطوط میدان
  {
    id: 's5-in',
    src: SFX.whoosh,
    from: CUES.scene5Start,
    volume: 0.2,
    playbackRate: 1.02,
  },
  {
    id: 's5-pull',
    src: SFX.ding,
    from: CUES.dryFieldPull,
    volume: 0.2,
    playbackRate: 1.06,
  },

  // سکانس ۶: پالس سریع به تراشه و قفل دقیق (X, Y)
  {
    id: 's6-pulse',
    src: SFX.whoosh,
    from: CUES.scene6Start,
    volume: 0.24,
    playbackRate: 1.32,
  },
  {
    id: 's6-lock',
    src: SFX.ding,
    from: CUES.chipCoordLock,
    volume: 0.26,
    playbackRate: 1.22,
  },

  // سکانس ۷: افتادن و پخش شدن قطره آب
  {
    id: 's7-drop',
    src: SFX.pop,
    from: CUES.waterDropImpact,
    volume: 0.24,
    playbackRate: 0.88,
  },
  {
    id: 's7-spread',
    src: SFX.whoosh,
    from: CUES.waterSpreadWide,
    volume: 0.2,
    playbackRate: 0.86,
  },

  // سکانس ۸: خطاهای چندلمسی و هشدار تراشه
  {
    id: 's8-alert-1',
    src: SFX.alert,
    from: CUES.ghostNodesFire,
    volume: 0.23,
    playbackRate: 1.08,
  },
  {
    id: 's8-ghost-pop',
    src: SFX.pop,
    from: CUES.ghostChaosPeak,
    volume: 0.19,
    playbackRate: 1.3,
  },
  {
    id: 's8-alert-2',
    src: SFX.alert,
    from: CUES.ghostChaosPeak + 24,
    volume: 0.2,
    playbackRate: 1.15,
  },

  // سکانس ۹: فرود دستکش عایق و صفر ماندن سیگنال
  {
    id: 's9-in',
    src: SFX.whoosh,
    from: CUES.scene9Start,
    volume: 0.22,
    playbackRate: 0.92,
  },
  {
    id: 's9-barrier',
    src: SFX.pop,
    from: CUES.gloveBarrierScan,
    volume: 0.2,
    playbackRate: 0.78,
  },
  {
    id: 's9-zero',
    src: SFX.alert,
    from: CUES.gloveZeroTouch,
    volume: 0.16,
    playbackRate: 0.82,
  },

  // سکانس ۱۰: جمع‌بندی و ورود گزینه‌های CTA
  {
    id: 's10-in',
    src: SFX.whoosh,
    from: CUES.scene10Start,
    volume: 0.22,
    playbackRate: 1.08,
  },
  {
    id: 's10-win',
    src: SFX.ding,
    from: CUES.summaryFieldWin,
    volume: 0.24,
    playbackRate: 1.12,
  },
  {
    id: 's10-cta-1',
    src: SFX.pop,
    from: CUES.ctaReveal + 6,
    volume: 0.2,
    playbackRate: 1.04,
  },
  {
    id: 's10-cta-2',
    src: SFX.pop,
    from: CUES.ctaReveal + 16,
    volume: 0.2,
    playbackRate: 1.16,
  },
];
