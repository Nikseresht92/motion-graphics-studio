import React from 'react';
import {
  Sequence,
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
import { EnergyBoltIcon } from './IconsVector';
import { StandaloneCar } from './ParkingLotVector';
import { ParkingEngine } from './ParkingEngine';

// فریم‌های کلیدی هماهنگ با پاراگراف دوم ویس‌اور
const MORPH_START = 210;       // شروع تبدیل باتری به پارکینگ
const PARKING_SEQ_START = 235; // شروع حرکت ۳ ماشین نمونه داخل پارکینگ
const POWER_CARD_FRAME = 330;  // ورود کارت معادله «برق = ماشین‌ها»

interface CrossedMythPillProps {
  label: string;
  enterFrame: number;
  strikeFrame: number;
}

/** برچسب باور اشتباه که با خط قرمز مورب خط می‌خورد */
const CrossedMythPill: React.FC<CrossedMythPillProps> = ({
  label,
  enterFrame,
  strikeFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 13, stiffness: 150 },
  });

  const strikeProgress = interpolate(
    frame,
    [strikeFrame, strikeFrame + 14],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: PALETTE.cardBg,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `7px 7px 0px ${PALETTE.shadowHard}`,
        borderRadius: 18,
        padding: '14px 28px',
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 30,
        fontWeight: 800,
        color: PALETTE.inkMuted,
        direction: 'rtl',
        transform: `scale(${pop})`,
        opacity: interpolate(pop, [0, 0.35], [0, 1], {
          extrapolateRight: 'clamp',
        }),
      }}
    >
      <span>{label}</span>
      {/* خط قرمز خط‌زدن از راست به چپ */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          top: '50%',
          height: 6,
          backgroundColor: PALETTE.accentRed,
          borderRadius: 4,
          transformOrigin: 'right center',
          transform: `translateY(-50%) rotate(-5deg) scaleX(${strikeProgress})`,
        }}
      />
    </div>
  );
};

export const Scene2Analogy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ۱. خروج نرم لایه باتری و باورهای اشتباه هنگام تبدیل به پارکینگ
  const batteryMorphOut = interpolate(
    frame,
    [MORPH_START, MORPH_START + 22],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    }
  );

  const batteryScale = interpolate(
    frame,
    [MORPH_START, MORPH_START + 22],
    [1, 1.18],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // ۲. ورود فنری نقشه پارکینگ دقیقاً روی جای باتری
  const parkingPop = spring({
    frame: Math.max(0, frame - (MORPH_START + 8)),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const parkingScale = interpolate(parkingPop, [0, 1], [0.82, 1]);
  const parkingOpacity = interpolate(parkingPop, [0, 0.35], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // ۳. ورود فنری آیکون‌های داخل کارت «برق = ماشین‌ها»
  const carFloat = Math.sin((frame - POWER_CARD_FRAME) * 0.14) * 5;
  const showParking = frame >= MORPH_START + 6;
  const showPowerCard = frame >= POWER_CARD_FRAME;

  return (
    <SafeStage justifyContent="space-between" gap={20}>
      {/* بخش بالایی: برچسب و تیتر معرفی استعاره */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <CutoutBadge
          label={SCRIPT.analogyTitle}
          bgColor={PALETTE.accentGold}
          textColor={PALETTE.ink}
          delay={4}
        />

        <WordReveal
          text={`${SCRIPT.analogyBatteryLabel} = ${SCRIPT.analogyParkingLabel}`}
          delay={12}
          stagger={3}
          fontSize={48}
          fontWeight={900}
          lineHeight={1.38}
        />
      </div>

      {/* بخش میانی: صحنه تبدیل بصری باتری به پارکینگ */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 600,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* لایه الف: باتری + دو باور اشتباه خط‌خورده (فریم ۰ تا ۱۰۰) */}
        {batteryMorphOut > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 28,
              opacity: batteryMorphOut,
              transform: `scale(${batteryScale})`,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 22,
                flexWrap: 'wrap',
              }}
            >
              <CrossedMythPill
                label="خرابی شارژر"
                enterFrame={10}
                strikeFrame={55}
              />
              <CrossedMythPill
                label="مشکل باتری"
                enterFrame={45}
                strikeFrame={105}
              />
            </div>

            <BatteryVector
              percentage={50}
              width={255}
              mode="fast"
              showThresholdLine={false}
              showLightning
              showPercentageText={false}
            />
          </div>
        )}

        {/* لایه ب: نقشه دید از بالای پارکینگ با ورود ۳ ماشین نمونه */}
        {showParking && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              opacity: parkingOpacity,
              transform: `scale(${parkingScale})`,
            }}
          >
            <Sequence from={PARKING_SEQ_START} layout="none">
              <ParkingEngine
                mode="preview"
                width={630}
                showBatteryCap
                showLiveHeader={false}
                customHeaderLabel="پارکینگ داخل باتری"
              />
            </Sequence>
          </div>
        )}
      </div>

      {/* بخش پایینی: کارت معادله بصری «برق = ماشین‌ها» */}
      <div style={{ width: '100%', minHeight: 220 }}>
        {showPowerCard && (
          <PaperCard
            delay={POWER_CARD_FRAME}
            shadowColor={PALETTE.chargeFast}
            padding="24px 32px"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
                direction: 'rtl',
              }}
            >
              {/* متن توضیحی سمت راست */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: PALETTE.ink,
                    lineHeight: 1.3,
                  }}
                >
                  <MarkerHighlight
                    delay={POWER_CARD_FRAME + 12}
                    color={PALETTE.accentGold}
                  >
                    {SCRIPT.analogyPowerLabel}
                  </MarkerHighlight>
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: PALETTE.inkMuted,
                    lineHeight: 1.45,
                  }}
                >
                  ماشین‌هایی که میان تا توی جایگاه‌ها پارک کنن
                </div>
              </div>

              {/* معادله تصویری: برق = ماشین */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  direction: 'ltr',
                  flexShrink: 0,
                }}
              >
                <EnergyBoltIcon size={92} bgColor={PALETTE.accentGold} />
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: PALETTE.ink,
                  }}
                >
                  =
                </span>
                <div style={{ transform: `translateY(${carFloat}px)` }}>
                  <StandaloneCar
                    width={84}
                    color={PALETTE.chargeFast}
                    angle={-12}
                    headlightsOn
                    showBolt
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