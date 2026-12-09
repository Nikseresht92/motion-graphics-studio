import { BGM, SFX } from '../../assets/audio';
import { BgmDuckWindow, SfxCue } from '../../engine';
import voiceover from '../reel-gps/voiceover.wav';

export const VOICEOVER_RATE = 1.15;
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const PAGE_HANDLE = '@pixlod.ir';

/**
 * Exact frame conversion matching original ReelGPS voiceover timing (1.15x @ 30fps)
 */
export const secToFrame = (originalSeconds: number): number =>
  Math.round((originalSeconds / VOICEOVER_RATE) * FPS);

/**
 * 20 distinct Kurzgesagt scene beats synced frame-for-frame to the existing 118.5s narration
 */
export const RAW_CUES = {
  // Act 1: Hook (0.0s - 13.0s)
  scene1Start: 0.0,     // Desert night road + airplane mode + no signal
  s1AirplaneOn: 1.76,   // f=46 (matches original s1 + 46)
  s1OfflineCross: 3.68, // f=96 (matches original s1 + 96)
  scene2Start: 4.4,     // Macro glowing blue GPS dot on offline phone
  scene3Start: 9.5,     // Cosmic "How?" question burst (f=248, near s1 + 252)

  // Act 2: Myth vs. Truth (13.0s - 28.0s)
  scene4Start: 13.0,    // Myth: phone beaming uplink "Where am I?" to space
  scene5Start: 18.83,   // f=491 (exact match original s2 + 152): Red X myth bust!
  scene6Start: 20.89,   // f=545 (aligned right after s2 + 198): Passive listening cone!

  // Act 3: Orbit, Atomic Clocks & Lightning Analogy (28.0s - 61.0s)
  scene7Start: 28.0,    // 20,000 km satellite constellation orbiting Earth
  scene8Start: 33.92,   // f=885 (exact match original s3 + 155): Atomic clock inside satellite
  scene9Start: 40.44,   // f=1055: Light-speed radio packet & 0.067s delay stopwatch
  scene10Start: 48.0,   // f=1252 (exact match original lightningStart): Thundercloud flash + stopwatch
  s10BoltStrike: 48.92, // f=1276 (exact match original s3Lightning + 24)
  scene11Start: 54.5,   // f=1422 (near original s3Lightning + 160): Soundwave -> distance formula

  // Act 4: 4-Satellite Trilateration (61.0s - 88.0s)
  scene12Start: 61.0,   // f=1591: Sat 1 -> giant circle + wandering dot
  scene13Start: 67.0,   // f=1748: Sat 2 -> narrowed to 2 candidate points
  scene14Start: 72.0,   // f=1878: Sat 3 -> exact lock on your footsteps!
  s14LockImpact: 73.3,  // f=1912 (exact match original sat3 + 34)
  scene15Start: 79.0,   // f=2061: Sat 4 -> clock sync ±180m -> ±3m + 3D altitude
  s15PrecisionOk: 80.46,// f=2099 (exact match original sat4 + 38)

  // Act 5: GPS Coordinates vs. Internet Map Layer (88.0s - 108.0s)
  scene16Start: 88.0,   // f=2296: Raw GPS numeric lat/lon slab
  scene17Start: 95.48,  // f=2491 (exact match original s5 + 195): Exploded internet street map layer
  scene18Start: 101.24, // f=2641 (exact match original s5 + 345): Offline map snap + no SIM route

  // Act 6: Cosmic Outro & CTA (108.0s - 118.5s)
  scene19Start: 108.0,  // f=2817: "You are still connected to space!" cosmic pull-out
  scene20Start: 113.1,  // f=2950: Comment question + @pixlod.ir astronaut bird CTA

  videoEnd: 118.5,      // f=3091 (exact match original ReelGPS duration!)
} as const;

