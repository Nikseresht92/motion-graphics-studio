import React, { useMemo } from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useCinemaEngine } from './context';
import {
  TitleRevealPreset,
  TitleToken,
  TitleVerticalSlot,
} from './types';
import {
  MOTION_SPRINGS,
  breathingWave,
  clamp,
  formatPersianNumber,
  lerp,
  progressInRange,
  resolveEasing,
  toPersianDigits,
  withAlpha,
} from './utils';

/* ============================================================================
   تجزیه هوشمند متن به خطوط و کلمات (پشتیبانی از *هایلایت* و \n در متن فارسی)
============================================================================ */

const parseLineTokens = (line: string): TitleToken[] => {
  const tokens: TitleToken[] = [];
  const segments = line.split(/(\*[^*]+\*)/g);

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg) {
      continue;
    }

    const isHighlighted =
      seg.length >= 2 && seg.startsWith('*') && seg.endsWith('*');
    const cleanText = isHighlighted ? seg.slice(1, -1) : seg;
    const words = cleanText.trim().split(/\s+/).filter(Boolean);

    for (let j = 0; j < words.length; j++) {
      tokens.push({
        text: words[j],
        highlight: isHighlighted,
      });
    }
  }

  return tokens;
};

const normalizeTitleLines = (
  text: string | TitleToken[],
  persianDigits: boolean
): TitleToken[][] => {
  if (Array.isArray(text)) {
    const lines: TitleToken[][] = [[]];
    for (let i = 0; i < text.length; i++) {
      const token = text[i];
      if (token.text === '\n') {
        lines.push([]);
        continue;
      }
      lines[lines.length - 1].push({
        ...token,
        text: persianDigits ? toPersianDigits(token.text) : token.text,
      });
    }
    return lines.filter((line) => line.length > 0);
  }

  const processed = persianDigits ? toPersianDigits(text) : text;
  return processed
    .split('\n')
    .map((line) => parseLineTokens(line))
    .filter((line) => line.length > 0);
};

/* ============================================================================
   ۱. کامپوننت اصلی تیتر سینمایی کلمه‌به‌کلمه (KineticTitle)
============================================================================ */

export interface KineticTitleProps {
  /**
   * متن اصلی تیتر.
   * می‌توانید کلمات کلیدی را بین دو ستاره بگذارید: "مغز *گوشی* چطور می‌فهمد؟"
   * برای خط جدید از \n استفاده کنید، یا آرایه دقیق TitleToken[] بدهید.
   */
  text: string | TitleToken[];
  /** برچسب کوتاه بالای تیتر (مثلاً «واقعیت اول» یا «فاز ۲») */
  eyebrow?: string;
  /** زیرتیتر کوتاه و ملایم زیر تیتر اصلی */
  subtitle?: string;
  /** جایگاه عمودی هوشمند داخل حاشیه امن اینستاگرام */
  slot?: TitleVerticalSlot;
  /** جابه‌جایی ظریف عمودی نسبت به جایگاه انتخابی (پیکسل) */
  offsetY?: number;
  /** مختصات عمودی دقیق فقط وقتی slot="custom" باشد */
  customY?: number;
  /** تراز افقی متن */
  align?: 'center' | 'right' | 'left';
  /** فریم شروع ورود تیتر (نسبی داخل صحنه) */
  startFrame?: number;
  /** فاصله زمانی بین ورود هر کلمه (به فریم) */
  staggerFrames?: number;
  /** سبک انیمیشن ورود کلمات */
  reveal?: TitleRevealPreset;
  /** فریم شروع محو شدن و خروج تیتر (اختیاری) */
  exitFrame?: number;
  /** طول انیمیشن خروج به فریم */
  exitDuration?: number;
  /** اندازه فونت تیتر اصلی (پیکسل) */
  fontSize?: number;
  /** وزن فونت تیتر اصلی */
  fontWeight?: number;
  /** فاصله خطوط */
  lineHeight?: number;
  /** رنگ متن عادی (پیش‌فرض theme.textPrimary) */
  color?: string;
  /** رنگ کلمات هایلایت‌شده (پیش‌فرض theme.primary) */
  highlightColor?: string;
  /** نمایش خط نور ظریف سینمایی زیر یا بالای برچسب */
  showAccentLine?: boolean;
  /** هاله بسیار ملایم پشت تیتر برای خوانایی تضمینی روی پس‌زمینه‌های پرنور */
  scrimOpacity?: number;
  /** تبدیل خودکار ارقام انگلیسی داخل متن به ارقام فارسی */
  persianDigits?: boolean;
  /** حداکثر عرض بلاک متن (پیکسل) */
  maxWidth?: number;
}

