import { BGM, SFX } from '../../assets/audio';
import heroCableCutaway from '../../assets/images/cc_hero_cable_cutaway_1796809149658.jpg';
import heroChargerPhone from '../../assets/images/cc_hero_charger_phone_1796809152552.jpg';
import heroTwoCables from '../../assets/images/cc_hero_two_cables_1796809167701.jpg';
import heroUsbPort from '../../assets/images/cc_hero_usb_port_1796809153940.jpg';
import heroWireBattery from '../../assets/images/cc_hero_wire_battery_1796809149507.jpg';
import platePcbEmarker from '../../assets/images/cc_plate_pcb_emarker_1796807336128.jpg';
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
 * 6 Hero Kurzgesagt World Illustrations powering the entire 73s reel
 */
export const PLATES = {
  twoCables: heroTwoCables,
  cableCutaway: heroCableCutaway,
  wireBattery: heroWireBattery,
  chargerPhone: heroChargerPhone,
  pcbEmarker: platePcbEmarker,
  usbPort: heroUsbPort,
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

export interface SceneItem {
  id: number;
  start: number;
  end: number;
  caption: string;
  hideCaption?: boolean;
}

export const SCENES: readonly SceneItem[] = [
  {
    id: 1,
    start: CUES.s1Start,
    end: CUES.s2Start,
    caption: 'وقتی یه کابل شارژ ده برابر گرون‌تره، دقیقاً پولِ چیشو میدی؟',
  },
  {
    id: 2,
    start: CUES.s2Start,
    end: CUES.s3Start,
    caption: 'جفتشون که سیم و پلاستیکن!',
  },
  {
    id: 3,
    start: CUES.s3Start,
    end: CUES.s4Start,
    caption: 'کافیه هر دو رو از وسط ببُری. کلفتیِ کابل ارزون بیشترش پلاستیکه؛',
  },
  {
    id: 4,
    start: CUES.s4Start,
    end: CUES.s5Start,
    caption: 'وسطش چند تا رشته سیم نازکه که خیلی وقتا حتی مس خالص هم نیستن.',
  },
  {
    id: 5,
    start: CUES.s5Start,
    end: CUES.s6Start,
    caption: 'این مسیر باریک مقاومتش بالاست؛',
  },
  {
    id: 6,
    start: CUES.s6Start,
    end: CUES.s7Start,
    caption: 'برای همین با عبور جریان، ولتاژ افت می‌کنه',
  },
  {
    id: 7,
    start: CUES.s7Start,
    end: CUES.s8Start,
    caption: 'و بخشی از انرژی قبل از رسیدن به باتری، تبدیل به گرما میشه.',
  },
  {
    id: 8,
    start: CUES.s8Start,
    end: CUES.s9Start,
    caption: 'اما اصل ماجرا توی سرِ سوکته.',
  },
  {
    id: 9,
    start: CUES.s9Start,
    end: CUES.s10Start,
    caption: 'گوشی‌های امروزی همین‌طوری شارژ نمیشن؛ آداپتور و گوشی قبل از شروع، ظرف چند میلی‌ثانیه با هم مذاکره می‌کنن.',
  },
  {
    id: 10,
    start: CUES.s10Start,
    end: CUES.s11Start,
    caption: 'داخل کابل‌های فست‌شارژ قوی، یه تراشه کوچیک تایید می‌کنه که این کابل تحمل جریان بالا رو داره.',
  },
  {
    id: 11,
    start: CUES.s11Start,
    end: CUES.s12Start,
    caption: 'کابل ارزون این تراشه رو نداره',
  },
  {
    id: 12,
    start: CUES.s12Start,
    end: CUES.s13Start,
    caption: 'و شارژر محض احتیاط، سرعت رو محدود می‌کنه.',
  },
  {
    id: 13,
    start: CUES.s13Start,
    end: CUES.s14Start,
    caption: 'تازه، سوکت لق و همین گرمای مداوم، کم‌کم پورت شارژ گوشیت رو فرسوده می‌کنه.',
  },
  {
    id: 14,
    start: CUES.s14Start,
    end: CUES.s15Start,
    caption: 'پس اگه کابلت موقع شارژ داغ میشه، ارزونیش رو داری با وقتت و پول تعمیر پس میدی.',
  },
  {
    id: 15,
    start: CUES.s15Start,
    end: CUES.end,
    caption: 'احتمالاً دیگه توی اکسپلور همدیگه رو نبینیم؛ اگه این سبک رو دوست داری، الان فالو کن.',
    hideCaption: true,
  },
] as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.minimalTech,
} as const;

export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: CUES.s3Start - 6, to: CUES.s4Start, level: 0.55, rampFrames: 14 },
  { from: CUES.s8Start - 4, to: CUES.s9Start + 24, level: 0.45, rampFrames: 12 },
  { from: CUES.s11Start, to: CUES.s12Start + 20, level: 0.5, rampFrames: 10 },
  { from: CUES.s14Start, to: CUES.s15Start, level: 0.48, rampFrames: 14 },
];

export const SFX_CUES: SfxCue[] = [
  { id: 'cc2-s1-coins', src: SFX.pop, from: CUES.s1Start + 20, volume: 0.2, playbackRate: 1.12 },
  { id: 'cc2-s2-scan', src: SFX.pop, from: CUES.s2Start + 10, volume: 0.16, playbackRate: 0.96 },
  { id: 'cc2-s3-cut', src: SFX.whoosh, from: CUES.s3Start - 6, volume: 0.25, playbackRate: 1.04 },
  { id: 'cc2-s3-laser', src: SFX.ding, from: CUES.s3Start + 30, volume: 0.2, playbackRate: 1.32 },
  { id: 'cc2-s5-wire', src: SFX.whoosh, from: CUES.s5Start - 6, volume: 0.22, playbackRate: 0.96 },
  { id: 'cc2-s6-drop', src: SFX.alert, from: CUES.s6Start + 18, volume: 0.18, playbackRate: 0.92 },
  { id: 'cc2-s8-dive', src: SFX.whoosh, from: CUES.s8Start - 6, volume: 0.24, playbackRate: 0.94 },
  { id: 'cc2-s9-handshake', src: SFX.ding, from: CUES.s9Start + 110, volume: 0.22, playbackRate: 1.18 },
  { id: 'cc2-s10-pcb', src: SFX.whoosh, from: CUES.s10Start - 6, volume: 0.23, playbackRate: 1.06 },
  { id: 'cc2-s10-chip', src: SFX.ding, from: CUES.s10Start + 54, volume: 0.24, playbackRate: 1.24 },
  { id: 'cc2-s11-missing', src: SFX.alert, from: CUES.s11Start + 8, volume: 0.2, playbackRate: 0.88 },
  { id: 'cc2-s12-lock', src: SFX.pop, from: CUES.s12Start + 32, volume: 0.2, playbackRate: 0.84 },
  { id: 'cc2-s13-port', src: SFX.whoosh, from: CUES.s13Start - 6, volume: 0.22, playbackRate: 0.9 },
  { id: 'cc2-s13-spark', src: SFX.alert, from: CUES.s13Start + 46, volume: 0.17, playbackRate: 1.15 },
  { id: 'cc2-s14-desk', src: SFX.whoosh, from: CUES.s14Start - 6, volume: 0.22, playbackRate: 1.0 },
  { id: 'cc2-s14-tip', src: SFX.pop, from: CUES.s14Start + 38, volume: 0.2, playbackRate: 0.92 },
  { id: 'cc2-s15-cta', src: SFX.ding, from: CUES.s15Start + 60, volume: 0.24, playbackRate: 1.22 },
];
