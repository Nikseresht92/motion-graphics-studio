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
import { KURZGESAGT_BATTERY_COLORS } from '../kurzgesagtTheme';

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
        if (!seg) continue;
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
   ۱. بنر فلت تیره و پرکنتراست تیتر بالا سبک Kurzgesagt
   ============================================================================ */

export interface KurzgesagtTitleBannerProps {
  text: string;
  eyebrow?: string;
  subtitle?: string;
  accentColor?: string;
  fontSize?: number;
  startFrame?: number;
  exitFrame?: number;
  exitDuration?: number;
  staggerFrames?: number;
  offsetY?: number;
  persianDigits?: boolean;
}

export const KurzgesagtTitleBanner: React.FC<KurzgesagtTitleBannerProps> = ({
  text,
  eyebrow,
  subtitle,
  accentColor = KURZGESAGT_BATTERY_COLORS.textCyan,
  fontSize = 52,
  startFrame = 2,
  exitFrame,
  exitDuration = 10,
  staggerFrames = 3,
  offsetY = 8,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();

  const lines = useMemo(
    () => parseKurzgesagtLines(text, persianDigits),
    [text, persianDigits]
  );

  if (frame < startFrame - 1) return null;
  if (exitFrame !== undefined && frame >= exitFrame + exitDuration) return null;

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
  const subStart = startFrame + Math.max(6, totalWords * staggerFrames + 2);
  const subSpring = spring({
    frame: Math.max(0, frame - subStart),
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  let wordIdx = 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: safeZone.top + offsetY,
        left: safeZone.left - 6,
        right: safeZone.right - 6,
        display: 'flex',
        justifyContent: 'center',
        direction,
        fontFamily,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 880,
          padding: subtitle ? '20px 30px 22px' : '20px 30px 24px',
          borderRadius: 28,
          backgroundColor: KURZGESAGT_BATTERY_COLORS.plateBg,
          border: `3.5px solid ${accentColor}`,
          boxShadow: `0 10px 0 ${KURZGESAGT_BATTERY_COLORS.plateShadow}, 0 22px 44px rgba(3, 5, 20, 0.74)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: combinedOpacity,
          transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
        }}
      >
        {eyebrow ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                backgroundColor: accentColor,
              }}
            />
            <span
              style={{
                fontSize: 23,
                fontWeight: 800,
                color: accentColor,
                letterSpacing: '0.01em',
              }}
            >
              {persianDigits ? toPersianDigits(eyebrow) : eyebrow}
            </span>
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                backgroundColor: accentColor,
              }}
            />
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            width: '100%',
          }}
        >
          {lines.map((line, lIdx) => (
            <div
              key={lIdx}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'baseline',
                columnGap: Math.round(fontSize * 0.24),
                rowGap: 4,
                fontSize,
                fontWeight: 900,
                lineHeight: 1.26,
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

                return (
                  <span
                    key={`${lIdx}-${wIdx}`}
                    style={{
                      display: 'inline-block',
                      color: w.highlight
                        ? accentColor
                        : KURZGESAGT_BATTERY_COLORS.textPrimary,
                      opacity: wP,
                      transform: `translate3d(0, ${lerp(15, 0, wSpring).toFixed(
                        1
                      )}px, 0) scale(${lerp(0.85, 1, wSpring).toFixed(4)})`,
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {subtitle ? (
          <div
            style={{
              marginTop: 10,
              fontSize: 26,
              fontWeight: 700,
              lineHeight: 1.4,
              color: KURZGESAGT_BATTERY_COLORS.textSecondary,
              opacity: clamp(subSpring, 0, 1),
              transform: `translate3d(0, ${lerp(10, 0, subSpring).toFixed(1)}px, 0)`,
            }}
          >
            {persianDigits ? toPersianDigits(subtitle) : subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/* ============================================================================
   ۲. پلاک کانتینر پایین صفحه سبک Kurzgesagt (برای کارت‌های مقایسه، داشبورد و CTA)
   ============================================================================ */

export interface KurzgesagtBottomPlateProps {
  accentColor?: string;
  startFrame?: number;
  exitFrame?: number;
  exitDuration?: number;
  offsetY?: number;
  padding?: string;
  children: React.ReactNode;
}

export const KurzgesagtBottomPlate: React.FC<KurzgesagtBottomPlateProps> = ({
  accentColor = KURZGESAGT_BATTERY_COLORS.textCyan,
  startFrame = 8,
  exitFrame,
  exitDuration = 10,
  offsetY = 0,
  padding = '22px 28px',
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();

  if (frame < startFrame) return null;
  if (exitFrame !== undefined && frame >= exitFrame + exitDuration) return null;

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

  const finalOpacity = enterP * (1 - exitP);
  const translateY = lerp(30, 0, enterSpring) + lerp(0, 22, exitP);
  const scale = lerp(0.88, 1, enterP) * lerp(1, 0.93, exitP);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: safeZone.bottom - offsetY,
        left: safeZone.left - 6,
        right: safeZone.right - 6,
        display: 'flex',
        justifyContent: 'center',
        direction,
        fontFamily,
        pointerEvents: 'none',
        zIndex: 62,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 880,
          padding,
          borderRadius: 28,
          backgroundColor: KURZGESAGT_BATTERY_COLORS.plateBg,
          border: `3.5px solid ${accentColor}`,
          boxShadow: `0 10px 0 ${KURZGESAGT_BATTERY_COLORS.plateShadow}, 0 20px 42px rgba(3, 5, 20, 0.8)`,
          opacity: finalOpacity,
          transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ============================================================================
   ۳. پلاک کال‌اوت متنی/عددی ساده پایین صفحه
   ============================================================================ */

export interface KurzgesagtCalloutPlateProps {
  value: string | number;
  countFrom?: number;
  countDuration?: number;
  suffix?: string;
  prefix?: string;
  unit?: string;
  accentColor?: string;
  valueSize?: number;
  startFrame?: number;
  exitFrame?: number;
  exitDuration?: number;
  offsetY?: number;
  persianDigits?: boolean;
}

export const KurzgesagtCalloutPlate: React.FC<KurzgesagtCalloutPlateProps> = ({
  value,
  countFrom,
  countDuration = 40,
  suffix = '',
  prefix = '',
  unit,
  accentColor = KURZGESAGT_BATTERY_COLORS.textCyan,
  valueSize = 48,
  startFrame = 8,
  exitFrame,
  exitDuration = 10,
  offsetY = 0,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { direction } = useCinemaEngine();

  let displayValue: string;
  if (typeof value === 'number') {
    const startNum = countFrom ?? value;
    const t = smoothstep(
      0,
      1,
      clamp((frame - startFrame) / Math.max(1, countDuration), 0, 1)
    );
    const current = Math.round(lerp(startNum, value, t));
    displayValue = `${prefix}${current}${suffix}`;
  } else {
    displayValue = `${prefix}${value}${suffix}`;
  }

  return (
    <KurzgesagtBottomPlate
      accentColor={accentColor}
      startFrame={startFrame}
      exitFrame={exitFrame}
      exitDuration={exitDuration}
      offsetY={offsetY}
      padding="18px 34px 20px"
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: valueSize,
            fontWeight: 900,
            lineHeight: 1.18,
            color: accentColor,
            direction: persianDigits ? direction : 'ltr',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {persianDigits ? toPersianDigits(displayValue) : displayValue}
        </div>
        {unit ? (
          <>
            <div
              style={{
                width: 96,
                height: 4,
                borderRadius: 999,
                marginTop: 9,
                marginBottom: 9,
                backgroundColor: withAlpha(accentColor, 0.55),
              }}
            />
            <div
              style={{
                fontSize: 26,
                fontWeight: 700,
                lineHeight: 1.38,
                color: KURZGESAGT_BATTERY_COLORS.textSecondary,
              }}
            >
              {persianDigits ? toPersianDigits(unit) : unit}
            </div>
          </>
        ) : null}
      </div>
    </KurzgesagtBottomPlate>
  );
};

/* ============================================================================
   ۴. برچسب SVG پرکنتراست درون صحنه سبک Kurzgesagt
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
  accentColor = KURZGESAGT_BATTERY_COLORS.textCyan,
  width = 240,
  height = 54,
  fontSize = 24,
  opacity = 1,
  scale = 1,
}) => {
  if (opacity <= 0.01) return null;
  const halfW = width / 2;
  const halfH = height / 2;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      <rect
        x={-halfW}
        y={-halfH + 6}
        width={width}
        height={height}
        rx={18}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
      />
      <rect
        x={-halfW}
        y={-halfH}
        width={width}
        height={height}
        rx={18}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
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

/* ============================================================================
   ۵. نوار پیشرفت ۶ مرحله‌ای نئونی Kurzgesagt در بالای حاشیه امن
   ============================================================================ */

export interface ProgressSegmentSpec {
  id: string;
  from: number;
  duration: number;
  color: string;
}

export const KurzgesagtTopProgressBar: React.FC<{
  segments: ProgressSegmentSpec[];
}> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { safeZone } = useCinemaEngine();

  return (
    <div
      style={{
        position: 'absolute',
        top: safeZone.top - 34,
        left: safeZone.left - 4,
        right: safeZone.right - 4,
        display: 'flex',
        flexDirection: 'row',
        gap: 10,
        direction: 'rtl',
        zIndex: 75,
        pointerEvents: 'none',
      }}
    >
      {segments.map((seg) => {
        const ratio = clamp((frame - seg.from) / seg.duration, 0, 1) * 100;
        const isActive = frame >= seg.from && frame < seg.from + seg.duration;
        return (
          <div
            key={seg.id}
            style={{
              flex: seg.duration,
              height: 11,
              borderRadius: 999,
              backgroundColor: 'rgba(9, 12, 40, 0.85)',
              border: `2px solid ${
                isActive ? seg.color : 'rgba(255, 255, 255, 0.2)'
              }`,
              boxShadow: isActive ? `0 0 12px ${withAlpha(seg.color, 0.55)}` : 'none',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${ratio.toFixed(1)}%`,
                height: '100%',
                backgroundColor: seg.color,
                borderRadius: 999,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
