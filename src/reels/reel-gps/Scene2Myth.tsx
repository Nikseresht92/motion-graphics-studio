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

// ذرات ریز نورانی که در لحظه رد شدن باور غلط در فضا پراکنده می‌شوند
const SHATTER_SPARKS = Array.from({ length: 18 }, (_, i) => {
  const s1 = Math.sin(i * 42.13 + 1.7) * 19412.3;
  const s2 = Math.sin(i * 17.89 + 5.3) * 32145.7;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const angle = r1 * Math.PI * 2;
  const dist = 65 + r2 * 195;
  return {
    id: i,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist * 0.55,
    r: 2 + r2 * 3.8,
  };
});

// ذرات نورانیِ در حال فرود داخل پرتو نور ماهواره در فاز واقعیت
const BEAM_DUST = Array.from({ length: 16 }, (_, i) => {
  const s1 = Math.sin(i * 29.41 + 3.1) * 28192.4;
  const s2 = Math.sin(i * 63.77 + 0.8) * 14921.2;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  return {
    id: i,
    offsetX: (r1 - 0.5) * 2, // -1 تا 1 نسبت به عرض مخروط نور
    phase: r2,
    r: 1.8 + r1 * 2.6,
  };
});

export const Scene2Myth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = TIMING.scene2Myth.duration; // ~391 frames
  const fade = TIMING.transitionFrames;

  // نقاط کلیدی هماهنگ با نریشن (۰:۱۳ تا ۰:۲۸)
  const BUST_FRAME = 152; // «اما اصلاً این‌جوری نیست»
  const TRUTH_FRAME = 198; // «گوشی تو توی سیستم جی‌پی‌اس هیچی نمی‌فرسته؛ فقط گوش می‌ده»

  // ورود و خروج نرم صحنه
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
  const phase1Push = interpolate(frame, [0, BUST_FRAME], [1.0, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const phase2Drift = interpolate(frame, [TRUTH_FRAME, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = phase1Push - phase2Drift * 0.03;
  const cameraY = interpolate(phase2Drift, [0, 1], [0, -18]);

  // لرزش کوتاه و کنترل‌شده لنز در لحظه شکستن باور غلط
  const bustShakeX =
    frame >= BUST_FRAME && frame < BUST_FRAME + 16
      ? Math.sin((frame - BUST_FRAME) * 2.1) *
        interpolate(frame, [BUST_FRAME, BUST_FRAME + 16], [9, 0])
      : 0;

  // --- پیشرفت فازها ---
  const mythOpacity = interpolate(
    frame,
    [0, 16, BUST_FRAME + 18, TRUTH_FRAME + 6],
    [0, 1, 0.9, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const bustSlash = spring({
    frame: Math.max(0, frame - BUST_FRAME),
    fps,
    config: { damping: 16, stiffness: 180 },
  });
  const bustFade = interpolate(
    frame,
    [BUST_FRAME, BUST_FRAME + 8, TRUTH_FRAME - 10, TRUTH_FRAME + 12],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const sparkSpread = interpolate(
    frame,
    [BUST_FRAME, BUST_FRAME + 36],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const truthProgress = spring({
    frame: Math.max(0, frame - TRUTH_FRAME),
    fps,
    config: { damping: 20, stiffness: 75, mass: 1.1 },
  });

  // --- شناوری ماهواره و گوشی ---
  const satFloatY = Math.sin(frame * 0.042) * 10;
  const satTilt = Math.sin(frame * 0.028) * 3.2;
  const phoneRise = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 70 },
  });
  const phoneFloatY = Math.sin(frame * 0.048 + 1.2) * 5;

  // --- کنترل تایپوگرافی سه‌مرحله‌ای (بدون هیچ باکس) ---
  const t1Opacity = Math.min(
    interpolate(frame, [8, 26], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [BUST_FRAME - 14, BUST_FRAME + 4], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t2Opacity = Math.min(
    interpolate(frame, [BUST_FRAME - 2, BUST_FRAME + 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(frame, [TRUTH_FRAME - 12, TRUTH_FRAME + 6], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const t3Opacity = interpolate(frame, [TRUTH_FRAME + 4, TRUTH_FRAME + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- امواج صعودی (باور غلط) ---
  const upWaves = [0, 1, 2, 3].map((idx) => {
    const activeF = frame >= BUST_FRAME ? BUST_FRAME : frame;
    const cycle = ((activeF * 0.022 + idx / 4) % 1 + 1) % 1;
    const y = interpolate(cycle, [0, 1], [1235, 735]);
    const halfW = interpolate(cycle, [0, 1], [34, 155]);
    const op =
      interpolate(cycle, [0, 0.16, 0.78, 1], [0, 0.85, 0.65, 0]) * mythOpacity;
    return { y, halfW, op };
  });

  // زمزمه معلق «من کجام؟» کنار موج صعودی
  const askPop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // --- امواج نزولی طلایی (واقعیت: پخش یک‌طرفه از ماهواره) ---
  const downWaves = [0, 1, 2, 3, 4].map((idx) => {
    const activeF = Math.max(0, frame - TRUTH_FRAME);
    const cycle = ((activeF * 0.018 + idx / 5) % 1 + 1) % 1;
    const y = interpolate(cycle, [0, 1], [670, 1340]);
    const halfW = interpolate(cycle, [0, 1], [32, 320]);
    const op =
      interpolate(cycle, [0, 0.12, 0.82, 1], [0, 0.88, 0.62, 0]) *
      truthProgress;
    return { y, halfW, op };
  });

  // مسیر موج صوتی زنده روی صفحه گوشی در فاز واقعیت (سمبل گوش دادن)
  const buildWavePath = (phaseShift: number, ampScale: number) => {
    const pts: string[] = [];
    for (let x = -108; x <= 108; x += 6) {
      const norm = x / 108; // -1..1
      const envelope = Math.cos((norm * Math.PI) / 2) ** 2;
      const y =
        Math.sin(x * 0.095 - frame * 0.22 + phaseShift) *
        34 *
        ampScale *
        envelope *
        truthProgress;
      pts.push(`${x === -108 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const wavePathMain = buildWavePath(0, 1);
  const wavePathSub = buildWavePath(1.8, 0.58);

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
          بوم اصلی سینمایی (از مدار ماهواره در بالا تا سیلوئت دست و گوشی در پایین)
      ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `translate(${bustShakeX}px, ${cameraY}px) scale(${cameraScale})`,
          transformOrigin: '50% 52%',
        }}
      >
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            {/* مخروط نور قرمز محو (تلاش غلط برای ارسال به فضا) */}
            <linearGradient id="s2-mythBeam" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.coralAlert} stopOpacity="0.32" />
              <stop offset="55%" stopColor={PALETTE.coralAlert} stopOpacity="0.1" />
              <stop offset="100%" stopColor={PALETTE.coralAlert} stopOpacity="0" />
            </linearGradient>

            {/* مخروط نور حجمی طلایی از ماهواره (فاز واقعیت) */}
            <linearGradient id="s2-truthCone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF0C2" stopOpacity="0.52" />
              <stop offset="22%" stopColor={PALETTE.amberGlow} stopOpacity="0.34" />
              <stop offset="68%" stopColor={PALETTE.goldLight} stopOpacity="0.11" />
              <stop offset="100%" stopColor={PALETTE.tealAccent} stopOpacity="0.02" />
            </linearGradient>

            {/* هاله پشت ماهواره */}
            <radialGradient id="s2-satHalo" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={frame >= TRUTH_FRAME ? '#FFE2A8' : '#7BC4D4'}
                stopOpacity={frame >= TRUTH_FRAME ? 0.48 : 0.24}
              />
              <stop
                offset="48%"
                stopColor={frame >= TRUTH_FRAME ? PALETTE.amberGlow : '#1E6475'}
                stopOpacity="0.14"
              />
              <stop offset="100%" stopColor="#041015" stopOpacity="0" />
            </radialGradient>

            {/* هاله نور محیطی اطراف گوشی */}
            <radialGradient id="s2-phoneAura" cx="50%" cy="45%" r="50%">
              <stop
                offset="0%"
                stopColor={
                  frame >= TRUTH_FRAME ? PALETTE.tealAccent : PALETTE.coralAlert
                }
                stopOpacity={frame >= TRUTH_FRAME ? 0.34 * truthProgress : 0.26 * mythOpacity}
              />
              <stop offset="100%" stopColor="#030B0E" stopOpacity="0" />
            </radialGradient>

            {/* گرادینت بال‌های خورشیدی ماهواره (Mid-Century Lineless) */}
            <linearGradient id="s2-solarWing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2A7A8C" />
              <stop offset="55%" stopColor="#164A57" />
              <stop offset="100%" stopColor="#0D2E37" />
            </linearGradient>

            {/* گرادینت بدنه گوشی */}
            <linearGradient id="s2-screenDark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0B2630" />
              <stop offset="100%" stopColor="#041016" />
            </linearGradient>

            {/* خط نور آنامورفیک برای شکستن باور غلط */}
            <linearGradient id="s2-slashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.coralAlert} stopOpacity="0" />
              <stop offset="35%" stopColor={PALETTE.coralAlert} stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FFE5DE" stopOpacity="1" />
              <stop offset="65%" stopColor={PALETTE.coralAlert} stopOpacity="0.95" />
              <stop offset="100%" stopColor={PALETTE.coralAlert} stopOpacity="0" />
            </linearGradient>

            <clipPath id="s2-phoneScreenClip">
              <rect x="-126" y="-175" width="252" height="390" rx="34" />
            </clipPath>
          </defs>

          {/* قوس مداری بسیار ظریف و سینمایی در پس‌زمینه فضا */}
          <path
            d="M -60 725 Q 540 500 1140 725"
            fill="none"
            stroke="#A8D8E2"
            strokeWidth={1.4}
            strokeDasharray="5 14"
            opacity={0.22 + truthProgress * 0.16}
          />

          {/* ==========================================================
              پرده ۱: امواج صعودی غلط از گوشی به سمت فضا
          ========================================================== */}
          {mythOpacity > 0.01 && (
            <g opacity={mythOpacity}>
              {/* هاله پرتو صعودی کم‌رمق */}
              <path
                d="M 480 1255 L 600 1255 L 705 700 L 375 700 Z"
                fill="url(#s2-mythBeam)"
              />

              {/* قوس‌های سیگنال در حال صعود */}
              {upWaves.map((w, idx) => (
                <path
                  key={`up-w-${idx}`}
                  d={`M ${540 - w.halfW} ${w.y} Q 540 ${w.y - w.halfW * 0.36} ${
                    540 + w.halfW
                  } ${w.y}`}
                  fill="none"
                  stroke={PALETTE.coralAlert}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={w.op}
                />
              ))}

              {/* زمزمه معلق «من کجام؟» بدون باکس و حباب کارتونی */}
              <g
                transform={`translate(540, ${
                  975 - interpolate(askPop, [0, 1], [-22, 0])
                }) scale(${interpolate(askPop, [0, 1], [0.85, 1])})`}
                opacity={askPop * mythOpacity}
              >
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#FFD5CE"
                  fontSize="44"
                  fontWeight="800"
                  fontFamily={TYPOGRAPHY.fontFamily}
                  style={{
                    filter: 'drop-shadow(0 0 22px rgba(232, 93, 74, 0.78))',
                  }}
                >
                  «من کجام؟»
                </text>
              </g>
            </g>
          )}

          {/* ==========================================================
              لحظه چرخش (BUST): برش نوری آنامورفیک و پراکنده شدن موج غلط
          ========================================================== */}
          {frame >= BUST_FRAME && bustFade > 0.01 && (
            <g transform="translate(540, 962)" opacity={bustFade}>
              {/* هاله انفجار نرم قرمز-طلایی */}
              <ellipse
                cx="0"
                cy="0"
                rx={interpolate(bustSlash, [0, 1], [60, 320])}
                ry={interpolate(bustSlash, [0, 1], [10, 68])}
                fill={PALETTE.coralAlert}
                opacity={0.26 * (1 - sparkSpread * 0.65)}
              />

              {/* برش نوری مایل و تیز که مسیر صعودی را می‌بُرد */}
              <g transform="rotate(-11)">
                <rect
                  x={-interpolate(bustSlash, [0, 1], [20, 410])}
                  y="-4"
                  width={interpolate(bustSlash, [0, 1], [40, 820])}
                  height="8"
                  rx="4"
                  fill="url(#s2-slashGrad)"
                />
                <rect
                  x={-interpolate(bustSlash, [0, 1], [10, 220])}
                  y="-1.5"
                  width={interpolate(bustSlash, [0, 1], [20, 440])}
                  height="3"
                  rx="1.5"
                  fill="#FFFFFF"
                  opacity={0.9}
                />
              </g>

              {/* ذرات پراکنده شده از موج متوقف‌شده */}
              {SHATTER_SPARKS.map((sp) => (
                <circle
                  key={`sp-${sp.id}`}
                  cx={sp.dx * sparkSpread}
                  cy={sp.dy * sparkSpread}
                  r={sp.r * (1 - sparkSpread * 0.5)}
                  fill={sp.id % 2 === 0 ? '#FFD0C6' : PALETTE.coralAlert}
                  opacity={(1 - sparkSpread) * 0.9}
                />
              ))}
            </g>
          )}

          {/* ==========================================================
              پرده ۲: مخروط نور طلایی از ماهواره و امواج یک‌طرفه نزولی
          ========================================================== */}
          {truthProgress > 0.01 && (
            <g opacity={truthProgress}>
              {/* پرتو حجمی عریض از ماهواره به سمت زمین (مثل فانوس دریایی در فضا) */}
              <path
                d={`M 516 ${650 + satFloatY} L 564 ${
                  650 + satFloatY
                } L 965 1520 L 115 1520 Z`}
                fill="url(#s2-truthCone)"
                style={{ mixBlendMode: 'screen' }}
              />
              {/* پرتو مرکزی متمرکزتر */}
              <path
                d={`M 530 ${650 + satFloatY} L 550 ${
                  650 + satFloatY
                } L 735 1440 L 345 1440 Z`}
                fill="url(#s2-truthCone)"
                opacity={0.75}
                style={{ mixBlendMode: 'screen' }}
              />

              {/* ذرات نورانی معلق در حال فرود داخل پرتو ماهواره */}
              {BEAM_DUST.map((d) => {
                const t =
                  (((Math.max(0, frame - TRUTH_FRAME) * 0.011 + d.phase) % 1) +
                    1) %
                  1;
                const y = interpolate(t, [0, 1], [690, 1340]);
                const coneHalfW = interpolate(t, [0, 1], [38, 310]);
                const x = 540 + d.offsetX * coneHalfW * 0.85;
                const op =
                  interpolate(t, [0, 0.15, 0.8, 1], [0, 0.72, 0.55, 0]) *
                  truthProgress;
                return (
                  <circle
                    key={`bd-${d.id}`}
                    cx={x}
                    cy={y}
                    r={d.r}
                    fill="#FFE5B4"
                    opacity={op}
                  />
                );
              })}

              {/* امواج رادیویی آرام و طلایی در حال فرود به سمت گوشی */}
              {downWaves.map((w, idx) => (
                <path
                  key={`down-w-${idx}`}
                  d={`M ${540 - w.halfW} ${w.y} Q 540 ${w.y + w.halfW * 0.24} ${
                    540 + w.halfW
                  } ${w.y}`}
                  fill="none"
                  stroke={idx % 2 === 0 ? PALETTE.amberGlow : PALETTE.goldLight}
                  strokeWidth={idx % 2 === 0 ? 4.2 : 2.8}
                  strokeLinecap="round"
                  opacity={w.op}
                />
              ))}
            </g>
          )}

          {/* ==========================================================
              ماهواره سینمایی بدون خط دور در بالای صحنه (Backlit Mid-Century)
          ========================================================== */}
          <g
            transform={`translate(540, ${
              592 + satFloatY
            }) rotate(${satTilt}) scale(${1.12 + truthProgress * 0.08})`}
          >
            {/* هاله نوری وسیع پشت ماهواره */}
            <circle cx="0" cy="0" r="195" fill="url(#s2-satHalo)" />

            {/* بال خورشیدی چپ (چندتکه بدون خط دور با نور لبه ظریف) */}
            <g transform="translate(-145, 0)">
              <rect x="0" y="-26" width="96" height="52" rx="7" fill="url(#s2-solarWing)" />
              <rect x="7" y="-19" width="38" height="38" rx="3" fill="#236979" opacity={0.7} />
              <rect x="51" y="-19" width="38" height="38" rx="3" fill="#236979" opacity={0.55} />
              {/* لبه نوری بالا */}
              <line
                x1="8"
                y1="-25"
                x2="88"
                y2="-25"
                stroke="#85D5E4"
                strokeWidth={1.6}
                opacity={0.5}
              />
            </g>

            {/* بال خورشیدی راست */}
            <g transform="translate(49, 0)">
              <rect x="0" y="-26" width="96" height="52" rx="7" fill="url(#s2-solarWing)" />
              <rect x="7" y="-19" width="38" height="38" rx="3" fill="#236979" opacity={0.55} />
              <rect x="51" y="-19" width="38" height="38" rx="3" fill="#236979" opacity={0.7} />
              <line
                x1="8"
                y1="-25"
                x2="88"
                y2="-25"
                stroke="#85D5E4"
                strokeWidth={1.6}
                opacity={0.5}
              />
            </g>

            {/* بازوی اتصال بال‌ها */}
            <rect x="-52" y="-4" width="104" height="8" rx="4" fill="#C9A86A" />

            {/* بدنه مرکزی استوانه‌ای هندسی */}
            <rect x="-30" y="-38" width="60" height="76" rx="14" fill="#EAE0D0" />
            {/* نیمه سایه برای حجم سه‌بعدی بدون خط دور */}
            <path
              d="M 2 -38 H 16 A 14 14 0 0 1 30 -24 V 24 A 14 14 0 0 1 16 38 H 2 Z"
              fill="#B8AEA0"
            />

            {/* هسته درخشان ماهواره */}
            <circle
              cx="0"
              cy="-4"
              r="14"
              fill={frame >= TRUTH_FRAME ? PALETTE.amberGlow : '#3E8B9E'}
            />
            <circle
              cx="0"
              cy="-4"
              r="6.5"
              fill="#FFF7E2"
              opacity={0.75 + 0.25 * Math.sin(frame * 0.2)}
            />

            {/* دیش فرستنده رو به زمین */}
            <path d="M -22 40 Q 0 60 22 40 Z" fill="#D9B166" />
            <circle
              cx="0"
              cy="56"
              r={frame >= TRUTH_FRAME ? 7 : 4.5}
              fill={frame >= TRUTH_FRAME ? '#FFF3D1' : PALETTE.amberSoft}
              opacity={0.6 + 0.4 * Math.sin(frame * 0.25)}
            />
          </g>

          {/* ==========================================================
              بخش پایینی: افق تاریک زمین + سیلوئت گوشی گیرنده با نور لبه
          ========================================================== */}
          {/* هاله نوری اطراف گوشی */}
          <ellipse cx="540" cy="1335" rx="330" ry="260" fill="url(#s2-phoneAura)" />

          {/* تپه سیلوئت تاریک در پایین کادر برای ثبات بصری و عمق */}
          <path
            d="M -40 1560 Q 280 1465 540 1485 T 1120 1545 L 1120 1960 L -40 1960 Z"
            fill="#030A0D"
          />
          {/* لبه نوری ملایم روی افق زمین که با پرتو طلایی ماهواره روشن می‌شود */}
          <path
            d="M 120 1510 Q 540 1465 960 1515"
            fill="none"
            stroke={frame >= TRUTH_FRAME ? PALETTE.amberSoft : '#1B4B58'}
            strokeWidth={2.5}
            opacity={frame >= TRUTH_FRAME ? 0.55 * truthProgress : 0.35}
          />

          {/* سیلوئت گوشی هوشمند در مرکز پایین */}
          <g
            transform={`translate(540, ${
              1405 + interpolate(phoneRise, [0, 1], [120, 0]) + phoneFloatY
            })`}
          >
            {/* سایه نرم زیر گوشی */}
            <ellipse cx="0" cy="215" rx="190" ry="28" fill="#010507" opacity={0.85} />

            {/* بدنه سیلوئت گوشی */}
            <rect
              x="-142"
              y="-192"
              width="284"
              height="430"
              rx="46"
              fill="#03090C"
              stroke={
                frame >= TRUTH_FRAME ? PALETTE.amberGlow : PALETTE.silhouetteEdge
              }
              strokeWidth={3}
              strokeOpacity={frame >= TRUTH_FRAME ? 0.78 : 0.65}
            />

            {/* نور لبه (Rim Light) روی تاج بالای گوشی جایی که پرتو ماهواره به آن می‌خورد */}
            <path
              d="M -98 -191 H 98"
              stroke={frame >= TRUTH_FRAME ? '#FFE6B0' : PALETTE.coralAlert}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={
                frame >= TRUTH_FRAME ? 0.9 * truthProgress : 0.45 * mythOpacity
              }
            />

            {/* صفحه نمایش داخلی */}
            <g clipPath="url(#s2-phoneScreenClip)">
              <rect
                x="-126"
                y="-175"
                width="252"
                height="390"
                fill="url(#s2-screenDark)"
              />

              {/* Dynamic Island ظریف */}
              <rect x="-42" y="-158" width="84" height="16" rx="8" fill="#02070A" />

              {/* حالت صفحه در فاز ۱: تلاش ناموفق برای ارسال */}
              {mythOpacity > 0.01 && (
                <g opacity={mythOpacity}>
                  <circle
                    cx="0"
                    cy="-22"
                    r="54"
                    fill={PALETTE.coralAlert}
                    opacity={0.12}
                  />
                  <circle
                    cx="0"
                    cy="-22"
                    r="38"
                    fill="none"
                    stroke={PALETTE.coralAlert}
                    strokeWidth={2.5}
                    opacity={0.65}
                  />
                  {/* آیکون مینیمال ارسال رو به بالا */}
                  <path
                    d="M 0 -5 L 0 -39 M -14 -25 L 0 -39 L 14 -25"
                    fill="none"
                    stroke={PALETTE.coralAlert}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <text
                    x="0"
                    y="62"
                    textAnchor="middle"
                    fill="#F2A499"
                    fontSize="24"
                    fontWeight="700"
                    fontFamily={TYPOGRAPHY.fontFamily}
                  >
                    ارسال سیگنال؟
                  </text>
                </g>
              )}

              {/* حالت صفحه در فاز ۲: گیرنده غیرفعال با موج صوتی روان (فقط گوش می‌ده) */}
              {truthProgress > 0.01 && (
                <g opacity={truthProgress}>
                  {/* هاله گرم بالای صفحه */}
                  <ellipse
                    cx="0"
                    cy="-130"
                    rx="115"
                    ry="80"
                    fill={PALETTE.amberGlow}
                    opacity={0.18}
                  />

                  {/* موج صوتی سیال و زنده روی شیشه گوشی */}
                  <g transform="translate(0, -24)">
                    {/* موج پس‌زمینه لطیف */}
                    <path
                      d={wavePathSub}
                      fill="none"
                      stroke={PALETTE.tealAccent}
                      strokeWidth={3}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                    {/* موج اصلی درخشان طلایی */}
                    <path
                      d={wavePathMain}
                      fill="none"
                      stroke={PALETTE.amberGlow}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      style={{
                        filter: 'drop-shadow(0 0 12px rgba(255, 138, 61, 0.85))',
                      }}
                    />
                  </g>

                  {/* متن مینیمال روی صفحه گوشی */}
                  <text
                    x="0"
                    y="64"
                    textAnchor="middle"
                    fill={PALETTE.textPrimary}
                    fontSize="26"
                    fontWeight="800"
                    fontFamily={TYPOGRAPHY.fontFamily}
                  >
                    فقط گیرنده
                  </text>
                  <text
                    x="0"
                    y="98"
                    textAnchor="middle"
                    fill={PALETTE.amberSoft}
                    fontSize="19"
                    fontWeight="600"
                    fontFamily={TYPOGRAPHY.fontFamily}
                    opacity={0.85}
                  >
                    بدون ارسال هیچ سیگنالی
                  </text>
                </g>
              )}
            </g>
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
        {/* فاز ۱: باور غلط */}
        {t1Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t1Opacity,
              transform: `translateY(${interpolate(t1Opacity, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: '#F29A8E',
                marginBottom: 14,
                textShadow: '0 0 22px rgba(232, 93, 74, 0.55)',
              }}
            >
              خیلی‌ها فکر می‌کنن...
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.32,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              گوشی به فضا پیام می‌فرسته
            </div>
          </div>
        )}

        {/* فاز ۲: نقض باور غلط */}
        {t2Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t2Opacity,
              transform: `scale(${interpolate(t2Opacity, [0, 1], [0.92, 1])})`,
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 1.25,
                color: '#FFF2EE',
                textShadow: `0 14px 42px rgba(2, 8, 11, 0.95), 0 0 36px ${PALETTE.coralAlert}AA`,
              }}
            >
              اما اصلاً این‌جوری نیست!
            </div>
          </div>
        )}

        {/* فاز ۳: واقعیت سیستم GPS */}
        {t3Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: t3Opacity,
              transform: `translateY(${interpolate(t3Opacity, [0, 1], [22, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.amberSoft,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(255, 138, 61, 0.6)',
              }}
            >
              گوشی توی سیستم GPS
            </div>
            <div
              style={{
                fontSize: 56,
                fontWeight: 900,
                lineHeight: 1.3,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              هیچی نمی‌فرسته؛ فقط گوش می‌ده
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};