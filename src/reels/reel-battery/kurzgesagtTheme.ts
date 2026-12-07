import {
  blendHexColors,
  clamp,
  createTheme,
  smoothstep,
} from '../../engine';
import { TIMING } from './constants';

/**
 * پالت رنگ استودیویی Kurzgesagt مخصوص ریلز باتری و پارکینگ یون‌های لیتیوم
 * الهام‌گرفته از رنگ‌بندی غنی، سایه‌روشن لایه‌ای و کنتراست AAA استودیو
 */
export const KURZGESAGT_BATTERY_COLORS = {
  // پس‌زمینه‌های عمیق فضایی و آزمایشگاهی
  spaceDeep: '#090D29',
  spaceMid: '#131A4A',
  spaceLight: '#1E2A6E',

  // فیروزه‌ای و نعنایی الکتریکی (شارژ سریع ۰ تا ۸۰٪)
  cyan: '#19E3D8',
  cyanLight: '#76FFF7',
  cyanDeep: '#0B7B85',
  mint: '#22DF9E',
  mintLight: '#7CFCD0',
  mintDeep: '#0D7559',

  // کهربایی، طلایی و نارنجی (کاهش سرعت ۸۰ تا ۱۰۰٪)
  gold: '#FFD23F',
  goldLight: '#FFF09E',
  amber: '#FF9A3C',
  amberLight: '#FFC978',
  amberDeep: '#C95A14',

  // مرجانی و سرخ حرارتی (ترافیک، فشار و داغ شدن)
  coral: '#FF4E78',
  coralLight: '#FF93AD',
  heatRed: '#FF2D55',
  heatDeep: '#9E1437',

  // بنفش و سرخابی آزمایشگاهی (باورهای اشتباه و کیهان)
  violet: '#7B61FF',
  violetLight: '#B6A6FF',
  magenta: '#E64AFF',
  indigo: '#24317A',

  // بدنه و سایه سخت سل‌شیدینگ
  cream: '#FFF9EC',
  slateDark: '#12183B',
  slateMid: '#242F63',
  slateLight: '#49589E',

  // پلاک متن کاملاً مات با کنتراست AAA
  plateBg: '#090C28',
  plateBgAlt: '#111640',
  plateShadow: '#030514',
  textPrimary: '#FFFFFF',
  textSecondary: '#E7EEFF',
  textCyan: '#5CF7EB',
  textGold: '#FFE066',
  textAmber: '#FFB463',
  textCoral: '#FF82A0',
  textMint: '#68F7C2',
  textViolet: '#C5B5FF',

  // پالت ماشین‌های برقی داخل پارکینگ اتمی
  carPalette: [
    '#19E3D8', // فیروزه‌ای نئونی
    '#FFD23F', // طلایی خورشیدی
    '#52A8FF', // آبی آسمانی
    '#FF9A3C', // نارنجی کهربایی
    '#22DF9E', // سبز زمردی
    '#FF5E8A', // مرجانی شاد
  ],
} as const;

export const KURZGESAGT_BATTERY_THEME = createTheme('cosmicIndigo', {
  id: 'kurzgesagtBatteryCosmos',
  name: 'Kurzgesagt Lithium Ion Cosmos',
  bgTop: KURZGESAGT_BATTERY_COLORS.spaceDeep,
  bgMid: KURZGESAGT_BATTERY_COLORS.spaceMid,
  bgBottom: '#0B1033',
  bgDeepest: '#030514',
  primary: KURZGESAGT_BATTERY_COLORS.textCyan,
  primarySoft: KURZGESAGT_BATTERY_COLORS.cyanLight,
  secondary: KURZGESAGT_BATTERY_COLORS.textGold,
  secondarySoft: KURZGESAGT_BATTERY_COLORS.goldLight,
  accent: KURZGESAGT_BATTERY_COLORS.violet,
  alert: KURZGESAGT_BATTERY_COLORS.textCoral,
  success: KURZGESAGT_BATTERY_COLORS.textMint,
  textPrimary: KURZGESAGT_BATTERY_COLORS.textPrimary,
  textSecondary: KURZGESAGT_BATTERY_COLORS.textSecondary,
  textMuted: '#A7B8E8',
  mistPrimary: 'rgba(25, 227, 216, 0.14)',
  mistSecondary: 'rgba(255, 210, 63, 0.1)',
  glowCore: '#FFFFFF',
  silhouette: '#090C28',
  silhouetteEdge: '#3D50A6',
  vignetteColor: 'rgba(3, 5, 20, 0.45)',
  grainOpacity: 0,
});

export interface BatteryBeatPalette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  haloColor: string;
  orbitColor: string;
  secondaryColor: string;
  haloY: number;
  heatIntensity?: number;
}

/**
 * ۱۲ اتمسفر رنگی متمایز در طول ۱۰۰ ثانیه ویدئو (تغییر دنیای بصری هر ۵ تا ۶ ثانیه)
 */
