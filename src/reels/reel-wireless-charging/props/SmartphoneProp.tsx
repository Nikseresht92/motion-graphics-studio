import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  toPersianDigits,
  useCinemaEngine,
  withAlpha,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface SmartphonePropProps {
  /** عرض رندر گوشی در صحنه (پیکسل) */
  width?: number;
  /** ارتفاع رندر گوشی در صحنه (پیکسل) */
  height?: number;
  /** میزان باز شدن و شفاف شدن قاب شیشه‌ای پشتی در حالت X-Ray (۰ تا ۱) */
  xrayProgress?: number;
  /** درصد شارژ باتری داخلی (۰ تا ۱) */
  chargeLevel?: number;
  /** شدت جریان انرژی ورودی از سیم‌پیچ به باتری (۰ تا ۱) */
  chargingFlow?: number;
  /** شدت تنش گرمایی در حالت انحراف سیم‌پیچ (۰ تا ۱) */
  heatLevel?: number;
  /** نمایش درصد شارژ فارسی روی هسته باتری */
  showBatteryHud?: boolean;
  /** نمایش جایگاه مرکزی نصب سیم‌پیچ (برای هم‌راستایی دقیق با CopperCoilProp) */
  showCoilBayOutline?: boolean;
  /** رنگ نور اصلی (پیش‌فرض theme.primary) */
  accentColor?: string;
  /** رنگ نور مکمل (پیش‌فرض theme.secondary) */
  secondaryColor?: string;
  style?: React.CSSProperties;
}

const CAMERA_LENSES = [
  { cx: 102, cy: 96, r: 27, glintAngle: -32 },
  { cx: 102, cy: 162, r: 27, glintAngle: -28 },
  { cx: 166, cy: 129, r: 27, glintAngle: -36 },
] as const;

const LOGIC_CAPS = [
  { x: 244, y: 112, w: 12, h: 6 },
  { x: 264, y: 112, w: 12, h: 6 },
  { x: 284, y: 112, w: 16, h: 6 },
  { x: 244, y: 130, w: 18, h: 7 },
  { x: 270, y: 130, w: 10, h: 7 },
  { x: 288, y: 130, w: 12, h: 7 },
  { x: 316, y: 170, w: 8, h: 16 },
  { x: 330, y: 170, w: 8, h: 16 },
  { x: 316, y: 196, w: 22, h: 8 },
] as const;

const CORNER_SCREWS = [
  { cx: 66, cy: 56 },
  { cx: 354, cy: 56 },
  { cx: 66, cy: 724 },
  { cx: 354, cy: 724 },
] as const;

