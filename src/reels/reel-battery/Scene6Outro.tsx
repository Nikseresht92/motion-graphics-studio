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
import { ShieldCheckVector } from './IconsVector';

// فریم‌های کلیدی هماهنگ با پاراگراف پایانی ویس‌اور (۱:۲۷ تا ۱:۴۰)
const BENEFIT_1_FRAME = 90;  // 1:30 — «هم کارت راه می‌افته»
const BENEFIT_2_FRAME = 132; // 1:31.4 — «هم باتریت سالم‌تر می‌مونه»
const CTA_CARD_FRAME = 210;  // 1:34 — «تو معمولاً صبر می‌کنی صد بشه...»

interface BenefitPillProps {
  text: string;
  accentColor: string;
  enterFrame: number;
}

/** ردیف مزیت با تیک و سایه سخت کاغذی */
const BenefitPill: React.FC<BenefitPillProps> = ({
  text,
  accentColor,
  enterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 13, stiffness: 150 },
  });

  const translateX = interpolate(pop, [0, 1], [-36, 0]);
  const opacity = interpolate(pop, [0, 0.35], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: PALETTE.cardBg,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `7px 7px 0px ${accentColor}`,
        borderRadius: 18,
        padding: '14px 22px',
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        transform: `translateX(${translateX}px)`,
        opacity,
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          backgroundColor: accentColor,
          border: `3px solid ${PALETTE.ink}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: PALETTE.cardBg,
          fontSize: 20,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        ✓
      </div>
      <span
        style={{
          fontSize: 28,
          fontWeight: 900,
          color: PALETTE.ink,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const Scene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ۱. صعود نرم شارژ باتری و قفل شدن روی نقطه بهینه ۸۰٪
  const percentage = interpolate(frame, [4, 72], [52, 80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // ۲. ورود فنری باتری در ابتدای صحنه
  const batteryPop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 130 },
  });

  // ۳. ورود دو گزینه کامنت هماهنگ با ترتیب جمله (اول ۱۰۰٪، سپس ۸۰٪)
  const option1Pop = spring({
    frame: Math.max(0, frame - (CTA_CARD_FRAME + 62)),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const option2Pop = spring({
    frame: Math.max(0, frame - (CTA_CARD_FRAME + 28)),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  // ضربان بسیار ملایم روی گزینه ۸۰٪ در ثانیه‌های آخر
  const optionPulse =
    frame > CTA_CARD_FRAME + 85
      ? 1 + Math.sin((frame - (CTA_CARD_FRAME + 85)) * 0.16) * 0.03
      : 1;

  const showCtaCard = frame >= CTA_CARD_FRAME;

  return (
    <SafeStage justifyContent="space-between" gap={22}>
      {/* بخش بالایی: برچسب نکته کاربردی و جمله کلیدی */}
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
          label={SCRIPT.outroBadge}
          bgColor={PALETTE.accentGold}
          textColor={PALETTE.ink}
          delay={0}
        />

        <WordReveal
          text={SCRIPT.outroMain}
          delay={6}
          stagger={3}
          fontSize={48}
          fontWeight={900}
          lineHeight={1.38}
        />
      </div>

      {/* بخش میانی: باتری قفل‌شده روی ۸۰٪ + سپر محافظ و دو مزیت اصلی */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 34,
          direction: 'ltr',
        }}
      >
        {/* باتری روی ۸۰ درصد */}
        <div
          style={{
            transform: `scale(${interpolate(batteryPop, [0, 1], [0.85, 1])})`,
            opacity: interpolate(batteryPop, [0, 0.35], [0, 1], {
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <BatteryVector
            percentage={percentage}
            width={225}
            mode="fast"
            showThresholdLine
            showLightning
            showPercentageText
          />
        </div>

        {/* ستون کنار باتری: سپر سلامت + دو برچسب مزیت */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <ShieldCheckVector size={126} delay={72} />

          <BenefitPill
            text="هم کارت راه می‌افته"
            accentColor={PALETTE.chargeSlow}
            enterFrame={BENEFIT_1_FRAME}
          />

          <BenefitPill
            text="هم باتریت سالم‌تر می‌مونه"
            accentColor={PALETTE.chargeFast}
            enterFrame={BENEFIT_2_FRAME}
          />
        </div>
      </div>

      {/* بخش پایینی: کارت پرسش تعاملی برای جذب کامنت + آیدی پیج */}
      <div style={{ width: '100%', minHeight: 350 }}>
        {showCtaCard && (
          <PaperCard
            delay={CTA_CARD_FRAME}
            bgColor={PALETTE.ink}
            shadowColor={PALETTE.chargeFast}
            padding="30px 34px"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 22,
                direction: 'rtl',
              }}
            >
              {/* متن سوال تعاملی */}
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: PALETTE.cardBg,
                  textAlign: 'center',
                  lineHeight: 1.5,
                }}
              >
                تو معمولاً صبر می‌کنی{' '}
                <MarkerHighlight
                  delay={CTA_CARD_FRAME + 22}
                  color={PALETTE.chargeSlow}
                >
                  ۱۰۰
                </MarkerHighlight>{' '}
                بشه یا همون{' '}
                <MarkerHighlight
                  delay={CTA_CARD_FRAME + 58}
                  color={PALETTE.chargeFast}
                >
                  ۸۰ درصد
                </MarkerHighlight>{' '}
                از شارژ می‌کشی؟
              </div>

              {/* دو گزینه بصری برای ترغیب مخاطب به نوشتن نظر در کامنت */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 20,
                  width: '100%',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    backgroundColor: PALETTE.cardBg,
                    color: PALETTE.ink,
                    border: `3.5px solid ${PALETTE.accentGold}`,
                    borderRadius: 16,
                    padding: '12px 18px',
                    textAlign: 'center',
                    fontSize: 28,
                    fontWeight: 900,
                    transform: `scale(${option1Pop * optionPulse})`,
                    opacity: interpolate(option1Pop, [0, 0.35], [0, 1], {
                      extrapolateRight: 'clamp',
                    }),
                  }}
                >
                  همون ۸۰٪ کافیه
                </div>

                <div
                  style={{
                    flex: 1,
                    backgroundColor: '#2B333D',
                    color: PALETTE.cardBg,
                    border: `3.5px solid ${PALETTE.chargeSlow}`,
                    borderRadius: 16,
                    padding: '12px 18px',
                    textAlign: 'center',
                    fontSize: 28,
                    fontWeight: 900,
                    transform: `scale(${option2Pop})`,
                    opacity: interpolate(option2Pop, [0, 0.35], [0, 1], {
                      extrapolateRight: 'clamp',
                    }),
                  }}
                >
                  تا ۱۰۰٪ صبر می‌کنم
                </div>
              </div>

              {/* آیدی پیج در منطقه کاملاً امن */}
              <div
                style={{
                  marginTop: 4,
                  fontSize: 30,
                  fontWeight: 800,
                  color: PALETTE.accentGold,
                  letterSpacing: 1.2,
                  direction: 'ltr',
                  fontFamily: TYPOGRAPHY.fontFamily,
                }}
              >
                {SCRIPT.handle}
              </div>
            </div>
          </PaperCard>
        )}
      </div>
    </SafeStage>
  );
};