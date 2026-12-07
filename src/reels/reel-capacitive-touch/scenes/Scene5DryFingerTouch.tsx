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

export const Scene5DryFingerTouch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene5DryFingerTouch.duration;
  const { dryApproach, dryFieldPull } = SCENE_OFFSETS.scene5;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // پایین آمدن نرم انگشت خشک از بالای کادر به‌سمت سطح شیشه
  const descendSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 82, mass: 1 },
  });
  const approachP = clamp(descendSpring, 0, 1);

  const pullP = progressInRange(frame, dryFieldPull - 14, dryFieldPull + 24);
  const sparkScale = spring({
    frame: Math.max(0, frame - dryFieldPull),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const glassY = 1125;
  const fingerTipY = lerp(640, 1030, approachP) + Math.sin(frame * 0.1) * 4;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: -8 },
      { frame: dryApproach + 14, zoom: 1.02, panY: 0, easing: 'easeOut' as const },
      { frame: dryFieldPull + 22, zoom: 1.06, panY: 8, easing: 'easeInOut' as const },
      { frame: duration, zoom: 1.04, panY: 6 },
    ],
    [dryApproach, dryFieldPull, duration]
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
        handheld={0.18}
        handheldSeed={505}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* مقطع شیشه + الکترودهای خازنی + خطوط میدان الکتریکی کشسان */}
            <KurzgesagtGlassCrossSection
              glassY={glassY}
              pullX={540}
              pullY={fingerTipY + 8}
              pullIntensity={pullP}
              waterSpread={0}
              blocked={false}
            />

            {/* حلقه تمرکز نقطه‌ای دقیق هنگام کشش بار */}
            {pullP > 0.1 ? (
              <g
                transform={`translate(540 ${(fingerTipY + 42).toFixed(1)}) scale(${clamp(
                  sparkScale,
                  0.01,
                  1.1
                ).toFixed(3)})`}
                opacity={pullP}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={54}
                  fill={withAlpha(KURZGESAGT_COLORS.gold, 0.2)}
                  stroke={KURZGESAGT_COLORS.gold}
                  strokeWidth={5}
                  strokeDasharray="10 10"
                />
              </g>
            ) : null}

            {/* دست و انگشت خشک فلت که از بالا به شیشه نزدیک می‌شود */}
            <KurzgesagtHand
              tipX={540}
              tipY={fingerTipY}
              angle={90}
              scale={1.04}
              wetness={0}
              pressSquish={0}
            />

            {/* دو یون بامزه طلایی که در نوک انگشت خشک میدان را به سمت خود می‌کشند */}
            <IonBuddy
              x={522}
              y={fingerTipY - 46}
              kind="plus"
              mood={pullP > 0.3 ? 'excited' : 'happy'}
              radius={20}
              blinkOffset={8}
              showChargeBadge={false}
            />
            <IonBuddy
              x={560}
              y={fingerTipY - 68}
              kind="h2o"
              mood={pullP > 0.3 ? 'excited' : 'happy'}
              radius={17}
              blinkOffset={34}
              showChargeBadge={false}
            />

            {/* برچسب اشاره‌گر مستقیم به قوس تغییر میدان زیر نوک انگشت */}
            <KurzgesagtPointerTag
              anchorX={540}
              anchorY={fingerTipY + 46}
              labelX={928}
              labelY={925}
              align="right"
              width={278}
              title="ΔC · تغییر نقطه‌ای"
              subtitle="کشش دقیق در یک نقطه"
              accentColor={KURZGESAGT_COLORS.textGold}
              startFrame={Math.max(10, dryFieldPull - 6)}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={dryFieldPull}
          x={540}
          y={glassY - 20}
          maxRadius={420}
          durationInFrames={24}
          color={KURZGESAGT_COLORS.gold}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'انگشت خشک: *کشش دقیق* میدان'}
        eyebrow="لمس سالم"
        subtitle="فقط بارِ الکتریکیِ همان یک نقطه تغییر می‌کند"
        compactText="لمس سالم · کشش دقیق میدان"
        startFrame={4}
        dockFrame={82}
        staggerFrames={3}
        fontSize={60}
        accentColor={KURZGESAGT_COLORS.textGold}
      />
    </AbsoluteFill>
  );
};
