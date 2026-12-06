import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from 'remotion';
import { PALETTE, SCRIPT, TYPOGRAPHY } from './constants';
import { SafeStage } from './PaperCanvas';
import {
  CutoutBadge,
  MarkerHighlight,
  PaperCard,
  WordReveal,
} from './MotionText';
import { BatteryVector } from './BatteryVector';
import { ClockVector, SpeedGaugeVector } from './IconsVector';

// فریم کلیدی برخورد شارژ به خط ۸۰ درصد
const BRAKE_FRAME = 150;
// فریم ظاهر شدن کارت مقایسه زمان (۲۰٪ آخر ≈ ۸۰٪ اول)
const COMPARE_CARD_FRAME = 270;

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ۱. محاسبه درصد شارژ: صعود سریع ۱۵٪ تا ۸۰٪، سپس حرکت بسیار کند تا ۸۴٪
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

  // ۲. ورود فنری باتری در ابتدای صحنه
  const batteryEntrance = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 130 },
  });

  // ۳. لرزش کوتاه لحظه ترمز روی ۸۰ درصد
  const brakeShake = interpolate(
    frame,
    [BRAKE_FRAME, BRAKE_FRAME + 6, BRAKE_FRAME + 22],
    [0, 6.5, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ۴. مقدار عقربه سرعت‌سنج (بالا در شارژ سریع، افت ناگهانی بعد از ۸۰٪)
  const speedValue =
    frame < BRAKE_FRAME
      ? interpolate(frame, [10, 35], [0.2, 0.9], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.quad),
        })
      : interpolate(frame, [BRAKE_FRAME, BRAKE_FRAME + 20], [0.9, 0.16], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.2)),
        });

  // ۵. ورود فنری ساعت کرنومتر دقیقاً پس از رسیدن به ۸۰٪
  const clockPop = spring({
    frame: Math.max(0, frame - (BRAKE_FRAME + 4)),
    fps,
    config: { damping: 11, stiffness: 150 },
  });

  // ۶. انیمیشن پر شدن دو نوار مقایسه زمان در کارت پایین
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

  const showCompareCard = frame >= COMPARE_CARD_FRAME;

  return (
    <SafeStage justifyContent="space-between" gap={24}>
      {/* بخش بالایی: برچسب وضعیت و تیتر قلاب */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <CutoutBadge
          label={isAfterBrake ? '۸۰٪ تا ۱۰۰٪ : افت سرعت' : '۰ تا ۸۰٪ : شارژ سریع'}
          bgColor={isAfterBrake ? PALETTE.chargeSlow : PALETTE.chargeFast}
          textColor={PALETTE.cardBg}
          delay={0}
        />

        <WordReveal
          text={SCRIPT.hookHeadline}
          delay={6}
          stagger={3}
          fontSize={52}
          fontWeight={900}
          lineHeight={1.38}
        />
      </div>

      {/* بخش میانی: باتری اصلی + ستون ابزارک‌های سرعت و زمان */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 38,
          direction: 'ltr',
        }}
      >
        {/* وکتور اصلی باتری */}
        <div
          style={{
            transform: `scale(${interpolate(batteryEntrance, [0, 1], [0.85, 1])})`,
            opacity: interpolate(batteryEntrance, [0, 0.4], [0, 1], {
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <BatteryVector
            percentage={percentage}
            width={305}
            mode="auto"
            showThresholdLine
            showLightning
            showPercentageText
            shakeIntensity={brakeShake}
          />
        </div>

        {/* ستون کناری: سرعت‌سنج در بالا و ساعت کرنومتر پس از ۸۰٪ در پایین */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 26,
            width: 220,
          }}
        >
          {/* عقربه سرعت شارژ */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              opacity: interpolate(batteryEntrance, [0, 0.6], [0, 1], {
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <SpeedGaugeVector value={speedValue} width={196} />
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 26,
                fontWeight: 800,
                color: isAfterBrake ? PALETTE.chargeSlow : PALETTE.chargeFast,
                direction: 'rtl',
              }}
            >
              {isAfterBrake ? 'سرعت: آهسته' : 'سرعت: بالا'}
            </div>
          </div>

          {/* ساعت کرنومتر (فقط بعد از برخورد به ۸۰٪ با حرکت فنری ظاهر می‌شود) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              transform: `scale(${clockPop})`,
              opacity: isAfterBrake
                ? interpolate(clockPop, [0, 0.35], [0, 1], {
                    extrapolateRight: 'clamp',
                  })
                : 0,
            }}
          >
            <ClockVector
              size={156}
              speed={3.4}
              accentColor={PALETTE.chargeSlow}
            />
            <div
              style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 24,
                fontWeight: 800,
                color: PALETTE.accentRed,
                direction: 'rtl',
              }}
            >
              زمان بیشتر...
            </div>
          </div>
        </div>
      </div>

      {/* بخش پایینی: کارت مقایسه بصری زمان ۸۰٪ اول در برابر ۲۰٪ آخر */}
      <div style={{ width: '100%', minHeight: 230 }}>
        {showCompareCard && (
          <PaperCard
            delay={COMPARE_CARD_FRAME}
            shadowColor={PALETTE.chargeSlow}
            padding="26px 32px"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                direction: 'rtl',
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: PALETTE.ink,
                  textAlign: 'center',
                  lineHeight: 1.4,
                }}
              >
                <MarkerHighlight
                  delay={COMPARE_CARD_FRAME + 14}
                  color={PALETTE.accentGold}
                >
                  ۲۰ درصد آخر
                </MarkerHighlight>{' '}
                ≈ زمانِ کل ۸۰ درصد اول!
              </div>

              {/* نوار مقایسه اول: ۰ تا ۸۰ درصد */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <span
                  style={{
                    width: 148,
                    fontSize: 26,
                    fontWeight: 800,
                    color: PALETTE.ink,
                    flexShrink: 0,
                  }}
                >
                  ۰ تا ۸۰٪
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 28,
                    backgroundColor: '#EAE4D7',
                    borderRadius: 12,
                    border: `3px solid ${PALETTE.ink}`,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${fastBarWidth}%`,
                      height: '100%',
                      backgroundColor: PALETTE.chargeFast,
                    }}
                  />
                </div>
              </div>

              {/* نوار مقایسه دوم: ۸۰ تا ۱۰۰ درصد (هم‌طول برای نمایش برابر بودن زمان) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <span
                  style={{
                    width: 148,
                    fontSize: 26,
                    fontWeight: 800,
                    color: PALETTE.accentRed,
                    flexShrink: 0,
                  }}
                >
                  ۸۰ تا ۱۰۰٪
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 28,
                    backgroundColor: '#EAE4D7',
                    borderRadius: 12,
                    border: `3px solid ${PALETTE.ink}`,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${slowBarWidth}%`,
                      height: '100%',
                      backgroundColor: PALETTE.chargeSlow,
                    }}
                  />
                </div>
              </div>
            </div>
          </PaperCard>
        )}
      </div>
    </SafeStage>
  );
};