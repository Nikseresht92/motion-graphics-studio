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

export const Scene3EmptyLot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ۱. درصد زنده هماهنگ با موتور پارکینگ (۰ تا ۸۰ درصد)
  const chargePercent = getParkingChargePercent('fast-fill', frame);
  const reached80 = chargePercent >= 80;

  // ۲. ورود فنری نقشه پارکینگ
  const boardEntrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const boardScale = interpolate(boardEntrance, [0, 1], [0.9, 1]);
  const boardOpacity = interpolate(boardEntrance, [0, 0.35], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // ۳. مقدار عقربه سرعت‌سنج (بالا و پرانرژی در طول شارژ سریع)
  const baseSpeed = interpolate(frame, [0, 22], [0.25, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  // لرزش جزئی و زنده عقربه هنگام شارژ سریع
  const liveSpeed = reached80
    ? 0.85
    : Math.min(0.96, baseSpeed + Math.sin(frame * 0.35) * 0.035);

  // ۴. جهش ظریف عدد درصد هنگام رسیدن به ۸۰٪
  const badgePop = spring({
    frame: reached80 ? Math.max(0, frame - 404) : 0,
    fps,
    config: { damping: 10, stiffness: 180 },
  });
  const percentScale = reached80
    ? interpolate(badgePop, [0, 0.5, 1], [1, 1.14, 1])
    : 1;

  return (
    <SafeStage justifyContent="space-between" gap={18}>
      {/* بخش بالایی: برچسب بازه ۰ تا ۸۰ درصد و تیتر اصلی */}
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
          label={SCRIPT.emptyBadge}
          bgColor={PALETTE.chargeFast}
          textColor={PALETTE.cardBg}
          delay={0}
        />

        <WordReveal
          text={SCRIPT.emptyTitle}
          delay={6}
          stagger={3}
          fontSize={52}
          fontWeight={900}
          lineHeight={1.35}
        />
      </div>

      {/* بخش میانی: شبیه‌ساز زنده پارکینگ خالی و ورود سریع ۱۶ ماشین اول */}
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
          mode="fast-fill"
          width={640}
          showBatteryCap
          showLiveHeader
        />
      </div>

      {/* بخش پایینی: کارت وضعیت زنده شارژ سریع + نوار درصد + سرعت‌سنج */}
      <PaperCard
        delay={14}
        shadowColor={PALETTE.chargeFast}
        padding="22px 28px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            direction: 'rtl',
          }}
        >
          {/* ردیف بالا: توضیح کوتاه در راست + سرعت‌سنج و عدد درصد در چپ */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div
              style={{
                flex: 1,
                fontSize: 31,
                fontWeight: 800,
                color: PALETTE.ink,
                lineHeight: 1.48,
              }}
            >
              جا زیاده؛ ماشین‌ها{' '}
              <MarkerHighlight delay={24} color={PALETTE.accentGold}>
                سریع
              </MarkerHighlight>{' '}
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
              <SpeedGaugeVector value={liveSpeed} width={126} />
              <div
                style={{
                  minWidth: 106,
                  backgroundColor: reached80
                    ? PALETTE.chargeFast
                    : PALETTE.paperBg,
                  color: reached80 ? PALETTE.cardBg : PALETTE.chargeFast,
                  border: `4px solid ${PALETTE.ink}`,
                  borderRadius: 16,
                  padding: '8px 14px',
                  textAlign: 'center',
                  fontSize: 38,
                  fontWeight: 900,
                  fontFamily: TYPOGRAPHY.fontFamily,
                  transform: `scale(${percentScale})`,
                }}
              >
                {toPersianDigits(chargePercent)}٪
              </div>
            </div>
          </div>

          {/* ردیف پایین: نوار پیشرفت زنده با نشانگر خط ۸۰ درصد */}
          <div style={{ position: 'relative', width: '100%' }}>
            <div
              style={{
                width: '100%',
                height: 28,
                backgroundColor: '#EAE4D7',
                borderRadius: 14,
                border: `3.5px solid ${PALETTE.ink}`,
                overflow: 'hidden',
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  width: `${chargePercent}%`,
                  height: '100%',
                  backgroundColor: PALETTE.chargeFast,
                  borderRadius: '10px 0 0 10px',
                }}
              />
            </div>

            {/* نشانگر عمودی مرز ۸۰ درصد روی نوار پیشرفت */}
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