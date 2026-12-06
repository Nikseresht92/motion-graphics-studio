import { CinemaTheme } from './types';
import { clamp, lerp, withAlpha } from './utils';

/* ============================================================================
   ۱. مجموعه پالت‌های سینمایی آماده (Curated Cinematic Themes)
============================================================================ */

export const THEMES = {
  /**
   * تم برنده و امضای بصری اصلی:
   * سبز نفتی عمیق + نور گرم آمبر + آبی فضایی (مناسب فضا، ناوبری، جاده و علم)
   */
  midnightAmber: {
    id: 'midnightAmber',
    name: 'Midnight Amber',
    bgTop: '#030D11',
    bgMid: '#0E2F39',
    bgBottom: '#06171E',
    bgDeepest: '#02080B',
    primary: '#FF8A3D',
    primarySoft: '#FFC491',
    secondary: '#38BDF8',
    secondarySoft: '#BAE6FD',
    accent: '#2DD4BF',
    alert: '#E85D4A',
    success: '#34D399',
    textPrimary: '#F7F1E8',
    textSecondary: '#B8CFD6',
    textMuted: '#6D8D96',
    mistPrimary: 'rgba(34, 96, 110, 0.44)',
    mistSecondary: 'rgba(255, 146, 74, 0.16)',
    glowCore: '#FFF4DF',
    silhouette: '#03080B',
    silhouetteEdge: '#2B6475',
    vignetteColor: 'rgba(2, 7, 10, 0.92)',
    grainOpacity: 0.08,
  },

  /**
   * تم سخت‌افزار و تکنولوژی مدرن:
   * سرمه‌ای اوبسیدین + آبی الکتریکی + طلایی شارپ (مناسب شارژر، تراشه، وای‌فای، بلوتوث)
   */
  obsidianCyan: {
    id: 'obsidianCyan',
    name: 'Obsidian Cyan',
    bgTop: '#030712',
    bgMid: '#0C213D',
    bgBottom: '#050F21',
    bgDeepest: '#02040A',
    primary: '#22D3EE',
    primarySoft: '#A5F3FC',
    secondary: '#F5B841',
    secondarySoft: '#FDE68A',
    accent: '#818CF8',
    alert: '#F43F5E',
    success: '#2DD4BF',
    textPrimary: '#F1F5F9',
    textSecondary: '#9BB0C7',
    textMuted: '#5B708A',
    mistPrimary: 'rgba(22, 82, 136, 0.42)',
    mistSecondary: 'rgba(34, 211, 238, 0.16)',
    glowCore: '#E6FCFF',
    silhouette: '#03060E',
    silhouetteEdge: '#24527E',
    vignetteColor: 'rgba(2, 4, 10, 0.92)',
    grainOpacity: 0.075,
  },

  /**
   * تم انرژی، هوش مصنوعی و زیست‌فناوری:
   * اسلیت زمردی تیره + سبز درخشان + طلایی ملایم (مناسب باتری، انرژی، AI، زیست)
   */
  emeraldNoir: {
    id: 'emeraldNoir',
    name: 'Emerald Noir',
    bgTop: '#030E0C',
    bgMid: '#0B2E27',
    bgBottom: '#051714',
    bgDeepest: '#020807',
    primary: '#10B981',
    primarySoft: '#86EFAC',
    secondary: '#FBBF24',
    secondarySoft: '#FDE68A',
    accent: '#38BDF8',
    alert: '#FB7185',
    success: '#34D399',
    textPrimary: '#F4F7F5',
    textSecondary: '#A8C8BE',
    textMuted: '#5D8076',
    mistPrimary: 'rgba(16, 102, 82, 0.42)',
    mistSecondary: 'rgba(251, 191, 36, 0.14)',
    glowCore: '#ECFDF5',
    silhouette: '#020A08',
    silhouetteEdge: '#1E6655',
    vignetteColor: 'rgba(2, 8, 7, 0.92)',
    grainOpacity: 0.08,
  },

  /**
   * تم پرانرژی و شکستن باور غلط:
   * ذغالی آتشفشانی + نارنجی مذاب + نقره‌ای یخی (مناسب فیزیک، سرعت، خطرات و هشدارها)
   */
  crimsonVoltage: {
    id: 'crimsonVoltage',
    name: 'Crimson Voltage',
    bgTop: '#0C0508',
    bgMid: '#261119',
    bgBottom: '#12080C',
    bgDeepest: '#070305',
    primary: '#FF5E3A',
    primarySoft: '#FFB19E',
    secondary: '#E2E8F0',
    secondarySoft: '#F8FAFC',
    accent: '#F59E0B',
    alert: '#EF4444',
    success: '#2DD4BF',
    textPrimary: '#FAF5F2',
    textSecondary: '#CEB9BE',
    textMuted: '#81686F',
    mistPrimary: 'rgba(128, 38, 56, 0.38)',
    mistSecondary: 'rgba(255, 94, 58, 0.18)',
    glowCore: '#FFF1EC',
    silhouette: '#090406',
    silhouetteEdge: '#662C38',
    vignetteColor: 'rgba(7, 3, 5, 0.93)',
    grainOpacity: 0.085,
  },

  /**
   * تم کیهانی، اینترنت و پردازش ابری:
   * نیلی عمیق فضا + آبی بنفش + هلویی گرم (مناسب شبکه، سرور، کوانتوم، نجوم)
   */
  cosmicIndigo: {
    id: 'cosmicIndigo',
    name: 'Cosmic Indigo',
    bgTop: '#050614',
    bgMid: '#15193B',
    bgBottom: '#090B21',
    bgDeepest: '#03040D',
    primary: '#818CF8',
    primarySoft: '#C7D2FE',
    secondary: '#FDBA74',
    secondarySoft: '#FFEDD5',
    accent: '#38BDF8',
    alert: '#F43F5E',
    success: '#34D399',
    textPrimary: '#F4F5FA',
    textSecondary: '#B1B7D4',
    textMuted: '#686F94',
    mistPrimary: 'rgba(54, 62, 138, 0.42)',
    mistSecondary: 'rgba(253, 186, 116, 0.14)',
    glowCore: '#EEF2FF',
    silhouette: '#040511',
    silhouetteEdge: '#3C4487',
    vignetteColor: 'rgba(3, 4, 13, 0.93)',
    grainOpacity: 0.08,
  },

  /**
   * تم مینیمال و لوکس:
   * کربن مات + طلایی شامپاینی + آبی اسلیت سرد (مناسب مهندسی دقیق، تاریخچه و گجت‌های پرچم‌دار)
   */
  noirGold: {
    id: 'noirGold',
    name: 'Noir Gold',
    bgTop: '#08090B',
    bgMid: '#1B1E24',
    bgBottom: '#0D0F12',
    bgDeepest: '#040506',
    primary: '#E8B85F',
    primarySoft: '#F6DFB0',
    secondary: '#60A5FA',
    secondarySoft: '#BFDBFE',
    accent: '#2DD4BF',
    alert: '#F87171',
    success: '#4ADE80',
    textPrimary: '#F7F4EE',
    textSecondary: '#C2BEB5',
    textMuted: '#78756E',
    mistPrimary: 'rgba(64, 72, 86, 0.36)',
    mistSecondary: 'rgba(232, 184, 95, 0.15)',
    glowCore: '#FFF8E8',
    silhouette: '#050607',
    silhouetteEdge: '#594D36',
    vignetteColor: 'rgba(4, 5, 6, 0.94)',
    grainOpacity: 0.085,
  },
} satisfies Record<string, CinemaTheme>;

