import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  MOTION_SPRINGS,
  clamp,
  lerp,
  progressInRange,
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
   ۱. تایپوگرافی پویا بدون باکس با دورخط تیره کلفت + جمع‌شدن هوشمند به برچسب ریز بالا
   ============================================================================ */

export interface KurzgesagtTitleBannerProps {
  /** متن تیتر با پشتیبانی از *هایلایت* و \n */
  text: string;
  /** برچسب کوتاه بالای تیتر */
  eyebrow?: string;
  /** زیرتیتر کوتاه پایین تیتر */
  subtitle?: string;
  /** متن فشرده هنگام جمع‌شدن در بالای صحنه (در صورت عدم تعیین از eyebrow استفاده می‌شود) */
  compactText?: string;
  /** رنگ هایلایت و خط تأکید (از رنگ‌های text* پرکنتراست استفاده شود) */
  accentColor?: string;
  /** اندازه فونت تیتر اصلی */
  fontSize?: number;
  /** فریم شروع ورود */
  startFrame?: number;
  /** فریم شروع جمع‌شدن نرم تیتر به برچسب ریز بالا (در صورت عدم تعیین تیتر ثابت می‌ماند) */
  dockFrame?: number;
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
  compactText,
  accentColor = KURZGESAGT_COLORS.textCyan,
  fontSize = 60,
  startFrame = 2,
  dockFrame,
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

  if (frame < startFrame - 1) {
    return null;
  }

  const introSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const introP = clamp(introSpring, 0, 1);

  // انیمیشن جمع‌شدن نرم تیتر بزرگ به برچسب ریز و ظریف در لبه‌ی بالا
  const dockSpring =
    dockFrame !== undefined && frame >= dockFrame
      ? spring({
          frame: frame - dockFrame,
          fps,
          config: { damping: 18, stiffness: 120, mass: 0.9 },
        })
      : 0;
  const dockP = clamp(dockSpring, 0, 1);
  const heroOpacity = clamp(1 - dockP * 1.35, 0, 1);
  const compactOpacity = clamp((dockP - 0.22) * 1.45, 0, 1);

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

  const resolvedCompact = persianDigits
    ? toPersianDigits(compactText ?? eyebrow ?? text.replace(/[*]/g, '').replace(/\n/g, ' '))
    : compactText ?? eyebrow ?? text.replace(/[*]/g, '').replace(/\n/g, ' ');

  const outerStyle: React.CSSProperties = {
    position: 'absolute',
    top: safeZone.top + offsetY,
    left: safeZone.left,
    right: safeZone.right,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    direction,
    fontFamily,
    pointerEvents: 'none',
    zIndex: 60,
  };

