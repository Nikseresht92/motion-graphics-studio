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
  DepthLayer,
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
import { SmartphoneProp } from '../props/SmartphoneProp';
import { WirelessPadProp } from '../props/WirelessPadProp';

const { padContact, voiceStart, noSpark, question } = SCENE_OFFSETS.scene1;
const SCENE_DURATION = SCENE_WINDOWS.scene1Hook.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 0.96, panY: -26, tiltX: 4, easing: 'cinematic' },
  { frame: padContact + 10, zoom: 1.04, panY: 8, tiltX: 2, easing: 'cinematic' },
  { frame: noSpark, zoom: 1.14, panY: 42, tiltX: 0, easing: 'dramatic' },
  { frame: question + 14, zoom: 1.24, panY: 66, rotate: -0.9, easing: 'cinematic' },
  { frame: SCENE_DURATION, zoom: 1.28, panY: 74, rotate: -1.2, easing: 'easeOut' },
];

const CAMERA_IMPACTS: CameraImpact[] = [
  {
    frame: padContact,
    intensity: 11,
    duration: 16,
    mode: 'punch',
  },
  {
    frame: noSpark,
    intensity: 13,
    duration: 15,
    mode: 'horizontal',
  },
];

const floorLineStyle: React.CSSProperties = {
  position: 'absolute',
  left: 0,
  right: 0,
  top: 1298,
  height: 2,
  pointerEvents: 'none',
};

const padWrapperStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 300,
  top: 1098,
  width: 600,
  height: 320,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const phoneAnchorBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 185,
  top: 538,
  width: 370,
  height: 688,
  transformOrigin: '50% 85%',
};

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(frame, SCENE_DURATION, 10, SCENE_OVERLAP_FRAMES);

  // ۱. فرود سینمایی گوشی روی پد شارژر در ۳ ثانیه اول (قبل از شروع نریشن)
  const dropSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: MOTION_SPRINGS.heavy,
  });
  const phoneDropY = lerp(-270, 0, clamp(dropSpring, 0, 1.02));
  const hoverFloat =
    frame > padContact + 10
      ? Math.sin((frame - padContact) * 0.048) * 6.5
      : 0;

  // بعد از فرود گوشی روی پد، نور و توان شارژر جان می‌گیرد
  const contactPower = interpolate(
    frame,
    [padContact - 4, padContact + 16],
    [0.14, 0.96],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ۲. قوس الکتریکی شبح‌وار در شکاف هوا که لحظه‌ای ظاهر و بلافاصله باطل/خنثی می‌شود
  const sparkIn = progressInRange(frame, noSpark - 12, noSpark + 2);
  const sparkCancel = progressInRange(frame, noSpark + 2, noSpark + 22);
  const sparkOpacity = clamp(sparkIn * (1 - sparkCancel), 0, 1);

  const slashProgress = resolveEasing('easeOut')(
    progressInRange(frame, noSpark, noSpark + 14)
  );
  const slashFade = 1 - progressInRange(frame, noSpark + 34, noSpark + 56);
  const slashOpacity = clamp(slashProgress * slashFade, 0, 1);

  // ۳. برجسته‌شدن شکاف هوایی خالی در لحظه پرسش نهایی صحنه ۱
  const gapFocus = progressInRange(frame, question - 8, question + 20);
  const breath = breathingWave(frame, 0.055, 0.84, 1.05);

  // شارژ زنده باتری گوشی برای حس پویایی
  const liveCharge = lerp(
    0.48,
    0.66,
    progressInRange(frame, padContact, SCENE_DURATION)
  );

  // استایل‌های محاسبه‌شده خارج از JSX
  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const horizonStyle = useMemo<React.CSSProperties>(
    () => ({
      ...floorLineStyle,
      background: `linear-gradient(90deg, transparent 5%, ${withAlpha(
        theme.primary,
        0.34 * contactPower
      )} 50%, transparent 95%)`,
    }),
    [theme.primary, contactPower]
  );

  const phoneStyle = useMemo<React.CSSProperties>(
    () => ({
      ...phoneAnchorBaseStyle,
      transform: `translate3d(0, ${(phoneDropY + hoverFloat).toFixed(
        2
      )}px, 0) perspective(1100px) rotateX(56deg) rotateZ(-6deg) scale(0.96)`,
    }),
    [phoneDropY, hoverFloat]
  );

  const gapOverlaySvgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  };

  return (
    <AbsoluteFill style={wrapperStyle}>
      <ChromaticImpact triggerFrame={noSpark} durationInFrames={14} maxShiftPx={6}>
        <CameraRig
          keyframes={CAMERA_KEYFRAMES}
          impacts={CAMERA_IMPACTS}
          handheld={0.22}
          handheldSeed={11}
        >
          {/* لایه عمق پس‌زمینه: پرتوهای نور حجمی و هاله محیطی */}
          <DepthLayer depth={-0.35} overscanScale={1.08}>
            <VolumetricRays
              originX={540}
              originY={-40}
              angle={90}
              spread={54}
              rayCount={7}
              length={1520}
              color={theme.primary}
              intensity={0.62 + gapFocus * 0.24}
              seed={101}
            />
            <RimGlow
              x={540}
              y={1140}
              radiusX={420}
              radiusY={240}
              color={theme.primary}
              opacity={0.32 + contactPower * 0.34}
            />
          </DepthLayer>

          {/* لایه میانه (سوژه‌های قهرمان: پد شارژر + شکاف هوا + گوشی تیتانیومی) */}
          <DepthLayer depth={0}>
            {/* خط افق سطح میز استودیو */}
            <div style={horizonStyle} />

            {/* پد شارژر بی‌سیم CNC در پایین */}
            <div style={padWrapperStyle}>
              <WirelessPadProp
                width={600}
                height={320}
                powerLevel={contactPower}
                xrayProgress={0}
                showCable
              />
            </div>

            {/* نور هاله گرم-آبی دقیقاً در شکاف هوایی میان پد و گوشی */}
            <RimGlow
              x={540}
              y={1185}
              radiusX={220}
              radiusY={78}
              color={gapFocus > 0.2 ? theme.secondary : theme.primary}
              opacity={clamp(contactPower * 0.56 * breath, 0, 0.8)}
            />

            {/* گوشی پرچم‌دار معلق با پرسپکتیو سه‌بعدی بالای پد */}
            <div style={phoneStyle}>
              <SmartphoneProp
                width={370}
                height={688}
                xrayProgress={0}
                chargeLevel={liveCharge}
                chargingFlow={contactPower}
                showBatteryHud={false}
              />
            </div>

            {/* افکت گرافیکی قوس الکتریکی باطل‌شده + نشانگر شکاف خالی هوا */}
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={gapOverlaySvgStyle}
            >
              {/* ۱. جرقه‌های شبح‌وار که لحظه‌ای سعی در عبور از هوا دارند و خنثی می‌شوند */}
              {sparkOpacity > 0.01 ? (
                <g opacity={sparkOpacity}>
                  <path
                    d="M 480 1218 L 498 1192 L 484 1170 L 506 1146"
                    fill="none"
                    stroke={theme.alert}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.45"
                  />
                  <path
                    d="M 480 1218 L 498 1192 L 484 1170 L 506 1146"
                    fill="none"
                    stroke={theme.glowCore}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 594 1215 L 574 1188 L 590 1164 L 566 1142"
                    fill="none"
                    stroke={theme.alert}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.45"
                  />
                  <path
                    d="M 594 1215 L 574 1188 L 590 1164 L 566 1142"
                    fill="none"
                    stroke={theme.glowCore}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ) : null}

              {/* ۲. خط برش نوری ابطال جرقه الکتریکی */}
              {slashOpacity > 0.01 ? (
                <g opacity={slashOpacity}>
                  <circle
                    cx="540"
                    cy="1178"
                    r="58"
                    fill="none"
                    stroke={theme.alert}
                    strokeWidth="3.5"
                    strokeDasharray="12 8"
                    opacity="0.72"
                  />
                  <line
                    x1={lerp(540, 488, slashProgress)}
                    y1={lerp(1178, 1226, slashProgress)}
                    x2={lerp(540, 592, slashProgress)}
                    y2={lerp(1178, 1130, slashProgress)}
                    stroke={theme.alert}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <line
                    x1={lerp(540, 488, slashProgress)}
                    y1={lerp(1178, 1226, slashProgress)}
                    x2={lerp(540, 592, slashProgress)}
                    y2={lerp(1178, 1130, slashProgress)}
                    stroke={theme.glowCore}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              ) : null}

              {/* ۳. براکت‌های ظریف اندازه‌گیری شکاف هوا در زمان طرح پرسش */}
              {gapFocus > 0.03 ? (
                <g opacity={gapFocus * 0.85}>
                  <line
                    x1="286"
                    y1="1152"
                    x2="286"
                    y2="1220"
                    stroke={theme.secondary}
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="274"
                    y1="1152"
                    x2="306"
                    y2="1152"
                    stroke={theme.secondary}
                    strokeWidth="2.2"
                  />
                  <line
                    x1="274"
                    y1="1220"
                    x2="306"
                    y2="1220"
                    stroke={theme.secondary}
                    strokeWidth="2.2"
                  />
                  <circle cx="286" cy="1186" r="4.5" fill={theme.glowCore} />
                </g>
              ) : null}
            </svg>
          </DepthLayer>

          {/* لایه پیش‌زمینه نوری: موج شوک لحظه اتصال + فلر لنز آنامورفیک */}
          <DepthLayer depth={0.22}>
            <LightShockwave
              x={540}
              y={1212}
              triggerFrame={padContact}
              durationInFrames={46}
              minRadius={44}
              maxRadius={420}
              aspectRatio={0.4}
              ringCount={3}
              strokeWidth={5.5}
              color={theme.primary}
              intensity={0.95}
            />
            <AnamorphicFlare
              x={540}
              y={1210}
              width={860}
              thickness={5}
              triggerFrame={padContact}
              durationInFrames={36}
              color={theme.primary}
              intensity={0.92}
            />
            <AnamorphicFlare
              x={540}
              y={1178}
              width={740}
              thickness={4.5}
              rotation={-12}
              triggerFrame={noSpark}
              durationInFrames={24}
              color={theme.alert}
              intensity={0.85}
            />
          </DepthLayer>
        </CameraRig>
      </ChromaticImpact>

      {/* لایه تایپوگرافی سینمایی داخل Safe Zone اینستاگرام */}
      <KineticTitle
        eyebrow={REEL_COPY.scene1.eyebrow}
        text={REEL_COPY.scene1.title}
        subtitle={frame >= question - 8 ? REEL_COPY.scene1.subtitle : undefined}
        slot="top"
        offsetY={16}
        startFrame={voiceStart}
        staggerFrames={4}
        reveal="rise"
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 6}
        exitDuration={14}
        fontSize={66}
        highlightColor={theme.primary}
        showAccentLine
      />
    </AbsoluteFill>
  );
};
