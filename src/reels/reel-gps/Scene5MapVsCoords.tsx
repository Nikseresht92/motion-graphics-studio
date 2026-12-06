import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PALETTE, TIMING, TYPOGRAPHY } from './constants';

// تبدیل دقیق مختصات دوبعدی روی صفحه ایزومتریک به مختصات واقعی کادر (برای قرارگیری دقیق لیبل‌ها و پین‌ها)
const ISO_SCALE_Y = 0.56;
const COS45 = Math.SQRT1_2;

const projectIso = (u: number, v: number, cx: number, cy: number) => ({
  x: cx + (u - v) * COS45,
  y: cy + (u + v) * COS45 * ISO_SCALE_Y,
});

// چهار گوشه صفحه ایزومتریک برای کشیدن ستون‌های نور عمودی بین دو لایه
const CORNERS: Array<[number, number]> = [
  [-210, -210],
  [210, -210],
  [210, 210],
  [-210, 210],
];

export const Scene5MapVsCoords: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = TIMING.scene5MapVsCoords.duration; // ~522 frames
  const fade = TIMING.transitionFrames;

  // نقاط کلیدی داخلی صحنه (هماهنگ با نریشن ۱:۲۸ تا ۱:۴۸)
  const COORDS_BEAT = 72;   // «چون جی‌پی‌اس فقط چند تا عدد ساده بهت می‌ده...»
  const MAP_BEAT = 195;     // «اینترنت فقط برای اینه که عکس خیابون‌ها و اسم کوچه‌ها بیاد بالا...»
  const OFFLINE_BEAT = 345; // «اگه نقشه رو از قبل آفلاین ذخیره کرده باشی، بدون سیم‌کارت هم...»

  // ورود و خروج نرم کل صحنه
  const fadeIn = interpolate(frame, [0, fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, duration - fade), duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  // --- کارگردانی دوربین سینمایی ---
  const camScale = interpolate(frame, [0, duration], [0.97, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const floatY = Math.sin(frame * 0.036) * 7;

  // ورود صفحه پایه (لایه GPS)
  const basePlaneEntry = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 75 },
  });

  // ورود داده‌های هولوگرافیک مختصات
  const coordsReveal = spring({
    frame: Math.max(0, frame - COORDS_BEAT),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  // ورود لایه بالایی (عکس خیابان‌ها و کوچه‌ها = کار اینترنت)
  const mapLayerEntry = spring({
    frame: Math.max(0, frame - MAP_BEAT),
    fps,
    config: { damping: 18, stiffness: 80, mass: 1.1 },
  });

  // نشستن و قفل شدن لایه نقشه روی لایه GPS در حالت آفلاین
  const snapProgress = spring({
    frame: Math.max(0, frame - OFFLINE_BEAT),
    fps,
    config: { damping: 17, stiffness: 85, mass: 1.05 },
  });

  // موج نوری لحظه قفل شدن دو لایه روی هم
  const snapWave = interpolate(
    frame,
    [OFFLINE_BEAT + 16, OFFLINE_BEAT + 68],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  // کشیده شدن مسیر مسیریابی طلایی در حالت آفلاین
  const routeDraw = interpolate(
    frame,
    [OFFLINE_BEAT + 24, OFFLINE_BEAT + 92],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const routeDashOffset = -(frame * 2.2) % 36;

  // خط خوردن سیم‌کارت در حالت آفلاین
  const noSimStrike = interpolate(
    frame,
    [OFFLINE_BEAT + 32, OFFLINE_BEAT + 58],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // موقعیت عمودی دو صفحه ایزومتریک
  // لایه GPS در پایین؛ لایه نقشه ابتدا از بالا می‌آید و با فاصله ۱۸۵ پیکسل معلق می‌ماند،
  // سپس در فاز آفلاین پایین می‌آید و دقیقاً روی لایه GPS می‌نشیند (فاصله ۱۲ پیکسل برای حس شیشه‌ای).
  const baseCx = 540;
  const baseCy =
    1185 +
    interpolate(basePlaneEntry, [0, 1], [110, 0]) +
    interpolate(snapProgress, [0, 1], [0, -55]) +
    floatY;

  const hoverGap = interpolate(mapLayerEntry, [0, 1], [370, 205]);
  const currentGap = interpolate(snapProgress, [0, 1], [hoverGap, 14]);
  const mapCy = baseCy - currentGap;

  // مختصات نقطه آبی GPS روی لایه پایه و نقطه مقصد روی لایه نقشه
  const gpsBasePos = projectIso(0, 20, baseCx, baseCy);
  const gpsMapPos = projectIso(0, 20, baseCx, mapCy);
  const destPos = projectIso(155, -135, baseCx, mapCy);

  // برچسب اسم خیابان‌ها روی لایه نقشه (افقی و کاملاً خوانا)
  const street1Pos = projectIso(-125, -110, baseCx, mapCy);
  const street2Pos = projectIso(130, 115, baseCx, mapCy);

  // امواج تپنده نقطه آبی GPS
  const pulse1 = (frame % 50) / 50;
  const pulse2 = ((frame + 25) % 50) / 50;

  // --- کنترل تایپوگرافی ۴ مرحله‌ای معلق در بخش بالایی کادر (Safe Zone) ---
  const t1Op = Math.min(
    interpolate(frame, [6, 22], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [COORDS_BEAT - 12, COORDS_BEAT + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t2Op = Math.min(
    interpolate(frame, [COORDS_BEAT, COORDS_BEAT + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [MAP_BEAT - 12, MAP_BEAT + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t3Op = Math.min(
    interpolate(frame, [MAP_BEAT, MAP_BEAT + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [OFFLINE_BEAT - 12, OFFLINE_BEAT + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t4Op = interpolate(frame, [OFFLINE_BEAT, OFFLINE_BEAT + 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // میزان نمایان بودن ستون‌های اتصال عمودی (فقط وقتی دو لایه از هم جدا هستند)
  const pillarsOpacity =
    mapLayerEntry * interpolate(snapProgress, [0, 0.82], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        direction: 'rtl',
        fontFamily: TYPOGRAPHY.fontFamily,
        overflow: 'hidden',
      }}
    >
      {/* =================================================================
          بوم تمام‌صفحه سه‌بعدی ایزومتریک: تفکیک لایه GPS از لایه نقشه
      ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `scale(${camScale})`,
          transformOrigin: '50% 56%',
        }}
      >
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {/* هاله نور آبی زیر لایه پایه GPS */}
            <radialGradient id="s5-baseAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={PALETTE.gpsBlue} stopOpacity="0.34" />
              <stop offset="55%" stopColor="#0E5A78" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#030D11" stopOpacity="0" />
            </radialGradient>

            {/* سطح شیشه‌ای تیره لایه GPS */}
            <linearGradient id="s5-gpsSlab" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0D2F3D" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#071B24" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#040E13" stopOpacity="0.98" />
            </linearGradient>

            {/* سطح شیشه‌ای شفاف لایه نقشه خیابان‌ها */}
            <linearGradient id="s5-mapSlab" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#144554" stopOpacity="0.78" />
              <stop offset="55%" stopColor="#0A2833" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#061921" stopOpacity="0.88" />
            </linearGradient>

            {/* پرتو عمودی آبی نقطه GPS که از هر دو لایه می‌گذرد */}
            <linearGradient id="s5-gpsBeam" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.gpsBlue} stopOpacity="0.85" />
              <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
            </linearGradient>

            {/* ستون‌های نور عمودی گوشه‌ها بین دو لایه */}
            <linearGradient id="s5-cornerPillar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={PALETTE.amberGlow} stopOpacity="0.55" />
              <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0.2" />
            </linearGradient>

            <clipPath id="s5-isoSlabClip">
              <rect x="-235" y="-235" width="470" height="470" rx="34" />
            </clipPath>
          </defs>

          {/* هاله عمیق محیطی زیر مجموعه ایزومتریک */}
          <ellipse
            cx={baseCx}
            cy={baseCy + 40}
            rx="460"
            ry="250"
            fill="url(#s5-baseAura)"
            opacity={basePlaneEntry}
          />

          {/* ==========================================================
              لایه ۱ (زیرین): لایه خالص مختصات GPS (بدون هیچ خیابانی)
          ========================================================== */}
          <g opacity={basePlaneEntry}>
            {/* سایه و ضخامت سه‌بعدی لبه پایینی اسلب GPS */}
            <g
              transform={`translate(${baseCx}, ${baseCy + 16}) scale(1, ${ISO_SCALE_Y}) rotate(45)`}
            >
              <rect
                x="-235"
                y="-235"
                width="470"
                height="470"
                rx="34"
                fill="#02080B"
                opacity={0.9}
              />
            </g>

            {/* سطح اصلی اسلب GPS */}
            <g
              transform={`translate(${baseCx}, ${baseCy}) scale(1, ${ISO_SCALE_Y}) rotate(45)`}
            >
              <rect
                x="-235"
                y="-235"
                width="470"
                height="470"
                rx="34"
                fill="url(#s5-gpsSlab)"
                stroke={
                  snapProgress > 0.5 ? PALETTE.tealAccent : PALETTE.gpsBlue
                }
                strokeWidth={3}
                strokeOpacity={0.72}
              />

              {/* خطوط نصف‌النهار و مدار (شبکه ریاضی مختصات خالص) */}
              <g clipPath="url(#s5-isoSlabClip)">
                {[-160, -80, 0, 80, 160].map((pos) => (
                  <React.Fragment key={`coord-grid-${pos}`}>
                    <line
                      x1={pos}
                      y1="-235"
                      x2={pos}
                      y2="235"
                      stroke={PALETTE.gpsBlue}
                      strokeWidth={pos === 0 ? 2 : 1.1}
                      opacity={pos === 0 ? 0.42 : 0.16}
                    />
                    <line
                      x1="-235"
                      y1={pos}
                      x2="235"
                      y2={pos}
                      stroke={PALETTE.gpsBlue}
                      strokeWidth={pos === 0 ? 2 : 1.1}
                      opacity={pos === 0 ? 0.42 : 0.16}
                    />
                  </React.Fragment>
                ))}

                {/* دوایر راداری بسیار ظریف اطراف نقطه (0, 20) */}
                <circle
                  cx="0"
                  cy="20"
                  r="95"
                  fill="none"
                  stroke={PALETTE.gpsBlue}
                  strokeWidth={1.4}
                  strokeDasharray="6 10"
                  opacity={0.34}
                />
                <circle
                  cx="0"
                  cy="20"
                  r="175"
                  fill="none"
                  stroke={PALETTE.gpsBlue}
                  strokeWidth={1.2}
                  strokeDasharray="4 12"
                  opacity={0.22}
                />
              </g>
            </g>

            {/* امواج تپنده نقطه آبی روی لایه پایه GPS */}
            <g transform={`translate(${gpsBasePos.x}, ${gpsBasePos.y})`}>
              <ellipse
                cx="0"
                cy="0"
                rx={interpolate(pulse1, [0, 1], [16, 118])}
                ry={interpolate(pulse1, [0, 1], [9, 66])}
                fill="none"
                stroke={PALETTE.gpsBlue}
                strokeWidth={2.5}
                opacity={interpolate(pulse1, [0, 0.2, 1], [0, 0.72, 0])}
              />
              <ellipse
                cx="0"
                cy="0"
                rx={interpolate(pulse2, [0, 1], [16, 108])}
                ry={interpolate(pulse2, [0, 1], [9, 60])}
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={1.8}
                opacity={interpolate(pulse2, [0, 0.2, 1], [0, 0.5, 0])}
              />
              <circle cx="0" cy="0" r="24" fill={PALETTE.gpsBlue} opacity={0.3} />
              <circle cx="0" cy="0" r="11" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="7.5" fill={PALETTE.gpsBlue} />
            </g>

            {/* ستون نور عمودی GPS که به سمت بالا می‌تابد */}
            <rect
              x={gpsBasePos.x - 16}
              y={gpsBasePos.y - 340}
              width="32"
              height="340"
              fill="url(#s5-gpsBeam)"
              opacity={0.48 + coordsReveal * 0.28}
              style={{ mixBlendMode: 'screen' }}
            />
            <line
              x1={gpsBasePos.x}
              y1={gpsBasePos.y}
              x2={gpsBasePos.x}
              y2={gpsBasePos.y - 310}
              stroke="#BAE6FD"
              strokeWidth={2}
              strokeDasharray="5 8"
              opacity={0.75}
            />

            {/* برچسب کناری لایه ۱ (فقط وقتی دو لایه از هم جدا هستند) */}
            <g
              transform={`translate(175, ${baseCy + 115})`}
              opacity={0.35 + coordsReveal * 0.65}
            >
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill={PALETTE.gpsBlue}
                fontSize="23"
                fontWeight="800"
                fontFamily={TYPOGRAPHY.fontFamily}
                style={{ filter: 'drop-shadow(0 4px 14px rgba(2, 8, 11, 0.95))' }}
              >
                لایه GPS
              </text>
              <text
                x="0"
                y="30"
                textAnchor="middle"
                fill={PALETTE.textSecondary}
                fontSize="18"
                fontWeight="600"
                fontFamily={TYPOGRAPHY.fontFamily}
              >
                فقط اعداد مختصات
              </text>
            </g>
          </g>

          {/* ==========================================================
              ستون‌های نور اتصال بین ۴ گوشه لایه GPS و لایه نقشه (وقتی جدا هستند)
          ========================================================== */}
          {pillarsOpacity > 0.01 && (
            <g opacity={pillarsOpacity}>
              {CORNERS.map(([u, v], idx) => {
                const pBottom = projectIso(u, v, baseCx, baseCy);
                const pTop = projectIso(u, v, baseCx, mapCy);
                return (
                  <line
                    key={`pillar-${idx}`}
                    x1={pBottom.x}
                    y1={pBottom.y}
                    x2={pTop.x}
                    y2={pTop.y}
                    stroke="url(#s5-cornerPillar)"
                    strokeWidth={1.8}
                    strokeDasharray="6 8"
                  />
                );
              })}
            </g>
          )}

          {/* ==========================================================
              لایه ۲ (بالایی): لایه شیشه‌ای عکس خیابان‌ها و کوچه‌ها (اینترنت / آفلاین)
          ========================================================== */}
          {mapLayerEntry > 0.01 && (
            <g opacity={mapLayerEntry}>
              {/* ضخامت شیشه‌ای لبه پایینی لایه نقشه */}
              <g
                transform={`translate(${baseCx}, ${mapCy + 12}) scale(1, ${ISO_SCALE_Y}) rotate(45)`}
              >
                <rect
                  x="-235"
                  y="-235"
                  width="470"
                  height="470"
                  rx="34"
                  fill="#041218"
                  opacity={0.78}
                />
              </g>

              {/* سطح شیشه‌ای نقشه شهری */}
              <g
                transform={`translate(${baseCx}, ${mapCy}) scale(1, ${ISO_SCALE_Y}) rotate(45)`}
              >
                <rect
                  x="-235"
                  y="-235"
                  width="470"
                  height="470"
                  rx="34"
                  fill="url(#s5-mapSlab)"
                  stroke={
                    snapProgress > 0.45 ? PALETTE.tealAccent : PALETTE.amberGlow
                  }
                  strokeWidth={3.2}
                  strokeOpacity={0.85}
                />

                <g clipPath="url(#s5-isoSlabClip)">
                  {/* نوار ساحلی / رودخانه مینیمال در گوشه نقشه */}
                  <path
                    d="M -250 -140 Q -120 -175 -20 -120 T 250 -165 L 250 -250 L -250 -250 Z"
                    fill="#0E4A5C"
                    opacity={0.55}
                  />

                  {/* بلوک‌های ساختمانی سبک فلت بدون خط دور */}
                  <g fill="#123D4B" opacity={0.85}>
                    <rect x="-200" y="-92" width="88" height="72" rx="12" />
                    <rect x="-76" y="-92" width="110" height="72" rx="12" />
                    <rect x="74" y="-92" width="122" height="72" rx="12" />

                    <rect x="-200" y="18" width="88" height="94" rx="12" />
                    <rect x="74" y="18" width="122" height="90" rx="12" />

                    <rect x="-200" y="146" width="115" height="68" rx="12" />
                    <rect x="-48" y="146" width="95" height="68" rx="12" />
                    <rect x="82" y="146" width="115" height="68" rx="12" />
                  </g>

                  {/* پارک شهری سبز-فیروزه‌ای مینیمال */}
                  <rect
                    x="-76"
                    y="18"
                    width="112"
                    height="92"
                    rx="16"
                    fill="rgba(45, 212, 191, 0.2)"
                    stroke="rgba(45, 212, 191, 0.45)"
                    strokeWidth={2}
                  />

                  {/* شبکه خیابان‌های اصلی و کوچه‌ها */}
                  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {/* بلوارها */}
                    <path
                      d="M -240 -106 H 240 M -240 2 H 240 M -240 128 H 240 M -94 -240 V 240 M 54 -240 V 240"
                      stroke="#1B5A6B"
                      strokeWidth={18}
                    />
                    {/* خط نورانی میانی خیابان‌ها */}
                    <path
                      d="M -240 -106 H 240 M -240 2 H 240 M -240 128 H 240 M -94 -240 V 240 M 54 -240 V 240"
                      stroke="#4FB2C4"
                      strokeWidth={2.2}
                      strokeDasharray="12 14"
                      opacity={0.72}
                    />
                  </g>

                  {/* مسیر مسیریابی طلایی در حالت نقشه آفلاین (از GPS به مقصد) */}
                  {frame >= OFFLINE_BEAT + 18 && (
                    <g>
                      {/* هاله پهن مسیر */}
                      <path
                        d="M 0 20 L 0 2 L 54 2 L 54 -106 L 155 -106 L 155 -135"
                        fill="none"
                        stroke={PALETTE.amberGlow}
                        strokeWidth={18}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="460"
                        strokeDashoffset={460 * (1 - routeDraw)}
                        opacity={0.28}
                      />
                      {/* خط اصلی مسیر */}
                      <path
                        d="M 0 20 L 0 2 L 54 2 L 54 -106 L 155 -106 L 155 -135"
                        fill="none"
                        stroke={PALETTE.amberGlow}
                        strokeWidth={8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="460"
                        strokeDashoffset={460 * (1 - routeDraw)}
                      />
                      {/* جریان نورانی حرکت روی مسیر */}
                      <path
                        d="M 0 20 L 0 2 L 54 2 L 54 -106 L 155 -106 L 155 -135"
                        fill="none"
                        stroke="#FFF6DF"
                        strokeWidth={2.6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="10 14"
                        strokeDashoffset={routeDashOffset}
                        opacity={routeDraw}
                      />
                    </g>
                  )}
                </g>
              </g>

              {/* نقطه آبی GPS نشسته روی لایه نقشه (تراز عمودی دقیق با لایه زیرین) */}
              <g transform={`translate(${gpsMapPos.x}, ${gpsMapPos.y})`}>
                <circle cx="0" cy="0" r="24" fill={PALETTE.gpsBlue} opacity={0.28} />
                <circle cx="0" cy="0" r="12" fill="#FFFFFF" />
                <circle cx="0" cy="0" r="8.5" fill={PALETTE.gpsBlue} />
              </g>

              {/* اسم خیابان‌های خوانا و معلق روی لایه نقشه */}
              <g opacity={mapLayerEntry}>
                <text
                  x={street1Pos.x}
                  y={street1Pos.y - 10}
                  textAnchor="middle"
                  fill="#FFE2B8"
                  fontSize="20"
                  fontWeight="800"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{ filter: 'drop-shadow(0 4px 10px rgba(2, 8, 11, 0.95))' }}
                >
                  بلوار ساحلی
                </text>
                <text
                  x={street2Pos.x}
                  y={street2Pos.y + 8}
                  textAnchor="middle"
                  fill="#FFE2B8"
                  fontSize="19"
                  fontWeight="800"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{ filter: 'drop-shadow(0 4px 10px rgba(2, 8, 11, 0.95))' }}
                >
                  کوچه بهار
                </text>
              </g>

              {/* پین مقصد درخشان روی لایه نقشه در فاز آفلاین */}
              {routeDraw > 0.72 && (
                <g
                  transform={`translate(${destPos.x}, ${destPos.y - 18}) scale(${interpolate(
                    routeDraw,
                    [0.72, 1],
                    [0.2, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                  )})`}
                >
                  <circle cx="0" cy="0" r="28" fill={PALETTE.amberGlow} opacity={0.3} />
                  <path
                    d="M 0 18 C -14 2 -18 -6 -18 -14 A 18 18 0 1 1 18 -14 C 18 -6 14 2 0 18 Z"
                    fill={PALETTE.amberGlow}
                  />
                  <circle cx="0" cy="-14" r="6.5" fill="#06161D" />
                </g>
              )}

              {/* برچسب کناری لایه ۲ (وقتی از لایه GPS جدا است) */}
              <g
                transform={`translate(905, ${mapCy - 95})`}
                opacity={pillarsOpacity}
              >
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill={PALETTE.amberSoft}
                  fontSize="23"
                  fontWeight="800"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{ filter: 'drop-shadow(0 4px 14px rgba(2, 8, 11, 0.95))' }}
                >
                  لایه نقشه
                </text>
                <text
                  x="0"
                  y="30"
                  textAnchor="middle"
                  fill={PALETTE.textSecondary}
                  fontSize="18"
                  fontWeight="600"
                  fontFamily={TYPOGRAPHY.fontFamily}
                >
                  تصویر خیابان‌ها
                </text>
              </g>
            </g>
          )}

          {/* ==========================================================
              موج نوری فیروزه‌ای لحظه قفل شدن نقشه آفلاین روی GPS
          ========================================================== */}
          {snapWave > 0.01 && snapWave < 0.99 && (
            <ellipse
              cx={baseCx}
              cy={baseCy}
              rx={interpolate(snapWave, [0, 1], [140, 520])}
              ry={interpolate(snapWave, [0, 1], [78, 290])}
              fill="none"
              stroke={PALETTE.tealAccent}
              strokeWidth={interpolate(snapWave, [0, 1], [5, 1])}
              opacity={interpolate(snapWave, [0, 0.2, 1], [0, 0.85, 0])}
            />
          )}

          {/* ==========================================================
              داده‌های عددی هولوگرافیک GPS معلق در بالای ستون نور (بدون باکس)
          ========================================================== */}
          <g
            transform={`translate(${baseCx}, ${
              625 + interpolate(coordsReveal, [0, 1], [24, 0])
            })`}
            opacity={coordsReveal}
          >
            {/* هاله بسیار نرم پشت اعداد برای خوانایی مطلق */}
            <ellipse cx="0" cy="4" rx="340" ry="54" fill="#030D11" opacity={0.62} />

            <text
              x="0"
              y="-14"
              textAnchor="middle"
              fill={PALETTE.gpsBlue}
              fontSize="22"
              fontWeight="700"
              fontFamily={TYPOGRAPHY.fontFamily}
            >
              خروجی واقعی GPS (طول و عرض جغرافیایی)
            </text>
            <text
              x="0"
              y="32"
              textAnchor="middle"
              fill="#F5EFE6"
              fontSize="36"
              fontWeight="800"
              fontFamily={TYPOGRAPHY.monoFamily}
              direction="ltr"
              letterSpacing={1}
              style={{
                filter: 'drop-shadow(0 0 18px rgba(56, 189, 248, 0.65))',
              }}
            >
              27.1832° N  •  56.2666° E
            </text>
          </g>
        </svg>
      </AbsoluteFill>

      {/* =================================================================
          لایه تایپوگرافی سینمایی معلق در بخش بالایی (Safe Zone)
      ================================================================= */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {t1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t1Op,
              transform: `translateY(${interpolate(t1Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.gpsBlue,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(56, 189, 248, 0.62)',
              }}
            >
              پس یک سوال مهم...
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.32,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              چرا بدون اینترنت نقشه باز نمی‌شه؟
            </div>
          </div>
        )}

        {t2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t2Op,
              transform: `translateY(${interpolate(t2Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.gpsBlue,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(56, 189, 248, 0.65)',
              }}
            >
              چون GPS فقط...
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.3,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              چند تا عدد ساده بهت می‌ده
            </div>
          </div>
        )}

        {t3Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t3Op,
              transform: `translateY(${interpolate(t3Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.amberSoft,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(255, 138, 61, 0.62)',
              }}
            >
              کارِ اینترنت فقط همینه
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.32,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              نمایش عکس خیابون‌ها و کوچه‌ها
            </div>
          </div>
        )}

        {t4Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t4Op,
              transform: `translateY(${interpolate(t4Op, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.tealAccent,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(45, 212, 191, 0.68)',
              }}
            >
              با ذخیره نقشه آفلاین
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.32,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              بدون سیم‌کارت هم مسیرت روشنه!
            </div>
          </div>
        )}
      </div>

      {/* =================================================================
          نشانگر بسیار ظریف وضعیت آفلاین و بدون سیم‌کارت در پایین کادر (Safe Zone)
      ================================================================= */}
      {frame >= OFFLINE_BEAT + 8 && (
        <div
          style={{
            position: 'absolute',
            bottom: 430,
            left: 90,
            right: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 48,
            opacity: snapProgress,
            transform: `translateY(${interpolate(snapProgress, [0, 1], [22, 0])}px)`,
            pointerEvents: 'none',
          }}
        >
          {/* آیکون مینیمال سیم‌کارت خط‌خورده */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <svg width="34" height="38" viewBox="0 0 34 38">
              <path
                d="M 10 3 H 28 A 3 3 0 0 1 31 6 V 32 A 3 3 0 0 1 28 35 H 6 A 3 3 0 0 1 3 32 V 11 Z"
                fill="none"
                stroke="#6E95A0"
                strokeWidth={2.4}
              />
              <rect x="10" y="16" width="14" height="12" rx="2" fill="none" stroke="#6E95A0" strokeWidth={1.8} />
              <line
                x1="2"
                y1="34"
                x2={2 + 30 * noSimStrike}
                y2={34 - 30 * noSimStrike}
                stroke={PALETTE.coralAlert}
                strokeWidth={3.4}
                strokeLinecap="round"
              />
            </svg>
            <span
              style={{
                fontSize: 25,
                fontWeight: 700,
                color: '#F2A499',
                textShadow: '0 4px 14px rgba(2, 8, 11, 0.95)',
              }}
            >
              بدون سیم‌کارت
            </span>
          </div>

          {/* جداکننده نوری عمودی */}
          <div
            style={{
              width: 2,
              height: 30,
              background: 'rgba(182, 205, 210, 0.25)',
            }}
          />

          {/* وضعیت نقشه آفلاین فعال */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: PALETTE.tealAccent,
                boxShadow: `0 0 18px ${PALETTE.tealAccent}`,
              }}
            />
            <span
              style={{
                fontSize: 25,
                fontWeight: 800,
                color: PALETTE.tealAccent,
                textShadow: '0 4px 16px rgba(2, 8, 11, 0.95)',
              }}
            >
              نقشه آفلاین فعال ✓
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};