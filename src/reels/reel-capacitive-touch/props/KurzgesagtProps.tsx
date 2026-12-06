import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp, withAlpha } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { ChipMascot, IonBuddy } from './KurzgesagtCharacters';

/* ============================================================================
   ۱. دست و انگشت وکتور فلت دوپله سبک Kurzgesagt (KurzgesagtHand)
   ============================================================================ */

export interface KurzgesagtHandProps {
  /** موقعیت نوک انگشت اشاره در مختصات صحنه */
  tipX: number;
  tipY: number;
  /** زاویه چرخش دست برحسب درجه (۰ = انگشت رو به راست، ۹۰ = رو به پایین) */
  angle?: number;
  scale?: number;
  /** میزان خیسی انگشت (۰ = خشک، ۱ = پوشیده از قطره‌های درخشان آب) */
  wetness?: number;
  /** فشردگی ملایم نوک انگشت هنگام برخورد با شیشه */
  pressSquish?: number;
}

/**
 * دست وکتور فلت با آستین نیلی-طلایی، انگشتان جمع‌شده با سایه‌زنی دوپله،
 * انگشت اشاره کشیده، ناخن تمیز و قطره‌های آب درخشان متحرک.
 * مبدأ (0, 0) دقیقاً روی نوک انگشت اشاره قرار دارد تا تراز کردن تماس با صفحه دقیق باشد.
 */
