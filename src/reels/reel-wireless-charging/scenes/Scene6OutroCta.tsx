import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
  toPersianDigits,
  useCinemaEngine,
} from '../../../engine';
import {
  PAGE_HANDLE,
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import {
  BatteryMascot,
  ElectronBuddy,
} from '../props/KurzgesagtCharacters';
import { KurzgesagtSharedDefs } from '../props/KurzgesagtEnvironments';
import { KurzgesagtTitleBanner } from '../props/KurzgesagtTypography';
import {
  KurzgesagtCopperCoil,
  KurzgesagtMagSafeRing,
} from '../props/KurzgesagtWirelessProps';

const fullSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * پلان ۱۴ب — فینال کیهانی Kurzgesagt و CTA دوگزینه‌ای (1:00 تا 1:13):
 * مدارهای کیهانی چرخان با ذرات انرژی درخشان، حلقه قفل‌شده مگ‌سیف، باتری شاد و الکترون‌ها
 * + دو کارت انتخابی درشت و پرکنتراست و نوار دعوت به کامنت و فالو دقیقاً داخل Safe Zone.
 */
export const Scene6OutroCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { safeZone, fontFamily, direction } = useCinemaEngine();
  const duration = SCENE_WINDOWS.scene6OutroCta.duration;
  const { choice1, choice2, follow } = SCENE_OFFSETS.scene6;

  const env = sceneEnvelope(frame, duration, SCENE_OVERLAP_FRAMES, 16);

  const heroEnter = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const promptSpring =
    frame >= choice1 - 24
      ? spring({
          frame: frame - (choice1 - 24),
          fps,
          config: MOTION_SPRINGS.pop,
        })
      : 0;

  const choice1Spring =
    frame >= choice1
      ? spring({ frame: frame - choice1, fps, config: MOTION_SPRINGS.pop })
      : 0;

  const choice2Spring =
    frame >= choice2
      ? spring({ frame: frame - choice2, fps, config: MOTION_SPRINGS.pop })
      : 0;

  const followSpring =
    frame >= follow
      ? spring({ frame: frame - follow, fps, config: MOTION_SPRINGS.pop })
      : 0;

  const floatY = Math.sin(frame * 0.08) * 7;
  const orbitDeg = (frame * 0.55) % 360;

  // پالس ملایم هایلایت نوبتی روی کارت ۱ و کارت ۲ هنگام خوانده شدن توسط گوینده
  const card1Highlight =
    frame >= choice1 && frame < choice2
      ? 1 + Math.sin((frame - choice1) * 0.2) * 0.018
      : 1;
  const card2Highlight =
    frame >= choice2 && frame < follow
      ? 1 + Math.sin((frame - choice2) * 0.2) * 0.018
      : 1;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.97, panY: 8 },
      { frame: 36, zoom: 1.0, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.03, panY: -4 },
    ],
    [duration]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  const ctaWrapStyle: React.CSSProperties = {
    position: 'absolute',
    left: safeZone.left - 4,
    right: safeZone.right - 4,
    bottom: safeZone.bottom,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 18,
    direction,
    fontFamily,
    pointerEvents: 'none',
    zIndex: 62,
  };

  const promptRowStyle: React.CSSProperties = {
    alignSelf: 'center',
    padding: '10px 30px',
    borderRadius: 999,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3px solid ${KURZGESAGT_COLORS.textGold}`,
    boxShadow: `0 7px 0 ${KURZGESAGT_COLORS.plateShadow}`,
    fontSize: 28,
    fontWeight: 800,
    color: KURZGESAGT_COLORS.textGold,
    opacity: clamp(promptSpring, 0, 1),
    transform: `translate3d(0, ${lerp(18, 0, promptSpring).toFixed(1)}px, 0) scale(${lerp(0.88, 1, clamp(promptSpring, 0, 1)).toFixed(4)})`,
  };

  const buildChoiceCardStyle = (
    p: number,
    borderColor: string,
    pulseScale: number
  ): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    padding: '20px 26px',
    borderRadius: 26,
    backgroundColor: KURZGESAGT_COLORS.plateBg,
    border: `3.5px solid ${borderColor}`,
    boxShadow: `0 10px 0 ${KURZGESAGT_COLORS.plateShadow}, 0 18px 34px rgba(4, 6, 24, 0.72)`,
    opacity: clamp(p, 0, 1),
    transform: `translate3d(0, ${lerp(28, 0, p).toFixed(1)}px, 0) scale(${(lerp(0.9, 1, clamp(p, 0, 1)) * pulseScale).toFixed(4)})`,
  });

  const buildNumberBadgeStyle = (bgColor: string): React.CSSProperties => ({
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: bgColor,
    color: KURZGESAGT_COLORS.inkDark,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 36,
    fontWeight: 900,
    flexShrink: 0,
    boxShadow: `0 5px 0 ${KURZGESAGT_COLORS.plateShadow}`,
  });

  const choiceTextStyle: React.CSSProperties = {
    fontSize: 33,
    fontWeight: 800,
    lineHeight: 1.32,
    color: KURZGESAGT_COLORS.textPrimary,
    textAlign: 'right',
    flex: 1,
  };

  const followBarStyle: React.CSSProperties = {
    marginTop: 4,
    padding: '18px 26px',
    borderRadius: 24,
    backgroundColor: KURZGESAGT_COLORS.plateBgAlt,
    border: `3.5px solid ${KURZGESAGT_COLORS.textMint}`,
    boxShadow: `0 9px 0 ${KURZGESAGT_COLORS.plateShadow}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    opacity: clamp(followSpring, 0, 1),
    transform: `translate3d(0, ${lerp(22, 0, followSpring).toFixed(1)}px, 0) scale(${lerp(0.92, 1, clamp(followSpring, 0, 1)).toFixed(4)})`,
  };

  const followTextStyle: React.CSSProperties = {
    fontSize: 27,
    fontWeight: 800,
    color: KURZGESAGT_COLORS.textPrimary,
  };

  const handlePillStyle: React.CSSProperties = {
    padding: '8px 20px',
    borderRadius: 16,
    backgroundColor: KURZGESAGT_COLORS.mint,
    color: KURZGESAGT_COLORS.inkDark,
    fontSize: 27,
    fontWeight: 900,
    direction: 'ltr',
    flexShrink: 0,
  };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        handheld={0.1}
        handheldSeed={206}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ویجت قهرمان جمع‌بندی کیهانی در باند میانی-بالا (y: 525..845) */}
            <g
              transform={`translate(0 ${floatY.toFixed(1)})`}
              opacity={clamp(heroEnter, 0, 1)}
            >
              {/* مدار چرخان کیهانی پشت حلقه مگ‌سیف */}
              <g transform={`translate(522 710) rotate(${orbitDeg.toFixed(1)})`}>
                <ellipse
                  cx={0}
                  cy={0}
                  rx={205}
                  ry={68}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.gold}
                  strokeWidth={3.5}
                  strokeDasharray="16 14"
                  opacity={0.55}
                />
                <circle cx={205} cy={0} r={8.5} fill={KURZGESAGT_COLORS.goldLight} />
                <circle cx={-205} cy={0} r={7} fill={KURZGESAGT_COLORS.turquoiseLight} />
              </g>

              <KurzgesagtMagSafeRing
                cx={522}
                cy={710}
                radius={112}
                reveal={clamp(heroEnter, 0, 1)}
                lockProgress={1}
                phase={frame * 0.14}
              />

              <KurzgesagtCopperCoil
                cx={522}
                cy={710}
                rx={84}
                ry={30}
                turns={4}
                acPhase={frame * 0.16}
                energy={1}
                showElectrons
              />

              <BatteryMascot
                x={236}
                y={712}
                scale={0.76 * clamp(heroEnter, 0, 1)}
                level={0.98}
                mood="locked"
                showPercent
              />

              <ElectronBuddy
                x={798}
                y={704}
                radius={38 * clamp(heroEnter, 0, 1)}
                mood="excited"
                color={KURZGESAGT_COLORS.gold}
              />
              <ElectronBuddy
                x={856}
                y={646}
                radius={20 * clamp(heroEnter, 0, 1)}
                mood="happy"
                color={KURZGESAGT_COLORS.turquoise}
                phaseOffset={2.1}
              />
            </g>
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر جمع‌بندی بالا */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene6.heroEyebrow}
        text={REEL_COPY.scene6.heroTitle}
        accentColor={KURZGESAGT_COLORS.textCyan}
        fontSize={56}
        startFrame={4}
      />

      {/* بلوک CTA دوگزینه‌ای + آیدی پیج در پایین Safe Zone */}
      <div style={ctaWrapStyle}>
        <div style={promptRowStyle}>{REEL_COPY.scene6.ctaPrompt}</div>

        <div
          style={buildChoiceCardStyle(
            choice1Spring,
            KURZGESAGT_COLORS.textCyan,
            card1Highlight
          )}
        >
          <div style={buildNumberBadgeStyle(KURZGESAGT_COLORS.turquoise)}>
            {toPersianDigits('1')}
          </div>
          <div style={choiceTextStyle}>
            {toPersianDigits(REEL_COPY.scene6.choice1Label)}
          </div>
        </div>

        <div
          style={buildChoiceCardStyle(
            choice2Spring,
            KURZGESAGT_COLORS.textGold,
            card2Highlight
          )}
        >
          <div style={buildNumberBadgeStyle(KURZGESAGT_COLORS.gold)}>
            {toPersianDigits('2')}
          </div>
          <div style={choiceTextStyle}>
            {toPersianDigits(REEL_COPY.scene6.choice2Label)}
          </div>
        </div>

        <div style={followBarStyle}>
          <span style={followTextStyle}>{REEL_COPY.scene6.followText}</span>
          <span style={handlePillStyle}>{PAGE_HANDLE}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
