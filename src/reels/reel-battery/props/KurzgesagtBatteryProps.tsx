import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp, toPersianDigits } from '../../../engine';
import { KURZGESAGT_BATTERY_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   ۱. سلول باتری لیتیومی استودیویی Kurzgesagt (KurzgesagtBatteryCell)
   با مایع انرژی گرادیانی، موج زنده سطح، حباب‌های یون Li+، خط لیزری ۸۰٪ و حالت داغ شدن
   ============================================================================ */

export type BatteryVisualMode = 'auto' | 'fast' | 'slow' | 'overheat';

export interface KurzgesagtBatteryCellProps {
  x?: number;
  y?: number;
  scale?: number;
  percentage: number;
  mode?: BatteryVisualMode;
  showThresholdLine?: boolean;
  showLightning?: boolean;
  showPercentageText?: boolean;
  shakeIntensity?: number;
}

export const KurzgesagtBatteryCell: React.FC<KurzgesagtBatteryCellProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  percentage,
  mode = 'auto',
  showThresholdLine = true,
  showLightning = true,
  showPercentageText = true,
  shakeIntensity = 0,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const clamped = clamp(percentage, 0, 100);

  const resolvedMode: Exclude<BatteryVisualMode, 'auto'> =
    mode === 'auto' ? (clamped >= 80 ? 'slow' : 'fast') : mode;

  const paletteMap = {
    fast: {
      top: KURZGESAGT_BATTERY_COLORS.cyanLight,
      mid: KURZGESAGT_BATTERY_COLORS.cyan,
      bottom: KURZGESAGT_BATTERY_COLORS.cyanDeep,
      rim: KURZGESAGT_BATTERY_COLORS.cyan,
      glow: KURZGESAGT_BATTERY_COLORS.cyan,
    },
    slow: {
      top: KURZGESAGT_BATTERY_COLORS.goldLight,
      mid: KURZGESAGT_BATTERY_COLORS.amber,
      bottom: KURZGESAGT_BATTERY_COLORS.amberDeep,
      rim: KURZGESAGT_BATTERY_COLORS.amber,
      glow: KURZGESAGT_BATTERY_COLORS.gold,
    },
    overheat: {
      top: KURZGESAGT_BATTERY_COLORS.amber,
      mid: KURZGESAGT_BATTERY_COLORS.heatRed,
      bottom: KURZGESAGT_BATTERY_COLORS.heatDeep,
      rim: KURZGESAGT_BATTERY_COLORS.heatRed,
      glow: KURZGESAGT_BATTERY_COLORS.heatRed,
    },
  };

  const c = paletteMap[resolvedMode];

  // مختصات داخلی باتری (مرکز روی 0, 0 — عرض ۲۳۰، ارتفاع ۳۷۰)
  const bodyW = 216;
  const bodyH = 344;
  const bodyX = -bodyW / 2;
  const bodyY = -bodyH / 2 + 16;

  const innerPad = 18;
  const innerX = bodyX + innerPad;
  const innerY = bodyY + innerPad;
  const innerW = bodyW - innerPad * 2;
  const innerH = bodyH - innerPad * 2;

  const fillH = (innerH * clamped) / 100;
  const fillTopY = innerY + innerH - fillH;
  const threshold80Y = innerY + innerH * 0.2;

  const shakeX =
    shakeIntensity > 0 ? Math.sin(frame * 2.4) * shakeIntensity : 0;
  const shakeY =
    shakeIntensity > 0 ? Math.cos(frame * 2.9) * shakeIntensity * 0.65 : 0;
  const waveShift = Math.sin(frame * 0.16) * 6;
  const boltPulse = 1 + Math.sin(frame * 0.22) * 0.06;

  return (
    <g
      transform={`translate(${(x + shakeX).toFixed(1)} ${(y + shakeY).toFixed(
        1
      )}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={`bat-shell-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#263370" />
          <stop offset="52%" stopColor="#141C47" />
          <stop offset="100%" stopColor="#0A0F2E" />
        </linearGradient>
        <linearGradient id={`bat-cap-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4F63B8" />
          <stop offset="45%" stopColor="#93A6F2" />
          <stop offset="100%" stopColor="#35448A" />
        </linearGradient>
        <linearGradient id={`bat-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.top} />
          <stop offset="45%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.bottom} />
        </linearGradient>
        <clipPath id={`bat-clip-${uid}`}>
          <rect x={innerX} y={innerY} width={innerW} height={innerH} rx={22} />
        </clipPath>
      </defs>

      {/* هاله نوری زیرین باتری */}
      <ellipse
        cx={0}
        cy={bodyY + bodyH + 14}
        rx={118}
        ry={22}
        fill="#030514"
        opacity={0.62}
      />
      <circle cx={0} cy={14} r={168} fill={c.glow} opacity={0.14} />

      {/* امواج حرارتی در حالت داغ شدن */}
      {resolvedMode === 'overheat' ? (
        <g opacity={0.85}>
          {[-72, 0, 72].map((hx, idx) => {
            const lift = ((frame * 2.5 + idx * 18) % 44);
            return (
              <path
                key={idx}
                d={`M ${hx} ${bodyY - 26 - lift} Q ${hx + 12} ${
                  bodyY - 46 - lift
                } ${hx} ${bodyY - 64 - lift}`}
                fill="none"
                stroke={
                  idx === 1
                    ? KURZGESAGT_BATTERY_COLORS.gold
                    : KURZGESAGT_BATTERY_COLORS.heatRed
                }
                strokeWidth={6}
                strokeLinecap="round"
                opacity={1 - lift / 44}
              />
            );
          })}
        </g>
      ) : null}

      {/* ترمینال مثبت بالای باتری */}
      <rect
        x={-48}
        y={bodyY - 30}
        width={96}
        height={36}
        rx={12}
        fill={`url(#bat-cap-${uid})`}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={6}
      />
      <rect
        x={-34}
        y={bodyY - 22}
        width={22}
        height={18}
        rx={6}
        fill="#FFFFFF"
        opacity={0.35}
      />

      {/* سایه سخت سل‌شیدینگ بدنه */}
      <rect
        x={bodyX + 10}
        y={bodyY + 12}
        width={bodyW}
        height={bodyH}
        rx={38}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
      />

      {/* بدنه اصلی باتری */}
      <rect
        x={bodyX}
        y={bodyY}
        width={bodyW}
        height={bodyH}
        rx={38}
        fill={`url(#bat-shell-${uid})`}
        stroke={c.rim}
        strokeWidth={6}
      />

      {/* محفظه شیشه‌ای داخلی */}
      <rect
        x={innerX}
        y={innerY}
        width={innerW}
        height={innerH}
        rx={22}
        fill="#080C26"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={2.5}
      />

      {/* سطح مایع شارژ و حباب‌های یون Li+ داخل محفظه */}
      <g clipPath={`url(#bat-clip-${uid})`}>
        {fillH > 0 ? (
          <>
            <path
              d={`M ${innerX - 10} ${fillTopY}
                  Q ${innerX + innerW * 0.25} ${fillTopY - 8 + waveShift} ${
                innerX + innerW * 0.5
              } ${fillTopY}
                  T ${innerX + innerW + 10} ${fillTopY}
                  L ${innerX + innerW + 10} ${innerY + innerH + 10}
                  L ${innerX - 10} ${innerY + innerH + 10} Z`}
              fill={`url(#bat-fill-${uid})`}
            />
            {/* خط براق سطح مایع */}
            <path
              d={`M ${innerX} ${fillTopY + 3} Q ${innerX + innerW * 0.5} ${
                fillTopY - 5 + waveShift
              } ${innerX + innerW} ${fillTopY + 3}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={4}
              opacity={0.55}
            />
            {/* حباب‌های انرژی صعودی */}
            {[0, 1, 2, 3, 4].map((bIdx) => {
              const speed = resolvedMode === 'fast' ? 3.2 : 1.3;
              const cycle = ((frame * speed + bIdx * 47) % Math.max(40, fillH)) / Math.max(40, fillH);
              const bx = innerX + 28 + bIdx * 31 + Math.sin(frame * 0.1 + bIdx) * 6;
              const by = innerY + innerH - cycle * fillH;
              return (
                <circle
                  key={bIdx}
                  cx={bx}
                  cy={by}
                  r={bIdx % 2 === 0 ? 5.5 : 3.8}
                  fill="#FFFFFF"
                  opacity={0.38 * Math.sin(cycle * Math.PI)}
                />
              );
            })}
          </>
        ) : null}

        {/* خطوط تقسیم افقی هر ۲۰ درصد روی شیشه */}
        {[0.2, 0.4, 0.6, 0.8].map((ratio, idx) => (
          <line
            key={idx}
            x1={innerX + 12}
            y1={innerY + innerH * ratio}
            x2={innerX + innerW - 12}
            y2={innerY + innerH * ratio}
            stroke="#FFFFFF"
            strokeWidth={2}
            opacity={0.14}
          />
        ))}

        {/* نوار هایلایت شیشه‌ای چپ سبک Kurzgesagt */}
        <rect
          x={innerX + 12}
          y={innerY + 14}
          width={14}
          height={innerH - 28}
          rx={7}
          fill="#FFFFFF"
          opacity={0.22}
        />
      </g>

      {/* خط لیزری آستانه ۸۰ درصد */}
      {showThresholdLine ? (
        <g>
          <line
            x1={bodyX - 18}
            y1={threshold80Y}
            x2={bodyX + bodyW + 18}
            y2={threshold80Y}
            stroke={KURZGESAGT_BATTERY_COLORS.coral}
            strokeWidth={4.5}
            strokeDasharray="11 7"
          />
          <rect
            x={bodyX + bodyW + 10}
            y={threshold80Y - 19}
            width={68}
            height={38}
            rx={12}
            fill={KURZGESAGT_BATTERY_COLORS.plateBg}
            stroke={KURZGESAGT_BATTERY_COLORS.coral}
            strokeWidth={3}
          />
          <text
            x={bodyX + bodyW + 44}
            y={threshold80Y + 8}
            textAnchor="middle"
            fill={KURZGESAGT_BATTERY_COLORS.coralLight}
            fontSize={22}
            fontWeight={900}
            fontFamily="Vazirmatn, sans-serif"
          >
            ۸۰٪
          </text>
        </g>
      ) : null}

      {/* آیکون رعدوبرق در مرکز باتری */}
      {showLightning ? (
        <g
          transform={`translate(0 ${showPercentageText ? -10 : 14}) scale(${boltPulse.toFixed(
            3
          )})`}
        >
          <path
            d="M 10 -44 L -26 6 H 2 L -10 46 L 30 -6 H 2 Z"
            fill={KURZGESAGT_BATTERY_COLORS.gold}
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* نمایش عدد درصد روی پلاک مات پرکنتراست */}
      {showPercentageText ? (
        <g transform={`translate(0 ${bodyY + bodyH - 54})`}>
          <rect
            x={-68}
            y={-28}
            width={136}
            height={54}
            rx={16}
            fill={KURZGESAGT_BATTERY_COLORS.plateBg}
            stroke={c.rim}
            strokeWidth={3.2}
          />
          <text
            x={0}
            y={12}
            textAnchor="middle"
            fill={KURZGESAGT_BATTERY_COLORS.textPrimary}
            fontSize={36}
            fontWeight={900}
            fontFamily="Vazirmatn, sans-serif"
          >
            {toPersianDigits(Math.round(clamped))}٪
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۲. سرعت‌سنج دقیق استودیویی Kurzgesagt (KurzgesagtSpeedGauge)
   ============================================================================ */

export interface KurzgesagtSpeedGaugeProps {
  x?: number;
  y?: number;
  scale?: number;
  /** مقدار سرعت بین 0 (آهسته) تا 1 (حداکثر) */
  value: number;
}

export const KurzgesagtSpeedGauge: React.FC<KurzgesagtSpeedGaugeProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  value,
}) => {
  const v = clamp(value, 0, 1);
  const needleAngle = lerp(-82, 82, v);
  const activeColor =
    v > 0.55
      ? KURZGESAGT_BATTERY_COLORS.cyan
      : v > 0.3
      ? KURZGESAGT_BATTERY_COLORS.gold
      : KURZGESAGT_BATTERY_COLORS.amber;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* سایه و صفحه نیم‌دایره‌ای */}
      <path
        d="M -96 22 A 96 96 0 0 1 96 22 L 96 34 L -96 34 Z"
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        transform="translate(0 7)"
      />
      <path
        d="M -96 24 A 96 96 0 0 1 96 24 Z"
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={activeColor}
        strokeWidth={4}
      />

      {/* قوس‌های رنگی سرعت (نارنجی آهسته -> طلایی -> فیروزه‌ای سریع) */}
      <path
        d="M -74 18 A 74 74 0 0 1 -28 -52"
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.amber}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d="M -20 -55 A 74 74 0 0 1 24 -54"
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.gold}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d="M 32 -50 A 74 74 0 0 1 74 18"
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.cyan}
        strokeWidth={14}
        strokeLinecap="round"
      />

      {/* درجه‌بندی ظریف */}
      {[-72, -36, 0, 36, 72].map((deg, idx) => (
        <line
          key={idx}
          x1={0}
          y1={-56}
          x2={0}
          y2={-46}
          stroke="#FFFFFF"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.7}
          transform={`translate(0 18) rotate(${deg})`}
        />
      ))}

      {/* عقربه متحرک */}
      <g transform={`translate(0 18) rotate(${needleAngle.toFixed(1)})`}>
        <polygon
          points="-6,6 0,-64 6,6"
          fill={KURZGESAGT_BATTERY_COLORS.cream}
          stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>

      {/* محور مرکزی */}
      <circle
        cx={0}
        cy={18}
        r={14}
        fill={activeColor}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={4}
      />
      <circle cx={0} cy={18} r={5} fill="#FFFFFF" />
    </g>
  );
};

/* ============================================================================
   ۳. کرنومتر مکانیکی Kurzgesagt (KurzgesagtStopwatch)
   ============================================================================ */

export interface KurzgesagtStopwatchProps {
  x?: number;
  y?: number;
  scale?: number;
  speed?: number;
  accentColor?: string;
}

export const KurzgesagtStopwatch: React.FC<KurzgesagtStopwatchProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  speed = 3.4,
  accentColor = KURZGESAGT_BATTERY_COLORS.amber,
}) => {
  const frame = useCurrentFrame();
  const handDeg = (frame * speed * 4) % 360;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* دکمه بالای کرنومتر */}
      <rect
        x={-16}
        y={-88}
        width={32}
        height={16}
        rx={6}
        fill={accentColor}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={4}
      />
      <rect
        x={-8}
        y={-74}
        width={16}
        height={14}
        fill={KURZGESAGT_BATTERY_COLORS.slateLight}
      />
      {/* دکمه مورب کناری */}
      <rect
        x={44}
        y={-64}
        width={16}
        height={22}
        rx={5}
        fill={KURZGESAGT_BATTERY_COLORS.gold}
        transform="rotate(38 52 -53)"
      />

      {/* سایه و بدنه دایره‌ای */}
      <circle cx={0} cy={8} r={66} fill={KURZGESAGT_BATTERY_COLORS.plateShadow} />
      <circle
        cx={0}
        cy={0}
        r={66}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={accentColor}
        strokeWidth={5}
      />
      <circle cx={0} cy={0} r={54} fill="#141C47" />

      {/* سکتور گذر زمان */}
      <path
        d="M 0 0 L 0 -46 A 46 46 0 0 1 42 -18 Z"
        fill={accentColor}
        opacity={0.32}
      />

      {/* ۱۲ خط ساعت */}
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1={0}
          y1={-47}
          x2={0}
          y2={i % 3 === 0 ? -38 : -42}
          stroke={i % 3 === 0 ? KURZGESAGT_BATTERY_COLORS.cream : '#7E90CC'}
          strokeWidth={i % 3 === 0 ? 4 : 2.5}
          strokeLinecap="round"
          transform={`rotate(${i * 30})`}
        />
      ))}

      {/* عقربه چرخان */}
      <g transform={`rotate(${handDeg.toFixed(1)})`}>
        <line
          x1={0}
          y1={8}
          x2={0}
          y2={-38}
          stroke={accentColor}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </g>
      <circle cx={0} cy={0} r={8} fill={KURZGESAGT_BATTERY_COLORS.gold} />
    </g>
  );
};

/* ============================================================================
   ۴. دماسنج آزمایشگاهی Kurzgesagt (KurzgesagtThermometer)
   ============================================================================ */

export interface KurzgesagtThermometerProps {
  x?: number;
  y?: number;
  scale?: number;
  /** سطح دما از 0 (خنک) تا 1 (داغِ خطرناک) */
  level: number;
}

export const KurzgesagtThermometer: React.FC<KurzgesagtThermometerProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  level,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const t = clamp(level, 0, 1);
  const isHot = t > 0.65;
  const mercuryColor =
    t > 0.65
      ? KURZGESAGT_BATTERY_COLORS.heatRed
      : t > 0.42
      ? KURZGESAGT_BATTERY_COLORS.amber
      : KURZGESAGT_BATTERY_COLORS.mint;

  const tubeH = 112;
  const fillH = 18 + t * (tubeH - 18);
  const pulse = isHot ? 1 + Math.sin(frame * 0.34) * 0.08 : 1;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`therm-grad-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={mercuryColor} />
          <stop
            offset="100%"
            stopColor={
              isHot
                ? KURZGESAGT_BATTERY_COLORS.gold
                : KURZGESAGT_BATTERY_COLORS.cyanLight
            }
          />
        </linearGradient>
      </defs>

      {/* هاله داغی دور مخزن پایین */}
      {isHot ? (
        <circle
          cx={0}
          cy={58}
          r={48 * pulse}
          fill={KURZGESAGT_BATTERY_COLORS.heatRed}
          opacity={0.28}
        />
      ) : null}

      {/* سایه سخت */}
      <rect
        x={-20}
        y={-82}
        width={40}
        height={138}
        rx={20}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        transform="translate(5 7)"
      />
      <circle
        cx={5}
        cy={65}
        r={35}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
      />

      {/* بدنه شیشه‌ای */}
      <rect
        x={-22}
        y={-84}
        width={44}
        height={138}
        rx={22}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={mercuryColor}
        strokeWidth={4}
      />
      <circle
        cx={0}
        cy={58}
        r={35}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={mercuryColor}
        strokeWidth={4}
      />

      {/* ستون داخلی خالی */}
      <rect x={-10} y={-70} width={20} height={tubeH} rx={10} fill="#182252" />

      {/* ستون جیوه متحرک */}
      <rect
        x={-10}
        y={-70 + (tubeH - fillH)}
        width={20}
        height={fillH + 14}
        rx={10}
        fill={`url(#therm-grad-${uid})`}
      />

      {/* مخزن پایین */}
      <circle cx={0} cy={58} r={24} fill={mercuryColor} />
      <circle cx={-8} cy={50} r={6} fill="#FFFFFF" opacity={0.45} />

      {/* درجه‌بندی سمت راست */}
      {[-56, -34, -12, 10].map((ty, idx) => (
        <line
          key={idx}
          x1={14}
          y1={ty}
          x2={24}
          y2={ty}
          stroke={KURZGESAGT_BATTERY_COLORS.cream}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.75}
        />
      ))}
    </g>
  );
};

/* ============================================================================
   ۵. سپر محافظ سلامت باتری سبک Kurzgesagt (KurzgesagtHealthShield)
   ============================================================================ */

export interface KurzgesagtHealthShieldProps {
  x?: number;
  y?: number;
  scale?: number;
  checkProgress?: number;
}

export const KurzgesagtHealthShield: React.FC<KurzgesagtHealthShieldProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  checkProgress = 1,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const p = clamp(checkProgress, 0, 1);
  const haloScale = 1 + Math.sin(frame * 0.14) * 0.06;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`shield-fill-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={KURZGESAGT_BATTERY_COLORS.mintLight} />
          <stop offset="50%" stopColor={KURZGESAGT_BATTERY_COLORS.mint} />
          <stop offset="100%" stopColor={KURZGESAGT_BATTERY_COLORS.mintDeep} />
        </linearGradient>
      </defs>

      {/* هاله دایره‌ای محافظ */}
      <circle
        cx={0}
        cy={2}
        r={76 * haloScale}
        fill={KURZGESAGT_BATTERY_COLORS.mint}
        opacity={0.18}
      />

      {/* سایه سخت */}
      <path
        d="M 0 -72 L 58 -48 V 8 C 58 46 32 72 0 84 C -32 72 -58 46 -58 8 V -48 Z"
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        transform="translate(0 8)"
      />

      {/* بدنه اصلی سپر */}
      <path
        d="M 0 -72 L 58 -48 V 8 C 58 46 32 72 0 84 C -32 72 -58 46 -58 8 V -48 Z"
        fill={`url(#shield-fill-${uid})`}
        stroke={KURZGESAGT_BATTERY_COLORS.gold}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />

      {/* نیمه براق سل‌شیدینگ سمت چپ */}
      <path
        d="M 0 -64 L -50 -43 V 6 C -50 40 -27 63 0 74 Z"
        fill="#FFFFFF"
        opacity={0.18}
      />

      {/* تیک تایید با انیمیشن رسم‌شدن */}
      <path
        d="M -25 4 L -7 23 L 28 -16"
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={92}
        strokeDashoffset={92 * (1 - p)}
      />
    </g>
  );
};

/* ============================================================================
   ۶. هسته برق طلایی (برای معادله برق = ماشین‌ها)
   ============================================================================ */

export const KurzgesagtBoltCore: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  const rot = (frame * 1.1) % 360;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <circle
        cx={0}
        cy={0}
        r={58}
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.gold}
        strokeWidth={3}
        strokeDasharray="10 10"
        opacity={0.7}
        transform={`rotate(${rot.toFixed(1)})`}
      />
      <circle cx={0} cy={5} r={46} fill={KURZGESAGT_BATTERY_COLORS.plateShadow} />
      <circle
        cx={0}
        cy={0}
        r={46}
        fill={KURZGESAGT_BATTERY_COLORS.gold}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={4}
      />
      <path
        d="M 6 -27 L -18 4 H 1 L -6 28 L 20 -4 H 2 Z"
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
      />
    </g>
  );
};

