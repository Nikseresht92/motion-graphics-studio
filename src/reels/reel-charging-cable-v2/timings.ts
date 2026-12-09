import { BGM, SFX } from '../../assets/audio';
import alarmClock from '../../assets/images/cc2-sprites/alarm_clock.png';
import batteryCute from '../../assets/images/cc2-sprites/battery_cute.png';
import cableCheap from '../../assets/images/cc2-sprites/cable_cheap.png';
import cablePremium from '../../assets/images/cc2-sprites/cable_premium.png';
import cutCheapPlastic from '../../assets/images/cc2-sprites/cut_cheap_plastic.png';
import cutPureCopper from '../../assets/images/cc2-sprites/cut_pure_copper.png';
import cutThinStrands from '../../assets/images/cc2-sprites/cut_thin_strands.png';
import electronHappy from '../../assets/images/cc2-sprites/electron_happy.png';
import electronHot from '../../assets/images/cc2-sprites/electron_hot.png';
import emarkerChip from '../../assets/images/cc2-sprites/emarker_chip.png';
import flameCloud from '../../assets/images/cc2-sprites/flame_cloud.png';
import goldCoin from '../../assets/images/cc2-sprites/gold_coin.png';
import loosePlug from '../../assets/images/cc2-sprites/loose_plug.png';
import padlockGold from '../../assets/images/cc2-sprites/padlock_gold.png';
import phonePort from '../../assets/images/cc2-sprites/phone_port.png';
import repairWrench from '../../assets/images/cc2-sprites/repair_wrench.png';
import smartphone from '../../assets/images/cc2-sprites/smartphone.png';
import trafficBarrier from '../../assets/images/cc2-sprites/traffic_barrier.png';
import usbcHead from '../../assets/images/cc2-sprites/usbc_head.png';
import wallAdapter from '../../assets/images/cc2-sprites/wall_adapter.png';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import voiceover from './voiceover.wav';

export const FPS = 30;
export const VOICEOVER_RATE = 1;
export const AUDIO_END_FRAME = 72 * FPS; // 01:12 = 2160f
export const TOTAL_DURATION_FRAMES = 73 * FPS; // 01:13 = 2190f (1s breathing hold on CTA)

