import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
} from '../../../engine';
import {
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { ElectronBuddy } from '../props/KurzgesagtCharacters';
import {
  AtomicCopperEnvironment,
  KurzgesagtSharedDefs,
  SunlitPoolEnvironment,
} from '../props/KurzgesagtEnvironments';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';
import {
  KurzgesagtCopperCoil,
  KurzgesagtFloatingBuoy,
  KurzgesagtMagneticField,
  KurzgesagtToyBoat,
  KurzgesagtWaterPool,
} from '../props/KurzgesagtWirelessProps';

const fullSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * پلان ۶، ۷ و ۸ (0:22 تا 0:32):
 * - پلان ۶ (0:22 – 0:24.8): دنیای میکروسکوپی درون سیم مس! اتم‌های Cu و الکترون‌های رفت‌وبرگشتی AC
 * - پلان ۷ (0:24.8 – 0:27.6): اتاقک میدان مغناطیسی توروئیدی با ۴ قطب‌نمای ریز چرخان
 * - پلان ۸ (0:27.6 – 0:32.0): استخر آب آفتابی کاشی‌کاری‌شده با بویه راه‌راه و قایق بادبانی شناور روی موج‌ها
 */
export const Scene3FieldRipple: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_WINDOWS.scene3FieldRipple.duration;
  const { acStart, fluxBloom, waterMorph } = SCENE_OFFSETS.scene3;

  const activeBeat =
    frame < fluxBloom ? 6 : frame < waterMorph ? 7 : 8;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const beat6Enter = spring({ frame, fps, config: MOTION_SPRINGS.pop });
  const beat7Enter =
    frame >= fluxBloom
      ? spring({ frame: frame - fluxBloom, fps, config: MOTION_SPRINGS.pop })
      : 0;
  const beat8Enter =
    frame >= waterMorph
      ? spring({ frame: frame - waterMorph, fps, config: MOTION_SPRINGS.pop })
      : 0;

  const acOsc = Math.sin(frame * 0.24);
  const acWaveDotX = lerp(-126, 126, (acOsc + 1) / 2);
  const acWaveDotY = -Math.sin(((acOsc + 1) / 2) * Math.PI * 2) * 24;

  const sinePath = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    const x = lerp(-134, 134, t);
    const y = -Math.sin(t * Math.PI * 2 + frame * 0.16) * 24;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 1.04, panY: 0 },
      { frame: fluxBloom - 4, zoom: 1.0, panY: 0, easing: 'easeOut' as const },
      { frame: fluxBloom, zoom: 0.94, panY: 8 },
      { frame: waterMorph - 4, zoom: 1.03, panY: 0, easing: 'easeOut' as const },
      { frame: waterMorph, zoom: 0.96, panY: 8 },
      { frame: duration, zoom: 1.04, panY: -6, easing: 'easeInOut' as const },
    ],
    [fluxBloom, waterMorph, duration]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        handheld={0.14}
        handheldSeed={203}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ================= پلان ۶: دنیای میکروسکوپی سیم مس (AC) ================= */}
            {activeBeat === 6 ? (
              <g opacity={clamp(beat6Enter * 1.2, 0, 1)}>
                {/* مینی‌اسیلوسکوپ AC بالای لوله سیم مس */}
                <g transform="translate(518 585)">
                  <rect
                    x={-210}
                    y={-48}
                    width={420}
                    height={96}
                    rx={24}
                    fill={KURZGESAGT_COLORS.plateShadow}
                    transform="translate(0 7)"
                  />
                  <rect
                    x={-210}
                    y={-48}
                    width={420}
                    height={96}
                    rx={24}
                    fill={KURZGESAGT_COLORS.plateBg}
                    stroke={KURZGESAGT_COLORS.copperLight}
                    strokeWidth={3.5}
                  />
                  <line
                    x1={-150}
                    y1={0}
                    x2={150}
                    y2={0}
                    stroke={KURZGESAGT_COLORS.plateDivider}
                    strokeWidth={2.5}
                    strokeDasharray="6 6"
                  />
                  <path
                    d={sinePath}
                    fill="none"
                    stroke={KURZGESAGT_COLORS.goldLight}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <ElectronBuddy
                    x={acWaveDotX}
                    y={acWaveDotY}
                    radius={17}
                    mood="excited"
                    color={KURZGESAGT_COLORS.turquoise}
                  />
                </g>

                {/* لوله برش‌خورده سیم مس + شبکه اتم‌های Cu */}
                <AtomicCopperEnvironment acOsc={acOsc} opacity={1} />

                {/* ۶ الکترون پرجنب‌وجوش که هم‌زمان بین اتم‌های مس چپ و راست می‌روند */}
                {[
                  { x: 268, y: 832, color: KURZGESAGT_COLORS.turquoise },
                  { x: 518, y: 832, color: KURZGESAGT_COLORS.gold },
                  { x: 768, y: 832, color: KURZGESAGT_COLORS.turquoise },
                  { x: 268, y: 978, color: KURZGESAGT_COLORS.gold },
                  { x: 518, y: 978, color: KURZGESAGT_COLORS.turquoise },
                  { x: 768, y: 978, color: KURZGESAGT_COLORS.gold },
                ].map((el, idx) => (
                  <g key={idx}>
                    {/* خط دنباله حرکت رفت‌وبرگشتی */}
                    <line
                      x1={el.x - 58}
                      y1={el.y}
                      x2={el.x + 58}
                      y2={el.y}
                      stroke={el.color}
                      strokeWidth={4.5}
                      strokeDasharray="8 8"
                      opacity={0.45}
                    />
                    <ElectronBuddy
                      x={el.x + acOsc * 56}
                      y={el.y}
                      radius={25}
                      mood="excited"
                      color={el.color}
                      phaseOffset={idx * 0.9}
                    />
                  </g>
                ))}

                {/* فلش‌های جهت جریان متناوب پایین سیم */}
                <g transform="translate(518 1190)">
                  <path
                    d="M -115 0 L 115 0"
                    stroke={KURZGESAGT_COLORS.goldLight}
                    strokeWidth={7}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -92 -18 L -118 0 L -92 18"
                    fill="none"
                    stroke={KURZGESAGT_COLORS.goldLight}
                    strokeWidth={7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={acOsc < 0 ? 1 : 0.3}
                  />
                  <path
                    d="M 92 -18 L 118 0 L 92 18"
                    fill="none"
                    stroke={KURZGESAGT_COLORS.turquoiseLight}
                    strokeWidth={7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={acOsc >= 0 ? 1 : 0.3}
                  />
                </g>
              </g>
            ) : null}

            {/* ================= پلان ۷: اتاقک میدان مغناطیسی + قطب‌نماهای چرخان ================= */}
            {activeBeat === 7 ? (
              <g
                transform={`translate(518 945) scale(${lerp(0.86, 1, clamp(beat7Enter, 0, 1)).toFixed(3)}) translate(-518 -945)`}
                opacity={clamp(beat7Enter * 1.2, 0, 1)}
              >
                <KurzgesagtMagneticField
                  cx={518}
                  cy={940}
                  spread={268}
                  height={240}
                  intensity={1}
                  phase={frame * 0.18}
                  showPoles
                  showCompasses
                />

                <KurzgesagtCopperCoil
                  cx={518}
                  cy={965}
                  rx={202}
                  ry={66}
                  turns={6}
                  acPhase={acOsc * 2.2 + frame * 0.1}
                  energy={1}
                  showElectrons
                />

                <ElectronBuddy
                  x={216 + acOsc * 18}
                  y={965}
                  radius={26}
                  mood="happy"
                  color={KURZGESAGT_COLORS.gold}
                />
                <ElectronBuddy
                  x={820 - acOsc * 18}
                  y={965}
                  radius={26}
                  mood="excited"
                  color={KURZGESAGT_COLORS.turquoise}
                  phaseOffset={2}
                />
              </g>
            ) : null}

            {/* ================= پلان ۸: استخر آب آفتابی با بویه و قایق شناور ================= */}
            {activeBeat === 8 ? (
              <g
                transform={`translate(518 965) scale(${lerp(0.86, 1, clamp(beat8Enter, 0, 1)).toFixed(3)}) translate(-518 -965)`}
                opacity={clamp(beat8Enter * 1.2, 0, 1)}
              >
                <SunlitPoolEnvironment opacity={1} />

                <KurzgesagtWaterPool
                  cx={518}
                  cy={1000}
                  rx={355}
                  ry={148}
                  ripplePhase={(frame * 0.02) % 1}
                />

                {/* بویه راه‌راه قرمز-سفید و قایق بادبانی فلت که با موج بالا و پایین می‌روند */}
                <KurzgesagtFloatingBuoy
                  x={298}
                  y={952}
                  wavePhase={frame * 0.17}
                  scale={1.12}
                  color={KURZGESAGT_COLORS.coral}
                />
                <KurzgesagtToyBoat
                  x={736}
                  y={965}
                  wavePhase={frame * 0.17 - 1.5}
                  scale={1.15}
                />

                {/* کاراکتر الکترون در مرکز که با پرش منظم، موج‌های آب را می‌سازد */}
                <ElectronBuddy
                  x={518}
                  y={878 + Math.sin(frame * 0.24) * 26}
                  radius={34}
                  mood="excited"
                  color={KURZGESAGT_COLORS.gold}
                />

                {/* قطرات پاشش آب اطراف مرکز لرزش */}
                {[-48, -24, 24, 48].map((dx, i) => {
                  const dropT = ((frame * 0.06 + i * 0.25) % 1);
                  const dy = -Math.sin(dropT * Math.PI) * 58;
                  return (
                    <circle
                      key={i}
                      cx={518 + dx * (0.6 + dropT * 0.8)}
                      cy={948 + dy}
                      r={lerp(7, 3, dropT)}
                      fill={KURZGESAGT_COLORS.waterHighlight}
                      opacity={Math.sin(dropT * Math.PI)}
                    />
                  );
                })}
              </g>
            ) : null}
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر پلان ۶ و ۷: میدان مغناطیسی متغیر */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene3.eyebrow}
        text={REEL_COPY.scene3.title}
        accentColor={
          activeBeat === 6
            ? KURZGESAGT_COLORS.textCopper
            : KURZGESAGT_COLORS.textCyan
        }
        fontSize={58}
        startFrame={4}
        exitFrame={waterMorph - 8}
        exitDuration={10}
      />

      {/* تیتر پلان ۸: تشبیه لرزش استخر آب */}
      <KurzgesagtTitleBanner
        eyebrow="تشبیهِ ساده و دقیق"
        text={REEL_COPY.scene3.analogyTitle}
        accentColor={KURZGESAGT_COLORS.textGold}
        fontSize={56}
        startFrame={waterMorph - 2}
      />

      {/* کال‌اوت پایین پلان ۶، ۷ و ۸ */}
      <KurzgesagtCalloutPlate
        value="جریانِ متناوب (AC)"
        unit="الکترون‌ها با سرعتِ بالا عقب و جلو می‌روند"
        accentColor={KURZGESAGT_COLORS.textCopper}
        valueSize={46}
        startFrame={Math.max(6, acStart - 16)}
        exitFrame={fluxBloom - 6}
        exitDuration={8}
      />
      <KurzgesagtCalloutPlate
        value="میدانِ مغناطیسیِ تپنده"
        unit="قطب‌ها مدام تغییر جهت می‌دهند"
        accentColor={KURZGESAGT_COLORS.textCyan}
        valueSize={46}
        startFrame={fluxBloom + 2}
        exitFrame={waterMorph - 8}
        exitDuration={8}
      />
      <KurzgesagtCalloutPlate
        value="انرژی با موج منتقل می‌شه"
        unit="موج به جسمِ مقابل می‌رسه و اون رو می‌لرزونه"
        accentColor={KURZGESAGT_COLORS.textGold}
        valueSize={46}
        startFrame={waterMorph + 6}
      />
    </AbsoluteFill>
  );
};
