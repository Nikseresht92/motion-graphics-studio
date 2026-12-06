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
import { ChipMascot } from '../props/KurzgesagtCharacters';
import {
  KurzgesagtGlassCrossSection,
  KurzgesagtKnitGlove,
} from '../props/KurzgesagtProps';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

export const Scene9InsulatingGlove: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene9InsulatingGlove.duration;
  const { gloveDescend, barrierScan, zeroTouch } = SCENE_OFFSETS.scene9;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // پایین آمدن تپل و نرم دستکش بافتنی روی شیشه
  const descendSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 86, mass: 1.05 },
  });
  const descendP = clamp(descendSpring, 0, 1);

  const squishP = progressInRange(frame, gloveDescend - 12, gloveDescend + 8);
  const xrayP = progressInRange(frame, barrierScan - 20, barrierScan + 18);

  const glassY = 1045;
  const gloveBottomY = lerp(630, glassY - 2, descendP);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: -8 },
      { frame: gloveDescend + 14, zoom: 1.02, panY: 4, easing: 'easeOut' as const },
      { frame: barrierScan + 20, zoom: 1.06, panY: 10, easing: 'easeInOut' as const },
      { frame: duration, zoom: 1.04, panY: 8 },
    ],
    [gloveDescend, barrierScan, duration]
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
        handheldSeed={909}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            {/* مقطع شیشه با خطوط میدان الکتریکی کاملاً صاف و بی‌تغییر (blocked = true) */}
            <KurzgesagtGlassCrossSection
              glassY={glassY}
              pullX={540}
              pullY={glassY}
              pullIntensity={0}
              waterSpread={0}
              blocked
            />

            {/* دستکش بافتنی ضخیم زمستانی با پنجره X-Ray انگشت و یون‌های محبوس */}
            <KurzgesagtKnitGlove
              bottomX={540}
              bottomY={gloveBottomY}
              scale={0.92}
              squish={squishP * 0.85}
              showTrappedIons={xrayP}
            />

            {/* خط سد عایق طلایی در مرز تماس دستکش و شیشه */}
            {xrayP > 0.08 ? (
              <g opacity={xrayP} fontFamily="Vazirmatn, sans-serif">
                <line
                  x1={270}
                  y1={glassY - 8}
                  x2={810}
                  y2={glassY - 8}
                  stroke={KURZGESAGT_COLORS.gold}
                  strokeWidth={7}
                  strokeDasharray="18 14"
                  strokeDashoffset={-(frame * 2.2)}
                  strokeLinecap="round"
                />
                {/* برچسب کوتاه سد عایق با کادر فلت تیره و کنتراست طلایی */}
                <g transform={`translate(822 ${(glassY - 46).toFixed(1)})`}>
                  <rect
                    x={-88}
                    y={-28}
                    width={176}
                    height={56}
                    rx={18}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.textGold}
                    strokeWidth={3.5}
                  />
                  <text
                    x={0}
                    y={10}
                    textAnchor="middle"
                    fill={KURZGESAGT_COLORS.textGold}
                    fontSize={24}
                    fontWeight={900}
                  >
                    فاصله عایق
                  </text>
                </g>
              </g>
            ) : null}

            {/* تراشه کوچک آرام و بی‌خبر در گوشه پایین-چپ بدنه گوشی */}
            <ChipMascot
              x={205}
              y={glassY + 172}
              scale={0.46}
              mood="idle"
              signalEnergy={0}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={barrierScan}
          x={540}
          y={glassY - 12}
          maxRadius={420}
          durationInFrames={24}
          color={KURZGESAGT_COLORS.gold}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'دستکش *نارسانا*:\nسدِ فاصله، بدون کششِ بار'}
        eyebrow="عایق الکتریکی"
        startFrame={4}
        staggerFrames={3}
        fontSize={56}
        accentColor={KURZGESAGT_COLORS.textGold}
      />

      <KurzgesagtCalloutPlate
        value="بدون لمس"
        unit="میدان الکتریکی کاملاً دست‌نخورده می‌ماند"
        startFrame={Math.max(12, zeroTouch - 12)}
        accentColor={KURZGESAGT_COLORS.textCoral}
        valueSize={50}
      />
    </AbsoluteFill>
  );
};
