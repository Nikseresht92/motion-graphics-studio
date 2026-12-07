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
  toPersianDigits,
} from '../../engine';
import { SCRIPT, TIMING, TYPOGRAPHY } from './constants';
import { KURZGESAGT_BATTERY_COLORS } from './kurzgesagtTheme';
import { AmberRadarEnvironment } from './props/KurzgesagtBatteryEnvironments';
import {
  KurzgesagtIonBuddy,
  KurzgesagtSpeedGauge,
} from './props/KurzgesagtBatteryProps';
import {
  KurzgesagtParkingEngine,
  getParkingChargePercent,
} from './props/KurzgesagtParkingEngine';
import {
  KurzgesagtBottomPlate,
  KurzgesagtTitleBanner,
} from './props/KurzgesagtTypography';

const DURATION = TIMING.scene4CrowdedLot.duration;

export const Scene4CrowdedLot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envOpacity = sceneEnvelope(frame, DURATION, 10, 14);

  const chargePercent = getParkingChargePercent('crowded-search', frame);
  const extraPercent = Math.max(0, chargePercent - 80);
  const remainingSpots = Math.max(0, Math.round((100 - chargePercent) / 5));
  const reached100 = chargePercent >= 100;

  const boardEntrance = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.smooth,
  });

  // افت ناگهانی سرعت به حالت محتاطانه
  const baseSpeed = interpolate(frame, [0, 26], [0.86, 0.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.1)),
  });

  const liveSpeed = reached100
    ? 0.12
    : Math.max(0.08, baseSpeed + Math.sin(frame * 0.18) * 0.045);

  const completePop = spring({
    frame: reached100 ? Math.max(0, frame - 525) : 0,
    fps,
    config: { damping: 10, stiffness: 170 },
  });
  const percentScale = reached100
    ? interpolate(completePop, [0, 0.5, 1], [1, 1.15, 1])
    : 1;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={SCRIPT.crowdedBadge}
        text="بیشتر جاها *پُر شده*"
        accentColor={
          reached100
            ? KURZGESAGT_BATTERY_COLORS.textGold
            : KURZGESAGT_BATTERY_COLORS.textAmber
        }
        fontSize={50}
        startFrame={2}
      />

      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.99, panX: 0, panY: 0 },
          { frame: 180, zoom: 1.03, panX: 12, panY: -10 },
          { frame: 360, zoom: 1.04, panX: -12, panY: -14 },
          { frame: 525, zoom: 1.01, panX: 0, panY: 0 },
          { frame: DURATION, zoom: 0.99, panX: 0, panY: 0 },
        ]}
        impacts={[{ frame: 525, intensity: 10, duration: 14 }]}
        handheld={0.18}
        handheldSeed={44}
      >
        <AbsoluteFill>
          {/* محیط رادار جستجوی کهربایی */}
          <svg
            viewBox="0 0 1080 1920"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          >
            <AmberRadarEnvironment reached100={reached100} />
            <KurzgesagtIonBuddy
              x={124}
              y={585}
              scale={0.85}
              mood={reached100 ? 'happy' : 'cautious'}
            />
          </svg>

          {/* شبیه‌ساز پارکینگ شلوغ با ۴ جای خالی چشمک‌زن */}
          <div
            style={{
              position: 'absolute',
              top: 505,
              left: 68,
              right: 120,
              height: 675,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              transform: `scale(${lerp(0.95, 1, clamp(boardEntrance, 0, 1)).toFixed(
                4
              )})`,
              opacity: clamp(boardEntrance * 1.8, 0, 1),
            }}
          >
            <KurzgesagtParkingEngine
              mode="crowded-search"
              width={642}
              showBatteryCap
              showLiveHeader
            />
          </div>
        </AbsoluteFill>
      </CameraRig>

      {/* داشبورد پایین: شمارنده جای خالی + سرعت‌سنج + نوار دوتکه */}
      <KurzgesagtBottomPlate
        accentColor={
          reached100
            ? KURZGESAGT_BATTERY_COLORS.textGold
            : KURZGESAGT_BATTERY_COLORS.textAmber
        }
        startFrame={10}
        padding="20px 26px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 15,
            direction: 'rtl',
            fontFamily: TYPOGRAPHY.fontFamily,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  fontSize: 29,
                  fontWeight: 900,
                  color: KURZGESAGT_BATTERY_COLORS.textPrimary,
                  lineHeight: 1.4,
                }}
              >
                ورود با{' '}
                <span style={{ color: KURZGESAGT_BATTERY_COLORS.textGold }}>
                  سرعت کم و احتیاط
                </span>{' '}
                به جاهای خالی
              </div>

              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: reached100
                    ? KURZGESAGT_BATTERY_COLORS.textMint
                    : KURZGESAGT_BATTERY_COLORS.textCoral,
                }}
              >
                {reached100
                  ? 'ظرفیت پارکینگ کامل پُر شد ✓'
                  : `فقط ${toPersianDigits(remainingSpots)} جای خالی پراکنده باقی مونده`}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                flexShrink: 0,
                direction: 'ltr',
              }}
            >
              <svg width={132} height={84} viewBox="-106 -76 212 122">
                <KurzgesagtSpeedGauge scale={0.96} value={liveSpeed} />
              </svg>
              <div
                style={{
                  minWidth: 118,
                  backgroundColor: reached100
                    ? KURZGESAGT_BATTERY_COLORS.amber
                    : '#1D1742',
                  color: reached100
                    ? KURZGESAGT_BATTERY_COLORS.plateBg
                    : KURZGESAGT_BATTERY_COLORS.textAmber,
                  border: `3.5px solid ${KURZGESAGT_BATTERY_COLORS.amber}`,
                  borderRadius: 16,
                  padding: '8px 12px',
                  textAlign: 'center',
                  fontSize: 35,
                  fontWeight: 900,
                  transform: `scale(${percentScale.toFixed(3)})`,
                }}
              >
                {toPersianDigits(chargePercent)}٪
              </div>
            </div>
          </div>

          {/* نوار پیشرفت دوتکه (۸۰٪ فیروزه‌ای ثابت + ۲۰٪ کهربایی آهسته) */}
          <div style={{ position: 'relative', width: '100%' }}>
            <div
              style={{
                width: '100%',
                height: 28,
                backgroundColor: '#1B163D',
                borderRadius: 999,
                border: `3px solid ${KURZGESAGT_BATTERY_COLORS.amber}`,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'row',
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  width: '80%',
                  height: '100%',
                  background: `linear-gradient(90deg, ${KURZGESAGT_BATTERY_COLORS.cyanDeep}, ${KURZGESAGT_BATTERY_COLORS.cyan})`,
                }}
              />
              <div
                style={{
                  width: `${extraPercent}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${KURZGESAGT_BATTERY_COLORS.amber}, ${KURZGESAGT_BATTERY_COLORS.gold})`,
                }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: '80%',
                top: -6,
                bottom: -6,
                width: 5,
                backgroundColor: KURZGESAGT_BATTERY_COLORS.heatRed,
                borderRadius: 3,
                boxShadow: `0 0 10px ${KURZGESAGT_BATTERY_COLORS.heatRed}`,
              }}
            />
          </div>
        </div>
      </KurzgesagtBottomPlate>
    </AbsoluteFill>
  );
};