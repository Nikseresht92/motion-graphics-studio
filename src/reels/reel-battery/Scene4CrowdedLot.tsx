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
import { ParkingEngine, getParkingChargePercent } from './ParkingEngine';
import { SpeedGaugeVector } from './IconsVector';

/** تبدیل اعداد انگلیسی به فارسی */
const toPersianDigits = (value: number | string): string => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
};

export const Scene4CrowdedLot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ۱. درصد زنده هماهنگ با پارک شدن ۴ ماشین آخر (۸۰ تا ۱۰۰ درصد)
  const chargePercent = getParkingChargePercent('crowded-search', frame);
  const extraPercent = Math.max(0, chargePercent - 80);
  const remainingSpots = Math.max(0, Math.round((100 - chargePercent) / 5));
  const reached100 = chargePercent >= 100;

  // ۲. ورود نرم نقشه پارکینگ (هم‌راستا با ابعاد صحنه ۳ برای پیوستگی بصری)
  const boardEntrance = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 125 },
  });

  const boardScale = interpolate(boardEntrance, [0, 1], [0.95, 1]);
  const boardOpacity = interpolate(boardEntrance, [0, 0.3], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // ۳. افت ناگهانی عقربه سرعت‌سنج از سرعت بالا به حالت آهسته و محتاطانه
  const baseSpeed = interpolate(frame, [0, 26], [0.86, 0.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.1)),
  });

  // نوسان بسیار ملایم عقربه هنگام ترمز و جستجو در راهروها
  const liveSpeed = reached100
    ? 0.12
    : Math.max(0.08, baseSpeed + Math.sin(frame * 0.18) * 0.045);

  // ۴. جهش کوتاه عدد درصد هنگام رسیدن به ۱۰۰٪
  const completePop = spring({
    frame: reached100 ? Math.max(0, frame - 525) : 0,
    fps,
    config: { damping: 10, stiffness: 170 },
  });
  const percentScale = reached100
    ? interpolate(completePop, [0, 0.5, 1], [1, 1.14, 1])
    : 1;

  return (
    <SafeStage justifyContent="space-between" gap={18}>
      {/* بخش بالایی: برچسب بازه ۸۰ تا ۱۰۰ درصد و تیتر اصلی */}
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
          label={SCRIPT.crowdedBadge}
          bgColor={PALETTE.chargeSlow}
          textColor={PALETTE.cardBg}
          delay={0}
        />

        <WordReveal
          text={SCRIPT.crowdedTitle}
          delay={6}
          stagger={3}
          fontSize={52}
          fontWeight={900}
          lineHeight={1.35}
        />
      </div>

      {/* بخش میانی: شبیه‌ساز پارکینگ شلوغ با ۴ جای خالی چشمک‌زن و حرکت محتاطانه */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${boardScale})`,
          opacity: boardOpacity,
        }}
      >
        <ParkingEngine
          mode="crowded-search"
          width={640}
          showBatteryCap
          showLiveHeader
        />
      </div>

      {/* بخش پایینی: کارت وضعیت شارژ محتاطانه + شمارنده جای خالی + نوار دوتکه */}
      <PaperCard
        delay={12}
        shadowColor={PALETTE.chargeSlow}
        padding="22px 28px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            direction: 'rtl',
          }}
        >
          {/* ردیف بالا: توضیح و شمارنده جای خالی در راست + سرعت‌سنج و درصد در چپ */}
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
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  color: PALETTE.ink,
                  lineHeight: 1.45,
                }}
              >
                ورود با{' '}
                <MarkerHighlight delay={22} color={PALETTE.accentGold}>
                  سرعت کم و احتیاط
                </MarkerHighlight>{' '}
                به جاهای خالی
              </div>

              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: reached100 ? PALETTE.chargeFast : PALETTE.accentRed,
                }}
              >
                {reached100
                  ? 'ظرفیت پارکینگ کامل پُر شد'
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
              <SpeedGaugeVector value={liveSpeed} width={126} />
              <div
                style={{
                  minWidth: 112,
                  backgroundColor: reached100
                    ? PALETTE.chargeSlow
                    : PALETTE.paperBg,
                  color: reached100 ? PALETTE.cardBg : PALETTE.chargeSlow,
                  border: `4px solid ${PALETTE.ink}`,
                  borderRadius: 16,
                  padding: '8px 12px',
                  textAlign: 'center',
                  fontSize: 36,
                  fontWeight: 900,
                  fontFamily: TYPOGRAPHY.fontFamily,
                  transform: `scale(${percentScale})`,
                }}
              >
                {toPersianDigits(chargePercent)}٪
              </div>
            </div>
          </div>

          {/* ردیف پایین: نوار پیشرفت دوتکه (۸۰٪ سبز ثابت + ۲۰٪ نارنجی در حال پر شدن) */}
          <div style={{ position: 'relative', width: '100%' }}>
            <div
              style={{
                width: '100%',
                height: 28,
                backgroundColor: '#EAE4D7',
                borderRadius: 14,
                border: `3.5px solid ${PALETTE.ink}`,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'row',
                direction: 'ltr',
              }}
            >
              {/* ۸۰ درصد اول (سبز ثابت از صحنه قبل) */}
              <div
                style={{
                  width: '80%',
                  height: '100%',
                  backgroundColor: PALETTE.chargeFast,
                }}
              />
              {/* ۲۰ درصد آخر (نارنجی آهسته) */}
              <div
                style={{
                  width: `${extraPercent}%`,
                  height: '100%',
                  backgroundColor: PALETTE.chargeSlow,
                }}
              />
            </div>

            {/* خط مرزی ۸۰ درصد */}
            <div
              style={{
                position: 'absolute',
                left: '80%',
                top: -5,
                bottom: -5,
                width: 4,
                backgroundColor: PALETTE.accentRed,
                borderRadius: 2,
              }}
            />
          </div>
        </div>
      </PaperCard>
    </SafeStage>
  );
};