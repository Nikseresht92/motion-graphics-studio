import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp, toPersianDigits } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   ۱. کاراکتر الکترون کوچولوی بامزه سبک Kurzgesagt (ElectronBuddy)
   ============================================================================ */

export interface ElectronBuddyProps {
  x: number;
  y: number;
  radius?: number;
  mood?: 'happy' | 'excited' | 'dizzy' | 'sweat';
  color?: string;
  phaseOffset?: number;
  opacity?: number;
}

export const ElectronBuddy: React.FC<ElectronBuddyProps> = ({
  x,
  y,
  radius = 28,
  mood = 'happy',
  color = KURZGESAGT_COLORS.gold,
  phaseOffset = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const blinkCycle = (frame + Math.round(phaseOffset * 17)) % 92;
  const isBlinking = blinkCycle >= 86 && blinkCycle <= 90;
  const bobY = Math.sin(frame * 0.14 + phaseOffset) * 4;
  const pulse = 1 + Math.sin(frame * 0.18 + phaseOffset) * 0.05;

  const r = radius;
  const eyeOffsetX = r * 0.34;
  const eyeY = -r * 0.06;
  const eyeR = Math.max(2.6, r * 0.14);

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bobY).toFixed(1)})`}
      opacity={opacity}
    >
      {/* هاله دایره‌ای فلت دوپله */}
      <circle
        cx={0}
        cy={0}
        r={r * 1.48 * pulse}
        fill={color}
        opacity={0.18}
      />
      <circle
        cx={0}
        cy={0}
        r={r * 1.2 * pulse}
        fill={color}
        opacity={0.32}
      />

      {/* تاج رعدوبرق کوچک بالای سر الکترون */}
      <path
        d={`M ${-r * 0.1} ${-r * 0.9} L ${r * 0.16} ${-r * 1.42} L ${r * 0.02} ${-r * 1.1} L ${r * 0.28} ${-r * 1.15} L ${-r * 0.06} ${-r * 0.78} Z`}
        fill={KURZGESAGT_COLORS.goldLight}
      />

      {/* بدنه اصلی دایره‌ای */}
      <circle
        cx={0}
        cy={0}
        r={r}
        fill={color}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={Math.max(2.2, r * 0.1)}
      />

      {/* سایه هلالی فلت (Cel-Shade) */}
      <path
        d={`M ${-r * 0.72} ${r * 0.52} A ${r} ${r} 0 0 0 ${r * 0.85} ${-r * 0.3} A ${r * 0.92} ${r * 0.92} 0 0 1 ${-r * 0.72} ${r * 0.52} Z`}
        fill={KURZGESAGT_COLORS.inkDark}
        opacity={0.18}
      />

      {/* درخشش بیضی بالا چپ */}
      <ellipse
        cx={-r * 0.34}
        cy={-r * 0.42}
        rx={r * 0.28}
        ry={r * 0.15}
        transform={`rotate(-28 ${(-r * 0.34).toFixed(1)} ${(-r * 0.42).toFixed(1)})`}
        fill={KURZGESAGT_COLORS.cream}
        opacity={0.68}
      />

      {/* چشم‌ها و حالت چهره */}
      {mood === 'dizzy' ? (
        <g
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.4, r * 0.11)}
          strokeLinecap="round"
        >
          <line
            x1={-eyeOffsetX - eyeR}
            y1={eyeY - eyeR}
            x2={-eyeOffsetX + eyeR}
            y2={eyeY + eyeR}
          />
          <line
            x1={-eyeOffsetX + eyeR}
            y1={eyeY - eyeR}
            x2={-eyeOffsetX - eyeR}
            y2={eyeY + eyeR}
          />
          <line
            x1={eyeOffsetX - eyeR}
            y1={eyeY - eyeR}
            x2={eyeOffsetX + eyeR}
            y2={eyeY + eyeR}
          />
          <line
            x1={eyeOffsetX + eyeR}
            y1={eyeY - eyeR}
            x2={eyeOffsetX - eyeR}
            y2={eyeY + eyeR}
          />
        </g>
      ) : mood === 'excited' ? (
        <g
          fill="none"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.5, r * 0.12)}
          strokeLinecap="round"
        >
          <path
            d={`M ${-eyeOffsetX - eyeR} ${eyeY + eyeR * 0.3} Q ${-eyeOffsetX} ${eyeY - eyeR * 1.1} ${-eyeOffsetX + eyeR} ${eyeY + eyeR * 0.3}`}
          />
          <path
            d={`M ${eyeOffsetX - eyeR} ${eyeY + eyeR * 0.3} Q ${eyeOffsetX} ${eyeY - eyeR * 1.1} ${eyeOffsetX + eyeR} ${eyeY + eyeR * 0.3}`}
          />
        </g>
      ) : isBlinking ? (
        <g
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.4, r * 0.11)}
          strokeLinecap="round"
        >
          <line
            x1={-eyeOffsetX - eyeR}
            y1={eyeY}
            x2={-eyeOffsetX + eyeR}
            y2={eyeY}
          />
          <line
            x1={eyeOffsetX - eyeR}
            y1={eyeY}
            x2={eyeOffsetX + eyeR}
            y2={eyeY}
          />
        </g>
      ) : (
        <g>
          <circle
            cx={-eyeOffsetX}
            cy={eyeY}
            r={eyeR}
            fill={KURZGESAGT_COLORS.inkDark}
          />
          <circle
            cx={eyeOffsetX}
            cy={eyeY}
            r={eyeR}
            fill={KURZGESAGT_COLORS.inkDark}
          />
          <circle
            cx={-eyeOffsetX - eyeR * 0.3}
            cy={eyeY - eyeR * 0.3}
            r={eyeR * 0.36}
            fill={KURZGESAGT_COLORS.cream}
          />
          <circle
            cx={eyeOffsetX - eyeR * 0.3}
            cy={eyeY - eyeR * 0.3}
            r={eyeR * 0.36}
            fill={KURZGESAGT_COLORS.cream}
          />
        </g>
      )}

      {/* گونه‌های صورتی */}
      <circle
        cx={-eyeOffsetX - eyeR * 0.6}
        cy={eyeY + eyeR * 1.45}
        r={eyeR * 0.72}
        fill={KURZGESAGT_COLORS.coral}
        opacity={0.48}
      />
      <circle
        cx={eyeOffsetX + eyeR * 0.6}
        cy={eyeY + eyeR * 1.45}
        r={eyeR * 0.72}
        fill={KURZGESAGT_COLORS.coral}
        opacity={0.48}
      />

      {/* دهان */}
      {mood === 'sweat' || mood === 'dizzy' ? (
        <path
          d={`M ${-r * 0.22} ${r * 0.38} Q 0 ${r * 0.22} ${r * 0.22} ${r * 0.38}`}
          fill="none"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.2, r * 0.1)}
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${-r * 0.22} ${r * 0.24} Q 0 ${r * 0.48} ${r * 0.22} ${r * 0.24}`}
          fill="none"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.2, r * 0.1)}
          strokeLinecap="round"
        />
      )}

      {/* قطره عرق کمیک در حالت گرما */}
      {mood === 'sweat' ? (
        <path
          d={`M ${r * 0.78} ${-r * 0.62} C ${r * 0.98} ${-r * 0.3} ${r * 0.94} ${-r * 0.1} ${r * 0.78} ${-r * 0.1} C ${r * 0.62} ${-r * 0.1} ${r * 0.58} ${-r * 0.3} ${r * 0.78} ${-r * 0.62} Z`}
          fill={KURZGESAGT_COLORS.turquoiseLight}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={1.8}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۲. کاراکتر باتری بامزه و گویا سبک Kurzgesagt (BatteryMascot)
   با مایع شارژ متحرک، چشم‌های پلک‌زن، حالت داغ شدن و قفل مگ‌سیف
   ============================================================================ */

export interface BatteryMascotProps {
  x: number;
  y: number;
  scale?: number;
  /** سطح شارژ از 0 تا 1 */
  level?: number;
  mood?: 'charging' | 'happy' | 'overheat' | 'locked';
  showPercent?: boolean;
  opacity?: number;
}

export const BatteryMascot: React.FC<BatteryMascotProps> = ({
  x,
  y,
  scale = 1,
  level = 0.68,
  mood = 'charging',
  showPercent = true,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const clampedLevel = clamp(level, 0.08, 1);
  const w = 136;
  const h = 196;
  const innerPad = 14;
  const innerW = w - innerPad * 2;
  const innerH = h - innerPad * 2;
  const fillH = innerH * clampedLevel;
  const fillTopY = h / 2 - innerPad - fillH;

  const isOverheat = mood === 'overheat';
  const liquidColor = isOverheat
    ? KURZGESAGT_COLORS.coral
    : mood === 'locked'
      ? KURZGESAGT_COLORS.mint
      : KURZGESAGT_COLORS.turquoise;
  const liquidHighlight = isOverheat
    ? KURZGESAGT_COLORS.coralLight
    : mood === 'locked'
      ? KURZGESAGT_COLORS.mintLight
      : KURZGESAGT_COLORS.turquoiseLight;

  const wobbleX = isOverheat ? Math.sin(frame * 0.65) * 3.5 : 0;
  const bobY = Math.sin(frame * 0.11) * (isOverheat ? 2 : 5);
  const waveShift = Math.sin(frame * 0.18) * 6;
  const blink = frame % 104 >= 98;
  const pct = Math.round(clampedLevel * 100);

  return (
    <g
      transform={`translate(${(x + wobbleX).toFixed(1)} ${(y + bobY).toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      {/* سایه فلت زیر باتری */}
      <ellipse
        cx={0}
        cy={h / 2 + 20}
        rx={62}
        ry={13}
        fill={KURZGESAGT_COLORS.plateShadow}
        opacity={0.72}
      />

      {/* هاله پشتی باتری */}
      <circle
        cx={0}
        cy={0}
        r={118}
        fill={liquidColor}
        opacity={isOverheat ? 0.18 : 0.13}
      />

      {/* سرپوش فلزی بالای باتری */}
      <rect
        x={-28}
        y={-h / 2 - 20}
        width={56}
        height={24}
        rx={10}
        fill={KURZGESAGT_COLORS.magnetSilver}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={4}
      />
      <rect
        x={-18}
        y={-h / 2 - 16}
        width={18}
        height={12}
        rx={5}
        fill={KURZGESAGT_COLORS.cream}
        opacity={0.65}
      />

      {/* بدنه اصلی باتری */}
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={28}
        fill={KURZGESAGT_COLORS.phoneBody}
        stroke={isOverheat ? KURZGESAGT_COLORS.coral : KURZGESAGT_COLORS.phoneRim}
        strokeWidth={5}
      />
      {/* محفظه داخلی تاریک */}
      <rect
        x={-innerW / 2}
        y={-innerH / 2}
        width={innerW}
        height={innerH}
        rx={18}
        fill={KURZGESAGT_COLORS.plateBg}
      />

      {/* مایع انرژی متحرک درون باتری */}
      <g>
        <rect
          x={-innerW / 2 + 2}
          y={fillTopY + 8}
          width={innerW - 4}
          height={Math.max(12, fillH - 8)}
          rx={14}
          fill={liquidColor}
        />
        {/* موج سطح بالای مایع */}
        <path
          d={`M ${-innerW / 2 + 2} ${fillTopY + 12} Q ${-innerW * 0.2} ${fillTopY + 4 + waveShift * 0.45} 0 ${fillTopY + 11} T ${innerW / 2 - 2} ${fillTopY + 12} L ${innerW / 2 - 2} ${fillTopY + 28} L ${-innerW / 2 + 2} ${fillTopY + 28} Z`}
          fill={liquidHighlight}
          opacity={0.85}
        />
        {/* حباب‌های کوچک شارژ */}
        {[0, 1, 2].map((b) => {
          const bT = ((frame * 0.025 + b * 0.34) % 1);
          const bx = (b - 1) * 26 + Math.sin(frame * 0.1 + b) * 5;
          const by = lerp(h / 2 - 24, fillTopY + 20, bT);
          return fillH > 46 ? (
            <circle
              key={b}
              cx={bx}
              cy={by}
              r={4.2}
              fill={KURZGESAGT_COLORS.cream}
              opacity={(1 - bT) * 0.65}
            />
          ) : null;
        })}
      </g>

      {/* انعکاس شیشه‌ای فلت سمت چپ */}
      <rect
        x={-w / 2 + 12}
        y={-h / 2 + 18}
        width={12}
        height={h - 46}
        rx={6}
        fill={KURZGESAGT_COLORS.cream}
        opacity={0.14}
      />

      {/* چهره بامزه کاراکتر باتری */}
      <g transform="translate(0 -6)">
        {isOverheat ? (
          <>
            {/* چشم‌های مضطرب (><) در گرما */}
            <path
              d="M -32 -12 L -16 -4 L -32 4"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 32 -12 L 16 -4 L 32 4"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* دهان موج‌دار نگران */}
            <path
              d="M -18 22 Q -9 14 0 22 T 18 22"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {/* قطره عرق */}
            <path
              d="M 48 -42 C 60 -24 58 -12 48 -12 C 38 -12 36 -24 48 -42 Z"
              fill={KURZGESAGT_COLORS.turquoiseLight}
              stroke={KURZGESAGT_COLORS.inkDark}
              strokeWidth={2.5}
            />
          </>
        ) : mood === 'happy' || mood === 'locked' ? (
          <>
            {/* چشم‌های خوشحال ^ ^ */}
            <path
              d="M -34 -2 Q -22 -18 -10 -2"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={5.2}
              strokeLinecap="round"
            />
            <path
              d="M 10 -2 Q 22 -18 34 -2"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={5.2}
              strokeLinecap="round"
            />
            {/* لبخند پرانرژی */}
            <path
              d="M -18 14 Q 0 34 18 14"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={5}
              strokeLinecap="round"
            />
            {/* گونه‌های بامزه */}
            <circle cx={-34} cy={12} r={7} fill={KURZGESAGT_COLORS.coralLight} opacity={0.65} />
            <circle cx={34} cy={12} r={7} fill={KURZGESAGT_COLORS.coralLight} opacity={0.65} />
          </>
        ) : (
          <>
            {/* چشم‌های گرد پلک‌زن در حال شارژ */}
            {blink ? (
              <>
                <line x1={-32} y1={-6} x2={-14} y2={-6} stroke={KURZGESAGT_COLORS.cream} strokeWidth={5} strokeLinecap="round" />
                <line x1={14} y1={-6} x2={32} y2={-6} stroke={KURZGESAGT_COLORS.cream} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={-23} cy={-6} r={9} fill={KURZGESAGT_COLORS.cream} />
                <circle cx={23} cy={-6} r={9} fill={KURZGESAGT_COLORS.cream} />
                <circle cx={-21} cy={-7} r={4.4} fill={KURZGESAGT_COLORS.inkDark} />
                <circle cx={25} cy={-7} r={4.4} fill={KURZGESAGT_COLORS.inkDark} />
              </>
            )}
            <path
              d="M -14 14 Q 0 28 14 14"
              fill="none"
              stroke={KURZGESAGT_COLORS.cream}
              strokeWidth={4.6}
              strokeLinecap="round"
            />
          </>
        )}
      </g>

      {/* نشان صاعقه طلایی یا درصد شارژ در پایین باتری */}
      {showPercent ? (
        <g transform="translate(0 62)">
          <rect
            x={-44}
            y={-18}
            width={88}
            height={34}
            rx={12}
            fill={KURZGESAGT_COLORS.plateBg}
            stroke={liquidHighlight}
            strokeWidth={2.4}
          />
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fill={KURZGESAGT_COLORS.textPrimary}
            fontSize={22}
            fontWeight={900}
            fontFamily="Vazirmatn, sans-serif"
          >
            {toPersianDigits(`${pct}٪`)}
          </text>
        </g>
      ) : null}

      {/* ستاره‌های درخشان در حالت قفل مگ‌سیف */}
      {mood === 'locked' ? (
        <g>
          {[
            { dx: -82, dy: -66, s: 12 },
            { dx: 84, dy: -52, s: 14 },
            { dx: 76, dy: 52, s: 10 },
          ].map((st, idx) => {
            const p = 0.65 + 0.35 * Math.sin(frame * 0.22 + idx * 1.8);
            const sz = st.s * p;
            return (
              <path
                key={idx}
                d={`M ${st.dx} ${st.dy - sz} Q ${st.dx} ${st.dy} ${st.dx + sz} ${st.dy} Q ${st.dx} ${st.dy} ${st.dx} ${st.dy + sz} Q ${st.dx} ${st.dy} ${st.dx - sz} ${st.dy} Q ${st.dx} ${st.dy} ${st.dx} ${st.dy - sz} Z`}
                fill={KURZGESAGT_COLORS.goldLight}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۳. اردکِ فلت-وکتور امضادار سبک Kurzgesagt (KurzgesagtDuck)
   شناور روی موج‌های استخر آب در سکانس ۳ برای تشبیه لرزش میدان مغناطیسی
   ============================================================================ */

export interface KurzgesagtDuckProps {
  x: number;
  y: number;
  scale?: number;
  /** جهت نگاه: 1 به راست، -1 به چپ */
  facing?: 1 | -1;
  /** رنگ بدنه اردک */
  bodyColor?: string;
  wingColor?: string;
  /** فاز بالا و پایین رفتن روی موج آب */
  wavePhase?: number;
  opacity?: number;
}

export const KurzgesagtDuck: React.FC<KurzgesagtDuckProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  bodyColor = KURZGESAGT_COLORS.gold,
  wingColor = KURZGESAGT_COLORS.copperMain,
  wavePhase = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) {
    return null;
  }

  const bobY = Math.sin(wavePhase) * 11;
  const tiltDeg = Math.cos(wavePhase) * 8 * facing;
  const blink = (frame + Math.round(Math.abs(x))) % 110 >= 104;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bobY).toFixed(1)}) rotate(${tiltDeg.toFixed(2)}) scale(${(scale * facing).toFixed(3)} ${scale.toFixed(3)})`}
      opacity={opacity}
    >
      {/* حلقه موج کوچک دور بدن اردک روی آب */}
      <ellipse
        cx={0}
        cy={26}
        rx={46 + Math.sin(wavePhase) * 5}
        ry={12}
        fill="none"
        stroke={KURZGESAGT_COLORS.waterHighlight}
        strokeWidth={3.5}
        opacity={0.78}
      />

      {/* بدنه بیضی فلت اردک */}
      <path
        d="M -36 10 C -36 -10 -12 -14 10 -12 C 30 -10 42 4 38 18 C 34 28 -26 28 -36 18 Z"
        fill={bodyColor}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* دم کوچک فلت */}
      <path
        d="M -32 8 L -46 -4 L -26 -2 Z"
        fill={wingColor}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* بال دوپله (Cel-Shaded) */}
      <path
        d="M -14 2 C 4 -2 18 4 14 16 C 6 22 -14 18 -14 2 Z"
        fill={wingColor}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={2.8}
      />

      {/* سر گرد Kurzgesagt */}
      <circle
        cx={22}
        cy={-22}
        r={22}
        fill={bodyColor}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.5}
      />

      {/* کاکل ریز بالای سر */}
      <path
        d="M 18 -42 C 14 -52 24 -52 24 -42 C 28 -48 34 -44 27 -38"
        fill={wingColor}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={2.6}
        strokeLinecap="round"
      />

      {/* نوک نارنجی بامزه */}
      <path
        d="M 40 -26 L 56 -20 L 40 -14 Z"
        fill={KURZGESAGT_COLORS.coral}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* چشم گرد پلک‌زن */}
      {blink ? (
        <line
          x1={24}
          y1={-24}
          x2={34}
          y2={-24}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx={29} cy={-24} r={5.4} fill={KURZGESAGT_COLORS.inkDark} />
          <circle cx={27.5} cy={-26} r={2} fill={KURZGESAGT_COLORS.cream} />
        </>
      )}

      {/* گونه صورتی */}
      <circle cx={22} cy={-14} r={4.2} fill={KURZGESAGT_COLORS.coral} opacity={0.55} />
    </g>
  );
};