export const SmartphoneProp: React.FC<SmartphonePropProps> = ({
  width = 380,
  height = 706,
  xrayProgress = 0,
  chargeLevel = 0.68,
  chargingFlow = 0.75,
  heatLevel = 0,
  showBatteryHud = true,
  showCoilBayOutline = true,
  accentColor,
  secondaryColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const { theme, fontFamily } = useCinemaEngine();
  const uid = sanitizeId(useId());

  const safeXray = clamp(xrayProgress, 0, 1);
  const safeCharge = clamp(chargeLevel, 0, 1);
  const safeFlow = clamp(chargingFlow, 0, 1);
  const safeHeat = clamp(heatLevel, 0, 1);

  const primaryGlow = safeHeat > 0.45 ? theme.alert : (accentColor ?? theme.primary);
  const energyGold = secondaryColor ?? theme.secondary;
  const batteryColor =
    safeHeat > 0.55 ? theme.alert : safeCharge > 0.25 ? theme.success : energyGold;

  const breath = breathingWave(frame, 0.055, 0.84, 1.04);
  const sheenShift = Math.sin(frame * 0.024) * 26;
  const flexPulseOffset = -((frame * 3.6) % 72);
  const batteryWaveY = Math.sin(frame * 0.08) * 3.5;

  const solidBackOpacity = lerp(1, 0.14, safeXray);
  const internalReveal = clamp(safeXray * 1.18, 0, 1);
  const backLiftX = safeXray * 14;
  const backLiftY = -safeXray * 18;

  // محاسبه ارتفاع پرشدگی زنده هسته باتری
  const battInnerTop = 532;
  const battInnerHeight = 166;
  const fillHeight = Math.max(8, battInnerHeight * safeCharge);
  const fillTopY = battInnerTop + (battInnerHeight - fillHeight);
  const chargePercentText = `${toPersianDigits(Math.round(safeCharge * 100))}٪`;

  // شناسه‌های یکتای SVG
  const idFrameGrad = `sp-frame-${uid}`;
  const idRimLight = `sp-rim-${uid}`;
  const idGlassBack = `sp-glass-${uid}`;
  const idGlassSheen = `sp-sheen-${uid}`;
  const idChassisBg = `sp-chassis-${uid}`;
  const idCameraIsland = `sp-camisl-${uid}`;
  const idLensCoating = `sp-lens-${uid}`;
  const idBattFill = `sp-battfill-${uid}`;
  const idBattClip = `sp-battclip-${uid}`;
  const idHeatBloom = `sp-heat-${uid}`;
  const idSoftGlow = `sp-glow-${uid}`;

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
      viewBox="0 0 420 780"
      style={svgStyle}
      aria-label="Titanium Flagship Smartphone"
    >
      <defs>
        {/* بدنه تیتانیومی برس‌خورده */}
        <linearGradient id={idFrameGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6E86A3" />
          <stop offset="16%" stopColor="#27364B" />
          <stop offset="48%" stopColor="#121C2B" />
          <stop offset="76%" stopColor="#3B4F6B" />
          <stop offset="92%" stopColor="#6B83A1" />
          <stop offset="100%" stopColor="#1A2638" />
        </linearGradient>

        {/* هایلایت لبه‌ای سینمایی دور فریم */}
        <linearGradient id={idRimLight} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={withAlpha(theme.glowCore, 0.72)} />
          <stop offset="28%" stopColor={withAlpha(primaryGlow, 0.45)} />
          <stop offset="68%" stopColor="rgba(148, 163, 184, 0.22)" />
          <stop offset="100%" stopColor={withAlpha(energyGold, 0.56)} />
        </linearGradient>

        {/* شیشه مات تیره پشت گوشی */}
        <linearGradient id={idGlassBack} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#1C293E" />
          <stop offset="42%" stopColor="#111B2D" />
          <stop offset="78%" stopColor="#0A1220" />
          <stop offset="100%" stopColor="#060B15" />
        </linearGradient>

        {/* بازتاب مورب شیشه استودیویی */}
        <linearGradient id={idGlassSheen} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="38%" stopColor="#CFFAFE" stopOpacity="0.1" />
          <stop offset="49%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#A5F3FC" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* شاسی داخلی آنودایزشده در نمای X-Ray */}
        <linearGradient id={idChassisBg} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0B1320" />
          <stop offset="50%" stopColor="#070D17" />
          <stop offset="100%" stopColor="#0B1424" />
        </linearGradient>

        {/* جزیره دوربین شیشه‌ای دودی */}
        <linearGradient id={idCameraIsland} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#263751" />
          <stop offset="50%" stopColor="#121C2E" />
          <stop offset="100%" stopColor="#09101C" />
        </linearGradient>

        {/* پوشش اپتیکال ضدبازتاب لنز یاقوتی */}
        <radialGradient id={idLensCoating} cx="38%" cy="34%" r="64%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
          <stop offset="36%" stopColor="#312E81" stopOpacity="0.88" />
          <stop offset="74%" stopColor="#060A16" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#02040A" />
        </radialGradient>

        {/* گرادینت انرژی هسته باتری لیتیومی */}
        <linearGradient id={idBattFill} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={withAlpha(batteryColor, 0.42)} />
          <stop offset="55%" stopColor={withAlpha(batteryColor, 0.85)} />
          <stop offset="100%" stopColor={theme.glowCore} />
        </linearGradient>

        {/* هاله گرمایی داخلی هنگام انحراف سیم‌پیچ */}
        <radialGradient id={idHeatBloom} cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor={theme.alert} stopOpacity="0.62" />
          <stop offset="48%" stopColor="#FF5E3A" stopOpacity="0.28" />
          <stop offset="100%" stopColor={theme.alert} stopOpacity="0" />
        </radialGradient>

        <clipPath id={idBattClip}>
          <rect x="70" y={battInnerTop} width="280" height={battInnerHeight} rx="18" />
        </clipPath>

        <filter id={idSoftGlow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ۱. هاله عمقی پشت بدنه گوشی */}
      <rect
        x="24"
        y="16"
        width="372"
        height="748"
        rx="64"
        fill={withAlpha(primaryGlow, 0.14 * (0.4 + safeFlow * 0.6) * breath)}
        filter={`url(#${idSoftGlow})`}
      />

      {/* ۲. دکمه‌های جانبی ماشین‌کاری‌شده تیتانیوم */}
      <g>
        {/* دکمه اکشن و ولوم در سمت چپ */}
        <rect x="27" y="138" width="7" height="32" rx="3" fill="#4E6582" />
        <rect x="27" y="192" width="7" height="58" rx="3" fill="#5D7696" />
        <rect x="27" y="264" width="7" height="58" rx="3" fill="#49607C" />
        {/* دکمه پاور در سمت راست */}
        <rect x="386" y="218" width="7" height="86" rx="3" fill="#5F799A" />
      </g>

      {/* ۳. فریم اصلی تیتانیوم گرید ۵ */}
      <rect
        x="34"
        y="24"
        width="352"
        height="732"
        rx="58"
        fill={`url(#${idFrameGrad})`}
        stroke={`url(#${idRimLight})`}
        strokeWidth="2.8"
      />

      {/* نوارهای آنتن روی فریم */}
      <g stroke="#0A101A" strokeWidth="4" opacity="0.72">
        <line x1="34" y1="98" x2="46" y2="98" />
        <line x1="374" y1="98" x2="386" y2="98" />
        <line x1="34" y1="682" x2="46" y2="682" />
        <line x1="374" y1="682" x2="386" y2="682" />
      </g>

      {/* ۴. معماری داخلی سخت‌افزار (شاسی، مادربرد، فلت شارژ و هسته باتری لیتیومی) */}
      <g opacity={clamp(0.18 + internalReveal * 0.82, 0, 1)}>
        {/* کف شاسی CNC داخلی */}
        <rect
          x="46"
          y="36"
          width="328"
          height="708"
          rx="47"
          fill={`url(#${idChassisBg})`}
          stroke="#253750"
          strokeWidth="1.5"
        />

        {/* خطوط ساختاری شاسی داخلی */}
        <rect
          x="56"
          y="46"
          width="308"
          height="688"
          rx="40"
          fill="none"
          stroke="#19283D"
          strokeWidth="1.2"
          strokeDasharray="10 6"
        />

        {/* پیچ‌های میکرو چهار گوشه شاسی */}
        {CORNER_SCREWS.map((s, idx) => (
          <g key={idx} opacity={internalReveal * 0.85}>
            <circle cx={s.cx} cy={s.cy} r="5.5" fill="#182436" stroke="#4F6887" strokeWidth="1.2" />
            <circle cx={s.cx} cy={s.cy} r="2" fill="#09101B" />
          </g>
        ))}

        {/* ماژول مادربرد و شیلد EMI در ربع بالا-راست */}
        <g opacity={internalReveal}>
          <rect
            x="228"
            y="62"
            width="126"
            height="174"
            rx="16"
            fill="#0F1B2C"
            stroke="#2B4463"
            strokeWidth="1.4"
          />
          {/* شیلد فلزی پردازنده اصلی */}
          <rect
            x="240"
            y="74"
            width="74"
            height="28"
            rx="6"
            fill="#18273D"
            stroke="#456184"
            strokeWidth="1"
          />
          {/* مسیرهای طلایی مدار مادربرد */}
          <path
            d="M 240 156 L 288 156 L 302 170 L 302 222"
            fill="none"
            stroke={energyGold}
            strokeWidth="1.2"
            opacity="0.45"
          />
          <path
            d="M 248 166 L 282 166 L 292 176 L 292 222"
            fill="none"
            stroke={primaryGlow}
            strokeWidth="1.1"
            opacity="0.48"
          />
          {/* خازن‌های میکرو SMD */}
          {LOGIC_CAPS.map((cap, idx) => (
            <rect
              key={idx}
              x={cap.x}
              y={cap.y}
              width={cap.w}
              height={cap.h}
              rx="1.5"
              fill="#1E2F47"
              stroke="#6A85A8"
              strokeWidth="0.8"
            />
          ))}
        </g>

        {/* جایگاه مرکزی نصب سیم‌پیچ القایی (در مختصات 210x382) */}
        {showCoilBayOutline ? (
          <g opacity={internalReveal}>
            <circle
              cx="210"
              cy="382"
              r="116"
              fill="#0A111D"
              stroke="#243852"
              strokeWidth="1.6"
            />
            <circle
              cx="210"
              cy="382"
              r="102"
              fill="none"
              stroke={withAlpha(primaryGlow, 0.34)}
              strokeWidth="1.1"
              strokeDasharray="7 7"
            />
            <circle
              cx="210"
              cy="382"
              r="42"
              fill="none"
              stroke="#243852"
              strokeWidth="1"
            />
          </g>
        ) : null}

        {/* نوار فلت (Flex Ribbon) انتقال برق القایی از سیم‌پیچ به مدار شارژ باتری */}
        <g opacity={internalReveal}>
          {/* بستر کابل فلت مسی */}
          <path
            d="M 198 468 L 198 504 L 166 522 L 166 530"
            fill="none"
            stroke="#59351C"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 222 468 L 222 504 L 254 522 L 254 530"
            fill="none"
            stroke="#59351C"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* مسیرهای رسانا روی فلت */}
          <path
            d="M 198 468 L 198 504 L 166 522 L 166 530"
            fill="none"
            stroke="#C97C42"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 222 468 L 222 504 L 254 522 L 254 530"
            fill="none"
            stroke="#C97C42"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* پالس‌های درخشان جریان برق القایی به سمت باتری */}
          {safeFlow > 0.04 ? (
            <>
              <path
                d="M 198 468 L 198 504 L 166 522 L 166 530"
                fill="none"
                stroke={energyGold}
                strokeWidth="3.6"
                strokeDasharray="14 22"
                strokeDashoffset={flexPulseOffset}
                strokeLinecap="round"
                opacity={clamp(safeFlow * 0.95, 0, 1)}
              />
              <path
                d="M 222 468 L 222 504 L 254 522 L 254 530"
                fill="none"
                stroke={primaryGlow}
                strokeWidth="3.6"
                strokeDasharray="14 22"
                strokeDashoffset={flexPulseOffset - 12}
                strokeLinecap="round"
                opacity={clamp(safeFlow * 0.95, 0, 1)}
              />
            </>
          ) : null}
        </g>

        {/* هسته باتری لیتیوم-یون زنده در نیمه پایینی شاسی */}
        <g opacity={internalReveal}>
          {/* پوسته فلزی باتری */}
          <rect
            x="64"
            y="526"
            width="292"
            height="178"
            rx="22"
            fill="#0D1624"
            stroke="#364E6E"
            strokeWidth="2"
          />
          {/* ترمینال بالای باتری */}
          <rect
            x="154"
            y="516"
            width="112"
            height="12"
            rx="4"
            fill="#1D2C42"
            stroke="#506B8C"
            strokeWidth="1.1"
          />

          {/* مایع/سلول انرژی درخشان داخل باتری */}
          <g clipPath={`url(#${idBattClip})`}>
            <rect
              x="70"
              y={fillTopY + batteryWaveY * 0.45}
              width="280"
              height={fillHeight + 16}
              fill={`url(#${idBattFill})`}
              opacity={clamp(0.74 + safeFlow * 0.24, 0, 1)}
            />
            {/* خط درخشان سطح بالای انرژی */}
            <rect
              x="70"
              y={fillTopY + batteryWaveY * 0.45}
              width="280"
              height="4"
              fill={theme.glowCore}
              opacity={clamp(0.45 + safeFlow * 0.55, 0, 1)}
            />
            {/* خطوط تقسیم سلول‌های داخلی باتری */}
            <line
              x1="163"
              y1={battInnerTop}
              x2="163"
              y2={battInnerTop + battInnerHeight}
              stroke="#08101C"
              strokeWidth="2.4"
              opacity="0.46"
            />
            <line
              x1="257"
              y1={battInnerTop}
              x2="257"
              y2={battInnerTop + battInnerHeight}
              stroke="#08101C"
              strokeWidth="2.4"
              opacity="0.46"
            />
          </g>

          {/* قاب داخلی شیشه‌ای باتری */}
          <rect
            x="70"
            y={battInnerTop}
            width="280"
            height={battInnerHeight}
            rx="18"
            fill="none"
            stroke={withAlpha(batteryColor, 0.5)}
            strokeWidth="1.5"
          />

          {/* درصد شارژ فارسی روی هسته باتری */}
          {showBatteryHud ? (
            <g>
              <text
                x="210"
                y="626"
                textAnchor="middle"
                fill={theme.glowCore}
                fontFamily={fontFamily}
                fontSize="40"
                fontWeight="900"
                style={{
                  filter: `drop-shadow(0 4px 14px ${withAlpha(theme.bgDeepest, 0.95)})`,
                }}
              >
                {chargePercentText}
              </text>
              <text
                x="210"
                y="656"
                textAnchor="middle"
                fill={theme.textSecondary}
                fontFamily={fontFamily}
                fontSize="17"
                fontWeight="700"
                opacity="0.9"
              >
                {safeHeat > 0.45 ? 'افت راندمان · گرما' : 'سلول باتری لیتیومی'}
              </text>
            </g>
          ) : null}
        </g>

        {/* هاله تنش حرارتی هنگام انحراف سیم‌پیچ */}
        {safeHeat > 0.02 ? (
          <ellipse
            cx="210"
            cy="430"
            rx="160"
            ry="185"
            fill={`url(#${idHeatBloom})`}
            opacity={clamp(safeHeat * breath, 0, 1)}
          />
        ) : null}
      </g>

      {/* ۵. قاب شیشه‌ای مات پشتی و جزیره دوربین سه‌گانه (در حالت X-Ray بالا رفته و نیمه‌شفاف می‌شود) */}
      <g
        transform={`translate(${backLiftX.toFixed(2)}, ${backLiftY.toFixed(2)})`}
      >
        {/* صفحه شیشه مات تیره */}
        <rect
          x="44"
          y="34"
          width="332"
          height="712"
          rx="49"
          fill={`url(#${idGlassBack})`}
          opacity={solidBackOpacity}
        />

        {/* بازتاب مورب متحرک روی شیشه مات */}
        <rect
          x={44 + sheenShift * 0.25}
          y="34"
          width="332"
          height="712"
          rx="49"
          fill={`url(#${idGlassSheen})`}
          opacity={solidBackOpacity * 0.95}
        />

        {/* حلقه محو نشانگر مگ‌سیف / شارژ روی شیشه پشتی وقتی X-Ray خاموش است */}
        <g opacity={clamp(solidBackOpacity * (0.28 + safeFlow * 0.55), 0, 1)}>
          <circle
            cx="210"
            cy="382"
            r="84"
            fill="none"
            stroke={primaryGlow}
            strokeWidth="3.5"
            opacity="0.52"
            filter={`url(#${idSoftGlow})`}
          />
          <circle
            cx="210"
            cy="382"
            r="84"
            fill="none"
            stroke={withAlpha(theme.glowCore, 0.55)}
            strokeWidth="1.4"
          />
          <rect
            x="206"
            y="480"
            width="8"
            height="34"
            rx="4"
            fill={withAlpha(primaryGlow, 0.52)}
          />
        </g>

        {/* جزیره دوربین Pro سه‌گانه یاقوتی */}
        <g opacity={clamp(lerp(1, 0.34, safeXray), 0, 1)}>
          {/* پایه دودی برجسته جزیره دوربین */}
          <rect
            x="58"
            y="50"
            width="154"
            height="158"
            rx="34"
            fill={`url(#${idCameraIsland})`}
            stroke="rgba(186, 224, 255, 0.26)"
            strokeWidth="1.8"
          />

          {/* سه لنز عمقی با رینگ تیتانیوم و پوشش ضدبازتاب */}
          {CAMERA_LENSES.map((lens, idx) => (
            <g key={idx}>
              {/* حلقه بیرونی تیتانیوم لنز */}
              <circle
                cx={lens.cx}
                cy={lens.cy}
                r={lens.r}
                fill="#0A101B"
                stroke="#647D9C"
                strokeWidth="2.8"
              />
              {/* بدنه فرورفته داخلی لنز */}
              <circle
                cx={lens.cx}
                cy={lens.cy}
                r={lens.r - 5}
                fill="#04070E"
                stroke="#25344A"
                strokeWidth="1.2"
              />
              {/* شیشه اپتیکال یاقوتی */}
              <circle
                cx={lens.cx}
                cy={lens.cy}
                r={lens.r - 10}
                fill={`url(#${idLensCoating})`}
              />
              {/* مردمک مرکزی دوربین */}
              <circle cx={lens.cx} cy={lens.cy} r={lens.r - 18} fill="#02050B" />
              {/* درخشش دوگانه استودیویی روی عدسی */}
              <ellipse
                cx={lens.cx - 6}
                cy={lens.cy - 6}
                rx="4.8"
                ry="2.6"
                transform={`rotate(${lens.glintAngle} ${lens.cx - 6} ${lens.cy - 6})`}
                fill="#E0F7FF"
                opacity="0.72"
              />
              <circle
                cx={lens.cx + 6}
                cy={lens.cy + 5}
                r="1.9"
                fill={primaryGlow}
                opacity="0.58"
              />
            </g>
          ))}

          {/* فلاش TrueTone و اسکنر LiDAR */}
          <circle
            cx="166"
            cy="78"
            r="10.5"
            fill="#FDE68A"
            stroke="#596E88"
            strokeWidth="1.6"
            opacity="0.88"
          />
          <circle cx="166" cy="78" r="5" fill="#FFFBEB" opacity="0.9" />
          <circle
            cx="166"
            cy="180"
            r="10"
            fill="#070C15"
            stroke="#42556E"
            strokeWidth="1.5"
          />
          <circle cx="192" cy="180" r="2.2" fill="#0B1320" />
        </g>

        {/* قاب هولوگرافیک X-Ray دور شیشه در زمان باز شدن */}
        {safeXray > 0.04 ? (
          <g opacity={clamp(safeXray * 0.95, 0, 1)}>
            <rect
              x="44"
              y="34"
              width="332"
              height="712"
              rx="49"
              fill="none"
              stroke={primaryGlow}
              strokeWidth="1.8"
              strokeDasharray="16 10"
              opacity="0.75"
            />
            {/* خطوط راهنمای نمای منفجرشده از گوشه‌های قاب شیشه‌ای به شاسی */}
            <line
              x1="78"
              y1="52"
              x2={78 - backLiftX}
              y2={52 - backLiftY}
              stroke={primaryGlow}
              strokeWidth="1.1"
              strokeDasharray="4 4"
              opacity="0.5"
            />
            <line
              x1="342"
              y1="728"
              x2={342 - backLiftX}
              y2={728 - backLiftY}
              stroke={primaryGlow}
              strokeWidth="1.1"
              strokeDasharray="4 4"
              opacity="0.5"
            />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