export const VIDEO_CONFIG = {
  id: 'ReelChargingCableV2',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * 20 Independent Transparent Kurzgesagt PNG Puppets extracted cleanly from 5 chroma-key sprite sheets
 */
export const SPRITES = {
  cableCheap,
  cablePremium,
  wallAdapter,
  smartphone,
  cutCheapPlastic,
  cutThinStrands,
  cutPureCopper,
  usbcHead,
  batteryCute,
  emarkerChip,
  flameCloud,
  padlockGold,
  phonePort,
  loosePlug,
  alarmClock,
  repairWrench,
  electronHappy,
  electronHot,
  goldCoin,
  trafficBarrier,
} as const;

export const CUES = {
  s1Start: 0 * FPS, // 00:00 — 0f
  s2Start: 5 * FPS, // 00:05 — 150f
  s3Start: 8 * FPS, // 00:08 — 240f
  s4Start: 14 * FPS, // 00:14 — 420f
  s5Start: 19 * FPS, // 00:19 — 570f
  s6Start: 22 * FPS, // 00:22 — 660f
  s7Start: 25 * FPS, // 00:25 — 750f
  s8Start: 29 * FPS, // 00:29 — 870f
  s9Start: 33 * FPS, // 00:33 — 990f
  s10Start: 41 * FPS, // 00:41 — 1230f
  s11Start: 49 * FPS, // 00:49 — 1470f
  s12Start: 51 * FPS, // 00:51 — 1530f
  s13Start: 54 * FPS, // 00:54 — 1620f
  s14Start: 61 * FPS, // 01:01 — 1830f
  s15Start: 68 * FPS, // 01:08 — 2040f
  end: TOTAL_DURATION_FRAMES, // 01:13 — 2190f
} as const;

export interface CaptionBeat {
  id: string;
  start: number;
  end: number;
  caption: string;
  hideCaption?: boolean;
}

/**
 * Voice-synced 1-2 line Persian subtitle chunks cleanly split at natural spoken pauses
 * so captions stay crisp, snappy, and strictly inside the Instagram Reels safe zone.
 */
export const CAPTION_BEATS: readonly CaptionBeat[] = [
  { id: 's1a', start: CUES.s1Start, end: CUES.s1Start + 92, caption: 'وقتی یه کابل شارژ ده برابر گرون‌تره،' },
  { id: 's1b', start: CUES.s1Start + 92, end: CUES.s2Start, caption: 'دقیقاً پولِ چیشو میدی؟' },

  { id: 's2', start: CUES.s2Start, end: CUES.s3Start, caption: 'جفتشون که سیم و پلاستیکن!' },

  { id: 's3a', start: CUES.s3Start, end: CUES.s3Start + 84, caption: 'کافیه هر دو رو از وسط ببُری.' },
  { id: 's3b', start: CUES.s3Start + 84, end: CUES.s4Start, caption: 'کلفتیِ کابل ارزون بیشترش پلاستیکه؛' },

  { id: 's4a', start: CUES.s4Start, end: CUES.s4Start + 72, caption: 'وسطش چند تا رشته سیم نازکه' },
  { id: 's4b', start: CUES.s4Start + 72, end: CUES.s5Start, caption: 'که خیلی وقتا حتی مس خالص هم نیستن.' },

  { id: 's5', start: CUES.s5Start, end: CUES.s6Start, caption: 'این مسیر باریک مقاومتش بالاست؛' },
  { id: 's6', start: CUES.s6Start, end: CUES.s7Start, caption: 'برای همین با عبور جریان، ولتاژ افت می‌کنه' },

  { id: 's7a', start: CUES.s7Start, end: CUES.s7Start + 62, caption: 'و بخشی از انرژی قبل از رسیدن به باتری،' },
  { id: 's7b', start: CUES.s7Start + 62, end: CUES.s8Start, caption: 'تبدیل به گرما میشه.' },

  { id: 's8', start: CUES.s8Start, end: CUES.s9Start, caption: 'اما اصل ماجرا توی سرِ سوکته.' },

  { id: 's9a', start: CUES.s9Start, end: CUES.s9Start + 80, caption: 'گوشی‌های امروزی همین‌طوری شارژ نمیشن؛' },
  { id: 's9b', start: CUES.s9Start + 80, end: CUES.s9Start + 158, caption: 'آداپتور و گوشی قبل از شروع،' },
  { id: 's9c', start: CUES.s9Start + 158, end: CUES.s10Start, caption: 'ظرف چند میلی‌ثانیه با هم مذاکره می‌کنن.' },

  { id: 's10a', start: CUES.s10Start, end: CUES.s10Start + 118, caption: 'داخل کابل‌های فست‌شارژ قوی، یه تراشه کوچیک' },
  { id: 's10b', start: CUES.s10Start + 118, end: CUES.s11Start, caption: 'تایید می‌کنه که این کابل تحمل جریان بالا رو داره.' },

  { id: 's11', start: CUES.s11Start, end: CUES.s12Start, caption: 'کابل ارزون این تراشه رو نداره' },
  { id: 's12', start: CUES.s12Start, end: CUES.s13Start, caption: 'و شارژر محض احتیاط، سرعت رو محدود می‌کنه.' },

  { id: 's13a', start: CUES.s13Start, end: CUES.s13Start + 102, caption: 'تازه، سوکت لق و همین گرمای مداوم،' },
  { id: 's13b', start: CUES.s13Start + 102, end: CUES.s14Start, caption: 'کم‌کم پورت شارژ گوشیت رو فرسوده می‌کنه.' },

  { id: 's14a', start: CUES.s14Start, end: CUES.s14Start + 96, caption: 'پس اگه کابلت موقع شارژ داغ میشه،' },
  { id: 's14b', start: CUES.s14Start + 96, end: CUES.s15Start, caption: 'ارزونیش رو داری با وقتت و پول تعمیر پس میدی.' },

  {
    id: 's15',
    start: CUES.s15Start,
    end: CUES.end,
    caption: 'احتمالاً دیگه توی اکسپلور همدیگه رو نبینیم؛ اگه این سبک رو دوست داری، الان فالو کن.',
    hideCaption: true,
  },
] as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: CUES.s3Start - 6, to: CUES.s4Start, level: 0.55, rampFrames: 12 },
  { from: CUES.s8Start - 4, to: CUES.s9Start + 24, level: 0.45, rampFrames: 12 },
  { from: CUES.s11Start, to: CUES.s12Start + 20, level: 0.5, rampFrames: 10 },
  { from: CUES.s14Start, to: CUES.s15Start, level: 0.48, rampFrames: 14 },
];

/**
 * Frame-accurate SFX cues aligned to exact animation impact frames across all 15 beats
 */
