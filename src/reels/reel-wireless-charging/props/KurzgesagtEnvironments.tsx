import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   تعاریف گرادیان‌ها و بافت نقطه‌ای (Halftone / Stipple) سبک واقعی Kurzgesagt
   ============================================================================ */

export const KurzgesagtSharedDefs: React.FC<{ prefix?: string }> = ({
  prefix = 'kz',
}) => (
  <defs>
    {/* بافت نقطه‌ای ریز (Stipple Shading) امضادار استودیوی Kurzgesagt */}
    <pattern
      id={`${prefix}-stipple-light`}
      width={18}
      height={18}
      patternUnits="userSpaceOnUse"
    >
      <circle cx={4} cy={4} r={1.8} fill="#FFFFFF" opacity={0.14} />
      <circle cx={13} cy={13} r={1.3} fill="#FFFFFF" opacity={0.1} />
    </pattern>

    <pattern
      id={`${prefix}-stipple-dark`}
      width={16}
      height={16}
      patternUnits="userSpaceOnUse"
    >
      <circle cx={4} cy={4} r={2} fill="#040618" opacity={0.22} />
      <circle cx={12} cy={12} r={1.4} fill="#040618" opacity={0.15} />
    </pattern>

    {/* گرادیان چوب گرم میز کار */}
    <linearGradient id={`${prefix}-desk-top`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#A65E46" />
      <stop offset="55%" stopColor={KURZGESAGT_COLORS.woodTop} />
      <stop offset="100%" stopColor="#6B3429" />
    </linearGradient>

    {/* نور مخروطی گرم چراغ مطالعه */}
    <linearGradient id={`${prefix}-lamp-cone`} x1="0.5" y1="0" x2="0.5" y2="1">
      <stop offset="0%" stopColor="#FFE88A" stopOpacity={0.42} />
      <stop offset="60%" stopColor="#FFB84D" stopOpacity={0.14} />
      <stop offset="100%" stopColor="#FFB84D" stopOpacity={0} />
    </linearGradient>

    {/* گرادیان شیشه پنجره شبانه */}
    <linearGradient id={`${prefix}-night-win`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#09133D" />
      <stop offset="100%" stopColor="#1B307A" />
    </linearGradient>

    {/* گرادیان استخر آفتابی */}
    <linearGradient id={`${prefix}-sunbeam`} x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stopColor="#A6FCFF" stopOpacity={0.28} />
      <stop offset="100%" stopColor="#21E6EA" stopOpacity={0} />
    </linearGradient>

    {/* گرادیان اتم‌های مس */}
    <radialGradient id={`${prefix}-cu-atom`} cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#FFE49C" />
      <stop offset="48%" stopColor="#FF8C42" />
      <stop offset="100%" stopColor="#9C3111" />
    </radialGradient>

    {/* گرادیان جیوه دماسنج حرارتی */}
    <linearGradient id={`${prefix}-thermo-fill`} x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stopColor="#FF2E54" />
      <stop offset="55%" stopColor="#FF7B29" />
      <stop offset="100%" stopColor="#FFE169" />
    </linearGradient>
  </defs>
);

/* ============================================================================
   ۱. محیط میز کار شبانه دنج (Beat 01)
   پنجره شب با ماه و ابر فلت، چراغ مطالعه روشن، گلدان کاکتوس و سطح چوبی میز
   ============================================================================ */

export const DeskNightEnvironment: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const cloudDrift = Math.sin(frame * 0.03) * 14;
  const lampPulse = 0.92 + Math.sin(frame * 0.1) * 0.08;

  return (
    <g opacity={opacity}>
      {/* پنجره شبانه در پس‌زمینه چپ-بالا (زیر بنر تیتر) */}
      <g transform="translate(105 520)">
        <rect
          x={0}
          y={0}
          width={255}
          height={295}
          rx={24}
          fill="#262E6E"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={5}
        />
        <rect
          x={14}
          y={14}
          width={227}
          height={267}
          rx={16}
          fill="url(#kz-night-win)"
        />
        {/* ماه هلالی طلایی سبک Kurzgesagt */}
        <circle cx={182} cy={78} r={34} fill="#FFE999" />
        <circle cx={196} cy={70} r={28} fill="#101E57" />
        {/* ستاره‌های پنجره */}
        <circle cx={64} cy={62} r={4} fill="#FFF9ED" opacity={0.9} />
        <circle cx={112} cy={46} r={3} fill="#7CFBF0" opacity={0.85} />
        <circle cx={84} cy={126} r={3.5} fill="#FFE999" opacity={0.8} />
        {/* ابر فلت شناور */}
        <g transform={`translate(${(34 + cloudDrift).toFixed(1)} 164)`}>
          <rect x={0} y={14} width={118} height={26} rx={13} fill="#364BA8" opacity={0.78} />
          <circle cx={34} cy={14} r={20} fill="#465EC7" opacity={0.78} />
          <circle cx={68} cy={10} r={24} fill="#465EC7" opacity={0.78} />
        </g>
        {/* چهارچوب ضربدری پنجره */}
        <rect x={122} y={12} width={10} height={270} fill="#262E6E" />
        <rect x={12} y={142} width={230} height={10} fill="#262E6E" />
      </g>

      {/* چراغ مطالعه فلت در راست-بالا با مخروط نور مخملی روی میز */}
      <g transform="translate(760 545)">
        {/* مخروط نور گرم چراغ مطالعه */}
        <polygon
          points="15,112 -260,640 200,640 82,112"
          fill="url(#kz-lamp-cone)"
          opacity={lampPulse}
        />
        {/* پایه و بازوی چراغ */}
        <path
          d="M 148 560 L 148 210 L 62 96"
          fill="none"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 148 560 L 148 210 L 62 96"
          fill="none"
          stroke="#4E5BB5"
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={148} cy={210} r={14} fill={KURZGESAGT_COLORS.gold} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={4} />
        {/* کلاهک چراغ */}
        <path
          d="M 14 114 L 58 46 L 104 68 L 94 128 Z"
          fill={KURZGESAGT_COLORS.lampBody}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <ellipse
          cx={54}
          cy={120}
          rx={40}
          ry={12}
          fill={KURZGESAGT_COLORS.lampYellow}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={3.5}
        />
      </g>

      {/* سطح چوبی میز کار در پایین ناحیه قهرمان (y: 1030..1310) */}
      <g>
        <path
          d="M 50 1075 L 1030 1075 L 1080 1295 L 0 1295 Z"
          fill="url(#kz-desk-top)"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={5}
        />
        {/* بافت نقطه‌ای روی سطح میز */}
        <path
          d="M 50 1075 L 1030 1075 L 1080 1295 L 0 1295 Z"
          fill="url(#kz-stipple-dark)"
          opacity={0.45}
        />
        {/* لبه جلویی میز */}
        <rect
          x={0}
          y={1285}
          width={1080}
          height={42}
          fill={KURZGESAGT_COLORS.woodFront}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={4}
        />
      </g>

      {/* گلدان کوچک Kurzgesagt روی گوشه چپ میز */}
      <g transform="translate(178 1062)">
        <ellipse cx={0} cy={38} rx={44} ry={12} fill={KURZGESAGT_COLORS.woodShadow} opacity={0.5} />
        {/* برگ‌های سبز نعنایی */}
        <ellipse cx={-16} cy={-38} rx={16} ry={34} transform="rotate(-18 -16 -38)" fill={KURZGESAGT_COLORS.mint} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={3.5} />
        <ellipse cx={16} cy={-36} rx={15} ry={30} transform="rotate(20 16 -36)" fill={KURZGESAGT_COLORS.mintDark} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={3.5} />
        <ellipse cx={0} cy={-46} rx={17} ry={38} fill={KURZGESAGT_COLORS.mintLight} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={3.5} />
        {/* گلدان سفالی */}
        <path
          d="M -34 -14 L 34 -14 L 26 36 L -26 36 Z"
          fill={KURZGESAGT_COLORS.coral}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <rect x={-38} y={-22} width={76} height={14} rx={6} fill={KURZGESAGT_COLORS.coralLight} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={3.5} />
      </g>
    </g>
  );
};

/* ============================================================================
   ۲. محیط اتاق وای‌فای با روتر کارتونی (Beat 03)
   ============================================================================ */

export const RoomWifiEnvironment: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const blinkA = frame % 24 < 12 ? 1 : 0.3;
  const blinkB = (frame + 8) % 24 < 12 ? 1 : 0.3;

  return (
    <g opacity={opacity}>
      {/* قوس‌های دکوراتیو پس‌زمینه اتاق بنفش */}
      <circle cx={540} cy={910} r={420} fill="#512099" opacity={0.28} />
      <circle cx={540} cy={910} r={310} fill="#6A2CC2" opacity={0.24} />
      <circle cx={540} cy={910} r={420} fill="url(#kz-stipple-light)" opacity={0.45} />

      {/* طاقچه کوچک سمت چپ با روتر وای‌فای بامزه */}
      <g transform="translate(185 1030)">
        <rect x={-95} y={36} width={190} height={18} rx={9} fill="#2A1259" stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={4} />
        {/* آنتن‌های روتر */}
        <line x1={-46} y1={-4} x2={-62} y2={-68} stroke={KURZGESAGT_COLORS.purpleLight} strokeWidth={9} strokeLinecap="round" />
        <circle cx={-62} cy={-70} r={7} fill={KURZGESAGT_COLORS.magenta} />
        <line x1={46} y1={-4} x2={62} y2={-68} stroke={KURZGESAGT_COLORS.purpleLight} strokeWidth={9} strokeLinecap="round" />
        <circle cx={62} cy={-70} r={7} fill={KURZGESAGT_COLORS.magenta} />
        {/* بدنه روتر */}
        <rect x={-68} y={-8} width={136} height={46} rx={14} fill="#3F2185" stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={4.5} />
        <circle cx={-34} cy={15} r={6} fill={KURZGESAGT_COLORS.turquoise} opacity={blinkA} />
        <circle cx={-12} cy={15} r={6} fill={KURZGESAGT_COLORS.gold} opacity={blinkB} />
        <circle cx={10} cy={15} r={6} fill={KURZGESAGT_COLORS.magenta} opacity={blinkA} />
      </g>
    </g>
  );
};

