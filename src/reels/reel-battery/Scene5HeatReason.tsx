import React from 'react';
import {
  useCurrentFrame,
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
import { ShieldCheckVector, ThermometerVector } from './IconsVector';
import { ParkingEngine } from './ParkingEngine';

// فریم‌های کلیدی هماهنگ با پاراگراف پنجم ویس‌اور (۱:۱۰ تا ۱:۲۷)
const HEAT_PEAK_FRAME = 360; // 1:22 — اوج داغ شدن و هشدار
const SAFE_CARD_FRAME = 395; // 1:23.2 — ورود کارت کاهش سرعت هوشمند

export const Scene5HeatReason: React.FC = () => {
  const frame = useCurrentFrame();

  // ۱. بالا رفتن دمای دماسنج با اوج‌گیری دقیق روی ثانیه 1:22
  const baseDangerTemp = interpolate(
    frame,
    [20, 260, HEAT_PEAK_FRAME],
    [0.3, 0.68, 0.97],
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

  // ۲. شدت لرزش باتری هم‌زمان با بالا رفتن دما
  const overheatShake = interpolate(frame, [120, HEAT_PEAK_FRAME], [0.8, 4.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ۳. تمرکز بصری ملایم روی کارت پایین پس از ورود آن
  const dangerCardOpacity = interpolate(
    frame,
    [SAFE_CARD_FRAME, SAFE_CARD_FRAME + 22],
    [1, 0.86],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // ۴. دمای خنک و درصد شارژ آرام در کارت ایمن (کارت پایین)
  const safeTemp = interpolate(
    frame,
    [SAFE_CARD_FRAME + 6, SAFE_CARD_FRAME + 65],
    [0.5, 0.24],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    }
  );

  const safePercent = interpolate(
    frame,
    [SAFE_CARD_FRAME, 505],
    [82, 95],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const showSafeCard = frame >= SAFE_CARD_FRAME;

  return (
    <SafeStage justifyContent="space-between" gap={20}>
      {/* بخش بالایی: برچسب و تیتر دلیل فنی */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <CutoutBadge
          label="دلیل کاهش سرعت"
          bgColor={PALETTE.accentRed}
          textColor={PALETTE.cardBg}
          delay={0}
        />

        <WordReveal
          text={SCRIPT.heatTitle}
          delay={6}
          stagger={3}
          fontSize={50}
          fontWeight={900}
          lineHeight={1.35}
        />
      </div>

      {/* کارت ۱: شارژ سریع بعد از ۸۰٪ (ترافیک پارکینگ پُر + داغ شدن باتری) */}
      <div style={{ width: '100%', opacity: dangerCardOpacity }}>
        <PaperCard
          delay={12}
          shadowColor={PALETTE.accentRed}
          padding="20px 26px"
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
                  fontSize: 32,
                  fontWeight: 900,
                  color: PALETTE.accentRed,
                }}
              >
                {SCRIPT.heatDangerTitle}
              </div>
              <div
                style={{
                  backgroundColor: PALETTE.accentRed,
                  color: PALETTE.cardBg,
                  border: `3px solid ${PALETTE.ink}`,
                  borderRadius: 12,
                  padding: '4px 16px',
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: TYPOGRAPHY.fontFamily,
                }}
              >
                فشار و گرما ✕
              </div>
            </div>

            {/* ردیف بصری: ترافیک پارکینگ پُر -> باتری داغ + دماسنج قرمز */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                direction: 'ltr',
              }}
            >
              <ParkingEngine
                mode="overheat-rush"
                width={265}
                showBatteryCap={false}
                showLiveHeader={false}
              />

              {/* فلش جهت علت و معلول */}
              <svg width="42" height="36" viewBox="0 0 42 36" fill="none">
                <path
                  d="M4 18 H34 M24 8 L35 18 L24 28"
                  stroke={PALETTE.accentRed}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <BatteryVector
                percentage={88}
                width={148}
                mode="overheat"
                showThresholdLine={false}
                showLightning
                showPercentageText={false}
                shakeIntensity={overheatShake}
              />

              <ThermometerVector level={dangerTemp} size={138} />
            </div>

            {/* زیرنویس توضیحی کارت قرمز */}
            <div
              style={{
                fontSize: 27,
                fontWeight: 800,
                color: PALETTE.ink,
                textAlign: 'center',
                lineHeight: 1.4,
              }}
            >
              فشار به باتری،{' '}
              <MarkerHighlight
                delay={HEAT_PEAK_FRAME}
                color={PALETTE.accentGold}
              >
                داغ شدن
              </MarkerHighlight>{' '}
              و خرابی زودتر
            </div>
          </div>
        </PaperCard>
      </div>

      {/* کارت ۲: کاهش سرعت هوشمند (دمای ایمن + سپر محافظ سلامت باتری) */}
      <div style={{ width: '100%', minHeight: 392 }}>
        {showSafeCard && (
          <PaperCard
            delay={SAFE_CARD_FRAME}
            shadowColor={PALETTE.chargeFast}
            padding="20px 26px"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                direction: 'rtl',
              }}
            >
              {/* هدر کارت سبز */}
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
                    fontSize: 32,
                    fontWeight: 900,
                    color: PALETTE.chargeFast,
                  }}
                >
                  {SCRIPT.heatSafeTitle}
                </div>
                <div
                  style={{
                    backgroundColor: PALETTE.chargeFast,
                    color: PALETTE.cardBg,
                    border: `3px solid ${PALETTE.ink}`,
                    borderRadius: 12,
                    padding: '4px 16px',
                    fontSize: 22,
                    fontWeight: 900,
                    fontFamily: TYPOGRAPHY.fontFamily,
                  }}
                >
                  ایمن و کنترل‌شده ✓
                </div>
              </div>

              {/* ردیف بصری: باتری آرام + دماسنج خنک + سپر تیک‌دار */}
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
                <BatteryVector
                  percentage={safePercent}
                  width={148}
                  mode="slow"
                  showThresholdLine={false}
                  showLightning
                  showPercentageText={false}
                />

                <ThermometerVector level={safeTemp} size={138} />

                <ShieldCheckVector size={142} delay={SAFE_CARD_FRAME + 14} />
              </div>

              {/* زیرنویس توضیحی کارت سبز */}
              <div
                style={{
                  fontSize: 27,
                  fontWeight: 800,
                  color: PALETTE.ink,
                  textAlign: 'center',
                  lineHeight: 1.4,
                }}
              >
                پر شدن ایمن و{' '}
                <MarkerHighlight
                  delay={SAFE_CARD_FRAME + 24}
                  color={PALETTE.accentGold}
                >
                  حفظ عمر باتری
                </MarkerHighlight>
              </div>
            </div>
          </PaperCard>
        )}
      </div>
    </SafeStage>
  );
};