import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PALETTE, TIMING, TYPOGRAPHY, toPersianDigits } from './constants';

// چراغ‌های بسیار ریز شهرها روی نیمه تاریک قوس کره زمین (تولید قطعی)
const EARTH_CITY_LIGHTS = Array.from({ length: 28 }, (_, i) => {
  const s1 = Math.sin(i * 31.7 + 2.1) * 29183.4;
  const s2 = Math.sin(i * 67.3 + 5.9) * 18421.8;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  // پخش روی قوس بالای دایره زمین (cx=540, cy=2180, r=920)
  const angle = -Math.PI / 2 + (r1 - 0.5) * 0.92;
  const dist = 855 + r2 * 48;
  return {
    id: i,
    x: 540 + Math.cos(angle) * dist,
    y: 2180 + Math.sin(angle) * dist,
    r: 1.4 + r2 * 2.2,
    opacity: 0.28 + r1 * 0.55,
  };
});

// باران بسیار لطیف و مایل در صحنه طوفان
const STORM_RAIN = Array.from({ length: 30 }, (_, i) => {
  const s1 = Math.sin(i * 19.3 + 4.4) * 38121.7;
  const s2 = Math.sin(i * 83.1 + 1.2) * 19283.5;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: r1 * 1160 - 40,
    y: r2 * 1920,
    len: 26 + r2 * 38,
    speed: 14 + r1 * 12,
    opacity: 0.08 + r2 * 0.14,
  };
});

