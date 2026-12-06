import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';

import React, { createContext, useContext, useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { THEMES, ThemeId, createTheme, resolveTheme } from './themes';
import {
  CinemaTheme,
  EngineConfig,
  EngineQuality,
  SafeZone,
  SafeZonePreset,
  TextDirection,
} from './types';
import { INSTAGRAM_SAFE_ZONE, SAFE_ZONES } from './utils';

export const DEFAULT_FONT_FAMILY =
  "'Vazirmatn', system-ui, -apple-system, 'Segoe UI', sans-serif";

export const DEFAULT_MONO_FAMILY =
  "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace";

const defaultEngineConfig: EngineConfig = {
  theme: THEMES.midnightAmber,
  quality: 'final',
  safeZone: INSTAGRAM_SAFE_ZONE,
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  monoFamily: DEFAULT_MONO_FAMILY,
};

const EngineContext = createContext<EngineConfig>(defaultEngineConfig);

/* ============================================================================
   راهنمای بصری حاشیه امن در استودیو (فقط هنگام دیباگ و چیدمان)
============================================================================ */

interface SafeZoneGuideProps {
  safeZone: SafeZone;
}

const SafeZoneGuideOverlay: React.FC<SafeZoneGuideProps> = ({ safeZone }) => {
  const frameStyle: React.CSSProperties = {
    position: 'absolute',
    top: safeZone.top,
    bottom: safeZone.bottom,
    left: safeZone.left,
    right: safeZone.right,
    border: '2px dashed rgba(45, 212, 191, 0.7)',
    borderRadius: 16,
    boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.45)',
    pointerEvents: 'none',
    zIndex: 9999,
  };

  const labelStyle: React.CSSProperties = {
    position: 'absolute',
    top: -30,
    left: 12,
    padding: '2px 10px',
    borderRadius: 6,
    backgroundColor: 'rgba(2, 12, 16, 0.82)',
    color: '#2DD4BF',
    fontSize: 16,
    fontWeight: 700,
    fontFamily: DEFAULT_MONO_FAMILY,
    direction: 'ltr',
  };

  const dangerTopStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: safeZone.top,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    pointerEvents: 'none',
    zIndex: 9998,
  };

  const dangerBottomStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: safeZone.bottom,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    pointerEvents: 'none',
    zIndex: 9998,
  };

  const dangerRightStyle: React.CSSProperties = {
    position: 'absolute',
    top: safeZone.top,
    bottom: safeZone.bottom,
    right: 0,
    width: safeZone.right,
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    pointerEvents: 'none',
    zIndex: 9998,
  };

  return (
    <>
      <div style={dangerTopStyle} />
      <div style={dangerBottomStyle} />
      <div style={dangerRightStyle} />
      <div style={frameStyle}>
        <span style={labelStyle}>
          SAFE ZONE ({safeZone.top}/{safeZone.right}/{safeZone.bottom}/
          {safeZone.left})
        </span>
      </div>
    </>
  );
};

/* ============================================================================
   Provider اصلی کل انجین (CinemaEngine)
============================================================================ */

export interface CinemaEngineProps {
  /** انتخاب تم با نام آماده (مثل "midnightAmber") یا آبجکت سفارشی CinemaTheme */
  theme?: ThemeId | CinemaTheme;
  /** اصلاح سریع برخی رنگ‌های تم فعال بدون نیاز به ساخت تم جدید */
  themeOverrides?: Partial<CinemaTheme>;
  /** حالت preview برای تست سریع در استودیو و final برای رندر خروجی */
  quality?: EngineQuality;
  /** پریست آماده حاشیه امن (پیش‌فرض: instagram-reels) */
  safeZonePreset?: SafeZonePreset;
  /** تغییر دستی بخشی از حاشیه‌های امن روی پریست انتخابی */
  safeZone?: Partial<SafeZone>;
  /** جهت پیش‌فرض متن (پیش‌فرض: rtl) */
  direction?: TextDirection;
  fontFamily?: string;
  monoFamily?: string;
  /** نمایش خطوط راهنمای حاشیه امن اینستاگرام برای چک کردن چیدمان در استودیو */
  showSafeZoneGuide?: boolean;
  children: React.ReactNode;
}

export const CinemaEngine: React.FC<CinemaEngineProps> = ({
  theme = 'midnightAmber',
  themeOverrides,
  quality = 'final',
  safeZonePreset = 'instagram-reels',
  safeZone,
  direction = 'rtl',
  fontFamily = DEFAULT_FONT_FAMILY,
  monoFamily = DEFAULT_MONO_FAMILY,
  showSafeZoneGuide = false,
  children,
}) => {
  const resolvedTheme = useMemo<CinemaTheme>(() => {
    const base = resolveTheme(theme);
    if (!themeOverrides) {
      return base;
    }
    return createTheme(base, themeOverrides);
  }, [theme, themeOverrides]);

  const resolvedSafeZone = useMemo<SafeZone>(() => {
    const preset = SAFE_ZONES[safeZonePreset] ?? INSTAGRAM_SAFE_ZONE;
    if (!safeZone) {
      return preset;
    }
    return {
      ...preset,
      ...safeZone,
    };
  }, [safeZonePreset, safeZone]);

  const config = useMemo<EngineConfig>(
    () => ({
      theme: resolvedTheme,
      quality,
      safeZone: resolvedSafeZone,
      direction,
      fontFamily,
      monoFamily,
    }),
    [resolvedTheme, quality, resolvedSafeZone, direction, fontFamily, monoFamily]
  );

  const rootStyle = useMemo<React.CSSProperties>(
    () => ({
      backgroundColor: resolvedTheme.bgDeepest,
      color: resolvedTheme.textPrimary,
      fontFamily,
      direction,
      overflow: 'hidden',
    }),
    [resolvedTheme.bgDeepest, resolvedTheme.textPrimary, fontFamily, direction]
  );

  return (
    <EngineContext.Provider value={config}>
      <AbsoluteFill style={rootStyle}>
        {children}
        {showSafeZoneGuide ? (
          <SafeZoneGuideOverlay safeZone={resolvedSafeZone} />
        ) : null}
      </AbsoluteFill>
    </EngineContext.Provider>
  );
};

/* ============================================================================
   هوک‌های دسترسی سریع در کل صحنه‌ها و آبجکت‌ها
============================================================================ */

export const useCinemaEngine = (): EngineConfig => {
  return useContext(EngineContext);
};

export const useCinemaTheme = (): CinemaTheme => {
  return useContext(EngineContext).theme;
};

export const useEngineQuality = (): EngineQuality => {
  return useContext(EngineContext).quality;
};

export const useSafeZone = (): SafeZone => {
  return useContext(EngineContext).safeZone;
};