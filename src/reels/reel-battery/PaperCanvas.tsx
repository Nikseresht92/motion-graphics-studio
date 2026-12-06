import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PALETTE, SAFE_ZONE, TYPOGRAPHY } from './constants';

interface PaperCanvasProps {
  /** تغییر ظریف رنگ هاله پس‌زمینه در صورت نیاز هر صحنه */
  tintColor?: string;
}

/**
 * پس‌زمینه بافت کاغذی به سبک استودیو TED-Ed
 * بدون نیاز به عکس خارجی (تولید کامل با SVG و CSS)
 */
export const PaperCanvas: React.FC<PaperCanvasProps> = ({ tintColor }) => {
  const frame = useCurrentFrame();

  // تغییر بسیار نامحسوس بافت کاغذ هر ۴ فریم یک‌بار (حس استاپ‌موشن و دست‌ساز)
  const grainSeed = (Math.floor(frame / 4) % 12) + 1;

  // حرکت خیلی آرام شبکه نقاط پس‌زمینه برای زنده نگه داشتن تصویر
  const dotOffsetX = (frame * 0.15) % 36;
  const dotOffsetY = (frame * 0.1) % 36;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paperBg,
        overflow: 'hidden',
      }}
    >
      {/* لایه ۱: گرادینت گرم کاغذی برای عمق و نورپردازی مرکزی */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, ${PALETTE.paperBg} 0%, ${PALETTE.paperSecondary} 100%)`,
        }}
      />

      {/* لایه ۲: هاله رنگی بسیار ملایم در صورت نیاز */}
      {tintColor && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, ${tintColor} 0%, transparent 70%)`,
            opacity: 0.12,
          }}
        />
      )}

      {/* لایه ۳: شبکه نقاط ظریف شبیه دفتر طراحی (Dot Grid) */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${PALETTE.paperDot} 2px, transparent 2px)`,
          backgroundSize: '36px 36px',
          backgroundPosition: `${dotOffsetX}px ${dotOffsetY}px`,
          opacity: 0.75,
        }}
      />

      {/* لایه ۴: خطوط راهنمای بسیار محو استودیویی (حس نقشه و مهندسی) */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, opacity: 0.14 }}
      >
        {/* کادر حاشیه ظریف */}
        <rect
          x="36"
          y="36"
          width="1008"
          height="1848"
          rx="28"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="2"
          strokeDasharray="10 14"
        />

        {/* علامت‌های کالیبراسیون گوشه‌ها (+) */}
        <g stroke={PALETTE.ink} strokeWidth="2.5" strokeLinecap="round">
          {/* بالا چپ */}
          <line x1="68" y1="88" x2="92" y2="88" />
          <line x1="80" y1="76" x2="80" y2="100" />
          {/* بالا راست */}
          <line x1="988" y1="88" x2="1012" y2="88" />
          <line x1="1000" y1="76" x2="1000" y2="100" />
          {/* پایین چپ */}
          <line x1="68" y1="1832" x2="92" y2="1832" />
          <line x1="80" y1="1820" x2="80" y2="1844" />
          {/* پایین راست */}
          <line x1="988" y1="1832" x2="1012" y2="1832" />
          <line x1="1000" y1="1820" x2="1000" y2="1844" />
        </g>
      </svg>

      {/* لایه ۵: بافت فیبر کاغذ واقعی با SVG Noise (افکت گرین متحرک) */}
      <svg
        width="1080"
        height="1920"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.06,
          pointerEvents: 'none',
          mixBlendMode: 'multiply',
        }}
      >
        <filter id="ted-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            seed={grainSeed}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ted-paper-grain)" />
      </svg>

      {/* لایه ۶: سایه نرم لبه‌ها (Vignette) برای تمرکز نگاه به وسط کادر */}
      <AbsoluteFill
        style={{
          boxShadow: 'inset 0 0 180px rgba(28, 34, 41, 0.14)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

interface SafeStageProps {
  children: React.ReactNode;
  justifyContent?: React.CSSProperties['justifyContent'];
  alignItems?: React.CSSProperties['alignItems'];
  gap?: number;
}

/**
 * قاب استاندارد محتوا برای تمام صحنه‌ها
 * تضمین می‌کند کل متن‌ها و گرافیک‌ها دقیقاً در منطقه امن اینستاگرام قرار بگیرند
 */
export const SafeStage: React.FC<SafeStageProps> = ({
  children,
  justifyContent = 'center',
  alignItems = 'center',
  gap = 36,
}) => {
  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE_ZONE.paddingTop,
        paddingBottom: SAFE_ZONE.paddingBottom,
        paddingLeft: SAFE_ZONE.paddingLeft,
        paddingRight: SAFE_ZONE.paddingRight,
        display: 'flex',
        flexDirection: 'column',
        justifyContent,
        alignItems,
        gap,
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};