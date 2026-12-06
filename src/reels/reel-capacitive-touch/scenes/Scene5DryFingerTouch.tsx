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
  KurzgesagtCalloutPlate,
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

  const glassY = 1035;
  const fingerTipY = lerp(600, 948, approachP) + Math.sin(frame * 0.1) * 4;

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
                  r={52}
                  fill={withAlpha(KURZGESAGT_COLORS.gold, 0.2)}
                  stroke={KURZGESAGT_COLORS.gold}
                  strokeWidth={5}
                  strokeDasharray="10 10"
                />
                {/* علامت ΔC با کادر فلت تیره و کنتراست طلایی */}
                <g transform="translate(120 -14)">
                  <rect
                    x={-52}
                    y={-28}
                    width={104}
                    height={56}
                    rx={18}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.textGold}
                    strokeWidth={4}
                  />
                  <text
                    x={0}
                    y={10}
                    textAnchor="middle"
                    fill={KURZGESAGT_COLORS.textGold}
                    fontSize={28}
                    fontWeight={900}
                    fontFamily="Vazirmatn, sans-serif"
                  >
                    ΔC
                  </text>
                </g>
              </g>
            ) : null}

            {/* دست و انگشت خشک فلت که از بالا به شیشه نزدیک می‌شود */}
            <KurzgesagtHand
              tipX={540}
              tipY={fingerTipY}
              angle={90}
              scale={0.98}
              wetness={0}
              pressSquish={0}
            />

            {/* دو یون بامزه طلایی که در نوک انگشت خشک میدان را به سمت خود می‌کشند */}
            <IonBuddy
              x={522}
              y={fingerTipY - 44}
              kind="plus"
              mood={pullP > 0.3 ? 'excited' : 'happy'}
              radius={19}
              blinkOffset={8}
              showChargeBadge={false}
            />
            <IonBuddy
              x={558}
              y={fingerTipY - 64}
              kind="h2o"
              mood={pullP > 0.3 ? 'excited' : 'happy'}
              radius={16}
              blinkOffset={34}
              showChargeBadge={false}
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
        startFrame={4}
        staggerFrames={3}
        fontSize={58}
        accentColor={KURZGESAGT_COLORS.textGold}
      />

      <KurzgesagtCalloutPlate
        value="تغییر نقطه‌ای"
        unit="تمرکز دقیق میدان در زیر نوک انگشت"
        startFrame={Math.max(10, dryFieldPull - 6)}
        accentColor={KURZGESAGT_COLORS.textGold}
        valueSize={48}
      />
    </AbsoluteFill>
  );
};
