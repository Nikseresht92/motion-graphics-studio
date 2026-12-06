import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PAGE_HANDLE, PALETTE, TIMING, TYPOGRAPHY } from './constants';

const EARTH_CX = 540;
const EARTH_CY = 2000;
const EARTH_R = 950;
const DOT_X = 540;
const DOT_Y = EARTH_CY - EARTH_R; // 1050

// چراغ‌های بسیار لطیف شهرها روی قوس شبانه زمین
const NIGHT_CITIES = Array.from({ length: 32 }, (_, i) => {
  const s1 = Math.sin(i * 27.9 + 1.4) * 31928.3;
  const s2 = Math.sin(i * 61.3 + 4.8) * 19284.7;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const angle = -Math.PI / 2 + (r1 - 0.5) * 0.92;
  const dist = 815 + r2 * 112;
  return {
    id: i,
    x: EARTH_CX + Math.cos(angle) * dist,
    y: EARTH_CY + Math.sin(angle) * dist,
    r: 1.2 + r2 * 2.1,
    op: 0.14 + r1 * 0.34,
  };
});

// ذرات نورانی در حال فرود روی پرتوهای اتصال ماهواره‌ها به نقطه آبی
const BEAM_MOTES = Array.from({ length: 12 }, (_, i) => {
  const s1 = Math.sin(i * 45.2 + 2.7) * 21842.9;
  const r1 = s1 - Math.floor(s1);
  return {
    id: i,
    satIndex: i % 3,
    phase: r1,
    r: 2.2 + (i % 3) * 1.1,
  };
});