export const SFX_CUES: SfxCue[] = [
  // Act 1: Cables drop -> cascading coin cluster -> 10x pop -> equality lift -> dual laser slice -> strands zoom
  { id: 'cc2-s1-drop', src: SFX.pop, from: CUES.s1Start + 8, volume: 0.22, playbackRate: 1.06 },
  { id: 'cc2-s1-coin1', src: SFX.pop, from: CUES.s1Start + 22, volume: 0.14, playbackRate: 1.24 },
  { id: 'cc2-s1-coin2', src: SFX.pop, from: CUES.s1Start + 40, volume: 0.15, playbackRate: 1.34 },
  { id: 'cc2-s1-coins', src: SFX.ding, from: CUES.s1Start + 62, volume: 0.21, playbackRate: 1.2 },
  { id: 'cc2-s2-lift', src: SFX.pop, from: CUES.s2Start + 8, volume: 0.18, playbackRate: 0.96 },
  { id: 'cc2-s3-cut', src: SFX.whoosh, from: CUES.s3Start - 4, volume: 0.26, playbackRate: 1.06 },
  { id: 'cc2-s3-slice', src: SFX.ding, from: CUES.s3Start + 22, volume: 0.22, playbackRate: 1.35 },
  { id: 'cc2-s4-zoom', src: SFX.whoosh, from: CUES.s4Start - 4, volume: 0.2, playbackRate: 1.15 },

  // Act 2: Narrow highway jam -> voltage sag alert -> heat flare & battery enter
  { id: 'cc2-s5-jam', src: SFX.whoosh, from: CUES.s5Start - 6, volume: 0.24, playbackRate: 0.96 },
  { id: 'cc2-s6-drop', src: SFX.alert, from: CUES.s6Start + 14, volume: 0.19, playbackRate: 0.92 },
  { id: 'cc2-s7-flame', src: SFX.pop, from: CUES.s7Start + 12, volume: 0.21, playbackRate: 0.9 },

  // Act 3: USB-C X-ray -> 3-beat negotiation -> Kurzgesagt PCB E-Marker slam + verify -> missing chip -> lock slam
  { id: 'cc2-s8-usbc', src: SFX.whoosh, from: CUES.s8Start - 6, volume: 0.25, playbackRate: 0.94 },
  { id: 'cc2-s9-pause', src: SFX.pop, from: CUES.s9Start + 14, volume: 0.18, playbackRate: 0.9 },
  { id: 'cc2-s9-ask1', src: SFX.pop, from: CUES.s9Start + 72, volume: 0.18, playbackRate: 1.14 },
  { id: 'cc2-s9-ask2', src: SFX.pop, from: CUES.s9Start + 114, volume: 0.19, playbackRate: 1.24 },
  { id: 'cc2-s9-agree', src: SFX.ding, from: CUES.s9Start + 158, volume: 0.25, playbackRate: 1.18 },
  { id: 'cc2-s10-pcb', src: SFX.whoosh, from: CUES.s10Start - 6, volume: 0.24, playbackRate: 1.06 },
  { id: 'cc2-s10-slam', src: SFX.ding, from: CUES.s10Start + 38, volume: 0.25, playbackRate: 1.22 },
  { id: 'cc2-s10-verify', src: SFX.ding, from: CUES.s10Start + 122, volume: 0.22, playbackRate: 1.38 },
  { id: 'cc2-s11-missing', src: SFX.alert, from: CUES.s11Start + 8, volume: 0.21, playbackRate: 0.88 },
  { id: 'cc2-s12-lock', src: SFX.pop, from: CUES.s12Start + 28, volume: 0.26, playbackRate: 0.82 },

  // Act 4: Repeated port sparks -> dual seesaw thuds (clock + wrench) -> Follow CTA chime
  { id: 'cc2-s13-port', src: SFX.whoosh, from: CUES.s13Start - 6, volume: 0.23, playbackRate: 0.9 },
  { id: 'cc2-s13-spark1', src: SFX.alert, from: CUES.s13Start + 44, volume: 0.16, playbackRate: 1.16 },
  { id: 'cc2-s13-spark2', src: SFX.alert, from: CUES.s13Start + 100, volume: 0.17, playbackRate: 1.08 },
  { id: 'cc2-s13-spark3', src: SFX.alert, from: CUES.s13Start + 156, volume: 0.18, playbackRate: 0.98 },
  { id: 'cc2-s14-seesaw', src: SFX.whoosh, from: CUES.s14Start - 6, volume: 0.23, playbackRate: 1.0 },
  { id: 'cc2-s14-clock', src: SFX.pop, from: CUES.s14Start + 60, volume: 0.22, playbackRate: 0.94 },
  { id: 'cc2-s14-wrench', src: SFX.pop, from: CUES.s14Start + 120, volume: 0.26, playbackRate: 0.8 },
  { id: 'cc2-s15-cta', src: SFX.ding, from: CUES.s15Start + 60, volume: 0.25, playbackRate: 1.22 },
];
