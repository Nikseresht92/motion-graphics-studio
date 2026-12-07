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
  KurzgesagtMechanicalGauge,
} from '../props/KurzgesagtProps';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene2Misconception: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene2Misconception.duration;
  const { pressDown, crossOut } = SCENE_OFFSETS.scene2;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // ورود فنری سازوکار دکمه و فشارسنج
  const entryPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  // فشرده شدن دکمه مکانیکی و بازگشت جزئی پس از ضربدر
  const pressP = progressInRange(frame, pressDown - 10, pressDown + 8);
  const releaseP = progressInRange(frame, crossOut - 4, crossOut + 12);
  const effectivePress = clamp(pressP - releaseP * 0.45, 0, 1);

  const crossSpring = spring({
    frame: Math.max(0, frame - crossOut),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const crossP = clamp(crossSpring, 0, 1);

  // با حذف کادرهای مات، دست و دکمه فضای میانی بازتری در اختیار دارند
  const fingerTipY = lerp(690, 888, effectivePress) - releaseP * 82;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: 16 },
      { frame: pressDown, zoom: 1.03, panY: 4, easing: 'easeOut' as const },
      { frame: crossOut + 12, zoom: 1.06, panY: -4, easing: 'easeInOut' as const },
      { frame: duration, zoom: 1.04, panY: -4 },
    ],
    [pressDown, crossOut, duration]
  );

  const cameraImpacts = useMemo(
    () => [
      { frame: pressDown, intensity: 0.42, duration: 10 },
      { frame: crossOut, intensity: 0.75, duration: 14 },
    ],
    [pressDown, crossOut]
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
        handheld={0.2}
        handheldSeed={202}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* دست بالایی در حال فشار دادن دکمه مکانیکی */}
            <KurzgesagtHand
              tipX={540}
              tipY={fingerTipY}
              angle={90}
              scale={0.94}
              wetness={0}
              pressSquish={effectivePress}
            />

            {/* دکمه مکانیکی فنردار + فشارسنج عقربه‌دار + ضربدر کوبنده مرجانی */}
            <KurzgesagtMechanicalGauge
              x={540}
              y={995}
              scale={1.02 * clamp(entryPop, 0.01, 1.06)}
              pressAmount={effectivePress}
              crossOutProgress={crossP}
            />

            {/* برچسب اشاره‌گر مستقیم متصل به فشارسنج ردشده */}
            <KurzgesagtPointerTag
              anchorX={540}
              anchorY={1230}
              labelX={540}
              labelY={1390}
              align="center"
              width={365}
              title="فشار = بی‌تأثیر"
              subtitle="صفحه لمسی به فشار دست واکنش نمی‌دهد"
              accentColor={KURZGESAGT_COLORS.textCoral}
              startFrame={Math.max(8, crossOut - 2)}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={crossOut}
          x={540}
          y={1040}
          maxRadius={500}
          durationInFrames={22}
          color={KURZGESAGT_COLORS.coral}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'نه *دکمه مکانیکی*،\nنه *فشارسنج*!'}
        eyebrow="باور اشتباه"
        compactText="باور اشتباه · بدون دکمه مکانیکی"
        startFrame={3}
        dockFrame={68}
        staggerFrames={3}
        fontSize={62}
        accentColor={KURZGESAGT_COLORS.textCoral}
      />
    </AbsoluteFill>
  );
};
