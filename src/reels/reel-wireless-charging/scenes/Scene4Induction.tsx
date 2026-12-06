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
import { MagneticFieldProp } from '../props/MagneticFieldProp';
import { SmartphoneProp } from '../props/SmartphoneProp';

const { resonance, batteryFlow, noWire } = SCENE_OFFSETS.scene4;
const SCENE_DURATION = SCENE_WINDOWS.scene4Induction.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 1.0, panY: 36, tiltX: 2, easing: 'cinematic' },
  { frame: resonance + 18, zoom: 1.06, panY: -12, tiltX: 1, easing: 'cinematic' },
  { frame: batteryFlow + 20, zoom: 1.04, panY: -42, rotate: -0.7, easing: 'dramatic' },
  { frame: noWire + 22, zoom: 1.28, panY: 22, rotate: 0.5, easing: 'cinematic' },
  { frame: SCENE_DURATION, zoom: 1.33, panY: 28, rotate: 0.9, easing: 'easeOut' },
];

const CAMERA_IMPACTS: CameraImpact[] = [
  {
    frame: resonance,
    intensity: 10,
    duration: 15,
    mode: 'punch',
  },
  {
    frame: batteryFlow,
    intensity: 8,
    duration: 14,
    mode: 'punch',
  },
];

const lowerCoilStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 235,
  top: 1228,
  width: 470,
  height: 306,
};

const fieldWrapperStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 390,
  top: 865,
  width: 780,
  height: 650,
};

const upperCoilBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 235,
  top: 842,
  width: 470,
  height: 306,
};

const batteryPhoneBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 142,
  top: 410,
  width: 284,
  height: 528,
  transformOrigin: '50% 60%',
};

const overlaySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export const Scene4Induction: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(
    frame,
    SCENE_DURATION,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // ۱. تشدید القایی حلقه بالایی (گیرنده) پس از دریافت میدان متغیر
  const resSpring = spring({
    frame: Math.max(0, frame - resonance),
    fps,
    config: MOTION_SPRINGS.snappy,
  });
  const resonanceLevel = clamp(resSpring, 0, 1);

  // ۲. جریان برق القایی مستقیم از حلقه گیرنده به هسته باتری
  const flowProgress = resolveEasing('easeOut')(
    progressInRange(frame, batteryFlow - 8, batteryFlow + 24)
  );
  const liveCharge = lerp(
    0.42,
    0.86,
    progressInRange(frame, batteryFlow - 4, SCENE_DURATION - 16)
  );

  // ۳. فاز تاکید «بدون یک سیم وسط» — فوکوس دوربین روی شکاف خالص و شفاف هوا
  const airGapFocus = progressInRange(frame, noWire - 6, noWire + 22);
  const breath = breathingWave(frame, 0.06, 0.85, 1.05);
  const conduitDash = -frame * 5.2;

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const upperCoilStyle = useMemo<React.CSSProperties>(
    () => ({
      ...upperCoilBaseStyle,
      transform: `translate3d(0, ${(
        Math.sin(frame * 0.05) * 4 -
        airGapFocus * 12
      ).toFixed(2)}px, 0)`,
    }),
    [frame, airGapFocus]
  );

  const phoneBatteryStyle = useMemo<React.CSSProperties>(
    () => ({
      ...batteryPhoneBaseStyle,
      opacity: clamp(0.16 + flowProgress * 0.84 - airGapFocus * 0.35, 0, 1),
      transform: `translate3d(0, ${lerp(24, -18, flowProgress).toFixed(
        2
      )}px, 0) scale(${lerp(0.88, 0.96, flowProgress).toFixed(4)})`,
    }),
    [flowProgress, airGapFocus]
  );

  const gapMeasureOpacity = interpolate(
    frame,
    [noWire - 4, noWire + 16, SCENE_DURATION - 18, SCENE_DURATION],
    [0, 0.92, 0.92, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={wrapperStyle}>
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        impacts={CAMERA_IMPACTS}
        handheld={0.22}
        handheldSeed={44}
      >
        {/* لایه پس‌زمینه عمقی */}
        <DepthLayer depth={-0.34} overscanScale={1.08}>
          <VolumetricRays
            originX={540}
            originY={1400}
            angle={-90}
            spread={64}
            rayCount={7}
            length={1500}
            color={flowProgress > 0.3 ? theme.secondary : theme.primary}
            intensity={0.52 + resonanceLevel * 0.28}
            seed={404}
          />
          <RimGlow
            x={540}
            y={1140}
            radiusX={440}
            radiusY={360}
            color={theme.primary}
            opacity={0.38 + resonanceLevel * 0.26}
          />
          <RimGlow
            x={540}
            y={740}
            radiusX={340}
            radiusY={250}
            color={theme.success}
            opacity={flowProgress * 0.36}
          />
        </DepthLayer>

        {/* لایه اصلی: سیم‌پیچ فرستنده + میدان القایی + سیم‌پیچ گیرنده + هسته باتری */}
        <DepthLayer depth={0}>
          {/* هسته گوشی X-Ray با باتری لیتیومی زنده در بالا */}
          <div style={phoneBatteryStyle}>
            <SmartphoneProp
              width={284}
              height={528}
              xrayProgress={1}
              chargeLevel={liveCharge}
              chargingFlow={flowProgress}
              showBatteryHud
              showCoilBayOutline={false}
            />
          </div>

          {/* سیم‌پیچ فرستنده (پایین) */}
          <div style={lowerCoilStyle}>
            <CopperCoilProp
              width={470}
              height={306}
              tiltRatio={0.42}
              role="transmitter"
              currentIntensity={0.95}
              alternatingAC
              showFerrite
              showLeads
            />
          </div>

          {/* میدان مغناطیسی توروئیدی پل‌زننده میان دو سیم‌پیچ */}
          <div style={fieldWrapperStyle}>
            <MagneticFieldProp
              width={780}
              height={650}
              strength={0.95}
              oscillatePolarity
              couplingReach={1.15}
            />
          </div>

          {/* سیم‌پیچ گیرنده (بالا) در حال تشدید و تولید جریان برق القایی */}
          <div style={upperCoilStyle}>
            <CopperCoilProp
              width={470}
              height={306}
              tiltRatio={0.42}
              role="receiver"
              currentIntensity={0.18 + resonanceLevel * 0.82}
              alternatingAC={false}
              resonanceLevel={resonanceLevel}
              pulseColor={theme.secondary}
              showFerrite
              showLeads={false}
            />
          </div>

          {/* خطوط انتقال انرژی القایی از سیم‌پیچ گیرنده به باتری + نشانگر شکاف بی‌سیم */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={overlaySvgStyle}
          >
            {/* مجاری انرژی القایی که از سیم‌پیچ گیرنده مستقیم وارد باتری می‌شوند */}
            {flowProgress > 0.04 ? (
              <g opacity={clamp(flowProgress * (1 - airGapFocus * 0.35), 0, 1)}>
                {/* خط راست انرژی */}
                <path
                  d="M 562 928 C 562 872, 586 832, 586 782"
                  fill="none"
                  stroke={theme.secondary}
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                <path
                  d="M 562 928 C 562 872, 586 832, 586 782"
                  fill="none"
                  stroke={theme.secondary}
                  strokeWidth="3.2"
                  strokeDasharray="16 20"
                  strokeDashoffset={conduitDash}
                  strokeLinecap="round"
                />
                {/* خط چپ انرژی */}
                <path
                  d="M 518 928 C 518 872, 494 832, 494 782"
                  fill="none"
                  stroke={theme.success}
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                <path
                  d="M 518 928 C 518 872, 494 832, 494 782"
                  fill="none"
                  stroke={theme.glowCore}
                  strokeWidth="2.8"
                  strokeDasharray="14 22"
                  strokeDashoffset={conduitDash - 10}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {/* نشانگر دقیق شکاف هوای کاملاً خالی (بدون هیچ سیمی وسط) */}
            {gapMeasureOpacity > 0.01 ? (
              <g opacity={gapMeasureOpacity * breath}>
                {/* خط افقی درخشش شکاف خالص هوا */}
                <line
                  x1="240"
                  y1="1185"
                  x2="840"
                  y2="1185"
                  stroke={withAlpha(theme.primary, 0.36)}
                  strokeWidth="1.6"
                  strokeDasharray="12 12"
                />
                {/* نشانگر ابعاد سمت چپ شکاف */}
                <line
                  x1="248"
                  y1="1038"
                  x2="248"
                  y2="1332"
                  stroke={theme.primary}
                  strokeWidth="2.4"
                />
                <line
                  x1="234"
                  y1="1038"
                  x2="264"
                  y2="1038"
                  stroke={theme.primary}
                  strokeWidth="2.4"
                />
                <line
                  x1="234"
                  y1="1332"
                  x2="264"
                  y2="1332"
                  stroke={theme.primary}
                  strokeWidth="2.4"
                />
                <circle cx="248" cy="1185" r="6" fill={theme.glowCore} />
              </g>
            ) : null}
          </svg>
        </DepthLayer>

        {/* لایه پیش‌زمینه افکت‌های نوری */}
        <DepthLayer depth={0.2}>
          <LightShockwave
            x={540}
            y={990}
            triggerFrame={resonance}
            durationInFrames={44}
            minRadius={36}
            maxRadius={420}
            aspectRatio={0.42}
            ringCount={3}
            color={theme.secondary}
            intensity={0.94}
          />
          <AnamorphicFlare
            x={540}
            y={990}
            width={820}
            thickness={5}
            triggerFrame={resonance}
            durationInFrames={36}
            color={theme.secondary}
            intensity={0.86}
          />
          <LightShockwave
            x={540}
            y={740}
            triggerFrame={batteryFlow}
            durationInFrames={38}
            minRadius={28}
            maxRadius={310}
            aspectRatio={0.75}
            ringCount={2}
            color={theme.success}
            intensity={0.82}
          />
        </DepthLayer>
      </CameraRig>

      {/* تیتر فاز ۱: تبدیل لرزش میدان به جریان برق */}
      <KineticTitle
        eyebrow={REEL_COPY.scene4.eyebrow}
        text={REEL_COPY.scene4.title}
        slot="top"
        offsetY={14}
        startFrame={4}
        staggerFrames={4}
        reveal="rise"
        exitFrame={noWire - 8}
        exitDuration={12}
        fontSize={64}
        highlightColor={theme.secondary}
        showAccentLine
      />

      {/* تیتر فاز ۲: بدون اینکه یک سیم وسط باشه */}
      <KineticTitle
        eyebrow="انتقال از طریقِ هوا"
        text={REEL_COPY.scene4.noWireTitle}
        slot="top"
        offsetY={14}
        startFrame={noWire}
        staggerFrames={4}
        reveal="scale-pop"
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 4}
        exitDuration={14}
        fontSize={68}
        highlightColor={theme.primary}
        showAccentLine
      />

      {/* نمایشگر عددی لطیف شارژ در حال افزایش در پایین Safe Zone */}
      <HeroCallout
        value={86}
        countFrom={42}
        suffix="٪"
        unit="شارژ القایی فعال"
        slot="bottom"
        offsetY={-10}
        startFrame={batteryFlow}
        countDuration={75}
        exitFrame={noWire - 6}
        exitDuration={12}
        accentColor={theme.success}
        valueSize={78}
      />
    </AbsoluteFill>
  );
};
