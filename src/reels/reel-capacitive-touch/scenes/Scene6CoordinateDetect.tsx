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
import { ChipMascot } from '../props/KurzgesagtCharacters';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene6CoordinateDetect: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene6CoordinateDetect.duration;
  const { signalArrive, coordLock } = SCENE_OFFSETS.scene6;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const boardPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const sigP = progressInRange(frame, 2, signalArrive + 4);
  const lockSpring = spring({
    frame: Math.max(0, frame - coordLock),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const lockP = clamp(lockSpring, 0, 1);

  // نقطه قفل مختصات روی ماتریس بالایی
  const lockColX = 604;
  const lockRowY = 661;

  // مسیر سیگنال از نقطه قفل تا تراشه پایین
  const pulseX = sigP < 0.45 ? lockColX : lerp(lockColX, 540, (sigP - 0.45) / 0.55);
  const pulseY =
    sigP < 0.45
      ? lerp(lockRowY, 905, sigP / 0.45)
      : lerp(905, 1055, (sigP - 0.45) / 0.55);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: -8 },
      { frame: coordLock, zoom: 1.04, panY: 6, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.06, panY: 10, easing: 'easeInOut' as const },
    ],
    [coordLock, duration]
  );

  const cameraImpacts = useMemo(
    () => [{ frame: coordLock, intensity: 0.52, duration: 12 }],
    [coordLock]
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

  const gridCols = [348, 412, 476, 540, 604, 668, 732];
  const gridRows = [555, 608, 661, 714, 767];

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        impacts={cameraImpacts}
        handheld={0.18}
        handheldSeed={606}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* ۱. صفحه ماتریس مختصات (X, Y) در نیمه بالا */}
            <g
              transform={`translate(540 660) scale(${clamp(boardPop, 0.01, 1.04).toFixed(
                3
              )}) translate(-540 -660)`}
            >
              <rect
                x={276}
                y={525}
                width={528}
                height={292}
                rx={34}
                fill={KURZGESAGT_COLORS.phoneBodyDark}
              />
              <rect
                x={276}
                y={515}
                width={528}
                height={290}
                rx={34}
                fill={KURZGESAGT_COLORS.phoneBody}
                stroke={lockP > 0.3 ? KURZGESAGT_COLORS.mint : KURZGESAGT_COLORS.turquoise}
                strokeWidth={6}
              />

              {/* خطوط عمودی (X) و افقی (Y) ماتریس */}
              {gridCols.map((cx, i) => {
                const isTarget = cx === lockColX;
                return (
                  <line
                    key={`col-${i}`}
                    x1={cx}
                    y1={542}
                    x2={cx}
                    y2={780}
                    stroke={isTarget ? KURZGESAGT_COLORS.mint : KURZGESAGT_COLORS.turquoise}
                    strokeWidth={isTarget ? 6 : 3}
                    opacity={isTarget ? 0.95 : 0.35}
                    strokeLinecap="round"
                  />
                );
              })}
              {gridRows.map((ry, i) => {
                const isTarget = ry === lockRowY;
                return (
                  <line
                    key={`row-${i}`}
                    x1={314}
                    y1={ry}
                    x2={766}
                    y2={ry}
                    stroke={isTarget ? KURZGESAGT_COLORS.mint : KURZGESAGT_COLORS.gold}
                    strokeWidth={isTarget ? 6 : 3}
                    opacity={isTarget ? 0.95 : 0.32}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* هدف قفل‌شده دقیق روی تقاطع (X, Y) */}
              <g transform={`translate(${lockColX} ${lockRowY})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={lerp(52, 34, lockP)}
                  fill={withAlpha(KURZGESAGT_COLORS.mint, 0.24)}
                  stroke={KURZGESAGT_COLORS.mint}
                  strokeWidth={6}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={11}
                  fill={KURZGESAGT_COLORS.mint}
                  stroke="#FFFFFF"
                  strokeWidth={4}
                />
              </g>
            </g>

            {/* ۲. مسیرهای طلایی برد از ماتریس به سمت کاراکتر تراشه */}
            <g>
              <path
                d={`M ${lockColX} 805 L ${lockColX} 905 L 540 960 L 540 1045`}
                fill="none"
                stroke={KURZGESAGT_COLORS.gold}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.45}
              />
              <path
                d={`M ${lockColX} 805 L ${lockColX} 905 L 540 960 L 540 1045`}
                fill="none"
                stroke={KURZGESAGT_COLORS.mint}
                strokeWidth={6}
                strokeDasharray="18 14"
                strokeDashoffset={-(frame * 6)}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={clamp(sigP * 1.4, 0, 1)}
              />
              {/* پالس سیگنال در حال دویدن به سمت تراشه */}
              {sigP > 0.02 && sigP < 0.98 ? (
                <g>
                  <circle
                    cx={pulseX}
                    cy={pulseY}
                    r={24}
                    fill={withAlpha(KURZGESAGT_COLORS.mint, 0.35)}
                  />
                  <circle
                    cx={pulseX}
                    cy={pulseY}
                    r={11}
                    fill="#FFFFFF"
                    stroke={KURZGESAGT_COLORS.mint}
                    strokeWidth={4}
                  />
                </g>
              ) : null}
            </g>

            {/* ۳. کاراکتر بامزه تراشه کنترلر با فضای باز و خوانا */}
            <ChipMascot
              x={540}
              y={1160}
              scale={1.12}
              mood={lockP > 0.35 ? 'happy' : 'scan'}
              signalEnergy={sigP}
              badgeLabel={lockP > 0.45 ? '✓ (X,Y)' : undefined}
            />

            {/* برچسب اشاره‌گر مستقیم متصل به تراشه قفل‌کننده مختصات */}
            <KurzgesagtPointerTag
              anchorX={540}
              anchorY={1292}
              labelX={540}
              labelY={1408}
              align="center"
              width={345}
              title="قفل دقیق (X, Y)"
              subtitle="ثبت میلی‌متری نقطه لمس"
              accentColor={KURZGESAGT_COLORS.textMint}
              startFrame={Math.max(4, coordLock - 2)}
              persianDigits={false}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={coordLock}
          x={540}
          y={1160}
          maxRadius={420}
          durationInFrames={20}
          color={KURZGESAGT_COLORS.mint}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'قفل دقیق *مختصات* در تراشه'}
        eyebrow="پردازش فوری"
        compactText="پردازش فوری · قفل مختصات"
        startFrame={2}
        dockFrame={56}
        staggerFrames={2}
        fontSize={60}
        accentColor={KURZGESAGT_COLORS.textMint}
      />
    </AbsoluteFill>
  );
};
