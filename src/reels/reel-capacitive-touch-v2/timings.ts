import { BGM, SFX } from '../../assets/audio';
import {
  BgmDuckWindow,
  SfxCue,
  cueToFrame,
  mapCuesToFrames,
} from '../../engine';
import voiceover from '../reel-capacitive-touch/voiceover.wav';

export const VOICEOVER_RATE = 1;
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const PAGE_HANDLE = '@pixlod.ir';

/**
 * Exact 10-scene timestamps synced frame-for-frame to the original 70s narration
 */
export const RAW_CUES = {
  // Scene 1: Wet touch hook & glitching screen (00:00 - 00:05)
  scene1Start: 0,
  hookWetTouch: 0.9,
  hookGlitchBurst: 2.3,

  // Scene 2: Mechanical button / pressure sensor myth debunked (00:05 - 00:10)
  scene2Start: 5,
  mythPressDown: 6.2,
  mythCrossOut: 7.7,

  // Scene 3: Invisible capacitive grid beneath the glass (00:10 - 00:17)
  scene3Start: 10,
  gridPeelOpen: 11.4,
  gridFieldPulse: 13.8,

  // Scene 4: Human body conductivity (water + charged ions) (00:17 - 00:22)
  scene4Start: 17,
  ionsIlluminate: 18.5,
  ionsChargeFlow: 20.1,

  // Scene 5: Dry finger approaches & locally bends electric field (00:22 - 00:29)
  scene5Start: 22,
  dryApproach: 23.2,
  dryFieldPull: 25.3,

  // Scene 6: Fast pulse to touch chip & exact (X, Y) lock (00:29 - 00:32)
  scene6Start: 29,
  chipSignalArrive: 29.9,
  chipCoordLock: 30.7,

  // Scene 7: Water droplet spreads & pulls neighboring cells (00:32 - 00:39)
  scene7Start: 32,
  waterDropImpact: 33.2,
  waterSpreadWide: 35.1,

  // Scene 8: Multi-touch ghost chaos inside controller chip (00:39 - 00:48)
  scene8Start: 39,
  ghostNodesFire: 41.2,
  ghostChaosPeak: 44.3,

  // Scene 9: Thick insulating winter glove blocks field pull (00:48 - 01:00)
  scene9Start: 48,
  gloveDescend: 50.4,
  gloveBarrierScan: 54.0,
  gloveZeroTouch: 56.8,

  // Scene 10: Summary (Electric Field > Pressure) + 2-Option CTA (01:00 - 01:10)
  scene10Start: 60,
  summaryFieldWin: 62.2,
  ctaReveal: 64.4,
  ctaFollowBeat: 67.4,

  videoEnd: 70,
} as const;

export const CUES = mapCuesToFrames(RAW_CUES, FPS, VOICEOVER_RATE);
export const TOTAL_DURATION_FRAMES = cueToFrame(RAW_CUES.videoEnd, FPS, VOICEOVER_RATE); // 2100f

