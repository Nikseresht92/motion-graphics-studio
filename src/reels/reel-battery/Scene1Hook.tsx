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
import { TIMING, TYPOGRAPHY } from './constants';
import { KURZGESAGT_BATTERY_COLORS } from './kurzgesagtTheme';
import { ChargingDeskEnvironment } from './props/KurzgesagtBatteryEnvironments';
import {
  KurzgesagtBatteryCell,
  KurzgesagtIonBuddy,
  KurzgesagtSpeedGauge,
  KurzgesagtStopwatch,
} from './props/KurzgesagtBatteryProps';
import {
  KurzgesagtBottomPlate,
  KurzgesagtSvgBadge,
  KurzgesagtTitleBanner,
} from './props/KurzgesagtTypography';

const BRAKE_FRAME = 150;
const COMPARE_CARD_FRAME = 270;
const DURATION = TIMING.scene1Hook.duration;

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envOpacity = sceneEnvelope(frame, DURATION, 6, 14);

  // ۱. صعود سریع ۱۵٪ تا ۸۰٪، سپس حرکت بسیار کند تا ۸۴٪
  const percentage =
    frame <= BRAKE_FRAME
      ? interpolate(frame, [6, BRAKE_FRAME], [15, 80], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [BRAKE_FRAME, 530], [80, 84], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const isAfterBrake = frame >= BRAKE_FRAME;

  // ۲. ورود فنری باتری
  const batteryEntrance = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  // ۳. لرزش لحظه برخورد به مرز ۸۰٪
  const brakeShake = interpolate(
    frame,
    [BRAKE_FRAME, BRAKE_FRAME + 6, BRAKE_FRAME + 24],
    [0, 8, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ۴. عقربه سرعت‌سنج
  const speedValue =
    frame < BRAKE_FRAME
      ? interpolate(frame, [10, 36], [0.22, 0.92], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.quad),
        })
      : interpolate(frame, [BRAKE_FRAME, BRAKE_FRAME + 20], [0.92, 0.16], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.2)),
        });

  // ۵. ورود فنری کرنومتر بعد از ۸۰٪
  const clockPop = spring({
    frame: Math.max(0, frame - (BRAKE_FRAME + 4)),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  // ۶. نوارهای مقایسه زمان در کارت پایین
  const fastBarWidth = interpolate(
    frame,
    [COMPARE_CARD_FRAME + 12, COMPARE_CARD_FRAME + 42],
    [0, 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const slowBarWidth = interpolate(
    frame,
    [COMPARE_CARD_FRAME + 24, COMPARE_CARD_FRAME + 78],
    [0, 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    }
  );

  const accent = isAfterBrake
    ? KURZGESAGT_BATTERY_COLORS.textAmber
    : KURZGESAGT_BATTERY_COLORS.textCyan;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={isAfterBrake ? '۸۰٪ تا ۱۰۰٪ : افت سرعت ناگهانی' : '۰ تا ۸۰٪ : شارژ توربو و سریع'}
        text="تا *۸۰٪* سریع، ولی از *۸۰ تا ۱۰۰*..."
        subtitle="چرا ۲۰ درصد آخر اینقدر بیشتر طول می‌کشه؟"
        accentColor={accent}
        fontSize={49}
        startFrame={2}
      />

      {/* صحنه اصلی با دوربین سینمایی و ایمپکت لحظه ترمز */}
      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.97, panX: 0, panY: 10 },
          { frame: 28, zoom: 1.0, panX: 0, panY: 0 },
          { frame: BRAKE_FRAME, zoom: 1.04, panX: 0, panY: -8 },
          { frame: COMPARE_CARD_FRAME, zoom: 0.98, panX: 0, panY: -18 },
          { frame: DURATION, zoom: 1.01, panX: 0, panY: -12 },
        ]}
        impacts={[{ frame: BRAKE_FRAME, intensity: 14, duration: 16 }]}
        handheld={0.22}
        handheldSeed={11}
      >
        <svg
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {/* محیط سکوی شارژ علمی */}
          <ChargingDeskEnvironment isSlowPhase={isAfterBrake} />

          {/* موج ضربه لحظه برخورد به ۸۰٪ */}
          {frame >= BRAKE_FRAME && frame <= BRAKE_FRAME + 28 ? (
            <circle
              cx={362}
              cy={875}
              r={lerp(70, 340, (frame - BRAKE_FRAME) / 28)}
              fill="none"
              stroke={KURZGESAGT_BATTERY_COLORS.amber}
              strokeWidth={lerp(18, 2, (frame - BRAKE_FRAME) / 28)}
              opacity={1 - (frame - BRAKE_FRAME) / 28}
            />
          ) : null}

          {/* سلول باتری اصلی (سمت چپ محور امن) */}
          <KurzgesagtBatteryCell
            x={362}
            y={892}
            scale={lerp(0.84, 1.18, clamp(batteryEntrance, 0, 1))}
            percentage={percentage}
            mode="auto"
            showThresholdLine
            showLightning
            showPercentageText
            shakeIntensity={brakeShake}
          />

          {/* شخصیت بامزه یون لیتیوم کنار باتری */}
          <KurzgesagtIonBuddy
            x={168}
            y={732}
            scale={0.95}
            mood={isAfterBrake ? 'confused' : 'turbo'}
          />

          {/* ستون ابزارک‌های سمت راست: سرعت‌سنج + کرنومتر */}
          <g opacity={clamp(batteryEntrance * 1.4, 0, 1)}>
            <KurzgesagtSpeedGauge x={726} y={760} scale={1.08} value={speedValue} />
            <KurzgesagtSvgBadge
              x={726}
              y={848}
              label={isAfterBrake ? 'سرعت: آهسته' : 'سرعت: بالا'}
              accentColor={accent}
              width={216}
              height={48}
              fontSize={23}
            />
          </g>

          {/* کرنومتر (فقط بعد از برخورد به ۸۰٪ با انیمیشن فنری ظاهر می‌شود) */}
          {isAfterBrake ? (
            <g opacity={clamp(clockPop * 1.6, 0, 1)}>
              <KurzgesagtStopwatch
                x={726}
                y={990}
                scale={lerp(0.5, 1.04, clockPop)}
                speed={3.6}
                accentColor={KURZGESAGT_BATTERY_COLORS.amber}
              />
              <KurzgesagtSvgBadge
                x={726}
                y={1104}
                label="زمان بیشتر..."
                accentColor={KURZGESAGT_BATTERY_COLORS.textCoral}
                width={216}
                height={48}
                fontSize={23}
                scale={clamp(clockPop, 0, 1)}
              />
            </g>
          ) : null}
        </svg>
      </CameraRig>

      {/* پلاک پایین: مقایسه بصری زمان ۸۰٪ اول در برابر ۲۰٪ آخر */}
      <KurzgesagtBottomPlate
        accentColor={KURZGESAGT_BATTERY_COLORS.textAmber}
        startFrame={COMPARE_CARD_FRAME}
        padding="22px 30px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            direction: 'rtl',
            fontFamily: TYPOGRAPHY.fontFamily,
          }}
        >
          <div
            style={{
              fontSize: 31,
              fontWeight: 900,
              color: KURZGESAGT_BATTERY_COLORS.textPrimary,
              textAlign: 'center',
              lineHeight: 1.38,
            }}
          >
            <span style={{ color: KURZGESAGT_BATTERY_COLORS.textGold }}>
              ۲۰ درصد آخر
            </span>{' '}
            ≈ زمانِ کل{' '}
            <span style={{ color: KURZGESAGT_BATTERY_COLORS.textCyan }}>
              ۸۰ درصد اول!
            </span>
          </div>

          {/* نوار ۰ تا ۸۰٪ */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                width: 144,
                fontSize: 25,
                fontWeight: 900,
                color: KURZGESAGT_BATTERY_COLORS.textCyan,
                flexShrink: 0,
              }}
            >
              ۰ تا ۸۰٪
            </span>
            <div
              style={{
                flex: 1,
                height: 26,
                backgroundColor: '#161F4D',
                borderRadius: 999,
                border: `2.5px solid ${KURZGESAGT_BATTERY_COLORS.cyan}`,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fastBarWidth}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${KURZGESAGT_BATTERY_COLORS.cyanDeep}, ${KURZGESAGT_BATTERY_COLORS.cyan})`,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>

          {/* نوار ۸۰ تا ۱۰۰٪ (هم‌طول برای نمایش برابری زمان) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                width: 144,
                fontSize: 25,
                fontWeight: 900,
                color: KURZGESAGT_BATTERY_COLORS.textAmber,
                flexShrink: 0,
              }}
            >
              ۸۰ تا ۱۰۰٪
            </span>
            <div
              style={{
                flex: 1,
                height: 26,
                backgroundColor: '#161F4D',
                borderRadius: 999,
                border: `2.5px solid ${KURZGESAGT_BATTERY_COLORS.amber}`,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${slowBarWidth}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${KURZGESAGT_BATTERY_COLORS.amberDeep}, ${KURZGESAGT_BATTERY_COLORS.gold})`,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </div>
      </KurzgesagtBottomPlate>
    </AbsoluteFill>
  );
};