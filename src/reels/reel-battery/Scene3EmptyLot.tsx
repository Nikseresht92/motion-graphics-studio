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
import { TurboHighwayEnvironment } from './props/KurzgesagtBatteryEnvironments';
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

const DURATION = TIMING.scene3EmptyLot.duration;

export const Scene3EmptyLot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envOpacity = sceneEnvelope(frame, DURATION, 10, 14);

  const chargePercent = getParkingChargePercent('fast-fill', frame);
  const reached80 = chargePercent >= 80;

  const boardEntrance = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const baseSpeed = interpolate(frame, [0, 22], [0.25, 0.91], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const liveSpeed = reached80
    ? 0.86
    : Math.min(0.96, baseSpeed + Math.sin(frame * 0.35) * 0.035);

  const badgePop = spring({
    frame: reached80 ? Math.max(0, frame - 404) : 0,
    fps,
    config: { damping: 10, stiffness: 180 },
  });
  const percentScale = reached80
    ? interpolate(badgePop, [0, 0.5, 1], [1, 1.15, 1])
    : 1;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={SCRIPT.emptyBadge}
        text="پارکینگ *خالیه* — شارژ سریع"
        accentColor={
          reached80
            ? KURZGESAGT_BATTERY_COLORS.textMint
            : KURZGESAGT_BATTERY_COLORS.textCyan
        }
        fontSize={48}
        startFrame={2}
      />

      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.97, panX: 0, panY: 8 },
          { frame: 34, zoom: 1.0, panX: 0, panY: 0 },
          { frame: 240, zoom: 1.03, panX: 0, panY: -8 },
          { frame: 404, zoom: 1.05, panX: 0, panY: -4 },
          { frame: DURATION, zoom: 1.0, panX: 0, panY: 0 },
        ]}
        impacts={[{ frame: 404, intensity: 10, duration: 14 }]}
        handheld={0.16}
        handheldSeed={33}
      >
        <AbsoluteFill>
          {/* محیط سرعت و فلش‌های توربو */}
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
            <TurboHighwayEnvironment reached80={reached80} />
            <KurzgesagtIonBuddy
              x={124}
              y={585}
              scale={0.85}
              mood="turbo"
              color={KURZGESAGT_BATTERY_COLORS.mint}
            />
          </svg>

          {/* شبیه‌ساز زنده پارکینگ خالی و ورود سریع ۱۶ ماشین اول */}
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
              transform: `scale(${lerp(0.9, 1, clamp(boardEntrance, 0, 1)).toFixed(
                4
              )})`,
              opacity: clamp(boardEntrance * 1.6, 0, 1),
            }}
          >
            <KurzgesagtParkingEngine
              mode="fast-fill"
              width={642}
              showBatteryCap
              showLiveHeader
            />
          </div>
        </AbsoluteFill>
      </CameraRig>

      {/* داشبورد زنده پایین: وضعیت شارژ سریع + سرعت‌سنج + نوار درصد با خط ۸۰٪ */}
      <KurzgesagtBottomPlate
        accentColor={
          reached80
            ? KURZGESAGT_BATTERY_COLORS.textMint
            : KURZGESAGT_BATTERY_COLORS.textCyan
        }
        startFrame={10}
        padding="20px 26px"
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
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div
              style={{
                flex: 1,
                fontSize: 30,
                fontWeight: 900,
                color: KURZGESAGT_BATTERY_COLORS.textPrimary,
                lineHeight: 1.44,
              }}
            >
              جا زیاده؛ ماشین‌ها{' '}
              <span style={{ color: KURZGESAGT_BATTERY_COLORS.textGold }}>
                سریع
              </span>{' '}
              می‌رن سر جاشون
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
                  minWidth: 112,
                  backgroundColor: reached80
                    ? KURZGESAGT_BATTERY_COLORS.mint
                    : '#131C4A',
                  color: reached80
                    ? KURZGESAGT_BATTERY_COLORS.plateBg
                    : KURZGESAGT_BATTERY_COLORS.textCyan,
                  border: `3.5px solid ${
                    reached80
                      ? KURZGESAGT_BATTERY_COLORS.gold
                      : KURZGESAGT_BATTERY_COLORS.cyan
                  }`,
                  borderRadius: 16,
                  padding: '8px 14px',
                  textAlign: 'center',
                  fontSize: 36,
                  fontWeight: 900,
                  transform: `scale(${percentScale.toFixed(3)})`,
                }}
              >
                {toPersianDigits(chargePercent)}٪
              </div>
            </div>
          </div>

          {/* نوار پیشرفت زنده با نشانگر خط لیزری ۸۰٪ */}
          <div style={{ position: 'relative', width: '100%' }}>
            <div
              style={{
                width: '100%',
                height: 28,
                backgroundColor: '#151E4D',
                borderRadius: 999,
                border: `3px solid ${KURZGESAGT_BATTERY_COLORS.cyan}`,
                overflow: 'hidden',
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  width: `${chargePercent}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${KURZGESAGT_BATTERY_COLORS.cyanDeep}, ${KURZGESAGT_BATTERY_COLORS.cyan}, ${KURZGESAGT_BATTERY_COLORS.mint})`,
                  borderRadius: '999px 0 0 999px',
                }}
              />
            </div>

            {/* خط مرزی ۸۰ درصد */}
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