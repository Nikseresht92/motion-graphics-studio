import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  breathingWave,
  clamp,
  lerp,
  useCinemaTheme,
  withAlpha,
} from '../../../engine';

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export interface WirelessPadPropProps {
  /** عرض رندر کامپوننت در صحنه (پیکسل) */
  width?: number;
  /** ارتفاع رندر کامپوننت در صحنه (پیکسل) */
  height?: number;
  /** شدت فعالیت و توان شارژ (۰ تا ۱) برای نور رینگ LED و جریان کابل */
  powerLevel?: number;
  /** میزان باز شدن و شفاف شدن شیشه بالایی برای حالت X-Ray (۰ تا ۱) */
  xrayProgress?: number;
  /** شدت گرمای هدررفت (۰ تا ۱) برای تغییر ته-رنگ نور به قرمز هشدار */
  heatLevel?: number;
  /** رنگ اصلی نورپردازی (پیش‌فرض theme.primary) */
  accentColor?: string;
  /** رنگ مکمل (پیش‌فرض theme.secondary) */
  secondaryColor?: string;
  /** نمایش کابل USB-C بافته‌شده متصل به بدنه پد */
  showCable?: boolean;
  style?: React.CSSProperties;
}

const PCB_CHIPS = [
  { angleDeg: -148, rX: 168, rY: 63, w: 18, h: 9 },
  { angleDeg: -122, rX: 172, rY: 64, w: 13, h: 7 },
  { angleDeg: -58, rX: 172, rY: 64, w: 14, h: 8 },
  { angleDeg: -30, rX: 168, rY: 63, w: 20, h: 10 },
  { angleDeg: 28, rX: 168, rY: 63, w: 16, h: 8 },
  { angleDeg: 55, rX: 170, rY: 64, w: 12, h: 7 },
  { angleDeg: 125, rX: 170, rY: 64, w: 15, h: 8 },
  { angleDeg: 152, rX: 168, rY: 63, w: 18, h: 9 },
] as const;