  // فاز ۱: تیتر اصلی کاملاً بدون باکس، فقط تایپوگرافی با دورخط تیره کلفت و سایه فلت
  const heroWrapStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: 900,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    opacity: introP * heroOpacity,
    transform: `translate3d(0, ${(
      lerp(-20, 0, introSpring) + lerp(0, -42, dockP)
    ).toFixed(1)}px, 0) scale(${lerp(1, 0.68, dockP).toFixed(4)})`,
    transformOrigin: 'top center',
  };

  const eyebrowRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 10,
  };

  const eyebrowRuleStyle: React.CSSProperties = {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: accentColor,
    boxShadow: `0 3px 0 ${KURZGESAGT_COLORS.plateShadow}`,
  };

  const eyebrowTextStyle: React.CSSProperties = {
    fontSize: 25,
    fontWeight: 900,
    color: accentColor,
    letterSpacing: '0.01em',
    WebkitTextStroke: '7px #05071C',
    paintOrder: 'stroke fill',
    textShadow: '0 4px 0 #040618, 0 8px 18px rgba(4, 6, 24, 0.72)',
  };

  const linesWrapStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  };

  const subtitleStyle: React.CSSProperties = {
    marginTop: 12,
    fontSize: 28,
    fontWeight: 800,
    lineHeight: 1.38,
    color: KURZGESAGT_COLORS.textSecondary,
    WebkitTextStroke: '7px #05071C',
    paintOrder: 'stroke fill',
    textShadow: '0 4px 0 #040618, 0 8px 18px rgba(4, 6, 24, 0.72)',
    opacity: clamp(subSpring, 0, 1),
    transform: `translate3d(0, ${lerp(12, 0, subSpring).toFixed(1)}px, 0)`,
  };

  // فاز ۲: برچسب تک‌خطی ریز و بدون باکس در بالاترین خط امن صفحه هنگام اوج انیمیشن
  const compactHeaderStyle: React.CSSProperties = {
    position: 'absolute',
    top: -12,
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    opacity: compactOpacity,
    transform: `translate3d(0, ${lerp(18, 0, dockP).toFixed(1)}px, 0) scale(${lerp(
      0.88,
      1,
      dockP
    ).toFixed(4)})`,
  };

  const compactRowStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 12,
  };

  const compactTextStyle: React.CSSProperties = {
    fontSize: 27,
    fontWeight: 900,
    color: KURZGESAGT_COLORS.textPrimary,
    WebkitTextStroke: '7px #05071C',
    paintOrder: 'stroke fill',
    textShadow: '0 4px 0 #040618, 0 8px 16px rgba(4, 6, 24, 0.75)',
  };

  const compactAccentBarStyle: React.CSSProperties = {
    width: Math.round(lerp(24, 96, compactOpacity)),
    height: 4.5,
    borderRadius: 999,
    backgroundColor: accentColor,
    boxShadow: `0 3px 0 ${KURZGESAGT_COLORS.plateShadow}`,
  };

  let wordIdx = 0;

  return (
    <div style={outerStyle}>
      {/* فاز ۱: تیتر پرقدرت بدون باکس */}
      {heroOpacity > 0.01 ? (
        <div style={heroWrapStyle}>
          {eyebrow ? (
            <div style={eyebrowRowStyle}>
              <span style={eyebrowRuleStyle} />
              <span style={eyebrowTextStyle}>
                {persianDigits ? toPersianDigits(eyebrow) : eyebrow}
              </span>
              <span style={eyebrowRuleStyle} />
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
                  columnGap: Math.round(fontSize * 0.26),
                  rowGap: 6,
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
                    position: 'relative',
                    display: 'inline-block',
                    color: w.highlight
                      ? accentColor
                      : KURZGESAGT_COLORS.textPrimary,
                    WebkitTextStroke: '11px #05071C',
                    paintOrder: 'stroke fill',
                    textShadow:
                      '0 6px 0 #040618, 0 12px 24px rgba(4, 6, 24, 0.78)',
                    opacity: wP,
                    transform: `translate3d(0, ${lerp(18, 0, wSpring).toFixed(
                      1
                    )}px, 0) scale(${lerp(0.84, 1, wSpring).toFixed(4)})`,
                  };

                  const underlineStyle: React.CSSProperties = {
                    position: 'absolute',
                    left: -2,
                    right: -2,
                    bottom: -4,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: accentColor,
                    boxShadow: '0 3px 0 #040618',
                    transformOrigin: 'right center',
                    transform: `scaleX(${clamp(wP, 0, 1).toFixed(3)})`,
                  };

                  return (
                    <span key={`${lIdx}-${wIdx}`} style={wordStyle}>
                      {w.text}
                      {w.highlight ? <span style={underlineStyle} /> : null}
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
      ) : null}

      {/* فاز ۲: برچسب ریز و جمع‌وجور در لبه‌ی بالای صفحه هنگام اوج انیمیشن */}
      {dockFrame !== undefined && compactOpacity > 0.01 ? (
        <div style={compactHeaderStyle}>
          <div style={compactRowStyle}>
            <span style={compactTextStyle}>{resolvedCompact}</span>
          </div>
          <div style={compactAccentBarStyle} />
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================================
   ۲. برچسب اشاره‌گر مستقیم متصل به سوژه با خط شکسته‌دار (KurzgesagtPointerTag)
   ============================================================================ */

export interface KurzgesagtPointerTagProps {
  /** مختصات نقطه اتصال روی خود سوژه متحرک */
  anchorX: number;
  anchorY: number;
  /** مختصات مرکز یا لبه‌ی جایگاه برچسب در فضای باز */
  labelX: number;
  labelY: number;
  /** متن کلیدی کوتاه و پرکنتراست */
  title: string;
  /** زیرعنوان خیلی کوتاه (اختیاری) */
  subtitle?: string;
  /** رنگ تأکید برچسب و خط اشاره‌گر */
  accentColor?: string;
  /** فریم شروع ترسیم خط اشاره‌گر */
  startFrame?: number;
  /** تراز کادر نسبت به labelX: 'left' به سمت راست باز می‌شود، 'right' به سمت چپ، 'center' وسط‌چین */
  align?: 'left' | 'right' | 'center';
  /** عرض کادر فشرده برچسب */
  width?: number;
  /** نمایش خط‌چین برای خط اشاره‌گر */
  dashed?: boolean;
  persianDigits?: boolean;
}

export const KurzgesagtPointerTag: React.FC<KurzgesagtPointerTagProps> = ({
  anchorX,
  anchorY,
  labelX,
  labelY,
  title,
  subtitle,
  accentColor = KURZGESAGT_COLORS.textCyan,
  startFrame = 8,
  align = 'center',
  width,
  dashed = false,
  persianDigits = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) {
    return null;
  }

  const localF = frame - startFrame;
  const dotPop = clamp(
    spring({ frame: localF, fps, config: MOTION_SPRINGS.pop }),
    0,
    1
  );
  const lineP = progressInRange(localF, 2, 16);
  const tagSpring = spring({
    frame: Math.max(0, localF - 8),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const tagP = clamp(tagSpring, 0, 1);

  const displayTitle = persianDigits ? toPersianDigits(title) : title;
  const displaySub =
    subtitle !== undefined
      ? persianDigits
        ? toPersianDigits(subtitle)
        : subtitle
      : undefined;

  const boxWidth = width ?? (displaySub ? 310 : 230);
  const boxHeight = displaySub ? 86 : 56;

  // محاسبه مختصات مستطیل برچسب بر اساس تراز
  const boxLeft =
    align === 'left'
      ? labelX
      : align === 'right'
        ? labelX - boxWidth
        : labelX - boxWidth / 2;
  const boxTop = labelY - boxHeight / 2;
  const boxCenterX = boxLeft + boxWidth / 2;

  // نقطه اتصال خط اشاره‌گر به نزدیک‌ترین لبه‌ی برچسب
  let targetX = boxCenterX;
  let targetY = labelY;
  if (anchorX < boxLeft - 12) {
    targetX = boxLeft;
    targetY = labelY;
  } else if (anchorX > boxLeft + boxWidth + 12) {
    targetX = boxLeft + boxWidth;
    targetY = labelY;
  } else if (anchorY < boxTop) {
    targetX = boxCenterX;
    targetY = boxTop;
  } else {
    targetX = boxCenterX;
    targetY = boxTop + boxHeight;
  }

  // نقطه شکست زاویه‌دار سبک Kurzgesagt
  const elbowX =
    Math.abs(targetY - anchorY) > 18 && Math.abs(targetX - anchorX) > 28
      ? lerp(anchorX, targetX, 0.52)
      : targetX;
  const elbowY = targetY;

  const seg1 = Math.hypot(elbowX - anchorX, elbowY - anchorY);
  const seg2 = Math.hypot(targetX - elbowX, targetY - elbowY);
  const totalLen = Math.max(1, seg1 + seg2);

  const pulseCycle = ((frame + startFrame * 3) % 36) / 36;
  const pathD = `M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} L ${elbowX.toFixed(
    1
  )} ${elbowY.toFixed(1)} L ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;

  return (
    <g fontFamily="Vazirmatn, sans-serif">
      {/* خط اشاره‌گر شکسته‌دار با دورخط تیره برای خوانایی روی هر پس‌زمینه */}
      {lineP > 0.01 ? (
        <g>
          <path
            d={pathD}
            fill="none"
            stroke="#05071C"
            strokeWidth={8.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`}
            strokeDashoffset={(totalLen * (1 - lineP)).toFixed(1)}
            opacity={0.92}
          />
          <path
            d={pathD}
            fill="none"
            stroke={accentColor}
            strokeWidth={3.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={
              dashed
                ? '10 8'
                : `${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`
            }
            strokeDashoffset={
              dashed ? 0 : (totalLen * (1 - lineP)).toFixed(1)
            }
            opacity={dashed ? lineP : 1}
          />
        </g>
      ) : null}

      {/* نقطه اتصال تپنده روی خود سوژه */}
      <g
        transform={`translate(${anchorX.toFixed(1)} ${anchorY.toFixed(
          1
        )}) scale(${dotPop.toFixed(3)})`}
      >
        <circle
          cx={0}
          cy={0}
          r={lerp(10, 26, pulseCycle)}
          fill="none"
          stroke={accentColor}
          strokeWidth={3}
          opacity={clamp((1 - pulseCycle) * 0.85, 0, 1)}
        />
        <circle cx={0} cy={0} r={10.5} fill="#05071C" />
        <circle cx={0} cy={0} r={7} fill={accentColor} />
        <circle cx={0} cy={0} r={3} fill="#FFFFFF" />
      </g>

      {/* برچسب جمع‌وجور نیمه‌شفاف با دورخط تیز (پشتش دیده می‌شود و سوژه را نمی‌بندد) */}
      {tagP > 0.01 ? (
        <g
          transform={`translate(${boxCenterX.toFixed(1)} ${labelY.toFixed(
            1
          )}) scale(${lerp(0.84, 1, tagSpring).toFixed(3)}) translate(${(
            -boxCenterX
          ).toFixed(1)} ${(-labelY).toFixed(1)})`}
          opacity={tagP}
        >
          {/* سایه فلت سبک */}
          <rect
            x={boxLeft}
            y={boxTop + 5}
            width={boxWidth}
            height={boxHeight}
            rx={18}
            fill="rgba(4, 6, 24, 0.58)"
          />
          {/* بدنه نیمه‌شفاف شیشه‌ای نیلی برای حفظ دید پس‌زمینه */}
          <rect
            x={boxLeft}
            y={boxTop}
            width={boxWidth}
            height={boxHeight}
            rx={18}
            fill={withAlpha(KURZGESAGT_COLORS.plateBg, 0.72)}
            stroke={accentColor}
            strokeWidth={2.8}
          />
          {/* تیتر کوتاه برچسب با دورخط تیره */}
          <text
            x={boxCenterX}
            y={displaySub ? boxTop + 34 : boxTop + 36}
            textAnchor="middle"
            fill={accentColor}
            stroke="#05071C"
            strokeWidth={4.5}
            paintOrder="stroke"
            fontSize={25}
            fontWeight={900}
            direction="rtl"
          >
            {displayTitle}
          </text>
          {/* زیرعنوان کوتاه در صورت وجود */}
          {displaySub ? (
            <text
              x={boxCenterX}
              y={boxTop + 66}
              textAnchor="middle"
              fill={KURZGESAGT_COLORS.textSecondary}
              stroke="#05071C"
              strokeWidth={3.5}
              paintOrder="stroke"
              fontSize={19}
              fontWeight={700}
              direction="rtl"
            >
              {displaySub}
            </text>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};