export const BATTERY_BEAT_PALETTES: Record<string, BatteryBeatPalette> = {
  // صحنه ۱ — شارژ سریع اولیه (فیروزه‌ای عمیق استودیویی)
  beat01TurboCharge: {
    bgTop: '#081A38',
    bgMid: '#0F365E',
    bgBottom: '#071429',
    haloColor: '#19E3D8',
    orbitColor: '#256C91',
    secondaryColor: '#FFD23F',
    haloY: 910,
    heatIntensity: 0,
  },
  // صحنه ۱ — ترمز ناگهانی روی ۸۰٪ (کهربایی-سرمه‌ای)
  beat02Brake80: {
    bgTop: '#24143D',
    bgMid: '#4A245C',
    bgBottom: '#160D2B',
    haloColor: '#FF9A3C',
    orbitColor: '#8A4870',
    secondaryColor: '#FFD23F',
    haloY: 900,
    heatIntensity: 0.2,
  },
  // صحنه ۱ — مقایسه دو نوار زمان (بنفش آزمایشگاهی)
  beat03TimeCompare: {
    bgTop: '#161142',
    bgMid: '#2D2175',
    bgBottom: '#0E0B2E',
    haloColor: '#7B61FF',
    orbitColor: '#5443AD',
    secondaryColor: '#19E3D8',
    haloY: 880,
    heatIntensity: 0,
  },
  // صحنه ۲ — خط زدن باورهای اشتباه (نیلی-مرجانی)
  beat04Myths: {
    bgTop: '#22103B',
    bgMid: '#3C1B61',
    bgBottom: '#120926',
    haloColor: '#FF4E78',
    orbitColor: '#753382',
    secondaryColor: '#FFD23F',
    haloY: 910,
    heatIntensity: 0.12,
  },
  // صحنه ۲ — مورف باتری به نقشه پارکینگ (زمردی کیهانی)
  beat05ParkingMorph: {
    bgTop: '#07223B',
    bgMid: '#0D4A5E',
    bgBottom: '#061829',
    haloColor: '#22DF9E',
    orbitColor: '#1F7A82',
    secondaryColor: '#FFD23F',
    haloY: 920,
    heatIntensity: 0,
  },
  // صحنه ۲ — معادله برق = ماشین‌ها (سرمه‌ای-طلایی خورشیدی)
  beat06PowerEquation: {
    bgTop: '#191C4A',
    bgMid: '#2B357A',
    bgBottom: '#101236',
    haloColor: '#FFD23F',
    orbitColor: '#5664B8',
    secondaryColor: '#19E3D8',
    haloY: 900,
    heatIntensity: 0,
  },
  // صحنه ۳ — پارکینگ خالی ۰ تا ۸۰٪ (اقیانوس فیروزه‌ای پرانرژی)
  beat07EmptyLotFast: {
    bgTop: '#05253D',
    bgMid: '#0A526B',
    bgBottom: '#061B2E',
    haloColor: '#19E3D8',
    orbitColor: '#1E8099',
    secondaryColor: '#22DF9E',
    haloY: 900,
    heatIntensity: 0,
  },
  // صحنه ۳ — اوج سرعت رسیدن به ۸۰٪ (نعنایی-فیروزه‌ای درخشان)
  beat08Reach80Glow: {
    bgTop: '#062B3A',
    bgMid: '#0F636B',
    bgBottom: '#061D29',
    haloColor: '#22DF9E',
    orbitColor: '#26948D',
    secondaryColor: '#FFD23F',
    haloY: 900,
    heatIntensity: 0,
  },
  // صحنه ۴ — پارکینگ پُر ۸۰ تا ۱۰۰٪ (غروب کهربایی گرم)
  beat09CrowdedAmber: {
    bgTop: '#2B1538',
    bgMid: '#632B45',
    bgBottom: '#1C0E29',
    haloColor: '#FF9A3C',
    orbitColor: '#9E4B5B',
    secondaryColor: '#FFD23F',
    haloY: 900,
    heatIntensity: 0.25,
  },
  // صحنه ۴ — جستجوی دقیق ۴ جای خالی آخر (نارنجی سوخته-نیلی)
  beat10FinalFourSearch: {
    bgTop: '#331630',
    bgMid: '#73323A',
    bgBottom: '#1F0E21',
    haloColor: '#FFB463',
    orbitColor: '#B55548',
    secondaryColor: '#19E3D8',
    haloY: 900,
    heatIntensity: 0.35,
  },
  // صحنه ۵ — هشدار داغ شدن و فشار (آتشفشانی سرخ حرارتی)
  beat11ThermalDanger: {
    bgTop: '#360D24',
    bgMid: '#7D1935',
    bgBottom: '#210716',
    haloColor: '#FF2D55',
    orbitColor: '#B52B4F',
    secondaryColor: '#FF9A3C',
    haloY: 860,
    heatIntensity: 0.9,
  },
  // صحنه ۵ — کاهش سرعت هوشمند و سپر محافظ (زمردی آرام و خنک)
  beat12SmartShield: {
    bgTop: '#072B36',
    bgMid: '#0E6268',
    bgBottom: '#061B24',
    haloColor: '#22DF9E',
    orbitColor: '#228F89',
    secondaryColor: '#FFD23F',
    haloY: 920,
    heatIntensity: 0,
  },
  // صحنه ۶ — قانون طلایی ۸۰٪ و فینال کیهانی (نیلی کیهانی + طلایی-زمردی)
  beat13GoldenRule: {
    bgTop: '#0C1747',
    bgMid: '#1C3680',
    bgBottom: '#081033',
    haloColor: '#22DF9E',
    orbitColor: '#3B62BD',
    secondaryColor: '#FFD23F',
    haloY: 880,
    heatIntensity: 0,
  },
  // صحنه ۶ — پرسش تعاملی پایان (کیهان بنفش-فیروزه‌ای)
  beat14CosmicCta: {
    bgTop: '#161147',
    bgMid: '#2D2785',
    bgBottom: '#0B092E',
    haloColor: '#FFD23F',
    orbitColor: '#5B52BD',
    secondaryColor: '#19E3D8',
    haloY: 860,
    heatIntensity: 0,
  },
};

