import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  MOTION_SPRINGS,
  clamp,
  lerp,
  smoothstep,
  toPersianDigits,
  useCinemaEngine,
  withAlpha,
} from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

interface ParsedWord {
  text: string;
  highlight: boolean;
}

const parseKurzgesagtLines = (
  text: string,
  persianDigits: boolean
): ParsedWord[][] => {
  const normalized = persianDigits ? toPersianDigits(text) : text;
  return normalized
    .split('\n')
    .map((line) => {
      const tokens: ParsedWord[] = [];
      const segments = line.split(/(\*[^*]+\*)/g);
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (!seg) {
          continue;
        }
        const isHighlighted =
          seg.length >= 2 && seg.startsWith('*') && seg.endsWith('*');
        const clean = isHighlighted ? seg.slice(1, -1) : seg;
        const words = clean.trim().split(/\s+/).filter(Boolean);
        for (let j = 0; j < words.length; j++) {
          tokens.push({ text: words[j], highlight: isHighlighted });
        }
      }
      return tokens;
    })
    .filter((line) => line.length > 0);
};

/* ============================================================================
   ۱. بنر فلت تیره و پرکنتراست تیتر بالا سبک Kurzgesagt (KurzgesagtTitleBanner)
   با پشتیبانی از ورود پله‌ای کلمات و خروج نرم برای سکانس‌های دوفازی
   ============================================================================ */

export interface KurzgesagtTitleBannerProps {
  /** متن تیتر با پشتیبانی از *هایلایت* و \n */
  text: string;
  /** برچسب کوتاه بالای تیتر */
  eyebrow?: string;
  /** زیرتیتر کوتاه پایین تیتر */
  subtitle?: string;
  /** رنگ هایلایت و حاشیه رنگی بنر */
  accentColor?: string;
  /** اندازه فونت تیتر اصلی */
  fontSize?: number;
  /** فریم شروع ورود */
  startFrame?: number;
  /** فریم شروع خروج (برای سکانس‌های دوفازی) */
  exitFrame?: number;
  /** مدت خروج بر حسب فریم */
  exitDuration?: number;
  /** فاصله ورود کلمات */
  staggerFrames?: number;
  /** جابه‌جایی عمودی نسبت به حاشیه امن بالا */
  offsetY?: number;
  persianDigits?: boolean;
}

