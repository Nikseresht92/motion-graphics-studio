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
import { ElectronBuddy } from '../props/KurzgesagtCharacters';
import {
  BlueprintLabEnvironment,
  KurzgesagtSharedDefs,
  RoomWifiEnvironment,
} from '../props/KurzgesagtEnvironments';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtSvgBadge,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';
import {
  KurzgesagtCopperCoil,
  KurzgesagtSmartphone,
  KurzgesagtWirelessPad,
} from '../props/KurzgesagtWirelessProps';

const fullSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * پلان ۳، ۴ و ۵ (0:10 تا 0:22):
 * - پلان ۳ (0:10 – 0:15.2): اتاق بنفش با روتر وای‌فای و شلیک موج‌های کارتونی به گوشی + ابطال با مهر ✕
 * - پلان ۴ (0:15.2 – 0:19.0): آزمایشگاه نقشه مهندسی (Blueprint) + پرتو لیزر X-Ray که پوسته را شفاف می‌کند
 * - پلان ۵ (0:19.0 – 0:22.0): زوم عمیق روی دو حلقه‌ی مِسیِ روبه‌روی هم با جزئیات فنی و برچسب‌های خوانا
 */
export const Scene2MythCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_WINDOWS.scene2MythCutaway.duration;
  const { wifiPeak, scanSweep, xrayOpen } = SCENE_OFFSETS.scene2;

  const beat4Cut = scanSweep - 4;
  const beat5Cut = xrayOpen + 20;
  const activeBeat = frame < beat4Cut ? 3 : frame < beat5Cut ? 4 : 5;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );
  const enterP = spring({ frame, fps, config: MOTION_SPRINGS.pop });

  // انیمیشن پلان ۳: ابطال باور وای‌فای
  const wifiBustFrame = scanSweep - 24;
  const wifiBustSpring =
    frame >= wifiBustFrame
      ? spring({ frame: frame - wifiBustFrame, fps, config: MOTION_SPRINGS.pop })
      : 0;

  // انیمیشن پلان ۴: اسکن لیزری X-Ray
  const scanP = smoothstep(0, 1, clamp((frame - scanSweep) / 38, 0, 1));
  const scanY = lerp(555, 1280, scanP);
  const xrayP = smoothstep(0, 1, clamp((frame - (scanSweep + 14)) / 36, 0, 1));

  // انیمیشن پلان ۵: زوم قهرمان روی دو سیم‌پیچ مسی
  const beat5Spring =
    frame >= beat5Cut
      ? spring({ frame: frame - beat5Cut, fps, config: MOTION_SPRINGS.pop })
      : 0;
  const badgeTopPop =
    frame >= beat5Cut + 6
      ? spring({ frame: frame - (beat5Cut + 6), fps, config: MOTION_SPRINGS.pop })
      : 0;
  const badgeBottomPop =
    frame >= beat5Cut + 16
      ? spring({
          frame: frame - (beat5Cut + 16),
          fps,
          config: MOTION_SPRINGS.pop,
        })
      : 0;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.97, panY: 8 },
      { frame: beat4Cut - 2, zoom: 1.04, panY: 0, easing: 'easeInOut' as const },
      { frame: beat4Cut, zoom: 0.98, panY: 0 },
      { frame: beat5Cut - 2, zoom: 1.08, panY: -8, easing: 'easeIn' as const },
      { frame: beat5Cut, zoom: 0.99, panY: 0 },
      { frame: duration, zoom: 1.04, panY: -6 },
    ],
    [beat4Cut, beat5Cut, duration]
  );

  const cameraImpacts = useMemo(
    () => [{ frame: wifiBustFrame, intensity: 0.55, duration: 12 }],
    [wifiBustFrame]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        impacts={cameraImpacts}
        handheld={0.12}
        handheldSeed={202}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ================= پلان ۳: اتاق بنفش و باور اشتباه وای‌فای ================= */}
            {activeBeat === 3 ? (
              <g opacity={clamp(enterP, 0, 1)}>
                <RoomWifiEnvironment opacity={1} />

                {/* گوشی ایستاده در سمت راست اتاق که موج‌های وای‌فای به سمتش شلیک می‌شوند */}
                <KurzgesagtSmartphone
                  cx={735}
                  cy={925}
                  scale={0.95}
                  rotation={-5}
                  pose="upright"
                  charging={false}
                  batteryPercent={45}
                />

                {/* قوس‌های وای‌فای پرتابی از روتر سمت چپ به گوشی سمت راست */}
                <g transform="translate(260 950)">
                  {[0, 1, 2, 3].map((idx) => {
                    const waveT = ((frame - 6) * 0.045 + idx * 0.25) % 1;
                    const x = lerp(24, 340, waveT);
                    const r = lerp(38, 128, waveT);
                    const op = Math.sin(waveT * Math.PI) * 0.95;
                    return (
                      <path
                        key={idx}
                        d={`M ${x.toFixed(1)} ${(-r * 0.72).toFixed(1)} Q ${(x + r * 0.45).toFixed(1)} 0 ${x.toFixed(1)} ${(r * 0.72).toFixed(1)}`}
                        fill="none"
                        stroke={
                          idx % 2 === 0
                            ? KURZGESAGT_COLORS.magenta
                            : KURZGESAGT_COLORS.purpleLight
                        }
                        strokeWidth={12}
                        strokeLinecap="round"
                        opacity={op}
                      />
                    );
                  })}
                </g>

                {/* برچسب Wi-Fi و الکترون گیج */}
                <KurzgesagtSvgBadge
                  x={455}
                  y={760}
                  label="موجِ Wi-Fi ؟"
                  accentColor={KURZGESAGT_COLORS.textCoral}
                  width={196}
                  height={52}
                  fontSize={24}
                  opacity={clamp((frame - wifiPeak + 24) / 16, 0, 1)}
                />
                <ElectronBuddy
                  x={435}
                  y={1095}
                  radius={32}
                  mood={wifiBustSpring > 0.1 ? 'dizzy' : 'happy'}
                  color={KURZGESAGT_COLORS.magenta}
                />

                {/* مهر قرمز ✕ ابطال باور وای‌فای */}
                {wifiBustSpring > 0.02 ? (
                  <g
                    transform={`translate(465 935) scale(${lerp(1.6, 1, clamp(wifiBustSpring, 0, 1)).toFixed(3)})`}
                    opacity={clamp(wifiBustSpring, 0, 1)}
                  >
                    <circle cx={0} cy={8} r={78} fill={KURZGESAGT_COLORS.plateShadow} opacity={0.82} />
                    <circle
                      cx={0}
                      cy={0}
                      r={76}
                      fill={KURZGESAGT_COLORS.plateBg}
                      stroke={KURZGESAGT_COLORS.coral}
                      strokeWidth={11}
                    />
                    <line x1={-32} y1={-32} x2={32} y2={32} stroke={KURZGESAGT_COLORS.coral} strokeWidth={14} strokeLinecap="round" />
                    <line x1={32} y1={-32} x2={-32} y2={32} stroke={KURZGESAGT_COLORS.coral} strokeWidth={14} strokeLinecap="round" />
                  </g>
                ) : null}
              </g>
            ) : null}

            {/* ================= پلان ۴: آزمایشگاه اسکن X-Ray (Blueprint Teal) ================= */}
            {activeBeat === 4 ? (
              <g>
                <BlueprintLabEnvironment
                  accentColor={KURZGESAGT_COLORS.turquoise}
                  opacity={1}
                />

                <KurzgesagtWirelessPad
                  cx={518}
                  cy={1135}
                  scale={1.08}
                  glow={1}
                  xrayOpen={xrayP}
                  cablePhase={frame}
                  showCable={false}
                />

                <KurzgesagtSmartphone
                  cx={518}
                  cy={745}
                  scale={1.08}
                  pose="tilted"
                  xrayOpen={xrayP}
                  charging
                  coilPhase={frame * 0.14}
                />

                {/* خط اسکن لیزری درخشان از بالا به پایین */}
                <g>
                  <rect
                    x={110}
                    y={scanY - 48}
                    width={820}
                    height={48}
                    fill={KURZGESAGT_COLORS.turquoise}
                    opacity={0.2}
                  />
                  <line
                    x1={98}
                    y1={scanY}
                    x2={942}
                    y2={scanY}
                    stroke={KURZGESAGT_COLORS.turquoiseLight}
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                  <circle cx={98} cy={scanY} r={11} fill={KURZGESAGT_COLORS.cream} />
                  <circle cx={942} cy={scanY} r={11} fill={KURZGESAGT_COLORS.cream} />
                </g>

                <KurzgesagtSvgBadge
                  x={518}
                  y={945}
                  label="اسکنِ X-Ray فعال"
                  accentColor={KURZGESAGT_COLORS.textCyan}
                  width={254}
                  height={54}
                  fontSize={24}
                  opacity={0.95}
                />
              </g>
            ) : null}

            {/* ================= پلان ۵: نمای نزدیک دو حلقه‌ی مِسی روبه‌روی هم ================= */}
            {activeBeat === 5 ? (
              <g
                transform={`translate(518 930) scale(${lerp(0.88, 1, clamp(beat5Spring, 0, 1)).toFixed(3)}) translate(-518 -930)`}
                opacity={clamp(beat5Spring * 1.2, 0, 1)}
              >
                {/* هاله‌های مسی گرم پس‌زمینه */}
                <circle cx={385} cy={765} r={180} fill={KURZGESAGT_COLORS.copperMain} opacity={0.14} />
                <circle cx={385} cy={1120} r={195} fill={KURZGESAGT_COLORS.copperMain} opacity={0.14} />

                {/* محور تقارن دقیق بین دو سیم‌پیچ */}
                <line
                  x1={385}
                  y1={830}
                  x2={385}
                  y2={1055}
                  stroke={KURZGESAGT_COLORS.copperLight}
                  strokeWidth={6}
                  strokeDasharray="12 12"
                  strokeLinecap="round"
                />
                <circle
                  cx={385}
                  cy={942}
                  r={18}
                  fill={KURZGESAGT_COLORS.copperMain}
                  stroke={KURZGESAGT_COLORS.cream}
                  strokeWidth={4}
                />

                {/* سیم‌پیچ فرستنده بزرگ (پایین) */}
                <KurzgesagtCopperCoil
                  cx={385}
                  cy={1115}
                  rx={192}
                  ry={58}
                  turns={6}
                  acPhase={frame * 0.16}
                  energy={1}
                  showElectrons
                />

                {/* سیم‌پیچ گیرنده بزرگ (بالا) */}
                <KurzgesagtCopperCoil
                  cx={385}
                  cy={765}
                  rx={182}
                  ry={55}
                  turns={6}
                  acPhase={-frame * 0.16}
                  energy={1}
                  showElectrons
                />

                {/* دو الکترون مشتاق کنار دو سیم‌پیچ */}
                <ElectronBuddy
                  x={152}
                  y={765}
                  radius={26}
                  mood="happy"
                  color={KURZGESAGT_COLORS.gold}
                />
                <ElectronBuddy
                  x={152}
                  y={1115}
                  radius={26}
                  mood="excited"
                  color={KURZGESAGT_COLORS.turquoise}
                  phaseOffset={2.5}
                />

                {/* برچسب‌های تمیز سمت راست داخل Safe Zone (راست <= 964) */}
                {badgeTopPop > 0.02 ? (
                  <g>
                    <line
                      x1={585}
                      y1={765}
                      x2={676}
                      y2={765}
                      stroke={KURZGESAGT_COLORS.textGold}
                      strokeWidth={4.5}
                      strokeDasharray="8 6"
                      opacity={clamp(badgeTopPop, 0, 1)}
                    />
                    <circle cx={585} cy={765} r={7.5} fill={KURZGESAGT_COLORS.textGold} />
                    <KurzgesagtSvgBadge
                      x={808}
                      y={765}
                      label="سیم‌پیچ گیرنده"
                      accentColor={KURZGESAGT_COLORS.textGold}
                      width={236}
                      height={58}
                      fontSize={24}
                      opacity={clamp(badgeTopPop, 0, 1)}
                      scale={lerp(0.84, 1, clamp(badgeTopPop, 0, 1))}
                    />
                  </g>
                ) : null}

                {badgeBottomPop > 0.02 ? (
                  <g>
                    <line
                      x1={594}
                      y1={1115}
                      x2={676}
                      y2={1115}
                      stroke={KURZGESAGT_COLORS.textCyan}
                      strokeWidth={4.5}
                      strokeDasharray="8 6"
                      opacity={clamp(badgeBottomPop, 0, 1)}
                    />
                    <circle cx={594} cy={1115} r={7.5} fill={KURZGESAGT_COLORS.textCyan} />
                    <KurzgesagtSvgBadge
                      x={808}
                      y={1115}
                      label="سیم‌پیچ فرستنده"
                      accentColor={KURZGESAGT_COLORS.textCyan}
                      width={236}
                      height={58}
                      fontSize={24}
                      opacity={clamp(badgeBottomPop, 0, 1)}
                      scale={lerp(0.84, 1, clamp(badgeBottomPop, 0, 1))}
                    />
                  </g>
                ) : null}
              </g>
            ) : null}
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر پلان ۳: باور اشتباه وای‌فای */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene2.mythEyebrow}
        text={REEL_COPY.scene2.mythTitle}
        accentColor={KURZGESAGT_COLORS.textCoral}
        fontSize={54}
        startFrame={4}
        exitFrame={beat4Cut - 4}
        exitDuration={10}
      />

      {/* تیتر پلان ۴ و ۵: کالبدشکافی واقعی دو حلقه مسی */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene2.truthEyebrow}
        text={REEL_COPY.scene2.truthTitle}
        accentColor={KURZGESAGT_COLORS.textCopper}
        fontSize={56}
        startFrame={beat4Cut + 4}
      />

      {/* کال‌اوت پایین پلان ۳ و ۵ */}
      <KurzgesagtCalloutPlate
        value="نه! مثلِ وای‌فای نیست"
        unit="هیچ پرتو برقی از هوا شلیک نمی‌شه"
        accentColor={KURZGESAGT_COLORS.textCoral}
        valueSize={46}
        startFrame={wifiPeak - 6}
        exitFrame={beat4Cut - 4}
        exitDuration={10}
      />
      <KurzgesagtCalloutPlate
        value="۲ حلقه‌ی مِسیِ روبه‌رو"
        unit="یکی توی شارژر، یکی پشتِ گوشی"
        accentColor={KURZGESAGT_COLORS.textCopper}
        valueSize={48}
        startFrame={beat5Cut - 4}
      />
    </AbsoluteFill>
  );
};
