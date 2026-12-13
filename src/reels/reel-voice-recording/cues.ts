export const FPS = 30;
export const ACTIVE_NARRATION_SECONDS = 44.0;
export const END_HOLD_FRAMES = 30; // 1.0s clean closing hold -> 45.0s total (1350 frames)
export const VOICEOVER_RATE = 1.0;

export const toFrame = (sec: number): number => Math.round(sec * FPS);

export const AUDIO_END_FRAME = toFrame(ACTIVE_NARRATION_SECONDS);
export const TOTAL_DURATION_FRAMES = AUDIO_END_FRAME + END_HOLD_FRAMES;

export const VIDEO_CONFIG = {
  id: 'ReelVoiceRecording',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * 5-Scene Punchy 45-Second Documentary Timeline (seconds)
 * Designed for fast-paced retention and drop-in voiceover synchronization.
 */
export const RAW_BEAT_SEC = {
  // Scene 1 (00:00 – 00:08): Hook — Voice note cringe & reveal of skull culprit
  s1Start: 0.0,
  s1Play: 0.4,
  s1Wince: 2.8,
  s1Twist: 5.1,

  // Scene 2 (00:08 – 00:16): Path 1 — Air Conduction (what microphones & others hear)
  s2Start: 8.0,
  s2EarHit: 11.4,
  s2MicMatch: 13.6,

  // Scene 3 (00:16 – 00:27): Path 2 — Bone Conduction & Bass Resonance Cutaway
  s3Start: 16.0,
  s3SkullGlow: 18.6,
  s3Spectrum: 21.8,

  // Scene 4 (00:27 – 00:36): The Voice Note Shock — Bone Channel Drops to 0%
  s4Start: 27.0,
  s4CutOff: 29.8,
  s4BrainShock: 32.8,

  // Scene 5 (00:36 – 00:45): Comforting Twist & Natural Conversation Outro
  s5Start: 36.0,
  s5Compare: 38.6,
  s5Hold: 42.2,
} as const;

export const CUES = {
  s1Start: toFrame(RAW_BEAT_SEC.s1Start),
  s1Play: toFrame(RAW_BEAT_SEC.s1Play),
  s1Wince: toFrame(RAW_BEAT_SEC.s1Wince),
  s1Twist: toFrame(RAW_BEAT_SEC.s1Twist),

  s2Start: toFrame(RAW_BEAT_SEC.s2Start),
  s2EarHit: toFrame(RAW_BEAT_SEC.s2EarHit),
  s2MicMatch: toFrame(RAW_BEAT_SEC.s2MicMatch),

  s3Start: toFrame(RAW_BEAT_SEC.s3Start),
  s3SkullGlow: toFrame(RAW_BEAT_SEC.s3SkullGlow),
  s3Spectrum: toFrame(RAW_BEAT_SEC.s3Spectrum),

  s4Start: toFrame(RAW_BEAT_SEC.s4Start),
  s4CutOff: toFrame(RAW_BEAT_SEC.s4CutOff),
  s4BrainShock: toFrame(RAW_BEAT_SEC.s4BrainShock),

  s5Start: toFrame(RAW_BEAT_SEC.s5Start),
  s5Compare: toFrame(RAW_BEAT_SEC.s5Compare),
  s5Hold: toFrame(RAW_BEAT_SEC.s5Hold),
} as const;

export type VoiceCaptionAccent = 'sky' | 'amber' | 'crimson' | 'emerald';

export interface VoiceCaptionBeat {
  id: string;
  start: number;
  end: number;
  caption: string;
  highlight?: string;
  accent?: VoiceCaptionAccent;
  hideCaption?: boolean;
}

const b = (
  id: string,
  startSec: number,
  endSec: number,
  caption: string,
  highlight?: string,
  accent: VoiceCaptionAccent = 'amber',
  hideCaption = false
): VoiceCaptionBeat => ({
  id,
  start: toFrame(startSec),
  end: toFrame(endSec),
  caption,
  highlight,
  accent,
  hideCaption,
});

/**
 * 15 Punchy Persian Broadcast Subtitle Beats (44.0s narration + 1.0s closing hold)
 */
export const CAPTION_BEATS: VoiceCaptionBeat[] = [
  // Scene 1: Hook (0.0 – 8.0s)
  b('v1', 0.0, 2.7, 'تا حالا ویس خودت رو گوش دادی و گفتی این واقعاً صدای منه؟', 'صدای منه؟', 'crimson'),
  b('v2', 2.7, 5.1, 'نه میکروفون گوشی خرابه، نه صدات عوض شده!', 'میکروفون گوشی', 'sky'),
  b('v3', 5.1, 8.0, 'مقصر اصلی، استخوان‌های جمجمه خودته!', 'استخوان‌های جمجمه', 'amber'),

  // Scene 2: Path 1 — Air Conduction (8.0 – 16.0s)
  b('v4', 8.0, 10.7, 'وقتی حرف می‌زنی، بخشی از صدات از راه هوا بیرون میاد،', 'از راه هوا', 'sky'),
  b('v5', 10.7, 13.5, 'می‌چرخه و از پرده گوش وارد حلزون شنوایی میشه.', 'حلزون شنوایی', 'sky'),
  b('v6', 13.5, 16.0, 'این دقیقاً همون صداییه که میکروفون و بقیه آدما می‌شنون.', 'میکروفون و بقیه', 'sky'),

  // Scene 3: Path 2 — Bone Conduction (16.0 – 27.0s)
  b('v7', 16.0, 18.8, 'اما هم‌زمان، لرزش تارهای صوتی مستقیم از فک و جمجمه رد میشه', 'فک و جمجمه', 'amber'),
  b('v8', 18.8, 21.6, 'و از داخل سر، به گوش داخلی می‌رسه!', 'گوش داخلی', 'amber'),
  b('v9', 21.6, 24.4, 'استخوان‌ها فرکانس‌های بم رو به‌شدت تقویت می‌کنن؛', 'فرکانس‌های بم', 'amber'),
  b('v10', 24.4, 27.0, 'برای همین تو سر خودت، صدات گرم‌تر و عمیق‌تره.', 'گرم‌تر و عمیق‌تره', 'amber'),

  // Scene 4: Voice Note Shock (27.0 – 36.0s)
  b('v11', 27.0, 29.9, 'حالا وقتی ویس خودت رو پلی می‌کنی،', 'ویس خودت', 'sky'),
  b('v12', 29.9, 32.8, 'لایه استخوانی و بم یک‌دفعه کاملاً حذف میشه!', 'کاملاً حذف میشه!', 'crimson'),
  b('v13', 32.8, 36.0, 'مغزت فقط صدای هواییِ نازک‌تر رو می‌شنوه و حس غریبگی می‌کنه.', 'صدای هواییِ نازک‌تر', 'crimson'),

  // Scene 5: Comforting Twist & Outro (36.0 – 45.0s)
  b('v14', 36.0, 39.2, 'خبر خوب؟ بقیه از روز اول تو رو همین‌جوری می‌شنیدن و کاملاً طبیعیه!', 'کاملاً طبیعیه!', 'emerald'),
  b('v15', 39.2, 44.0, 'فقط مغز خودته که برای اولین بار صدای واقعی‌ت رو از بیرون می‌شنوه.', 'صدای واقعی‌ت', 'emerald'),
];