export const Scene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = TIMING.scene6Outro.duration; // ~274 frames
  const fade = TIMING.transitionFrames;

  // ورود نرم از صحنه ۵ و محو شدن سینمایی در پایان ۱.۵ ثانیه تنفس
  const fadeIn = interpolate(frame, [0, fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, duration - 22), duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  // --- کارگردانی دوربین: زوم‌آوت باشکوه از نقطه آبی به سمت مدار ماهواره‌ها ---
  const cameraPull = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const cameraScale = interpolate(cameraPull, [0, 1], [1.16, 0.96]);
  const cameraY = interpolate(cameraPull, [0, 1], [-58, 0]);

  // حرکت آرام مداری ماهواره‌ها
  const orbitDrift = interpolate(frame, [0, duration], [-28, 34], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- نقاط کلیدی نریشن و تعامل ---
  // 0:00 صحنه ۶: «پس هر وقت یه جای بی‌آنتن بودی، یادت باشه...»
  const kickerIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 95 },
  });

  // لحظه «هنوز به فضا وصلی!»
  const HERO_BEAT = 36;
  const heroIn = spring({
    frame: Math.max(0, frame - HERO_BEAT),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  // فلش آنامورفیک زیر پیام اصلی
  const flareWidth = interpolate(heroIn, [0, 1], [80, 740]);

  // لحظه نمایش سوال کامنت در نیمه پایینی (روی تاریکی زمین)
  const CTA_BEAT = 88;
  const ctaIn = spring({
    frame: Math.max(0, frame - CTA_BEAT),
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  // لحظه نمایش امضای پیج
  const HANDLE_BEAT = 132;
  const handleIn = spring({
    frame: Math.max(0, frame - HANDLE_BEAT),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  // مختصات زنده ۳ ماهواره اصلی متصل به زمین
  const mainSats = [
    {
      x: 230 + orbitDrift * 0.65,
      y: 728 + Math.sin(frame * 0.04) * 7,
      scale: 0.72,
      rot: -20,
      color: PALETTE.goldLight,
    },
    {
      x: 540 + orbitDrift * 0.35,
      y: 615 + Math.cos(frame * 0.036) * 8,
      scale: 1.02,
      rot: Math.sin(frame * 0.028) * 3,
      color: PALETTE.amberGlow,
    },
    {
      x: 850 + orbitDrift * 0.65,
      y: 728 + Math.sin(frame * 0.04 + 1.6) * 7,
      scale: 0.72,
      rot: 20,
      color: PALETTE.tealAccent,
    },
  ];

  // امواج تپنده نقطه آبی روی افق زمین
  const pulse1 = (frame % 52) / 52;
  const pulse2 = ((frame + 26) % 52) / 52;
  const beamDashOffset = -(frame * 1.6) % 36;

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
          بوم تمام‌صفحه: زوم‌آوت از افق زمین به شبکه ماهواره‌ها در شب
      ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `translate(0px, ${cameraY}px) scale(${cameraScale})`,
          transformOrigin: `${DOT_X}px ${DOT_Y}px`,
        }}
      >
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {/* بدنه مخملی و تاریک زمین در شب */}
            <radialGradient id="s6-earthBody" cx="50%" cy="6%" r="62%">
              <stop offset="0%" stopColor="#164A5A" />
              <stop offset="22%" stopColor="#0A2530" />
              <stop offset="52%" stopColor="#041117" />
              <stop offset="100%" stopColor="#02070A" />
            </radialGradient>

            {/* هاله اتمسفر زمین با درخشش آبی و فیروزه‌ای */}
            <radialGradient id="s6-earthAtmo" cx="50%" cy="50%" r="50%">
              <stop offset="86%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
              <stop offset="93.5%" stopColor={PALETTE.gpsBlue} stopOpacity="0.45" />
              <stop offset="97.2%" stopColor="#D6F5FF" stopOpacity="0.65" />
              <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
            </radialGradient>

            {/* لبه نوری افق (ترکیب آبی GPS در مرکز و نور گرم طلوع در لبه‌ها) */}
            <linearGradient id="s6-horizonArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.amberGlow} stopOpacity="0.12" />
              <stop offset="22%" stopColor={PALETTE.amberGlow} stopOpacity="0.68" />
              <stop offset="50%" stopColor="#A6E3FF" stopOpacity="0.95" />
              <stop offset="78%" stopColor={PALETTE.tealAccent} stopOpacity="0.65" />
              <stop offset="100%" stopColor={PALETTE.tealAccent} stopOpacity="0.1" />
            </linearGradient>

            {/* مخروط نور فضایی از مدار ماهواره‌ها به سمت نقطه آبی روی زمین */}
            <linearGradient id="s6-spaceCone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={PALETTE.amberGlow} stopOpacity="0.28" />
              <stop offset="52%" stopColor={PALETTE.goldLight} stopOpacity="0.1" />
              <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0.24" />
            </linearGradient>

            {/* خطوط اتصال نورانی */}
            <linearGradient id="s6-linkLine" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={PALETTE.amberSoft} stopOpacity="0.82" />
              <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0.32" />
            </linearGradient>

            {/* هاله گرم پشت ماهواره مرکزی */}
            <radialGradient id="s6-heroSatGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE8B8" stopOpacity="0.52" />
              <stop offset="45%" stopColor={PALETTE.amberGlow} stopOpacity="0.16" />
              <stop offset="100%" stopColor="#041015" stopOpacity="0" />
            </radialGradient>

            {/* بال خورشیدی Mid-Century */}
            <linearGradient id="s6-solarWing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2D8196" />
              <stop offset="100%" stopColor="#123C48" />
            </linearGradient>
          </defs>

          {/* قوس‌های مداری عمیق در پس‌زمینه فضا */}
          <path
            d="M -100 840 Q 540 480 1180 840"
            fill="none"
            stroke="#FFE0AC"
            strokeWidth={1.5}
            strokeDasharray="6 14"
            opacity={0.34}
          />
          <path
            d="M -80 960 Q 540 600 1160 960"
            fill="none"
            stroke="#82C9D9"
            strokeWidth={1.2}
            strokeDasharray="4 16"
            opacity={0.22}
          />
          <path
            d="M -40 695 Q 540 855 1120 695"
            fill="none"
            stroke="#82C9D9"
            strokeWidth={1}
            strokeDasharray="3 18"
            opacity={0.16}
          />

          {/* دو ماهواره دوردست برای القای وسعت منظومه GPS */}
          {[
            { x: 118 - orbitDrift * 0.4, y: 842, s: 0.32, rot: -14 },
            { x: 962 - orbitDrift * 0.4, y: 848, s: 0.34, rot: 14 },
          ].map((fs, idx) => (
            <g
              key={`far-sat-${idx}`}
              transform={`translate(${fs.x}, ${fs.y}) rotate(${fs.rot}) scale(${fs.s})`}
              opacity={0.62}
            >
              <circle cx="0" cy="0" r="42" fill={PALETTE.amberGlow} opacity={0.18} />
              <rect x="-54" y="-12" width="34" height="24" rx="4" fill="#1D5A69" />
              <rect x="20" y="-12" width="34" height="24" rx="4" fill="#1D5A69" />
              <rect x="-14" y="-18" width="28" height="36" rx="7" fill="#EAE0D0" />
              <circle cx="0" cy="0" r="6" fill={PALETTE.amberGlow} />
            </g>
          ))}

          {/* مخروط‌های نور لطیف از هر ۳ ماهواره به سمت نقطه آبی روی زمین */}
          {mainSats.map((sat, idx) => (
            <g key={`cone-${idx}`}>
              <path
                d={`M ${sat.x - 16} ${sat.y + 24} L ${sat.x + 16} ${
                  sat.y + 24
                } L ${DOT_X + 54} ${DOT_Y + 8} L ${DOT_X - 54} ${DOT_Y + 8} Z`}
                fill="url(#s6-spaceCone)"
                opacity={idx === 1 ? 0.72 + heroIn * 0.25 : 0.42 + heroIn * 0.2}
                style={{ mixBlendMode: 'screen' }}
              />
              <line
                x1={sat.x}
                y1={sat.y + 28}
                x2={DOT_X}
                y2={DOT_Y}
                stroke="url(#s6-linkLine)"
                strokeWidth={idx === 1 ? 2.2 : 1.5}
                strokeDasharray="6 12"
                strokeDashoffset={beamDashOffset}
                opacity={idx === 1 ? 0.85 : 0.58}
              />
            </g>
          ))}

          {/* ذرات نورانیِ سیگنال در حال فرود به سمت زمین */}
          {BEAM_MOTES.map((m) => {
            const sat = mainSats[m.satIndex];
            const t = ((frame * 0.016 + m.phase) % 1 + 1) % 1;
            const x = interpolate(t, [0, 1], [sat.x, DOT_X]);
            const y = interpolate(t, [0, 1], [sat.y + 30, DOT_Y]);
            const op = interpolate(t, [0, 0.14, 0.85, 1], [0, 0.92, 0.75, 0]);
            return (
              <g key={`bm-${m.id}`} opacity={op}>
                <circle cx={x} cy={y} r={m.r * 2.5} fill={sat.color} opacity={0.24} />
                <circle cx={x} cy={y} r={m.r} fill="#FFF5DF" />
              </g>
            );
          })}

          {/* ۳ ماهواره اصلی بدون خط دور (سبک Mid-Century) */}
          {mainSats.map((sat, idx) => (
            <g
              key={`sat-${idx}`}
              transform={`translate(${sat.x}, ${sat.y}) rotate(${sat.rot}) scale(${sat.scale})`}
            >
              <circle
                cx="0"
                cy="0"
                r={idx === 1 ? 165 : 115}
                fill="url(#s6-heroSatGlow)"
                opacity={idx === 1 ? 0.95 : 0.65}
              />

              {/* بال‌های خورشیدی */}
              <rect x="-126" y="-22" width="84" height="44" rx="7" fill="url(#s6-solarWing)" />
              <rect x="-118" y="-15" width="32" height="30" rx="3" fill="#236B7C" opacity={0.72} />
              <rect x="-80" y="-15" width="32" height="30" rx="3" fill="#236B7C" opacity={0.52} />

              <rect x="42" y="-22" width="84" height="44" rx="7" fill="url(#s6-solarWing)" />
              <rect x="50" y="-15" width="32" height="30" rx="3" fill="#236B7C" opacity={0.52} />
              <rect x="88" y="-15" width="32" height="30" rx="3" fill="#236B7C" opacity={0.72} />

              {/* بازو و بدنه مرکزی */}
              <rect x="-44" y="-3.5" width="88" height="7" rx="3.5" fill="#CFAF72" />
              <rect x="-26" y="-34" width="52" height="68" rx="12" fill="#EFE6D8" />
              <path
                d="M 2 -34 H 14 A 12 12 0 0 1 26 -22 V 22 A 12 12 0 0 1 14 34 H 2 Z"
                fill="#BFB5A8"
              />
              <circle cx="0" cy="-4" r="12" fill={sat.color} />
              <circle
                cx="0"
                cy="-4"
                r="5.5"
                fill="#FFF8E6"
                opacity={0.72 + 0.28 * Math.sin(frame * 0.2 + idx)}
              />
              {/* دیش فرستنده */}
              <path d="M -18 36 Q 0 52 18 36 Z" fill="#DDB56B" />
              <circle cx="0" cy="48" r="4.5" fill="#FFF3D1" />
            </g>
          ))}

          {/* کره زمین بزرگ در پایین صحنه با جو درخشان */}
          <circle cx={EARTH_CX} cy={EARTH_CY} r={EARTH_R + 58} fill="url(#s6-earthAtmo)" />
          <circle cx={EARTH_CX} cy={EARTH_CY} r={EARTH_R} fill="url(#s6-earthBody)" />

          {/* قوس نورانی افق جو زمین */}
          <path
            d="M -60 1260 Q 540 842 1140 1260"
            fill="none"
            stroke="url(#s6-horizonArc)"
            strokeWidth={5}
          />

          {/* چراغ‌های بسیار ظریف شهرها روی نیمه تاریک زمین */}
          <g>
            {NIGHT_CITIES.map((c) => (
              <circle
                key={`nc6-${c.id}`}
                cx={c.x}
                cy={c.y}
                r={c.r}
                fill="#FFD89E"
                opacity={c.op}
              />
            ))}
          </g>

          {/* نقطه آبی تپنده GPS در تاج افق زمین (قلب تپنده کل داستان) */}
          <g transform={`translate(${DOT_X}, ${DOT_Y})`}>
            <circle
              cx="0"
              cy="0"
              r={interpolate(pulse1, [0, 1], [14, 118])}
              fill={PALETTE.gpsBlue}
              opacity={interpolate(pulse1, [0, 0.2, 1], [0, 0.16, 0])}
            />
            <circle
              cx="0"
              cy="0"
              r={interpolate(pulse1, [0, 1], [14, 118])}
              fill="none"
              stroke={PALETTE.gpsBlue}
              strokeWidth={2.5}
              opacity={interpolate(pulse1, [0, 0.2, 1], [0, 0.72, 0])}
            />
            <circle
              cx="0"
              cy="0"
              r={interpolate(pulse2, [0, 1], [14, 104])}
              fill="none"
              stroke="#7DD3FC"
              strokeWidth={1.8}
              opacity={interpolate(pulse2, [0, 0.2, 1], [0, 0.48, 0])}
            />
            <circle cx="0" cy="0" r="38" fill={PALETTE.gpsBlue} opacity={0.32} />
            <circle cx="0" cy="0" r="16" fill="#FFFFFF" />
            <circle cx="0" cy="0" r="11.5" fill={PALETTE.gpsBlue} />
          </g>
        </svg>
      </AbsoluteFill>

      {/* =================================================================
          لایه تایپوگرافی بالایی (Safe Zone): پیام ماندگار «هنوز به فضا وصلی!»
      ================================================================= */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 72,
          right: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: 27,
            fontWeight: 600,
            color: PALETTE.amberSoft,
            marginBottom: 16,
            opacity: kickerIn,
            transform: `translateY(${interpolate(kickerIn, [0, 1], [18, 0])}px)`,
            textShadow: '0 0 24px rgba(255, 138, 61, 0.62)',
          }}
        >
          هر وقت یه جای بی‌آنتن بودی، یادت باشه
        </div>

        <div
          style={{
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.24,
            color: '#FFF6E8',
            opacity: heroIn,
            transform: `scale(${interpolate(heroIn, [0, 1], [0.9, 1])}) translateY(${interpolate(
              heroIn,
              [0, 1],
              [22, 0]
            )}px)`,
            textShadow: `0 14px 44px rgba(2, 8, 11, 0.95), 0 0 40px ${PALETTE.amberGlow}99`,
          }}
        >
          هنوز به فضا وصلی!
        </div>

        {/* خط نور آنامورفیک افقی زیر تیتر */}
        <div
          style={{
            marginTop: 22,
            width: flareWidth,
            height: 3.5,
            borderRadius: 99,
            opacity: heroIn * 0.9,
            background: `linear-gradient(90deg, transparent 0%, ${PALETTE.amberGlow} 32%, #FFF5DC 50%, ${PALETTE.gpsBlue} 68%, transparent 100%)`,
            boxShadow: `0 0 26px ${PALETTE.amberGlow}AA`,
          }}
        />
      </div>

      {/* =================================================================
          لایه پایینی (درون Safe Zone و روی تاریکی مخملی زمین):
          سوال کامنت‌سازِ خلوت و امضای پیج بدون هیچ باکس سنگین
      ================================================================= */}
      <div
        style={{
          position: 'absolute',
          bottom: 435,
          left: 88,
          right: 110,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* سایه نرم محیطی پشت متن CTA */}
        <div
          style={{
            position: 'absolute',
            inset: '-40px -60px',
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(2, 8, 11, 0.78) 0%, transparent 72%)',
            opacity: ctaIn,
          }}
        />

        {/* سوال تعاملی کامنت */}
        <div
          style={{
            position: 'relative',
            opacity: ctaIn,
            transform: `translateY(${interpolate(ctaIn, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 23,
              fontWeight: 700,
              color: PALETTE.tealAccent,
              marginBottom: 14,
              letterSpacing: 0.4,
              textShadow: '0 0 20px rgba(45, 212, 191, 0.58)',
            }}
          >
            توی کامنت برام بنویس
          </div>

          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              lineHeight: 1.55,
              color: PALETTE.textPrimary,
              textShadow: '0 10px 30px rgba(2, 8, 11, 0.95)',
            }}
          >
            تا حالا شده وسط یه مسیر بی‌آنتن،
            <br />
            فقط GPS به دادت برسه؟
          </div>
        </div>

        {/* امضای ظریف پیج */}
        <div
          style={{
            position: 'relative',
            marginTop: 34,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            opacity: handleIn,
            transform: `translateY(${interpolate(handleIn, [0, 1], [16, 0])}px)`,
          }}
        >
          <span
            style={{
              width: 34,
              height: 1.5,
              background: `linear-gradient(90deg, transparent, ${PALETTE.amberGlow})`,
            }}
          />
          <span
            style={{
              fontSize: 26,
              fontWeight: 800,
              color: '#F5EFE6',
              fontFamily: TYPOGRAPHY.monoFamily,
              direction: 'ltr',
              letterSpacing: 1.2,
              textShadow: `0 0 20px ${PALETTE.amberGlow}88`,
            }}
          >
            {PAGE_HANDLE}
          </span>
          <span
            style={{
              width: 34,
              height: 1.5,
              background: `linear-gradient(90deg, ${PALETTE.amberGlow}, transparent)`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};