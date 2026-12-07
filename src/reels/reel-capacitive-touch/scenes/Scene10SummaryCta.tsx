import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  DepthLayer,
  LightShockwave,
  MOTION_SPRINGS,
  clamp,
  lerp,
  progressInRange,
  sceneEnvelope,
  withAlpha,
} from '../../../engine';
import {
  PAGE_HANDLE,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { IonBuddy } from '../props/KurzgesagtCharacters';
import { KurzgesagtTitleBanner } from '../props/KurzgesagtTypography';

export const Scene10SummaryCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene10SummaryCta.duration;
  const { fieldWin, ctaReveal, ctaFollowBeat } = SCENE_OFFSETS.scene10;

  const env = sceneEnvelope(frame, duration, SCENE_OVERLAP_FRAMES, 0);

  const compareSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const winSpring = spring({
    frame: Math.max(0, frame - fieldWin),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const choice1Spring = spring({
    frame: Math.max(0, frame - ctaReveal - 4),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const choice2Spring = spring({
    frame: Math.max(0, frame - ctaReveal - 14),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const handleSpring = spring({
    frame: Math.max(0, frame - ctaFollowBeat),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const ctaLabelOpacity = progressInRange(frame, ctaReveal - 6, ctaReveal + 10);
  const waveLift = Math.sin(frame * 0.14) * 8;
  const gyroSpin = (frame * 2.4) % 360;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.97, panY: 14 },
      { frame: fieldWin + 12, zoom: 1.02, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.04, panY: -6, easing: 'easeInOut' as const },
    ],
    [fieldWin, duration]
  );

  const rootStyle: React.CSSProperties = {
    opacity: env,
  };

  const stageSvgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
  };

  const ctaContainerStyle: React.CSSProperties = {
    position: 'absolute',
    left: 72,
    right: 116,
    top: 896,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    direction: 'rtl',
    fontFamily: 'Vazirmatn, sans-serif',
  };

  const ctaQuestionStyle: React.CSSProperties = {
    fontSize: 36,
    fontWeight: 900,
    color: KURZGESAGT_COLORS.textPrimary,
    textAlign: 'center',
    WebkitTextStroke: '8px #05071C',
    paintOrder: 'stroke fill',
    textShadow: '0 5px 0 #040618, 0 10px 20px rgba(4, 6, 24, 0.72)',
    opacity: ctaLabelOpacity,
    transform: `translateY(${lerp(18, 0, ctaLabelOpacity).toFixed(1)}px)`,
  };

  const choicesRowStyle: React.CSSProperties = {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  };

  const makeChoiceCardStyle = (
    popValue: number,
    borderColor: string
  ): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderRadius: 26,
    background: withAlpha(KURZGESAGT_COLORS.plateBg, 0.76),
    border: `3.5px solid ${borderColor}`,
    boxShadow: `0 8px 0 rgba(4, 6, 24, 0.65)`,
    opacity: clamp(popValue, 0, 1),
    transform: `scale(${lerp(0.84, 1, clamp(popValue, 0, 1)).toFixed(3)})`,
  });

  const makeNumberCircleStyle = (bgColor: string): React.CSSProperties => ({
    width: 58,
    height: 58,
    borderRadius: 999,
    background: bgColor,
    color: KURZGESAGT_COLORS.inkDark,
    fontSize: 32,
    fontWeight: 900,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  });

  const choiceTextWrapStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 18,
  };

  const choiceTitleStyle: React.CSSProperties = {
    fontSize: 31,
    fontWeight: 900,
    color: KURZGESAGT_COLORS.textPrimary,
  };

  const choiceSubStyle: React.CSSProperties = {
    fontSize: 20,
    fontWeight: 600,
    color: KURZGESAGT_COLORS.textSecondary,
    marginTop: 3,
  };

  const handleBarStyle: React.CSSProperties = {
    marginTop: 6,
    padding: '14px 30px',
    borderRadius: 999,
    background: KURZGESAGT_COLORS.textGold,
    boxShadow: `0 9px 0 ${KURZGESAGT_COLORS.goldDark}`,
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    opacity: clamp(handleSpring, 0, 1),
    transform: `scale(${lerp(0.82, 1, clamp(handleSpring, 0, 1)).toFixed(3)})`,
  };

  const handleCtaTextStyle: React.CSSProperties = {
    fontSize: 25,
    fontWeight: 900,
    color: KURZGESAGT_COLORS.inkDark,
  };

  const handleIdStyle: React.CSSProperties = {
    fontSize: 27,
    fontWeight: 900,
    color: KURZGESAGT_COLORS.textPrimary,
    direction: 'ltr',
    padding: '5px 20px',
    borderRadius: 999,
    background: KURZGESAGT_COLORS.plateBg,
  };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        handheld={0.16}
        handheldSeed={1010}
      >
        {/* بخش بالایی: مقایسه دوقطبی وکتور فلت (تغییر میدان الکتریکی ✓ در برابر فشار ✕) */}
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* کارت برنده (سمت راست در چیدمان فارسی): تغییر میدان الکتریکی ✓ */}
            <g
              transform={`translate(738 678) scale(${(
                lerp(
                  0.78,
                  1 + clamp(winSpring, 0, 1) * 0.04,
                  clamp(compareSpring, 0, 1)
                ) * 0.84
              ).toFixed(3)})`}
              opacity={clamp(compareSpring, 0, 1)}
            >
              <rect
                x={-218}
                y={-186}
                width={436}
                height={388}
                rx={42}
                fill="rgba(4, 6, 24, 0.55)"
              />
              <rect
                x={-218}
                y={-198}
                width={436}
                height={384}
                rx={42}
                fill={withAlpha(KURZGESAGT_COLORS.plateBg, 0.72)}
                stroke={KURZGESAGT_COLORS.textMint}
                strokeWidth={7}
              />

              {/* قوس‌های درخشان میدان الکتریکی زنده */}
              <path
                d={`M -140 52 Q -70 ${(-64 + waveLift).toFixed(1)} 0 52 Q 70 ${(
                  -64 - waveLift
                ).toFixed(1)} 140 52`}
                fill="none"
                stroke={KURZGESAGT_COLORS.turquoise}
                strokeWidth={11}
                strokeLinecap="round"
              />
              <rect x={-156} y={48} width={312} height={18} rx={9} fill={KURZGESAGT_COLORS.turquoise} />

              {/* کاراکتر یون خوشحال روی میدان */}
              <IonBuddy
                x={0}
                y={-52}
                kind="plus"
                mood="excited"
                radius={38}
                blinkOffset={12}
              />

              {/* تیک سبز نعنایی برنده */}
              <g
                transform={`translate(152 -142) scale(${clamp(winSpring, 0.01, 1.1).toFixed(
                  3
                )})`}
              >
                <circle cx={0} cy={0} r={42} fill={KURZGESAGT_COLORS.textMint} />
                <path
                  d="M -18 2 L -4 16 L 20 -14"
                  fill="none"
                  stroke={KURZGESAGT_COLORS.inkDark}
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              <text
                x={0}
                y={136}
                textAnchor="middle"
                fill={KURZGESAGT_COLORS.textMint}
                stroke="#05071C"
                strokeWidth={5}
                paintOrder="stroke"
                fontSize={34}
                fontWeight={900}
                fontFamily="Vazirmatn, sans-serif"
              >
                تغییر میدان الکتریکی
              </text>
            </g>

            {/* کارت ردشده (سمت چپ): فشار مکانیکی ✕ */}
            <g
              transform={`translate(314 678) scale(${(
                lerp(0.78, 0.94, clamp(compareSpring, 0, 1)) * 0.84
              ).toFixed(3)})`}
              opacity={clamp(compareSpring, 0, 1) * 0.92}
            >
              <rect
                x={-205}
                y={-186}
                width={410}
                height={388}
                rx={42}
                fill="rgba(4, 6, 24, 0.55)"
              />
              <rect
                x={-205}
                y={-198}
                width={410}
                height={384}
                rx={42}
                fill={withAlpha(KURZGESAGT_COLORS.plateBg, 0.72)}
                stroke={KURZGESAGT_COLORS.textCoral}
                strokeWidth={6}
              />

              {/* آیکون مینیاتوری دکمه فنردار مکانیکی */}
              <rect x={-72} y={-92} width={144} height={36} rx={16} fill={KURZGESAGT_COLORS.coral} opacity={0.85} />
              <path
                d="M 0 -56 L 34 -34 L -34 -12 L 34 10 L -34 32 L 0 48"
                fill="none"
                stroke={KURZGESAGT_COLORS.gold}
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.85}
              />
              <rect x={-94} y={48} width={188} height={20} rx={10} fill={KURZGESAGT_COLORS.phoneRim} />

              {/* ضربدر مرجانی */}
              <g transform="translate(142 -142)">
                <circle cx={0} cy={0} r={40} fill={KURZGESAGT_COLORS.coral} />
                <line x1={-15} y1={-15} x2={15} y2={15} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
                <line x1={15} y1={-15} x2={-15} y2={15} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
              </g>

              <text
                x={0}
                y={136}
                textAnchor="middle"
                fill={KURZGESAGT_COLORS.textCoral}
                stroke="#05071C"
                strokeWidth={5}
                paintOrder="stroke"
                fontSize={34}
                fontWeight={900}
                fontFamily="Vazirmatn, sans-serif"
              >
                فشار مکانیکی
              </text>
            </g>
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={fieldWin}
          x={738}
          y={678}
          maxRadius={380}
          durationInFrames={22}
          color={KURZGESAGT_COLORS.mint}
        />
      </CameraRig>

      {/* تیتر خلاصه بالا با کادر فلت تیره */}
      <KurzgesagtTitleBanner
        text={'تاچ گوشی = *میدان الکتریکی*'}
        eyebrow="جمع‌بندی"
        startFrame={2}
        staggerFrames={3}
        fontSize={58}
        accentColor={KURZGESAGT_COLORS.textMint}
      />

      {/* بخش CTA دوگزینه‌ای شماره‌دار + آیدی @pixlod.ir */}
      <div style={ctaContainerStyle}>
        <div style={ctaQuestionStyle}>بعدی درباره کدوم سنسور گوشی باشه؟</div>

        <div style={choicesRowStyle}>
          {/* گزینه ۱: سنسور فیس‌آیدی */}
          <div style={makeChoiceCardStyle(choice1Spring, KURZGESAGT_COLORS.textCyan)}>
            <div style={choiceTextWrapStyle}>
              <div style={makeNumberCircleStyle(KURZGESAGT_COLORS.textCyan)}>۱</div>
              <div>
                <div style={choiceTitleStyle}>سنسور فیس‌آیدی (Face ID)</div>
                <div style={choiceSubStyle}>چطور با ۳۰ هزار نقطه نامرئی صورتت رو می‌شناسه؟</div>
              </div>
            </div>
            <svg width={60} height={60} viewBox="0 0 70 70">
              <rect
                x={8}
                y={8}
                width={54}
                height={54}
                rx={16}
                fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.18)}
                stroke={KURZGESAGT_COLORS.textCyan}
                strokeWidth={4}
              />
              <circle cx={26} cy={29} r={4.5} fill={KURZGESAGT_COLORS.textCyan} />
              <circle cx={44} cy={29} r={4.5} fill={KURZGESAGT_COLORS.textCyan} />
              <path
                d="M 24 44 Q 35 53 46 44"
                fill="none"
                stroke={KURZGESAGT_COLORS.textCyan}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* گزینه ۲: ژیروسکوپ گوشی */}
          <div style={makeChoiceCardStyle(choice2Spring, KURZGESAGT_COLORS.textGold)}>
            <div style={choiceTextWrapStyle}>
              <div style={makeNumberCircleStyle(KURZGESAGT_COLORS.textGold)}>۲</div>
              <div>
                <div style={choiceTitleStyle}>ژیروسکوپ گوشی</div>
                <div style={choiceSubStyle}>چطور گوشی می‌فهمه کج شده یا چرخیده؟</div>
              </div>
            </div>
            <svg width={60} height={60} viewBox="0 0 70 70">
              <g transform={`rotate(${gyroSpin.toFixed(1)} 35 35)`}>
                <ellipse
                  cx={35}
                  cy={35}
                  rx={26}
                  ry={11}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.textGold}
                  strokeWidth={4}
                />
                <ellipse
                  cx={35}
                  cy={35}
                  rx={11}
                  ry={26}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.textCoral}
                  strokeWidth={4}
                />
              </g>
              <circle cx={35} cy={35} r={6} fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        {/* نوار آیدی پیج و دعوت به کامنت و فالو */}
        <div style={handleBarStyle}>
          <span style={handleCtaTextStyle}>شماره‌شو کامنت کن و فالو داشته باش</span>
          <span style={handleIdStyle}>{PAGE_HANDLE}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