export const KurzgesagtTitleBanner: React.FC<KurzgesagtTitleBannerProps> = ({
  text,
  eyebrow,
  subtitle,
  accentColor = KURZGESAGT_COLORS.textCyan,
  fontSize = 58,
  startFrame = 2,
  exitFrame,
  exitDuration = 10,
  staggerFrames = 3,
  offsetY = 6,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();

  const lines = useMemo(
    () => parseKurzgesagtLines(text, persianDigits),
    [text, persianDigits]
  );

  if (frame < startFrame - 1) {
    return null;
  }
  if (exitFrame !== undefined && frame >= exitFrame + exitDuration) {
    return null;
  }

  const plateSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const enterP = clamp(plateSpring, 0, 1);

  const exitP =
    exitFrame !== undefined
      ? smoothstep(0, 1, clamp((frame - exitFrame) / exitDuration, 0, 1))
      : 0;

  const combinedOpacity = enterP * (1 - exitP);
  const translateY = lerp(-22, 0, plateSpring) + lerp(0, -18, exitP);
  const scale = lerp(0.92, 1, enterP) * lerp(1, 0.94, exitP);

  let totalWords = 0;
  for (let i = 0; i < lines.length; i++) {
    totalWords += lines[i].length;
  }
  const subStart = startFrame + Math.max(6, totalWords * staggerFrames + 3);
  const subSpring = spring({
    frame: Math.max(0, frame - subStart),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  const outerStyle: React.CSSProperties = {
    position: 'absolute',
    top: safeZone.top + offsetY,
    left: safeZone.left - 8,
    right: safeZone.right - 8,
    display: 'flex',
    justifyContent: 'center',
    direction,
    fontFamily,
    pointerEvents: 'none',
    zIndex: 60,
  };

  const plateStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: 920,
    padding: subtitle ? '22px 32px 24px' : '22px 32px 26px',
    borderRadius: 30,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3.5px solid ${accentColor}`,
    boxShadow: `0 11px 0 ${KURZGESAGT_COLORS.plateShadow}, 0 22px 44px rgba(4, 6, 24, 0.72)`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    opacity: combinedOpacity,
    transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
  };

  const eyebrowRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  };

  const eyebrowDotStyle: React.CSSProperties = {
    width: 11,
    height: 11,
    borderRadius: 999,
    backgroundColor: accentColor,
  };

  const eyebrowTextStyle: React.CSSProperties = {
    fontSize: 23,
    fontWeight: 800,
    color: accentColor,
    letterSpacing: '0.01em',
  };

  const linesWrapStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    width: '100%',
  };

  const subtitleStyle: React.CSSProperties = {
    marginTop: 12,
    fontSize: 27,
    fontWeight: 600,
    lineHeight: 1.42,
    color: KURZGESAGT_COLORS.textSecondary,
    opacity: clamp(subSpring, 0, 1),
    transform: `translate3d(0, ${lerp(10, 0, subSpring).toFixed(1)}px, 0)`,
  };

  let wordIdx = 0;

  return (
    <div style={outerStyle}>
      <div style={plateStyle}>
        {eyebrow ? (
          <div style={eyebrowRowStyle}>
            <span style={eyebrowDotStyle} />
            <span style={eyebrowTextStyle}>
              {persianDigits ? toPersianDigits(eyebrow) : eyebrow}
            </span>
            <span style={eyebrowDotStyle} />
          </div>
        ) : null}

        <div style={linesWrapStyle}>
          {lines.map((line, lIdx) => (
            <div
              key={lIdx}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'baseline',
                columnGap: Math.round(fontSize * 0.25),
                rowGap: 4,
                fontSize,
                fontWeight: 900,
                lineHeight: 1.24,
                width: '100%',
              }}
            >
              {line.map((w, wIdx) => {
                const idx = wordIdx++;
                const localF = frame - (startFrame + idx * staggerFrames);
                const wSpring =
                  localF < 0
                    ? 0
                    : spring({
                        frame: localF,
                        fps,
                        config: MOTION_SPRINGS.pop,
                      });
                const wP = clamp(wSpring, 0, 1);

                const wordStyle: React.CSSProperties = {
                  display: 'inline-block',
                  color: w.highlight
                    ? accentColor
                    : KURZGESAGT_COLORS.textPrimary,
                  opacity: wP,
                  transform: `translate3d(0, ${lerp(16, 0, wSpring).toFixed(
                    1
                  )}px, 0) scale(${lerp(0.84, 1, wSpring).toFixed(4)})`,
                };

                return (
                  <span key={`${lIdx}-${wIdx}`} style={wordStyle}>
                    {w.text}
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
   ۲. پلاک فلت تیره و پرکنتراست کال‌اوت پایین سبک Kurzgesagt (KurzgesagtCalloutPlate)
   با پشتیبانی از مقدار متنی ثابت یا شمارنده عددی انیمیشنی + خروج نرم
   ============================================================================ */

export interface KurzgesagtCalloutPlateProps {
  /** تیتر کلیدی پایین (یا مقدار عددی مقصد در حالت شمارنده) */
  value: string | number;
  /** مقدار عددی شروع برای شمارنده انیمیشنی (اختیاری) */
  countFrom?: number;
  /** مدت انیمیشن شمارنده بر حسب فریم */
  countDuration?: number;
  /** پسوند کنار عدد (مثلاً '٪' یا 'W') */
  suffix?: string;
  /** پیشوند کنار عدد (اختیاری) */
  prefix?: string;
  /** توضیح کوتاه زیر مقدار کلیدی */
  unit?: string;
  /** رنگ پرکنتراست حاشیه و مقدار کلیدی */
  accentColor?: string;
  /** اندازه فونت مقدار کلیدی */
  valueSize?: number;
  /** فریم شروع ورود */
  startFrame?: number;
  /** فریم شروع خروج (اختیاری برای سکانس‌های دوفازی) */
  exitFrame?: number;
  /** مدت خروج بر حسب فریم */
  exitDuration?: number;
  /** جابه‌جایی عمودی نسبت به حاشیه امن پایین */
  offsetY?: number;
  persianDigits?: boolean;
}

export const KurzgesagtCalloutPlate: React.FC<KurzgesagtCalloutPlateProps> = ({
  value,
  countFrom,
  countDuration = 42,
  suffix = '',
  prefix = '',
  unit,
  accentColor = KURZGESAGT_COLORS.textCyan,
  valueSize = 54,
  startFrame = 8,
  exitFrame,
  exitDuration = 10,
  offsetY = 0,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();

  if (frame < startFrame) {
    return null;
  }
  if (exitFrame !== undefined && frame >= exitFrame + exitDuration) {
    return null;
  }

  const enterSpring = spring({
    frame: frame - startFrame,
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const enterP = clamp(enterSpring, 0, 1);

  const exitP =
    exitFrame !== undefined
      ? smoothstep(0, 1, clamp((frame - exitFrame) / exitDuration, 0, 1))
      : 0;

  let displayValue: string;
  if (typeof value === 'number') {
    const startNum = countFrom ?? value;
    const t = smoothstep(0, 1, 
      clamp((frame - startFrame) / Math.max(1, countDuration), 0, 1)
    );
    const current = Math.round(lerp(startNum, value, t));
    displayValue = `${prefix}${current}${suffix}`;
  } else {
    displayValue = `${prefix}${value}${suffix}`;
  }

  const finalOpacity = enterP * (1 - exitP);
  const translateY = lerp(28, 0, enterSpring) + lerp(0, 22, exitP);
  const scale = lerp(0.86, 1, enterP) * lerp(1, 0.92, exitP);

  const outerStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: safeZone.bottom - offsetY,
    left: safeZone.left - 8,
    right: safeZone.right - 8,
    display: 'flex',
    justifyContent: 'center',
    direction,
    fontFamily,
    pointerEvents: 'none',
    zIndex: 62,
  };

  const plateStyle: React.CSSProperties = {
    minWidth: 520,
    maxWidth: 880,
    padding: '18px 38px 20px',
    borderRadius: 28,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3.5px solid ${accentColor}`,
    boxShadow: `0 10px 0 ${KURZGESAGT_COLORS.plateShadow}, 0 18px 38px rgba(4, 6, 24, 0.78)`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    opacity: finalOpacity,
    transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
  };

  const valueStyle: React.CSSProperties = {
    fontSize: valueSize,
    fontWeight: 900,
    lineHeight: 1.15,
    color: accentColor,
    direction: persianDigits ? direction : 'ltr',
    fontVariantNumeric: 'tabular-nums',
  };

  const dividerStyle: React.CSSProperties = {
    width: 96,
    height: 4,
    borderRadius: 999,
    marginTop: 9,
    marginBottom: 9,
    backgroundColor: withAlpha(accentColor, 0.55),
  };

  const unitStyle: React.CSSProperties = {
    fontSize: 26,
    fontWeight: 700,
    lineHeight: 1.35,
    color: KURZGESAGT_COLORS.textSecondary,
  };

  return (
    <div style={outerStyle}>
      <div style={plateStyle}>
        <div style={valueStyle}>
          {persianDigits ? toPersianDigits(displayValue) : displayValue}
        </div>
        {unit ? (
          <>
            <div style={dividerStyle} />
            <div style={unitStyle}>
              {persianDigits ? toPersianDigits(unit) : unit}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

/* ============================================================================
   ۳. برچسب SVG پرکنتراست درون صحنه سبک Kurzgesagt (KurzgesagtSvgBadge)
   برای نام‌گذاری بخش‌های فنی (سیم‌پیچ فرستنده، سیم‌پیچ گیرنده، شکاف هوا، ...)
   ============================================================================ */

export interface KurzgesagtSvgBadgeProps {
  x: number;
  y: number;
  label: string;
  accentColor?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  opacity?: number;
  scale?: number;
}

export const KurzgesagtSvgBadge: React.FC<KurzgesagtSvgBadgeProps> = ({
  x,
  y,
  label,
  accentColor = KURZGESAGT_COLORS.textCyan,
  width = 236,
  height = 54,
  fontSize = 24,
  opacity = 1,
  scale = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }
  const halfW = width / 2;
  const halfH = height / 2;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      {/* سایه فلت سخت زیر پلاک */}
      <rect
        x={-halfW}
        y={-halfH + 6}
        width={width}
        height={height}
        rx={18}
        fill={KURZGESAGT_COLORS.plateShadow}
      />
      {/* بدنه نیلی تیره مات + دورخط رنگی روشن */}
      <rect
        x={-halfW}
        y={-halfH}
        width={width}
        height={height}
        rx={18}
        fill={KURZGESAGT_COLORS.plateBg}
        stroke={accentColor}
        strokeWidth={3.2}
      />
      <text
        x={0}
        y={fontSize * 0.34}
        textAnchor="middle"
        fill={accentColor}
        fontSize={fontSize}
        fontWeight={800}
        fontFamily="Vazirmatn, sans-serif"
      >
        {toPersianDigits(label)}
      </text>
    </g>
  );
};
