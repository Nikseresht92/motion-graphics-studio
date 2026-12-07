import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
  smoothstep,
} from '../../../engine';
import {
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import {
  BatteryMascot,
  ElectronBuddy,
} from '../props/KurzgesagtCharacters';
import {
  BlueprintLabEnvironment,
  KurzgesagtSharedDefs,
  ThermalChamberEnvironment,
} from '../props/KurzgesagtEnvironments';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtSvgBadge,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';
import {
  KurzgesagtCopperCoil,
  KurzgesagtMagSafeRing,
  KurzgesagtMagneticField,
} from '../props/KurzgesagtWirelessProps';

const fullSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * پلان ۱۲، ۱۳ و ۱۴الف (0:43 تا 1:00):
 * - پلان ۱۲ (0:43 – 0:47.8): اتاقک نارنجی غروبی انحراف — لغزش میلی‌متری حلقه بالا و کج شدن میدان
 * - پلان ۱۳ (0:47.8 – 0:52.2): دوربین حرارتی قرمز-نارنجی با دماسنج جوشان و عرق‌ریختن باتری (۹۵٪ -> ۴۲٪)
 * - پلان ۱۴الف (0:52.2 – 1:00.0): آزمایشگاه نقشه مگ‌سیف با ۱۸ آهن‌ربا -> قفل ناگهانی و جهش بازدهی به ۹۸٪!
 */
export const Scene5MisalignMagSafe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_WINDOWS.scene5MisalignMagSafe.duration;
  const { driftStart, heatPeak, magsafeReveal, snapLock } =
    SCENE_OFFSETS.scene5;

  const beat13Cut = heatPeak - 10;
  const beat14Cut = magsafeReveal - 4;
  const activeBeat =
    frame < beat13Cut ? 12 : frame < beat14Cut ? 13 : 14;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );
  const beat12Enter = spring({ frame, fps, config: MOTION_SPRINGS.pop });
  const beat13Enter =
    frame >= beat13Cut
      ? spring({ frame: frame - beat13Cut, fps, config: MOTION_SPRINGS.pop })
      : 0;
  const beat14Enter =
    frame >= beat14Cut
      ? spring({ frame: frame - beat14Cut, fps, config: MOTION_SPRINGS.pop })
      : 0;

  // انحراف حلقه بالا از مرکز در پلان ۱۲ و ۱۳
  const driftOut = smoothstep(0, 1, clamp((frame - driftStart) / 40, 0, 1));

  // آشکار شدن ۱۸ آهن‌ربای مگ‌سیف و قفل شدن ناگهانی در پلان ۱۴الف
  const magRevealP = smoothstep(0, 1, clamp((frame - beat14Cut) / 36, 0, 1));
  const snapSpring =
    frame >= snapLock
      ? spring({
          frame: frame - snapLock,
          fps,
          config: { damping: 12, stiffness: 190, mass: 0.9 },
        })
      : 0;
  const snapP = clamp(snapSpring, 0, 1);

  const misalignment = clamp(driftOut * (1 - snapP), 0, 1);
  const heatLevel =
    activeBeat === 13
      ? 1
      : activeBeat === 12
        ? clamp(driftOut * 0.75, 0, 0.75)
        : clamp((1 - snapP) * 0.65, 0, 0.65);

  const batteryMood =
    snapP > 0.55
      ? 'locked'
      : activeBeat === 13 || heatLevel > 0.4
        ? 'overheat'
        : 'charging';
  const batteryLevel =
    activeBeat === 14
      ? lerp(0.42, 0.98, snapP)
      : lerp(0.95, 0.42, clamp((frame - driftStart) / 96, 0, 1));

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.98, panY: 8 },
      { frame: beat13Cut - 2, zoom: 1.04, panY: 0, easing: 'easeInOut' as const },
      { frame: beat13Cut, zoom: 0.99, panY: 0 },
      { frame: beat14Cut - 2, zoom: 1.05, panY: -6, easing: 'easeIn' as const },
      { frame: beat14Cut, zoom: 0.97, panY: 4 },
      { frame: snapLock + 14, zoom: 1.05, panY: -8, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.03, panY: -4 },
    ],
    [beat13Cut, beat14Cut, snapLock, duration]
  );

  const cameraImpacts = useMemo(
    () => [
      { frame: heatPeak, intensity: 0.48, duration: 12 },
      { frame: snapLock, intensity: 0.78, duration: 15 },
    ],
    [heatPeak, snapLock]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        impacts={cameraImpacts}
        handheld={activeBeat === 13 ? 0.28 : 0.12}
        handheldSeed={205}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ================= پلان ۱۲: انحراف میلی‌متری و کج شدن میدان ================= */}
            {activeBeat === 12 ? (
              <g opacity={clamp(beat12Enter * 1.2, 0, 1)}>
                {/* محور مرکزی عمودی برای دیده شدن واضح انحراف */}
                <line
                  x1={470}
                  y1={660}
                  x2={470}
                  y2={1225}
                  stroke={KURZGESAGT_COLORS.heatYellow}
                  strokeWidth={4.5}
                  strokeDasharray="12 12"
                  opacity={0.78}
                />

                <KurzgesagtMagneticField
                  cx={470}
                  cy={965}
                  spread={235}
                  height={235}
                  intensity={1}
                  phase={frame * 0.18}
                  misalignment={misalignment}
                />

                <KurzgesagtCopperCoil
                  cx={470}
                  cy={1150}
                  rx={178}
                  ry={52}
                  turns={5}
                  acPhase={frame * 0.18}
                  energy={1}
                  heatLevel={heatLevel * 0.7}
                  showElectrons
                />

                <KurzgesagtCopperCoil
                  cx={470 + misalignment * 145}
                  cy={810}
                  rx={172}
                  ry={50}
                  turns={5}
                  acPhase={-frame * 0.18}
                  energy={lerp(1, 0.45, misalignment)}
                  heatLevel={heatLevel}
                  showElectrons
                />

                {/* خط‌کش انحراف افقی */}
                {misalignment > 0.18 ? (
                  <g opacity={clamp((misalignment - 0.15) * 1.4, 0, 1)}>
                    <line
                      x1={470}
                      y1={722}
                      x2={470 + misalignment * 145}
                      y2={722}
                      stroke={KURZGESAGT_COLORS.heatYellow}
                      strokeWidth={7}
                      strokeLinecap="round"
                    />
                    <circle cx={470} cy={722} r={8} fill={KURZGESAGT_COLORS.heatYellow} />
                    <circle cx={470 + misalignment * 145} cy={722} r={8} fill={KURZGESAGT_COLORS.heatRed} />
                    <KurzgesagtSvgBadge
                      x={470 + (misalignment * 145) / 2}
                      y={668}
                      label="انحرافِ میلی‌متری!"
                      accentColor={KURZGESAGT_COLORS.textCoral}
                      width={246}
                      height={54}
                      fontSize={23}
                    />
                  </g>
                ) : null}

                <ElectronBuddy
                  x={198}
                  y={965}
                  radius={30}
                  mood={misalignment > 0.35 ? 'sweat' : 'happy'}
                  color={KURZGESAGT_COLORS.heatOrange}
                />
              </g>
            ) : null}

            {/* ================= پلان ۱۳: دوربین حرارتی + دماسنج جوشان + باتری عرق‌ریخته ================= */}
            {activeBeat === 13 ? (
              <g opacity={clamp(beat13Enter * 1.2, 0, 1)}>
                <ThermalChamberEnvironment heatLevel={1} opacity={1} />

                {/* دو سیم‌پیچ منحرف‌شده و داغ در مرکز */}
                <KurzgesagtMagneticField
                  cx={465}
                  cy={960}
                  spread={195}
                  height={210}
                  intensity={0.95}
                  phase={frame * 0.22}
                  misalignment={1}
                />
                <KurzgesagtCopperCoil
                  cx={465}
                  cy={1130}
                  rx={148}
                  ry={44}
                  turns={5}
                  acPhase={frame * 0.2}
                  energy={0.9}
                  heatLevel={1}
                  showElectrons
                />
                <KurzgesagtCopperCoil
                  cx={565}
                  cy={825}
                  rx={142}
                  ry={42}
                  turns={5}
                  acPhase={-frame * 0.2}
                  energy={0.4}
                  heatLevel={1}
                  showElectrons
                />

                {/* کاراکتر باتری داغ و مضطرب سمت راست */}
                <BatteryMascot
                  x={812}
                  y={940}
                  scale={0.98}
                  level={batteryLevel}
                  mood="overheat"
                  showPercent
                />

                <KurzgesagtSvgBadge
                  x={518}
                  y={675}
                  label="هدررفتِ انرژی به گرما 🔥"
                  accentColor={KURZGESAGT_COLORS.textCoral}
                  width={296}
                  height={56}
                  fontSize={24}
                />
              </g>
            ) : null}

            {/* ================= پلان ۱۴الف: آزمایشگاه مگ‌سیف + قفل ۱۸ آهن‌ربا ================= */}
            {activeBeat === 14 ? (
              <g opacity={clamp(beat14Enter * 1.2, 0, 1)}>
                <BlueprintLabEnvironment
                  accentColor={
                    snapP > 0.45
                      ? KURZGESAGT_COLORS.mint
                      : KURZGESAGT_COLORS.turquoise
                  }
                  opacity={0.85}
                />

                {/* حلقه ۱۸تکه مگ‌سیف که مونتاژ می‌شود و حلقه بالا را به مرکز می‌کشد */}
                <KurzgesagtMagSafeRing
                  cx={415}
                  cy={975}
                  radius={196}
                  reveal={magRevealP}
                  lockProgress={snapP}
                  phase={frame * 0.14}
                />

                <line
                  x1={415}
                  y1={690}
                  x2={415}
                  y2={1225}
                  stroke={KURZGESAGT_COLORS.mintLight}
                  strokeWidth={4}
                  strokeDasharray="10 10"
                  opacity={0.85}
                />

                <KurzgesagtMagneticField
                  cx={415}
                  cy={975}
                  spread={198}
                  height={220}
                  intensity={1}
                  phase={frame * 0.18}
                  misalignment={misalignment}
                />

                <KurzgesagtCopperCoil
                  cx={415}
                  cy={1130}
                  rx={152}
                  ry={45}
                  turns={5}
                  acPhase={frame * 0.18}
                  energy={1}
                  heatLevel={heatLevel * 0.5}
                  showElectrons
                />

                <KurzgesagtCopperCoil
                  cx={415 + misalignment * 116}
                  cy={825}
                  rx={146}
                  ry={43}
                  turns={5}
                  acPhase={-frame * 0.18}
                  energy={lerp(0.5, 1, snapP)}
                  heatLevel={heatLevel}
                  showElectrons
                />

                {/* باتری که با قفل مگ‌سیف بلافاصله خنک و خوشحال می‌شود */}
                <BatteryMascot
                  x={808}
                  y={945}
                  scale={0.96}
                  level={batteryLevel}
                  mood={batteryMood}
                  showPercent
                />

                {snapP > 0.4 ? (
                  <KurzgesagtSvgBadge
                    x={415}
                    y={692}
                    label="قفلِ مغناطیسیِ دقیق ✓"
                    accentColor={KURZGESAGT_COLORS.textMint}
                    width={276}
                    height={56}
                    fontSize={24}
                    opacity={clamp((snapP - 0.4) * 2.2, 0, 1)}
                    scale={lerp(0.85, 1, clamp((snapP - 0.4) * 2.2, 0, 1))}
                  />
                ) : null}
              </g>
            ) : null}
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر پلان ۱۲ و ۱۳: انحراف و گرما */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene5.heatEyebrow}
        text={REEL_COPY.scene5.heatTitle}
        accentColor={KURZGESAGT_COLORS.textCoral}
        fontSize={58}
        startFrame={4}
        exitFrame={beat14Cut - 6}
        exitDuration={8}
      />

      {/* تیتر پلان ۱۴الف: راه‌حل مگ‌سیف */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene5.magsafeEyebrow}
        text={REEL_COPY.scene5.magsafeTitle}
        accentColor={KURZGESAGT_COLORS.textMint}
        fontSize={58}
        startFrame={beat14Cut}
      />

      {/* کال‌اوت پایین پلان ۱۲-۱۳: افت بازدهی بر اثر گرما */}
      <KurzgesagtCalloutPlate
        value={42}
        countFrom={95}
        countDuration={58}
        suffix="٪ بازدهی"
        unit="بخشِ بزرگی از انرژی به گرما هدر می‌ره!"
        accentColor={KURZGESAGT_COLORS.textCoral}
        valueSize={50}
        startFrame={driftStart + 8}
        exitFrame={beat14Cut - 6}
        exitDuration={8}
      />

      {/* کال‌اوت پایین پلان ۱۴الف: بازگشت به حداکثر بازدهی */}
      <KurzgesagtCalloutPlate
        value={98}
        countFrom={42}
        countDuration={34}
        suffix="٪ بازدهی"
        unit="هم‌محوریِ میلی‌متری · شارژِ سریع‌تر و خنک‌تر"
        accentColor={KURZGESAGT_COLORS.textMint}
        valueSize={50}
        startFrame={snapLock - 4}
      />
    </AbsoluteFill>
  );
};
