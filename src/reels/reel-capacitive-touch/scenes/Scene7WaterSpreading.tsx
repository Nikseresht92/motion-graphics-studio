import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  DepthLayer,
  LightShockwave,
  clamp,
  lerp,
  progressInRange,
  sceneEnvelope,
} from '../../../engine';
import {
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { IonBuddy } from '../props/KurzgesagtCharacters';
import {
  KurzgesagtGlassCrossSection,
  KurzgesagtHand,
} from '../props/KurzgesagtProps';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene7WaterSpreading: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene7WaterSpreading.duration;
  const { dropImpact, spreadWide } = SCENE_OFFSETS.scene7;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // پایین آمدن انگشت خیس و نشستن روی سطح شیشه
  const touchSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.9 },
  });
  const glassY = 1170;
  const fingerTipY = lerp(720, glassY - 12, clamp(touchSpring, 0, 1));

  // گسترش پیوسته چاله آب به طرفین روی شیشه
  const waterSpread = progressInRange(frame, dropImpact - 6, spreadWide + 42);
  const arrowSpan = lerp(85, 355, waterSpread);

  // موقعیت ۴ کاراکتر H2O که با موج آب به چپ و راست می‌دوند و میدان را می‌کشند
  const surfOuter = lerp(38, 295, waterSpread);
  const surfInner = lerp(22, 155, waterSpread);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 1.06, panY: 10 },
      { frame: dropImpact + 10, zoom: 1.02, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 0.98, panY: -8, easing: 'easeInOut' as const },
    ],
    [dropImpact, duration]
  );

  const cameraImpacts = useMemo(
    () => [{ frame: dropImpact, intensity: 0.42, duration: 10 }],
    [dropImpact]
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

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        impacts={cameraImpacts}
        handheld={0.22}
        handheldSeed={707}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* مقطع شیشه + چاله آب در حال گسترش + خطوط میدان کشیده‌شده به سلول‌های کناری */}
            <KurzgesagtGlassCrossSection
              glassY={glassY}
              pullX={540}
              pullY={glassY - 68}
              pullIntensity={clamp(touchSpring, 0, 1)}
              waterSpread={waterSpread}
              blocked={false}
              showWaterPuddle
            />

            {/* دست و انگشت خیس در حال تماس با آب */}
            <KurzgesagtHand
              tipX={540}
              tipY={fingerTipY}
              angle={90}
              scale={1.05}
              wetness={1}
              pressSquish={clamp(touchSpring, 0, 1) * 0.7}
            />

            {/* کاراکترهای بامزه H2O که همراه موج آب به چپ و راست پخش می‌شوند */}
            {waterSpread > 0.04 ? (
              <g opacity={clamp(waterSpread * 2.2, 0, 1)}>
                <IonBuddy
                  x={540 - surfOuter}
                  y={glassY - 48}
                  kind="h2o"
                  mood="surprised"
                  radius={26}
                  blinkOffset={4}
                  rotation={-12}
                />
                <IonBuddy
                  x={540 + surfOuter}
                  y={glassY - 48}
                  kind="h2o"
                  mood="surprised"
                  radius={26}
                  blinkOffset={22}
                  rotation={12}
                />
                <IonBuddy
                  x={540 - surfInner}
                  y={glassY - 38}
                  kind="plus"
                  mood="excited"
                  radius={22}
                  blinkOffset={40}
                  showChargeBadge={false}
                />
                <IonBuddy
                  x={540 + surfInner}
                  y={glassY - 38}
                  kind="plus"
                  mood="excited"
                  radius={22}
                  blinkOffset={56}
                  showChargeBadge={false}
                />
              </g>
            ) : null}

            {/* فلش‌های مرجانی فلت نشان‌دهنده گسترش جانبی اختلال میدان */}
            {waterSpread > 0.12 ? (
              <g opacity={clamp((waterSpread - 0.12) * 1.5, 0, 1)}>
                <line
                  x1={540 - 70}
                  y1={glassY - 122}
                  x2={540 - arrowSpan}
                  y2={glassY - 122}
                  stroke={KURZGESAGT_COLORS.coral}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${(540 - arrowSpan + 24).toFixed(1)} ${glassY - 142} L ${(
                    540 - arrowSpan
                  ).toFixed(1)} ${glassY - 122} L ${(540 - arrowSpan + 24).toFixed(1)} ${
                    glassY - 102
                  }`}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.coral}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <line
                  x1={540 + 70}
                  y1={glassY - 122}
                  x2={540 + arrowSpan}
                  y2={glassY - 122}
                  stroke={KURZGESAGT_COLORS.coral}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${(540 + arrowSpan - 24).toFixed(1)} ${glassY - 142} L ${(
                    540 + arrowSpan
                  ).toFixed(1)} ${glassY - 122} L ${(540 + arrowSpan - 24).toFixed(1)} ${
                    glassY - 102
                  }`}
                  fill="none"
                  stroke={KURZGESAGT_COLORS.coral}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ) : null}

            {/* برچسب اشاره‌گر مستقیم متصل به لبه پخش آب روی شیشه */}
            <KurzgesagtPointerTag
              anchorX={768}
              anchorY={glassY - 36}
              labelX={928}
              labelY={915}
              align="right"
              width={296}
              title="گسترش میدان در آب"
              subtitle="درگیر شدن سلول‌های کناری"
              accentColor={KURZGESAGT_COLORS.textCoral}
              startFrame={spreadWide - 4}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={dropImpact}
          x={540}
          y={glassY - 20}
          maxRadius={460}
          durationInFrames={24}
          color={KURZGESAGT_COLORS.turquoise}
        />
        <LightShockwave
          triggerFrame={spreadWide}
          x={540}
          y={glassY - 20}
          maxRadius={620}
          durationInFrames={26}
          color={KURZGESAGT_COLORS.coral}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'آب روی شیشه *پخش* می‌شه'}
        eyebrow="تداخل رسانا"
        subtitle="تغییر میدان به سلول‌های کناری کشیده می‌شه"
        compactText="تداخل رسانا · پخش آب روی شیشه"
        startFrame={4}
        dockFrame={82}
        staggerFrames={3}
        fontSize={62}
        accentColor={KURZGESAGT_COLORS.textCoral}
      />
    </AbsoluteFill>
  );
};
