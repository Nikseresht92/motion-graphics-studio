export const FPS = 30;
export const RAW_VOICEOVER_SECONDS = 75; // 01:15 exact script duration
export const VOICEOVER_RATE = 1;

export const rawSecToFrame = (sec: number): number =>
  Math.round((sec / VOICEOVER_RATE) * FPS);

export const AUDIO_END_FRAME = rawSecToFrame(RAW_VOICEOVER_SECONDS); // 2250f
export const TOTAL_DURATION_FRAMES = AUDIO_END_FRAME + 30; // 1s comedic hold + loop blend

export const VIDEO_CONFIG = {
  id: 'ReelAirplaneMode',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * Raw scene & beat timestamps (seconds) locked 1:1 to the 16-line Persian script.
 */
export const RAW_BEAT_SEC = {
  b1: 0, // 00:00 - 00:06 | اگه توی هواپیما حالت پرواز رو نزنی، واقعاً سقوط می‌کنه؟
  b2: 6, // 00:06 - 00:12 | معلومه که نه! ولی سه تا دردسر واقعی درست می‌کنی!
  b3: 12, // 00:12 - 00:19 | دردسر اول توی کابین خلبانه! یادته موبایل رو می‌ذاشتی کنار اسپیکر یا ضبط ماشین،
  b4: 19, // 00:19 - 00:21 | یه صدای تق‌تق و وزوز روی مخ می‌داد؟
  b5: 21, // 00:21 - 00:28 | اگه ده‌ها مسافر گوشی‌هاشون روشن باشه، همون پارازیت می‌تونه بیفته توی هدفون خلبان؛
  b6: 28, // 00:28 - 00:33 | درست وسط فرود، وقتی باید صدای برج مراقبت رو بشنوه!
  b7: 33, // 00:33 - 00:35 | دردسر دوم روی زمینه!
  b8: 35, // 00:35 - 00:41 | همین که هواپیما از زمین کنده می‌شه، گوشیت برای پیدا کردن آنتن تمام زورش رو می‌زنه؛
  b9: 41, // 00:41 - 00:44 | توی ارتفاع پایین و با سرعت بالا،
  b10: 44, // 00:44 - 00:49 | سیگنالت هم‌زمان می‌خوره به چند تا دکل و شبکه‌ی مخابراتی رو شلوغ می‌کنه.
  b11: 49, // 00:49 - 00:56 | دردسر سوم هم به ضرر خودته: توی ارتفاع ده کیلومتری که اصلاً آنتنی نیست،
  b12: 56, // 00:56 - 01:01 | گوشیت بی‌وقفه دنبال سیگنال می‌گرده و شارژت رو مثل آب خوردن خالی می‌کنه!
  b13: 61, // 01:01 - 01:03 | پس نترس، سقوط نمی‌کنی؛
  b14: 63, // 01:03 - 01:06 | فقط ممکنه هم اعصاب خلبان رو خرد کنی،
  b15: 66, // 01:06 - 01:09 | هم وسط راه گوشیت خاموش بشه!
  b16: 69, // 01:09 - 01:15 | اون‌وقته که کل مسیر مجبوری بشینی و کارت ایمنی صندلی جلویی رو از بر کنی!
  end: 75, // 01:15
} as const;

export const CUES = {
  s1Start: rawSecToFrame(RAW_BEAT_SEC.b1), // 0f
  s1Flip: rawSecToFrame(RAW_BEAT_SEC.b2), // 180f

  s2Start: rawSecToFrame(RAW_BEAT_SEC.b3), // 360f
  s2Buzz: rawSecToFrame(RAW_BEAT_SEC.b4), // 570f

  s3Start: rawSecToFrame(RAW_BEAT_SEC.b5), // 630f
  s3Landing: rawSecToFrame(RAW_BEAT_SEC.b6), // 840f

  s4Start: rawSecToFrame(RAW_BEAT_SEC.b7), // 990f
  s4Takeoff: rawSecToFrame(RAW_BEAT_SEC.b8), // 1050f

  s5Start: rawSecToFrame(RAW_BEAT_SEC.b9), // 1230f
  s5Congest: rawSecToFrame(RAW_BEAT_SEC.b10), // 1320f

  s6Start: rawSecToFrame(RAW_BEAT_SEC.b11), // 1470f
  s6Drain: rawSecToFrame(RAW_BEAT_SEC.b12), // 1680f

  s7Start: rawSecToFrame(RAW_BEAT_SEC.b13), // 1830f
  s7Pilot: rawSecToFrame(RAW_BEAT_SEC.b14), // 1890f
  s7Phone: rawSecToFrame(RAW_BEAT_SEC.b15), // 1980f

  s8Start: rawSecToFrame(RAW_BEAT_SEC.b16), // 2070f
  end: TOTAL_DURATION_FRAMES, // 2280f
} as const;

const lerpFrame = (start: number, end: number, ratio: number): number =>
  Math.round(start + (end - start) * ratio);

export interface CaptionBeat {
  id: string;
  start: number;
  end: number;
  caption: string;
  highlight?: string;
  highlightColor?: string;
  hideCaption?: boolean;
}

const b1Split = lerpFrame(CUES.s1Start, CUES.s1Flip, 0.54);
const b2Split = lerpFrame(CUES.s1Flip, CUES.s2Start, 0.38);
const b3SplitA = lerpFrame(CUES.s2Start, CUES.s2Buzz, 0.38);
const b3SplitB = lerpFrame(CUES.s2Start, CUES.s2Buzz, 0.7);
const b5SplitA = lerpFrame(CUES.s3Start, CUES.s3Landing, 0.48);
const b6Split = lerpFrame(CUES.s3Landing, CUES.s4Start, 0.42);
const b8Split = lerpFrame(CUES.s4Takeoff, CUES.s5Start, 0.48);
const b10Split = lerpFrame(CUES.s5Congest, CUES.s6Start, 0.52);
const b11Split = lerpFrame(CUES.s6Start, CUES.s6Drain, 0.45);
const b12Split = lerpFrame(CUES.s6Drain, CUES.s7Start, 0.48);
const b16Split = lerpFrame(CUES.s8Start, CUES.end, 0.45);

const HL_GOLD = '#FDE047';
const HL_CORAL = '#FB7185';
const HL_MINT = '#34D399';
const HL_SKY = '#38BDF8';

/**
 * Rapid-fire 3-5 word Instagram Reels Persian subtitle chunks (1.5-3.2s pacing)
 * with punch-word color highlighting for high muted-autoplay retention.
 */
export const CAPTION_BEATS: readonly CaptionBeat[] = [
  { id: 'b1a', start: CUES.s1Start, end: b1Split, caption: 'اگه توی هواپیما حالت پرواز رو نزنی،', highlight: 'حالت پرواز', highlightColor: HL_GOLD },
  { id: 'b1b', start: b1Split, end: CUES.s1Flip, caption: 'واقعاً سقوط می‌کنه؟', highlight: 'سقوط می‌کنه؟', highlightColor: HL_CORAL },

  { id: 'b2a', start: CUES.s1Flip, end: b2Split, caption: 'معلومه که نه!', highlight: 'نه!', highlightColor: HL_MINT },
  { id: 'b2b', start: b2Split, end: CUES.s2Start, caption: 'ولی سه تا دردسر واقعی درست می‌کنی!', highlight: 'سه تا دردسر واقعی', highlightColor: HL_GOLD },

  { id: 'b3a', start: CUES.s2Start, end: b3SplitA, caption: 'دردسر اول توی کابین خلبانه!', highlight: 'کابین خلبانه!', highlightColor: HL_CORAL },
  { id: 'b3b', start: b3SplitA, end: b3SplitB, caption: 'یادته موبایل رو می‌ذاشتی', highlight: 'موبایل', highlightColor: HL_GOLD },
  { id: 'b3c', start: b3SplitB, end: CUES.s2Buzz, caption: 'کنار اسپیکر یا ضبط ماشین،', highlight: 'اسپیکر یا ضبط ماشین', highlightColor: HL_GOLD },

  { id: 'b4', start: CUES.s2Buzz, end: CUES.s3Start, caption: 'یه صدای تق‌تق و وزوز روی مخ می‌داد؟', highlight: 'تق‌تق و وزوز', highlightColor: HL_CORAL },

  { id: 'b5a', start: CUES.s3Start, end: b5SplitA, caption: 'اگه ده‌ها مسافر گوشی‌هاشون روشن باشه،', highlight: 'ده‌ها مسافر', highlightColor: HL_GOLD },
  { id: 'b5b', start: b5SplitA, end: CUES.s3Landing, caption: 'همون پارازیت می‌افته توی هدفون خلبان؛', highlight: 'هدفون خلبان', highlightColor: HL_CORAL },

  { id: 'b6a', start: CUES.s3Landing, end: b6Split, caption: 'درست وسط فرود،', highlight: 'وسط فرود', highlightColor: HL_CORAL },
  { id: 'b6b', start: b6Split, end: CUES.s4Start, caption: 'وقتی باید صدای برج مراقبت رو بشنوه!', highlight: 'برج مراقبت', highlightColor: HL_MINT },

  { id: 'b7', start: CUES.s4Start, end: CUES.s4Takeoff, caption: 'دردسر دوم روی زمینه!', highlight: 'روی زمینه!', highlightColor: HL_GOLD },

  { id: 'b8a', start: CUES.s4Takeoff, end: b8Split, caption: 'همین که هواپیما از زمین کنده می‌شه،', highlight: 'از زمین کنده می‌شه', highlightColor: HL_SKY },
  { id: 'b8b', start: b8Split, end: CUES.s5Start, caption: 'گوشیت برای آنتن تمام زورش رو می‌زنه؛', highlight: 'تمام زورش', highlightColor: HL_GOLD },

  { id: 'b9', start: CUES.s5Start, end: CUES.s5Congest, caption: 'توی ارتفاع پایین و با سرعت بالا،', highlight: 'سرعت بالا', highlightColor: HL_GOLD },

  { id: 'b10a', start: CUES.s5Congest, end: b10Split, caption: 'سیگنالت هم‌زمان می‌خوره به چند تا دکل', highlight: 'چند تا دکل', highlightColor: HL_CORAL },
  { id: 'b10b', start: b10Split, end: CUES.s6Start, caption: 'و شبکه‌ی مخابراتی رو شلوغ می‌کنه.', highlight: 'شلوغ می‌کنه.', highlightColor: HL_CORAL },

  { id: 'b11a', start: CUES.s6Start, end: b11Split, caption: 'دردسر سوم هم به ضرر خودته:', highlight: 'به ضرر خودته:', highlightColor: HL_SKY },
  { id: 'b11b', start: b11Split, end: CUES.s6Drain, caption: 'توی ارتفاع ده کیلومتری که اصلاً آنتنی نیست،', highlight: 'ده کیلومتری', highlightColor: HL_GOLD },

  { id: 'b12a', start: CUES.s6Drain, end: b12Split, caption: 'گوشیت بی‌وقفه دنبال سیگنال می‌گرده', highlight: 'بی‌وقفه', highlightColor: HL_GOLD },
  { id: 'b12b', start: b12Split, end: CUES.s7Start, caption: 'و شارژت رو مثل آب خوردن خالی می‌کنه!', highlight: 'مثل آب خوردن', highlightColor: HL_CORAL },

  { id: 'b13', start: CUES.s7Start, end: CUES.s7Pilot, caption: 'پس نترس، سقوط نمی‌کنی؛', highlight: 'سقوط نمی‌کنی', highlightColor: HL_MINT },
  { id: 'b14', start: CUES.s7Pilot, end: CUES.s7Phone, caption: 'فقط ممکنه اعصاب خلبان رو خرد کنی،', highlight: 'اعصاب خلبان', highlightColor: HL_CORAL },
  { id: 'b15', start: CUES.s7Phone, end: CUES.s8Start, caption: 'هم وسط راه گوشیت خاموش بشه!', highlight: 'گوشیت خاموش بشه!', highlightColor: HL_SKY },

  { id: 'b16a', start: CUES.s8Start, end: b16Split, caption: 'اون‌وقته که کل مسیر مجبوری بشینی', highlight: 'کل مسیر', highlightColor: HL_GOLD },
  { id: 'b16b', start: b16Split, end: CUES.end, caption: 'و کارت ایمنی صندلی جلویی رو از بر کنی!', highlight: 'کارت ایمنی', highlightColor: HL_GOLD },
] as const;