export const CUES = {
  scene1Start: secToFrame(RAW_CUES.scene1Start),
  s1AirplaneOn: secToFrame(RAW_CUES.s1AirplaneOn),
  s1OfflineCross: secToFrame(RAW_CUES.s1OfflineCross),
  scene2Start: secToFrame(RAW_CUES.scene2Start),
  scene3Start: secToFrame(RAW_CUES.scene3Start),
  scene4Start: secToFrame(RAW_CUES.scene4Start),
  scene5Start: secToFrame(RAW_CUES.scene5Start),
  scene6Start: secToFrame(RAW_CUES.scene6Start),
  scene7Start: secToFrame(RAW_CUES.scene7Start),
  scene8Start: secToFrame(RAW_CUES.scene8Start),
  scene9Start: secToFrame(RAW_CUES.scene9Start),
  scene10Start: secToFrame(RAW_CUES.scene10Start),
  s10BoltStrike: secToFrame(RAW_CUES.s10BoltStrike),
  scene11Start: secToFrame(RAW_CUES.scene11Start),
  scene12Start: secToFrame(RAW_CUES.scene12Start),
  scene13Start: secToFrame(RAW_CUES.scene13Start),
  scene14Start: secToFrame(RAW_CUES.scene14Start),
  s14LockImpact: secToFrame(RAW_CUES.s14LockImpact),
  scene15Start: secToFrame(RAW_CUES.scene15Start),
  s15PrecisionOk: secToFrame(RAW_CUES.s15PrecisionOk),
  scene16Start: secToFrame(RAW_CUES.scene16Start),
  scene17Start: secToFrame(RAW_CUES.scene17Start),
  scene18Start: secToFrame(RAW_CUES.scene18Start),
  scene19Start: secToFrame(RAW_CUES.scene19Start),
  scene20Start: secToFrame(RAW_CUES.scene20Start),
  videoEnd: secToFrame(RAW_CUES.videoEnd),
} as const;

export const TOTAL_DURATION_FRAMES = CUES.videoEnd; // 3091f