export const Scene3OrbitLightning: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { duration, lightningOffset } = TIMING.scene3OrbitLightning;
  const fade = TIMING.transitionFrames;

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

  // ترنزیشن سینمایی (شیرجه از مدار به دل ابرهای طوفانی) روی lightningOffset
  const switchStart = lightningOffset - 16;
  const switchEnd = lightningOffset + 16;

  const orbitOpacity = interpolate(
    frame,
    [0, 18, switchStart, switchEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const orbitDiveScale = interpolate(
    frame,
    [0, switchStart, switchEnd],
    [1.0, 1.07, 1.24],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const stormOpacity = interpolate(
    frame,
    [switchStart + 6, switchEnd + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const lFrame = Math.max(0, frame - lightningOffset);
  const stormDuration = Math.max(1, duration - lightningOffset);

  // =================================================================
  // متغیرهای پرده ۱: مدار ۲۰٬۰۰۰ کیلومتری، ساعت اتمی و سفر نور به زمین
  // =================================================================
  const orbitDrift = interpolate(frame, [0, lightningOffset], [-42, 48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ورود نمایشگر هولوگرافیک ساعت اتمی همزمان با «من اینجام، و ساعت دقیق الان اینه»
  const clockReveal = spring({
    frame: Math.max(0, frame - 155),
    fps,
    config: { damping: 18, stiffness: 85 },
  });

  // لحظه توضیح محاسبه تاخیر توسط گوشی (حدود ۶ ثانیه آخر پرده ۱)
  const delayCueFrame = Math.max(290, lightningOffset - 175);
  const delayReveal = spring({
    frame: Math.max(0, frame - delayCueFrame),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  // ساعت اتمی زنده با دقت میلی‌ثانیه
  const totalMs = Math.floor((frame / fps) * 1000);
  const secVal = (12 + Math.floor(totalMs / 1000)) % 60;
  const msVal = totalMs % 1000;
  const atomicClockStr = `14:30:${String(secVal).padStart(2, '0')}.${String(
    msVal
  ).padStart(3, '0')}`;

  // موقعیت ماهواره اصلی در مدار
  const heroSatX = 540 + orbitDrift * 0.45;
  const heroSatY = 678 + Math.sin(frame * 0.04) * 8;
  const earthDotX = 540;
  const earthDotY = 1272;

  // پالس‌های نوریِ پیام در حال سفر از ماهواره به زمین
  const orbitalPulses = [0, 1, 2, 3].map((idx) => {
    const cycle = ((frame * 0.02 + idx / 4) % 1 + 1) % 1;
    const x = interpolate(cycle, [0, 1], [heroSatX, earthDotX]);
    const y = interpolate(cycle, [0, 1], [heroSatY + 48, earthDotY]);
    const op = interpolate(cycle, [0, 0.14, 0.85, 1], [0, 1, 0.85, 0]);
    const r = interpolate(cycle, [0, 1], [5, 11]);
    return { x, y, op, r };
  });

  // =================================================================
  // متغیرهای پرده ۲: طوفان شبانه، آذرخش واقعی و امواج صوتی رعد
  // =================================================================
  const stormCamScale = interpolate(lFrame, [0, stormDuration], [1.05, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const cloudParallax = interpolate(lFrame, [0, stormDuration], [-24, 28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // لحظه زدن صاعقه اول (اصلی) و یک درخشش ضعیف‌تر در اواخر صحنه
  const strike1Start = 24;
  const boltIntensity =
    lFrame >= strike1Start
      ? interpolate(
          lFrame,
          [
            strike1Start,
            strike1Start + 2,
            strike1Start + 7,
            strike1Start + 12,
            strike1Start + 18,
            strike1Start + 28,
            strike1Start + 42,
          ],
          [0, 1, 0.35, 0.96, 0.22, 0.45, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  // لرزش کوتاه دوربین روی برخورد آذرخش
  const thunderShakeX =
    lFrame >= strike1Start && lFrame < strike1Start + 16
      ? Math.sin((lFrame - strike1Start) * 2.4) *
        interpolate(lFrame, [strike1Start, strike1Start + 16], [7, 0])
      : 0;

  // حرکت آهسته امواج صوتی رعد از محل صاعقه (x=310, y=940) تا شنونده روی تپه (x=820, y=1260)
  const soundStart = strike1Start + 16;
  const soundDur = 128;
  const soundProgress = interpolate(
    lFrame,
    [soundStart, soundStart + soundDur],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    }
  );

  // کرنومتر زنده بین نور و صدا
  const timerOpacity = interpolate(
    lFrame,
    [strike1Start + 6, strike1Start + 20],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const elapsedSec = interpolate(soundProgress, [0, 1], [0, 3.0]);
  const stormTimerStr = `${toPersianDigits(elapsedSec.toFixed(1))} ثانیه`;

  // لحظه رسیدن صدا به شنونده و آشکار شدن فاصله
  const arrivalPop = spring({
    frame: Math.max(0, lFrame - (soundStart + soundDur - 8)),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  // لحظه تعمیم مثال به گوشی و GPS (اواخر پرده ۲)
  const gpsConnectReveal = spring({
    frame: Math.max(0, lFrame - (soundStart + soundDur + 36)),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  // --- تایپوگرافی سینمایی معلق در بخش بالایی کادر ---
  const t1aOpacity = Math.min(
    interpolate(frame, [10, 28], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [delayCueFrame - 16, delayCueFrame + 2], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t1bOpacity = Math.min(
    interpolate(frame, [delayCueFrame, delayCueFrame + 20], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [switchStart - 4, switchStart + 14], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t2aOpacity = Math.min(
    interpolate(lFrame, [6, 24], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(
      lFrame,
      [soundStart + soundDur + 24, soundStart + soundDur + 42],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    )
  );

  const t2bOpacity = interpolate(
    lFrame,
    [soundStart + soundDur + 36, soundStart + soundDur + 56],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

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
          پرده ۱: نمای سینمایی فضا، قوس زمین در شب و مدار ماهواره‌ها
      ================================================================= */}
      {orbitOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: orbitOpacity,
            transform: `scale(${orbitDiveScale})`,
            transformOrigin: '50% 66%',
          }}
        >
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ width: '100%', height: '100%', overflow: 'visible' }}
          >
            <defs>
              {/* گرادینت بدنه زمین در شب */}
              <radialGradient id="s3-earthBody" cx="50%" cy="6%" r="65%">
                <stop offset="0%" stopColor="#1B5668" />
                <stop offset="32%" stopColor="#0C2C37" />
                <stop offset="68%" stopColor="#06171E" />
                <stop offset="100%" stopColor="#02080B" />
              </radialGradient>

              {/* هاله جوی درخشان دور قوس کره زمین */}
              <radialGradient id="s3-earthAtmo" cx="50%" cy="50%" r="50%">
                <stop offset="86%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
                <stop offset="94%" stopColor={PALETTE.tealAccent} stopOpacity="0.48" />
                <stop offset="97.5%" stopColor="#C8F4FF" stopOpacity="0.62" />
                <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
              </radialGradient>

              {/* نور گرم طلایی لبه افق زمین (Sun Terminator) */}
              <linearGradient id="s3-horizonRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={PALETTE.tealAccent} stopOpacity="0.15" />
                <stop offset="48%" stopColor={PALETTE.gpsBlue} stopOpacity="0.72" />
                <stop offset="78%" stopColor={PALETTE.amberGlow} stopOpacity="0.85" />
                <stop offset="100%" stopColor={PALETTE.amberGlow} stopOpacity="0.1" />
              </linearGradient>

              {/* پرتو حجمی پیام از ماهواره به گیرنده روی زمین */}
              <linearGradient id="s3-satBeam" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFE8B5" stopOpacity="0.5" />
                <stop offset="40%" stopColor={PALETTE.amberGlow} stopOpacity="0.22" />
                <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0.04" />
              </linearGradient>

              {/* هاله ماهواره اصلی */}
              <radialGradient id="s3-heroSatGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE4AC" stopOpacity="0.52" />
                <stop offset="45%" stopColor={PALETTE.amberGlow} stopOpacity="0.16" />
                <stop offset="100%" stopColor="#051318" stopOpacity="0" />
              </radialGradient>

              {/* گرادینت بال خورشیدی بدون خط دور */}
              <linearGradient id="s3-solarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2D8094" />
                <stop offset="100%" stopColor="#123D49" />
              </linearGradient>
            </defs>

            {/* سه قوس مداری ظریف و متقاطع در اعماق فضا (حس شبکه ده‌ها ماهواره) */}
            <path
              d="M -120 790 Q 540 520 1200 790"
              fill="none"
              stroke="#FFE0AC"
              strokeWidth={1.6}
              strokeDasharray="6 14"
              opacity={0.34}
            />
            <path
              d="M -100 940 Q 540 620 1180 940"
              fill="none"
              stroke="#82C9D9"
              strokeWidth={1.2}
              strokeDasharray="4 16"
              opacity={0.22}
            />
            <path
              d="M -80 610 Q 540 830 1160 610"
              fill="none"
              stroke="#82C9D9"
              strokeWidth={1}
              strokeDasharray="3 18"
              opacity={0.18}
            />

            {/* ماهواره‌های دوردست روی مدارهای دیگر برای حس «ده‌ها ماهواره» */}
            {[
              { x: 185 + orbitDrift * 0.9, y: 725, s: 0.42, rot: -18 },
              { x: 895 + orbitDrift * 0.85, y: 735, s: 0.45, rot: 16 },
              { x: 315 - orbitDrift * 0.6, y: 808, s: 0.3, rot: -10 },
              { x: 775 - orbitDrift * 0.5, y: 825, s: 0.28, rot: 12 },
            ].map((ms, idx) => (
              <g
                key={`mini-sat-${idx}`}
                transform={`translate(${ms.x}, ${ms.y}) rotate(${ms.rot}) scale(${ms.s})`}
                opacity={0.72}
              >
                <circle cx="0" cy="0" r="44" fill={PALETTE.amberGlow} opacity={0.18} />
                <rect x="-58" y="-14" width="38" height="28" rx="4" fill="#1D5A69" />
                <rect x="20" y="-14" width="38" height="28" rx="4" fill="#1D5A69" />
                <rect x="-16" y="-20" width="32" height="40" rx="7" fill="#E6DCCE" />
                <circle cx="0" cy="0" r="7" fill={PALETTE.amberGlow} />
              </g>
            ))}

            {/* مخروط نور و خط سیگنال از ماهواره اصلی به سطح زمین */}
            <path
              d={`M ${heroSatX - 18} ${heroSatY + 42} L ${heroSatX + 18} ${
                heroSatY + 42
              } L ${earthDotX + 115} ${earthDotY + 25} L ${
                earthDotX - 115
              } ${earthDotY + 25} Z`}
              fill="url(#s3-satBeam)"
              style={{ mixBlendMode: 'screen' }}
            />
            <line
              x1={heroSatX}
              y1={heroSatY + 44}
              x2={earthDotX}
              y2={earthDotY}
              stroke={PALETTE.amberSoft}
              strokeWidth={1.8}
              strokeDasharray="6 10"
              opacity={0.4 + delayReveal * 0.45}
            />

            {/* ذرات پالس پیام در حال فرود از فضا به زمین */}
            {orbitalPulses.map((p, idx) => (
              <g key={`op-${idx}`} opacity={p.op}>
                <circle cx={p.x} cy={p.y} r={p.r * 2.5} fill={PALETTE.amberGlow} opacity={0.22} />
                <circle cx={p.x} cy={p.y} r={p.r} fill="#FFF3D4" />
              </g>
            ))}

            {/* ماهواره قهرمان (Hero Satellite) در میانه بالایی */}
            <g
              transform={`translate(${heroSatX}, ${heroSatY}) rotate(${
                Math.sin(frame * 0.028) * 3.2
              }) scale(1.12)`}
            >
              <circle cx="0" cy="0" r="185" fill="url(#s3-heroSatGlow)" />

              {/* بال خورشیدی چپ */}
              <rect x="-138" y="-24" width="92" height="48" rx="7" fill="url(#s3-solarGrad)" />
              <rect x="-130" y="-17" width="36" height="34" rx="3" fill="#226878" opacity={0.75} />
              <rect x="-88" y="-17" width="36" height="34" rx="3" fill="#226878" opacity={0.55} />

              {/* بال خورشیدی راست */}
              <rect x="46" y="-24" width="92" height="48" rx="7" fill="url(#s3-solarGrad)" />
              <rect x="54" y="-17" width="36" height="34" rx="3" fill="#226878" opacity={0.55} />
              <rect x="96" y="-17" width="36" height="34" rx="3" fill="#226878" opacity={0.75} />

              {/* بازو و بدنه مرکزی */}
              <rect x="-48" y="-4" width="96" height="8" rx="4" fill="#CFAF72" />
              <rect x="-28" y="-36" width="56" height="72" rx="13" fill="#EFE6D8" />
              <path
                d="M 2 -36 H 15 A 13 13 0 0 1 28 -23 V 23 A 13 13 0 0 1 15 36 H 2 Z"
                fill="#BFB5A8"
              />
              <circle cx="0" cy="-4" r="13" fill={PALETTE.amberGlow} />
              <circle
                cx="0"
                cy="-4"
                r="6"
                fill="#FFF8E6"
                opacity={0.75 + 0.25 * Math.sin(frame * 0.22)}
              />
              {/* دیش فرستنده */}
              <path d="M -20 38 Q 0 56 20 38 Z" fill="#DDB56B" />
              <circle cx="0" cy="52" r="5" fill="#FFF3D1" />
            </g>

            {/* نمایشگر هولوگرافیک ساعت اتمی معلق (بدون باکس سنگین) */}
            <g
              transform={`translate(540, ${
                925 - interpolate(clockReveal, [0, 1], [-22, 0])
              })`}
              opacity={clockReveal}
            >
              {/* هاله تاریک بسیار نرم پشت متن برای خوانایی مطلق */}
              <ellipse cx="0" cy="6" rx="260" ry="64" fill="#041016" opacity={0.68} />

              {/* خط نورانی ظریف بالا و پایین */}
              <line
                x1="-185"
                y1="-40"
                x2="185"
                y2="-40"
                stroke={PALETTE.amberGlow}
                strokeWidth={1.4}
                opacity={0.45}
              />
              <text
                x="0"
                y="-10"
                textAnchor="middle"
                fill={PALETTE.amberSoft}
                fontSize="24"
                fontWeight="700"
                fontFamily={TYPOGRAPHY.fontFamily}
              >
                «من اینجام، و ساعت دقیقِ الان:»
              </text>
              <text
                x="0"
                y="40"
                textAnchor="middle"
                fill="#FFF6E5"
                fontSize="44"
                fontWeight="800"
                fontFamily={TYPOGRAPHY.monoFamily}
                direction="ltr"
                letterSpacing={1.5}
                style={{
                  filter: 'drop-shadow(0 0 18px rgba(255, 138, 61, 0.72))',
                }}
              >
                {atomicClockStr}
              </text>
            </g>

            {/* برچسب خیلی ظریف ارتفاع ۲۰٬۰۰۰ کیلومتر در حاشیه چپ */}
            <g opacity={0.65}>
              <line
                x1="158"
                y1="720"
                x2="158"
                y2="1240"
                stroke="#85B8C4"
                strokeWidth={1.4}
                strokeDasharray="4 10"
                opacity={0.45}
              />
              <circle cx="158" cy="720" r="4" fill={PALETTE.amberSoft} />
              <circle cx="158" cy="1240" r="4" fill={PALETTE.tealAccent} />
              <text
                x="158"
                y="988"
                textAnchor="middle"
                fill="#D4E8EC"
                fontSize="22"
                fontWeight="700"
                fontFamily={TYPOGRAPHY.fontFamily}
                transform="rotate(-90 158 988)"
                letterSpacing={1}
              >
                ۲۰٬۰۰۰ کیلومتر ارتفاع
              </text>
            </g>

            {/* کره زمین در بخش پایینی کادر با هاله اتمسفر سینمایی */}
            <circle cx="540" cy="2180" r="975" fill="url(#s3-earthAtmo)" />
            <circle cx="540" cy="2180" r="920" fill="url(#s3-earthBody)" />

            {/* قوس نورانی افق جو زمین */}
            <path
              d="M -60 1478 Q 540 1052 1140 1478"
              fill="none"
              stroke="url(#s3-horizonRim)"
              strokeWidth={5}
            />

            {/* نقاط بسیار ظریف نور شهرها در شبِ زمین */}
            {EARTH_CITY_LIGHTS.map((c) => (
              <circle
                key={`city-${c.id}`}
                cx={c.x}
                cy={c.y}
                r={c.r}
                fill="#FFD89E"
                opacity={c.opacity}
              />
            ))}

            {/* نقطه آبی گوشی روی سطح زمین */}
            <g transform={`translate(${earthDotX}, ${earthDotY})`}>
              <circle
                cx="0"
                cy="0"
                r={interpolate((frame % 48) / 48, [0, 1], [12, 74])}
                fill="none"
                stroke={PALETTE.gpsBlue}
                strokeWidth={2.4}
                opacity={interpolate((frame % 48) / 48, [0, 0.2, 1], [0, 0.72, 0])}
              />
              <circle cx="0" cy="0" r="30" fill={PALETTE.gpsBlue} opacity={0.28} />
              <circle cx="0" cy="0" r="13" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="9.5" fill={PALETTE.gpsBlue} />
            </g>

            {/* نمایش بسیار تمیز زمان سفر سیگنال در اواخر پرده ۱ */}
            <g
              transform={`translate(540, ${
                1388 - interpolate(delayReveal, [0, 1], [-18, 0])
              })`}
              opacity={delayReveal}
            >
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#BAE6FD"
                fontSize="30"
                fontWeight="800"
                fontFamily={TYPOGRAPHY.fontFamily}
                style={{
                  filter: 'drop-shadow(0 0 18px rgba(56, 189, 248, 0.7))',
                }}
              >
                تاخیر رسیدن پیام ≈ ۰.۰۶۷ ثانیه
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* =================================================================
          پرده ۲: طوفان شبانه Mid-Century، آذرخش حجمی و سیلوئت شنونده
      ================================================================= */}
      {stormOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: stormOpacity,
            transform: `translate(${thunderShakeX}px, 0) scale(${stormCamScale})`,
            transformOrigin: '50% 55%',
          }}
        >
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ width: '100%', height: '100%', overflow: 'visible' }}
          >
            <defs>
              {/* درخشش سراسری آسمان و ابرها لحظه برخورد صاعقه */}
              <radialGradient id="s3-stormFlashSky" cx="32%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.88" />
                <stop offset="35%" stopColor={PALETTE.amberGlow} stopOpacity="0.34" />
                <stop offset="72%" stopColor="#226678" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#041015" stopOpacity="0" />
              </radialGradient>

              {/* هاله درونی ابر وقتی صاعقه از شکم آن بیرون می‌زند */}
              <radialGradient id="s3-cloudBellyGlow" cx="50%" cy="85%" r="58%">
                <stop offset="0%" stopColor="#FFF4D1" stopOpacity="0.95" />
                <stop offset="42%" stopColor={PALETTE.amberGlow} stopOpacity="0.55" />
                <stop offset="100%" stopColor={PALETTE.amberGlow} stopOpacity="0" />
              </radialGradient>

              {/* گرادینت کوه‌های طوفانی دور */}
              <linearGradient id="s3-stormMtn" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#123844" />
                <stop offset="100%" stopColor="#051319" />
              </linearGradient>

              {/* مه سنگین کف دره بین طوفان و شنونده */}
              <linearGradient id="s3-valleyFog" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#266473" stopOpacity="0" />
                <stop offset="50%" stopColor="#266473" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#040D11" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* درخشش لحظه‌ای آسمان هنگام رعدوبرق */}
            <rect
              x="-60"
              y="-60"
              width="1200"
              height="2040"
              fill="url(#s3-stormFlashSky)"
              opacity={boltIntensity * 0.72}
            />

            {/* رشته‌کوه دوردست زیر طوفان */}
            <path
              d="M -60 1280 L 140 1135 L 315 1190 L 490 1095 L 690 1185 L 910 1120 L 1140 1210 L 1140 1650 L -60 1650 Z"
              fill="url(#s3-stormMtn)"
              opacity={0.85}
            />

            {/* نورپردازی لبه کوه دور لحظه صاعقه */}
            <path
              d="M 140 1135 L 315 1190 L 490 1095"
              fill="none"
              stroke="#FFE7B3"
              strokeWidth={3.5}
              opacity={boltIntensity * 0.85}
            />

            {/* لایه مِه مرطوب دره */}
            <rect x="-40" y="1080" width="1160" height="320" fill="url(#s3-valleyFog)" />

            {/* صاعقه اصلی چندشاخه و طبیعی (با هاله گرم + هسته سفید تیز) */}
            {boltIntensity > 0.01 && (
              <g opacity={boltIntensity}>
                {/* هاله گرم پشت صاعقه */}
                <path
                  d="M 326 700 L 268 835 L 318 852 L 244 1020 L 298 1032 L 222 1210"
                  fill="none"
                  stroke={PALETTE.amberGlow}
                  strokeWidth={28}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.35}
                />
                <path
                  d="M 326 700 L 268 835 L 318 852 L 244 1020 L 298 1032 L 222 1210"
                  fill="none"
                  stroke="#FFE6A8"
                  strokeWidth={11}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.78}
                />
                {/* هسته سفید درخشان */}
                <path
                  d="M 326 700 L 268 835 L 318 852 L 244 1020 L 298 1032 L 222 1210"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* شاخه‌های فرعی ظریف */}
                <path
                  d="M 294 844 L 368 928 L 352 978"
                  fill="none"
                  stroke="#FFF4D4"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  opacity={0.85}
                />
                <path
                  d="M 262 978 L 192 1045 L 178 1090"
                  fill="none"
                  stroke="#FFF4D4"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  opacity={0.75}
                />
                {/* انفجار نوری محل برخورد به زمین */}
                <ellipse
                  cx="222"
                  cy="1210"
                  rx="130"
                  ry="32"
                  fill="#FFF2CC"
                  opacity={0.55}
                />
              </g>
            )}

            {/* ابرهای طوفانی بزرگ و حجمی (سبک Mid-Century Lineless) */}
            <g transform={`translate(${cloudParallax}, 0)`}>
              {/* لایه ابر پشتی تیره‌تر */}
              <path
                d="M -60 725 H 640 A 96 96 0 0 0 640 533 A 122 122 0 0 0 432 458 A 145 145 0 0 0 175 512 A 104 104 0 0 0 -60 725 Z"
                fill="#0A232C"
              />
              {/* لایه ابر میانی */}
              <path
                d="M -30 745 H 585 A 82 82 0 0 0 585 581 A 110 110 0 0 0 388 518 A 128 128 0 0 0 155 568 A 88 88 0 0 0 -30 745 Z"
                fill="#123A46"
              />
              {/* روشن شدن شکم ابرها از درون در لحظه رعدوبرق */}
              <ellipse
                cx="315"
                cy="712"
                rx="235"
                ry="88"
                fill="url(#s3-cloudBellyGlow)"
                opacity={0.14 + boltIntensity * 0.86}
              />
              {/* توده ابر کوچک‌تر در سمت راست بالا برای تعادل کادر */}
              <path
                d="M 650 675 H 1120 A 68 68 0 0 0 1120 539 A 92 92 0 0 0 925 495 A 84 84 0 0 0 745 552 A 64 64 0 0 0 650 675 Z"
                fill="#0D2C37"
                opacity={0.82}
              />
            </g>

            {/* رگبار بسیار لطیف باران شبانه */}
            <g>
              {STORM_RAIN.map((drop) => {
                const y = ((drop.y + lFrame * drop.speed) % 1920 + 1920) % 1920;
                const x = drop.x - (y * 0.14);
                return (
                  <line
                    key={`rain-${drop.id}`}
                    x1={x}
                    y1={y}
                    x2={x - drop.len * 0.16}
                    y2={y + drop.len}
                    stroke="#A6D9E6"
                    strokeWidth={1.3}
                    strokeLinecap="round"
                    opacity={drop.opacity + boltIntensity * 0.12}
                  />
                );
              })}
            </g>

            {/* امواج صوتی رعد که با تاخیر از سمت طوفان به سمت شنونده روی تپه حرکت می‌کنند */}
            {[0, 1, 2, 3].map((idx) => {
              const localP = Math.max(
                0,
                Math.min(1, soundProgress * 1.24 - idx * 0.11)
              );
              if (localP <= 0.01) return null;
              const radius = interpolate(localP, [0, 1], [60, 660]);
              const op = interpolate(
                localP,
                [0, 0.12, 0.84, 1],
                [0, 0.85, 0.65, 0.08]
              );
              return (
                <path
                  key={`sw-${idx}`}
                  d={`M ${265 + radius * 0.92} ${975 - radius * 0.22} A ${radius} ${radius} 0 0 1 ${
                    265 + radius * 0.56
                  } ${975 + radius * 0.78}`}
                  fill="none"
                  stroke={idx % 2 === 0 ? PALETTE.amberGlow : PALETTE.tealAccent}
                  strokeWidth={idx === 0 ? 5 : 3}
                  strokeLinecap="round"
                  opacity={op}
                />
              );
            })}

            {/* خط قوسی ظریف نمایش فاصله پس از رسیدن صدای رعد */}
            {arrivalPop > 0.01 && (
              <g opacity={arrivalPop}>
                <path
                  d="M 235 1205 Q 525 1135 815 1235"
                  fill="none"
                  stroke={PALETTE.tealAccent}
                  strokeWidth={2.6}
                  strokeDasharray="8 10"
                  opacity={0.85}
                />
                <circle cx="235" cy="1205" r="7" fill={PALETTE.goldLight} />
                <circle cx="815" cy="1235" r="7" fill={PALETTE.tealAccent} />

                {/* عدد فاصله معلق بالای قوس */}
                <text
                  x="525"
                  y="1138"
                  textAnchor="middle"
                  fill="#CFFCF5"
                  fontSize="32"
                  fontWeight="800"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{
                    filter: 'drop-shadow(0 0 18px rgba(45, 212, 191, 0.75))',
                  }}
                >
                  ≈ ۱ کیلومتر فاصله تا طوفان
                </text>
              </g>
            )}

            {/* کرنومتر زنده و مینیمال معلق در آسمان شب (سمت راست میانه) */}
            {timerOpacity > 0.01 && (
              <g
                transform={`translate(760, 865)`}
                opacity={timerOpacity}
              >
                <ellipse cx="0" cy="0" rx="185" ry="72" fill="#030D12" opacity={0.62} />
                <text
                  x="0"
                  y="-24"
                  textAnchor="middle"
                  fill={PALETTE.textSecondary}
                  fontSize="23"
                  fontWeight="600"
                  fontFamily={TYPOGRAPHY.fontFamily}
                >
                  فاصله نور تا صدا
                </text>
                <text
                  x="0"
                  y="34"
                  textAnchor="middle"
                  fill={arrivalPop > 0.4 ? PALETTE.tealAccent : PALETTE.goldLight}
                  fontSize="58"
                  fontWeight="900"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{
                    filter: `drop-shadow(0 0 22px ${
                      arrivalPop > 0.4
                        ? 'rgba(45, 212, 191, 0.72)'
                        : 'rgba(244, 193, 82, 0.72)'
                    })`,
                  }}
                >
                  {stormTimerStr}
                </text>
              </g>
            )}

            {/* ==========================================================
                پیش‌زمینه سیلوئت تاریک (تپه و شخصِ ایستاده با گوشی در دست)
                دقیقاً برای حفظ عمق سینمایی و یکپارچگی با عکس مرجع
            ========================================================== */}
            <path
              d="M -60 1515 Q 240 1445 520 1435 Q 765 1345 1140 1320 L 1140 1980 L -60 1980 Z"
              fill="#030A0D"
            />
            {/* نور لبه (Rim Light) روی قوس تپه سمت چپ هنگام صاعقه */}
            <path
              d="M 520 1435 Q 765 1345 1040 1325"
              fill="none"
              stroke={arrivalPop > 0.3 ? PALETTE.tealAccent : PALETTE.amberSoft}
              strokeWidth={2.5}
              opacity={0.22 + boltIntensity * 0.55 + arrivalPop * 0.35}
            />

            {/* سیلوئت مینیمال شخص ایستاده روی تپه راست (رو به طوفان) */}
            <g transform="translate(835, 1365)">
              {/* هاله رسیدن موج صدا روی شخص */}
              <circle
                cx="-10"
                cy="-110"
                r={interpolate(arrivalPop, [0, 1], [16, 118])}
                fill="none"
                stroke={PALETTE.tealAccent}
                strokeWidth={3}
                opacity={arrivalPop * (1 - arrivalPop * 0.35) * 0.75}
              />

              {/* سایه بدن و پالتو */}
              <circle cx="0" cy="-165" r="24" fill="#02070A" />
              <path
                d="M -24 -132 C -34 -90 -44 -20 -46 30 L 38 30 C 34 -35 30 -95 22 -132 Q 0 -142 -24 -132 Z"
                fill="#02070A"
              />
              {/* دست جلو آمده با گوشی روشن */}
              <path
                d="M -22 -106 L -60 -92 L -56 -78 L -18 -88 Z"
                fill="#02070A"
              />
              {/* نور آبی بسیار ظریف گوشی روی چهره و دست شخص */}
              <circle
                cx="-64"
                cy="-94"
                r={26 + gpsConnectReveal * 18}
                fill={PALETTE.gpsBlue}
                opacity={0.26 + gpsConnectReveal * 0.25}
              />
              <rect
                x="-68"
                y="-104"
                width="8"
                height="20"
                rx="3"
                fill="#BAE6FD"
                transform="rotate(-14 -64 -94)"
              />

              {/* Rim Light گرم روی سمت چپ سیلوئت شخص هنگام صاعقه */}
              <path
                d="M -18 -182 A 24 24 0 0 0 -22 -152 M -26 -128 C -34 -92 -42 -42 -44 10"
                fill="none"
                stroke={arrivalPop > 0.3 ? PALETTE.tealAccent : '#FFE8B8'}
                strokeWidth={2.6}
                strokeLinecap="round"
                opacity={0.25 + boltIntensity * 0.75 + arrivalPop * 0.4}
              />
            </g>
          </svg>
        </AbsoluteFill>
      )}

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
        {/* پرده ۱ الف: ۲۰ هزار کیلومتر بالای سرمون */}
        {t1aOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t1aOpacity,
              transform: `translateY(${interpolate(t1aOpacity, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.amberSoft,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(255, 138, 61, 0.58)',
              }}
            >
              حدود ۲۰٬۰۰۰ کیلومتر بالای سرمون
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
              ده‌ها ماهواره در حال پخش یک پیام
            </div>
          </div>
        )}

        {/* پرده ۱ ب: گوشی تاخیر رسیدن پیام را حساب می‌کند */}
        {t1bOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t1bOpacity,
              transform: `translateY(${interpolate(t1bOpacity, [0, 1], [18, 0])}px)`,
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
              کارِ اصلی گوشی تو چیه؟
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
              اندازه‌گیری تاخیر رسیدن پیام
            </div>
          </div>
        )}

        {/* پرده ۲ الف: مثال رعدوبرق */}
        {t2aOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t2aOpacity,
              transform: `translateY(${interpolate(t2aOpacity, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.goldLight,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(244, 193, 82, 0.62)',
              }}
            >
              دقیقاً مثل رعد و برق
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
              نور رو می‌بینی، بعد صداش می‌رسه
            </div>
          </div>
        )}

        {/* پرده ۲ ب: جمع‌بندی تاخیر کوچک = فاصله تا ماهواره */}
        {t2bOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t2bOpacity,
              transform: `translateY(${interpolate(t2bOpacity, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.tealAccent,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(45, 212, 191, 0.65)',
              }}
            >
              گوشی هم دقیقاً همین کار رو می‌کنه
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
              تاخیر کوچک ⟵ فاصله تا ماهواره
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};