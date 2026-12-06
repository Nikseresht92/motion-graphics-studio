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
import { KurzgesagtTitleBanner } from '../props/KurzgesagtTypography';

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
  const labelOpacity = progressInRange(frame, peelOpen + 10, peelOpen + 26);

  const floatY = Math.sin(frame * 0.06) * 8;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: 22 },
      { frame: peelOpen + 24, zoom: 1.04, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.1, panY: -12, easing: 'easeInOut' as const },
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
            {/* گوشی لایه‌باز ایزومتریک متمایل به چپ برای فاصله امن کامل برچسب‌های سمت راست از آیکون‌های اینستاگرام */}
            <KurzgesagtIsometricLayers
              x={415}
              y={1060 + floatY}
              scale={1.0 * clamp(entryPop, 0.01, 1.04)}
              peelProgress={peelP}
              fieldPulse={pulseP}
            />

            {/* برچسب‌های فلت کادردار و پرکنتراست هر لایه کاملاً داخل حاشیه امن اینستاگرام */}
            {labelOpacity > 0.04 ? (
              <g opacity={labelOpacity} fontFamily="Vazirmatn, sans-serif">
                {/* برچسب لایه شیشه */}
                <g transform={`translate(812 ${(880 + floatY).toFixed(1)})`}>
                  <line
                    x1={-158}
                    y1={0}
                    x2={-103}
                    y2={0}
                    stroke={KURZGESAGT_COLORS.glassEdge}
                    strokeWidth={3.5}
                    strokeDasharray="6 6"
                  />
                  <circle cx={-158} cy={0} r={7} fill={KURZGESAGT_COLORS.glassEdge} />
                  <rect
                    x={-103}
                    y={-28}
                    width={206}
                    height={56}
                    rx={18}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.glassEdge}
                    strokeWidth={3}
                  />
                  <text
                    x={0}
                    y={9}
                    fill={KURZGESAGT_COLORS.textPrimary}
                    fontSize={25}
                    fontWeight={800}
                    textAnchor="middle"
                  >
                    شیشه محافظ
                  </text>
                </g>

                {/* برچسب شبکه خازنی */}
                <g transform={`translate(812 ${(1055 + floatY).toFixed(1)})`}>
                  <line
                    x1={-148}
                    y1={0}
                    x2={-103}
                    y2={0}
                    stroke={KURZGESAGT_COLORS.textCyan}
                    strokeWidth={4}
                  />
                  <circle cx={-148} cy={0} r={8} fill={KURZGESAGT_COLORS.textCyan} />
                  <rect
                    x={-103}
                    y={-30}
                    width={206}
                    height={60}
                    rx={18}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.textCyan}
                    strokeWidth={3.5}
                  />
                  <text
                    x={0}
                    y={10}
                    fill={KURZGESAGT_COLORS.textCyan}
                    fontSize={27}
                    fontWeight={900}
                    textAnchor="middle"
                  >
                    شبکه خازنی
                  </text>
                </g>

                {/* برچسب برد و تراشه */}
                <g transform={`translate(812 ${(1235 + floatY).toFixed(1)})`}>
                  <line
                    x1={-154}
                    y1={0}
                    x2={-103}
                    y2={0}
                    stroke={KURZGESAGT_COLORS.textGold}
                    strokeWidth={3.5}
                    strokeDasharray="6 6"
                  />
                  <circle cx={-154} cy={0} r={7} fill={KURZGESAGT_COLORS.textGold} />
                  <rect
                    x={-103}
                    y={-28}
                    width={206}
                    height={56}
                    rx={18}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.textGold}
                    strokeWidth={3}
                  />
                  <text
                    x={0}
                    y={9}
                    fill={KURZGESAGT_COLORS.textGold}
                    fontSize={25}
                    fontWeight={800}
                    textAnchor="middle"
                  >
                    برد کنترلر
                  </text>
                </g>

                {/* موج میدان فعال زیر شبکه */}
                <ellipse
                  cx={415}
                  cy={1415}
                  rx={230}
                  ry={18}
                  fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14 + pulseP * 0.12)}
                />
              </g>
            ) : null}
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={fieldPulse}
          x={415}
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
        startFrame={4}
        staggerFrames={3}
        fontSize={60}
        accentColor={KURZGESAGT_COLORS.textCyan}
      />
    </AbsoluteFill>
  );
};
