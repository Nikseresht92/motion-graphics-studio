import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  DepthLayer,
  LightShockwave,
  MOTION_SPRINGS,
  clamp,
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
import { KurzgesagtIsometricLayers } from '../props/KurzgesagtProps';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene3HiddenGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene3HiddenGrid.duration;
  const { peelOpen, fieldPulse } = SCENE_OFFSETS.scene3;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const entryPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  // باز شدن نرم و فنری ۳ لایه گوشی (شیشه، شبکه خازنی، برد)
  const peelSpring = spring({
    frame: Math.max(0, frame - peelOpen + 8),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const peelP = clamp(peelSpring, 0, 1);
  const pulseP = progressInRange(frame, fieldPulse - 6, fieldPulse + 22);

  const floatY = Math.sin(frame * 0.06) * 8;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: 20 },
      { frame: peelOpen + 24, zoom: 1.04, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.09, panY: -10, easing: 'easeInOut' as const },
    ],
    [peelOpen, duration]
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
        handheld={0.2}
        handheldSeed={303}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* گوشی لایه‌باز ایزومتریک متمایل به چپ برای فضای باز برچسب‌های اشاره‌گر سمت راست */}
            <KurzgesagtIsometricLayers
              x={400}
              y={1055 + floatY}
              scale={1.04 * clamp(entryPop, 0.01, 1.04)}
              peelProgress={peelP}
              fieldPulse={pulseP}
            />

            {/* موج میدان فعال زیر شبکه */}
            <ellipse
              cx={400}
              cy={1425}
              rx={240}
              ry={18}
              fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14 + pulseP * 0.14)}
            />

            {/* برچسب‌های اشاره‌گر یکپارچه نیمه‌شفاف متصل به هر ۳ لایه گوشی (داخل حاشیه امن راست < ۹۶۴) */}
            <KurzgesagtPointerTag
              anchorX={626}
              anchorY={872 + floatY}
              labelX={934}
              labelY={846 + floatY}
              align="right"
              width={210}
              title="شیشه محافظ"
              accentColor={KURZGESAGT_COLORS.glassEdge}
              startFrame={peelOpen + 6}
              dashed
            />
            <KurzgesagtPointerTag
              anchorX={636}
              anchorY={1055 + floatY}
              labelX={934}
              labelY={1055 + floatY}
              align="right"
              width={216}
              title="شبکه خازنی"
              subtitle="میدان الکتریکی فعال"
              accentColor={KURZGESAGT_COLORS.textCyan}
              startFrame={peelOpen + 16}
            />
            <KurzgesagtPointerTag
              anchorX={630}
              anchorY={1242 + floatY}
              labelX={934}
              labelY={1268 + floatY}
              align="right"
              width={210}
              title="برد کنترلر"
              accentColor={KURZGESAGT_COLORS.textGold}
              startFrame={peelOpen + 26}
              dashed
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={fieldPulse}
          x={400}
          y={1055}
          maxRadius={480}
          durationInFrames={26}
          color={KURZGESAGT_COLORS.turquoise}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'*شبکه نامرئی* زیر شیشه'}
        eyebrow="ماتریس خازنی"
        subtitle="میدان الکتریکی منتظر کوچک‌ترین تغییر"
        compactText="ماتریس خازنی · شبکه نامرئی زیر شیشه"
        startFrame={4}
        dockFrame={86}
        staggerFrames={3}
        fontSize={62}
        accentColor={KURZGESAGT_COLORS.textCyan}
      />
    </AbsoluteFill>
  );
};
