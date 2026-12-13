export const FPS = 30;
export const NARRATION_END_FRAME = 1470; // 49.0s narration
export const HOLD_FRAMES = 30; // 1.0s visual hold for CTA
export const TOTAL_DURATION_FRAMES = NARRATION_END_FRAME + HOLD_FRAMES; // 1500 frames (50.0s)

/**
 * Global fine-tune offset (in frames, positive = delay captions slightly) to lock
 * subtitle sync to your final recorded `voiceover.wav` cadence without touching scenes.
 */
export const NARRATION_SYNC_OFFSET_FRAMES = 0;

export const VIDEO_CONFIG = {
  id: 'ReelAncR50i',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * Instagram Reels Safe Zone (strictly Y: 260..1480, X: 80..1000)
 * - Visual stage lane: Y 260..1340 (height 1080)
 * - Broadcast subtitle lane: Y 1352..1476 (height 124)
 */
export const ANC_SAFE_ZONE = {
  top: 260,
  bottom: 440, // 1920 - 1480 = 440
  left: 80,
  right: 80, // 1080 - 1000 = 80
  width: 920,
  height: 1220,
  stageHeight: 1080,
  subtitleTop: 1352,
  subtitleHeight: 124,
  centerX: 540,
  centerY: 800,
} as const;

/**
 * Minimalist Dark Tech Explainer Palette (The Verge / Zack D. Films aesthetic)
 */
export const ANC_THEME = {
  bg: '#0B0F17',
  bgDeep: '#070A10',
  gridLine: 'rgba(255,255,255,0.03)',
  noiseRed: '#FF4D5A',
  noiseRedSoft: 'rgba(255,77,90,0.22)',
  antiMint: '#2EE6A6',
  antiMintSoft: 'rgba(46,230,166,0.2)',
  spikeYellow: '#FFC857',
  spikeYellowSoft: 'rgba(255,200,87,0.22)',
  textPrimary: '#F8FAFC',
  textMuted: '#94A3B8',
  cardSurface: '#141C2B',
  cardBorder: 'rgba(255,255,255,0.08)',
  cardSurfaceGlass: 'rgba(20,28,43,0.88)',
  fontFamily: "'Vazirmatn', system-ui, -apple-system, 'Segoe UI', sans-serif",
  monoFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace",
} as const;

export interface SceneWindowSpec {
  readonly id: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly end: number;
}

const win = (id: string, from: number, end: number): SceneWindowSpec => ({
  id,
  from,
  durationInFrames: end - from,
  end,
});

/**
 * Locked 30fps frame timeline synced to the 49s narration + 1s CTA hold (1500f total).
 */
export const TIMELINE = {
  scene1: win('scene1', 0, 150),
  s1A: win('1A', 0, 90),
  s1B: win('1B', 90, 150),

  scene2: win('scene2', 150, 390),
  s2A: win('2A', 150, 270),
  s2B: win('2B', 270, 300),
  s2C: win('2C', 300, 390),

  scene3: win('scene3', 390, 690),
  s3A: win('3A', 390, 540),
  s3B: win('3B', 540, 600),
  s3C: win('3C', 600, 690),

  scene4: win('scene4', 690, 930),
  s4A: win('4A', 690, 810),
  s4B: win('4B', 810, 930),

  scene5: win('scene5', 930, 1260),
  s5A: win('5A', 930, 1110),
  s5B: win('5B', 1110, 1170),
  s5C: win('5C', 1170, 1260),

  scene6: win('scene6', 1260, 1500),
  s6A: win('6A', 1260, 1410),
  s6B: win('6B', 1410, 1500),
} as const;

export const KEY_FRAMES = {
  s1HighlightWord: 55,
  s1Collide: 132,
  s2DspPulse: 273,
  s2FlipEnd: 285,
  s2CancelComplete: 375,
  s3CounterLock: 480,
  s4SpikeJump: 725,
  s4MintDelayFrames: 8,
  s4TouchRipple: 860,
  s5ProductReveal: 1015,
  s6PhoneSlide: 1320,
  s6CommentEnterEnd: 1420,
  s6TypeStart: 1420,
  s6TypeEnd: 1432,
  s6SendPulse: 1436,
} as const;

export type AncCaptionAccent = 'red' | 'mint' | 'yellow';

export interface AncCaptionBeat {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly highlight?: string;
  readonly accent: AncCaptionAccent;
}

/**
 * Exact recorded Persian narration synced 1:1 to the locked 0..1470 frame timeline
 * (leaves frames 1470..1500 clean for the 1s CTA visual hold).
 */
export const NARRATION_CAPTION_BEATS: readonly AncCaptionBeat[] = [
  // Scene 1 (0..150)
  {
    id: 'c1a',
    start: 0,
    end: 90,
    text: 'باورت می‌شه هندزفری با خودِ صدا،',
    highlight: 'صدا',
    accent: 'red',
  },
  {
    id: 'c1b',
    start: 90,
    end: 150,
    text: 'شلوغیِ اطرافت رو ساکت می‌کنه؟',
    highlight: 'ساکت می‌کنه؟',
    accent: 'mint',
  },

  // Scene 2 (150..390)
  {
    id: 'c2a',
    start: 150,
    end: 270,
    text: 'میکروفون‌های ریزش صدای کولر یا خیابون رو می‌گیرن',
    highlight: 'صدای کولر یا خیابون',
    accent: 'red',
  },
  {
    id: 'c2b',
    start: 270,
    end: 300,
    text: 'و دقیقاً برعکسش رو می‌سازن؛',
    highlight: 'دقیقاً برعکسش',
    accent: 'mint',
  },
  {
    id: 'c2c',
    start: 300,
    end: 390,
    text: 'این دو تا به هم می‌خورن و محو می‌شن!',
    highlight: 'محو می‌شن!',
    accent: 'mint',
  },

  // Scene 3 (390..690)
  {
    id: 'c3a1',
    start: 390,
    end: 450,
    text: 'عجیب‌تر اینکه کلِ این کار',
    highlight: 'کلِ این کار',
    accent: 'mint',
  },
  {
    id: 'c3a2',
    start: 450,
    end: 540,
    text: 'فقط توی ۱۵ میلیونمِ ثانیه انجام می‌شه؛',
    highlight: '۱۵ میلیونمِ ثانیه',
    accent: 'mint',
  },
  {
    id: 'c3b',
    start: 540,
    end: 600,
    text: 'هزاران برابر سریع‌تر از یه چشم به هم زدن،',
    highlight: 'چشم به هم زدن',
    accent: 'mint',
  },
  {
    id: 'c3c',
    start: 600,
    end: 690,
    text: 'قبل از اینکه صدا به گوشت برسه!',
    highlight: 'قبل از اینکه صدا به گوشت برسه!',
    accent: 'mint',
  },

  // Scene 4 (690..930)
  {
    id: 'c4a1',
    start: 690,
    end: 750,
    text: 'البته اگه کسی یهو صدات بزنه،',
    highlight: 'یهو صدات بزنه',
    accent: 'yellow',
  },
  {
    id: 'c4a2',
    start: 750,
    end: 810,
    text: 'فرصت نمی‌کنه کامل حذفش کنه و می‌شنوی؛',
    highlight: 'کامل حذفش کنه',
    accent: 'yellow',
  },
  {
    id: 'c4b',
    start: 810,
    end: 930,
    text: 'هر وقتم بخوای، با یه لمس صدای محیط رو باز می‌کنی.',
    highlight: 'با یه لمس',
    accent: 'yellow',
  },

  // Scene 5 (930..1260)
  {
    id: 'c5a1',
    start: 930,
    end: 1015,
    text: 'خوبیش اینه لازم نیست پولِ مدل‌های گرون رو بدی؛',
    highlight: 'مدل‌های گرون',
    accent: 'red',
  },
  {
    id: 'c5a2',
    start: 1015,
    end: 1110,
    text: 'انکر R50i NC همین سکوت رو می‌سازه،',
    highlight: 'R50i NC',
    accent: 'mint',
  },
  {
    id: 'c5b',
    start: 1110,
    end: 1170,
    text: '۴۵ ساعت شارژ نگه می‌داره',
    highlight: '۴۵ ساعت شارژ',
    accent: 'mint',
  },
  {
    id: 'c5c',
    start: 1170,
    end: 1260,
    text: 'و کیسش هم پایه گوشی می‌شه برای فیلم دیدن!',
    highlight: 'پایه گوشی',
    accent: 'mint',
  },

  // Scene 6 (1260..1470 narration + 1470..1500 clean CTA hold)
  {
    id: 'c6a1',
    start: 1260,
    end: 1320,
    text: 'فقط حواست باشه فیکش زیاده؛',
    highlight: 'فیکش زیاده',
    accent: 'red',
  },
  {
    id: 'c6a2',
    start: 1320,
    end: 1410,
    text: 'نسخه اصلیش به برنامه Soundcore وصل می‌شه.',
    highlight: 'Soundcore',
    accent: 'mint',
  },
  {
    id: 'c6b',
    start: 1410,
    end: 1470,
    text: '«انکر» رو کامنت کن تا قیمت و لینکش برات بیاد.',
    highlight: '«انکر»',
    accent: 'mint',
  },
];

/**
 * Optional external media drop-ins.
 * Drop real files into `public/` and flip the matching boolean flag to `true`
 * to swap the stylized vector fallbacks with real footage / PNGs:
 *   - public/r50i-nc.png      -> Scene 5A / 5B hero earbuds cutout
 *   - public/case-stand.mp4   -> Scene 5C built-in phone stand video
 *   - public/logo.png         -> Scene 6B brand logo hold
 * Narration audio drops directly into:
 *   - src/reels/reel-anc-r50i/voiceover.wav (auto-resolved by Remotion bundler)
 */
export const MEDIA_OVERRIDES = {
  useProductImage: false,
  productImageFile: 'r50i-nc.png',
  useCaseStandVideo: false,
  caseStandVideoFile: 'case-stand.mp4',
  useBrandLogoImage: false,
  brandLogoFile: 'logo.png',
} as const;
