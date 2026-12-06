import React, { useId, useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  useCinemaTheme,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface CopperCoilPropProps {
  /** عرض رندر سیم‌پیچ در صحنه (پیکسل) */
  width?: number;
  /** ارتفاع رندر سیم‌پیچ در صحنه (پیکسل) */
  height?: number;
  /** نسبت فشردگی عمودی برای نمای سه‌بعدی (1 = نمای مستقیم بالا، 0.42 = ایزومتریک سینمایی) */
  tiltRatio?: number;
  /** نقش سیم‌پیچ: فرستنده (پد شارژر) یا گیرنده (پشت گوشی) */
  role?: 'transmitter' | 'receiver';
  /** شدت جریان الکتریکی عبوری در دورهای مسی (۰ تا ۱) */
  currentIntensity?: number;
  /** نمایش قطبیت متناوب AC (تغییر جهت حرکت پالس‌ها با فرکانس سینوسی) */
  alternatingAC?: boolean;
  /** شدت ارتعاش القایی (مناسب سیم‌پیچ گیرنده هنگام دریافت میدان) */
  resonanceLevel?: number;
  /** شدت داغ‌شدن و هدررفت گرمایی (۰ تا ۱) */
  heatLevel?: number;
  /** نمایش صفحه شیلد فریت تیره در زیر سیم‌پیچ */
  showFerrite?: boolean;
  /** نمایش پایه‌های خروجی مسی (Leads) */
  showLeads?: boolean;
  /** رنگ پالس جریان الکتریکی (پیش‌فرض از تم) */
  pulseColor?: string;
  style?: React.CSSProperties;
}

const WINDING_COUNT = 11;

/**
 * ساخت مسیر دقیق مارپیچ ارشمیدسی چنددور برای سیم‌پیچ مسی واقعی
 */
const buildSpiralPath = (
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  turns: number,
  tiltRatio: number,
  stepsPerTurn = 44
): string => {
  const totalSteps = turns * stepsPerTurn;
  const parts: string[] = [];

  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2 - Math.PI * 0.5;
    const r = lerp(innerR, outerR, t);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r * tiltRatio;
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  return parts.join(' ');
};

export const CopperCoilProp: React.FC<CopperCoilPropProps> = ({
  width = 460,
  height = 300,
  tiltRatio = 0.44,
  role = 'transmitter',
  currentIntensity = 0.85,
  alternatingAC = true,
  resonanceLevel = 0,
  heatLevel = 0,
  showFerrite = true,
  showLeads = true,
  pulseColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();
  const uid = sanitizeId(useId());

  const safeTilt = clamp(tiltRatio, 0.28, 1);
  const safeCurrent = clamp(currentIntensity, 0, 1);
  const safeResonance = clamp(resonanceLevel, 0, 1);
  const safeHeat = clamp(heatLevel, 0, 1);

  const cx = 240;
  const cy = 156;
  const innerR = 54;
  const outerR = 166;
  const ferriteRx = 186;
  const ferriteRy = ferriteRx * safeTilt;
  const depthThickness = lerp(14, 0, (safeTilt - 0.28) / 0.72);

  // نوسان جریان متناوب (AC): تغییر پیوسته جهت و شدت فاز جریان در سیم‌پیچ
  const acWave = alternatingAC ? Math.sin(frame * 0.14) : 1;
  const acPhaseShift = alternatingAC
    ? Math.sin(frame * 0.095) * 140 + frame * 1.4
    : -frame * 5.2;

  const resonanceVibY =
    safeResonance > 0.01
      ? Math.sin(frame * 0.52) * 2.4 * safeResonance
      : 0;
  const breath = breathingWave(frame, 0.06, 0.84, 1.04);

  const energyColor =
    safeHeat > 0.48
      ? theme.alert
      : pulseColor ??
        (alternatingAC && acWave < 0 ? theme.secondary : theme.primary);

  const spiralPath = useMemo(
    () => buildSpiralPath(cx, cy, innerR, outerR, WINDING_COUNT, safeTilt, 42),
    [safeTilt]
  );

  // مسیر دورهای مجزا برای سایه شیار و درخشش متالیک مس
  const rings = useMemo(() => {
    const list: Array<{ r: number; t: number }> = [];
    for (let i = 0; i < WINDING_COUNT; i++) {
      const t = i / (WINDING_COUNT - 1);
      list.push({ r: lerp(innerR, outerR, t), t });
    }
    return list;
  }, []);

  const idCopperMetal = `cc-metal-${uid}`;
  const idCopperSpecular = `cc-spec-${uid}`;
  const idCopperDeep = `cc-deep-${uid}`;
  const idFerriteGrad = `cc-ferrite-${uid}`;
  const idCoreGlow = `cc-core-${uid}`;
  const idHeatAura = `cc-heat-${uid}`;
  const idGlowFilter = `cc-glow-${uid}`;

  const svgStyle: React.CSSProperties = {
    width,
    height,
    overflow: 'visible',
    display: 'block',
    ...style,
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 480 312"
      style={svgStyle}
      aria-label={role === 'transmitter' ? 'Transmitter Copper Coil' : 'Receiver Copper Coil'}
    >
      <defs>
        {/* گرادینت فلز مس واقعی با چند باند بازتاب استودیویی */}
        <linearGradient id={idCopperMetal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6D3214" />
          <stop offset="18%" stopColor="#C9703B" />
          <stop offset="34%" stopColor="#FFB980" />
          <stop offset="48%" stopColor="#A55125" />
          <stop offset="65%" stopColor="#E68B4E" />
          <stop offset="80%" stopColor="#FFD2A6" />
          <stop offset="100%" stopColor="#5C2810" />
        </linearGradient>

        {/* هایلایت براق رویی روی رشته‌های مس لاک‌دار */}
        <linearGradient id={idCopperSpecular} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#FFF0DC" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#F59E56" stopOpacity="0.4" />
          <stop offset="56%" stopColor="#FFF5E6" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#A94F22" stopOpacity="0.25" />
        </linearGradient>

        {/* سایه عمقی لبه پایینی سیم‌پیچ سه‌بعدی */}
        <linearGradient id={idCopperDeep} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2B1207" />
          <stop offset="28%" stopColor="#632B10" />
          <stop offset="55%" stopColor="#381709" />
          <stop offset="82%" stopColor="#7C3A19" />
          <stop offset="100%" stopColor="#240E05" />
        </linearGradient>

        {/* صفحه شیلد فریت متخلخل تیره (ممانعت از نشت میدان به پشت مدار) */}
        <radialGradient id={idFerriteGrad} cx="46%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#1E2736" />
          <stop offset="55%" stopColor="#111824" />
          <stop offset="88%" stopColor="#090D16" />
          <stop offset="100%" stopColor="#2A394F" />
        </radialGradient>

        {/* هاله انرژی در هسته مرکزی سیم‌پیچ */}
        <radialGradient id={idCoreGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.85" />
          <stop offset="38%" stopColor={energyColor} stopOpacity="0.46" />
          <stop offset="100%" stopColor={energyColor} stopOpacity="0" />
        </radialGradient>

        {/* هاله گرمایی روی سیم‌پیچ در حالت انحراف */}
        <radialGradient id={idHeatAura} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF5E3A" stopOpacity="0.7" />
          <stop offset="48%" stopColor={theme.alert} stopOpacity="0.34" />
          <stop offset="100%" stopColor={theme.alert} stopOpacity="0" />
        </radialGradient>

        <filter id={idGlowFilter} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <g transform={`translate(0, ${resonanceVibY.toFixed(2)})`}>
        {/* ۱. صفحه شیلد فریت (Ferrite Backing Plate) زیر سیم‌پیچ */}
        {showFerrite ? (
          <g>
            {/* دیواره ضخامت سه‌بعدی فریت */}
            {depthThickness > 1 ? (
              <path
                d={`M ${cx - ferriteRx} ${cy + 5} L ${cx - ferriteRx} ${(
                  cy +
                  5 +
                  depthThickness
                ).toFixed(1)} A ${ferriteRx} ${ferriteRy.toFixed(1)} 0 0 0 ${
                  cx + ferriteRx
                } ${(cy + 5 + depthThickness).toFixed(1)} L ${
                  cx + ferriteRx
                } ${cy + 5} Z`}
                fill="#070B12"
                stroke="#202D40"
                strokeWidth="1.1"
              />
            ) : null}

            {/* سطح اصلی دیسک فریت */}
            <ellipse
              cx={cx}
              cy={cy + 5}
              rx={ferriteRx}
              ry={ferriteRy}
              fill={`url(#${idFerriteGrad})`}
              stroke="#374B66"
              strokeWidth="1.6"
            />

            {/* سوراخ مرکزی دیسک فریت (برای حسگر دما و چرخش شار) */}
            <ellipse
              cx={cx}
              cy={cy + 5}
              rx={innerR * 0.72}
              ry={innerR * 0.72 * safeTilt}
              fill="#04070D"
              stroke="#26364D"
              strokeWidth="1.2"
            />
          </g>
        ) : null}

        {/* ۲. هاله انرژی محیطی روی هسته سیم‌پیچ */}
        {safeCurrent > 0.03 ? (
          <ellipse
            cx={cx}
            cy={cy}
            rx={outerR * 1.15}
            ry={outerR * 1.15 * safeTilt}
            fill={`url(#${idCoreGlow})`}
            opacity={clamp(
              safeCurrent * (0.35 + Math.abs(acWave) * 0.35) * breath,
              0,
              0.78
            )}
          />
        ) : null}

        {/* ۳. لایه ضخامت و سایه سه‌بعدی زیر رشته‌های مس */}
        <path
          d={spiralPath}
          fill="none"
          stroke={`url(#${idCopperDeep})`}
          strokeWidth="10.2"
          strokeLinecap="round"
          transform={`translate(0, ${(depthThickness * 0.45 + 2).toFixed(1)})`}
          opacity="0.92"
        />

        {/* ۴. پایه‌های خروجی و ورودی مس (Leads / Terminals) */}
        {showLeads ? (
          <g>
            {/* سر خروجی بیرونی سیم‌پیچ */}
            <path
              d={
                role === 'transmitter'
                  ? `M ${cx + outerR - 4} ${cy + 4} L ${cx + outerR + 36} ${
                      cy + 26
                    } L ${cx + outerR + 58} ${cy + 26}`
                  : `M ${cx - 12} ${cy + outerR * safeTilt} L ${cx - 12} ${
                      cy + outerR * safeTilt + 38
                    }`
              }
              fill="none"
              stroke={`url(#${idCopperMetal})`}
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* سر خروجی داخلی سیم‌پیچ (پل رویی با نوار عایق کپتون) */}
            <path
              d={
                role === 'transmitter'
                  ? `M ${cx + innerR} ${cy + 2} L ${cx + outerR + 30} ${
                      cy + 14
                    } L ${cx + outerR + 58} ${cy + 14}`
                  : `M ${cx + 12} ${cy + innerR * safeTilt} L ${cx + 12} ${
                      cy + outerR * safeTilt + 38
                    }`
              }
              fill="none"
              stroke={`url(#${idCopperMetal})`}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* پالس نور روی پایه‌ها هنگام عبور جریان */}
            {safeCurrent > 0.08 ? (
              <path
                d={
                  role === 'transmitter'
                    ? `M ${cx + outerR + 58} ${cy + 26} L ${cx + outerR + 36} ${
                        cy + 26
                      } L ${cx + outerR - 4} ${cy + 4}`
                    : `M ${cx - 12} ${cy + outerR * safeTilt} L ${cx - 12} ${
                        cy + outerR * safeTilt + 38
                      }`
                }
                fill="none"
                stroke={energyColor}
                strokeWidth="2.4"
                strokeDasharray="10 14"
                strokeDashoffset={acPhaseShift * 0.4}
                strokeLinecap="round"
                opacity={clamp(safeCurrent * 0.9, 0, 1)}
              />
            ) : null}
          </g>
        ) : null}

        {/* ۵. بدنه اصلی رشته‌های مسی با عمق شیار بین دورها */}
        {/* خط تیره جداکننده شیارها */}
        <path
          d={spiralPath}
          fill="none"
          stroke="#1C0A03"
          strokeWidth="9.8"
          strokeLinecap="round"
        />

        {/* بدنه فلزی مس چندتوناژ */}
        <path
          d={spiralPath}
          fill="none"
          stroke={`url(#${idCopperMetal})`}
          strokeWidth="7.4"
          strokeLinecap="round"
        />

        {/* نوار نازک بازتاب استودیویی (Specular Highlight) روی قله هر رشته مس */}
        <path
          d={spiralPath}
          fill="none"
          stroke={`url(#${idCopperSpecular})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          transform="translate(0, -1.4)"
          opacity="0.82"
        />

        {/* حلقه‌های میکرو-هایلایت ظریف برای تفکیک بیشتر در نورپردازی نزدیک */}
        {rings.map((ring, idx) => (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy - 1.5}
            rx={ring.r}
            ry={ring.r * safeTilt}
            fill="none"
            stroke="#FFE9CE"
            strokeWidth="0.65"
            strokeDasharray={`${Math.round(28 + idx * 5)} ${Math.round(
              110 + idx * 14
            )}`}
            strokeDashoffset={-idx * 24}
            opacity="0.34"
          />
        ))}

        {/* ۶. پالس‌های درخشان جریان الکتریکی (AC / القایی) در حال حرکت داخل مارپیچ */}
        {safeCurrent > 0.04 ? (
          <>
            {/* هاله نرم پالس جریان */}
            <path
              d={spiralPath}
              fill="none"
              stroke={energyColor}
              strokeWidth="6.4"
              strokeDasharray="34 116"
              strokeDashoffset={acPhaseShift}
              strokeLinecap="round"
              opacity={clamp(safeCurrent * 0.52, 0, 0.72)}
              filter={`url(#${idGlowFilter})`}
            />
            {/* هسته تیز و درخشان پالس جریان */}
            <path
              d={spiralPath}
              fill="none"
              stroke={theme.glowCore}
              strokeWidth="2.6"
              strokeDasharray="24 126"
              strokeDashoffset={acPhaseShift}
              strokeLinecap="round"
              opacity={clamp(safeCurrent * 0.92, 0, 1)}
            />
            {/* پالس ثانویه با فاز متقابل برای تراکم سینمایی بیشتر */}
            <path
              d={spiralPath}
              fill="none"
              stroke={energyColor}
              strokeWidth="2.2"
              strokeDasharray="16 134"
              strokeDashoffset={acPhaseShift + 75}
              strokeLinecap="round"
              opacity={clamp(safeCurrent * 0.78, 0, 1)}
            />
          </>
        ) : null}

        {/* ۷. رینگ تشدید القایی (Resonance Halo) برای سیم‌پیچ گیرنده */}
        {safeResonance > 0.04 ? (
          <ellipse
            cx={cx}
            cy={cy}
            rx={outerR * 0.68}
            ry={outerR * 0.68 * safeTilt}
            fill="none"
            stroke={theme.glowCore}
            strokeWidth="2.5"
            opacity={clamp(safeResonance * 0.68 * breath, 0, 1)}
            filter={`url(#${idGlowFilter})`}
          />
        ) : null}

        {/* ۸. هاله حرارتی قرمز-نارنجی هنگام انحراف و هدررفت انرژی */}
        {safeHeat > 0.03 ? (
          <ellipse
            cx={cx + 18}
            cy={cy}
            rx={outerR * 1.1}
            ry={outerR * 1.1 * safeTilt}
            fill={`url(#${idHeatAura})`}
            opacity={clamp(safeHeat * breath, 0, 1)}
          />
        ) : null}
      </g>
    </svg>
  );
};
