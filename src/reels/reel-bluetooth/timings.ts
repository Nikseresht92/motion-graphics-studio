import voiceover from './voiceover.wav';

export const FPS = 30;
export const VOICEOVER_RATE = 1.22;
// Raw voiceover is 86.88s. At 1.22x it ends near frame 2137; hold the CTA briefly.
export const AUDIO_END_FRAME = 2137;
export const TOTAL_DURATION_FRAMES = 2172;

export const VIDEO_CONFIG = {
  id: 'ReelBluetooth',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * Scene starts derived from ffmpeg silencedetect pauses in the raw WAV,
 * converted with frame = rawSeconds / VOICEOVER_RATE * FPS.
 * Raw sentence starts (s): 0, 7.59, 15.17, 21.08, 26.70, 33.96,
 * 40.24, 48.58, 55.25, 62.25, 71.35, 80.27.
 */
export const CUES = {
  s1Start: 0,
  s2Start: 187,
  s3Start: 373,
  s4Start: 518,
  s5Start: 656,
  s6Start: 835,
  s7Start: 990,
  s8Start: 1195,
  s9Start: 1359,
  s10Start: 1530,
  s11Start: 1755,
  s12Start: 1974,
  end: TOTAL_DURATION_FRAMES,
} as const;

export interface CaptionBeat {
  id: string;
  start: number;
  end: number;
  caption: string;
  hideCaption?: boolean;
}

export const CAPTION_BEATS: readonly CaptionBeat[] = [
  { id: 's1a', start: CUES.s1Start, end: 95, caption: 'وقتی هدفونت رو روشن می‌کنی،' },
  { id: 's1b', start: 95, end: CUES.s2Start, caption: 'گوشی از کجا می‌فهمه باید به همون وصل بشه، نه به هدفون بغل‌دستی؟' },
  { id: 's2a', start: CUES.s2Start, end: 280, caption: 'جوابش یه سیم نامرئی نیست؛' },
  { id: 's2b', start: 280, end: CUES.s3Start, caption: 'یه موج رادیویی خیلی ضعیفه که فقط دور و بر خودت می‌چرخه.' },
  { id: 's3a', start: CUES.s3Start, end: 445, caption: 'هدفون هی آروم صداش رو بلند می‌کنه:' },
  { id: 's3b', start: 445, end: CUES.s4Start, caption: '«من اینجام، من اینجام!» و اسمش رو هم می‌گه.' },
  { id: 's4a', start: CUES.s4Start, end: 590, caption: 'گوشی گوش می‌ده، اسم‌ها رو نشونت می‌ده،' },
  { id: 's4b', start: 590, end: CUES.s5Start, caption: 'و تو انتخاب می‌کنی به کدوم وصل بشه.' },
  { id: 's5a', start: CUES.s5Start, end: 750, caption: 'بار اول، گوشی و هدفون با هم یه رمز مشترک می‌سازن؛' },
  { id: 's5b', start: 750, end: CUES.s6Start, caption: 'مثل یه دست دادن مخفی که فقط خودشون بلدن.' },
  { id: 's6a', start: CUES.s6Start, end: 905, caption: 'برای همینه که دفعه‌ی بعد،' },
  { id: 's6b', start: 905, end: CUES.s7Start, caption: 'دیگه لازم نیست از اول معرفیشون کنی؛ خودشون همدیگه رو می‌شناسن.' },
  { id: 's7a', start: CUES.s7Start, end: 1090, caption: 'بعد از وصل شدن، روی یه مسیر ثابت نمی‌مونن.' },
  { id: 's7b', start: 1090, end: CUES.s8Start, caption: 'هی با هم جاشون رو عوض می‌کنن تا صدای دستگاه‌های دیگه قاطی حرفشون نشه.' },
  { id: 's8a', start: CUES.s8Start, end: 1275, caption: 'این جابه‌جایی انقدر سریعه که گاهی' },
  { id: 's8b', start: 1275, end: CUES.s9Start, caption: 'تا هزار و ششصد بار توی یک ثانیه اتفاق می‌فته!' },
  { id: 's9a', start: CUES.s9Start, end: 1445, caption: 'آهنگ هم یک‌جا فرستاده نمی‌شه؛ تیکه‌تیکه می‌رسه' },
  { id: 's9b', start: 1445, end: CUES.s10Start, caption: 'و هدفون همون لحظه تیکه‌ها رو به هم می‌چسبونه و پخش می‌کنه.' },
  { id: 's10a', start: CUES.s10Start, end: 1630, caption: 'و چون این موج برای فاصله‌ی کم ساخته شده،' },
  { id: 's10b', start: 1630, end: CUES.s11Start, caption: 'اگه از گوشی دور بشی یا دیوار وسط بیاد، صدا اول تکه‌تکه می‌شه، بعد قطع می‌شه.' },
  { id: 's11a', start: CUES.s11Start, end: 1790, caption: 'پس بلوتوث یعنی:' },
  { id: 's11b', start: 1790, end: 1845, caption: 'اول همدیگه رو پیدا می‌کنن،' },
  { id: 's11c', start: 1845, end: 1892, caption: 'بعد با هم رمز می‌ذارن،' },
  { id: 's11d', start: 1892, end: CUES.s12Start, caption: 'و بعد با سرعت زیاد جاشون رو عوض می‌کنن.' },
  {
    id: 's12',
    start: CUES.s12Start,
    end: CUES.end,
    caption: 'قسمت بعد چی باشه؟',
    hideCaption: true,
  },
] as const;

export const AUDIO_ASSETS = {
  voiceover,
} as const;