export type ThemeId = keyof typeof THEMES;

/* ============================================================================
   ۲. ابزارهای توسعه، ترکیب و ساخت گرادینت از روی تم
============================================================================ */

/**
 * بازیابی تم چه با نام (ThemeId) و چه با آبجکت سفارشی CinemaTheme
 */
export const resolveTheme = (themeOrId?: ThemeId | CinemaTheme): CinemaTheme => {
  if (!themeOrId) {
    return THEMES.midnightAmber;
  }
  if (typeof themeOrId === 'string') {
    return THEMES[themeOrId] ?? THEMES.midnightAmber;
  }
  return themeOrId;
};

/**
 * ساخت یک تم اختصاصی جدید بر پایه هر کدام از تم‌های موجود بدون تکرار کل رنگ‌ها
 */
export const createTheme = (
  base: ThemeId | CinemaTheme,
  overrides: Partial<CinemaTheme>
): CinemaTheme => {
  const baseTheme = resolveTheme(base);
  return {
    ...baseTheme,
    ...overrides,
    id: overrides.id ?? `${baseTheme.id}-custom`,
  };
};

/**
 * تولید گرادینت عمودی استاندارد پس‌زمینه از روی تم فعال
 */
export const buildBackdropGradient = (theme: CinemaTheme): string => {
  return `linear-gradient(180deg, ${theme.bgTop} 0%, ${theme.bgBottom} 24%, ${theme.bgMid} 56%, ${theme.bgBottom} 84%, ${theme.bgDeepest} 100%)`;
};

/**
 * تولید هاله شعاعی (Radial Glow) هماهنگ با رنگ دلخواه تم برای نورپردازی حجمی
 */
export const buildRadialGlow = (
  color: string,
  peakOpacity = 0.34,
  centerX = '50%',
  centerY = '45%'
): string => {
  return `radial-gradient(ellipse 72% 52% at ${centerX} ${centerY}, ${withAlpha(
    color,
    peakOpacity
  )} 0%, ${withAlpha(color, peakOpacity * 0.28)} 44%, transparent 74%)`;
};

const parseHexRgb = (hex: string): [number, number, number] | null => {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length < 6) {
    return null;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return null;
  }
  return [r, g, b];
};

/**
 * ترکیب نرم دو رنگ HEX با ضریب t (بین ۰ تا ۱) برای ترنزیشن روان نور بین صحنه‌ها
 */
export const blendHexColors = (hexA: string, hexB: string, t: number): string => {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) {
    return t < 0.5 ? hexA : hexB;
  }
  const factor = clamp(t, 0, 1);
  const r = Math.round(lerp(a[0], b[0], factor));
  const g = Math.round(lerp(a[1], b[1], factor));
  const bl = Math.round(lerp(a[2], b[2], factor));
  return `rgb(${r}, ${g}, ${bl})`;
};