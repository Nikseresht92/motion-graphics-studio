import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from 'remotion';
import { PALETTE, TYPOGRAPHY } from './constants';

interface WordRevealProps {
  text: string;
  /** فریم شروع انیمیشن نسبت به شروع صحنه */
  delay?: number;
  /** فاصله بین ظاهر شدن هر کلمه (به فریم) */
  stagger?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: 'center' | 'right' | 'left';
  lineHeight?: number;
  maxWidth?: number | string;
}

/**
 * نمایش کلمه‌به‌کلمه متن فارسی با حرکت فنری نرم
 * (کلمات را با فاصله جدا می‌کند تا چسبندگی حروف فارسی کاملاً سالم بماند)
 */
export const WordReveal: React.FC<WordRevealProps> = ({
  text,
  delay = 0,
  stagger = 3,
  fontSize = TYPOGRAPHY.h1Size,
  fontWeight = 900,
  color = PALETTE.ink,
  align = 'center',
  lineHeight = 1.45,
  maxWidth = '100%',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.trim().split(/\s+/);

  const justifyContent =
    align === 'center'
      ? 'center'
      : align === 'left'
      ? 'flex-end'
      : 'flex-start';

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent,
        columnGap: Math.round(fontSize * 0.28),
        rowGap: Math.round(fontSize * 0.12),
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize,
        fontWeight,
        color,
        lineHeight,
        maxWidth,
        textAlign: align,
      }}
    >
      {words.map((word, index) => {
        const wordFrame = Math.max(0, frame - delay - index * stagger);
        const progress = spring({
          frame: wordFrame,
          fps,
          config: { damping: 14, stiffness: 160, mass: 0.7 },
        });

        const translateY = interpolate(progress, [0, 1], [34, 0]);
        const opacity = interpolate(progress, [0, 0.5], [0, 1], {
          extrapolateRight: 'clamp',
        });

        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: 'inline-block',
              transform: `translateY(${translateY}px)`,
              opacity,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

interface MarkerHighlightProps {
  children: React.ReactNode;
  delay?: number;
  color?: string;
}

/**
 * افکت کشیدن ماژیک هایلایت زیر کلمه کلیدی از راست به چپ (سبک TED-Ed)
 */
export const MarkerHighlight: React.FC<MarkerHighlightProps> = ({
  children,
  delay = 12,
  color = PALETTE.accentGold,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const swipe = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: '0 10px',
        zIndex: 1,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 4,
          height: '44%',
          backgroundColor: color,
          borderRadius: 6,
          transformOrigin: 'right center',
          transform: `scaleX(${swipe}) skewX(-6deg)`,
          zIndex: -1,
          opacity: 0.85,
        }}
      />
      {children}
    </span>
  );
};

interface CutoutBadgeProps {
  label: string;
  delay?: number;
  bgColor?: string;
  textColor?: string;
}

/**
 * برچسب کاغذی با خط دور ضخیم و سایه سخت برای تیتر بخش‌ها (مثل «۰ تا ۸۰ درصد»)
 */
export const CutoutBadge: React.FC<CutoutBadgeProps> = ({
  label,
  delay = 0,
  bgColor = PALETTE.accentGold,
  textColor = PALETTE.ink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 12, stiffness: 170 },
  });

  const rotate = interpolate(pop, [0, 1], [-5, -1.5]);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bgColor,
        color: textColor,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `6px 6px 0px ${PALETTE.shadowHard}`,
        borderRadius: 16,
        padding: '10px 28px',
        fontSize: TYPOGRAPHY.badgeSize,
        fontWeight: 900,
        fontFamily: TYPOGRAPHY.fontFamily,
        direction: 'rtl',
        transform: `scale(${pop}) rotate(${rotate}deg)`,
        opacity: interpolate(pop, [0, 0.3], [0, 1], {
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {label}
    </div>
  );
};

interface PaperCardProps {
  children: React.ReactNode;
  delay?: number;
  shadowColor?: string;
  bgColor?: string;
  padding?: string | number;
  width?: number | string;
}

/**
 * کارت کاغذی استاندارد استودیویی برای نمایش توضیحات و مقایسه‌ها
 */
export const PaperCard: React.FC<PaperCardProps> = ({
  children,
  delay = 0,
  shadowColor = PALETTE.shadowHard,
  bgColor = PALETTE.cardBg,
  padding = '36px 40px',
  width = '100%',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 15, stiffness: 130 },
  });

  const translateY = interpolate(entrance, [0, 1], [48, 0]);
  const scale = interpolate(entrance, [0, 1], [0.94, 1]);

  return (
    <div
      style={{
        width,
        backgroundColor: bgColor,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `12px 12px 0px ${shadowColor}`,
        borderRadius: 26,
        padding,
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        boxSizing: 'border-box',
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity: interpolate(entrance, [0, 0.4], [0, 1], {
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {children}
    </div>
  );
};