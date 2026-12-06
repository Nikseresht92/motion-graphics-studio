import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  MOTION_SPRINGS,
  clamp,
  lerp,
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
   ============================================================================ */

export interface KurzgesagtTitleBannerProps {
  /** متن تیتر با پشتیبانی از *هایلایت* و \n */
  text: string;
  /** برچسب کوتاه بالای تیتر */
  eyebrow?: string;
  /** زیرتیتر کوتاه پایین تیتر */
  subtitle?: string;
  /** رنگ هایلایت و حاشیه رنگی بنر (از رنگ‌های text* پرکنتراست استفاده شود) */
  accentColor?: string;
  /** اندازه فونت تیتر اصلی */
  fontSize?: number;
  /** فریم شروع ورود */
  startFrame?: number;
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
  fontSize = 60,
  startFrame = 2,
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

  const plateSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const plateP = clamp(plateSpring, 0, 1);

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
    padding: subtitle ? '24px 34px 26px' : '24px 34px 28px',
    borderRadius: 30,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3.5px solid ${accentColor}`,
    boxShadow: `0 11px 0 ${KURZGESAGT_COLORS.plateShadow}, 0 22px 44px rgba(4, 6, 24, 0.72)`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    opacity: plateP,
    transform: `translate3d(0, ${lerp(-22, 0, plateSpring).toFixed(1)}px, 0) scale(${lerp(
      0.92,
      1,
      plateP
    ).toFixed(4)})`,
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
   ============================================================================ */

export interface KurzgesagtCalloutPlateProps {
  /** تیتر کلیدی پایین (مثل «آب + یون‌ها» یا «(X, Y)») */
  value: string;
  /** توضیح کوتاه زیر مقدار کلیدی */
  unit?: string;
  /** رنگ پرکنتراست حاشیه و مقدار کلیدی */
  accentColor?: string;
  /** اندازه فونت مقدار کلیدی */
  valueSize?: number;
  /** فریم شروع ورود */
  startFrame?: number;
  /** جابه‌جایی عمودی نسبت به حاشیه امن پایین */
  offsetY?: number;
  persianDigits?: boolean;
}

export const KurzgesagtCalloutPlate: React.FC<KurzgesagtCalloutPlateProps> = ({
  value,
  unit,
  accentColor = KURZGESAGT_COLORS.textCyan,
  valueSize = 52,
  startFrame = 8,
  offsetY = 0,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();

  if (frame < startFrame) {
    return null;
  }

  const enterSpring = spring({
    frame: frame - startFrame,
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const p = clamp(enterSpring, 0, 1);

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
    padding: '20px 40px 22px',
    borderRadius: 28,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3.5px solid ${accentColor}`,
    boxShadow: `0 10px 0 ${KURZGESAGT_COLORS.plateShadow}, 0 18px 38px rgba(4, 6, 24, 0.78)`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    opacity: p,
    transform: `translate3d(0, ${lerp(28, 0, enterSpring).toFixed(1)}px, 0) scale(${lerp(
      0.86,
      1,
      p
    ).toFixed(4)})`,
  };

  const valueStyle: React.CSSProperties = {
    fontSize: valueSize,
    fontWeight: 900,
    lineHeight: 1.15,
    color: accentColor,
    direction: persianDigits ? direction : 'ltr',
  };

  const dividerStyle: React.CSSProperties = {
    width: 96,
    height: 4,
    borderRadius: 999,
    marginTop: 10,
    marginBottom: 10,
    backgroundColor: withAlpha(accentColor, 0.55),
  };

  const unitStyle: React.CSSProperties = {
    fontSize: 27,
    fontWeight: 700,
    lineHeight: 1.35,
    color: KURZGESAGT_COLORS.textSecondary,
  };

  return (
    <div style={outerStyle}>
      <div style={plateStyle}>
        <div style={valueStyle}>
          {persianDigits ? toPersianDigits(value) : value}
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
