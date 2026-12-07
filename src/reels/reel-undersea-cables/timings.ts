import { BGM, SFX } from '../../assets/audio';
import { SfxCue } from '../../engine';
import narrationAudio from './narration.mp3';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_DURATION_FRAMES = 2835;

export const VIDEO_CONFIG = {
  id: 'UnderseaCables',
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export type PhaseId =
  | 'hook'
  | 'second1'
  | 'minute1'
  | 'hour1'
  | 'abyss'
  | 'punchline';

export interface BeatTiming {
  id: number;
  start: number;
  end: number;
  duration: number;
  phase: PhaseId;
  subtitle: string;
  pillBadge?: {
    text: string;
    accentColor: string;
    textColor?: string;
  };
}

/**
 * Master 20-beat timing sheet (94.5s @ 30fps = 2835 frames)
 */
export const BEATS: readonly BeatTiming[] = [
  {
    id: 1,
    start: 0,
    end: 150,
    duration: 150,
    phase: 'hook',
    subtitle: 'اگه همین الان تمام کابل‌های اینترنت کف اقیانوس رو قیچی کنیم،',
  },
  {
    id: 2,
    start: 150,
    end: 210,
    duration: 60,
    phase: 'hook',
    subtitle: 'دقیقاً چه اتفاقی می‌افته؟',
  },
  {
    id: 3,
    start: 210,
    end: 330,
    duration: 120,
    phase: 'second1',
    subtitle: 'همون ثانیه‌ی اول، اینترنت گوشیت قفل می‌کنه!',
    pillBadge: {
      text: 'قطع اتصال فوری',
      accentColor: '#EF4444',
    },
  },
  {
    id: 4,
    start: 330,
    end: 390,
    duration: 60,
    phase: 'second1',
    subtitle: 'فکر کردی ماهواره‌ها نجاتمون می‌دن؟ نه؛',
    pillBadge: {
      text: 'ماهواره‌ها کافی نیستن',
      accentColor: '#F43F5E',
    },
  },
  {
    id: 5,
    start: 390,
    end: 570,
    duration: 180,
    phase: 'second1',
    subtitle:
      'نود و نُه درصد اینترنت دنیا اصلاً از فضا نمیاد، از کف اقیانوس رد می‌شه.',
    pillBadge: {
      text: '۹۹٪ اینترنت دنیا',
      accentColor: '#22D3EE',
      textColor: '#06283D',
    },
  },
  {
    id: 6,
    start: 570,
    end: 750,
    duration: 180,
    phase: 'minute1',
    subtitle:
      'به محض اینکه کل این ترافیک بریزه روی ماهواره‌ها، سیستمشون توی چند ثانیه از کار می‌افته.',
    pillBadge: {
      text: 'فشار بیش‌ازحد ماهواره‌ها',
      accentColor: '#C084FC',
      textColor: '#1E103C',
    },
  },
  {
    id: 7,
    start: 750,
    end: 900,
    duration: 150,
    phase: 'minute1',
    subtitle: 'چرا؟ چون یه دونه کابل زیردریایی به قطر یه شلنگ حیاط،',
    pillBadge: {
      text: 'قطر: به اندازه یک شلنگ حیاط',
      accentColor: '#38BDF8',
      textColor: '#082F49',
    },
  },
  {
    id: 8,
    start: 900,
    end: 1020,
    duration: 120,
    phase: 'minute1',
    subtitle: 'اون‌قدر ظرفیت داره که هزاران ماهواره هم به گرد پاش نمی‌رسن.',
    pillBadge: {
      text: 'ظرفیت ۱۰۰۰× بیشتر',
      accentColor: '#FBBF24',
      textColor: '#1F1300',
    },
  },
  {
    id: 9,
    start: 1020,
    end: 1200,
    duration: 180,
    phase: 'hour1',
    subtitle:
      'توی ساعت اول، دیگه مشکل فقط بالا نیومدن اینستاگرام و واتساپ نیست.',
    pillBadge: {
      text: 'بحران فراتر از شبکه‌های اجتماعی',
      accentColor: '#FB7185',
      textColor: '#2E0511',
    },
  },
  {
    id: 10,
    start: 1200,
    end: 1350,
    duration: 150,
    phase: 'hour1',
    subtitle:
      'هر روز دَه تریلیون دلار پول و تراکنش بانکی از همین سیم‌های باریک رد می‌شه.',
    pillBadge: {
      text: '۱۰ تریلیون دلار در روز',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 11,
    start: 1350,
    end: 1440,
    duration: 90,
    phase: 'hour1',
    subtitle: 'بورس‌ها می‌خوابن، پرداخت‌های جهانی قفل می‌کنن',
    pillBadge: {
      text: 'توقف بازارهای مالی',
      accentColor: '#FF4D6D',
    },
  },
  {
    id: 12,
    start: 1440,
    end: 1590,
    duration: 150,
    phase: 'hour1',
    subtitle: 'و حتی سیستم پروازها و کشتیرانی از کار می‌افته.',
    pillBadge: {
      text: 'اختلال پرواز و کشتیرانی',
      accentColor: '#FB923C',
      textColor: '#2A1000',
    },
  },
  {
    id: 13,
    start: 1590,
    end: 1740,
    duration: 150,
    phase: 'abyss',
    subtitle:
      'روز اول، کشتی‌های تعمیرکار مخصوص راهی دریا می‌شن؛ اما کارشون تقریباً غیرممکنه.',
    pillBadge: {
      text: 'عملیات نجات در اعماق',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 14,
    start: 1740,
    end: 1890,
    duration: 150,
    phase: 'abyss',
    subtitle: 'بیشتر از پانصد تا کابل، به طول سی و پنج دور کره‌ی زمین،',
    pillBadge: {
      text: '+۵۰۰ کابل · ۳۵ دور زمین',
      accentColor: '#2DD4BF',
      textColor: '#042622',
    },
  },
  {
    id: 15,
    start: 1890,
    end: 2070,
    duration: 180,
    phase: 'abyss',
    subtitle:
      'توی تاریکی مطلق و بعضی جاها توی عمقی به اندازه‌ی ارتفاع قله‌ی اورست افتادن.',
    pillBadge: {
      text: 'عمق ۸,۸۴۸ متر · تاریکی مطلق',
      accentColor: '#818CF8',
      textColor: '#0C0F33',
    },
  },
  {
    id: 16,
    start: 2070,
    end: 2190,
    duration: 120,
    phase: 'abyss',
    subtitle:
      'برای تعمیر هر کدوم، باید کابل رو از عمق چند کیلومتری بکشن بالا',
    pillBadge: {
      text: 'بالا کشیدن از کف اقیانوس',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 17,
    start: 2190,
    end: 2370,
    duration: 180,
    phase: 'abyss',
    subtitle:
      'و تارهای شیشه‌ایش رو که از موی سر باریک‌ترن، زیر میکروسکوپ به هم جوش بدن.',
    pillBadge: {
      text: 'جوش لیزری تارهای شیشه‌ای',
      accentColor: '#FDE047',
      textColor: '#241B00',
    },
  },
  {
    id: 18,
    start: 2370,
    end: 2550,
    duration: 180,
    phase: 'abyss',
    subtitle:
      'درست کردن همه‌شون ماه‌ها طول می‌کشه... و دنیا عملاً برمی‌گرده به چهل سال پیش!',
    pillBadge: {
      text: 'ماه‌ها قطعی · ۴۰ سال عقب‌گرد',
      accentColor: '#F87171',
      textColor: '#2B0707',
    },
  },
  {
    id: 19,
    start: 2550,
    end: 2700,
    duration: 150,
    phase: 'punchline',
    subtitle: 'ولی خب، یه خوبی هم داره؛ بالاخره بعد از سال‌ها',
    pillBadge: {
      text: 'یه نکته‌ی مثبت!',
      accentColor: '#5EEAD4',
      textColor: '#042F2E',
    },
  },
  {
    id: 20,
    start: 2700,
    end: 2835,
    duration: 135,
    phase: 'punchline',
    subtitle:
      'مجبور می‌شی گوشی رو بذاری کنار و با آدم‌های توی خونه حرف بزنی!',
    pillBadge: {
      text: 'گفت‌وگوی واقعی',
      accentColor: '#FDE68A',
      textColor: '#2B1B00',
    },
  },
] as const;

export const getActiveBeat = (frame: number): BeatTiming | null => {
  for (let i = 0; i < BEATS.length; i++) {
    const beat = BEATS[i];
    if (frame >= beat.start && frame < beat.end) {
      return beat;
    }
  }
  return BEATS[BEATS.length - 1] ?? null;
};

/**
 * 5 Persistent Timeline Nodes in Top 22% Header
 */
export interface TimelineNodeSpec {
  id: string;
  label: string;
  triggerFrame: number;
  accentColor: string;
}

export const TIMELINE_NODES: readonly TimelineNodeSpec[] = [
  { id: 'sec-1', label: 'ثانیه ۱', triggerFrame: 210, accentColor: '#38BDF8' },
  { id: 'min-1', label: 'دقیقه ۱', triggerFrame: 570, accentColor: '#C084FC' },
  { id: 'hr-1', label: 'ساعت ۱', triggerFrame: 1020, accentColor: '#FB7185' },
  { id: 'day-1', label: 'روز ۱', triggerFrame: 1590, accentColor: '#60A5FA' },
  { id: 'wk-1', label: 'هفته ۱', triggerFrame: 2070, accentColor: '#2DD4BF' },
] as const;

/**
 * Smooth background color transition keyframes for Remotion's interpolateColors()
 * Transition duration around each boundary = 24 frames (0.8s)
 */
export const BG_PHASE_COLORS = {
  hook: '#0F172A',      // 0 - 210f: Deep Space Navy
  ocean: '#0284C7',     // 210 - 570f: Ocean Cyan
  satellite: '#4C1D95', // 570 - 1020f: Deep Purple
  economy: '#BE123C',   // 1020 - 1590f: Warning Crimson
  abyss: '#0B1120',     // 1590 - 2550f: Abyss Blue
  punchline: '#0F766E', // 2550 - 2835f: Warm Teal
} as const;

export const BG_COLOR_INPUT_RANGE = [
  0,
  196,
  222,
  556,
  582,
  1006,
  1032,
  1576,
  1602,
  2548,
  2551,
  2835,
];

export const BG_COLOR_OUTPUT_RANGE = [
  BG_PHASE_COLORS.hook,
  BG_PHASE_COLORS.hook,
  BG_PHASE_COLORS.ocean,
  BG_PHASE_COLORS.ocean,
  BG_PHASE_COLORS.satellite,
  BG_PHASE_COLORS.satellite,
  BG_PHASE_COLORS.economy,
  BG_PHASE_COLORS.economy,
  BG_PHASE_COLORS.abyss,
  BG_PHASE_COLORS.abyss,
  BG_PHASE_COLORS.punchline,
  BG_PHASE_COLORS.punchline,
];

/**
 * Fixed 3-zone vertical layout coordinates (1080 x 1920)
 */
export const LAYOUT_ZONES = {
  topHeight: Math.round(HEIGHT * 0.22),    // 422px (0 .. 422)
  middleTop: Math.round(HEIGHT * 0.22),    // 422px
  middleHeight: Math.round(HEIGHT * 0.56), // 1075px (422 .. 1497)
  bottomHeight: HEIGHT - Math.round(HEIGHT * 0.22) - Math.round(HEIGHT * 0.56), // 423px (1497 .. 1920)
} as const;

/**
 * Audio assets mapped to local narration + existing shared SFX / BGM directory
 */
export const AUDIO_ASSETS = {
  narration: narrationAudio,
  bgm: BGM.curiousCircuits,
} as const;

export const BGM_SETTINGS = {
  mainVolume: 0.14,
  hardCutFrame: 2545,
  resumeFrame: 2565,
  resumeVolume: 0.1,
  fadeInFrames: 24,
  fadeOutFrames: 30,
} as const;

/**
 * SFX cues mapped to closest existing files in src/assets/audio/sfx
 * Missing dedicated files (currently mapped with tuned pitch/volume):
 * - cut.mp3 -> SFX.alert (high crisp snip)
 * - error.mp3 -> SFX.alert
 * - splash.mp3 -> SFX.whoosh (low pitched plunge)
 * - boom.mp3 -> SFX.alert (deep low impact)
 * - sonar.mp3 -> SFX.ding (deep resonant ping)
 * - weld.mp3 -> SFX.ding (high electric arc)
 */
export const SFX_CUES: SfxCue[] = [
  {
    id: 'cut-cable',
    src: SFX.alert,
    from: 45,
    volume: 0.34,
    playbackRate: 1.55,
    durationInFrames: 45,
  },
  {
    id: 'error-phone-lock',
    src: SFX.alert,
    from: 210,
    volume: 0.28,
    playbackRate: 0.92,
    durationInFrames: 60,
  },
  {
    id: 'error-satellite-x',
    src: SFX.alert,
    from: 330,
    volume: 0.3,
    playbackRate: 1.0,
    durationInFrames: 60,
  },
  {
    id: 'splash-underwater',
    src: SFX.whoosh,
    from: 390,
    volume: 0.34,
    playbackRate: 0.72,
    durationInFrames: 75,
  },
  {
    id: 'whoosh-minute1',
    src: SFX.whoosh,
    from: 570,
    volume: 0.28,
    playbackRate: 1.05,
    durationInFrames: 65,
  },
  {
    id: 'boom-ten-trillion',
    src: SFX.alert,
    from: 1200,
    volume: 0.36,
    playbackRate: 0.55,
    durationInFrames: 75,
  },
  {
    id: 'boom-markets-halt',
    src: SFX.alert,
    from: 1350,
    volume: 0.36,
    playbackRate: 0.52,
    durationInFrames: 75,
  },
  {
    id: 'sonar-day1-abyss',
    src: SFX.ding,
    from: 1590,
    volume: 0.3,
    playbackRate: 0.78,
    durationInFrames: 90,
  },
  {
    id: 'weld-microscope-fiber',
    src: SFX.ding,
    from: 2220,
    volume: 0.28,
    playbackRate: 1.48,
    durationInFrames: 75,
  },
  {
    id: 'pop-punchline-setup',
    src: SFX.pop,
    from: 2550,
    volume: 0.32,
    playbackRate: 1.04,
    durationInFrames: 45,
  },
  {
    id: 'pop-punchline-payoff',
    src: SFX.pop,
    from: 2700,
    volume: 0.34,
    playbackRate: 1.12,
    durationInFrames: 45,
  },
];
