import { createTheme } from '../../engine';

/**
 * پالت جامع سبک استودیویی Kurzgesagt برای ریلز ۱۴ پلانه شارژ بی‌سیم
 * شامل رنگ‌های پایه، گرادیان‌های چندلایه برای هر ۱۴ پلان و رنگ‌های متنی با کنتراست AAA.
 */
export const KURZGESAGT_COLORS = {
  // پس‌زمینه نیلی فضایی پایه
  bgDeep: '#070921',
  bgMid: '#0F123A',
  bgLift: '#161A4D',
  orbitRing: '#262D73',

  // سطح کادر فلت تیره پشت تیترها، کال‌اوت‌ها و برچسب‌ها (تضمین خوانایی روی هر ۱۴ پس‌زمینه)
  plateBg: '#0A0D2E',
  plateBgAlt: '#111645',
  plateShadow: '#040618',
  plateDivider: '#262E6E',

  // رنگ‌های زنده استودیویی Kurzgesagt
  turquoise: '#00E5D4',
  turquoiseLight: '#8CFDF3',
  turquoiseDark: '#00918E',

  coral: '#FF4D6D',
  coralLight: '#FF9BB0',
  coralDark: '#C82349',

  gold: '#FFC83D',
  goldLight: '#FFE999',
  goldDark: '#D98E04',

  mint: '#2EE59D',
  mintLight: '#9CFAD3',
  mintDark: '#129E69',

  purple: '#846BFF',
  purpleLight: '#BEB0FF',
  purpleDark: '#4A34B8',

  magenta: '#FF47A3',
  magentaLight: '#FF9ED0',

  // پالت مسِ گرادیانی و اتمی
  copperLight: '#FFD97D',
  copperMain: '#FF8C42',
  copperMid: '#E86128',
  copperDark: '#A33312',

  // پالت گرمای هدررفت و دوربین حرارتی
  heatYellow: '#FFE169',
  heatOrange: '#FF7B29',
  heatRed: '#FF3657',
  heatDark: '#7A112B',

  // پالت استخر آب آفتابی
  waterHighlight: '#C4FDFF',
  waterSurface: '#21E6EA',
  waterMid: '#00A3C4',
  waterDeep: '#084D7E',
  waterRim: '#324096',
  tileLight: '#28357A',
  tileDark: '#1A2357',

  // پالت میز کار شبانه (پلان ۱)
  woodTop: '#8C4D3B',
  woodFront: '#5E2E26',
  woodShadow: '#3A1918',
  lampYellow: '#FFE27A',
  lampBody: '#FF6B57',

  // پالت برد الکترونیکی PCB (پلان ۱۰)
  pcbDeep: '#062624',
  pcbMid: '#0C3D38',
  pcbTrace: '#1AD69D',
  pcbGold: '#FFD15C',

  // پالت آهن‌ربای مگ‌سیف (قطب N و S)
  magnetSilver: '#E3ECFF',
  magnetSilverDark: '#8798D1',
  magnetNorth: '#FF4D6D',
  magnetSouth: '#00E5D4',

  // بدنه گوشی و پد شارژر
  phoneBody: '#1D255E',
  phoneBodyDark: '#0D1236',
  phoneRim: '#4A5CC2',
  phoneScreen: '#080C26',
  padBody: '#222B6B',
  padTop: '#334091',
  padDark: '#10153A',
  padRim: '#5A6ED4',

  // رنگ‌های هایلایت روشن اختصاصی برای متن روی کادر نیلی تیره (کنتراست بالای ۸.۵:۱ تا ۱۴:۱)
  textPrimary: '#FFFFFF',
  textSecondary: '#E4EAFF',
  textCyan: '#5CF7EB',
  textCoral: '#FF85A1',
  textGold: '#FFE066',
  textMint: '#6EF5BE',
  textCopper: '#FFB26B',

  cream: '#FFF9ED',
  inkDark: '#0A0D2E',
} as const;

export interface BeatMoodPalette {
  id: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  haloColor: string;
  secondaryColor: string;
  orbitColor: string;
  haloY: number;
  heatIntensity?: number;
}

/**
 * ۱۴ حال‌وهوای رنگی متمایز برای ۱۴ پلان ۴ تا ۵ ثانیه‌ای
 * (سرمه‌ای گرم، بنفش عمیق، بنفش شاهانه، فیروزه‌ای آزمایشگاهی، مسی، کهربایی، فیروزه‌ای فضایی،
 *  آبی استخری، لاجوردی طلایی، زمردی PCB، فیروزه‌ای شفاف، نارنجی غروبی، قرمز حرارتی و نعنایی کیهانی)
 */