export const KineticTitle: React.FC<KineticTitleProps> = ({
  text,
  eyebrow,
  subtitle,
  slot = 'top',
  offsetY = 0,
  customY = 960,
  align = 'center',
  startFrame = 0,
  staggerFrames = 4,
  reveal = 'rise',
  exitFrame,
  exitDuration = 14,
  fontSize = 68,
  fontWeight = 900,
  lineHeight = 1.28,
  color,
  highlightColor,
  showAccentLine = false,
  scrimOpacity = 0.34,
  persianDigits = true,
  maxWidth = 880,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, quality, safeZone, fontFamily, direction } = useCinemaEngine();

  const lines = useMemo(
    () => normalizeTitleLines(text, persianDigits),
    [text, persianDigits]
  );

  const resolvedColor = color ?? theme.textPrimary;
  const resolvedHighlight = highlightColor ?? theme.primary;

  // محاسبه خروج نرم در صورت تعریف exitFrame
  const exitProgress =
    typeof exitFrame === 'number'
      ? resolveEasing('easeIn')(
          progressInRange(frame, exitFrame, exitFrame + Math.max(1, exitDuration))
        )
      : 0;

  if (frame < startFrame - 1 || exitProgress >= 0.999) {
    return null;
  }

  const containerOpacity = 1 - exitProgress;
  const containerExitY = -18 * exitProgress;

  // انیمیشن برچسب بالا (eyebrow)
  const eyebrowSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  // محاسبه تعداد کل کلمات برای زمان‌بندی دقیق زیرتیتر
  let totalWords = 0;
  for (let i = 0; i < lines.length; i++) {
    totalWords += lines[i].length;
  }

  const subtitleStart =
    startFrame + Math.max(8, totalWords * staggerFrames + 5);
  const subtitleSpring = spring({
    frame: Math.max(0, frame - subtitleStart),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  const justifyContent: React.CSSProperties['justifyContent'] =
    align === 'right'
      ? 'flex-start'
      : align === 'left'
        ? 'flex-end'
        : 'center';

  const alignItems: React.CSSProperties['alignItems'] =
    align === 'right'
      ? 'flex-start'
      : align === 'left'
        ? 'flex-end'
        : 'center';

  const positionStyle: React.CSSProperties =
    slot === 'top'
      ? {
          position: 'absolute',
          top: safeZone.top + offsetY,
          left: safeZone.left,
          right: safeZone.right,
        }
      : slot === 'bottom'
        ? {
            position: 'absolute',
            bottom: safeZone.bottom - offsetY,
            left: safeZone.left,
            right: safeZone.right,
          }
        : slot === 'custom'
          ? {
              position: 'absolute',
              top: customY + offsetY,
              left: safeZone.left,
              right: safeZone.right,
              transform: 'translateY(-50%)',
            }
          : {
              position: 'absolute',
              top: safeZone.top + offsetY,
              bottom: safeZone.bottom - offsetY,
              left: safeZone.left,
              right: safeZone.right,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            };

  const outerStyle: React.CSSProperties = {
    ...positionStyle,
    display: 'flex',
    flexDirection: 'column',
    alignItems,
    textAlign: align,
    direction,
    fontFamily,
    opacity: containerOpacity,
    pointerEvents: 'none',
    zIndex: 40,
  };

  const innerBlockStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    maxWidth,
    display: 'flex',
    flexDirection: 'column',
    alignItems,
    transform:
      Math.abs(containerExitY) > 0.1
        ? `translate3d(0, ${containerExitY.toFixed(2)}px, 0)`
        : undefined,
  };

  // سایه نرم و نامحسوس پشت متن (بدون کادر یا لبه‌ی مشخص) برای خوانایی تضمینی
  const scrimStyle: React.CSSProperties = {
    position: 'absolute',
    inset: '-36px -64px',
    background: `radial-gradient(ellipse 68% 62% at 50% 50%, ${withAlpha(
      theme.bgDeepest,
      scrimOpacity
    )} 0%, ${withAlpha(theme.bgDeepest, scrimOpacity * 0.35)} 56%, transparent 82%)`,
    pointerEvents: 'none',
    zIndex: -1,
  };

  const eyebrowStyle: React.CSSProperties = {
    fontSize: Math.max(22, Math.round(fontSize * 0.36)),
    fontWeight: 700,
    color: resolvedHighlight,
    letterSpacing: '0.02em',
    marginBottom: 14,
    opacity: clamp(eyebrowSpring, 0, 1),
    transform: `translate3d(0, ${lerp(16, 0, eyebrowSpring).toFixed(2)}px, 0)`,
    textShadow: `0 2px 16px ${withAlpha(theme.bgDeepest, 0.85)}, 0 0 22px ${withAlpha(
      resolvedHighlight,
      0.38
    )}`,
  };

  const accentLineWidth = lerp(0, 126, clamp(eyebrowSpring, 0, 1));
  const accentLineStyle: React.CSSProperties = {
    width: accentLineWidth,
    height: 3,
    borderRadius: 999,
    marginBottom: 18,
    background: `linear-gradient(90deg, transparent 0%, ${resolvedHighlight} 45%, ${theme.glowCore} 50%, ${resolvedHighlight} 55%, transparent 100%)`,
    boxShadow: `0 0 18px ${withAlpha(resolvedHighlight, 0.72)}`,
    opacity: clamp(eyebrowSpring, 0, 1),
  };

  const subtitleStyle: React.CSSProperties = {
    marginTop: 18,
    fontSize: Math.max(26, Math.round(fontSize * 0.45)),
    fontWeight: 500,
    lineHeight: 1.5,
    color: theme.textSecondary,
    maxWidth: Math.round(maxWidth * 0.92),
    opacity: clamp(subtitleSpring, 0, 1),
    transform: `translate3d(0, ${lerp(18, 0, subtitleSpring).toFixed(2)}px, 0)`,
    textShadow: `0 3px 18px ${withAlpha(theme.bgDeepest, 0.92)}`,
  };

  const wordGap = Math.max(12, Math.round(fontSize * 0.27));
  const highlightPulse = breathingWave(frame, 0.055, 0.88, 1.06);
  let globalWordIdx = 0;

  return (
    <div style={outerStyle}>
      <div style={innerBlockStyle}>
        {scrimOpacity > 0.01 ? <div style={scrimStyle} /> : null}

        {eyebrow ? (
          <div style={eyebrowStyle}>
            {persianDigits ? toPersianDigits(eyebrow) : eyebrow}
          </div>
        ) : null}

        {showAccentLine ? <div style={accentLineStyle} /> : null}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems,
            width: '100%',
            gap: Math.round(fontSize * 0.12),
          }}
        >
          {lines.map((lineTokens, lineIdx) => (
            <div
              key={lineIdx}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent,
                alignItems: 'baseline',
                columnGap: wordGap,
                rowGap: Math.round(fontSize * 0.14),
                fontSize,
                fontWeight,
                lineHeight,
                width: '100%',
              }}
            >
              {lineTokens.map((token, tokenIdx) => {
                const currentIdx = globalWordIdx++;
                const wordDelay = startFrame + currentIdx * staggerFrames;
                const localF = frame - wordDelay;

                const springPreset =
                  reveal === 'scale-pop'
                    ? MOTION_SPRINGS.pop
                    : reveal === 'mask-wipe'
                      ? MOTION_SPRINGS.smooth
                      : MOTION_SPRINGS.cinematic;

                const progress =
                  localF < 0
                    ? 0
                    : spring({
                        frame: localF,
                        fps,
                        config: springPreset,
                      });

                const clampedP = clamp(progress, 0, 1);
                const tokenColor = token.color
                  ? token.color
                  : token.highlight
                    ? resolvedHighlight
                    : resolvedColor;

                const tokenShadow = token.highlight
                  ? `0 6px 26px ${withAlpha(
                      theme.bgDeepest,
                      0.92
                    )}, 0 0 ${Math.round(28 * highlightPulse)}px ${withAlpha(
                      tokenColor,
                      0.56
                    )}, 0 0 10px ${withAlpha(theme.glowCore, 0.22)}`
                  : `0 6px 24px ${withAlpha(
                      theme.bgDeepest,
                      0.92
                    )}, 0 2px 6px ${withAlpha(theme.bgDeepest, 0.78)}`;

                if (reveal === 'mask-wipe') {
                  const slidePct = lerp(112, 0, clampedP);
                  return (
                    <span
                      key={`${lineIdx}-${tokenIdx}`}
                      style={{
                        display: 'inline-block',
                        overflow: 'hidden',
                        paddingTop: '0.08em',
                        paddingBottom: '0.16em',
                        marginTop: '-0.08em',
                        marginBottom: '-0.16em',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          color: tokenColor,
                          textShadow: tokenShadow,
                          opacity: interpolate(clampedP, [0, 0.25], [0, 1], {
                            extrapolateLeft: 'clamp',
                            extrapolateRight: 'clamp',
                          }),
                          transform: `translate3d(0, ${slidePct.toFixed(1)}%, 0)`,
                        }}
                      >
                        {token.text}
                      </span>
                    </span>
                  );
                }

                let translateY = 0;
                let scale = 1;
                let blurPx = 0;

                if (reveal === 'rise') {
                  translateY = lerp(34, 0, progress);
                  blurPx =
                    quality === 'preview' ? 0 : lerp(4.5, 0, clampedP);
                } else if (reveal === 'blur-in') {
                  translateY = lerp(10, 0, clampedP);
                  scale = lerp(0.94, 1, clampedP);
                  blurPx =
                    quality === 'preview'
                      ? lerp(3, 0, clampedP)
                      : lerp(11, 0, clampedP);
                } else if (reveal === 'scale-pop') {
                  translateY = lerp(18, 0, progress);
                  scale = lerp(0.76, 1, progress);
                }

                const wordStyle: React.CSSProperties = {
                  display: 'inline-block',
                  color: tokenColor,
                  textShadow: tokenShadow,
                  opacity: interpolate(clampedP, [0, 0.35], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  transform: `translate3d(0, ${translateY.toFixed(
                    2
                  )}px, 0) scale(${scale.toFixed(4)})`,
                  filter:
                    blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                };

                return (
                  <span key={`${lineIdx}-${tokenIdx}`} style={wordStyle}>
                    {token.text}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {subtitle ? (
          <div style={subtitleStyle}>
            {persianDigits ? toPersianDigits(subtitle) : subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/* ============================================================================
   ۲. نمایشگر عددی / کوبنده سینمایی (HeroCallout)
============================================================================ */

export interface HeroCalloutProps {
  /** مقدار ثابت (متنی) یا عدد نهایی برای شمارش متحرک */
  value: string | number;
  /** اگر countFrom داده شود و value عدد باشد، عدد به صورت نرم شمارش می‌شود */
  countFrom?: number;
  /** تعداد رقم اعشار هنگام شمارش */
  fractionDigits?: number;
  /** پیشوند یا پسوند چسبیده به عدد (مثلاً "٪" یا "+") */
  prefix?: string;
  suffix?: string;
  /** واحد اندازه‌گیری یا توضیح کوتاه زیر عدد (مثلاً «کیلومتر بالای زمین») */
  unit?: string;
  /** برچسب بالای عدد (اختیاری) */
  label?: string;
  /** جایگاه عمودی */
  slot?: TitleVerticalSlot;
  offsetY?: number;
  customY?: number;
  /** فریم شروع و مدت شمارش */
  startFrame?: number;
  countDuration?: number;
  exitFrame?: number;
  exitDuration?: number;
  /** رنگ عدد اصلی (پیش‌فرض theme.primary) */
  accentColor?: string;
  /** اندازه فونت عدد اصلی */
  valueSize?: number;
  persianDigits?: boolean;
}

export const HeroCallout: React.FC<HeroCalloutProps> = ({
  value,
  countFrom,
  fractionDigits = 0,
  prefix = '',
  suffix = '',
  unit,
  label,
  slot = 'center',
  offsetY = 0,
  customY = 960,
  startFrame = 0,
  countDuration = 30,
  exitFrame,
  exitDuration = 14,
  accentColor,
  valueSize = 112,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, safeZone, fontFamily, direction } = useCinemaEngine();

  const exitProgress =
    typeof exitFrame === 'number'
      ? resolveEasing('easeIn')(
          progressInRange(frame, exitFrame, exitFrame + Math.max(1, exitDuration))
        )
      : 0;

  if (frame < startFrame || exitProgress >= 0.999) {
    return null;
  }

  const localF = frame - startFrame;
  const resolvedAccent = accentColor ?? theme.primary;
  const enterSpring = spring({
    frame: localF,
    fps,
    config: MOTION_SPRINGS.snappy,
  });

  const unitSpring = spring({
    frame: Math.max(0, localF - 7),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  // محاسبه متن نمایشی عدد (پشتیبانی از شمارنده نرم)
  let displayValue: string;
  if (typeof value === 'number') {
    const startNum = typeof countFrom === 'number' ? countFrom : value;
    const countT = resolveEasing('easeOut')(
      progressInRange(localF, 0, Math.max(1, countDuration))
    );
    const currentNum = lerp(startNum, value, countT);
    displayValue = persianDigits
      ? formatPersianNumber(currentNum, fractionDigits)
      : currentNum.toFixed(fractionDigits);
  } else {
    displayValue = persianDigits ? toPersianDigits(value) : value;
  }

  const fullDisplay = `${persianDigits ? toPersianDigits(prefix) : prefix}${displayValue}${
    persianDigits ? toPersianDigits(suffix) : suffix
  }`;

  const positionStyle: React.CSSProperties =
    slot === 'top'
      ? {
          position: 'absolute',
          top: safeZone.top + offsetY,
          left: safeZone.left,
          right: safeZone.right,
        }
      : slot === 'bottom'
        ? {
            position: 'absolute',
            bottom: safeZone.bottom - offsetY,
            left: safeZone.left,
            right: safeZone.right,
          }
        : slot === 'custom'
          ? {
              position: 'absolute',
              top: customY + offsetY,
              left: safeZone.left,
              right: safeZone.right,
              transform: 'translateY(-50%)',
            }
          : {
              position: 'absolute',
              top: safeZone.top + offsetY,
              bottom: safeZone.bottom - offsetY,
              left: safeZone.left,
              right: safeZone.right,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            };

  const breath = breathingWave(frame, 0.05, 0.9, 1.05);

  const outerStyle: React.CSSProperties = {
    ...positionStyle,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    fontFamily,
    direction,
    opacity: clamp(enterSpring, 0, 1) * (1 - exitProgress),
    pointerEvents: 'none',
    zIndex: 42,
  };

  const haloStyle: React.CSSProperties = {
    position: 'absolute',
    width: Math.round(valueSize * 4.4),
    height: Math.round(valueSize * 2.1),
    borderRadius: '50%',
    background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${withAlpha(
      resolvedAccent,
      0.24
    )} 0%, ${withAlpha(theme.bgDeepest, 0.38)} 56%, transparent 80%)`,
    mixBlendMode: 'screen',
    opacity: breath,
    pointerEvents: 'none',
    zIndex: -1,
  };

  const numberStyle: React.CSSProperties = {
    fontSize: valueSize,
    fontWeight: 900,
    lineHeight: 1.05,
    color: resolvedAccent,
    fontVariantNumeric: 'tabular-nums',
    transform: `scale(${lerp(0.84, 1, enterSpring).toFixed(4)}) translate3d(0, ${(
      lerp(22, 0, enterSpring) -
      16 * exitProgress
    ).toFixed(2)}px, 0)`,
    textShadow: `0 10px 32px ${withAlpha(
      theme.bgDeepest,
      0.95
    )}, 0 0 38px ${withAlpha(resolvedAccent, 0.52)}, 0 0 12px ${withAlpha(
      theme.glowCore,
      0.28
    )}`,
  };

  const labelStyle: React.CSSProperties = {
    fontSize: Math.max(24, Math.round(valueSize * 0.25)),
    fontWeight: 700,
    color: theme.textSecondary,
    marginBottom: 8,
    textShadow: `0 2px 14px ${withAlpha(theme.bgDeepest, 0.92)}`,
  };

  const unitStyle: React.CSSProperties = {
    marginTop: 10,
    fontSize: Math.max(28, Math.round(valueSize * 0.34)),
    fontWeight: 700,
    color: theme.textPrimary,
    opacity: clamp(unitSpring, 0, 1),
    transform: `translate3d(0, ${lerp(14, 0, unitSpring).toFixed(2)}px, 0)`,
    textShadow: `0 4px 20px ${withAlpha(theme.bgDeepest, 0.95)}`,
  };

  return (
    <div style={outerStyle}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={haloStyle} />
        {label ? (
          <div style={labelStyle}>
            {persianDigits ? toPersianDigits(label) : label}
          </div>
        ) : null}
        <div style={numberStyle}>{fullDisplay}</div>
        {unit ? (
          <div style={unitStyle}>
            {persianDigits ? toPersianDigits(unit) : unit}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/* ============================================================================
   ۳. نوار تعامل و فالوورگیر پایان ریلز (MinimalCtaBar)
============================================================================ */

export interface CtaChoice {
  badge: string;
  label: string;
  accentColor?: string;
}

export interface MinimalCtaBarProps {
  /** تیتر کوتاه سوال (مثلاً «قسمت بعدی درباره کدوم باشه؟») */
  prompt?: string;
  /** حداکثر ۲ گزینه کوتاه و کم‌اصطکاک برای کامنت سریع */
  choices?: CtaChoice[];
  /** جمله کوتاه دعوت به فالو (مثلاً «فالو کن تا قسمت بعدی رو از دست ندی») */
  followText?: string;
  /** آیدی پیج (مثلاً "@pixlod.ir") */
  handle?: string;
  /** فریم شروع ورود نوار CTA */
  startFrame?: number;
  /** فاصله اضافه از لبه پایین Safe Zone */
  bottomOffset?: number;
  persianDigits?: boolean;
}

export const MinimalCtaBar: React.FC<MinimalCtaBarProps> = ({
  prompt,
  choices,
  followText,
  handle,
  startFrame = 0,
  bottomOffset = 12,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, safeZone, fontFamily, direction } = useCinemaEngine();

  if (frame < startFrame) {
    return null;
  }

  const localF = frame - startFrame;
  const masterSpring = spring({
    frame: localF,
    fps,
    config: MOTION_SPRINGS.cinematic,
  });

  const handleSpring = spring({
    frame: Math.max(0, localF - 14),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  const outerStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: safeZone.bottom + bottomOffset,
    left: safeZone.left,
    right: safeZone.right,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 18,
    fontFamily,
    direction,
    opacity: clamp(masterSpring, 0, 1),
    transform: `translate3d(0, ${lerp(28, 0, masterSpring).toFixed(2)}px, 0)`,
    pointerEvents: 'none',
    zIndex: 45,
  };

  const promptStyle: React.CSSProperties = {
    fontSize: 34,
    fontWeight: 800,
    color: theme.textPrimary,
    textAlign: 'center',
    textShadow: `0 4px 20px ${withAlpha(theme.bgDeepest, 0.95)}`,
  };

  const choicesRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    width: '100%',
  };

  const footerRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    opacity: clamp(handleSpring, 0, 1),
    transform: `translate3d(0, ${lerp(12, 0, handleSpring).toFixed(2)}px, 0)`,
  };

  const followStyle: React.CSSProperties = {
    fontSize: 27,
    fontWeight: 600,
    color: theme.textSecondary,
    textAlign: 'center',
    textShadow: `0 2px 14px ${withAlpha(theme.bgDeepest, 0.92)}`,
  };

  const handleStyle: React.CSSProperties = {
    fontSize: 26,
    fontWeight: 800,
    color: theme.primarySoft,
    direction: 'ltr',
    letterSpacing: '0.04em',
    textShadow: `0 0 20px ${withAlpha(theme.primary, 0.55)}, 0 2px 12px ${withAlpha(
      theme.bgDeepest,
      0.95
    )}`,
  };

  return (
    <div style={outerStyle}>
      {prompt ? (
        <div style={promptStyle}>
          {persianDigits ? toPersianDigits(prompt) : prompt}
        </div>
      ) : null}

      {choices && choices.length > 0 ? (
        <div style={choicesRowStyle}>
          {choices.map((choice, idx) => {
            const chipSpring = spring({
              frame: Math.max(0, localF - 6 - idx * 6),
              fps,
              config: MOTION_SPRINGS.pop,
            });
            const chipColor =
              choice.accentColor ??
              (idx === 0 ? theme.primary : theme.secondary);

            const chipStyle: React.CSSProperties = {
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 24px',
              borderRadius: 999,
              background: `linear-gradient(135deg, ${withAlpha(
                theme.bgMid,
                0.78
              )} 0%, ${withAlpha(theme.bgDeepest, 0.86)} 100%)`,
              border: `1.5px solid ${withAlpha(chipColor, 0.58)}`,
              boxShadow: `0 8px 26px ${withAlpha(
                theme.bgDeepest,
                0.62
              )}, inset 0 0 18px ${withAlpha(chipColor, 0.14)}`,
              opacity: clamp(chipSpring, 0, 1),
              transform: `scale(${lerp(0.86, 1, chipSpring).toFixed(4)})`,
            };

            const badgeStyle: React.CSSProperties = {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 38,
              height: 38,
              padding: '0 8px',
              borderRadius: 999,
              backgroundColor: chipColor,
              color: theme.bgDeepest,
              fontSize: 24,
              fontWeight: 900,
              boxShadow: `0 0 16px ${withAlpha(chipColor, 0.55)}`,
            };

            const labelTextStyle: React.CSSProperties = {
              fontSize: 29,
              fontWeight: 800,
              color: theme.textPrimary,
            };

            return (
              <div key={idx} style={chipStyle}>
                <span style={badgeStyle}>
                  {persianDigits ? toPersianDigits(choice.badge) : choice.badge}
                </span>
                <span style={labelTextStyle}>
                  {persianDigits ? toPersianDigits(choice.label) : choice.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      {followText || handle ? (
        <div style={footerRowStyle}>
          {followText ? (
            <div style={followStyle}>
              {persianDigits ? toPersianDigits(followText) : followText}
            </div>
          ) : null}
          {handle ? <div style={handleStyle}>{handle}</div> : null}
        </div>
      ) : null}
    </div>
  );
};