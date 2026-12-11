export const FPS = 30;
export const RAW_VOICEOVER_SECONDS = 91; // 01:31 raw voiceover
export const VOICEOVER_RATE = 1.22;

const rawSecToFrame = (sec: number): number => Math.round((sec / VOICEOVER_RATE) * FPS);

// Raw voiceover is 91.0s (01:31). At 1.22x it ends near frame 2238; hold the CTA briefly.
export const AUDIO_END_FRAME = rawSecToFrame(RAW_VOICEOVER_SECONDS);
export const TOTAL_DURATION_FRAMES = AUDIO_END_FRAME + 35;

export const VIDEO_CONFIG = {
  id: 'ReelBluetooth',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

/**
 * Raw scene start timestamps (seconds) proportionally scaled to the 91s (01:31) voiceover
 * and converted with frame = rawSeconds / VOICEOVER_RATE * FPS.
 */
export const RAW_SCENE_STARTS_SEC = {
  s1: 0,
  s2: 7.95,
  s3: 15.89,
  s4: 22.08,
  s5: 27.97,
  s6: 35.57,
  s7: 42.15,
  s8: 50.88,
  s9: 57.87,
  s10: 65.2,
  s11: 74.73,
  s12: 84.08,
} as const;

export const CUES = {
  s1Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s1),
  s2Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s2),
  s3Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s3),
  s4Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s4),
  s5Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s5),
  s6Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s6),
  s7Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s7),
  s8Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s8),
  s9Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s9),
  s10Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s10),
  s11Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s11),
  s12Start: rawSecToFrame(RAW_SCENE_STARTS_SEC.s12),
  end: TOTAL_DURATION_FRAMES,
} as const;

const lerpFrame = (start: number, end: number, ratio: number): number =>
  Math.round(start + (end - start) * ratio);

export const S11_STEPS = {
  step1: lerpFrame(CUES.s11Start, CUES.s12Start, 0.16),
  step2: lerpFrame(CUES.s11Start, CUES.s12Start, 0.41),
  step3: lerpFrame(CUES.s11Start, CUES.s12Start, 0.63),
} as const;

export interface CaptionBeat {
  id: string;
  start: number;
  end: number;
  caption: string;
  hideCaption?: boolean;
}

const s1Mid = lerpFrame(CUES.s1Start, CUES.s2Start, 0.51);
const s2Mid = lerpFrame(CUES.s2Start, CUES.s3Start, 0.5);
const s3Mid = lerpFrame(CUES.s3Start, CUES.s4Start, 0.5);
const s4Mid = lerpFrame(CUES.s4Start, CUES.s5Start, 0.52);
const s5Mid = lerpFrame(CUES.s5Start, CUES.s6Start, 0.53);
const s6Mid = lerpFrame(CUES.s6Start, CUES.s7Start, 0.45);
const s7Mid = lerpFrame(CUES.s7Start, CUES.s8Start, 0.49);
const s8Mid = lerpFrame(CUES.s8Start, CUES.s9Start, 0.49);
const s9Mid = lerpFrame(CUES.s9Start, CUES.s10Start, 0.5);
const s10Mid = lerpFrame(CUES.s10Start, CUES.s11Start, 0.44);

export const CAPTION_BEATS: readonly CaptionBeat[] = [
  { id: 's1a', start: CUES.s1Start, end: s1Mid, caption: 'وقتی هدفونت رو روشن می‌کنی،' },
  { id: 's1b', start: s1Mid, end: CUES.s2Start, caption: 'گوشی از کجا می‌فهمه باید به همون وصل بشه، نه به هدفون بغل‌دستی؟' },
  { id: 's2a', start: CUES.s2Start, end: s2Mid, caption: 'جوابش یه سیم نامرئی نیست؛' },
  { id: 's2b', start: s2Mid, end: CUES.s3Start, caption: 'یه موج رادیویی خیلی ضعیفه که فقط دور و بر خودت می‌چرخه.' },
  { id: 's3a', start: CUES.s3Start, end: s3Mid, caption: 'هدفون هی آروم صداش رو بلند می‌کنه:' },
  { id: 's3b', start: s3Mid, end: CUES.s4Start, caption: '«من اینجام، من اینجام!» و اسمش رو هم می‌گه.' },
  { id: 's4a', start: CUES.s4Start, end: s4Mid, caption: 'گوشی گوش می‌ده، اسم‌ها رو نشونت می‌ده،' },
  { id: 's4b', start: s4Mid, end: CUES.s5Start, caption: 'و تو انتخاب می‌کنی به کدوم وصل بشه.' },
  { id: 's5a', start: CUES.s5Start, end: s5Mid, caption: 'بار اول، گوشی و هدفون با هم یه رمز مشترک می‌سازن؛' },
  { id: 's5b', start: s5Mid, end: CUES.s6Start, caption: 'مثل یه دست دادن مخفی که فقط خودشون بلدن.' },
  { id: 's6a', start: CUES.s6Start, end: s6Mid, caption: 'برای همینه که دفعه‌ی بعد،' },
  { id: 's6b', start: s6Mid, end: CUES.s7Start, caption: 'دیگه لازم نیست از اول معرفیشون کنی؛ خودشون همدیگه رو می‌شناسن.' },
  { id: 's7a', start: CUES.s7Start, end: s7Mid, caption: 'بعد از وصل شدن، روی یه مسیر ثابت نمی‌مونن.' },
  { id: 's7b', start: s7Mid, end: CUES.s8Start, caption: 'هی با هم جاشون رو عوض می‌کنن تا صدای دستگاه‌های دیگه قاطی حرفشون نشه.' },
  { id: 's8a', start: CUES.s8Start, end: s8Mid, caption: 'این جابه‌جایی انقدر سریعه که گاهی' },
  { id: 's8b', start: s8Mid, end: CUES.s9Start, caption: 'تا هزار و ششصد بار توی یک ثانیه اتفاق می‌فته!' },
  { id: 's9a', start: CUES.s9Start, end: s9Mid, caption: 'آهنگ هم یک‌جا فرستاده نمی‌شه؛ تیکه‌تیکه می‌رسه' },
  { id: 's9b', start: s9Mid, end: CUES.s10Start, caption: 'و هدفون همون لحظه تیکه‌ها رو به هم می‌چسبونه و پخش می‌کنه.' },
  { id: 's10a', start: CUES.s10Start, end: s10Mid, caption: 'و چون این موج برای فاصله‌ی کم ساخته شده،' },
  { id: 's10b', start: s10Mid, end: CUES.s11Start, caption: 'اگه از گوشی دور بشی یا دیوار وسط بیاد، صدا اول تکه‌تکه می‌شه، بعد قطع می‌شه.' },
  { id: 's11a', start: CUES.s11Start, end: S11_STEPS.step1, caption: 'پس بلوتوث یعنی:' },
  { id: 's11b', start: S11_STEPS.step1, end: S11_STEPS.step2, caption: 'اول همدیگه رو پیدا می‌کنن،' },
  { id: 's11c', start: S11_STEPS.step2, end: S11_STEPS.step3, caption: 'بعد با هم رمز می‌ذارن،' },
  { id: 's11d', start: S11_STEPS.step3, end: CUES.s12Start, caption: 'و بعد با سرعت زیاد جاشون رو عوض می‌کنن.' },
  {
    id: 's12',
    start: CUES.s12Start,
    end: CUES.end,
    caption: 'قسمت بعد چی باشه؟',
    hideCaption: true,
  },
] as const;