export const VIDEO_CONFIG = {
  id: 'ReelGPSV2',
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export const toPersianDigits = (input: string | number): string => {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
};

export interface SceneBeatSpec {
  id: number;
  start: number;
  end: number;
  duration: number;
  caption: string;
  subCaption?: string;
  hideCaption?: boolean;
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
    caption: 'وسط جاده یا روی حالت هواپیما، نه آنتن داری نه اینترنت!',
    pillBadge: {
      text: 'جاده بی‌آنتن · حالت هواپیما',
      accentColor: '#F59E0B',
      textColor: '#1E103C',
    },
  },
  {
    id: 2,
    start: CUES.scene2Start,
    end: CUES.scene3Start,
    duration: CUES.scene3Start - CUES.scene2Start,
    caption: 'اما اون نقطه آبی روی نقشه هنوز دقیقاً می‌دونه کجایی!',
    pillBadge: {
      text: 'نقطه آبی · موقعیت زنده',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 3,
    start: CUES.scene3Start,
    end: CUES.scene4Start,
    duration: CUES.scene4Start - CUES.scene3Start,
    caption: 'چطوری بدون آنتن و اینترنت مکان تو رو پیدا می‌کنه؟',
    pillBadge: {
      text: 'معمای علمی · چطوری؟',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 4,
    start: CUES.scene4Start,
    end: CUES.scene5Start,
    duration: CUES.scene5Start - CUES.scene4Start,
    caption: 'خیلی‌ها فکر می‌کنن گوشی یه سیگنال می‌فرسته به فضا...',
    pillBadge: {
      text: 'باور اشتباه · ارسال سیگنال',
      accentColor: '#FB7185',
      textColor: '#2E0511',
    },
  },
  {
    id: 5,
    start: CUES.scene5Start,
    end: CUES.scene6Start,
    duration: CUES.scene6Start - CUES.scene5Start,
    caption: 'اما اصلاً این‌جوری نیست!',
    pillBadge: {
      text: 'توقف · باور غلط!',
      accentColor: '#FF4D6D',
    },
  },
  {
    id: 6,
    start: CUES.scene6Start,
    end: CUES.scene7Start,
    duration: CUES.scene7Start - CUES.scene6Start,
    caption: 'گوشی توی سیستم GPS هیچی نمی‌فرسته؛ فقط گوش می‌ده!',
    pillBadge: {
      text: 'واقعیت · گیرنده یک‌طرفه',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 7,
    start: CUES.scene7Start,
    end: CUES.scene8Start,
    duration: CUES.scene8Start - CUES.scene7Start,
    caption: 'حدود ۲۰٬۰۰۰ کیلومتر بالای سرمون، ده‌ها ماهواره دور زمین می‌چرخن',
    pillBadge: {
      text: 'مدار فضایی · ۲۰٬۰۰۰ کیلومتر',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 8,
    start: CUES.scene8Start,
    end: CUES.scene9Start,
    duration: CUES.scene9Start - CUES.scene8Start,
    caption: 'هر ماهواره ساعت اتمی داره و مداوم زمان و مکانش رو پخش می‌کنه',
    pillBadge: {
      text: 'ساعت اتمی · پخش پیوسته',
      accentColor: '#2DD4BF',
      textColor: '#042622',
    },
  },
  {
    id: 9,
    start: CUES.scene9Start,
    end: CUES.scene10Start,
    duration: CUES.scene10Start - CUES.scene9Start,
    caption: 'گوشی اختلاف زمان ارسال و دریافت پیام رو حساب می‌کنه',
    pillBadge: {
      text: 'محاسبه تاخیر · سرعت نور',
      accentColor: '#F59E0B',
      textColor: '#1E103C',
    },
  },
  {
    id: 10,
    start: CUES.scene10Start,
    end: CUES.scene11Start,
    duration: CUES.scene11Start - CUES.scene10Start,
    caption: 'دقیقاً مثل رعدوبرق؛ اول نورش رو می‌بینی، بعد صداش می‌رسه',
    pillBadge: {
      text: 'مثال ساده · نور و صدا',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 11,
    start: CUES.scene11Start,
    end: CUES.scene12Start,
    duration: CUES.scene12Start - CUES.scene11Start,
    caption: 'از همین تاخیر کوچک، فاصله دقیق تا ماهواره محاسبه می‌شه',
    pillBadge: {
      text: 'فرمول فاصله · زمان = مسافت',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 12,
    start: CUES.scene12Start,
    end: CUES.scene13Start,
    duration: CUES.scene13Start - CUES.scene12Start,
    caption: 'با یک ماهواره، فقط می‌دونی یه جایی روی یه دایره بزرگی',
    pillBadge: {
      text: 'ماهواره ۱ · یک دایره بزرگ',
      accentColor: '#F59E0B',
      textColor: '#1E103C',
    },
  },
  {
    id: 13,
    start: CUES.scene13Start,
    end: CUES.scene14Start,
    duration: CUES.scene14Start - CUES.scene13Start,
    caption: 'ماهواره دوم که اضافه می‌شه، محدود می‌شی به فقط دو نقطه',
    pillBadge: {
      text: 'ماهواره ۲ · فقط دو نقطه',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 14,
    start: CUES.scene14Start,
    end: CUES.scene15Start,
    duration: CUES.scene15Start - CUES.scene14Start,
    caption: 'با ماهواره سوم، فقط یک نقطه می‌مونه؛ دقیقاً جای پای تو!',
    pillBadge: {
      text: 'ماهواره ۳ · قفل دقیق مکان',
      accentColor: '#2DD4BF',
      textColor: '#042622',
    },
  },
  {
    id: 15,
    start: CUES.scene15Start,
    end: CUES.scene16Start,
    duration: CUES.scene16Start - CUES.scene15Start,
    caption: 'ماهواره چهارم خطای ساعت گوشی و ارتفاعت رو دقیق می‌کنه',
    pillBadge: {
      text: 'ماهواره ۴ · دقت ±۳ متر و ارتفاع',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 16,
    start: CUES.scene16Start,
    end: CUES.scene17Start,
    duration: CUES.scene17Start - CUES.scene16Start,
    caption: 'پس چرا بدون اینترنت نقشه باز نمی‌شه؟ GPS فقط عدد می‌ده!',
    pillBadge: {
      text: 'مختصات خام · فقط عدد',
      accentColor: '#C084FC',
      textColor: '#1E103C',
    },
  },
  {
    id: 17,
    start: CUES.scene17Start,
    end: CUES.scene18Start,
    duration: CUES.scene18Start - CUES.scene17Start,
    caption: 'اینترنت فقط برای اینه که عکس خیابون‌ها و اسم کوچه‌ها بیاد بالا',
    pillBadge: {
      text: 'لایه نقشه · خیابان‌ها با اینترنت',
      accentColor: '#38BDF8',
      textColor: '#041E30',
    },
  },
  {
    id: 18,
    start: CUES.scene18Start,
    end: CUES.scene19Start,
    duration: CUES.scene19Start - CUES.scene18Start,
    caption: 'اگه نقشه رو آفلاین ذخیره کنی، بدون سیم‌کارت هم مسیرت روشنه!',
    pillBadge: {
      text: 'مسیریابی آفلاین · بدون سیم‌کارت',
      accentColor: '#34D399',
      textColor: '#04261C',
    },
  },
  {
    id: 19,
    start: CUES.scene19Start,
    end: CUES.scene20Start,
    duration: CUES.scene20Start - CUES.scene19Start,
    caption: 'پس هر وقت یه جای بی‌آنتن بودی، یادت باشه هنوز به فضا وصلی!',
    pillBadge: {
      text: 'ارتباط فضایی · همیشه برقرار',
      accentColor: '#FACC15',
      textColor: '#261700',
    },
  },
  {
    id: 20,
    start: CUES.scene20Start,
    end: CUES.videoEnd,
    duration: CUES.videoEnd - CUES.scene20Start,
    caption: '',
    hideCaption: true,
    pillBadge: {
      text: 'تجربه‌ات رو توی کامنت بنویس',
      accentColor: '#FACC15',
      textColor: '#1E103C',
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
 * 5 Minimalist Chapter Progress Dots in Top Flat Ribbon
 */
export interface ProgressNodeSpec {
  id: string;
  triggerFrame: number;
  accentColor: string;
}

export const PROGRESS_NODES: readonly ProgressNodeSpec[] = [
  { id: 'n1', triggerFrame: CUES.scene1Start, accentColor: '#F59E0B' },
  { id: 'n2', triggerFrame: CUES.scene4Start, accentColor: '#FB7185' },
  { id: 'n3', triggerFrame: CUES.scene7Start, accentColor: '#38BDF8' },
  { id: 'n4', triggerFrame: CUES.scene12Start, accentColor: '#2DD4BF' },
  { id: 'n5', triggerFrame: CUES.scene16Start, accentColor: '#C084FC' },
] as const;

/**
 * Rich Hue-Shifted Kurzgesagt Background Palette across all 20 scenes
 */
export const BG_PHASE_COLORS = {
  desert: '#14123D',     // Midnight Desert Indigo
  dot: '#0C2D57',        // Deep GPS Cerulean
  how: '#22135E',        // Cosmic Question Violet
  myth: '#9F1239',       // Dramatic Ruby Crimson
  bust: '#7F1D1D',       // Alert Crimson Punch
  listen: '#181856',     // Harmonic Royal Indigo
  orbit: '#0A1E46',      // Deep Orbital Navy
  atomic: '#0B4B57',     // Atomic Cyan-Teal
  delay: '#1B1A5C',      // Light-Speed Indigo
  storm: '#261759',      // Thundercloud Plum-Indigo
  formula: '#093B5E',    // Precision Formula Blue
  trilat1: '#0A2F4F',    // Radar Deep Ocean
  trilat2: '#0B3A5E',    // Radar Cobalt
  trilat3: '#094D54',    // Target Lock Teal
  trilat4: '#065F46',    // Precision Emerald
  rawCoords: '#2A1864',  // Isometric Raw Violet
  mapLayer: '#0C4A6E',   // City Map Cerulean
  offline: '#065F46',    // Offline Route Emerald
  spaceLink: '#12124A',  // Grand Cosmic Indigo
  cta: '#0D4B59',        // Warm Scientific Teal Finale
} as const;

const SCENE_BG_PAIRS: readonly [number, string][] = [
  [CUES.scene1Start, BG_PHASE_COLORS.desert],
  [CUES.scene2Start, BG_PHASE_COLORS.dot],
  [CUES.scene3Start, BG_PHASE_COLORS.how],
  [CUES.scene4Start, BG_PHASE_COLORS.myth],
  [CUES.scene5Start, BG_PHASE_COLORS.bust],
  [CUES.scene6Start, BG_PHASE_COLORS.listen],
  [CUES.scene7Start, BG_PHASE_COLORS.orbit],
  [CUES.scene8Start, BG_PHASE_COLORS.atomic],
  [CUES.scene9Start, BG_PHASE_COLORS.delay],
  [CUES.scene10Start, BG_PHASE_COLORS.storm],
  [CUES.scene11Start, BG_PHASE_COLORS.formula],
  [CUES.scene12Start, BG_PHASE_COLORS.trilat1],
  [CUES.scene13Start, BG_PHASE_COLORS.trilat2],
  [CUES.scene14Start, BG_PHASE_COLORS.trilat3],
  [CUES.scene15Start, BG_PHASE_COLORS.trilat4],
  [CUES.scene16Start, BG_PHASE_COLORS.rawCoords],
  [CUES.scene17Start, BG_PHASE_COLORS.mapLayer],
  [CUES.scene18Start, BG_PHASE_COLORS.offline],
  [CUES.scene19Start, BG_PHASE_COLORS.spaceLink],
  [CUES.scene20Start, BG_PHASE_COLORS.cta],
];

const buildBgRanges = (): { input: number[]; output: string[] } => {
  const input: number[] = [0];
  const output: string[] = [SCENE_BG_PAIRS[0][1]];

  for (let i = 1; i < SCENE_BG_PAIRS.length; i++) {
    const cut = SCENE_BG_PAIRS[i][0];
    const prevColor = SCENE_BG_PAIRS[i - 1][1];
    const nextColor = SCENE_BG_PAIRS[i][1];
    input.push(cut - 8, cut + 8);
    output.push(prevColor, nextColor);
  }

  input.push(TOTAL_DURATION_FRAMES);
  output.push(SCENE_BG_PAIRS[SCENE_BG_PAIRS.length - 1][1]);
  return { input, output };
};

const BG_RANGES = buildBgRanges();
export const BG_COLOR_INPUT_RANGE = BG_RANGES.input;
export const BG_COLOR_OUTPUT_RANGE = BG_RANGES.output;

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
    to: CUES.scene4Start,
    level: 0.44,
    rampFrames: 12,
  },
  {
    from: CUES.scene8Start,
    to: CUES.scene12Start,
    level: 0.38,
    rampFrames: 14,
  },
  {
    from: CUES.scene16Start,
    to: CUES.scene20Start,
    level: 0.38,
    rampFrames: 14,
  },
];

/**
 * 28 tuned SFX cues synced precisely to all 20 Kurzgesagt GPS scenes
 */
export const SFX_CUES: SfxCue[] = [
  // Act 1: Hook (Scenes 1-3)
  { id: 'gps2-s1-airplane', src: SFX.pop, from: CUES.s1AirplaneOn, volume: 0.22, playbackRate: 1.02 },
  { id: 'gps2-s1-offline', src: SFX.alert, from: CUES.s1OfflineCross, volume: 0.16, playbackRate: 0.96 },
  { id: 'gps2-s2-zoom', src: SFX.whoosh, from: CUES.scene2Start, volume: 0.18, playbackRate: 1.1 },
  { id: 'gps2-s2-ping', src: SFX.ding, from: CUES.scene2Start + 22, volume: 0.16, playbackRate: 1.2 },
  { id: 'gps2-s3-how', src: SFX.whoosh, from: CUES.scene3Start, volume: 0.24, playbackRate: 1.05 },

  // Act 2: Myth vs. Truth (Scenes 4-6)
  { id: 'gps2-s4-in', src: SFX.whoosh, from: CUES.scene4Start, volume: 0.18, playbackRate: 0.96 },
  { id: 'gps2-s5-bust', src: SFX.alert, from: CUES.scene5Start, volume: 0.25, playbackRate: 0.92 },
  { id: 'gps2-s6-beam', src: SFX.whoosh, from: CUES.scene6Start, volume: 0.2, playbackRate: 1.08 },
  { id: 'gps2-s6-listen', src: SFX.ding, from: CUES.scene6Start + 18, volume: 0.18, playbackRate: 1.15 },

  // Act 3: Orbit, Atomic Clock, Delay & Lightning (Scenes 7-11)
  { id: 'gps2-s7-orbit', src: SFX.whoosh, from: CUES.scene7Start, volume: 0.2, playbackRate: 0.94 },
  { id: 'gps2-s8-atomic', src: SFX.pop, from: CUES.scene8Start, volume: 0.22, playbackRate: 1.16 },
  { id: 'gps2-s8-tick', src: SFX.ding, from: CUES.scene8Start + 36, volume: 0.15, playbackRate: 1.32 },
  { id: 'gps2-s9-packet', src: SFX.whoosh, from: CUES.scene9Start, volume: 0.2, playbackRate: 1.24 },
  { id: 'gps2-s9-delay', src: SFX.pop, from: CUES.scene9Start + 58, volume: 0.18, playbackRate: 1.08 },
  { id: 'gps2-s10-dive', src: SFX.whoosh, from: CUES.scene10Start, volume: 0.22, playbackRate: 0.9 },
  { id: 'gps2-s10-bolt', src: SFX.alert, from: CUES.s10BoltStrike, volume: 0.24, playbackRate: 1.12 },
  { id: 'gps2-s11-dist', src: SFX.ding, from: CUES.scene11Start, volume: 0.22, playbackRate: 1.08 },

  // Act 4: 4-Satellite Trilateration (Scenes 12-15)
  { id: 'gps2-s12-sat1', src: SFX.pop, from: CUES.scene12Start + 4, volume: 0.2, playbackRate: 0.96 },
  { id: 'gps2-s13-sat2', src: SFX.pop, from: CUES.scene13Start, volume: 0.22, playbackRate: 1.06 },
  { id: 'gps2-s14-sat3', src: SFX.pop, from: CUES.scene14Start, volume: 0.22, playbackRate: 1.16 },
  { id: 'gps2-s14-lock', src: SFX.ding, from: CUES.s14LockImpact, volume: 0.26, playbackRate: 1.18 },
  { id: 'gps2-s15-sat4', src: SFX.pop, from: CUES.scene15Start, volume: 0.2, playbackRate: 1.22 },
  { id: 'gps2-s15-precision', src: SFX.ding, from: CUES.s15PrecisionOk, volume: 0.24, playbackRate: 1.26 },

  // Act 5: Raw Coords vs Map Layer vs Offline (Scenes 16-18)
  { id: 'gps2-s16-in', src: SFX.whoosh, from: CUES.scene16Start, volume: 0.18, playbackRate: 1.0 },
  { id: 'gps2-s17-layer', src: SFX.whoosh, from: CUES.scene17Start, volume: 0.2, playbackRate: 1.12 },
  { id: 'gps2-s18-snap', src: SFX.pop, from: CUES.scene18Start + 8, volume: 0.22, playbackRate: 0.94 },
  { id: 'gps2-s18-ok', src: SFX.ding, from: CUES.scene18Start + 24, volume: 0.22, playbackRate: 1.15 },

  // Act 6: Cosmic Outro & CTA (Scenes 19-20)
  { id: 'gps2-s19-space', src: SFX.whoosh, from: CUES.scene19Start, volume: 0.2, playbackRate: 0.94 },
  { id: 'gps2-s20-cta', src: SFX.ding, from: CUES.scene20Start + 8, volume: 0.22, playbackRate: 1.1 },
];
