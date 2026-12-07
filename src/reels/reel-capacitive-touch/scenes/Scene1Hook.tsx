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
} from '../../../engine';
import {
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import {
  KurzgesagtHand,
  KurzgesagtPhoneAngled,
  PhoneRipple,
} from '../props/KurzgesagtProps';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene1Hook.duration;
  const { wetTouch, glitchBurst } = SCENE_OFFSETS.scene1;

  const env = sceneEnvelope(frame, duration, 0, SCENE_OVERLAP_FRAMES);

  // ورود فنری گوشی فلت در مرکز-راست صحنه
  const phonePop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  // حرکت دست خیس از سمت چپ به‌سمت صفحه گوشی و تماس دقیق در لحظه wetTouch
  const approachSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });
  const touchImpact = progressInRange(frame, wetTouch - 4, wetTouch + 6);
  const glitchP = progressInRange(frame, glitchBurst - 4, glitchBurst + 18);

  const tipX = lerp(40, 560, clamp(approachSpring, 0, 1)) + Math.sin(frame * 0.25) * 3;
  const tipY = lerp(960, 1020, clamp(approachSpring, 0, 1)) + Math.cos(frame * 0.2) * 3;

  // پاشش چند قطره آب وکتور در لحظه برخورد انگشت با شیشه
  const splashT = progressInRange(frame, wetTouch - 2, wetTouch + 24);
  const splashDrops = [
    { dx: -44, dy: -84, r: 10 },
    { dx: 58, dy: -96, r: 8.5 },
    { dx: 82, dy: -22, r: 9.5 },
    { dx: 64, dy: 72, r: 7.5 },
    { dx: -26, dy: 88, r: 8 },
  ];

  // حلقه‌های لمس پرشی و نامنظم روی صفحه گوشی
  const tick = Math.floor(frame / 11);
  const ripples = useMemo<PhoneRipple[]>(() => {
    const list: PhoneRipple[] = [
      {
        id: 'h-1',
        rx: -36 + Math.sin(tick * 1.9) * 18,
        ry: -16 + Math.cos(tick * 1.4) * 18,
        variant: glitchP > 0.3 ? 'error' : 'primary',
        phase: 0.05,
        intensity: clamp(touchImpact, 0, 1),
      },
    ];
    if (frame >= wetTouch + 8) {
      list.push({
        id: 'h-2',
        rx: 74 + Math.cos(tick * 2.1) * 26,
        ry: -130 + Math.sin(tick * 1.7) * 30,
        variant: 'ghost',
        phase: 0.35,
        intensity: clamp(progressInRange(frame, wetTouch + 8, wetTouch + 20), 0, 1),
      });
    }
    if (frame >= glitchBurst) {
      list.push(
        {
          id: 'h-3',
          rx: -78 + Math.sin(tick * 2.3) * 32,
          ry: 145 + Math.cos(tick * 1.6) * 28,
          variant: 'error',
          phase: 0.68,
          intensity: clamp(glitchP, 0, 1),
        },
        {
          id: 'h-4',
          rx: 68 + Math.cos(tick * 1.5) * 30,
          ry: 98 + Math.sin(tick * 2.2) * 32,
          variant: 'ghost',
          phase: 0.85,
          intensity: clamp(glitchP, 0, 1),
        }
      );
    }
    return list;
  }, [frame, wetTouch, glitchBurst, touchImpact, glitchP, tick]);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: 16 },
      { frame: wetTouch, zoom: 1.03, panY: 0, easing: 'easeOut' as const },
      { frame: glitchBurst + 16, zoom: 1.08, panY: -10, easing: 'easeInOut' as const },
      { frame: duration, zoom: 1.05, panY: -6 },
    ],
    [wetTouch, glitchBurst, duration]
  );

  const cameraImpacts = useMemo(
    () => [
      { frame: wetTouch, intensity: 0.45, duration: 10 },
      { frame: glitchBurst, intensity: 0.68, duration: 14 },
    ],
    [wetTouch, glitchBurst]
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
        handheldSeed={101}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* گوشی فلت زاویه‌دار سبک Kurzgesagt */}
            <KurzgesagtPhoneAngled
              x={645}
              y={1075}
              scale={1.04 * clamp(phonePop, 0.01, 1.06)}
              rotation={11}
              glitchIntensity={glitchP}
              ripples={ripples}
            />

            {/* پاشش قطره‌های آب وکتور در لحظه برخورد */}
            {splashT > 0.02 && splashT < 0.98 ? (
              <g opacity={1 - splashT}>
                {splashDrops.map((d, i) => (
                  <g key={`splash-${i}`}>
                    <circle
                      cx={565 + d.dx * splashT * 1.45}
                      cy={1020 + d.dy * splashT * 1.45 + splashT * splashT * 42}
                      r={d.r * (1 - splashT * 0.4)}
                      fill={KURZGESAGT_COLORS.turquoise}
                    />
                    <circle
                      cx={562 + d.dx * splashT * 1.45}
                      cy={1017 + d.dy * splashT * 1.45 + splashT * splashT * 42}
                      r={d.r * 0.32}
                      fill="#FFFFFF"
                    />
                  </g>
                ))}
              </g>
            ) : null}

            {/* دست و انگشت خیس وکتور فلت متحرک */}
            <KurzgesagtHand
              tipX={tipX}
              tipY={tipY}
              angle={12}
              scale={1.08}
              wetness={1}
              pressSquish={touchImpact * (1 - Math.abs(Math.sin(frame * 0.2)) * 0.3)}
            />

            {/* برچسب اشاره‌گر مستقیم روی صفحه قاطی‌کرده در لحظه پرش لمس‌ها */}
            <KurzgesagtPointerTag
              anchorX={575}
              anchorY={1185}
              labelX={102}
              labelY={1355}
              align="left"
              width={298}
              title="لمس‌های پرشی!"
              subtitle="تداخل قطره آب با صفحه"
              accentColor={KURZGESAGT_COLORS.textCoral}
              startFrame={glitchBurst + 4}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={wetTouch}
          x={575}
          y={1020}
          maxRadius={380}
          durationInFrames={20}
          color={KURZGESAGT_COLORS.turquoise}
        />
        <LightShockwave
          triggerFrame={glitchBurst}
          x={645}
          y={1075}
          maxRadius={500}
          durationInFrames={24}
          color={KURZGESAGT_COLORS.coral}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'چرا با *انگشت خیس*\nتاچ گوشی قاطی می‌کنه؟'}
        eyebrow="سوال علمی"
        compactText="سوال علمی · تداخل انگشت خیس با تاچ"
        startFrame={2}
        dockFrame={76}
        staggerFrames={3}
        fontSize={62}
        accentColor={KURZGESAGT_COLORS.textCyan}
      />
    </AbsoluteFill>
  );
};