interface PaletteKeyframe {
  frame: number;
  palette: BatteryBeatPalette;
}

const PALETTE_KEYFRAMES: PaletteKeyframe[] = [
  { frame: TIMING.scene1Hook.from, palette: BATTERY_BEAT_PALETTES.beat01TurboCharge },
  { frame: TIMING.scene1Hook.from + 150, palette: BATTERY_BEAT_PALETTES.beat02Brake80 },
  { frame: TIMING.scene1Hook.from + 270, palette: BATTERY_BEAT_PALETTES.beat03TimeCompare },
  { frame: TIMING.scene2Analogy.from, palette: BATTERY_BEAT_PALETTES.beat04Myths },
  { frame: TIMING.scene2Analogy.from + 210, palette: BATTERY_BEAT_PALETTES.beat05ParkingMorph },
  { frame: TIMING.scene2Analogy.from + 330, palette: BATTERY_BEAT_PALETTES.beat06PowerEquation },
  { frame: TIMING.scene3EmptyLot.from, palette: BATTERY_BEAT_PALETTES.beat07EmptyLotFast },
  { frame: TIMING.scene3EmptyLot.from + 240, palette: BATTERY_BEAT_PALETTES.beat08Reach80Glow },
  { frame: TIMING.scene4CrowdedLot.from, palette: BATTERY_BEAT_PALETTES.beat09CrowdedAmber },
  { frame: TIMING.scene4CrowdedLot.from + 260, palette: BATTERY_BEAT_PALETTES.beat10FinalFourSearch },
  { frame: TIMING.scene5HeatReason.from, palette: BATTERY_BEAT_PALETTES.beat11ThermalDanger },
  { frame: TIMING.scene5HeatReason.from + 395, palette: BATTERY_BEAT_PALETTES.beat12SmartShield },
  { frame: TIMING.scene6Outro.from, palette: BATTERY_BEAT_PALETTES.beat13GoldenRule },
  { frame: TIMING.scene6Outro.from + 210, palette: BATTERY_BEAT_PALETTES.beat14CosmicCta },
];

const TRANSITION_BLEND_FRAMES = 18;

/**
 * دریافت پالت رنگی پس‌زمینه با گذار بسیار نرم بین ۱۴ پلان کلیدی
 */
export const getBatteryBeatPalette = (frame: number): BatteryBeatPalette => {
  let activeIdx = 0;
  for (let i = 0; i < PALETTE_KEYFRAMES.length; i++) {
    if (frame >= PALETTE_KEYFRAMES[i].frame) {
      activeIdx = i;
    }
  }

  const current = PALETTE_KEYFRAMES[activeIdx];
  if (activeIdx === 0) {
    return current.palette;
  }

  const prev = PALETTE_KEYFRAMES[activeIdx - 1];
  const localDelta = frame - current.frame;
  if (localDelta >= TRANSITION_BLEND_FRAMES) {
    return current.palette;
  }

  const t = smoothstep(0, 1, clamp(localDelta / TRANSITION_BLEND_FRAMES, 0, 1));
  return {
    bgTop: blendHexColors(prev.palette.bgTop, current.palette.bgTop, t),
    bgMid: blendHexColors(prev.palette.bgMid, current.palette.bgMid, t),
    bgBottom: blendHexColors(prev.palette.bgBottom, current.palette.bgBottom, t),
    haloColor: blendHexColors(prev.palette.haloColor, current.palette.haloColor, t),
    orbitColor: blendHexColors(prev.palette.orbitColor, current.palette.orbitColor, t),
    secondaryColor: blendHexColors(
      prev.palette.secondaryColor,
      current.palette.secondaryColor,
      t
    ),
    haloY: prev.palette.haloY + (current.palette.haloY - prev.palette.haloY) * t,
    heatIntensity:
      (prev.palette.heatIntensity ?? 0) +
      ((current.palette.heatIntensity ?? 0) - (prev.palette.heatIntensity ?? 0)) * t,
  };
};
