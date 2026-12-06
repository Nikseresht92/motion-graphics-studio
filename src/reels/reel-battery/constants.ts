import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';
import voiceoverAudio from './voiceover.wav';

// تنظیمات اصلی بوم (عمودی استاندارد ریلز — ۶۰ ثانیه)
export const VIDEO_CONFIG = {
  id: 'ReelBattery',
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 3000,
};

// تابع کمکی برای تبدیل ثانیه به فریم (تنظیم دقیق روی ویس‌اور)
export const sec = (seconds: number): number =>
  Math.round(seconds * VIDEO_CONFIG.fps);

// فایل‌های صوتی ریلز
export const AUDIO_ASSETS = {
  voiceover: voiceoverAudio,
};

// زمان‌بندی ۶ صحنه (هر زمان خواستید روی ثانیه دقیق صدای خودتان فیکس کنید، فقط اعداد داخل sec را عوض کنید)
export const TIMING = {
  transitionFrames: 15,
  scene1Hook: { from: sec(0), duration: sec(18) },         // 0:00 تا 0:18
  scene2Analogy: { from: sec(18), duration: sec(17) },     // 0:18 تا 0:35
  scene3EmptyLot: { from: sec(35), duration: sec(16) },    // 0:35 تا 0:51
  scene4CrowdedLot: { from: sec(51), duration: sec(19) },  // 0:51 تا 1:10
  scene5HeatReason: { from: sec(70), duration: sec(17) },  // 1:10 تا 1:27
  scene6Outro: { from: sec(87), duration: sec(13) },       // 1:27 تا 1:40
};

// منطقه امن اینستاگرام (محافظت از متن‌ها در برابر لوگو، کپشن پایین و دکمه‌های سمت راست)
export const SAFE_ZONE = {
  paddingTop: 220,
  paddingBottom: 400,
  paddingLeft: 70,
  paddingRight: 145,
};

// پالت رنگی کاغذی و استودیویی به سبک TED-Ed
export const PALETTE = {
  paperBg: '#F4EFE6',        // کرم کاغذی گرم
  paperSecondary: '#EAE2D3', // کرم کمی تیره‌تر برای عمق
  paperDot: '#D6CCBA',       // نقاط ظریف بافت کاغذ
  ink: '#1C2229',            // زغالی تیره برای خطوط و متن‌ها
  inkMuted: '#4E5865',       // خاکستری خوانا برای زیرنویس‌ها
  cardBg: '#FFFDF9',         // سفید گرم کاغذی برای کارت‌ها
  shadowHard: '#1C2229',     // سایه سخت سبک کات‌اوت (Paper Cutout)
  chargeFast: '#269486',     // سبز فیروزه‌ای (شارژ سریع ۰ تا ۸۰٪)
  chargeFastLight: '#49B8A9',
  chargeSlow: '#E89B48',     // نارنجی گرم (شارژ آهسته ۸۰ تا ۱۰۰٪)
  accentRed: '#D9534F',      // قرمز مرجانی (هشدار داغ شدن و فشار)
  accentGold: '#F0C45C',     // زرد ماژیکی برای هایلایت کلمات کلیدی
  asphalt: '#2A3038',        // کف پارکینگ
  asphaltLight: '#363E48',   // مسیر حرکت ماشین‌ها در پارکینگ
  laneLine: '#E6E1D6',       // خط‌کشی جایگاه پارکینگ
  // رنگ‌های متنوع ماشین‌های مینیمال داخل پارکینگ
  carColors: ['#269486', '#F0C45C', '#4EA8DE', '#E89B48', '#8AC926', '#D9534F'],
};

// تایپوگرافی یکپارچه پروژه
export const TYPOGRAPHY = {
  fontFamily: '"Vazirmatn", Tahoma, sans-serif',
  h1Size: 64,
  h2Size: 52,
  bodySize: 38,
  badgeSize: 30,
  captionSize: 34,
};

// متن‌های کوتاه و طبیعی روی تصویر (هماهنگ با ویس‌اور)
export const SCRIPT = {
  hookHeadline: 'تا ۸۰٪ سریع، ولی از ۸۰ تا ۱۰۰...',
  hookSub: 'چرا ۲۰ درصد آخر اینقدر بیشتر طول می‌کشه؟',

  analogyTitle: 'قانون خیلی ساده‌ست',
  analogyBatteryLabel: 'باتری گوشی',
  analogyParkingLabel: 'یک پارکینگ بزرگ',
  analogyPowerLabel: 'برق = ماشین‌ها',

  emptyBadge: '۰ تا ۸۰ درصد',
  emptyTitle: 'پارکینگ خالیه',
  emptySub: 'جا زیاده؛ ماشین‌ها سریع می‌رن سر جاشون',

  crowdedBadge: '۸۰ تا ۱۰۰ درصد',
  crowdedTitle: 'بیشتر جاها پُر شده',
  crowdedSub: 'ماشین‌های جدید با سرعت کم و احتیاط دنبال جا می‌گردن',

  heatTitle: 'اگه سرعت کم نشه چی می‌شه؟',
  heatDangerTitle: 'شارژ سریع بعد از ۸۰٪',
  heatDangerSub: 'فشار به باتری، داغ شدن و خرابی زودتر',
  heatSafeTitle: 'کاهش سرعت هوشمند',
  heatSafeSub: 'پر شدن ایمن و حفظ عمر باتری',

  outroBadge: 'نکته کاربردی',
  outroMain: 'اگه عجله داری، همون ۸۰ درصد برات کافیه',
  outroSub: 'هم کارت راه می‌افته، هم باتریت سالم‌تر می‌مونه',
  outroQuestion: 'تو صبر می‌کنی ۱۰۰ بشه یا همون ۸۰ درصد از شارژ می‌کشی؟',
  handle: '@pixlod.ir',
};