import { createTheme } from '../../engine';

/**
 * پالت اصلاح‌شده سبک انیمیشن Kurzgesagt با پس‌زمینه نیلی عمیق‌تر و
 * تفکیک کامل رنگ بدنه اشیاء از رنگ‌های روشن و پرکنتراست متنی (استاندارد AAA).
 */
export const KURZGESAGT_COLORS = {
  // پس‌زمینه نیلی فضایی عمیق‌تر برای جدایی حداکثری اشیاء و متن
  bgDeep: '#070921',
  bgMid: '#0F123A',
  bgLift: '#161A4D',
  orbitRing: '#262D73',

  // سطح کادر فلت تیره پشت تیترها، کال‌اوت‌ها و برچسب‌ها
  plateBg: '#0A0D2E',
  plateBgAlt: '#111645',
  plateShadow: '#040618',
  plateDivider: '#262E6E',

  // رنگ‌های زنده برای بدنه اشیاء و کاراکترها
  turquoise: '#00E5D4',
  turquoiseLight: '#7CFBF0',
  turquoiseDark: '#009E9A',

  coral: '#FF4D6D',
  coralLight: '#FF9BB0',
  coralDark: '#C82349',

  gold: '#FFC83D',
  goldLight: '#FFE999',
  goldDark: '#D98E04',

  mint: '#2EE59D',
  mintLight: '#9CFAD3',
  mintDark: '#129E69',

  // رنگ‌های هایلایت روشن اختصاصی برای متن روی کادر نیلی تیره (کنتراست بالای ۸.۵:۱ تا ۱۴:۱)
  textPrimary: '#FFFFFF',
  textSecondary: '#E4EAFF',
  textCyan: '#5CF7EB',
  textCoral: '#FF85A1',
  textGold: '#FFE066',
  textMint: '#6EF5BE',

  // پوست دست فلت دوپله (Cel-Shaded)
  skinLight: '#FFC9A8',
  skinMid: '#F39E74',
  skinShadow: '#D1744F',
  nailFill: '#FFE9DC',
  sleeveMain: '#4E42C6',
  sleeveDark: '#342A94',

  // بدنه گوشی و شیشه فلت
  phoneBody: '#1B2254',
  phoneBodyDark: '#0E1233',
  phoneRim: '#3E4EA3',
  phoneScreen: '#080C26',
  glassFill: '#5CF2FF',
  glassEdge: '#B8FCFF',

  // دستکش بافتنی پشمی
  gloveLight: '#7361F0',
  gloveMid: '#5141C7',
  gloveDark: '#352896',

  // سطوح روشن و جوهر تیره
  cream: '#FFF9ED',
  inkDark: '#0A0D2E',
} as const;

export const KURZGESAGT_THEME = createTheme('cosmicIndigo', {
  id: 'kurzgesagtIndigo',
  name: 'Kurzgesagt Cosmic Indigo High Contrast',
  bgTop: KURZGESAGT_COLORS.bgDeep,
  bgMid: KURZGESAGT_COLORS.bgMid,
  bgBottom: '#0B0E30',
  bgDeepest: '#040618',
  primary: KURZGESAGT_COLORS.textCyan,
  primarySoft: KURZGESAGT_COLORS.turquoiseLight,
  secondary: KURZGESAGT_COLORS.textGold,
  secondarySoft: KURZGESAGT_COLORS.goldLight,
  accent: '#8B7EFF',
  alert: KURZGESAGT_COLORS.textCoral,
  success: KURZGESAGT_COLORS.textMint,
  textPrimary: KURZGESAGT_COLORS.textPrimary,
  textSecondary: KURZGESAGT_COLORS.textSecondary,
  textMuted: '#99A5DE',
  mistPrimary: 'rgba(42, 52, 132, 0.22)',
  mistSecondary: 'rgba(0, 229, 212, 0.1)',
  glowCore: '#FFFFFF',
  silhouette: '#090C29',
  silhouetteEdge: '#3E4EA3',
  vignetteColor: 'rgba(4, 6, 24, 0.45)',
  grainOpacity: 0,
});
