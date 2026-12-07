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
  CircuitHighwayEnvironment,
  KurzgesagtSharedDefs,
} from '../props/KurzgesagtEnvironments';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtSvgBadge,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';
import {
  KurzgesagtCopperCoil,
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
 * پلان ۹، ۱۰ و ۱۱ (0:32 تا 0:43):
 * - پلان ۹ (0:32 – 0:36.8): آزمایشگاه القای انرژی (لاجوردی + طلایی) — بیدار شدن حلقه گیرنده با میدان
 * - پلان ۱۰ (0:36.8 – 0:39.5): بزرگراه مدار داخلی گوشی (برد سبز PCB + تراشه‌ها) و هجوم الکترون‌ها به باتری (۴۲٪ -> ۸۶٪)
 * - پلان ۱۱ (0:39.5 – 0:43.0): کلوزآپ ماکروی شکاف هوای خالص با خط‌کش اندازه‌گیری «۰ سیم»
 */
export const Scene4Induction: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_WINDOWS.scene4Induction.duration;
  const { resonance, batteryFlow, noWire } = SCENE_OFFSETS.scene4;

  const beat10Cut = batteryFlow - 4;
  const beat11Cut = noWire - 4;
  const activeBeat =
    frame < beat10Cut ? 9 : frame < beat11Cut ? 10 : 11;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const beat9Enter = spring({ frame, fps, config: MOTION_SPRINGS.pop });
  const beat10Enter =
    frame >= beat10Cut
      ? spring({ frame: frame - beat10Cut, fps, config: MOTION_SPRINGS.pop })
      : 0;
  const beat11Enter =
    frame >= beat11Cut
      ? spring({ frame: frame - beat11Cut, fps, config: MOTION_SPRINGS.pop })
      : 0;

  const resonanceP = smoothstep(0, 1, clamp((frame - resonance) / 26, 0, 1));
  const chargeProgress = smoothstep(
    0,
    1,
    clamp((frame - beat10Cut) / 62, 0, 1)
  );
  const batteryLevel = lerp(0.42, 0.86, chargeProgress);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.98, panY: 8 },
      { frame: beat10Cut - 4, zoom: 1.05, panY: -8, easing: 'easeIn' as const },
      { frame: beat10Cut, zoom: 0.96, panY: 4 },
      { frame: beat11Cut - 4, zoom: 1.04, panY: 0, easing: 'easeOut' as const },
      { frame: beat11Cut, zoom: 0.98, panY: 0 },
      { frame: duration, zoom: 1.05, panY: -10 },
    ],
    [beat10Cut, beat11Cut, duration]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        handheld={0.12}
        handheldSeed={204}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ================= پلان ۹: آزمایشگاه القای الکترومغناطیسی ================= */}
            {activeBeat === 9 ? (
              <g opacity={clamp(beat9Enter * 1.2, 0, 1)}>
                <BlueprintLabEnvironment
                  accentColor={KURZGESAGT_COLORS.gold}
                  opacity={0.75}
                />

                {/* میدان مغناطیسی توروئیدی پل‌زننده بین دو سیم‌پیچ */}
                <KurzgesagtMagneticField
                  cx={518}
                  cy={955}
                  spread={248}
                  height={260}
                  intensity={1}
                  phase={frame * 0.18}
                />

                {/* سیم‌پیچ فرستنده (پایین) */}
                <KurzgesagtCopperCoil
                  cx={518}
                  cy={1160}
                  rx={192}
                  ry={56}
                  turns={6}
                  acPhase={frame * 0.18}
                  energy={1}
                  showElectrons
                />

                {/* سیم‌پیچ گیرنده (بالا) که با رسیدن موج بیدار می‌شود */}
                <KurzgesagtCopperCoil
                  cx={518}
                  cy={765 + Math.sin(frame * 0.24) * 5 * resonanceP}
                  rx={182}
                  ry={52}
                  turns={6}
                  acPhase={-frame * 0.18}
                  energy={0.2 + resonanceP * 0.8}
                  showElectrons={resonanceP > 0.12}
                />

                {/* حلقه‌های تشدید طلایی دور حلقه گیرنده در لحظه بیدار شدن */}
                {resonanceP > 0.1 ? (
                  <g opacity={resonanceP}>
                    {[0, 1].map((idx) => {
                      const t = (frame * 0.04 + idx * 0.5) % 1;
                      return (
                        <ellipse
                          key={idx}
                          cx={518}
                          cy={765}
                          rx={lerp(185, 290, t)}
                          ry={lerp(54, 92, t)}
                          fill="none"
                          stroke={KURZGESAGT_COLORS.goldLight}
                          strokeWidth={lerp(7, 2, t)}
                          opacity={Math.sin(t * Math.PI) * 0.85}
                        />
                      );
                    })}
                  </g>
                ) : null}

                <KurzgesagtSvgBadge
                  x={518}
                  y={640}
                  label="القا در سیم‌پیچ گیرنده ⚡"
                  accentColor={KURZGESAGT_COLORS.textGold}
                  width={296}
                  height={56}
                  fontSize={24}
                  opacity={resonanceP}
                />
              </g>
            ) : null}

            {/* ================= پلان ۱۰: بزرگراه مدار PCB درون گوشی تا باتری ================= */}
            {activeBeat === 10 ? (
              <g
                transform={`translate(518 915) scale(${lerp(0.9, 1, clamp(beat10Enter, 0, 1)).toFixed(3)}) translate(-518 -915)`}
                opacity={clamp(beat10Enter * 1.2, 0, 1)}
              >
                <CircuitHighwayEnvironment opacity={1} />

                {/* سیم‌پیچ گیرنده در سمت چپ برد PCB */}
                <KurzgesagtCopperCoil
                  cx={275}
                  cy={975}
                  rx={136}
                  ry={46}
                  turns={5}
                  acPhase={frame * 0.2}
                  energy={1}
                  showElectrons
                />

                {/* بزرگراه اصلی جریان برق از سیم‌پیچ به کاراکتر باتری */}
                <path
                  d="M 412 975 L 515 975 Q 555 975 555 935 L 555 910 Q 555 875 595 875 L 655 875"
                  fill="none"
                  stroke={KURZGESAGT_COLORS.inkDark}
                  strokeWidth={32}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 412 975 L 515 975 Q 555 975 555 935 L 555 910 Q 555 875 595 875 L 655 875"
                  fill="none"
                  stroke={KURZGESAGT_COLORS.mint}
                  strokeWidth={16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 412 975 L 515 975 Q 555 975 555 935 L 555 910 Q 555 875 595 875 L 655 875"
                  fill="none"
                  stroke={KURZGESAGT_COLORS.goldLight}
                  strokeWidth={6}
                  strokeDasharray="16 18"
                  strokeDashoffset={-frame * 6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* ۴ الکترون هیجان‌زده در حال دویدن روی بزرگراه مدار */}
                {[0, 1, 2, 3].map((idx) => {
                  const t = (frame * 0.04 + idx * 0.25) % 1;
                  const px = lerp(418, 650, t);
                  const py = t < 0.45 ? 975 : lerp(975, 875, clamp((t - 0.45) / 0.25, 0, 1));
                  return (
                    <ElectronBuddy
                      key={idx}
                      x={px}
                      y={py}
                      radius={19}
                      mood="excited"
                      color={
                        idx % 2 === 0
                          ? KURZGESAGT_COLORS.gold
                          : KURZGESAGT_COLORS.turquoise
                      }
                      phaseOffset={idx * 1.4}
                    />
                  );
                })}

                {/* کاراکتر باتری بزرگ و خوشحال در سمت راست برد PCB */}
                <BatteryMascot
                  x={768}
                  y={875}
                  scale={1.14}
                  level={batteryLevel}
                  mood={chargeProgress > 0.55 ? 'happy' : 'charging'}
                  showPercent
                />

                <KurzgesagtSvgBadge
                  x={275}
                  y={868}
                  label="مدارِ داخلی گوشی"
                  accentColor={KURZGESAGT_COLORS.textMint}
                  width={236}
                  height={52}
                  fontSize={23}
                />
              </g>
            ) : null}

            {/* ================= پلان ۱۱: کلوزآپ ماکروی شکاف هوا (۰ سیم) ================= */}
            {activeBeat === 11 ? (
              <g
                transform={`translate(518 935) scale(${lerp(0.92, 1, clamp(beat11Enter, 0, 1)).toFixed(3)}) translate(-518 -935)`}
                opacity={clamp(beat11Enter * 1.2, 0, 1)}
              >
                {/* امواج میدان مغناطیسی که بی‌وقفه از وسط هوای خالی عبور می‌کنند */}
                <KurzgesagtMagneticField
                  cx={518}
                  cy={940}
                  spread={295}
                  height={240}
                  intensity={0.95}
                  phase={frame * 0.18}
                />

                {/* سیم‌پیچ گیرنده بالا (کلوزآپ بزرگ) */}
                <KurzgesagtCopperCoil
                  cx={518}
                  cy={710}
                  rx={215}
                  ry={56}
                  turns={5}
                  acPhase={-frame * 0.18}
                  energy={1}
                  showElectrons
                />

                {/* سیم‌پیچ فرستنده پایین (کلوزآپ بزرگ) */}
                <KurzgesagtCopperCoil
                  cx={518}
                  cy={1175}
                  rx={220}
                  ry={58}
                  turns={5}
                  acPhase={frame * 0.18}
                  energy={1}
                  showElectrons
                />

                {/* کادر و خط‌کش مهندسی اندازه‌گیری شکاف هوای کاملاً خالی */}
                <rect
                  x={155}
                  y={802}
                  width={726}
                  height={272}
                  rx={32}
                  fill={KURZGESAGT_COLORS.mint}
                  opacity={0.11}
                  stroke={KURZGESAGT_COLORS.mintLight}
                  strokeWidth={4}
                  strokeDasharray="16 12"
                />

                {/* خط‌کش عمودی سمت چپ */}
                <g stroke={KURZGESAGT_COLORS.textCyan} strokeWidth={5} strokeLinecap="round">
                  <line x1={212} y1={818} x2={212} y2={1058} />
                  <line x1={194} y1={818} x2={230} y2={818} />
                  <line x1={194} y1={1058} x2={230} y2={1058} />
                </g>

                <KurzgesagtSvgBadge
                  x={518}
                  y={938}
                  label="فاصله‌ی هوا · ۰ سیم"
                  accentColor={KURZGESAGT_COLORS.textMint}
                  width={286}
                  height={62}
                  fontSize={27}
                />

                <ElectronBuddy
                  x={785}
                  y={938}
                  radius={32}
                  mood="excited"
                  color={KURZGESAGT_COLORS.mint}
                />
              </g>
            ) : null}
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر پلان ۹ و ۱۰ */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene4.eyebrow}
        text={REEL_COPY.scene4.title}
        accentColor={
          activeBeat === 10
            ? KURZGESAGT_COLORS.textMint
            : KURZGESAGT_COLORS.textCyan
        }
        fontSize={56}
        startFrame={4}
        exitFrame={beat11Cut - 6}
        exitDuration={8}
      />

      {/* تیتر پلان ۱۱: بدون اینکه یک سیم وسط باشه */}
      <KurzgesagtTitleBanner
        eyebrow="انتقالِ بی‌سیمِ انرژی"
        text={REEL_COPY.scene4.noWireTitle}
        accentColor={KURZGESAGT_COLORS.textMint}
        fontSize={58}
        startFrame={beat11Cut}
      />

      {/* پلاک کال‌اوت پایین پلان ۱۰ و ۱۱ */}
      <KurzgesagtCalloutPlate
        value={86}
        countFrom={42}
        countDuration={62}
        suffix="٪ شارژِ باتری"
        unit="جریانِ القایی مستقیم به باتری می‌رسه"
        accentColor={KURZGESAGT_COLORS.textMint}
        valueSize={52}
        startFrame={beat10Cut}
      />
    </AbsoluteFill>
  );
};