export const BEAT_PALETTES: Record<string, BeatMoodPalette> = {
  beat01Desk: {
    id: 'beat01Desk',
    bgTop: '#0B1033',
    bgMid: '#181E52',
    bgBottom: '#231D47',
    haloColor: '#FFC83D',
    secondaryColor: '#00E5D4',
    orbitColor: '#3A4391',
    haloY: 940,
  },
  beat02MacroGap: {
    id: 'beat02MacroGap',
    bgTop: '#140933',
    bgMid: '#241157',
    bgBottom: '#160B38',
    haloColor: '#FF4D6D',
    secondaryColor: '#FFE066',
    orbitColor: '#4E2A9E',
    haloY: 920,
  },
  beat03WifiMyth: {
    id: 'beat03WifiMyth',
    bgTop: '#1D0A3B',
    bgMid: '#311363',
    bgBottom: '#1B0C40',
    haloColor: '#FF47A3',
    secondaryColor: '#9C7BFF',
    orbitColor: '#5D2CA8',
    haloY: 910,
  },
  beat04XrayLab: {
    id: 'beat04XrayLab',
    bgTop: '#041C2E',
    bgMid: '#07344F',
    bgBottom: '#052036',
    haloColor: '#00E5D4',
    secondaryColor: '#7CFBF0',
    orbitColor: '#136085',
    haloY: 920,
  },
  beat05CopperCutaway: {
    id: 'beat05CopperCutaway',
    bgTop: '#1A0E2E',
    bgMid: '#2E1842',
    bgBottom: '#1A0F29',
    haloColor: '#FF8C42',
    secondaryColor: '#FFD166',
    orbitColor: '#693459',
    haloY: 930,
  },
  beat06AtomicWire: {
    id: 'beat06AtomicWire',
    bgTop: '#24110A',
    bgMid: '#4A1F14',
    bgBottom: '#210E0B',
    haloColor: '#FF8C42',
    secondaryColor: '#FFE169',
    orbitColor: '#8C3B22',
    haloY: 940,
  },
  beat07MagneticSpace: {
    id: 'beat07MagneticSpace',
    bgTop: '#061538',
    bgMid: '#0B2B63',
    bgBottom: '#07173D',
    haloColor: '#00E5D4',
    secondaryColor: '#FFC83D',
    orbitColor: '#1C539E',
    haloY: 940,
  },
  beat08WaterPool: {
    id: 'beat08WaterPool',
    bgTop: '#04274A',
    bgMid: '#084D7A',
    bgBottom: '#063359',
    haloColor: '#21E6EA',
    secondaryColor: '#FFE066',
    orbitColor: '#1775A8',
    haloY: 950,
  },
  beat09InductionLab: {
    id: 'beat09InductionLab',
    bgTop: '#081442',
    bgMid: '#12266B',
    bgBottom: '#0A1747',
    haloColor: '#FFC83D',
    secondaryColor: '#00E5D4',
    orbitColor: '#2948A3',
    haloY: 920,
  },
  beat10CircuitHighway: {
    id: 'beat10CircuitHighway',
    bgTop: '#04211E',
    bgMid: '#0A3B36',
    bgBottom: '#052420',
    haloColor: '#2EE59D',
    secondaryColor: '#FFD15C',
    orbitColor: '#146E62',
    haloY: 910,
  },
  beat11PureAirGap: {
    id: 'beat11PureAirGap',
    bgTop: '#071B3B',
    bgMid: '#0E3463',
    bgBottom: '#081E42',
    haloColor: '#5CF7EB',
    secondaryColor: '#6EF5BE',
    orbitColor: '#22619E',
    haloY: 925,
  },
  beat12DriftOrange: {
    id: 'beat12DriftOrange',
    bgTop: '#291026',
    bgMid: '#521B2E',
    bgBottom: '#2B101E',
    haloColor: '#FF7B29',
    secondaryColor: '#FFE169',
    orbitColor: '#8F3144',
    haloY: 920,
    heatIntensity: 0.45,
  },
  beat13ThermalHeat: {
    id: 'beat13ThermalHeat',
    bgTop: '#33091B',
    bgMid: '#631326',
    bgBottom: '#3B0C18',
    haloColor: '#FF3657',
    secondaryColor: '#FFE169',
    orbitColor: '#A82438',
    haloY: 915,
    heatIntensity: 0.95,
  },
  beat14MagSafeMint: {
    id: 'beat14MagSafeMint',
    bgTop: '#052436',
    bgMid: '#0A445C',
    bgBottom: '#06283B',
    haloColor: '#2EE59D',
    secondaryColor: '#5CF7EB',
    orbitColor: '#197594',
    haloY: 910,
  },
  beat14OutroCosmic: {
    id: 'beat14OutroCosmic',
    bgTop: '#080B2B',
    bgMid: '#151B54',
    bgBottom: '#0B1038',
    haloColor: '#00E5D4',
    secondaryColor: '#FFC83D',
    orbitColor: '#303B94',
    haloY: 710,
  },
};

export const KURZGESAGT_WIRELESS_THEME = createTheme('cosmicIndigo', {
  id: 'kurzgesagtWirelessIndigo',
  name: 'Kurzgesagt Wireless Multi-World',
  bgTop: KURZGESAGT_COLORS.bgDeep,
  bgMid: KURZGESAGT_COLORS.bgMid,
  bgBottom: '#0B0E30',
  bgDeepest: '#040618',
  primary: KURZGESAGT_COLORS.textCyan,
  primarySoft: KURZGESAGT_COLORS.turquoiseLight,
  secondary: KURZGESAGT_COLORS.textGold,
  secondarySoft: KURZGESAGT_COLORS.goldLight,
  accent: KURZGESAGT_COLORS.purple,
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
