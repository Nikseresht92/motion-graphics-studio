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

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = TIMING.scene1Hook.duration; // ~339 frames
  const fadeOutFrames = TIMING.transitionFrames;

  // خروج نرم کل صحنه به صحنه ۲
  const sceneOpacity = interpolate(
    frame,
    [Math.max(0, duration - fadeOutFrames), duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // --- کارگردانی دوربین (Push-in نرم + Rack Focus در اواخر صحنه) ---
  const baseCameraZoom = interpolate(frame, [0, 240], [1.0, 1.055], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // زوم سینمایی هنگام پرسش «چطوری؟»
  const climaxPush = interpolate(frame, [242, 325], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // حرکت پارالاکس ۳ لایه (آسمان/کوه‌های دور، تپه‌های میانی، دست و گوشی پیش‌زمینه)
  const farParallaxX = interpolate(frame, [0, duration], [16, -24], {
    extrapolateRight: 'clamp',
  });
  const midParallaxX = interpolate(frame, [0, duration], [32, -46], {
    extrapolateRight: 'clamp',
  });
  const handParallaxX = interpolate(frame, [0, duration], [-18, 22], {
    extrapolateRight: 'clamp',
  });

  // بلور عمق میدان روی پس‌زمینه کویر (در ابتدا کمی نرم، در لحظه تمرکز روی گوشی عمیق‌تر)
  const bgBlur = interpolate(climaxPush, [0, 1], [1.8, 7.5]);

  // --- ورود sculptural دست و گوشی از پایین ---
  const handRise = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 65, mass: 1.2 },
  });
  const handEnterY = interpolate(handRise, [0, 1], [280, 0]);
  const handSwayY = Math.sin(frame * 0.042) * 7;
  const handTilt =
    interpolate(handRise, [0, 1], [-12, -6.5]) + Math.sin(frame * 0.03) * 0.8;

  // --- نقاط کلیدی نریشن در صحنه ۱ ---
  // 0:00 - 0:04.5: «وسط جاده، یا وقتی گوشی رو می‌ذاری روی حالت هواپیما، نه آنتن داری نه اینترنت.»
  const airplaneOn = spring({
    frame: Math.max(0, frame - 46),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const offlineStrike = interpolate(frame, [96, 118], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 0:06 - 0:10: «اما اون نقطه آبی روی نقشه، هنوز دقیقاً می‌دونه کجایی.»
  const gpsHighlight = spring({
    frame: Math.max(0, frame - 165),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  // 0:10 - 0:12.5: «چطوری؟»
  const howReveal = spring({
    frame: Math.max(0, frame - 252),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  // --- کنترل تیترهای خلوت و سینمایی (بدون باکس) ---
  const title1In = interpolate(frame, [8, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const title1Out = interpolate(frame, [148, 168], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const title1Opacity = Math.min(title1In, title1Out);

  const title2In = interpolate(frame, [166, 188], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const title2Out = interpolate(frame, [242, 260], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const title2Opacity = Math.min(title2In, title2Out);

  // انیمیشن امواج تپنده نقطه آبی GPS
  const pulse1 = (frame % 54) / 54;
  const pulse2 = ((frame + 27) % 54) / 54;
  const coneAngle = -28 + Math.sin(frame * 0.032) * 14;

  // انعکاس شیشه‌ای نرم که روی صفحه گوشی سُر می‌خورد
  const glareX = interpolate(frame, [15, 220], [-220, 620], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // شهاب/ماهواره ظریفِ در حال عبور در آسمان شب (نشانه‌ی پنهان فضا)
  const orbitDotX = interpolate(frame, [0, duration], [160, 960]);
  const orbitDotY =
    265 - Math.sin(interpolate(frame, [0, duration], [0, Math.PI])) * 68;

  // خط‌چین محو جاده در شب
  const roadDash = -(frame * 1.6) % 48;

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
          لایه ۱: منظره شبانه Mid-Century Modern (کویر، کوه‌های مه‌آلود، جاده)
          با عمق میدان واقعی و حرکت پارالاکس چندلایه
      ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `scale(${baseCameraZoom + climaxPush * 0.08})`,
          filter: `blur(${bgBlur}px)`,
        }}
      >
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ width: '100%', height: '100%' }}
        >
          <defs>
            {/* درخشش گرم و لطیف افق شب در کویر */}
            <radialGradient id="s1-horizonGlow" cx="52%" cy="54%" r="48%">
              <stop offset="0%" stopColor="#FF964F" stopOpacity="0.46" />
              <stop offset="32%" stopColor="#D9733C" stopOpacity="0.22" />
              <stop offset="68%" stopColor="#1B5563" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#051318" stopOpacity="0" />
            </radialGradient>

            {/* لایه مِه بین کوه‌ها */}
            <linearGradient id="s1-valleyMist" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B8998" stopOpacity="0" />
              <stop offset="55%" stopColor="#3B8998" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0A242D" stopOpacity="0" />
            </linearGradient>

            {/* نور ماه یا ستاره قطبی */}
            <radialGradient id="s1-moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF0D4" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#FFB873" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#FFB873" stopOpacity="0" />
            </radialGradient>

            {/* گرادینت کوه‌های دور تا نزدیک (سبک فلت بدون خط دور) */}
            <linearGradient id="s1-mtnFar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1A4D5A" />
              <stop offset="100%" stopColor="#0C2A33" />
            </linearGradient>
            <linearGradient id="s1-mtnMid" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#123842" />
              <stop offset="100%" stopColor="#081C23" />
            </linearGradient>
            <linearGradient id="s1-ground" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0A2129" />
              <stop offset="100%" stopColor="#040D11" />
            </linearGradient>
          </defs>

          {/* قوس مدار بسیار ظریف ماهواره در بالای آسمان شب */}
          <path
            d="M 80 280 Q 540 165 1000 280"
            fill="none"
            stroke="#FFD6A0"
            strokeWidth={1.2}
            strokeDasharray="4 10"
            opacity={0.28}
          />
          <circle
            cx={orbitDotX}
            cy={orbitDotY}
            r={12}
            fill={PALETTE.amberSoft}
            opacity={0.22}
          />
          <circle cx={orbitDotX} cy={orbitDotY} r={3} fill="#FFF4DE" opacity={0.9} />

          {/* هلال ماه مینیمال با هاله گرم در گوشه بالا راست */}
          <g transform={`translate(${835 + farParallaxX * 0.25}, 345)`}>
            <circle cx={0} cy={0} r={95} fill="url(#s1-moonGlow)" />
            <path
              d="M 12 -24 A 26 26 0 1 0 12 24 A 20 20 0 1 1 12 -24 Z"
              fill="#FFE9C7"
              opacity={0.9}
            />
          </g>

          {/* درخشش گرم افق پشت کوه‌ها */}
          <ellipse cx="560" cy="1020" rx="680" ry="380" fill="url(#s1-horizonGlow)" />

          {/* رشته‌کوه دور (حرکت پارالاکس خیلی آهسته) */}
          <g transform={`translate(${farParallaxX}, 0)`}>
            <path
              d="M -120 1120 L 80 995 L 235 1045 L 430 935 L 595 1015 L 780 948 L 965 1020 L 1220 960 L 1220 1400 L -120 1400 Z"
              fill="url(#s1-mtnFar)"
              opacity={0.86}
            />
          </g>

          {/* نوار مِه دره‌ای بین لایه کوه دور و میانی */}
          <rect x="-60" y="965" width="1200" height="230" fill="url(#s1-valleyMist)" />

          {/* رشته‌کوه و فلات میانی (حرکت پارالاکس متوسط) */}
          <g transform={`translate(${midParallaxX}, 0)`}>
            <path
              d="M -140 1210 Q 120 1090 340 1155 L 495 1088 L 645 1138 Q 860 1055 1220 1165 L 1220 1550 L -140 1550 Z"
              fill="url(#s1-mtnMid)"
            />
            {/* لبه نور گرم روی قله میانی */}
            <path
              d="M 340 1155 L 495 1088 L 645 1138"
              fill="none"
              stroke="#FF9D5C"
              strokeWidth={2.5}
              opacity={0.32}
            />
          </g>

          {/* دشت تاریک و جاده کویری در شب */}
          <g transform={`translate(${midParallaxX * 1.15}, 0)`}>
            <path
              d="M -140 1260 Q 320 1215 620 1245 T 1240 1225 L 1240 1920 L -140 1920 Z"
              fill="url(#s1-ground)"
            />
            {/* جاده با پرسپکتیو نرم که به سمت افق نارنجی می‌رود */}
            <path
              d="M 555 1242 L 585 1242 L 990 1920 L 210 1920 Z"
              fill="#0D2832"
              opacity={0.72}
            />
            {/* خط‌چین ملایم وسط جاده */}
            <line
              x1="570"
              y1="1248"
              x2="595"
              y2="1920"
              stroke="#FFB26B"
              strokeWidth={4}
              strokeDasharray="16 32"
              strokeDashoffset={roadDash}
              opacity={0.28}
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* =================================================================
          لایه ۲: تایپوگرافی سینمایی خلوت در بخش بالایی کادر (بدون هیچ باکس)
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
        {/* جمله ۱: وسط جاده، بدون آنتن و اینترنت */}
        {title1Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title1Opacity,
              transform: `translateY(${interpolate(title1In, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.amberSoft,
                letterSpacing: 0.5,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(255, 138, 61, 0.55)',
              }}
            >
              وسط جاده یا روی حالت هواپیما
            </div>
            <div
              style={{
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.28,
                color: PALETTE.textPrimary,
                textShadow: '0 14px 40px rgba(2, 8, 11, 0.92)',
              }}
            >
              نه آنتن داری، نه اینترنت
            </div>
          </div>
        )}

        {/* جمله ۲: نقطه آبی هنوز دقیقاً می‌دونه کجایی */}
        {title2Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: title2Opacity,
              transform: `translateY(${interpolate(title2In, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 600,
                color: PALETTE.gpsBlue,
                letterSpacing: 0.5,
                marginBottom: 14,
                textShadow: '0 0 24px rgba(56, 189, 248, 0.65)',
              }}
            >
              اما روی نقشه...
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
              نقطه آبی دقیقاً می‌دونه کجایی
            </div>
          </div>
        )}
      </div>

      {/* =================================================================
          لایه ۳: سیلوئت حجمی دست و گوشی در پیش‌زمینه (دقیقاً با عمق تصویر مرجع)
          با نور حجمی خروجی از صفحه، Rim Light روی انگشت‌ها و نقشه توپوگرافی تیره
      ================================================================= */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          pointerEvents: 'none',
          transform: `translate(${handParallaxX}px, ${
            handEnterY + handSwayY - climaxPush * 115
          }px) scale(${1 + climaxPush * 0.24})`,
          transformOrigin: '49% 62%',
        }}
      >
        <svg
          width="1080"
          height="1460"
          viewBox="0 0 1080 1460"
          style={{ overflow: 'visible' }}
        >
          <defs>
            {/* نور حجمی آبی که از صفحه گوشی به فضای مه‌آلود اطراف می‌تابد */}
            <radialGradient id="s1-screenSpill" cx="50%" cy="48%" r="52%">
              <stop
                offset="0%"
                stopColor={PALETTE.gpsBlue}
                stopOpacity={0.42 + gpsHighlight * 0.2}
              />
              <stop offset="45%" stopColor="#1484B8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#040B0E" stopOpacity="0" />
            </radialGradient>

            {/* نور گرم آمبر از بخش بالای صفحه (لحظه روشن شدن حالت هواپیما) */}
            <radialGradient id="s1-amberSpill" cx="50%" cy="22%" r="44%">
              <stop
                offset="0%"
                stopColor={PALETTE.amberGlow}
                stopOpacity={0.34 * airplaneOn}
              />
              <stop offset="100%" stopColor={PALETTE.amberGlow} stopOpacity="0" />
            </radialGradient>

            {/* گرادینت داخلی صفحه گوشی (Dark Glass Map) */}
            <linearGradient id="s1-screenBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0A2430" />
              <stop offset="55%" stopColor="#06171F" />
              <stop offset="100%" stopColor="#030C11" />
            </linearGradient>

            {/* مخروط نور جهت‌نمای نقطه آبی GPS */}
            <linearGradient id="s1-gpsCone" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={PALETTE.gpsBlue} stopOpacity="0.52" />
              <stop offset="100%" stopColor={PALETTE.gpsBlue} stopOpacity="0" />
            </linearGradient>

            {/* انعکاس شیشه‌ای نرم روی صفحه نمایش */}
            <linearGradient id="s1-glassGlare" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="45%" stopColor="#D8F3FF" stopOpacity="0.11" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* لبه نورانی بدنه گوشی (Rim Light) */}
            <linearGradient id="s1-bezelRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B8296" stopOpacity="0.7" />
              <stop offset="48%" stopColor="#12313B" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FF964F" stopOpacity="0.45" />
            </linearGradient>

            <clipPath id="s1-phoneScreenClip">
              <rect x="330" y="182" width="414" height="824" rx="50" />
            </clipPath>
          </defs>

          {/* هاله نور حجمی خروجی از صفحه گوشی در مه شب */}
          <ellipse cx="536" cy="595" rx="450" ry="480" fill="url(#s1-screenSpill)" />
          <ellipse cx="536" cy="360" rx="340" ry="260" fill="url(#s1-amberSpill)" />

          {/* کل مجموعه دست و گوشی با زاویه طبیعی سینمایی */}
          <g
            transform={`rotate(${handTilt} 540 820)`}
          >
            {/* --- ۱. سیلوئت پشتی کف دست، ساعد و انگشت‌هایی که لبه راست گوشی را گرفته‌اند --- */}
            <g fill="#03080B">
              {/* ساعد و مچ عریض که از پایین کادر خارج می‌شود */}
              <path d="M 175 1560 C 205 1295 225 1075 268 930 C 292 845 315 805 335 795 L 745 815 C 772 865 782 955 776 1085 C 770 1235 765 1385 778 1560 Z" />

              {/* چهار انگشت سیلوئت که دور لبه راست گوشی حلقه زده‌اند */}
              <path d="M 744 358 C 788 352 818 378 816 418 C 814 452 786 470 746 472 Z" />
              <path d="M 746 474 C 796 472 828 500 824 542 C 820 578 790 598 746 598 Z" />
              <path d="M 744 600 C 790 600 818 628 814 666 C 810 700 782 718 744 716 Z" />
              <path d="M 740 718 C 778 720 802 746 796 780 C 790 812 764 826 734 824 Z" />
            </g>

            {/* نور لبه (Rim Light) روی انگشت‌های سمت راست ناشی از تابش صفحه گوشی */}
            <g fill="none" stroke={PALETTE.gpsBlue} strokeWidth={2.4} opacity={0.42}>
              <path d="M 756 364 C 782 365 802 382 806 406" strokeLinecap="round" />
              <path d="M 758 482 C 788 485 810 504 814 530" strokeLinecap="round" />
              <path d="M 756 608 C 782 612 802 630 804 655" strokeLinecap="round" />
            </g>

            {/* --- ۲. بدنه مدرن و باریک گوشی (سیلوئت تیره با حاشیه فلزی نرم) --- */}
            <rect
              x="312"
              y="162"
              width="450"
              height="864"
              rx="64"
              fill="#03090C"
              stroke="url(#s1-bezelRim)"
              strokeWidth={3.2}
            />

            {/* --- ۳. محتوای داخل صفحه گوشی (نقشه توپوگرافی سینمایی + HUD مینیمال) --- */}
            <g clipPath="url(#s1-phoneScreenClip)">
              {/* پس‌زمینه شیشه تاریک */}
              <rect x="330" y="182" width="414" height="824" fill="url(#s1-screenBg)" />

              {/* خطوط توپوگرافی ارگانیک (بسیار شیک‌تر از خطوط شطرنجی خشک) */}
              <g
                fill="none"
                stroke="#185263"
                strokeWidth={1.6}
                opacity={0.48}
              >
                <path d="M 290 360 C 370 320 445 375 530 335 C 615 295 690 320 770 280" />
                <path d="M 285 415 C 380 375 465 440 565 395 C 645 360 705 385 775 350" />
                <path d="M 285 480 C 395 450 475 515 585 470 C 665 435 715 460 780 435" />
                <path d="M 280 570 C 375 545 455 610 560 580 C 650 555 710 590 780 565" />
                <path d="M 285 660 C 390 640 475 705 585 675 C 675 650 725 685 785 665" />
                <path d="M 290 760 C 385 740 480 805 600 775 C 685 755 730 785 785 770" />
                <path d="M 295 855 C 400 840 495 895 620 865 C 695 848 735 875 785 860" />
                {/* حلقه ارتفاعی نرم اطراف موقعیت */}
                <ellipse cx="538" cy="585" rx="145" ry="118" opacity={0.55} />
                <ellipse cx="538" cy="585" rx="225" ry="188" opacity={0.35} />
              </g>

              {/* مسیر جاده کویری روی نقشه گوشی (نرم و درخشان) */}
              <path
                d="M 392 1015 C 425 885 495 795 518 690 C 542 580 540 535 585 445 C 625 365 665 305 695 190"
                fill="none"
                stroke="#184F60"
                strokeWidth={24}
                strokeLinecap="round"
                opacity={0.78}
              />
              <path
                d="M 392 1015 C 425 885 495 795 518 690 C 542 580 540 535 585 445 C 625 365 665 305 695 190"
                fill="none"
                stroke="#35869C"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.85}
              />

              {/* --- نقطه آبی GPS سینمایی با مخروط نور و دو موج نرم --- */}
              <g transform="translate(538, 588)">
                {/* مخروط نور جهت‌نما */}
                <g transform={`rotate(${coneAngle})`}>
                  <path
                    d="M 0 0 L -64 -155 A 168 168 0 0 1 64 -155 Z"
                    fill="url(#s1-gpsCone)"
                    opacity={0.55 + gpsHighlight * 0.35}
                  />
                </g>

                {/* موج تپنده اول */}
                <circle
                  cx={0}
                  cy={0}
                  r={interpolate(pulse1, [0, 1], [18, 128])}
                  fill={PALETTE.gpsBlue}
                  opacity={interpolate(pulse1, [0, 0.2, 1], [0, 0.24, 0])}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={interpolate(pulse1, [0, 1], [18, 128])}
                  fill="none"
                  stroke={PALETTE.gpsBlue}
                  strokeWidth={2.5}
                  opacity={interpolate(pulse1, [0, 0.2, 1], [0, 0.72, 0])}
                />

                {/* موج تپنده دوم */}
                <circle
                  cx={0}
                  cy={0}
                  r={interpolate(pulse2, [0, 1], [18, 118])}
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth={1.8}
                  opacity={interpolate(pulse2, [0, 0.2, 1], [0, 0.52, 0])}
                />

                {/* هاله درخشان زیر نقطه */}
                <circle
                  cx={0}
                  cy={0}
                  r={44 + gpsHighlight * 12}
                  fill={PALETTE.gpsBlue}
                  opacity={0.28 + gpsHighlight * 0.16}
                />

                {/* هسته دقیق نقطه آبی GPS */}
                <circle cx={0} cy={0} r={21} fill="#FFFFFF" />
                <circle cx={0} cy={0} r={15.5} fill={PALETTE.gpsBlue} />
                <circle cx={-4} cy={-4} r={4.5} fill="#E0F2FE" opacity={0.85} />
              </g>

              {/* --- Dynamic Island و نوار وضعیت مینیمال در بالای صفحه گوشی --- */}
              <g transform="translate(537, 230)">
                {/* کپسول تیره Dynamic Island که هنگام روشن شدن حالت هواپیما کمی باز می‌شود */}
                <rect
                  x={-72 - airplaneOn * 66}
                  y={-22}
                  width={144 + airplaneOn * 132}
                  height={46}
                  rx={23}
                  fill="#02070A"
                  stroke={
                    airplaneOn > 0.3
                      ? 'rgba(255, 138, 61, 0.65)'
                      : 'rgba(182, 205, 210, 0.14)'
                  }
                  strokeWidth={1.6}
                />

                {/* آیکون هواپیما و وضعیت داخل کپسول */}
                <g opacity={airplaneOn}>
                  <g transform="translate(-112, -13) scale(0.95)">
                    <path
                      d="M14 2 L16.8 10.5 L26 12.2 L26 15 L16.8 15 L15.8 21.5 L19.5 24 L19.5 26 L14 24.6 L8.5 26 L8.5 24 L12.2 21.5 L11.2 15 L2 15 L2 12.2 L11.2 10.5 Z"
                      fill={PALETTE.amberGlow}
                    />
                  </g>
                  <text
                    x="14"
                    y="7"
                    textAnchor="middle"
                    fill={PALETTE.textPrimary}
                    fontSize="20"
                    fontWeight="700"
                    fontFamily={TYPOGRAPHY.fontFamily}
                  >
                    حالت هواپیما روشن
                  </text>
                </g>
              </g>

              {/* نوار ظریف وضعیت آنتن و اینترنت در زیر Dynamic Island */}
              <g transform="translate(366, 294)">
                <rect
                  x="0"
                  y="0"
                  width="342"
                  height="52"
                  rx="18"
                  fill="rgba(3, 12, 16, 0.72)"
                  stroke="rgba(182, 205, 210, 0.14)"
                  strokeWidth={1.2}
                />

                {/* آنتن موبایل خط‌خورده */}
                <g transform="translate(34, 13)">
                  <rect x="0" y="16" width="5" height="9" rx="1.5" fill="#4E737D" />
                  <rect x="8" y="11" width="5" height="14" rx="1.5" fill="#4E737D" />
                  <rect x="16" y="6" width="5" height="19" rx="1.5" fill="#4E737D" />
                  <rect x="24" y="1" width="5" height="24" rx="1.5" fill="#4E737D" />
                  <line
                    x1="-3"
                    y1="25"
                    x2={-3 + 35 * offlineStrike}
                    y2={25 - 25 * offlineStrike}
                    stroke={PALETTE.coralAlert}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                </g>
                <text
                  x="116"
                  y="33"
                  textAnchor="middle"
                  fill={offlineStrike > 0.5 ? PALETTE.coralAlert : PALETTE.textMuted}
                  fontSize="18"
                  fontWeight="700"
                  fontFamily={TYPOGRAPHY.fontFamily}
                >
                  بدون آنتن
                </text>

                <line
                  x1="176"
                  y1="12"
                  x2="176"
                  y2="40"
                  stroke="rgba(182, 205, 210, 0.16)"
                  strokeWidth={1.2}
                />

                {/* وای‌فای خط‌خورده */}
                <g transform="translate(198, 13)">
                  <path
                    d="M2 9 Q15 -2 28 9"
                    fill="none"
                    stroke="#4E737D"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <path
                    d="M7 15 Q15 8 23 15"
                    fill="none"
                    stroke="#4E737D"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle cx="15" cy="22" r="2.6" fill="#4E737D" />
                  <line
                    x1="0"
                    y1="25"
                    x2={30 * offlineStrike}
                    y2={25 - 25 * offlineStrike}
                    stroke={PALETTE.coralAlert}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                </g>
                <text
                  x="284"
                  y="33"
                  textAnchor="middle"
                  fill={offlineStrike > 0.5 ? PALETTE.coralAlert : PALETTE.textMuted}
                  fontSize="18"
                  fontWeight="700"
                  fontFamily={TYPOGRAPHY.fontFamily}
                >
                  آفلاین
                </text>
              </g>

              {/* نوار مختصات بسیار تمیز و مینیمال پایین صفحه گوشی */}
              <g
                transform="translate(537, 926)"
                opacity={0.45 + gpsHighlight * 0.55}
              >
                <rect
                  x="-152"
                  y="-28"
                  width="304"
                  height="56"
                  rx="20"
                  fill="rgba(3, 12, 16, 0.82)"
                  stroke="rgba(56, 189, 248, 0.42)"
                  strokeWidth={1.4}
                />
                <text
                  x="0"
                  y="7"
                  textAnchor="middle"
                  fill="#BAE6FD"
                  fontSize="20"
                  fontWeight="700"
                  fontFamily={TYPOGRAPHY.monoFamily}
                  direction="ltr"
                  letterSpacing={0.5}
                >
                  27.18° N • 56.28° E
                </text>
              </g>

              {/* انعکاس شیشه‌ای مایل که به نرمی روی صفحه حرکت می‌کند */}
              <polygon
                points={`${glareX},160 ${glareX + 125},160 ${glareX - 180},1040 ${
                  glareX - 305
                },1040`}
                fill="url(#s1-glassGlare)"
              />

              {/* سایه داخلی بسیار نرم دور لبه صفحه نمایش */}
              <rect
                x="330"
                y="182"
                width="414"
                height="824"
                rx="50"
                fill="none"
                stroke="#02080B"
                strokeWidth={10}
                opacity={0.45}
              />
            </g>

            {/* --- ۴. سیلوئت شست دست در جلوی لبه چپ گوشی (برای حس عمق واقعی) --- */}
            <path
              d="M 225 650 C 262 608 326 604 374 636 C 414 664 416 718 378 756 C 344 790 296 822 256 882 L 205 845 Z"
              fill="#03080B"
            />
            {/* نور لبه (Rim Light) آبی نرم روی قوس شست جایی که نور صفحه به دست می‌خورد */}
            <path
              d="M 310 618 C 350 622 388 646 398 680 C 404 704 394 732 372 752"
              fill="none"
              stroke={PALETTE.gpsBlue}
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={0.48 + gpsHighlight * 0.22}
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* =================================================================
          لایه ۴: اوج صحنه — «چطوری؟» با درخشش آنامورفیک سینمایی
      ================================================================= */}
      {frame >= 248 && (
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingBottom: 620,
            pointerEvents: 'none',
          }}
        >
          {/* سایه تاریک لطیف پشت کلمه تا روی هر پس‌زمینه‌ای خوانا باشد */}
          <div
            style={{
              position: 'absolute',
              width: 720,
              height: 280,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(3, 10, 14, 0.82) 0%, transparent 72%)',
              opacity: howReveal,
            }}
          />

          {/* خط نور افقی آنامورفیک (Anamorphic Lens Flare) */}
          <div
            style={{
              position: 'absolute',
              width: interpolate(howReveal, [0, 1], [120, 860]),
              height: 5,
              borderRadius: 99,
              background: `linear-gradient(90deg, transparent 0%, ${PALETTE.amberGlow} 35%, #FFF4DB 50%, ${PALETTE.amberGlow} 65%, transparent 100%)`,
              boxShadow: `0 0 32px ${PALETTE.amberGlow}`,
              opacity: howReveal * 0.9,
              transform: 'translateY(62px)',
            }}
          />

          <div
            style={{
              position: 'relative',
              fontSize: 108,
              fontWeight: 900,
              color: '#FFF6E8',
              letterSpacing: 1,
              opacity: howReveal,
              transform: `scale(${interpolate(howReveal, [0, 1], [0.76, 1])}) translateY(${interpolate(
                howReveal,
                [0, 1],
                [24, 0]
              )}px)`,
              textShadow: `0 12px 45px rgba(2, 8, 11, 0.95), 0 0 42px ${PALETTE.amberGlow}AA`,
            }}
          >
            چطوری؟
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};