export const WirelessPadProp: React.FC<WirelessPadPropProps> = ({
  width = 580,
  height = 310,
  powerLevel = 0.85,
  xrayProgress = 0,
  heatLevel = 0,
  accentColor,
  secondaryColor,
  showCable = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();
  const uid = sanitizeId(useId());

  const safePower = clamp(powerLevel, 0, 1);
  const safeXray = clamp(xrayProgress, 0, 1);
  const safeHeat = clamp(heatLevel, 0, 1);

  const primaryGlow = safeHeat > 0.45 ? theme.alert : (accentColor ?? theme.primary);
  const rimSecondary = secondaryColor ?? theme.secondary;

  const breath = breathingWave(frame, 0.055, 0.82, 1.05);
  const sheenDrift = Math.sin(frame * 0.028) * 18;
  const cablePulseOffset = -((frame * 4.4) % 90);
  const glassLiftY = -safeXray * 54;
  const solidGlassOpacity = lerp(1, 0.16, safeXray);
  const xrayWireOpacity = clamp(safeXray * 1.15, 0, 1);
  const cavityReveal = clamp(safeXray * 1.25, 0, 1);
  const activeGlowOpacity = safePower * breath;

  // شناسه‌های یکتای گرادینت‌ها و فیلترها
  const idShadow = `wp-shadow-${uid}`;
  const idFloorSpill = `wp-spill-${uid}`;
  const idBodyWall = `wp-wall-${uid}`;
  const idBevel = `wp-bevel-${uid}`;
  const idCavity = `wp-cavity-${uid}`;
  const idPcbRing = `wp-pcb-${uid}`;
  const idGlassTop = `wp-glass-${uid}`;
  const idGlassSheen = `wp-sheen-${uid}`;
  const idCableMetal = `wp-cmetal-${uid}`;
  const idLedGlow = `wp-led-${uid}`;
  const idBlurSoft = `wp-blur-${uid}`;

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
      viewBox="0 0 600 320"
      style={svgStyle}
      aria-label="Wireless Charging Pad"
    >
      <defs>
        {/* سایه تماس استودیویی زیر بدنه */}
        <radialGradient id={idShadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#010308" stopOpacity="0.92" />
          <stop offset="56%" stopColor="#01040B" stopOpacity="0.58" />
          <stop offset="82%" stopColor="#01040B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#01040B" stopOpacity="0" />
        </radialGradient>

        {/* بازتاب نور رنگی پد روی سطح میز تاریک */}
        <radialGradient id={idFloorSpill} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primaryGlow} stopOpacity="0.46" />
          <stop offset="48%" stopColor={primaryGlow} stopOpacity="0.14" />
          <stop offset="100%" stopColor={primaryGlow} stopOpacity="0" />
        </radialGradient>

        {/* بدنه جانبی آلومینیوم CNC آنودایزشده با بازتاب‌های استوانه‌ای */}
        <linearGradient id={idBodyWall} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0C1422" />
          <stop offset="11%" stopColor="#263750" />
          <stop offset="22%" stopColor="#526C8C" />
          <stop offset="32%" stopColor="#1B283C" />
          <stop offset="52%" stopColor="#0E1727" />
          <stop offset="72%" stopColor="#24354E" />
          <stop offset="84%" stopColor="#6380A4" />
          <stop offset="93%" stopColor="#1E2D42" />
          <stop offset="100%" stopColor="#0A101C" />
        </linearGradient>

        {/* لبه پخ‌خورده الماس‌تراش بالایی */}
        <linearGradient id={idBevel} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8AA7C9" stopOpacity="0.9" />
          <stop offset="30%" stopColor="#2E425D" stopOpacity="0.7" />
          <stop offset="68%" stopColor="#101A2B" stopOpacity="0.85" />
          <stop offset="100%" stopColor={withAlpha(primaryGlow, 0.78)} />
        </linearGradient>

        {/* محفظه داخلی ماشین‌کاری‌شده زیر شیشه */}
        <radialGradient id={idCavity} cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#111C2E" />
          <stop offset="58%" stopColor="#0A1220" />
          <stop offset="88%" stopColor="#060B15" />
          <stop offset="100%" stopColor="#1B2B42" />
        </radialGradient>

        {/* حلقه برد الکترونیکی کنترلر Qi */}
        <linearGradient id={idPcbRing} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F353A" />
          <stop offset="50%" stopColor="#082028" />
          <stop offset="100%" stopColor="#133D42" />
        </linearGradient>

        {/* شیشه مات تیره سطح پد */}
        <radialGradient id={idGlassTop} cx="46%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#20314A" />
          <stop offset="38%" stopColor="#121D30" />
          <stop offset="78%" stopColor="#09101D" />
          <stop offset="100%" stopColor="#050912" />
        </radialGradient>

        {/* بازتاب مورب نور استودیو روی شیشه منحنی */}
        <linearGradient id={idGlassSheen} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="38%" stopColor="#D8F6FF" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="62%" stopColor="#A5F3FC" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* کانکتور فلزی کابل USB-C */}
        <linearGradient id={idCableMetal} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6D88AA" />
          <stop offset="45%" stopColor="#233248" />
          <stop offset="100%" stopColor="#0B121F" />
        </linearGradient>

        {/* هاله نرم LED */}
        <radialGradient id={idLedGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glowCore} stopOpacity="0.95" />
          <stop offset="36%" stopColor={primaryGlow} stopOpacity="0.65" />
          <stop offset="100%" stopColor={primaryGlow} stopOpacity="0" />
        </radialGradient>

        <filter id={idBlurSoft} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      {/* ۱. سایه تماس و بازتاب رنگی روی سطح استودیو */}
      <ellipse cx="300" cy="212" rx="268" ry="96" fill={`url(#${idShadow})`} />
      <ellipse
        cx="300"
        cy="202"
        rx="252"
        ry="86"
        fill={`url(#${idFloorSpill})`}
        opacity={clamp(activeGlowOpacity * 0.85, 0, 1)}
      />

      {/* ۲. کابل USB-C بافته‌شده با پالس انرژی ورودی به پد */}
      {showCable ? (
        <g>
          {/* سایه کابل روی سطح */}
          <path
            d="M 512 182 C 556 184, 586 198, 636 218"
            fill="none"
            stroke="#010308"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.58"
          />
          {/* بدنه کابل بافته‌شده */}
          <path
            d="M 508 171 C 554 173, 584 188, 638 208"
            fill="none"
            stroke="#162133"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* بافت مورب پارچه کابل */}
          <path
            d="M 508 171 C 554 173, 584 188, 638 208"
            fill="none"
            stroke="#3B506E"
            strokeWidth="7.5"
            strokeDasharray="4 6"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* خط نورانی جریان برق ورودی در امتداد کابل */}
          {safePower > 0.05 ? (
            <path
              d="M 638 208 C 584 188, 554 173, 508 171"
              fill="none"
              stroke={primaryGlow}
              strokeWidth="2.8"
              strokeDasharray="16 74"
              strokeDashoffset={cablePulseOffset}
              strokeLinecap="round"
              opacity={clamp(activeGlowOpacity * 0.9, 0, 1)}
              filter={`url(#${idBlurSoft})`}
            />
          ) : null}
          {/* گلویی فلزی Strain-Relief متصل به دیواره پد */}
          <g transform="translate(500, 160) rotate(12)">
            <rect
              x="-6"
              y="0"
              width="34"
              height="19"
              rx="6"
              fill={`url(#${idCableMetal})`}
              stroke="#6885A8"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
            <line x1="6" y1="3" x2="6" y2="16" stroke="#08101C" strokeWidth="1.6" />
            <line x1="13" y1="3" x2="13" y2="16" stroke="#08101C" strokeWidth="1.6" />
            <line x1="20" y1="3" x2="20" y2="16" stroke="#08101C" strokeWidth="1.6" />
          </g>
        </g>
      ) : null}

      {/* ۳. بدنه سه‌بعدی CNC آلومینیوم (دیواره جانبی + پایه ضدلغزش) */}
      <g>
        {/* نوار لاستیکی ضدلغزش زیرین */}
        <ellipse
          cx="300"
          cy="192"
          rx="212"
          ry="79"
          fill="#050911"
          stroke="#1C2A40"
          strokeWidth="1.5"
        />

        {/* بدنه استوانه‌ای جانبی آلومینیوم */}
        <path
          d="M 76 154 L 76 184 A 224 85 0 0 0 524 184 L 524 154 Z"
          fill={`url(#${idBodyWall})`}
        />

        {/* خط نورانی ظریف بازتاب لبه پایینی بدنه */}
        <path
          d="M 80 183 A 220 83 0 0 0 520 183"
          fill="none"
          stroke={withAlpha(primaryGlow, 0.35 * activeGlowOpacity)}
          strokeWidth="2.2"
        />

        {/* دیسک پخ‌خورده بالایی آلومینیوم */}
        <ellipse
          cx="300"
          cy="154"
          rx="224"
          ry="85"
          fill="#0E1726"
          stroke={`url(#${idBevel})`}
          strokeWidth="3.2"
        />

        {/* کانال رینگ نوری LED دور لبه آلومینیومی */}
        <ellipse
          cx="300"
          cy="155"
          rx="216"
          ry="81"
          fill="none"
          stroke={primaryGlow}
          strokeWidth="3.6"
          opacity={clamp(0.18 + activeGlowOpacity * 0.56, 0, 1)}
          filter={`url(#${idBlurSoft})`}
        />
        <ellipse
          cx="300"
          cy="155"
          rx="216"
          ry="81"
          fill="none"
          stroke={theme.glowCore}
          strokeWidth="1.15"
          opacity={clamp(0.14 + activeGlowOpacity * 0.58, 0, 1)}
        />
      </g>

      {/* ۴. محفظه داخلی ماشین‌کاری‌شده و برد Qi (در حالت X-Ray آشکار می‌شود) */}
      <g opacity={clamp(0.25 + cavityReveal * 0.75, 0, 1)}>
        {/* کف محفظه داخلی */}
        <ellipse
          cx="300"
          cy="154"
          rx="204"
          ry="76"
          fill={`url(#${idCavity})`}
          stroke="#2A405E"
          strokeWidth="1.4"
        />

        {/* حلقه برد الکترونیکی (PCB) پیرامون سیم‌پیچ */}
        <ellipse
          cx="300"
          cy="154"
          rx="186"
          ry="69"
          fill="none"
          stroke={`url(#${idPcbRing})`}
          strokeWidth="22"
          opacity={cavityReveal}
        />

        {/* خطوط مسی طلایی مدار چاپی روی برد */}
        <ellipse
          cx="300"
          cy="154"
          rx="192"
          ry="71.5"
          fill="none"
          stroke={rimSecondary}
          strokeWidth="1"
          strokeDasharray="14 9 4 8"
          opacity={cavityReveal * 0.55}
        />
        <ellipse
          cx="300"
          cy="154"
          rx="178"
          ry="66"
          fill="none"
          stroke={primaryGlow}
          strokeWidth="0.9"
          strokeDasharray="8 12"
          opacity={cavityReveal * 0.5}
        />

        {/* قطعات میکرو SMD (خازن‌ها و ماسفت‌های درایور) روی حلقه PCB */}
        {cavityReveal > 0.04
          ? PCB_CHIPS.map((chip, idx) => {
              const rad = (chip.angleDeg * Math.PI) / 180;
              const cx = 300 + Math.cos(rad) * chip.rX;
              const cy = 154 + Math.sin(rad) * chip.rY;
              return (
                <g
                  key={idx}
                  transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${
                    chip.angleDeg + 90
                  })`}
                  opacity={cavityReveal * 0.92}
                >
                  <rect
                    x={-chip.w * 0.5}
                    y={-chip.h * 0.5}
                    width={chip.w}
                    height={chip.h}
                    rx="1.8"
                    fill="#121A26"
                    stroke="#4C6482"
                    strokeWidth="0.9"
                  />
                  {/* پایه‌های قلع‌اندود دو طرف قطعه */}
                  <rect
                    x={-chip.w * 0.5}
                    y={-chip.h * 0.5}
                    width="3"
                    height={chip.h}
                    rx="1"
                    fill="#B9CCE0"
                    opacity="0.82"
                  />
                  <rect
                    x={chip.w * 0.5 - 3}
                    y={-chip.h * 0.5}
                    width="3"
                    height={chip.h}
                    rx="1"
                    fill="#B9CCE0"
                    opacity="0.82"
                  />
                </g>
              );
            })
          : null}

        {/* بستر دایره‌ای فریت مرکزی (محل قرارگیری سیم‌پیچ مسی) */}
        <ellipse
          cx="300"
          cy="154"
          rx="138"
          ry="51"
          fill="#0B111C"
          stroke="#354A66"
          strokeWidth="1.5"
          opacity={cavityReveal}
        />
        <ellipse
          cx="300"
          cy="154"
          rx="126"
          ry="46"
          fill="none"
          stroke={withAlpha(primaryGlow, 0.35)}
          strokeWidth="1"
          strokeDasharray="6 6"
          opacity={cavityReveal * 0.7}
        />
      </g>

      {/* ۵. دیسک شیشه‌ای مات بالایی (در حالت X-Ray بالا رفته و نیمه‌شفاف می‌شود) */}
      <g transform={`translate(0, ${glassLiftY.toFixed(2)})`}>
        {/* بدنه شیشه تیره مات */}
        <ellipse
          cx="300"
          cy="151"
          rx="208"
          ry="78"
          fill={`url(#${idGlassTop})`}
          opacity={solidGlassOpacity}
        />

        {/* بازتاب مورب شیشه‌ای متحرک */}
        <ellipse
          cx={300 + sheenDrift * 0.35}
          cy="149"
          rx="196"
          ry="72"
          fill={`url(#${idGlassSheen})`}
          opacity={solidGlassOpacity * 0.92}
        />

        {/* رینگ حکاکی‌شده ظریف روی شیشه */}
        <ellipse
          cx="300"
          cy="151"
          rx="116"
          ry="43"
          fill="none"
          stroke={primaryGlow}
          strokeWidth="2.2"
          opacity={clamp(
            solidGlassOpacity * (0.24 + activeGlowOpacity * 0.52),
            0,
            1
          )}
        />
        <ellipse
          cx="300"
          cy="151"
          rx="98"
          ry="36"
          fill="none"
          stroke={rimSecondary}
          strokeWidth="1"
          strokeDasharray="6 8"
          opacity={clamp(
            solidGlassOpacity * (0.18 + activeGlowOpacity * 0.42),
            0,
            1
          )}
        />

        {/* نشانه مرکزی مینیمال روی سطح شیشه */}
        <g
          opacity={clamp(
            solidGlassOpacity * (0.35 + activeGlowOpacity * 0.55),
            0,
            1
          )}
        >
          <line
            x1="286"
            y1="151"
            x2="314"
            y2="151"
            stroke={theme.glowCore}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="300"
            y1="145"
            x2="300"
            y2="157"
            stroke={theme.glowCore}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="300" cy="151" r="3" fill={primaryGlow} />
        </g>

        {/* لبه شیشه‌ای براق بیرونی */}
        <ellipse
          cx="300"
          cy="151"
          rx="208"
          ry="78"
          fill="none"
          stroke={
            safeXray > 0.1
              ? withAlpha(primaryGlow, 0.72)
              : 'rgba(186, 224, 255, 0.34)'
          }
          strokeWidth={lerp(1.6, 2.2, safeXray)}
          opacity={clamp(0.42 + solidGlassOpacity * 0.58, 0, 1)}
        />

        {/* خطوط هولوگرافیک X-Ray هنگام باز شدن لایه شیشه */}
        {xrayWireOpacity > 0.02 ? (
          <g opacity={xrayWireOpacity}>
            <ellipse
              cx="300"
              cy="151"
              rx="184"
              ry="69"
              fill="none"
              stroke={primaryGlow}
              strokeWidth="1"
              strokeDasharray="10 8"
              opacity="0.55"
            />
            {/* خطوط اتصال عمودی نمای منفجرشده (Exploded View Guides) */}
            <line
              x1="96"
              y1="154"
              x2="96"
              y2={154 - glassLiftY}
              stroke={primaryGlow}
              strokeWidth="1"
              strokeDasharray="4 5"
              opacity="0.45"
            />
            <line
              x1="504"
              y1="154"
              x2="504"
              y2={154 - glassLiftY}
              stroke={primaryGlow}
              strokeWidth="1"
              strokeDasharray="4 5"
              opacity="0.45"
            />
          </g>
        ) : null}
      </g>

      {/* ۶. چراغ LED ظریف وضعیت روی دیواره جلوی بدنه */}
      <g>
        <ellipse
          cx="300"
          cy="223"
          rx="26"
          ry="11"
          fill={`url(#${idLedGlow})`}
          opacity={clamp(activeGlowOpacity * 0.9, 0, 1)}
        />
        <rect
          x="291"
          y="221.2"
          width="18"
          height="3.4"
          rx="1.7"
          fill={safePower > 0.05 ? theme.glowCore : '#243247'}
          opacity={clamp(0.35 + activeGlowOpacity * 0.65, 0, 1)}
        />
      </g>
    </svg>
  );
};
