import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
} from '../../engine';
import { SCRIPT, TIMING, TYPOGRAPHY } from './constants';
import { KURZGESAGT_BATTERY_COLORS } from './kurzgesagtTheme';
import { GoldenSanctuaryEnvironment } from './props/KurzgesagtBatteryEnvironments';
import {
  KurzgesagtBatteryCell,
  KurzgesagtHealthShield,
  KurzgesagtIonBuddy,
} from './props/KurzgesagtBatteryProps';
import {
  KurzgesagtBottomPlate,
  KurzgesagtTitleBanner,
} from './props/KurzgesagtTypography';

const SHIELD_FRAME = 72;
const BENEFIT_1_FRAME = 90;
const BENEFIT_2_FRAME = 132;
const CTA_CARD_FRAME = 210;
const DURATION = TIMING.scene6Outro.duration;

const BenefitSvgRow: React.FC<{
  x: number;
  y: number;
  text: string;
  accentColor: string;
  enterFrame: number;
}> = ({ x, y, text, accentColor, enterFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const pop = spring({
    frame: frame - enterFrame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const dx = lerp(38, 0, pop);
  const op = clamp(pop * 1.6, 0, 1);

  return (
    <g
      transform={`translate(${(x + dx).toFixed(1)} ${y})`}
      opacity={op}
    >
      <rect
        x={-200}
        y={-32}
        width={400}
        height={66}
        rx={20}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        transform="translate(0 7)"
      />
      <rect
        x={-200}
        y={-32}
        width={400}
        height={66}
        rx={20}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={accentColor}
        strokeWidth={3.5}
      />
      {/* دایره تیک سمت راست */}
      <circle cx={162} cy={1} r={19} fill={accentColor} />
      <path
        d="M 154 1 L 160 8 L 171 -6"
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={130}
        y={10}
        textAnchor="end"
        fill={KURZGESAGT_BATTERY_COLORS.textPrimary}
        fontSize={27}
        fontWeight={900}
        fontFamily="Vazirmatn, sans-serif"
      >
        {text}
      </text>
    </g>
  );
};

export const Scene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envOpacity = sceneEnvelope(frame, DURATION, 10, 6);

  // ۱. صعود نرم شارژ باتری و قفل شدن روی نقطه طلایی ۸۰٪
  const percentage = interpolate(frame, [4, SHIELD_FRAME], [52, 80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const batteryPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const shieldPop = spring({
    frame: Math.max(0, frame - SHIELD_FRAME),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const shieldCheckP = interpolate(
    frame,
    [SHIELD_FRAME + 6, SHIELD_FRAME + 28],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  // گزینه‌های تعاملی کامنت هماهنگ با ترتیب جمله نریشن
  const option100Pop = spring({
    frame: Math.max(0, frame - (CTA_CARD_FRAME + 28)),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const option80Pop = spring({
    frame: Math.max(0, frame - (CTA_CARD_FRAME + 62)),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const option80Pulse =
    frame > CTA_CARD_FRAME + 85
      ? 1 + Math.sin((frame - (CTA_CARD_FRAME + 85)) * 0.16) * 0.035
      : 1;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={SCRIPT.outroBadge}
        text="اگه عجله داری، همون *۸۰ درصد* برات کافیه"
        accentColor={KURZGESAGT_BATTERY_COLORS.textGold}
        fontSize={46}
        startFrame={2}
      />

      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.97, panX: 0, panY: 8 },
          { frame: SHIELD_FRAME, zoom: 1.03, panX: 0, panY: -6 },
          { frame: CTA_CARD_FRAME, zoom: 0.99, panX: 0, panY: -16 },
          { frame: DURATION, zoom: 1.02, panX: 0, panY: -12 },
        ]}
        impacts={[{ frame: SHIELD_FRAME, intensity: 10, duration: 14 }]}
        handheld={0.18}
        handheldSeed={66}
      >
        <svg
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {/* محیط پرتوهای کیهانی قانون طلایی ۸۰٪ */}
          <GoldenSanctuaryEnvironment />

          {/* موج جشن قفل شدن روی ۸۰٪ */}
          {frame >= SHIELD_FRAME && frame <= SHIELD_FRAME + 28 ? (
            <circle
              cx={296}
              cy={820}
              r={lerp(70, 320, (frame - SHIELD_FRAME) / 28)}
              fill="none"
              stroke={KURZGESAGT_BATTERY_COLORS.mint}
              strokeWidth={lerp(16, 2, (frame - SHIELD_FRAME) / 28)}
              opacity={1 - (frame - SHIELD_FRAME) / 28}
            />
          ) : null}

          {/* سلول باتری قفل‌شده روی ۸۰٪ */}
          <KurzgesagtBatteryCell
            x={296}
            y={822}
            scale={lerp(0.82, 1.06, clamp(batteryPop, 0, 1))}
            percentage={percentage}
            mode="fast"
            showThresholdLine
            showLightning
            showPercentageText
          />

          {/* شخصیت شاد یون لیتیوم */}
          <KurzgesagtIonBuddy
            x={136}
            y={658}
            scale={0.86}
            mood="happy"
            color={KURZGESAGT_BATTERY_COLORS.mint}
          />

          {/* سپر محافظ سلامت باتری */}
          {frame >= SHIELD_FRAME ? (
            <g opacity={clamp(shieldPop * 1.6, 0, 1)}>
              <KurzgesagtHealthShield
                x={710}
                y={642}
                scale={lerp(0.45, 0.96, shieldPop)}
                checkProgress={shieldCheckP}
              />
            </g>
          ) : null}

          {/* دو ردیف مزیت کلیدی با سایه سخت Kurzgesagt */}
          <BenefitSvgRow
            x={710}
            y={816}
            text="هم کارت راه می‌افته"
            accentColor={KURZGESAGT_BATTERY_COLORS.amber}
            enterFrame={BENEFIT_1_FRAME}
          />
          <BenefitSvgRow
            x={710}
            y={910}
            text="هم باتریت سالم‌تر می‌مونه"
            accentColor={KURZGESAGT_BATTERY_COLORS.mint}
            enterFrame={BENEFIT_2_FRAME}
          />
        </svg>
      </CameraRig>

      {/* پلاک تعاملی پایان برای جذب کامنت + آیدی پیج */}
      <KurzgesagtBottomPlate
        accentColor={KURZGESAGT_BATTERY_COLORS.textCyan}
        startFrame={CTA_CARD_FRAME}
        padding="24px 30px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            direction: 'rtl',
            fontFamily: TYPOGRAPHY.fontFamily,
          }}
        >
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: KURZGESAGT_BATTERY_COLORS.textPrimary,
              textAlign: 'center',
              lineHeight: 1.48,
            }}
          >
            تو معمولاً صبر می‌کنی{' '}
            <span style={{ color: KURZGESAGT_BATTERY_COLORS.textAmber }}>
              ۱۰۰
            </span>{' '}
            بشه یا همون{' '}
            <span style={{ color: KURZGESAGT_BATTERY_COLORS.textMint }}>
              ۸۰ درصد
            </span>{' '}
            از شارژ می‌کشی؟
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 18,
              width: '100%',
            }}
          >
            <div
              style={{
                flex: 1,
                backgroundColor: KURZGESAGT_BATTERY_COLORS.mint,
                color: KURZGESAGT_BATTERY_COLORS.plateBg,
                border: `3.5px solid ${KURZGESAGT_BATTERY_COLORS.gold}`,
                borderRadius: 18,
                padding: '13px 16px',
                textAlign: 'center',
                fontSize: 27,
                fontWeight: 900,
                transform: `scale(${(
                  clamp(option80Pop, 0, 1) * option80Pulse
                ).toFixed(3)})`,
                opacity: clamp(option80Pop * 1.6, 0, 1),
              }}
            >
              همون ۸۰٪ کافیه ✓
            </div>

            <div
              style={{
                flex: 1,
                backgroundColor: '#192252',
                color: KURZGESAGT_BATTERY_COLORS.textPrimary,
                border: `3.5px solid ${KURZGESAGT_BATTERY_COLORS.amber}`,
                borderRadius: 18,
                padding: '13px 16px',
                textAlign: 'center',
                fontSize: 27,
                fontWeight: 900,
                transform: `scale(${clamp(option100Pop, 0, 1).toFixed(3)})`,
                opacity: clamp(option100Pop * 1.6, 0, 1),
              }}
            >
              تا ۱۰۰٪ صبر می‌کنم
            </div>
          </div>

          <div
            style={{
              marginTop: 2,
              fontSize: 28,
              fontWeight: 900,
              color: KURZGESAGT_BATTERY_COLORS.textGold,
              letterSpacing: 1.2,
              direction: 'ltr',
            }}
          >
            {SCRIPT.handle}
          </div>
        </div>
      </KurzgesagtBottomPlate>
    </AbsoluteFill>
  );
};