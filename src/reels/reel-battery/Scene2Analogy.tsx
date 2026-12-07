import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
} from '../../engine';
import { SCRIPT, TIMING, TYPOGRAPHY } from './constants';
import { KURZGESAGT_BATTERY_COLORS } from './kurzgesagtTheme';
import { BlueprintLabEnvironment } from './props/KurzgesagtBatteryEnvironments';
import {
  KurzgesagtBatteryCell,
  KurzgesagtBoltCore,
  KurzgesagtIonBuddy,
} from './props/KurzgesagtBatteryProps';
import { KurzgesagtParkingEngine } from './props/KurzgesagtParkingEngine';
import { KurzgesagtStandaloneCar } from './props/KurzgesagtParkingLot';
import {
  KurzgesagtBottomPlate,
  KurzgesagtTitleBanner,
} from './props/KurzgesagtTypography';

const MORPH_START = 210;
const PARKING_SEQ_START = 235;
const POWER_CARD_FRAME = 330;
const DURATION = TIMING.scene2Analogy.duration;

const CrossedMythBadge: React.FC<{
  x: number;
  y: number;
  label: string;
  enterFrame: number;
  strikeFrame: number;
}> = ({ x, y, label, enterFrame, strikeFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: MOTION_SPRINGS.pop,
  });
  const strikeP = interpolate(frame, [strikeFrame, strikeFrame + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  if (frame < enterFrame) return null;

  return (
    <g
      transform={`translate(${x} ${y}) scale(${clamp(pop, 0, 1).toFixed(3)})`}
      opacity={clamp(pop * 1.5, 0, 1)}
    >
      <rect
        x={-136}
        y={-32}
        width={272}
        height={68}
        rx={20}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        transform="translate(0 7)"
      />
      <rect
        x={-136}
        y={-32}
        width={272}
        height={68}
        rx={20}
        fill={KURZGESAGT_BATTERY_COLORS.plateBg}
        stroke={
          strikeP > 0.2
            ? KURZGESAGT_BATTERY_COLORS.heatRed
            : KURZGESAGT_BATTERY_COLORS.violetLight
        }
        strokeWidth={3.5}
      />
      <text
        x={0}
        y={11}
        textAnchor="middle"
        fill={
          strikeP > 0.4
            ? '#9AA6D1'
            : KURZGESAGT_BATTERY_COLORS.textPrimary
        }
        fontSize={30}
        fontWeight={900}
        fontFamily="Vazirmatn, sans-serif"
      >
        {label}
      </text>
      {/* خط قرمز ضربدر مورب روی باور اشتباه */}
      {strikeP > 0.01 ? (
        <line
          x1={116}
          y1={-16}
          x2={lerp(116, -116, strikeP)}
          y2={lerp(-16, 20, strikeP)}
          stroke={KURZGESAGT_BATTERY_COLORS.heatRed}
          strokeWidth={8}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
};

export const Scene2Analogy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envOpacity = sceneEnvelope(frame, DURATION, 10, 14);

  const batteryMorphOut = interpolate(
    frame,
    [MORPH_START, MORPH_START + 22],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    }
  );

  const batteryScale = interpolate(
    frame,
    [MORPH_START, MORPH_START + 22],
    [1.12, 1.38],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const parkingPop = spring({
    frame: Math.max(0, frame - (MORPH_START + 8)),
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const parkingScale = lerp(0.8, 1, clamp(parkingPop, 0, 1));
  const parkingOpacity = clamp(parkingPop * 1.8, 0, 1);
  const morphProgress = clamp((frame - MORPH_START) / 28, 0, 1);

  const showParking = frame >= MORPH_START + 6;
  const carFloat = Math.sin((frame - POWER_CARD_FRAME) * 0.14) * 5;

  return (
    <AbsoluteFill style={{ opacity: envOpacity }}>
      {/* بنر تیتر بالا */}
      <KurzgesagtTitleBanner
        eyebrow={SCRIPT.analogyTitle}
        text="*باتری گوشی* = یک *پارکینگ بزرگ*"
        accentColor={
          frame >= MORPH_START
            ? KURZGESAGT_BATTERY_COLORS.textMint
            : KURZGESAGT_BATTERY_COLORS.textGold
        }
        fontSize={48}
        startFrame={3}
      />

      <CameraRig
        keyframes={[
          { frame: 0, zoom: 0.98, panX: 0, panY: 8 },
          { frame: 40, zoom: 1.0, panX: 0, panY: 0 },
          { frame: MORPH_START, zoom: 1.05, panX: 0, panY: -6 },
          { frame: MORPH_START + 30, zoom: 1.0, panX: 0, panY: 0 },
          { frame: DURATION, zoom: 1.02, panX: 0, panY: -8 },
        ]}
        impacts={[{ frame: MORPH_START + 10, intensity: 10, duration: 14 }]}
        handheld={0.18}
        handheldSeed={22}
      >
        <AbsoluteFill>
          {/* لایه محیط کیهانی و فاز الف (باتری + باورهای خط‌خورده) */}
          <svg
            viewBox="0 0 1080 1920"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          >
            <BlueprintLabEnvironment morphProgress={morphProgress} />

            {batteryMorphOut > 0.01 ? (
              <g opacity={batteryMorphOut}>
                <CrossedMythBadge
                  x={354}
                  y={612}
                  label="خرابی شارژر"
                  enterFrame={10}
                  strikeFrame={55}
                />
                <CrossedMythBadge
                  x={678}
                  y={612}
                  label="مشکل باتری"
                  enterFrame={45}
                  strikeFrame={105}
                />

                <KurzgesagtBatteryCell
                  x={516}
                  y={945}
                  scale={batteryScale}
                  percentage={54}
                  mode="fast"
                  showThresholdLine={false}
                  showLightning
                  showPercentageText={false}
                />

                <KurzgesagtIonBuddy
                  x={262}
                  y={900}
                  scale={0.95}
                  mood="confused"
                />
                <KurzgesagtIonBuddy
                  x={772}
                  y={960}
                  scale={0.92}
                  mood="happy"
                  color={KURZGESAGT_BATTERY_COLORS.gold}
                />
              </g>
            ) : null}
          </svg>

          {/* لایه ب: نقشه پارکینگ اتمی نئونی با ورود ۳ ماشین نمونه */}
          {showParking ? (
            <div
              style={{
                position: 'absolute',
                top: 505,
                left: 68,
                right: 120,
                height: 675,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: parkingOpacity,
                transform: `scale(${parkingScale.toFixed(4)})`,
              }}
            >
              <Sequence from={PARKING_SEQ_START} layout="none">
                <KurzgesagtParkingEngine
                  mode="preview"
                  width={635}
                  showBatteryCap
                  showLiveHeader={false}
                  customHeaderLabel="پارکینگ داخل باتری"
                />
              </Sequence>
            </div>
          ) : null}
        </AbsoluteFill>
      </CameraRig>

      {/* کارت معادله پایین: برق = ماشین‌ها */}
      <KurzgesagtBottomPlate
        accentColor={KURZGESAGT_BATTERY_COLORS.textGold}
        startFrame={POWER_CARD_FRAME}
        padding="20px 28px"
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            direction: 'rtl',
            fontFamily: TYPOGRAPHY.fontFamily,
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: KURZGESAGT_BATTERY_COLORS.textGold,
                lineHeight: 1.28,
              }}
            >
              {SCRIPT.analogyPowerLabel}
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: KURZGESAGT_BATTERY_COLORS.textSecondary,
                lineHeight: 1.42,
              }}
            >
              ماشین‌هایی که میان تا توی جایگاه‌ها پارک کنن
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              direction: 'ltr',
              flexShrink: 0,
            }}
          >
            <svg width={94} height={94} viewBox="-62 -62 124 124">
              <KurzgesagtBoltCore scale={0.96} />
            </svg>
            <span
              style={{
                fontSize: 44,
                fontWeight: 900,
                color: KURZGESAGT_BATTERY_COLORS.textPrimary,
              }}
            >
              =
            </span>
            <div style={{ transform: `translateY(${carFloat.toFixed(1)}px)` }}>
              <KurzgesagtStandaloneCar
                width={84}
                color={KURZGESAGT_BATTERY_COLORS.cyan}
                angle={-12}
                headlightsOn
                showBolt
              />
            </div>
          </div>
        </div>
      </KurzgesagtBottomPlate>
    </AbsoluteFill>
  );
};