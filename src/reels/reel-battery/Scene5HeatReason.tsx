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
  useCinemaEngine,
} from '../../engine';
import { SCRIPT, TIMING, TYPOGRAPHY } from './constants';
import { KURZGESAGT_BATTERY_COLORS } from './kurzgesagtTheme';
import { ThermalChamberEnvironment } from './props/KurzgesagtBatteryEnvironments';
import {
  KurzgesagtBatteryCell,
  KurzgesagtHealthShield,
  KurzgesagtThermometer,
} from './props/KurzgesagtBatteryProps';
import { KurzgesagtParkingEngine } from './props/KurzgesagtParkingEngine';
import { KurzgesagtTitleBanner } from './props/KurzgesagtTypography';

const HEAT_PEAK_FRAME = 360;
const SAFE_CARD_FRAME = 395;
const DURATION = TIMING.scene5HeatReason.duration;

export const Scene5HeatReason: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone } = useCinemaEngine();

  const envOpacity = sceneEnvelope(frame, DURATION, 10, 14);

  // ۱. بالا رفتن دمای دماسنج با اوج‌گیری روی فریم ۳۶۰
  const baseDangerTemp = interpolate(
    frame,
    [20, 260, HEAT_PEAK_FRAME],
    [0.32, 0.7, 0.97],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    }
  );
  const dangerTemp =
    frame > HEAT_PEAK_FRAME
      ? Math.min(1, baseDangerTemp + Math.sin(frame * 0.32) * 0.03)
      : baseDangerTemp;

  // ۲. شدت لرزش باتری داغ
  const overheatShake = interpolate(frame, [120, HEAT_PEAK_FRAME], [0.8, 5.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ۳. ورود فنری کارت خطر و کارت ایمن
  const dangerPop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const safePop = spring({
    frame: Math.max(0, frame - SAFE_CARD_FRAME),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const safeProgress = clamp((frame - SAFE_CARD_FRAME) / 24, 0, 1);

  const dangerCardOpacity = interpolate(
    frame,
    [SAFE_CARD_FRAME, SAFE_CARD_FRAME + 22],
    [1, 0.78],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ۴. دمای خنک، درصد آرام و تیک سپر محافظ
  const safeTemp = interpolate(
    frame,
    [SAFE_CARD_FRAME + 6, SAFE_CARD_FRAME + 65],
    [0.52, 0.22],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    }
  );

  const safePercent = interpolate(frame, [SAFE_CARD_FRAME, 505], [82, 95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shieldCheckP = interpolate(
    frame,
    [SAFE_CARD_FRAME + 14, SAFE_CARD_FRAME + 36],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const showSafeCard = frame >= SAFE_CARD_FRAME;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={
          showSafeCard ? 'راهکار هوشمند گوشی' : 'دلیل کاهش سرعت بعد از ۸۰٪'
        }
        text={
          showSafeCard
            ? 'کاهش سرعت *هوشمند* برای محافظت'
            : 'اگه سرعت *کم نشه* چی می‌شه؟'
        }
        accentColor={
          showSafeCard
            ? KURZGESAGT_BATTERY_COLORS.textMint
            : KURZGESAGT_BATTERY_COLORS.textCoral
        }
        fontSize={46}
        startFrame={2}
      />

      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.98, panX: 0, panY: 8 },
          { frame: 40, zoom: 1.0, panX: 0, panY: 0 },
          { frame: HEAT_PEAK_FRAME, zoom: 1.04, panX: 0, panY: -10 },
          { frame: SAFE_CARD_FRAME + 16, zoom: 1.0, panX: 0, panY: 0 },
          { frame: DURATION, zoom: 1.01, panX: 0, panY: 0 },
        ]}
        impacts={[
          { frame: HEAT_PEAK_FRAME, intensity: 14, duration: 18 },
          { frame: SAFE_CARD_FRAME + 12, intensity: 8, duration: 12 },
        ]}
        handheld={0.2}
        handheldSeed={55}
      >
        <AbsoluteFill>
          {/* محیط حرارتی و گذار به شفق خنک ایمن */}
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
            <ThermalChamberEnvironment
              heatLevel={dangerTemp}
              safeProgress={safeProgress}
            />
          </svg>

          {/* ستون دو کارت مقایسه‌ای (خطر حرارتی در بالا + حفاظت هوشمند در پایین) */}
          <div
            style={{
              position: 'absolute',
              top: safeZone.top + 236,
              left: safeZone.left - 6,
              right: safeZone.right - 6,
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              fontFamily: TYPOGRAPHY.fontFamily,
            }}
          >
            {/* کارت ۱: شارژ سریع بعد از ۸۰٪ (ترافیک + داغ شدن) */}
            <div
              style={{
                width: '100%',
                borderRadius: 28,
                backgroundColor: KURZGESAGT_BATTERY_COLORS.plateBg,
                border: `3.5px solid ${KURZGESAGT_BATTERY_COLORS.heatRed}`,
                boxShadow: `0 10px 0 ${KURZGESAGT_BATTERY_COLORS.plateShadow}, 0 20px 40px rgba(255, 45, 85, 0.25)`,
                padding: '20px 26px',
                opacity: clamp(dangerPop * 1.5, 0, 1) * dangerCardOpacity,
                transform: `translate3d(0, ${lerp(24, 0, dangerPop).toFixed(
                  1
                )}px, 0) scale(${lerp(0.92, 1, clamp(dangerPop, 0, 1)).toFixed(
                  4
                )})`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  direction: 'rtl',
                }}
              >
                {/* هدر کارت قرمز */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 31,
                      fontWeight: 900,
                      color: KURZGESAGT_BATTERY_COLORS.textCoral,
                    }}
                  >
                    {SCRIPT.heatDangerTitle}
                  </div>
                  <div
                    style={{
                      backgroundColor: KURZGESAGT_BATTERY_COLORS.heatRed,
                      color: '#FFFFFF',
                      borderRadius: 12,
                      padding: '5px 16px',
                      fontSize: 21,
                      fontWeight: 900,
                    }}
                  >
                    فشار و گرما ✕
                  </div>
                </div>

                {/* ردیف بصری: ترافیک پارکینگ -> باتری داغ + دماسنج سرخ */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                    direction: 'ltr',
                  }}
                >
                  <KurzgesagtParkingEngine
                    mode="overheat-rush"
                    width={255}
                    showBatteryCap={false}
                    showLiveHeader={false}
                  />

                  <svg width={44} height={38} viewBox="0 0 44 38" fill="none">
                    <path
                      d="M 4 19 H 36 M 25 8 L 37 19 L 25 30"
                      stroke={KURZGESAGT_BATTERY_COLORS.heatRed}
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <svg width={144} height={224} viewBox="-145 -220 290 440">
                    <KurzgesagtBatteryCell
                      scale={0.95}
                      percentage={88}
                      mode="overheat"
                      showThresholdLine={false}
                      showLightning
                      showPercentageText={false}
                      shakeIntensity={overheatShake}
                    />
                  </svg>

                  <svg width={104} height={198} viewBox="-64 -108 128 220">
                    <KurzgesagtThermometer scale={0.98} level={dangerTemp} />
                  </svg>
                </div>

                {/* زیرنویس توضیحی کارت قرمز */}
                <div
                  style={{
                    fontSize: 27,
                    fontWeight: 800,
                    color: KURZGESAGT_BATTERY_COLORS.textPrimary,
                    textAlign: 'center',
                    lineHeight: 1.4,
                  }}
                >
                  فشار به باتری،{' '}
                  <span style={{ color: KURZGESAGT_BATTERY_COLORS.textGold }}>
                    داغ شدن
                  </span>{' '}
                  و خرابی زودتر
                </div>
              </div>
            </div>

            {/* کارت ۲: کاهش سرعت هوشمند (دمای ایمن + سپر سلامت) */}
            {showSafeCard ? (
              <div
                style={{
                  width: '100%',
                  borderRadius: 28,
                  backgroundColor: KURZGESAGT_BATTERY_COLORS.plateBg,
                  border: `3.5px solid ${KURZGESAGT_BATTERY_COLORS.mint}`,
                  boxShadow: `0 10px 0 ${KURZGESAGT_BATTERY_COLORS.plateShadow}, 0 20px 44px rgba(34, 223, 158, 0.28)`,
                  padding: '20px 26px',
                  opacity: clamp(safePop * 1.5, 0, 1),
                  transform: `translate3d(0, ${lerp(34, 0, safePop).toFixed(
                    1
                  )}px, 0) scale(${lerp(0.9, 1, clamp(safePop, 0, 1)).toFixed(
                    4
                  )})`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    direction: 'rtl',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 31,
                        fontWeight: 900,
                        color: KURZGESAGT_BATTERY_COLORS.textMint,
                      }}
                    >
                      {SCRIPT.heatSafeTitle}
                    </div>
                    <div
                      style={{
                        backgroundColor: KURZGESAGT_BATTERY_COLORS.mint,
                        color: KURZGESAGT_BATTERY_COLORS.plateBg,
                        borderRadius: 12,
                        padding: '5px 16px',
                        fontSize: 21,
                        fontWeight: 900,
                      }}
                    >
                      ایمن و کنترل‌شده ✓
                    </div>
                  </div>

                  {/* ردیف بصری: باتری آرام + دماسنج خنک + سپر محافظ */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 44,
                      direction: 'ltr',
                    }}
                  >
                    <svg width={144} height={224} viewBox="-145 -220 290 440">
                      <KurzgesagtBatteryCell
                        scale={0.95}
                        percentage={safePercent}
                        mode="slow"
                        showThresholdLine={false}
                        showLightning
                        showPercentageText={false}
                      />
                    </svg>

                    <svg width={104} height={198} viewBox="-64 -108 128 220">
                      <KurzgesagtThermometer scale={0.98} level={safeTemp} />
                    </svg>

                    <svg width={150} height={186} viewBox="-90 -96 180 202">
                      <KurzgesagtHealthShield
                        scale={1.06}
                        checkProgress={shieldCheckP}
                      />
                    </svg>
                  </div>

                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 800,
                      color: KURZGESAGT_BATTERY_COLORS.textPrimary,
                      textAlign: 'center',
                      lineHeight: 1.4,
                    }}
                  >
                    پر شدن ایمن و{' '}
                    <span style={{ color: KURZGESAGT_BATTERY_COLORS.textMint }}>
                      حفظ عمر باتری
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};