import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp, withAlpha } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   ۱. کاراکتر بامزه یون و مولکول آب سبک Kurzgesagt (IonBuddy)
   ============================================================================ */

export type IonKind = 'plus' | 'minus' | 'h2o';
export type IonMood = 'happy' | 'excited' | 'surprised' | 'sleepy';

export interface IonBuddyProps {
  x: number;
  y: number;
  kind: IonKind;
  mood?: IonMood;
  radius?: number;
  blinkOffset?: number;
  scale?: number;
  rotation?: number;
  showChargeBadge?: boolean;
}

export const IonBuddy: React.FC<IonBuddyProps> = ({
  x,
  y,
  kind,
  mood = 'happy',
  radius = 34,
  blinkOffset = 0,
  scale = 1,
  rotation = 0,
  showChargeBadge = true,
}) => {
  const frame = useCurrentFrame();

  // پلک زدن طبیعی هر ~۷۸ فریم
  const blinkCycle = (frame + blinkOffset) % 78;
  const isBlinking = mood !== 'surprised' && blinkCycle >= 72 && blinkCycle <= 76;

  // تنفس و شناوری بسیار لطیف
  const bobY = Math.sin((frame + blinkOffset) * 0.11) * 4.5;
  const squash = 1 + Math.sin((frame + blinkOffset) * 0.11) * 0.035;

  const palette =
    kind === 'plus'
      ? {
          main: KURZGESAGT_COLORS.gold,
          light: KURZGESAGT_COLORS.goldLight,
          dark: KURZGESAGT_COLORS.goldDark,
          cheek: '#FF7B54',
          halo: KURZGESAGT_COLORS.gold,
        }
      : kind === 'minus'
        ? {
            main: KURZGESAGT_COLORS.coral,
            light: KURZGESAGT_COLORS.coralLight,
            dark: KURZGESAGT_COLORS.coralDark,
            cheek: '#FF9BB0',
            halo: KURZGESAGT_COLORS.coral,
          }
        : {
            main: KURZGESAGT_COLORS.turquoise,
            light: KURZGESAGT_COLORS.turquoiseLight,
            dark: KURZGESAGT_COLORS.turquoiseDark,
            cheek: '#7CFBF0',
            halo: KURZGESAGT_COLORS.turquoise,
          };

  const r = radius;
  const eyeOffsetX = r * 0.3;
  const eyeY = -r * 0.06;
  const eyeR = Math.max(3.6, r * 0.145);

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bobY).toFixed(1)}) rotate(${rotation.toFixed(
        1
      )}) scale(${(scale * squash).toFixed(3)} ${(scale / squash).toFixed(3)})`}
    >
      {/* هاله نوری فلت پشت کاراکتر */}
      <circle cx={0} cy={0} r={r * 1.48} fill={withAlpha(palette.halo, 0.16)} />
      <circle cx={0} cy={0} r={r * 1.2} fill={withAlpha(palette.halo, 0.22)} />

      {/* گوش‌های اتم هیدروژن برای مولکول H2O */}
      {kind === 'h2o' ? (
        <g>
          <circle
            cx={-r * 0.84}
            cy={-r * 0.62}
            r={r * 0.44}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
          <circle
            cx={-r * 0.84}
            cy={-r * 0.62}
            r={r * 0.44}
            fill="none"
            stroke={KURZGESAGT_COLORS.turquoiseDark}
            strokeWidth={2.5}
          />
          <circle cx={-r * 0.94} cy={-r * 0.72} r={r * 0.13} fill="#FFFFFF" opacity={0.85} />

          <circle
            cx={r * 0.84}
            cy={-r * 0.62}
            r={r * 0.44}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
          <circle
            cx={r * 0.84}
            cy={-r * 0.62}
            r={r * 0.44}
            fill="none"
            stroke={KURZGESAGT_COLORS.turquoiseDark}
            strokeWidth={2.5}
          />
          <circle cx={r * 0.74} cy={-r * 0.72} r={r * 0.13} fill="#FFFFFF" opacity={0.85} />
        </g>
      ) : null}

      {/* بدنه اصلی کروی با سایه‌زنی دوپله (Cel-Shading) */}
      <circle cx={0} cy={0} r={r} fill={palette.main} />
      {/* سایه هلالی پایین-راست */}
      <path
        d={`M ${(-r * 0.72).toFixed(1)} ${(r * 0.68).toFixed(1)} A ${r} ${r} 0 0 0 ${(
          r * 0.72
        ).toFixed(1)} ${(-r * 0.68).toFixed(1)} A ${(r * 1.15).toFixed(1)} ${(
          r * 1.15
        ).toFixed(1)} 0 0 1 ${(-r * 0.72).toFixed(1)} ${(r * 0.68).toFixed(1)} Z`}
        fill={palette.dark}
        opacity={0.55}
      />
      {/* برق فلت بالا-چپ */}
      <ellipse
        cx={-r * 0.34}
        cy={-r * 0.44}
        rx={r * 0.28}
        ry={r * 0.15}
        transform={`rotate(-28 ${(-r * 0.34).toFixed(1)} ${(-r * 0.44).toFixed(1)})`}
        fill={palette.light}
        opacity={0.9}
      />

      {/* گونه‌های بامزه */}
      <ellipse
        cx={-r * 0.48}
        cy={r * 0.16}
        rx={r * 0.14}
        ry={r * 0.08}
        fill={palette.cheek}
        opacity={0.48}
      />
      <ellipse
        cx={r * 0.48}
        cy={r * 0.16}
        rx={r * 0.14}
        ry={r * 0.08}
        fill={palette.cheek}
        opacity={0.48}
      />

      {/* چشم‌های سبک Kurzgesagt */}
      {isBlinking || mood === 'sleepy' ? (
        <g
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.6, r * 0.095)}
          strokeLinecap="round"
          fill="none"
        >
          <path
            d={`M ${(-eyeOffsetX - eyeR).toFixed(1)} ${eyeY.toFixed(1)} Q ${(-eyeOffsetX).toFixed(
              1
            )} ${(eyeY + eyeR * 0.7).toFixed(1)} ${(-eyeOffsetX + eyeR).toFixed(1)} ${eyeY.toFixed(
              1
            )}`}
          />
          <path
            d={`M ${(eyeOffsetX - eyeR).toFixed(1)} ${eyeY.toFixed(1)} Q ${eyeOffsetX.toFixed(
              1
            )} ${(eyeY + eyeR * 0.7).toFixed(1)} ${(eyeOffsetX + eyeR).toFixed(1)} ${eyeY.toFixed(
              1
            )}`}
          />
        </g>
      ) : (
        <g>
          {/* چشم چپ */}
          <circle
            cx={-eyeOffsetX}
            cy={eyeY}
            r={mood === 'surprised' ? eyeR * 1.28 : eyeR}
            fill={KURZGESAGT_COLORS.inkDark}
          />
          <circle
            cx={-eyeOffsetX - eyeR * 0.32}
            cy={eyeY - eyeR * 0.32}
            r={eyeR * 0.38}
            fill="#FFFFFF"
          />
          {/* چشم راست */}
          <circle
            cx={eyeOffsetX}
            cy={eyeY}
            r={mood === 'surprised' ? eyeR * 1.28 : eyeR}
            fill={KURZGESAGT_COLORS.inkDark}
          />
          <circle
            cx={eyeOffsetX - eyeR * 0.32}
            cy={eyeY - eyeR * 0.32}
            r={eyeR * 0.38}
            fill="#FFFFFF"
          />
        </g>
      )}

      {/* دهان متناسب با حالت کاراکتر */}
      {mood === 'surprised' ? (
        <ellipse
          cx={0}
          cy={r * 0.28}
          rx={r * 0.14}
          ry={r * 0.19}
          fill={KURZGESAGT_COLORS.inkDark}
        />
      ) : mood === 'excited' ? (
        <path
          d={`M ${(-r * 0.24).toFixed(1)} ${(r * 0.18).toFixed(1)} Q 0 ${(r * 0.56).toFixed(
            1
          )} ${(r * 0.24).toFixed(1)} ${(r * 0.18).toFixed(1)} Z`}
          fill={KURZGESAGT_COLORS.inkDark}
        />
      ) : mood === 'sleepy' ? (
        <line
          x1={-r * 0.14}
          y1={r * 0.26}
          x2={r * 0.14}
          y2={r * 0.26}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.4, r * 0.08)}
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${(-r * 0.2).toFixed(1)} ${(r * 0.2).toFixed(1)} Q 0 ${(r * 0.42).toFixed(
            1
          )} ${(r * 0.2).toFixed(1)} ${(r * 0.2).toFixed(1)}`}
          fill="none"
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={Math.max(2.6, r * 0.09)}
          strokeLinecap="round"
        />
      )}

      {/* نشان بار الکتریکی (+ یا −) روی کلاهک بالایی یون */}
      {showChargeBadge && kind !== 'h2o' ? (
        <g transform={`translate(${(r * 0.72).toFixed(1)} ${(-r * 0.74).toFixed(1)})`}>
          <circle
            cx={0}
            cy={0}
            r={r * 0.38}
            fill={KURZGESAGT_COLORS.inkDark}
            stroke={palette.light}
            strokeWidth={2.5}
          />
          <line
            x1={-r * 0.17}
            y1={0}
            x2={r * 0.17}
            y2={0}
            stroke="#FFFFFF"
            strokeWidth={Math.max(2.6, r * 0.1)}
            strokeLinecap="round"
          />
          {kind === 'plus' ? (
            <line
              x1={0}
              y1={-r * 0.17}
              x2={0}
              y2={r * 0.17}
              stroke="#FFFFFF"
              strokeWidth={Math.max(2.6, r * 0.1)}
              strokeLinecap="round"
            />
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۲. کاراکتر تراشه کنترلر بامزه با حالات چهره پویا (ChipMascot)
   ============================================================================ */

export type ChipMood = 'idle' | 'scan' | 'happy' | 'panic';

export interface ChipMascotProps {
  x: number;
  y: number;
  scale?: number;
  mood?: ChipMood;
  /** شدت درخشش پین‌های طلایی هنگام دریافت سیگنال */
  signalEnergy?: number;
  /** متن نمایشی مختصات در حالت قفل دقیق */
  badgeLabel?: string;
}

export const ChipMascot: React.FC<ChipMascotProps> = ({
  x,
  y,
  scale = 1,
  mood = 'scan',
  signalEnergy = 0.6,
  badgeLabel,
}) => {
  const frame = useCurrentFrame();

  // لرزش کمیک در حالت دستپاچگی (panic)
  const panicShakeX = mood === 'panic' ? Math.sin(frame * 1.45) * 6.5 : 0;
  const panicShakeY = mood === 'panic' ? Math.cos(frame * 1.75) * 4.5 : 0;
  const panicTilt = mood === 'panic' ? Math.sin(frame * 0.95) * 4.5 : 0;

  const hoverY = mood === 'panic' ? 0 : Math.sin(frame * 0.09) * 5;
  const scanEyeX = mood === 'scan' ? Math.sin(frame * 0.14) * 10 : 0;
  const sirenFlash = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.55));
  const spiralAngle = (frame * 16) % 360;
  const sweatDropY = lerp(-8, 22, (frame % 26) / 26);

  const pinOffsets = [-64, -32, 0, 32, 64];
  const visorColor =
    mood === 'panic'
      ? '#2C0D26'
      : mood === 'happy'
        ? '#0A2E2B'
        : '#0C143D';
  const rimAccent =
    mood === 'panic'
      ? KURZGESAGT_COLORS.coral
      : mood === 'happy'
        ? KURZGESAGT_COLORS.mint
        : KURZGESAGT_COLORS.turquoise;

  const blinkCycle = frame % 90;
  const isBlinking = mood === 'idle' && blinkCycle >= 84 && blinkCycle <= 88;

  return (
    <g
      transform={`translate(${(x + panicShakeX).toFixed(1)} ${(
        y +
        hoverY +
        panicShakeY
      ).toFixed(1)}) rotate(${panicTilt.toFixed(1)}) scale(${scale.toFixed(3)})`}
    >
      {/* هاله نوری پشت تراشه */}
      <circle
        cx={0}
        cy={0}
        r={154}
        fill={withAlpha(rimAccent, clamp(0.1 + signalEnergy * 0.12, 0.08, 0.26))}
      />

      {/* چراغ آژیر مرجانی روی سر تراشه در حالت دستپاچگی */}
      {mood === 'panic' ? (
        <g transform="translate(0 -116)">
          <circle
            cx={0}
            cy={-10}
            r={44 * (0.85 + sirenFlash * 0.35)}
            fill={withAlpha(KURZGESAGT_COLORS.coral, 0.32 * sirenFlash)}
          />
          <rect
            x={-24}
            y={-4}
            width={48}
            height={14}
            rx={5}
            fill={KURZGESAGT_COLORS.phoneRim}
          />
          <path
            d="M -18 -4 C -18 -30 18 -30 18 -4 Z"
            fill={KURZGESAGT_COLORS.coral}
          />
          <ellipse
            cx={-5}
            cy={-16}
            rx={5}
            ry={8}
            fill={KURZGESAGT_COLORS.coralLight}
            opacity={0.9}
          />
        </g>
      ) : null}

      {/* پین‌های طلایی در هر ۴ سمت تراشه */}
      {pinOffsets.map((offset, idx) => {
        const pulse =
          0.65 + 0.35 * Math.sin(frame * 0.25 + idx * 0.9);
        const pinColor =
          signalEnergy > 0.3 && pulse > 0.82
            ? KURZGESAGT_COLORS.goldLight
            : KURZGESAGT_COLORS.gold;
        return (
          <g key={`pins-${offset}`}>
            {/* چپ */}
            <rect
              x={-124}
              y={offset - 6}
              width={30}
              height={12}
              rx={5}
              fill={pinColor}
            />
            <rect
              x={-124}
              y={offset + 1}
              width={30}
              height={5}
              rx={2.5}
              fill={KURZGESAGT_COLORS.goldDark}
              opacity={0.55}
            />
            {/* راست */}
            <rect
              x={94}
              y={offset - 6}
              width={30}
              height={12}
              rx={5}
              fill={pinColor}
            />
            <rect
              x={94}
              y={offset + 1}
              width={30}
              height={5}
              rx={2.5}
              fill={KURZGESAGT_COLORS.goldDark}
              opacity={0.55}
            />
            {/* بالا */}
            <rect
              x={offset - 6}
              y={-120}
              width={12}
              height={26}
              rx={5}
              fill={pinColor}
            />
            {/* پایین */}
            <rect
              x={offset - 6}
              y={94}
              width={12}
              height={26}
              rx={5}
              fill={pinColor}
            />
          </g>
        );
      })}

      {/* سایه زیر بدنه */}
      <rect
        x={-96}
        y={-86}
        width={192}
        height={192}
        rx={34}
        fill={KURZGESAGT_COLORS.phoneBodyDark}
      />

      {/* بدنه اصلی مکعبی گرد تراشه */}
      <rect
        x={-96}
        y={-96}
        width={192}
        height={192}
        rx={34}
        fill={KURZGESAGT_COLORS.phoneBody}
        stroke={rimAccent}
        strokeWidth={6}
      />

      {/* نوار نور بالای بدنه (Cel Bevel) */}
      <path
        d="M -68 -90 H 68 C 80 -90 90 -80 90 -68 V -58 C 90 -72 80 -78 66 -78 H -66 C -80 -78 -90 -72 -90 -58 V -68 C -90 -80 -80 -90 -68 -90 Z"
        fill={KURZGESAGT_COLORS.phoneRim}
        opacity={0.65}
      />

      {/* نمایشگر چهره وسط تراشه */}
      <rect
        x={-72}
        y={-64}
        width={144}
        height={128}
        rx={22}
        fill={visorColor}
        stroke={withAlpha(rimAccent, 0.55)}
        strokeWidth={3.5}
      />

      {/* انعکاس شیشه‌ای اریب روی صورت تراشه */}
      <path
        d="M -56 -58 L -18 -58 L -66 28 L -66 -44 C -66 -52 -62 -58 -56 -58 Z"
        fill="#FFFFFF"
        opacity={0.07}
      />

      {/* حالت چهره تراشه */}
      {mood === 'happy' ? (
        <g>
          {/* چشم‌های خوشحال ^ ^ */}
          <path
            d="M -46 -6 Q -30 -28 -14 -6"
            fill="none"
            stroke={KURZGESAGT_COLORS.mint}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d="M 14 -6 Q 30 -28 46 -6"
            fill="none"
            stroke={KURZGESAGT_COLORS.mint}
            strokeWidth={8}
            strokeLinecap="round"
          />
          {/* گونه‌های شاد */}
          <ellipse cx={-48} cy={12} rx={10} ry={6} fill={KURZGESAGT_COLORS.mint} opacity={0.35} />
          <ellipse cx={48} cy={12} rx={10} ry={6} fill={KURZGESAGT_COLORS.mint} opacity={0.35} />
          {/* لبخند عریض */}
          <path
            d="M -24 18 Q 0 46 24 18 Z"
            fill={KURZGESAGT_COLORS.mint}
          />
        </g>
      ) : mood === 'panic' ? (
        <g>
          {/* چشم چپ چرخان/گیج */}
          <g transform={`translate(-30 -10) rotate(${spiralAngle})`}>
            <circle cx={0} cy={0} r={19} fill="#FFFFFF" />
            <circle cx={5} cy={-4} r={7.5} fill={KURZGESAGT_COLORS.inkDark} />
            <circle cx={-5} cy={5} r={3.2} fill={KURZGESAGT_COLORS.coral} />
          </g>
          {/* چشم راست با اندازه نامتقارن برای حس استرس کمیک */}
          <g transform={`translate(30 -10) rotate(${-spiralAngle * 1.2})`}>
            <circle cx={0} cy={0} r={15} fill="#FFFFFF" />
            <circle cx={-4} cy={4} r={6.5} fill={KURZGESAGT_COLORS.inkDark} />
            <circle cx={4} cy={-4} r={3} fill={KURZGESAGT_COLORS.coral} />
          </g>
          {/* ابروهای مضطرب */}
          <line
            x1={-48}
            y1={-34}
            x2={-16}
            y2={-24}
            stroke={KURZGESAGT_COLORS.coralLight}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <line
            x1={48}
            y1={-34}
            x2={16}
            y2={-24}
            stroke={KURZGESAGT_COLORS.coralLight}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          {/* دهان زیگزاگی مضطرب */}
          <path
            d="M -32 30 L -20 20 L -8 32 L 4 20 L 16 32 L 30 22"
            fill="none"
            stroke={KURZGESAGT_COLORS.coral}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* قطره عرق آبی در حال چکیدن */}
          <path
            d={`M 58 ${(sweatDropY - 12).toFixed(1)} C 64 ${(sweatDropY - 2).toFixed(
              1
            )} 68 ${(sweatDropY + 4).toFixed(1)} 58 ${(sweatDropY + 12).toFixed(
              1
            )} C 48 ${(sweatDropY + 4).toFixed(1)} 52 ${(sweatDropY - 2).toFixed(
              1
            )} 58 ${(sweatDropY - 12).toFixed(1)} Z`}
            fill={KURZGESAGT_COLORS.turquoiseLight}
          />
        </g>
      ) : (
        <g transform={`translate(${scanEyeX.toFixed(1)} 0)`}>
          {isBlinking ? (
            <g stroke={KURZGESAGT_COLORS.turquoise} strokeWidth={7} strokeLinecap="round">
              <line x1={-42} y1={-8} x2={-18} y2={-8} />
              <line x1={18} y1={-8} x2={42} y2={-8} />
            </g>
          ) : (
            <g>
              <circle cx={-30} cy={-8} r={14} fill={KURZGESAGT_COLORS.turquoise} />
              <circle cx={-35} cy={-13} r={5} fill="#FFFFFF" />
              <circle cx={30} cy={-8} r={14} fill={KURZGESAGT_COLORS.turquoise} />
              <circle cx={25} cy={-13} r={5} fill="#FFFFFF" />
            </g>
          )}
          <path
            d="M -16 24 Q 0 36 16 24"
            fill="none"
            stroke={KURZGESAGT_COLORS.turquoiseLight}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* برچسب مختصات یا نشان موفقیت روی گوشه تراشه */}
      {badgeLabel ? (
        <g transform="translate(88 -88)">
          <rect
            x={-54}
            y={-22}
            width={108}
            height={44}
            rx={22}
            fill={KURZGESAGT_COLORS.mint}
            stroke={KURZGESAGT_COLORS.inkDark}
            strokeWidth={4}
          />
          <text
            x={0}
            y={7}
            textAnchor="middle"
            fill={KURZGESAGT_COLORS.inkDark}
            fontSize={22}
            fontWeight={900}
            fontFamily="Vazirmatn, sans-serif"
          >
            {badgeLabel}
          </text>
        </g>
      ) : null}
    </g>
  );
};