export const VIDEO_CONFIG = {
  id: 'ReelCapacitiveTouchV2',
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export interface CaptionHighlightSpec {
  text: string;
  color: string;
}

export interface SceneBeatSpec {
  id: number;
  start: number;
  end: number;
  duration: number;
  caption: string;
  subCaption?: string;
  highlightWords?: readonly CaptionHighlightSpec[];
  hideCaptionAfterLocalFrame?: number;
  pillBadge: {
    text: string;
    accentColor: string;
    textColor?: string;
  };
}

export const SCENES: readonly SceneBeatSpec[] = [
  {
    id: 1,
    start: CUES.scene1Start,
    end: CUES.scene2Start,
    duration: CUES.scene2Start - CUES.scene1Start,
    caption: 'چرا با انگشت خیس تاچ گوشی قاطی می‌کنه؟',
    highlightWords: [
      { text: 'انگشت خیس', color: '#38BDF8' },
      { text: 'قاطی می‌کنه', color: '#FF4D6D' },
    ],
    pillBadge: {
      text: 'سوال علمی · لمس خیس',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 2,
    start: CUES.scene2Start,
    end: CUES.scene3Start,
    duration: CUES.scene3Start - CUES.scene2Start,
    caption: 'نه دکمه مکانیکی، نه فشارسنج!',
    subCaption: 'صفحه لمسی اصلاً به فشار دست واکنش نمی‌ده',
    highlightWords: [
      { text: 'دکمه مکانیکی', color: '#FACC15' },
      { text: 'فشارسنج', color: '#FDA4AF' },
    ],
    pillBadge: {
      text: 'باور اشتباه · بدون فشارسنج',
      accentColor: '#FB7185',
      textColor: '#2E0511',
    },
  },
  {
    id: 3,
    start: CUES.scene3Start,
    end: CUES.scene4Start,
    duration: CUES.scene4Start - CUES.scene3Start,
    caption: 'زیر شیشه یه شبکه نامرئی از بار الکتریکیه',
    subCaption: 'ماتریس خازنی منتظر کوچک‌ترین تغییر میدان',
    highlightWords: [
      { text: 'شبکه نامرئی', color: '#22D3EE' },
      { text: 'بار الکتریکیه', color: '#FACC15' },
    ],
    pillBadge: {
      text: 'ماتریس خازنی نامرئی',
      accentColor: '#22D3EE',
      textColor: '#06283D',
    },
  },
  {
    id: 4,
    start: CUES.scene4Start,
    end: CUES.scene5Start,
    duration: CUES.scene5Start - CUES.scene4Start,
    caption: 'بدن انسان رسانای طبیعی بار الکتریکیه',
    subCaption: 'آب و یون‌های باردار داخل نوک انگشت',
    highlightWords: [
      { text: 'رسانای طبیعی', color: '#5EEAD4' },
      { text: 'بار الکتریکیه', color: '#FACC15' },
    ],
    pillBadge: {
      text: 'راز رسانایی پوست',
      accentColor: '#2DD4BF',
      textColor: '#042622',
    },
  },
  {
    id: 5,
    start: CUES.scene5Start,
    end: CUES.scene6Start,
    duration: CUES.scene6Start - CUES.scene5Start,
    caption: 'انگشت خشک میدان رو فقط توی یک نقطه می‌کشه',
    subCaption: 'تغییر ظرفیت دقیق و متمرکز زیر نوک انگشت',
    highlightWords: [
      { text: 'انگشت خشک', color: '#FACC15' },
      { text: 'یک نقطه', color: '#5EEAD4' },
    ],
    pillBadge: {
      text: 'لمس سالم · کشش نقطه‌ای',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 6,
    start: CUES.scene6Start,
    end: CUES.scene7Start,
    duration: CUES.scene7Start - CUES.scene6Start,
    caption: 'تراشه فوری مختصات دقیق (X, Y) رو قفل می‌کنه',
    highlightWords: [
      { text: '(X, Y)', color: '#FACC15' },
      { text: 'قفل می‌کنه', color: '#34D399' },
    ],
    pillBadge: {
      text: 'پردازش فوری · قفل مختصات',
      accentColor: '#34D399',
      textColor: '#04261C',
    },
  },
  {
    id: 7,
    start: CUES.scene7Start,
    end: CUES.scene8Start,
    duration: CUES.scene8Start - CUES.scene7Start,
    caption: 'اما آب رسانا روی شیشه پخش می‌شه!',
    subCaption: 'تغییر میدان به سلول‌های کناری هم کشیده می‌شه',
    highlightWords: [
      { text: 'آب رسانا', color: '#7DD3FC' },
      { text: 'پخش می‌شه', color: '#FACC15' },
    ],
    pillBadge: {
      text: 'تداخل رسانا · پخش قطره آب',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 8,
    start: CUES.scene8Start,
    end: CUES.scene9Start,
    duration: CUES.scene9Start - CUES.scene8Start,
    caption: 'تراشه چند لمسِ پراکنده و جابه‌جا می‌بینه!',
    subCaption: 'سیگنال‌های هم‌زمان و اشتباه روی صفحه خیس',
    highlightWords: [
      { text: 'چند لمسِ پراکنده', color: '#FDA4AF' },
      { text: 'جابه‌جا', color: '#FACC15' },
    ],
    pillBadge: {
      text: 'خطای چندلمسی · سیگنال‌های آشفته',
      accentColor: '#FF4D6D',
    },
  },
  {
    id: 9,
    start: CUES.scene9Start,
    end: CUES.scene10Start,
    duration: CUES.scene10Start - CUES.scene9Start,
    caption: 'دستکش ضخیم و نارسانا مانع کشش بار می‌شه',
    subCaption: 'میدان الکتریکی دست‌نخورده و بدون تغییر می‌مونه',
    highlightWords: [
      { text: 'دستکش ضخیم و نارسانا', color: '#E9D5FF' },
      { text: 'مانع کشش بار', color: '#FACC15' },
    ],
    pillBadge: {
      text: 'عایق الکتریکی · بدون لمس',
      accentColor: '#C084FC',
      textColor: '#1E103C',
    },
  },
  {
    id: 10,
    start: CUES.scene10Start,
    end: CUES.videoEnd,
    duration: CUES.videoEnd - CUES.scene10Start,
    caption: 'تاچ گوشی یعنی میدان الکتریکی، نه فشار!',
    highlightWords: [
      { text: 'میدان الکتریکی', color: '#5EEAD4' },
      { text: 'نه فشار!', color: '#FF4D6D' },
    ],
    hideCaptionAfterLocalFrame: CUES.ctaReveal - CUES.scene10Start - 8,
    pillBadge: {
      text: 'جمع‌بندی · میدان الکتریکی',
      accentColor: '#5EEAD4',
      textColor: '#042F2E',
    },
  },
] as const;

export const getActiveScene = (frame: number): SceneBeatSpec | null => {
  for (let i = 0; i < SCENES.length; i++) {
    const s = SCENES[i];
    if (frame >= s.start && frame < s.end) {
      return s;
    }
  }
  return SCENES[SCENES.length - 1] ?? null;
};

/**
 * 5 Minimalist Chapter Progress Dots in Top Capsule Bar (No text labels)
 */
export interface ProgressNodeSpec {
  id: string;
  triggerFrame: number;
  accentColor: string;
}

export const PROGRESS_NODES: readonly ProgressNodeSpec[] = [
  { id: 'n1', triggerFrame: CUES.scene1Start, accentColor: '#38BDF8' },
  { id: 'n2', triggerFrame: CUES.scene3Start, accentColor: '#2DD4BF' },
  { id: 'n3', triggerFrame: CUES.scene5Start, accentColor: '#FACC15' },
  { id: 'n4', triggerFrame: CUES.scene7Start, accentColor: '#FF4D6D' },
  { id: 'n5', triggerFrame: CUES.scene9Start, accentColor: '#C084FC' },
] as const;

/**
 * Rich Hue-Shifted Kurzgesagt Background Color Journey across all 10 scenes
 */
export const BG_PHASE_COLORS = {
  hook: '#120E36',       // Deep Cosmic Indigo
  myth: '#9F1239',       // Dramatic Ruby Crimson
  grid: '#04395E',       // Quantum Cerulean
  body: '#0D6B63',       // Bioluminescent Emerald Teal
  field: '#1E1B5E',      // Royal Electric Indigo
  lock: '#065F46',       // Precision Emerald
  water: '#0277BD',      // Vibrant Hydro Cerulean
  chaos: '#881337',      // Critical Alert Ruby
  glove: '#3B1378',      // Cosmic Insulated Violet
  finale: '#0D6B63',     // Warm Scientific Teal
} as const;

export const BG_COLOR_INPUT_RANGE = [
  0,
  CUES.scene2Start - 12,
  CUES.scene2Start + 12,
  CUES.scene3Start - 12,
  CUES.scene3Start + 12,
  CUES.scene4Start - 12,
  CUES.scene4Start + 12,
  CUES.scene5Start - 12,
  CUES.scene5Start + 12,
  CUES.scene6Start - 12,
  CUES.scene6Start + 12,
  CUES.scene7Start - 12,
  CUES.scene7Start + 12,
  CUES.scene8Start - 12,
  CUES.scene8Start + 12,
  CUES.scene9Start - 12,
  CUES.scene9Start + 12,
  CUES.scene10Start - 12,
  CUES.scene10Start + 12,
  TOTAL_DURATION_FRAMES,
];

export const BG_COLOR_OUTPUT_RANGE = [
  BG_PHASE_COLORS.hook,
  BG_PHASE_COLORS.hook,
  BG_PHASE_COLORS.myth,
  BG_PHASE_COLORS.myth,
  BG_PHASE_COLORS.grid,
  BG_PHASE_COLORS.grid,
  BG_PHASE_COLORS.body,
  BG_PHASE_COLORS.body,
  BG_PHASE_COLORS.field,
  BG_PHASE_COLORS.field,
  BG_PHASE_COLORS.lock,
  BG_PHASE_COLORS.lock,
  BG_PHASE_COLORS.water,
  BG_PHASE_COLORS.water,
  BG_PHASE_COLORS.chaos,
  BG_PHASE_COLORS.chaos,
  BG_PHASE_COLORS.glove,
  BG_PHASE_COLORS.glove,
  BG_PHASE_COLORS.finale,
  BG_PHASE_COLORS.finale,
];

/**
 * 3-zone vertical layout coordinates (1080 x 1920)
 */
export const LAYOUT_ZONES = {
  topHeight: Math.round(HEIGHT * 0.22),    // 422px
  middleTop: Math.round(HEIGHT * 0.22),    // 422px
  middleHeight: Math.round(HEIGHT * 0.56), // 1075px
  bottomHeight: HEIGHT - Math.round(HEIGHT * 0.22) - Math.round(HEIGHT * 0.56), // 423px
} as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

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
 * Complete 26-cue SFX track synced identically to all 10 scenes
 */
export const SFX_CUES: SfxCue[] = [
  { id: 'v2-s1-wet-touch', src: SFX.pop, from: CUES.hookWetTouch, volume: 0.24, playbackRate: 0.92 },
  { id: 'v2-s1-glitch-1', src: SFX.alert, from: CUES.hookGlitchBurst, volume: 0.2, playbackRate: 1.18 },
  { id: 'v2-s1-glitch-2', src: SFX.pop, from: CUES.hookGlitchBurst + 16, volume: 0.16, playbackRate: 1.35 },

  { id: 'v2-s2-in', src: SFX.whoosh, from: CUES.scene2Start, volume: 0.2, playbackRate: 1.12 },
  { id: 'v2-s2-press', src: SFX.pop, from: CUES.mythPressDown, volume: 0.22, playbackRate: 0.85 },
  { id: 'v2-s2-cross', src: SFX.alert, from: CUES.mythCrossOut, volume: 0.25, playbackRate: 0.95 },

  { id: 'v2-s3-peel', src: SFX.whoosh, from: CUES.gridPeelOpen, volume: 0.24, playbackRate: 0.94 },
  { id: 'v2-s3-grid-hum', src: SFX.ding, from: CUES.gridFieldPulse, volume: 0.17, playbackRate: 1.16 },

  { id: 'v2-s4-zoom', src: SFX.whoosh, from: CUES.scene4Start, volume: 0.22, playbackRate: 1.08 },
  { id: 'v2-s4-ions', src: SFX.pop, from: CUES.ionsIlluminate, volume: 0.18, playbackRate: 1.24 },

  { id: 'v2-s5-in', src: SFX.whoosh, from: CUES.scene5Start, volume: 0.2, playbackRate: 1.02 },
  { id: 'v2-s5-pull', src: SFX.ding, from: CUES.dryFieldPull, volume: 0.2, playbackRate: 1.06 },

  { id: 'v2-s6-pulse', src: SFX.whoosh, from: CUES.scene6Start, volume: 0.24, playbackRate: 1.32 },
  { id: 'v2-s6-lock', src: SFX.ding, from: CUES.chipCoordLock, volume: 0.26, playbackRate: 1.22 },

  { id: 'v2-s7-drop', src: SFX.pop, from: CUES.waterDropImpact, volume: 0.24, playbackRate: 0.88 },
  { id: 'v2-s7-spread', src: SFX.whoosh, from: CUES.waterSpreadWide, volume: 0.2, playbackRate: 0.86 },

  { id: 'v2-s8-alert-1', src: SFX.alert, from: CUES.ghostNodesFire, volume: 0.23, playbackRate: 1.08 },
  { id: 'v2-s8-ghost-pop', src: SFX.pop, from: CUES.ghostChaosPeak, volume: 0.19, playbackRate: 1.3 },
  { id: 'v2-s8-alert-2', src: SFX.alert, from: CUES.ghostChaosPeak + 24, volume: 0.2, playbackRate: 1.15 },

  { id: 'v2-s9-in', src: SFX.whoosh, from: CUES.scene9Start, volume: 0.22, playbackRate: 0.92 },
  { id: 'v2-s9-barrier', src: SFX.pop, from: CUES.gloveBarrierScan, volume: 0.2, playbackRate: 0.78 },
  { id: 'v2-s9-zero', src: SFX.alert, from: CUES.gloveZeroTouch, volume: 0.16, playbackRate: 0.82 },

  { id: 'v2-s10-in', src: SFX.whoosh, from: CUES.scene10Start, volume: 0.22, playbackRate: 1.08 },
  { id: 'v2-s10-win', src: SFX.ding, from: CUES.summaryFieldWin, volume: 0.24, playbackRate: 1.12 },
  { id: 'v2-s10-cta-1', src: SFX.pop, from: CUES.ctaReveal + 6, volume: 0.2, playbackRate: 1.04 },
  { id: 'v2-s10-cta-2', src: SFX.pop, from: CUES.ctaReveal + 16, volume: 0.2, playbackRate: 1.16 },
];