export const KurzgesagtHand: React.FC<KurzgesagtHandProps> = ({
  tipX,
  tipY,
  angle = 0,
  scale = 1,
  wetness = 0,
  pressSquish = 0,
}) => {
  const frame = useCurrentFrame();
  const sx = 1 - clamp(pressSquish, 0, 1) * 0.06;
  const sy = 1 + clamp(pressSquish, 0, 1) * 0.05;
  const dropWobble = Math.sin(frame * 0.24) * 3;

  return (
    <g
      transform={`translate(${tipX.toFixed(1)} ${tipY.toFixed(1)}) rotate(${angle.toFixed(
        1
      )}) scale(${(scale * sx).toFixed(3)} ${(scale * sy).toFixed(3)})`}
    >
      {/* آستین و ساعد */}
      <g>
        <path
          d="M -520 -58 L -280 -54 L -280 76 L -520 82 Z"
          fill={KURZGESAGT_COLORS.sleeveMain}
        />
        {/* سایه پایینی آستین */}
        <path
          d="M -520 26 L -280 28 L -280 76 L -520 82 Z"
          fill={KURZGESAGT_COLORS.sleeveDark}
        />
        {/* نوار طلایی سرآستین */}
        <rect
          x={-308}
          y={-56}
          width={28}
          height={134}
          rx={10}
          fill={KURZGESAGT_COLORS.gold}
        />
        <rect
          x={-308}
          y={28}
          width={28}
          height={50}
          rx={6}
          fill={KURZGESAGT_COLORS.goldDark}
          opacity={0.65}
        />
      </g>

      {/* کف دست و مچ */}
      <path
        d="M -282 -44 C -250 -62 -194 -66 -154 -44 C -118 -26 -110 38 -134 72 C -156 102 -230 98 -282 70 Z"
        fill={KURZGESAGT_COLORS.skinMid}
      />
      {/* سایه پایین کف دست */}
      <path
        d="M -282 32 C -234 52 -164 56 -130 34 C -132 58 -144 82 -170 90 C -216 98 -262 84 -282 70 Z"
        fill={KURZGESAGT_COLORS.skinShadow}
        opacity={0.78}
      />

      {/* انگشتان جمع‌شده (میانی، حلقه و کوچک) در پایین کف دست */}
      <g>
        {/* انگشت میانی جمع‌شده */}
        <rect
          x={-166}
          y={18}
          width={78}
          height={34}
          rx={17}
          fill={KURZGESAGT_COLORS.skinMid}
          stroke={KURZGESAGT_COLORS.skinShadow}
          strokeWidth={4}
        />
        {/* انگشت حلقه جمع‌شده */}
        <rect
          x={-174}
          y={44}
          width={68}
          height={30}
          rx={15}
          fill={KURZGESAGT_COLORS.skinShadow}
        />
        <rect
          x={-172}
          y={44}
          width={64}
          height={16}
          rx={8}
          fill={KURZGESAGT_COLORS.skinMid}
          opacity={0.65}
        />
        {/* انگشت کوچک جمع‌شده */}
        <rect
          x={-186}
          y={68}
          width={56}
          height={25}
          rx={12.5}
          fill={KURZGESAGT_COLORS.skinShadow}
        />
      </g>

      {/* انگشت اشاره کشیده تا نقطه (0, 0) */}
      <path
        d="M -178 -42 L -28 -36 C -6 -35 4 -18 4 0 C 4 18 -6 34 -28 34 L -178 24 Z"
        fill={KURZGESAGT_COLORS.skinLight}
      />
      {/* سایه دوپله زیر انگشت اشاره */}
      <path
        d="M -178 4 L -26 10 C -8 10 2 4 4 0 C 4 18 -6 34 -28 34 L -178 24 Z"
        fill={KURZGESAGT_COLORS.skinMid}
      />
      {/* سایه عمیق زیر لبه پایینی انگشت */}
      <path
        d="M -166 20 L -28 24 C -14 24 -4 18 0 11 C -4 25 -14 34 -28 34 L -166 25 Z"
        fill={KURZGESAGT_COLORS.skinShadow}
        opacity={0.6}
      />

      {/* ناخن تمیز و مشخص روی نوک انگشت اشاره */}
      <path
        d="M -42 -33 L -16 -31 C -4 -30 0 -20 -2 -11 C -4 -4 -14 -3 -32 -4 C -42 -5 -46 -13 -46 -22 C -46 -29 -45 -33 -42 -33 Z"
        fill={KURZGESAGT_COLORS.nailFill}
        stroke={KURZGESAGT_COLORS.skinMid}
        strokeWidth={2.5}
      />
      {/* درخشش فلت روی ناخن */}
      <ellipse cx={-24} cy={-22} rx={11} ry={4} fill="#FFFFFF" opacity={0.85} />

      {/* خطوط مفاصل ظریف روی انگشت */}
      <path
        d="M -98 -28 Q -94 -12 -98 -2"
        fill="none"
        stroke={KURZGESAGT_COLORS.skinShadow}
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={0.55}
      />
      <path
        d="M -148 -32 Q -144 -14 -148 0"
        fill="none"
        stroke={KURZGESAGT_COLORS.skinShadow}
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={0.48}
      />

      {/* انگشت شست جمع‌شده بالا */}
      <path
        d="M -212 -46 C -186 -72 -130 -68 -106 -42 C -96 -30 -106 -12 -128 -14 C -152 -16 -178 -14 -204 -20 Z"
        fill={KURZGESAGT_COLORS.skinLight}
        stroke={KURZGESAGT_COLORS.skinMid}
        strokeWidth={3.5}
      />
      <path
        d="M -116 -44 C -106 -38 -106 -26 -116 -22 C -124 -19 -130 -26 -128 -36 C -126 -43 -120 -46 -116 -44 Z"
        fill={KURZGESAGT_COLORS.nailFill}
        opacity={0.9}
      />

      {/* لایه قطره‌های درخشان آب روی نوک انگشت در حالت خیس */}
      {wetness > 0.05 ? (
        <g opacity={clamp(wetness, 0, 1)}>
          {/* غلاف درخشان آب دور نوک انگشت */}
          <path
            d="M -52 -36 C -12 -42 12 -22 10 2 C 8 28 -16 42 -58 36 C -34 26 -14 18 -14 0 C -14 -18 -32 -28 -52 -36 Z"
            fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.52)}
          />
          {/* قطره بزرگ در حال چکیدن پایین نوک انگشت */}
          <path
            d={`M -16 32 C -2 46 0 ${(64 + dropWobble).toFixed(1)} -16 ${(
              72 + dropWobble
            ).toFixed(1)} C -32 ${(64 + dropWobble).toFixed(1)} -30 46 -16 32 Z`}
            fill={KURZGESAGT_COLORS.turquoise}
          />
          <ellipse
            cx={-21}
            cy={52 + dropWobble * 0.5}
            rx={4.5}
            ry={8}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
          {/* قطره کوچکتر بالا و وسط انگشت */}
          <circle cx={-66} cy={-26} r={9} fill={KURZGESAGT_COLORS.turquoise} />
          <circle cx={-69} cy={-29} r={3.2} fill="#FFFFFF" opacity={0.9} />

          <circle cx={-48} cy={22} r={11} fill={KURZGESAGT_COLORS.turquoise} />
          <circle cx={-52} cy={18} r={3.8} fill="#FFFFFF" opacity={0.9} />

          <circle cx={-92} cy={14} r={7.5} fill={KURZGESAGT_COLORS.turquoiseLight} />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۲. گوشی هوشمند فلت زاویه‌دار با آیکون‌های واکنش‌گر و حلقه‌های لمس (KurzgesagtPhoneAngled)
   ============================================================================ */

export interface PhoneRipple {
  id: string;
  /** مختصات نسبی روی نمایشگر گوشی (-140..140 افقی، -250..250 عمودی) */
  rx: number;
  ry: number;
  variant: 'primary' | 'error' | 'ghost';
  phase: number;
  intensity: number;
}

export interface KurzgesagtPhoneAngledProps {
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  glitchIntensity?: number;
  ripples?: PhoneRipple[];
}

export const KurzgesagtPhoneAngled: React.FC<KurzgesagtPhoneAngledProps> = ({
  x,
  y,
  scale = 1,
  rotation = 12,
  glitchIntensity = 0,
  ripples = [],
}) => {
  const frame = useCurrentFrame();
  const jitterX = glitchIntensity > 0.15 ? Math.sin(frame * 1.9) * 5 * glitchIntensity : 0;
  const jitterY = glitchIntensity > 0.15 ? Math.cos(frame * 2.3) * 4 * glitchIntensity : 0;

  const appColors = [
    KURZGESAGT_COLORS.turquoise,
    KURZGESAGT_COLORS.gold,
    KURZGESAGT_COLORS.coral,
    KURZGESAGT_COLORS.mint,
    '#7C6BFF',
    '#38BDF8',
    '#FF8A5B',
    KURZGESAGT_COLORS.gold,
    KURZGESAGT_COLORS.turquoise,
  ];

  const tick = Math.floor(frame / 7);

  return (
    <g
      transform={`translate(${(x + jitterX).toFixed(1)} ${(y + jitterY).toFixed(
        1
      )}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(3)})`}
    >
      {/* سایه فلت ضخیم پشت گوشی برای عمق دوپله */}
      <rect
        x={-166}
        y={-304}
        width={354}
        height={644}
        rx={54}
        fill={KURZGESAGT_COLORS.phoneBodyDark}
      />

      {/* بدنه اصلی گوشی */}
      <rect
        x={-176}
        y={-322}
        width={352}
        height={644}
        rx={52}
        fill={KURZGESAGT_COLORS.phoneBody}
        stroke={KURZGESAGT_COLORS.phoneRim}
        strokeWidth={7}
      />

      {/* دکمه‌های کناری گوشی */}
      <rect x={176} y={-140} width={10} height={84} rx={5} fill={KURZGESAGT_COLORS.phoneRim} />
      <rect x={-186} y={-160} width={10} height={58} rx={5} fill={KURZGESAGT_COLORS.phoneRim} />
      <rect x={-186} y={-88} width={10} height={58} rx={5} fill={KURZGESAGT_COLORS.phoneRim} />

      {/* صفحه نمایش داخلی */}
      <rect
        x={-154}
        y={-298}
        width={308}
        height={596}
        rx={38}
        fill={KURZGESAGT_COLORS.phoneScreen}
      />

      {/* داینامیک آیلند / اسپیکر بالای صفحه */}
      <rect x={-46} y={-282} width={92} height={20} rx={10} fill="#181F4A" />
      <circle cx={26} cy={-272} r={4.5} fill="#314187" />

      {/* ویجت ساعت/آب‌وهوای مینیمال بالای نمایشگر */}
      <rect
        x={-126}
        y={-236}
        width={252}
        height={96}
        rx={22}
        fill={glitchIntensity > 0.45 && tick % 2 === 0 ? withAlpha(KURZGESAGT_COLORS.coral, 0.28) : '#182052'}
      />
      <circle cx={-82} cy={-188} r={24} fill={KURZGESAGT_COLORS.gold} />
      <rect x={-38} y={-204} width={128} height={14} rx={7} fill={KURZGESAGT_COLORS.turquoiseLight} opacity={0.85} />
      <rect x={-38} y={-178} width={88} height={10} rx={5} fill="#6F7EC4" opacity={0.75} />

      {/* شبکه آیکون‌های رنگی فلت که هنگام خطای لمس خیس می‌پرند و قاطی می‌کنند */}
      {appColors.map((col, idx) => {
        const row = Math.floor(idx / 3);
        const colIdx = idx % 3;
        const baseX = -86 + colIdx * 86;
        const baseY = -74 + row * 94;
        const isGlitching = glitchIntensity > 0.25 && (idx + tick) % 3 === 0;
        const popScale = isGlitching ? 1.18 : 1;
        const jumpY = isGlitching ? -10 * glitchIntensity : 0;
        const tilt = isGlitching ? ((idx % 2 === 0 ? 1 : -1) * 11 * glitchIntensity) : 0;

        return (
          <g
            key={`app-${idx}`}
            transform={`translate(${baseX} ${(baseY + jumpY).toFixed(1)}) rotate(${tilt.toFixed(
              1
            )}) scale(${popScale.toFixed(2)})`}
          >
            <rect
              x={-28}
              y={-28}
              width={56}
              height={56}
              rx={16}
              fill={col}
            />
            <rect
              x={-14}
              y={-14}
              width={28}
              height={28}
              rx={8}
              fill="#FFFFFF"
              opacity={0.3}
            />
          </g>
        );
      })}

      {/* داک پایین صفحه */}
      <rect x={-126} y={208} width={252} height={64} rx={24} fill="#182052" />
      {[-76, -26, 26, 76].map((dx, i) => (
        <circle
          key={`dock-${i}`}
          cx={dx}
          cy={240}
          r={16}
          fill={appColors[i]}
          opacity={0.9}
        />
      ))}

      {/* خط انعکاس شیشه‌ای اریب فلت */}
      <path
        d="M -154 -140 L 80 -298 L 136 -298 L -154 -84 Z"
        fill="#FFFFFF"
        opacity={0.07}
      />
      <path
        d="M -154 20 L 154 -188 L 154 -156 L -154 52 Z"
        fill="#FFFFFF"
        opacity={0.04}
      />

      {/* حلقه‌های لمس پرشی و پراکنده روی سطح صفحه */}
      {ripples.map((pt) => {
        if (pt.intensity <= 0.02) {
          return null;
        }
        const cycle = (frame * 0.06 + pt.phase) % 1;
        const ringR = lerp(16, 86, cycle);
        const ringAlpha = (1 - cycle) * 0.92 * pt.intensity;
        const color =
          pt.variant === 'error'
            ? KURZGESAGT_COLORS.coral
            : pt.variant === 'ghost'
              ? KURZGESAGT_COLORS.gold
              : KURZGESAGT_COLORS.turquoise;

        return (
          <g key={pt.id} transform={`translate(${pt.rx.toFixed(1)} ${pt.ry.toFixed(1)})`}>
            <circle
              cx={0}
              cy={0}
              r={ringR}
              fill={withAlpha(color, ringAlpha * 0.16)}
              stroke={color}
              strokeWidth={6}
              opacity={ringAlpha}
            />
            <circle
              cx={0}
              cy={0}
              r={13}
              fill={color}
              stroke="#FFFFFF"
              strokeWidth={3.5}
              opacity={pt.intensity}
            />
            {pt.variant === 'error' ? (
              <g
                stroke="#FFFFFF"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={pt.intensity}
              >
                <line x1={-5} y1={-5} x2={5} y2={5} />
                <line x1={5} y1={-5} x2={-5} y2={5} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
   ۳. مقطع عرضی شیشه + شبکه الکترود + خطوط میدان الکتریکی کشسان (KurzgesagtGlassCrossSection)
   ============================================================================ */

export interface KurzgesagtGlassCrossSectionProps {
  /** ارتفاع سطح بالایی شیشه */
  glassY?: number;
  /** موقعیت افقی نقطه کشش میدان (مثلاً نوک انگشت) */
  pullX?: number;
  /** موقعیت عمودی هدف کشش میدان */
  pullY?: number;
  /** شدت کشش خطوط میدان (۰ = صاف، ۱ = کشش کامل به بالا) */
  pullIntensity?: number;
  /** میزان پخش شدن لایه آب به طرفین (۰ تا ۱) */
  waterSpread?: number;
  /** آیا سد عایق (دستکش) جلوی کشش را گرفته؟ */
  blocked?: boolean;
  /** نمایش چاله مایع آب فلت روی شیشه */
  showWaterPuddle?: boolean;
}

export const KurzgesagtGlassCrossSection: React.FC<KurzgesagtGlassCrossSectionProps> = ({
  glassY = 1140,
  pullX = 540,
  pullY = 980,
  pullIntensity = 0,
  waterSpread = 0,
  blocked = false,
  showWaterPuddle = false,
}) => {
  const frame = useCurrentFrame();

  const electrodeCount = 9;
  const startX = 140;
  const endX = 940;
  const stepX = (endX - startX) / (electrodeCount - 1);

  const glassThickness = 72;
  const electrodeY = glassY + glassThickness + 16;

  // عرض چاله مایع آب هنگام پخش شدن
  const puddleHalfWidth = lerp(42, 370, clamp(waterSpread, 0, 1));
  const puddleHeight = lerp(44, 24, clamp(waterSpread, 0, 1));
  const waveShift = Math.sin(frame * 0.16) * 8;

  return (
    <g>
      {/* ۱. بدنه پایه گوشی در پایین مقطع */}
      <rect
        x={64}
        y={electrodeY + 42}
        width={952}
        height={176}
        rx={34}
        fill={KURZGESAGT_COLORS.phoneBodyDark}
      />
      <rect
        x={64}
        y={electrodeY + 26}
        width={952}
        height={162}
        rx={34}
        fill={KURZGESAGT_COLORS.phoneBody}
        stroke={KURZGESAGT_COLORS.phoneRim}
        strokeWidth={5}
      />

      {/* لایه نمایشگر OLED داخلی */}
      <rect
        x={96}
        y={electrodeY + 46}
        width={888}
        height={44}
        rx={14}
        fill={KURZGESAGT_COLORS.phoneScreen}
      />

      {/* ۲. پدهای الکترود شبکه خازنی ITO زیر شیشه */}
      {Array.from({ length: electrodeCount }).map((_, idx) => {
        const cx = startX + idx * stepX;
        const dist = Math.abs(cx - pullX);
        const effectiveRadius = lerp(130, 420, clamp(waterSpread, 0, 1));
        const influence = blocked
          ? 0
          : clamp(1 - dist / effectiveRadius, 0, 1) * clamp(pullIntensity, 0, 1);

        const padColor =
          waterSpread > 0.35 && influence > 0.28
            ? KURZGESAGT_COLORS.coral
            : influence > 0.32
              ? KURZGESAGT_COLORS.gold
              : KURZGESAGT_COLORS.turquoise;

        return (
          <g key={`ito-pad-${idx}`}>
            {/* هاله روشن الکترود فعال */}
            {influence > 0.1 ? (
              <ellipse
                cx={cx}
                cy={electrodeY}
                rx={42}
                ry={18}
                fill={withAlpha(padColor, influence * 0.38)}
              />
            ) : null}
            <rect
              x={cx - 32}
              y={electrodeY - 11}
              width={64}
              height={22}
              rx={11}
              fill={padColor}
            />
            <rect
              x={cx - 22}
              y={electrodeY - 6}
              width={44}
              height={6}
              rx={3}
              fill="#FFFFFF"
              opacity={0.45}
            />
          </g>
        );
      })}

      {/* ۳. لایه شیشه محافظ شفاف فلت (Cover Glass) */}
      <rect
        x={76}
        y={glassY}
        width={928}
        height={glassThickness}
        rx={22}
        fill={withAlpha(KURZGESAGT_COLORS.glassFill, 0.22)}
        stroke={withAlpha(KURZGESAGT_COLORS.glassEdge, 0.78)}
        strokeWidth={4.5}
      />
      {/* خط نور بالای لبه شیشه */}
      <line
        x1={104}
        y1={glassY + 9}
        x2={976}
        y2={glassY + 9}
        stroke="#FFFFFF"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.5}
      />
      {/* بازتاب‌های مورب شیشه */}
      <path
        d={`M 180 ${glassY + 4} L 240 ${glassY + 4} L 198 ${glassY + glassThickness - 4} L 138 ${
          glassY + glassThickness - 4
        } Z`}
        fill="#FFFFFF"
        opacity={0.14}
      />
      <path
        d={`M 720 ${glassY + 4} L 764 ${glassY + 4} L 722 ${glassY + glassThickness - 4} L 678 ${
          glassY + glassThickness - 4
        } Z`}
        fill="#FFFFFF"
        opacity={0.11}
      />

      {/* ۴. قوس‌های خطوط میدان الکتریکی کشسان (Elastic Field Arches) */}
      {Array.from({ length: electrodeCount - 1 }).map((_, idx) => {
        const x1 = startX + idx * stepX;
        const x2 = startX + (idx + 1) * stepX;
        const midX = (x1 + x2) / 2;

        const dist = Math.abs(midX - pullX);
        const spreadRadius = lerp(150, 440, clamp(waterSpread, 0, 1));
        const influence = blocked
          ? 0
          : Math.exp(-(dist * dist) / (2 * spreadRadius * spreadRadius)) *
            clamp(pullIntensity, 0, 1);

        const idleWave = Math.sin(frame * 0.08 + idx * 0.7) * 5;
        const baseArchY = glassY - 26 + idleWave;

        // کشیده شدن قله قوس به‌سمت انگشت یا پخش شدن عرضی با آب
        const peakX = lerp(midX, pullX, influence * (waterSpread > 0.2 ? 0.22 : 0.48));
        const peakY = lerp(
          baseArchY,
          Math.min(baseArchY - 20, pullY + 12),
          influence * (waterSpread > 0.2 ? 0.82 : 1)
        );

        const strokeColor =
          waterSpread > 0.35 && influence > 0.32
            ? KURZGESAGT_COLORS.coral
            : influence > 0.35
              ? KURZGESAGT_COLORS.gold
              : KURZGESAGT_COLORS.turquoise;

        const strokeW = lerp(5, 8.5, influence);

        // نقطه انرژی متحرک روی هر قوس میدان
        const t = ((frame * 0.028 + idx * 0.17) % 1);
        const invT = 1 - t;
        const orbX = invT * invT * x1 + 2 * invT * t * peakX + t * t * x2;
        const orbY = invT * invT * electrodeY + 2 * invT * t * peakY + t * t * electrodeY;

        return (
          <g key={`arch-${idx}`}>
            {/* هاله نرم زیر قوس */}
            <path
              d={`M ${x1.toFixed(1)} ${electrodeY} Q ${peakX.toFixed(1)} ${peakY.toFixed(
                1
              )} ${x2.toFixed(1)} ${electrodeY}`}
              fill="none"
              stroke={withAlpha(strokeColor, 0.28 + influence * 0.25)}
              strokeWidth={strokeW + 10}
              strokeLinecap="round"
            />
            {/* خط اصلی میدان الکتریکی */}
            <path
              d={`M ${x1.toFixed(1)} ${electrodeY} Q ${peakX.toFixed(1)} ${peakY.toFixed(
                1
              )} ${x2.toFixed(1)} ${electrodeY}`}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeW}
              strokeLinecap="round"
              strokeDasharray={blocked ? '14 10' : undefined}
            />
            {/* گوی ریز شار الکتریکی در حال حرکت روی قوس */}
            <circle
              cx={orbX}
              cy={orbY}
              r={5.5 + influence * 3}
              fill="#FFFFFF"
              opacity={0.92}
            />
          </g>
        );
      })}

      {/* ۵. لایه مایع آب فلت در حال پخش شدن روی سطح شیشه */}
      {showWaterPuddle && waterSpread > 0.02 ? (
        <g>
          {/* هاله خیس زیر چاله آب */}
          <ellipse
            cx={pullX}
            cy={glassY + 2}
            rx={puddleHalfWidth + 14}
            ry={14}
            fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.35)}
          />
          {/* بدنه مایع فلت */}
          <path
            d={`M ${(pullX - puddleHalfWidth).toFixed(1)} ${glassY}
                C ${(pullX - puddleHalfWidth * 0.85).toFixed(1)} ${(
              glassY - puddleHeight * 0.95
            ).toFixed(1)},
                  ${(pullX - puddleHalfWidth * 0.32).toFixed(1)} ${(
              glassY - puddleHeight * 1.12 + waveShift * 0.35
            ).toFixed(1)},
                  ${pullX.toFixed(1)} ${(glassY - puddleHeight * 1.05).toFixed(1)}
                C ${(pullX + puddleHalfWidth * 0.32).toFixed(1)} ${(
              glassY - puddleHeight * 1.12 - waveShift * 0.35
            ).toFixed(1)},
                  ${(pullX + puddleHalfWidth * 0.85).toFixed(1)} ${(
              glassY - puddleHeight * 0.95
            ).toFixed(1)},
                  ${(pullX + puddleHalfWidth).toFixed(1)} ${glassY} Z`}
            fill={KURZGESAGT_COLORS.turquoise}
            opacity={0.88}
          />
          {/* درخشش فلت روی سطح آب */}
          <path
            d={`M ${(pullX - puddleHalfWidth * 0.68).toFixed(1)} ${(
              glassY - puddleHeight * 0.56
            ).toFixed(1)} Q ${pullX.toFixed(1)} ${(glassY - puddleHeight * 0.78).toFixed(1)} ${(
              pullX + puddleHalfWidth * 0.68
            ).toFixed(1)} ${(glassY - puddleHeight * 0.56).toFixed(1)}`}
            fill="none"
            stroke={KURZGESAGT_COLORS.turquoiseLight}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.85}
          />
          {/* قطره‌های کوچک پاشیده در لبه‌های چپ و راست */}
          <circle
            cx={pullX - puddleHalfWidth - 24}
            cy={glassY - 12 - Math.abs(waveShift) * 0.6}
            r={8}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
          <circle
            cx={pullX + puddleHalfWidth + 24}
            cy={glassY - 14 - Math.abs(waveShift) * 0.5}
            r={9}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۴. دکمه مکانیکی فنردار + فشارسنج عقربه‌دار (KurzgesagtMechanicalGauge)
   ============================================================================ */

export interface KurzgesagtMechanicalGaugeProps {
  x: number;
  y: number;
  scale?: number;
  /** میزان فشردگی دکمه (۰ = آزاد، ۱ = کاملاً فشرده) */
  pressAmount: number;
  /** پیشرفت ضربدر قرمز ابطال باور غلط (۰ تا ۱) */
  crossOutProgress: number;
}

export const KurzgesagtMechanicalGauge: React.FC<KurzgesagtMechanicalGaugeProps> = ({
  x,
  y,
  scale = 1,
  pressAmount,
  crossOutProgress,
}) => {
  const p = clamp(pressAmount, 0, 1);
  const cross = clamp(crossOutProgress, 0, 1);

  const capY = lerp(-158, -96, p);
  const springTopY = capY + 58;
  const springBottomY = 44;
  const springSpan = springBottomY - springTopY;

  // مسیر زیگزاگی فنر مارپیچ فشرده‌شونده
  const coils = 5;
  const coilPoints: string[] = [`M 0 ${springTopY.toFixed(1)}`];
  for (let i = 0; i < coils; i++) {
    const yMid = springTopY + ((i + 0.5) / coils) * springSpan;
    const yEnd = springTopY + ((i + 1) / coils) * springSpan;
    const dir = i % 2 === 0 ? 58 : -58;
    coilPoints.push(`L ${dir} ${yMid.toFixed(1)}`);
    if (i === coils - 1) {
      coilPoints.push(`L 0 ${yEnd.toFixed(1)}`);
    }
  }
  const springPath = coilPoints.join(' ');

  // زاویه عقربه فشارسنج (-65 درجه تا +72 درجه)
  const needleAngle = lerp(-62, 68, p);

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* پایه مکانیکی سنگین زیر فنر */}
      <rect x={-190} y={42} width={380} height={46} rx={18} fill={KURZGESAGT_COLORS.phoneBody} />
      <rect x={-190} y={70} width={380} height={22} rx={11} fill={KURZGESAGT_COLORS.phoneBodyDark} />

      {/* فنر مارپیچ فلزی-طلایی */}
      <path
        d={springPath}
        fill="none"
        stroke={KURZGESAGT_COLORS.goldDark}
        strokeWidth={22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={springPath}
        fill="none"
        stroke={KURZGESAGT_COLORS.gold}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* سر دکمه مکانیکی مرجانی گرد */}
      <g transform={`translate(0 ${capY.toFixed(1)})`}>
        <rect x={-124} y={14} width={248} height={54} rx={24} fill={KURZGESAGT_COLORS.coralDark} />
        <rect x={-124} y={0} width={248} height={52} rx={24} fill={KURZGESAGT_COLORS.coral} />
        <rect
          x={-96}
          y={10}
          width={192}
          height={14}
          rx={7}
          fill={KURZGESAGT_COLORS.coralLight}
          opacity={0.75}
        />
      </g>

      {/* فشارسنج عقربه‌دار دایره‌ای در کنار/پایین پایه */}
      <g transform="translate(0 218)">
        {/* بدنه بیرونی فشارسنج */}
        <circle cx={0} cy={8} r={116} fill={KURZGESAGT_COLORS.phoneBodyDark} />
        <circle
          cx={0}
          cy={0}
          r={116}
          fill={KURZGESAGT_COLORS.phoneRim}
          stroke={KURZGESAGT_COLORS.gold}
          strokeWidth={8}
        />
        <circle cx={0} cy={0} r={96} fill={KURZGESAGT_COLORS.cream} />

        {/* قوس سبز، طلایی و قرمز روی صفحه فشارسنج */}
        <path
          d="M -72 26 A 76 76 0 0 1 -28 -70"
          fill="none"
          stroke={KURZGESAGT_COLORS.mint}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d="M -20 -73 A 76 76 0 0 1 28 -70"
          fill="none"
          stroke={KURZGESAGT_COLORS.gold}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d="M 36 -66 A 76 76 0 0 1 72 26"
          fill="none"
          stroke={KURZGESAGT_COLORS.coral}
          strokeWidth={14}
          strokeLinecap="round"
        />

        {/* عقربه متحرک */}
        <g transform={`rotate(${needleAngle.toFixed(1)})`}>
          <polygon points="-7,14 0,-74 7,14" fill={KURZGESAGT_COLORS.inkDark} />
          <circle cx={0} cy={0} r={16} fill={KURZGESAGT_COLORS.coral} />
          <circle cx={0} cy={0} r={7} fill={KURZGESAGT_COLORS.cream} />
        </g>
      </g>

      {/* ضربدر بزرگ و کوبنده مرجانی (✕) برای ابطال باور غلط */}
      {cross > 0.02 ? (
        <g transform={`translate(0 72) scale(${lerp(1.45, 1, cross).toFixed(3)})`} opacity={cross}>
          <circle
            cx={0}
            cy={0}
            r={235}
            fill={withAlpha(KURZGESAGT_COLORS.coral, 0.14)}
            stroke={KURZGESAGT_COLORS.coral}
            strokeWidth={14}
          />
          <line
            x1={-126}
            y1={-126}
            x2={126}
            y2={126}
            stroke={KURZGESAGT_COLORS.coralDark}
            strokeWidth={34}
            strokeLinecap="round"
          />
          <line
            x1={126}
            y1={-126}
            x2={-126}
            y2={126}
            stroke={KURZGESAGT_COLORS.coralDark}
            strokeWidth={34}
            strokeLinecap="round"
          />
          <line
            x1={-126}
            y1={-126}
            x2={126}
            y2={126}
            stroke={KURZGESAGT_COLORS.coral}
            strokeWidth={24}
            strokeLinecap="round"
          />
          <line
            x1={126}
            y1={-126}
            x2={-126}
            y2={126}
            stroke={KURZGESAGT_COLORS.coral}
            strokeWidth={24}
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۵. گوشی لایه‌باز ایزومتریک + شبکه نامرئی خازنی (KurzgesagtIsometricLayers)
   ============================================================================ */

export interface KurzgesagtIsometricLayersProps {
  x: number;
  y: number;
  scale?: number;
  /** باز شدن لایه‌ها از هم (۰ = بسته، ۱ = کاملاً لایه‌باز) */
  peelProgress: number;
  /** شدت نبض شبکه خازنی و قوس‌های میدان */
  fieldPulse: number;
  /** نمایش کاراکتر تراشه کنترلر روی برد پایینی */
  showChip?: boolean;
  /** پیشرفت سیگنال از شبکه به سمت تراشه (۰ تا ۱) */
  signalProgress?: number;
  /** پیشرفت قفل مختصات (۰ تا ۱) */
  lockProgress?: number;
}

export const KurzgesagtIsometricLayers: React.FC<KurzgesagtIsometricLayersProps> = ({
  x,
  y,
  scale = 1,
  peelProgress,
  fieldPulse,
  showChip = false,
  signalProgress = 0,
  lockProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const peel = clamp(peelProgress, 0, 1);
  const pulse = clamp(fieldPulse, 0, 1);

  const glassLiftY = lerp(-24, -185, peel);
  const gridLiftY = lerp(0, -10, peel);
  const pcbDropY = lerp(24, 175, peel);

  // نقطه تماس روی لایه شبکه الماسی
  const targetX = 18;
  const targetY = gridLiftY - 14;
  const chipPosX = 0;
  const chipPosY = pcbDropY + 12;

  const sigT = clamp(signalProgress, 0, 1);
  const sigX = lerp(targetX, chipPosX, sigT);
  const sigY = lerp(targetY, chipPosY, sigT);

  const diamondPath = 'M 0 -132 L 296 0 L 0 132 L -296 0 Z';

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* لایه ۱ (پایین‌ترین): برد الکترونیکی و تراشه */}
      <g transform={`translate(0 ${pcbDropY.toFixed(1)})`}>
        {/* ضخامت ایزومتریک برد */}
        <path
          d="M -296 0 L 0 132 L 296 0 L 296 26 L 0 158 L -296 26 Z"
          fill={KURZGESAGT_COLORS.phoneBodyDark}
        />
        <path
          d={diamondPath}
          fill={KURZGESAGT_COLORS.phoneBody}
          stroke={KURZGESAGT_COLORS.phoneRim}
          strokeWidth={5}
        />
        {/* مسیرهای مدار طلایی روی برد */}
        <path
          d="M -170 -24 L -70 22 L -14 0 M 175 -18 L 82 24 L 24 0 M -90 66 L 0 28 L 92 68"
          fill="none"
          stroke={KURZGESAGT_COLORS.gold}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.75}
        />
        {showChip ? (
          <ChipMascot
            x={0}
            y={8}
            scale={0.62}
            mood={lockProgress > 0.35 ? 'happy' : 'scan'}
            signalEnergy={sigT}
          />
        ) : (
          <g>
            <rect
              x={-48}
              y={-28}
              width={96}
              height={56}
              rx={14}
              fill={KURZGESAGT_COLORS.inkDark}
              stroke={KURZGESAGT_COLORS.gold}
              strokeWidth={4}
            />
            <circle cx={0} cy={0} r={10} fill={KURZGESAGT_COLORS.turquoise} />
          </g>
        )}
      </g>

      {/* لایه ۲ (میانی): شبکه خازنی الماسی درخشان ITO */}
      <g transform={`translate(0 ${gridLiftY.toFixed(1)})`}>
        <path
          d={diamondPath}
          fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14 + pulse * 0.12)}
          stroke={KURZGESAGT_COLORS.turquoise}
          strokeWidth={5.5}
        />

        {/* خطوط شبکه ضربدری ایزومتریک X و Y */}
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
          const frac = (i + 4) / 8;
          // خطوط موازی ضلع اول
          const ax1 = lerp(0, 296, frac);
          const ay1 = lerp(-132, 0, frac);
          const ax2 = lerp(-296, 0, frac);
          const ay2 = lerp(0, 132, frac);

          // خطوط موازی ضلع دوم
          const bx1 = lerp(0, -296, frac);
          const by1 = lerp(-132, 0, frac);
          const bx2 = lerp(296, 0, frac);
          const by2 = lerp(0, 132, frac);

          const wave = 0.5 + 0.5 * Math.sin(frame * 0.14 + i * 0.8);

          return (
            <g key={`iso-grid-${i}`}>
              <line
                x1={ax1}
                y1={ay1}
                x2={ax2}
                y2={ay2}
                stroke={KURZGESAGT_COLORS.turquoise}
                strokeWidth={3.5}
                opacity={0.45 + pulse * 0.45 * wave}
              />
              <line
                x1={bx1}
                y1={by1}
                x2={bx2}
                y2={by2}
                stroke={KURZGESAGT_COLORS.gold}
                strokeWidth={3}
                opacity={0.35 + pulse * 0.4 * (1 - wave)}
              />
            </g>
          );
        })}

        {/* گره‌های درخشان الماسی در محل تقاطع‌ها */}
        {[-120, 0, 120].map((nx, row) =>
          [-44, 0, 44].map((ny, col) => {
            const gPulse = 0.5 + 0.5 * Math.sin(frame * 0.18 + row * 1.1 + col * 1.5);
            return (
              <circle
                key={`node-${row}-${col}`}
                cx={nx}
                cy={ny}
                r={5.5 + pulse * gPulse * 3.5}
                fill={col === 1 ? KURZGESAGT_COLORS.goldLight : KURZGESAGT_COLORS.turquoiseLight}
                opacity={0.55 + pulse * 0.45}
              />
            );
          })
        )}

        {/* قوس‌های کوچک میدان الکتریکی روی شبکه در حالت باز */}
        {pulse > 0.15 ? (
          <g opacity={pulse}>
            {[-110, 0, 110].map((ox, i) => {
              const lift = 34 + Math.sin(frame * 0.15 + i * 1.4) * 10;
              return (
                <path
                  key={`mini-arc-${i}`}
                  d={`M ${ox - 42} 0 Q ${ox} ${-lift} ${ox + 42} 0`}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.turquoiseLight}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}
      </g>

      {/* لایه ۳ (بالایی): شیشه محافظ شفاف با درخشش فلت */}
      <g transform={`translate(0 ${glassLiftY.toFixed(1)})`}>
        <path
          d="M -296 0 L 0 132 L 296 0 L 296 14 L 0 146 L -296 14 Z"
          fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.35)}
        />
        <path
          d={diamondPath}
          fill={withAlpha(KURZGESAGT_COLORS.glassFill, 0.24)}
          stroke={KURZGESAGT_COLORS.glassEdge}
          strokeWidth={5}
        />
        {/* نوار بازتاب شیشه‌ای */}
        <path
          d="M -110 -82 L -46 -110 L 144 66 L 80 96 Z"
          fill="#FFFFFF"
          opacity={0.18}
        />
      </g>

      {/* مسیر پالس سیگنال از نقطه شبکه تا تراشه در سکانس ۶ */}
      {sigT > 0.02 ? (
        <g>
          <line
            x1={targetX}
            y1={targetY}
            x2={chipPosX}
            y2={chipPosY}
            stroke={KURZGESAGT_COLORS.mint}
            strokeWidth={7}
            strokeDasharray="16 12"
            strokeLinecap="round"
            opacity={0.85}
          />
          {/* گوی درخشان سیگنال در حال حرکت */}
          <circle cx={sigX} cy={sigY} r={22} fill={withAlpha(KURZGESAGT_COLORS.mint, 0.35)} />
          <circle cx={sigX} cy={sigY} r={11} fill="#FFFFFF" stroke={KURZGESAGT_COLORS.mint} strokeWidth={4} />
        </g>
      ) : null}

      {/* نشانه‌گیر قفل مختصات (X, Y) روی شبکه */}
      {lockProgress > 0.04 ? (
        <g
          transform={`translate(${targetX} ${targetY}) scale(${lerp(1.5, 1, lockProgress).toFixed(
            3
          )})`}
          opacity={lockProgress}
        >
          <circle
            cx={0}
            cy={0}
            r={52}
            fill={withAlpha(KURZGESAGT_COLORS.mint, 0.16)}
            stroke={KURZGESAGT_COLORS.mint}
            strokeWidth={6}
          />
          <circle cx={0} cy={0} r={12} fill={KURZGESAGT_COLORS.mint} stroke="#FFFFFF" strokeWidth={3.5} />
          <line x1={-70} y1={0} x2={-38} y2={0} stroke={KURZGESAGT_COLORS.mint} strokeWidth={5} strokeLinecap="round" />
          <line x1={38} y1={0} x2={70} y2={0} stroke={KURZGESAGT_COLORS.mint} strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={-70} x2={0} y2={-38} stroke={KURZGESAGT_COLORS.mint} strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={38} x2={0} y2={70} stroke={KURZGESAGT_COLORS.mint} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۶. دستکش زمستانی ضخیم بافتنی فلت با لایه عایق (KurzgesagtKnitGlove)
   ============================================================================ */

export interface KurzgesagtKnitGloveProps {
  /** موقعیت لبه پایینی دستکش (نقطه تماس با شیشه) */
  bottomX: number;
  bottomY: number;
  scale?: number;
  /** فشردگی نرم پشم هنگام تماس با شیشه (۰ تا ۱) */
  squish?: number;
  /** نمایش پنجره X-Ray از انگشت و یون‌های محبوس داخل دستکش */
  showTrappedIons?: number;
}

export const KurzgesagtKnitGlove: React.FC<KurzgesagtKnitGloveProps> = ({
  bottomX,
  bottomY,
  scale = 1,
  squish = 0,
  showTrappedIons = 0,
}) => {
  const sq = clamp(squish, 0, 1);
  const sx = 1 + sq * 0.08;
  const sy = 1 - sq * 0.06;

  return (
    <g
      transform={`translate(${bottomX.toFixed(1)} ${bottomY.toFixed(1)}) scale(${(
        scale * sx
      ).toFixed(3)} ${(scale * sy).toFixed(3)})`}
    >
      {/* مچ‌بند کشباف زرد طلایی در بالای دستکش */}
      <rect
        x={-118}
        y={-490}
        width={236}
        height={84}
        rx={28}
        fill={KURZGESAGT_COLORS.gold}
      />
      <rect
        x={-118}
        y={-430}
        width={236}
        height={24}
        rx={10}
        fill={KURZGESAGT_COLORS.goldDark}
        opacity={0.5}
      />
      {/* خطوط کشباف عمودی روی مچ‌بند */}
      {[-80, -40, 0, 40, 80].map((rx) => (
        <line
          key={`rib-${rx}`}
          x1={rx}
          y1={-478}
          x2={rx}
          y2={-418}
          stroke={KURZGESAGT_COLORS.goldDark}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.55}
        />
      ))}

      {/* شست تپل دستکش در سمت راست */}
      <path
        d="M 88 -340 C 166 -336 196 -266 154 -216 C 128 -186 92 -192 78 -222 Z"
        fill={KURZGESAGT_COLORS.gloveMid}
        stroke={KURZGESAGT_COLORS.gloveDark}
        strokeWidth={6}
      />

      {/* بدنه اصلی ضخیم و تپل دستکش زمستانی (تا y = 0) */}
      <path
        d="M -112 -414 L 112 -414 C 132 -320 132 -140 108 -56 C 92 -12 52 0 0 0 C -52 0 -92 -12 -108 -56 C -132 -140 -132 -320 -112 -414 Z"
        fill={KURZGESAGT_COLORS.gloveLight}
      />
      {/* سایه دوپله سمت راست بدنه دستکش */}
      <path
        d="M 38 -414 L 112 -414 C 132 -320 132 -140 108 -56 C 92 -12 52 0 0 0 C 32 -16 56 -56 64 -130 C 74 -226 62 -334 38 -414 Z"
        fill={KURZGESAGT_COLORS.gloveMid}
      />
      {/* لبه پشمی ضخیم زیرین */}
      <path
        d="M -98 -42 Q 0 -10 98 -42 C 88 -12 52 0 0 0 C -52 0 -88 -12 -98 -42 Z"
        fill={KURZGESAGT_COLORS.gloveDark}
        opacity={0.5}
      />

      {/* الگوی بافتنی لوزی (Nordic Knit Pattern) */}
      <g opacity={0.75}>
        {[-56, 0, 56].map((kx) => (
          <path
            key={`knit-1-${kx}`}
            d={`M ${kx} -356 L ${kx + 20} -332 L ${kx} -308 L ${kx - 20} -332 Z`}
            fill={KURZGESAGT_COLORS.gold}
          />
        ))}
        <path
          d="M -96 -282 L -64 -260 L -32 -282 L 0 -260 L 32 -282 L 64 -260 L 96 -282"
          fill="none"
          stroke={KURZGESAGT_COLORS.coralLight}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* پنجره X-Ray داخل دستکش برای نشان دادن انگشت و یون‌های محبوس پشت سد ضخیم پشمی */}
      {showTrappedIons > 0.05 ? (
        <g opacity={clamp(showTrappedIons, 0, 1)}>
          <rect
            x={-72}
            y={-236}
            width={144}
            height={162}
            rx={62}
            fill={KURZGESAGT_COLORS.inkDark}
            stroke={KURZGESAGT_COLORS.gold}
            strokeWidth={5}
            strokeDasharray="12 8"
          />
          {/* نوک انگشت داخل دستکش با فاصله زیاد از لبه شیشه */}
          <path
            d="M -44 -232 L 44 -232 L 44 -146 C 44 -116 24 -98 0 -98 C -24 -98 -44 -116 -44 -146 Z"
            fill={KURZGESAGT_COLORS.skinMid}
          />
          {/* دو کاراکتر یون خواب‌آلود/محبوس داخل انگشت */}
          <IonBuddy x={-18} y={-156} kind="plus" mood="sleepy" radius={20} blinkOffset={5} showChargeBadge={false} />
          <IonBuddy x={22} y={-136} kind="h2o" mood="sleepy" radius={18} blinkOffset={28} showChargeBadge={false} />

          {/* نوار نمایش ضخامت عایق (فاصله تا شیشه) */}
          <line
            x1={0}
            y1={-90}
            x2={0}
            y2={-16}
            stroke={KURZGESAGT_COLORS.gold}
            strokeWidth={5}
            strokeDasharray="6 6"
          />
          <circle cx={0} cy={-90} r={5} fill={KURZGESAGT_COLORS.gold} />
          <circle cx={0} cy={-16} r={5} fill={KURZGESAGT_COLORS.gold} />
        </g>
      ) : null}
    </g>
  );
};
