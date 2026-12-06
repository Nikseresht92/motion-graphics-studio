import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnamorphicFlare,
  CameraImpact,
  CameraKeyframe,
  CameraRig,
  ChromaticImpact,
  CutFlash,
  DepthLayer,
  HeroCallout,
  KineticTitle,
  LightShockwave,
  MOTION_SPRINGS,
  RimGlow,
  VolumetricRays,
  breathingWave,
  clamp,
  lerp,
  progressInRange,
  resolveEasing,
  sceneEnvelope,
  useCinemaTheme,
  withAlpha,
} from '../../../engine';
import {
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { CopperCoilProp } from '../props/CopperCoilProp';
import { MagSafeRingProp } from '../props/MagSafeRingProp';
import { MagneticFieldProp } from '../props/MagneticFieldProp';

const { driftStart, heatPeak, magsafeReveal, snapLock } = SCENE_OFFSETS.scene5;
const SCENE_DURATION = SCENE_WINDOWS.scene5MisalignMagSafe.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 1.0, panX: 0, panY: 0, rotate: 0, easing: 'cinematic' },
  { frame: heatPeak + 14, zoom: 1.14, panX: -24, panY: 16, rotate: -1.4, easing: 'dramatic' },
  { frame: magsafeReveal + 16, zoom: 1.06, panX: 0, panY: 0, rotate: 0, easing: 'cinematic' },
  { frame: snapLock + 12, zoom: 1.16, panX: 0, panY: -8, rotate: 0.6, easing: 'cinematic' },
  { frame: SCENE_DURATION, zoom: 1.12, panX: 0, panY: -12, rotate: 0, easing: 'easeOut' },
];

const CAMERA_IMPACTS: CameraImpact[] = [
  {
    frame: heatPeak,
    intensity: 10,
    duration: 18,
    mode: 'omni',
  },
  {
    frame: snapLock,
    intensity: 17,
    duration: 18,
    mode: 'punch',
  },
];

const centerCoilBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 240,
  top: 1030 - 156,
  width: 480,
  height: 312,
};

const magSafeBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 260,
  top: 1030 - 228,
  width: 520,
  height: 520,
};

const fieldOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 390,
  top: 1030 - 320,
  width: 780,
  height: 640,
};

const guideSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export const Scene5MisalignMagSafe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(
    frame,
    SCENE_DURATION,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // ۱. انحراف تدریجی سیم‌پیچ گوشی از مرکز
  const driftOut = resolveEasing('dramatic')(
    progressInRange(frame, driftStart, heatPeak - 8)
  );

  // ۲. آشکار شدن آرایه آهن‌رباهای مگ‌سیف دور سیم‌پیچ
  const magsafeSpring = spring({
    frame: Math.max(0, frame - magsafeReveal),
    fps,
    config: MOTION_SPRINGS.cinematic,
  });
  const magsafeAmount = clamp(magsafeSpring, 0, 1);

  // ۳. قفل شدن ناگهانی و دقیق (Magnetic Snap-Lock) با فیزیک فنری سریع
  const snapSpring = spring({
    frame: Math.max(0, frame - snapLock),
    fps,
    config: MOTION_SPRINGS.snappy,
  });
  const lockAmount = clamp(snapSpring, 0, 1);

  // مقدار نهایی جابه‌جایی افقی و عمودی سیم‌پیچ بالایی (در لحظه snapLock دقیقاً صفر می‌شود)
  const rawOffsetFactor = clamp(driftOut * (1 - lockAmount), 0, 1);
  const offsetX = rawOffsetFactor * 124;
  const offsetY = rawOffsetFactor * -26;

  // شدت گرمای هدررفت (در زمان انحراف بالا می‌رود و بلافاصله بعد از قفل مگ‌سیف صفر می‌شود)
  const heatRamp = resolveEasing('easeOut')(
    progressInRange(frame, driftStart + 18, heatPeak + 10)
  );
  const heatCoolDown = 1 - progressInRange(frame, snapLock - 2, snapLock + 16);
  const heatLevel = clamp(heatRamp * heatCoolDown, 0, 1);

  // رنگ نورپردازی داینامیک: آبی-طلایی → قرمز هشدار گرما → آبی الکتریکی درخشان پس از قفل
  const stageAccent = heatLevel > 0.35 ? theme.alert : theme.primary;
  const breath = breathingWave(frame, 0.055, 0.86, 1.05);

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const upperCoilStyle = useMemo<React.CSSProperties>(
    () => ({
      ...centerCoilBaseStyle,
      transform: `translate3d(${offsetX.toFixed(2)}px, ${(
        offsetY -
        18 * (1 - lockAmount * 0.5)
      ).toFixed(2)}px, 0) scale(${lerp(0.95, 1, lockAmount).toFixed(4)})`,
    }),
    [offsetX, offsetY, lockAmount]
  );

  const upperMagSafeStyle = useMemo<React.CSSProperties>(
    () => ({
      ...magSafeBaseStyle,
      opacity: magsafeAmount * 0.72,
      transform: `translate3d(${offsetX.toFixed(2)}px, ${(
        offsetY -
        18 * (1 - lockAmount * 0.5)
      ).toFixed(2)}px, 0) scale(${lerp(0.96, 1, lockAmount).toFixed(4)})`,
    }),
    [magsafeAmount, offsetX, offsetY, lockAmount]
  );

  const axisShiftOpacity = interpolate(
    rawOffsetFactor,
    [0.08, 0.25],
    [0, 0.9],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={wrapperStyle}>
      <ChromaticImpact
        triggerFrame={heatPeak}
        durationInFrames={16}
        maxShiftPx={5.5}
      >
        <CameraRig
          keyframes={CAMERA_KEYFRAMES}
          impacts={CAMERA_IMPACTS}
          handheld={0.22 + heatLevel * 0.14}
          handheldSeed={55}
        >
          {/* لایه پس‌زمینه عمقی با واکنش کامل به گرما و قفل مگ‌سیف */}
          <DepthLayer depth={-0.32} overscanScale={1.08}>
            <VolumetricRays
              originX={540}
              originY={-40}
              angle={90}
              spread={60}
              rayCount={7}
              length={1560}
              color={stageAccent}
              intensity={0.55 + lockAmount * 0.28}
              seed={505}
            />
            <RimGlow
              x={540 + offsetX * 0.5}
              y={1030}
              radiusX={440}
              radiusY={400}
              color={stageAccent}
              opacity={0.34 + heatLevel * 0.36 + lockAmount * 0.22}
            />
          </DepthLayer>

          {/* لایه اصلی: دو سیم‌پیچ در نمای تقریباً بالاسر + میدان + آرایه مگ‌سیف */}
          <DepthLayer depth={0}>
            {/* ۱. حلقه مگ‌سیف ثابت در پد شارژر (پایین) */}
            <div style={magSafeBaseStyle}>
              <MagSafeRingProp
                width={520}
                height={520}
                tiltRatio={0.86}
                reveal={magsafeAmount}
                lockProgress={lockAmount}
                pullOffsetX={offsetX}
              />
            </div>

            {/* ۲. سیم‌پیچ مسی ثابت پد شارژر (مرکز بوم) */}
            <div style={centerCoilBaseStyle}>
              <CopperCoilProp
                width={480}
                height={312}
                tiltRatio={0.86}
                role="transmitter"
                currentIntensity={0.92}
                alternatingAC
                heatLevel={heatLevel * 0.72}
                showFerrite
                showLeads={false}
              />
            </div>

            {/* ۳. میدان مغناطیسی (متقارن در ابتدا ← منحرف و نشت‌کننده با گرما ← قفل‌شده و متقارن) */}
            <div style={fieldOverlayStyle}>
              <MagneticFieldProp
                width={780}
                height={640}
                strength={0.92}
                misalignment={rawOffsetFactor * 0.92}
                heatLevel={heatLevel}
                oscillatePolarity
                couplingReach={0.86}
              />
            </div>

            {/* ۴. سیم‌پیچ مسی متحرک گوشی که منحرف می‌شود و سپس روی مرکز قفل می‌شود */}
            <div style={upperCoilStyle}>
              <CopperCoilProp
                width={480}
                height={312}
                tiltRatio={0.86}
                role="receiver"
                currentIntensity={lerp(0.95, 0.36, rawOffsetFactor)}
                alternatingAC={false}
                resonanceLevel={1 - rawOffsetFactor * 0.7}
                heatLevel={heatLevel}
                pulseColor={heatLevel > 0.45 ? theme.alert : theme.primary}
                showFerrite={false}
                showLeads={false}
              />
            </div>

            {/* ۵. حلقه مگ‌سیف همراه گوشی که هنگام قفل روی حلقه پایینی می‌نشیند */}
            {magsafeAmount > 0.05 && rawOffsetFactor > 0.02 ? (
              <div style={upperMagSafeStyle}>
                <MagSafeRingProp
                  width={520}
                  height={520}
                  tiltRatio={0.86}
                  reveal={magsafeAmount}
                  lockProgress={lockAmount}
                  pullOffsetX={0}
                  accentColor={theme.secondarySoft}
                />
              </div>
            ) : null}

            {/* ۶. خطوط نشانگر میزان انحراف مرکز (Misalignment Delta) و قفل مرکز */}
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={guideSvgStyle}
            >
              {/* نشانگر فاصله بین دو مرکز هنگام انحراف */}
              {axisShiftOpacity > 0.01 ? (
                <g opacity={axisShiftOpacity * breath}>
                  {/* مرکز سیم‌پیچ ثابت */}
                  <circle
                    cx="540"
                    cy="1030"
                    r="8"
                    fill="none"
                    stroke={theme.primary}
                    strokeWidth="2.5"
                  />
                  {/* مرکز سیم‌پیچ منحرف‌شده */}
                  <circle
                    cx={540 + offsetX}
                    cy={1030 + offsetY - 18}
                    r="8"
                    fill={theme.alert}
                  />
                  {/* خط نشان‌دهنده خطای تراز */}
                  <line
                    x1="540"
                    y1="1030"
                    x2={540 + offsetX}
                    y2={1030 + offsetY - 18}
                    stroke={theme.alert}
                    strokeWidth="3.2"
                    strokeDasharray="8 6"
                  />
                </g>
              ) : null}

              {/* خط‌کش کراس‌هیر تراز کامل بعد از قفل مگ‌سیف */}
              {lockAmount > 0.3 ? (
                <g opacity={clamp((lockAmount - 0.3) * 1.2 * breath, 0, 0.85)}>
                  <line
                    x1="540"
                    y1="785"
                    x2="540"
                    y2="1275"
                    stroke={withAlpha(theme.primary, 0.45)}
                    strokeWidth="1.5"
                    strokeDasharray="10 10"
                  />
                  <line
                    x1="285"
                    y1="1030"
                    x2="795"
                    y2="1030"
                    stroke={withAlpha(theme.primary, 0.45)}
                    strokeWidth="1.5"
                    strokeDasharray="10 10"
                  />
                  <circle cx="540" cy="1030" r="7" fill={theme.glowCore} />
                </g>
              ) : null}
            </svg>
          </DepthLayer>

          {/* لایه پیش‌زمینه افکت‌های نوری ضربه قفل مگ‌سیف */}
          <DepthLayer depth={0.22}>
            <LightShockwave
              x={540 + 124}
              y={1010}
              triggerFrame={heatPeak}
              durationInFrames={36}
              minRadius={34}
              maxRadius={340}
              aspectRatio={0.86}
              ringCount={2}
              color={theme.alert}
              intensity={0.82}
            />
            <LightShockwave
              x={540}
              y={1030}
              triggerFrame={snapLock}
              durationInFrames={48}
              minRadius={50}
              maxRadius={520}
              aspectRatio={0.86}
              ringCount={3}
              strokeWidth={6.5}
              color={theme.primary}
              intensity={1}
            />
            <AnamorphicFlare
              x={540}
              y={1030}
              width={980}
              thickness={7}
              triggerFrame={snapLock}
              durationInFrames={42}
              color={theme.primary}
              intensity={1}
            />
          </DepthLayer>
        </CameraRig>
      </ChromaticImpact>

      {/* فلش لطیف نوری لحظه قفل مگ‌سیف */}
      <CutFlash
        triggerFrame={snapLock}
        durationInFrames={16}
        mode="light-leak"
        color={theme.primary}
        peakOpacity={0.55}
      />

      {/* تیتر فاز ۱: انحراف و هدررفت گرمایی */}
      <KineticTitle
        eyebrow={REEL_COPY.scene5.heatEyebrow}
        text={REEL_COPY.scene5.heatTitle}
        slot="top"
        offsetY={16}
        startFrame={4}
        staggerFrames={4}
        reveal="rise"
        exitFrame={magsafeReveal - 8}
        exitDuration={12}
        fontSize={66}
        highlightColor={theme.alert}
        showAccentLine
      />

      {/* تیتر فاز ۲: قفل دقیق با آهن‌رباهای مگ‌سیف */}
      <KineticTitle
        eyebrow={REEL_COPY.scene5.magsafeEyebrow}
        text={REEL_COPY.scene5.magsafeTitle}
        slot="top"
        offsetY={16}
        startFrame={magsafeReveal + 2}
        staggerFrames={4}
        reveal="scale-pop"
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 4}
        exitDuration={14}
        fontSize={68}
        highlightColor={theme.primary}
        showAccentLine
      />

      {/* نمایشگر افت راندمان در فاز گرما */}
      <HeroCallout
        value={42}
        countFrom={95}
        suffix="٪"
        label="راندمانِ انتقال انرژی"
        unit="اتلاف به شکلِ گرما"
        slot="bottom"
        offsetY={-6}
        startFrame={driftStart + 14}
        countDuration={52}
        exitFrame={magsafeReveal - 4}
        exitDuration={12}
        accentColor={theme.alert}
        valueSize={84}
      />

      {/* نمایشگر بازیابی راندمان پس از قفل دقیق مگ‌سیف */}
      <HeroCallout
        value={98}
        countFrom={42}
        suffix="٪"
        label="هم‌راستاییِ مغناطیسی"
        unit="قفلِ دقیقِ دو سیم‌پیچ"
        slot="bottom"
        offsetY={-6}
        startFrame={snapLock + 2}
        countDuration={28}
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 4}
        exitDuration={14}
        accentColor={theme.success}
        valueSize={86}
      />
    </AbsoluteFill>
  );
};