/* ============================================================================
   ۷. شخصیت بامزه و بیانگر یون لیتیوم سبک Kurzgesagt (KurzgesagtIonBuddy)
   ============================================================================ */

export type IonBuddyMood =
  | 'happy'
  | 'turbo'
  | 'confused'
  | 'cautious'
  | 'overheated';

export interface KurzgesagtIonBuddyProps {
  x: number;
  y: number;
  scale?: number;
  mood?: IonBuddyMood;
  color?: string;
}

export const KurzgesagtIonBuddy: React.FC<KurzgesagtIonBuddyProps> = ({
  x,
  y,
  scale = 1,
  mood = 'happy',
  color,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.14 + x * 0.03) * 6;
  const bodyColor =
    color ??
    (mood === 'overheated'
      ? KURZGESAGT_BATTERY_COLORS.heatRed
      : mood === 'cautious' || mood === 'confused'
      ? KURZGESAGT_BATTERY_COLORS.amber
      : KURZGESAGT_BATTERY_COLORS.cyan);

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${scale.toFixed(
        3
      )})`}
    >
      {/* حلقه اتمی دور یون */}
      <ellipse
        cx={0}
        cy={0}
        rx={46}
        ry={16}
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.goldLight}
        strokeWidth={2.5}
        opacity={0.6}
        transform={`rotate(${((frame * 2.2) % 360).toFixed(1)})`}
      />

      {/* سایه و بدنه کروی */}
      <circle cx={0} cy={6} r={30} fill={KURZGESAGT_BATTERY_COLORS.plateShadow} />
      <circle
        cx={0}
        cy={0}
        r={30}
        fill={bodyColor}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={3.5}
      />
      {/* هایلایت سل‌شیدینگ */}
      <ellipse
        cx={-10}
        cy={-11}
        rx={9}
        ry={5}
        fill="#FFFFFF"
        opacity={0.42}
        transform="rotate(-28 -10 -11)"
      />

      {/* چشم‌ها و حالت چهره */}
      <circle cx={-10} cy={-2} r={5.5} fill="#FFFFFF" />
      <circle cx={10} cy={-2} r={5.5} fill="#FFFFFF" />
      <circle cx={-9} cy={-2} r={2.8} fill={KURZGESAGT_BATTERY_COLORS.plateBg} />
      <circle cx={11} cy={-2} r={2.8} fill={KURZGESAGT_BATTERY_COLORS.plateBg} />

      {mood === 'overheated' ? (
        <>
          <line
            x1={-16}
            y1={-12}
            x2={-4}
            y2={-7}
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <line
            x1={16}
            y1={-12}
            x2={4}
            y2={-7}
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d="M -9 12 Q 0 4 9 12"
            fill="none"
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </>
      ) : mood === 'confused' || mood === 'cautious' ? (
        <>
          <line
            x1={-15}
            y1={-11}
            x2={-5}
            y2={-11}
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle
            cx={0}
            cy={11}
            r={4.2}
            fill="none"
            stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
            strokeWidth={3}
          />
        </>
      ) : (
        <path
          d="M -9 8 Q 0 17 9 8"
          fill="none"
          stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      )}

      {/* برچسب Li+ کوچک بالای سر */}
      <g transform="translate(22 -24)">
        <circle
          cx={0}
          cy={0}
          r={12}
          fill={KURZGESAGT_BATTERY_COLORS.gold}
          stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
          strokeWidth={2.5}
        />
        <text
          x={0}
          y={4.5}
          textAnchor="middle"
          fill={KURZGESAGT_BATTERY_COLORS.plateBg}
          fontSize={13}
          fontWeight={900}
          fontFamily="Vazirmatn, sans-serif"
        >
          Li+
        </text>
      </g>
    </g>
  );
};