/* ============================================================================
   ۳. محیط آزمایشگاه نقشه مهندسی X-Ray / MagSafe Blueprint (Beat 04 & 14a)
   ============================================================================ */

export const BlueprintLabEnvironment: React.FC<{
  accentColor?: string;
  opacity?: number;
}> = ({ accentColor = KURZGESAGT_COLORS.turquoise, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const rot = (frame * 0.25) % 360;

  return (
    <g opacity={opacity}>
      {/* شبکه خطوط نقشه مهندسی (Blueprint Grid) */}
      <g opacity={0.18} stroke={accentColor} strokeWidth={1.6}>
        {[140, 240, 340, 440, 540, 640, 740, 840, 940].map((gx) => (
          <line key={`vx-${gx}`} x1={gx} y1={480} x2={gx} y2={1360} />
        ))}
        {[540, 640, 740, 840, 940, 1040, 1140, 1240, 1340].map((gy) => (
          <line key={`hy-${gy}`} x1={72} y1={gy} x2={964} y2={gy} />
        ))}
      </g>

      {/* حلقه‌های درجه‌بندی فنی در مرکز */}
      <g transform={`translate(518 930) rotate(${rot.toFixed(2)})`} opacity={0.32}>
        <circle
          cx={0}
          cy={0}
          r={355}
          fill="none"
          stroke={accentColor}
          strokeWidth={3}
          strokeDasharray="24 16 6 16"
        />
        <circle
          cx={0}
          cy={0}
          r={275}
          fill="none"
          stroke={accentColor}
          strokeWidth={2}
          strokeDasharray="6 14"
        />
      </g>

      {/* گوشه‌های کادربندی آزمایشگاه داخل Safe Zone */}
      <g stroke={accentColor} strokeWidth={4.5} fill="none" opacity={0.62} strokeLinecap="round">
        <path d="M 96 555 L 96 520 L 132 520" />
        <path d="M 940 555 L 940 520 L 904 520" />
        <path d="M 96 1270 L 96 1305 L 132 1305" />
        <path d="M 940 1270 L 940 1305 L 904 1305" />
      </g>
    </g>
  );
};

/* ============================================================================
   ۴. محیط میکروسکوپی درون سیم مس (Beat 06)
   دیواره لوله سیم مس + شبکه منظم اتم‌های مس که با نوسان AC کمی می‌لرزند!
   ============================================================================ */

export const AtomicCopperEnvironment: React.FC<{
  acOsc?: number;
  opacity?: number;
}> = ({ acOsc = 0, opacity = 1 }) => {
  if (opacity <= 0.01) {
    return null;
  }

  const rows = [760, 905, 1050];
  const cols = [190, 354, 518, 682, 846];

  return (
    <g opacity={opacity}>
      {/* دیواره بالا و پایین برش مقطعی سیم مس */}
      <rect
        x={40}
        y={678}
        width={1000}
        height={454}
        rx={46}
        fill="#3B150E"
        stroke={KURZGESAGT_COLORS.copperMain}
        strokeWidth={10}
      />
      <rect
        x={48}
        y={686}
        width={984}
        height={438}
        rx={40}
        fill="url(#kz-stipple-light)"
        opacity={0.35}
      />

      {/* نوار نورانی بالا و پایین بدنه سیم مس */}
      <line x1={96} y1={704} x2={984} y2={704} stroke={KURZGESAGT_COLORS.copperLight} strokeWidth={5} opacity={0.48} strokeLinecap="round" />
      <line x1={96} y1={1108} x2={984} y2={1108} stroke={KURZGESAGT_COLORS.copperDark} strokeWidth={6} opacity={0.65} strokeLinecap="round" />

      {/* شبکه منظم اتم‌های مس (Cu+) با گرادیان سه‌بعدی فلت */}
      {rows.map((ry, rIdx) =>
        cols.map((cx, cIdx) => {
          const offsetX = rIdx % 2 === 1 ? 42 : 0;
          const ax = cx + offsetX - (rIdx % 2 === 1 ? 20 : 0);
          const jitter = Math.sin(acOsc * 2 + rIdx + cIdx) * 3;
          return (
            <g key={`${rIdx}-${cIdx}`} transform={`translate(${(ax + jitter).toFixed(1)} ${ry})`}>
              <circle cx={0} cy={0} r={44} fill={KURZGESAGT_COLORS.copperMain} opacity={0.14} />
              <circle
                cx={0}
                cy={0}
                r={31}
                fill="url(#kz-cu-atom)"
                stroke={KURZGESAGT_COLORS.inkDark}
                strokeWidth={3.5}
              />
              <ellipse cx={-10} cy={-11} rx={9} ry={5} transform="rotate(-30 -10 -11)" fill="#FFF9ED" opacity={0.65} />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fill="#4A1608"
                fontSize={19}
                fontWeight={900}
                fontFamily="Vazirmatn, sans-serif"
              >
                Cu
              </text>
            </g>
          );
        })
      )}
    </g>
  );
};

/* ============================================================================
   ۵. محیط استخر آب آفتابی با کاشی و پرتو خورشید (Beat 08)
   ============================================================================ */

export const SunlitPoolEnvironment: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  return (
    <g opacity={opacity}>
      {/* پرتوهای آفتاب فلت از بالا-چپ روی استخر */}
      <polygon points="120,470 430,470 760,1260 280,1260" fill="url(#kz-sunbeam)" />
      <polygon points="480,470 670,470 960,1260 660,1260" fill="url(#kz-sunbeam)" opacity={0.7} />

      {/* سکوی کاشی‌کاری‌شده اطراف استخر */}
      <ellipse
        cx={518}
        cy={1015}
        rx={425}
        ry={188}
        fill={KURZGESAGT_COLORS.tileDark}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={5}
      />
      <ellipse
        cx={518}
        cy={1002}
        rx={412}
        ry={178}
        fill={KURZGESAGT_COLORS.tileLight}
        stroke="#485AB8"
        strokeWidth={4}
      />
      {/* خطوط کاشی شعاعی */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 518 + Math.cos(rad) * 355;
        const y1 = 1002 + Math.sin(rad) * 148;
        const x2 = 518 + Math.cos(rad) * 412;
        const y2 = 1002 + Math.sin(rad) * 178;
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#161D4A"
            strokeWidth={3}
            opacity={0.6}
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
   ۶. محیط بزرگراه برد الکترونیکی PCB درون گوشی (Beat 10)
   مسیرهای مسی طلایی، تراشه‌های فلت و خطوط برق زنده به سمت باتری
   ============================================================================ */

export const CircuitHighwayEnvironment: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const dashShift = -frame * 4.5;

  return (
    <g opacity={opacity}>
      {/* برد سبز-زمردی عمیق */}
      <rect
        x={76}
        y={525}
        width={884}
        height={775}
        rx={38}
        fill={KURZGESAGT_COLORS.pcbMid}
        stroke={KURZGESAGT_COLORS.pcbTrace}
        strokeWidth={4}
        opacity={0.78}
      />
      <rect
        x={76}
        y={525}
        width={884}
        height={775}
        rx={38}
        fill="url(#kz-stipple-light)"
        opacity={0.35}
      />

      {/* خطوط مدار چاپی هندسی */}
      <g
        fill="none"
        stroke={KURZGESAGT_COLORS.pcbTrace}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.55}
      >
        <path d="M 120 620 L 245 620 L 295 670 L 420 670" />
        <path d="M 120 710 L 200 710 L 240 750 L 340 750" />
        <path d="M 915 1190 L 760 1190 L 710 1140 L 580 1140" />
        <path d="M 915 1095 L 820 1095 L 775 1050 L 670 1050" />
        {/* خط پالس انرژی متحرک */}
        <path
          d="M 140 1210 L 260 1210 L 320 1150 L 320 960"
          stroke={KURZGESAGT_COLORS.pcbGold}
          strokeDasharray="16 20"
          strokeDashoffset={dashShift}
          opacity={0.85}
        />
      </g>

      {/* دو تراشه (IC Chip) فلت دکوراتیو روی برد */}
      <g transform="translate(178 600)">
        <rect x={-42} y={-42} width={84} height={84} rx={14} fill="#081C1B" stroke={KURZGESAGT_COLORS.pcbGold} strokeWidth={3.5} />
        <rect x={-22} y={-22} width={44} height={44} rx={8} fill="#144D46" />
        <circle cx={-12} cy={-12} r={5} fill={KURZGESAGT_COLORS.pcbGold} />
      </g>
      <g transform="translate(832 1170)">
        <rect x={-48} y={-36} width={96} height={72} rx={14} fill="#081C1B" stroke={KURZGESAGT_COLORS.pcbTrace} strokeWidth={3.5} />
        <line x1={-28} y1={-10} x2={28} y2={-10} stroke={KURZGESAGT_COLORS.pcbTrace} strokeWidth={4} strokeLinecap="round" />
        <line x1={-28} y1={10} x2={16} y2={10} stroke={KURZGESAGT_COLORS.pcbGold} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ============================================================================
   ۷. محیط دوربین حرارتی و دماسنج جوشان سبک Kurzgesagt (Beat 12 & 13)
   ============================================================================ */

export const ThermalChamberEnvironment: React.FC<{
  heatLevel?: number;
  opacity?: number;
}> = ({ heatLevel = 0.8, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const h = clamp(heatLevel, 0, 1);
  const pulse = 1 + Math.sin(frame * 0.22) * 0.04;
  const mercuryH = lerp(55, 225, h);

  return (
    <g opacity={opacity}>
      {/* حلقه‌های کانتور حرارتی (Thermal Camera Rings) */}
      <g transform={`translate(450 940) scale(${pulse.toFixed(3)})`}>
        <circle cx={0} cy={0} r={390} fill={KURZGESAGT_COLORS.heatRed} opacity={0.14 * h} />
        <circle cx={0} cy={0} r={295} fill={KURZGESAGT_COLORS.heatOrange} opacity={0.18 * h} />
        <circle cx={0} cy={0} r={195} fill={KURZGESAGT_COLORS.heatYellow} opacity={0.16 * h} />
        <circle
          cx={0}
          cy={0}
          r={340}
          fill="none"
          stroke={KURZGESAGT_COLORS.heatOrange}
          strokeWidth={3.5}
          strokeDasharray="16 14"
          opacity={0.48 * h}
        />
      </g>

      {/* دماسنج فلت Kurzgesagt در سمت چپ (x: 148، کاملاً داخل Safe Zone) */}
      <g transform="translate(148 935)">
        {/* سایه فلت */}
        <rect x={-26} y={-146} width={52} height={268} rx={26} fill={KURZGESAGT_COLORS.plateShadow} transform="translate(0 8)" />
        <circle cx={0} cy={136} r={46} fill={KURZGESAGT_COLORS.plateShadow} transform="translate(0 8)" />

        {/* بدنه شیشه‌ای دماسنج */}
        <rect
          x={-26}
          y={-146}
          width={52}
          height={268}
          rx={26}
          fill={KURZGESAGT_COLORS.plateBg}
          stroke={KURZGESAGT_COLORS.heatYellow}
          strokeWidth={4.5}
        />
        <circle
          cx={0}
          cy={136}
          r={46}
          fill={KURZGESAGT_COLORS.plateBg}
          stroke={KURZGESAGT_COLORS.heatYellow}
          strokeWidth={4.5}
        />

        {/* ستون جیوه داغ بالا رونده */}
        <rect
          x={-13}
          y={114 - mercuryH}
          width={26}
          height={mercuryH + 14}
          rx={13}
          fill="url(#kz-thermo-fill)"
        />
        <circle cx={0} cy={136} r={32} fill={KURZGESAGT_COLORS.heatRed} />
        <ellipse cx={-10} cy={126} rx={9} ry={6} fill="#FFE999" opacity={0.7} />

        {/* خط‌های درجه‌بندی کنار دماسنج */}
        {[-105, -60, -15, 30, 75].map((ty) => (
          <line
            key={ty}
            x1={32}
            y1={ty}
            x2={48}
            y2={ty}
            stroke={KURZGESAGT_COLORS.heatYellow}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.85}
          />
        ))}
      </g>
    </g>
  );
};
