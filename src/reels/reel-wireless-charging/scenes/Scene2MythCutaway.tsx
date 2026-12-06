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
import { SmartphoneProp } from '../props/SmartphoneProp';
import { WirelessPadProp } from '../props/WirelessPadProp';

const { scanSweep, xrayOpen } = SCENE_OFFSETS.scene2;
const SCENE_DURATION = SCENE_WINDOWS.scene2MythCutaway.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 1.0, panY: 22, tiltX: 0, easing: 'cinematic' },
  { frame: scanSweep - 6, zoom: 1.07, panY: -10, tiltX: 2, easing: 'cinematic' },
  { frame: xrayOpen + 26, zoom: 1.15, panY: 28, tiltX: 4, rotate: 0.8, easing: 'dramatic' },
  { frame: SCENE_DURATION, zoom: 1.21, panY: 40, tiltX: 3, rotate: 1.1, easing: 'easeOut' },
];

const CAMERA_IMPACTS: CameraImpact[] = [
  {
    frame: scanSweep,
    intensity: 14,
    duration: 16,
    mode: 'horizontal',
  },
  {
    frame: xrayOpen + 10,
    intensity: 9,
    duration: 14,
    mode: 'punch',
  },
];

const padBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 300,
  top: 1170,
  width: 600,
  height: 320,
};

const lowerCoilBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 220,
  top: 1168,
  width: 440,
  height: 286,
};

const upperCoilBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 220,
  top: 760,
  width: 440,
  height: 286,
};

const phoneBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 180,
  top: 520,
  width: 360,
  height: 670,
  transformOrigin: '50% 60%',
};

const fullSvgOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export const Scene2MythCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(
    frame,
    SCENE_DURATION,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // ۱. فاز اول: امواج پراکنده شبیه وای‌فای (باور اشتباه) که تا لحظه اسکن پخش می‌شوند
  const mythFadeOut = 1 - progressInRange(frame, scanSweep - 2, scanSweep + 14);
  const mythOpacity = clamp(
    progressInRange(frame, 4, 22) * mythFadeOut,
    0,
    1
  );

  // ۲. خط اسکن اپتیکال X-Ray که از بالا به پایین صفحه می‌گذرد و باور وای‌فای را می‌برد
  const sweepT = resolveEasing('dramatic')(
    progressInRange(frame, scanSweep - 4, scanSweep + 28)
  );
  const scanLineY = lerp(340, 1520, sweepT);
  const scanVisible = frame >= scanSweep - 4 && frame <= scanSweep + 30;

  // ۳. فاز دوم: باز شدن X-Ray گوشی و پد و نمایان شدن دو سیم‌پیچ مسی روبه‌روی هم
  const xraySpring = spring({
    frame: Math.max(0, frame - xrayOpen),
    fps,
    config: MOTION_SPRINGS.cinematic,
  });
  const xrayAmount = clamp(xraySpring, 0, 1);

  const phoneLiftY = lerp(120, -48, xrayAmount);
  const phoneTiltX = lerp(48, 54, xrayAmount);
  const coilsOpacity = clamp(
    progressInRange(frame, xrayOpen + 4, xrayOpen + 24),
    0,
    1
  );
  const upperCoilY = lerp(60, 0, xrayAmount);
  const lowerCoilY = lerp(24, 0, xrayAmount);
  const breath = breathingWave(frame, 0.055, 0.85, 1.04);

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const phoneWrapperStyle = useMemo<React.CSSProperties>(
    () => ({
      ...phoneBaseStyle,
      transform: `translate3d(0, ${phoneLiftY.toFixed(
        2
      )}px, 0) perspective(1100px) rotateX(${phoneTiltX.toFixed(
        1
      )}deg) scale(0.95)`,
    }),
    [phoneLiftY, phoneTiltX]
  );

  const upperCoilStyle = useMemo<React.CSSProperties>(
    () => ({
      ...upperCoilBaseStyle,
      opacity: coilsOpacity,
      transform: `translate3d(0, ${upperCoilY.toFixed(2)}px, 0) scale(${lerp(
        0.84,
        0.92,
        xrayAmount
      ).toFixed(4)})`,
    }),
    [coilsOpacity, upperCoilY, xrayAmount]
  );

  const lowerCoilStyle = useMemo<React.CSSProperties>(
    () => ({
      ...lowerCoilBaseStyle,
      opacity: coilsOpacity,
      transform: `translate3d(0, ${lowerCoilY.toFixed(2)}px, 0) scale(${lerp(
        0.84,
        0.94,
        xrayAmount
      ).toFixed(4)})`,
    }),
    [coilsOpacity, lowerCoilY, xrayAmount]
  );

  const activeAccent = xrayAmount > 0.25 ? theme.secondary : theme.alert;

  return (
    <AbsoluteFill style={wrapperStyle}>
      <ChromaticImpact triggerFrame={scanSweep} durationInFrames={14} maxShiftPx={6.5}>
        <CameraRig
          keyframes={CAMERA_KEYFRAMES}
          impacts={CAMERA_IMPACTS}
          handheld={0.22}
          handheldSeed={22}
        >
          {/* لایه عمقی نورپردازی پس‌زمینه */}
          <DepthLayer depth={-0.32} overscanScale={1.08}>
            <VolumetricRays
              originX={540}
              originY={-60}
              angle={90}
              spread={58}
              rayCount={7}
              length={1560}
              color={activeAccent}
              intensity={0.54 + xrayAmount * 0.25}
              seed={202}
            />
            <RimGlow
              x={540}
              y={1040}
              radiusX={440}
              radiusY={360}
              color={xrayAmount > 0.2 ? theme.secondary : theme.alert}
              opacity={0.34 + xrayAmount * 0.26}
            />
          </DepthLayer>

          {/* لایه سوژه‌های اصلی */}
          <DepthLayer depth={0}>
            {/* ۱. گرافیک امواج پراکنده شبیه وای‌فای (باور اشتباه) */}
            {mythOpacity > 0.01 ? (
              <svg
                width={1080}
                height={1920}
                viewBox="0 0 1080 1920"
                style={fullSvgOverlayStyle}
              >
                <g opacity={mythOpacity}>
                  {/* امواج کمانی وای‌فای که بی‌هدف در هوا پخش می‌شوند */}
                  {[0, 1, 2, 3, 4].map((idx) => {
                    const waveCycle = (frame * 0.025 + idx * 0.2) % 1;
                    const r = lerp(70, 390, waveCycle);
                    const waveAlpha =
                      Math.sin(waveCycle * Math.PI) * (1 - waveCycle * 0.35);

                    return (
                      <g key={idx} opacity={waveAlpha}>
                        {/* کمان بالایی شبه وای‌فای */}
                        <path
                          d={`M ${(540 - r * 0.72).toFixed(1)} ${(
                            1180 -
                            r * 0.68
                          ).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(
                            1
                          )} 0 0 1 ${(540 + r * 0.72).toFixed(1)} ${(
                            1180 -
                            r * 0.68
                          ).toFixed(1)}`}
                          fill="none"
                          stroke={theme.alert}
                          strokeWidth={lerp(7, 2, waveCycle)}
                          strokeLinecap="round"
                        />
                        {/* امواج جانبی پراکنده */}
                        <circle
                          cx="540"
                          cy="1180"
                          r={r}
                          fill="none"
                          stroke={withAlpha(theme.alert, 0.38)}
                          strokeWidth="1.8"
                          strokeDasharray="16 22"
                        />
                      </g>
                    );
                  })}

                  {/* علامت ضربدر ابطال در لحظه رسیدن اسکن */}
                  {frame >= scanSweep - 16 ? (
                    <g
                      opacity={interpolate(
                        frame,
                        [scanSweep - 16, scanSweep - 4],
                        [0, 0.95],
                        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                      )}
                    >
                      <line
                        x1="468"
                        y1="890"
                        x2="612"
                        y2="1034"
                        stroke={theme.alert}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <line
                        x1="612"
                        y1="890"
                        x2="468"
                        y2="1034"
                        stroke={theme.alert}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : null}
                </g>
              </svg>
            ) : null}

            {/* ۲. پد شارژر پایینی که شیشه‌اش در حالت X-Ray بالا می‌رود */}
            <div style={padBaseStyle}>
              <WirelessPadProp
                width={600}
                height={320}
                powerLevel={0.75}
                xrayProgress={xrayAmount}
                showCable
              />
            </div>

            {/* ۳. سیم‌پیچ مسی پایینی (فرستنده داخل پد) */}
            <div style={lowerCoilStyle}>
              <CopperCoilProp
                width={440}
                height={286}
                tiltRatio={0.42}
                role="transmitter"
                currentIntensity={xrayAmount * 0.72}
                alternatingAC
                showFerrite
                showLeads
              />
            </div>

            {/* ۴. محور نوری هم‌راستایی عمودی میان دو سیم‌پیچ مسی */}
            {coilsOpacity > 0.04 ? (
              <svg
                width={1080}
                height={1920}
                viewBox="0 0 1080 1920"
                style={fullSvgOverlayStyle}
              >
                <g opacity={coilsOpacity * 0.78 * breath}>
                  <line
                    x1="540"
                    y1="910"
                    x2="540"
                    y2="1310"
                    stroke={theme.primary}
                    strokeWidth="2"
                    strokeDasharray="10 10"
                    strokeDashoffset={-frame * 1.5}
                  />
                  {/* رینگ‌های کوچک تراز روی محور مرکزی */}
                  <ellipse
                    cx="540"
                    cy="1110"
                    rx="72"
                    ry="28"
                    fill="none"
                    stroke={withAlpha(theme.secondary, 0.52)}
                    strokeWidth="1.6"
                    strokeDasharray="8 8"
                  />
                  {/* برچسب‌های راهنمای ظریف سیم‌پیچ‌ها */}
                  <circle cx="540" cy="912" r="5" fill={theme.secondary} />
                  <circle cx="540" cy="1312" r="5" fill={theme.primary} />
                </g>
              </svg>
            ) : null}

            {/* ۵. گوشی نیمه‌شفاف X-Ray در بالا */}
            <div style={phoneWrapperStyle}>
              <SmartphoneProp
                width={360}
                height={670}
                xrayProgress={xrayAmount}
                chargeLevel={0.62}
                chargingFlow={xrayAmount * 0.55}
                showBatteryHud={false}
              />
            </div>

            {/* ۶. سیم‌پیچ مسی بالایی (گیرنده پشت گوشی) */}
            <div style={upperCoilStyle}>
              <CopperCoilProp
                width={440}
                height={286}
                tiltRatio={0.42}
                role="receiver"
                currentIntensity={xrayAmount * 0.58}
                alternatingAC
                showFerrite
                showLeads={false}
              />
            </div>

            {/* ۷. پرتو لیزر اسکن X-Ray در حال عبور از بالا به پایین */}
            {scanVisible ? (
              <AnamorphicFlare
                x={540}
                y={scanLineY}
                width={1040}
                thickness={7}
                color={theme.primary}
                intensity={0.95}
              />
            ) : null}
          </DepthLayer>

          {/* لایه پیش‌زمینه افکت‌های نوری */}
          <DepthLayer depth={0.2}>
            <LightShockwave
              x={540}
              y={1110}
              triggerFrame={xrayOpen + 10}
              durationInFrames={44}
              minRadius={42}
              maxRadius={460}
              aspectRatio={0.48}
              ringCount={2}
              color={theme.secondary}
              intensity={0.88}
            />
            <AnamorphicFlare
              x={540}
              y={910}
              width={720}
              thickness={4.5}
              triggerFrame={xrayOpen + 12}
              durationInFrames={36}
              color={theme.secondary}
              intensity={0.82}
            />
          </DepthLayer>
        </CameraRig>
      </ChromaticImpact>

      {/* فلش نوری عبور اسکنر X-Ray */}
      <CutFlash
        triggerFrame={scanSweep - 2}
        durationInFrames={20}
        mode="sweep"
        color={theme.primary}
        peakOpacity={0.68}
      />

      {/* تیتر فاز ۱: ابطال باور وای‌فای */}
      <KineticTitle
        eyebrow={REEL_COPY.scene2.mythEyebrow}
        text={REEL_COPY.scene2.mythTitle}
        slot="top"
        offsetY={16}
        startFrame={4}
        staggerFrames={4}
        reveal="blur-in"
        exitFrame={scanSweep - 4}
        exitDuration={12}
        fontSize={62}
        highlightColor={theme.alert}
        showAccentLine
      />

      {/* تیتر فاز ۲: آشکارسازی دو حلقه مسی */}
      <KineticTitle
        eyebrow={REEL_COPY.scene2.truthEyebrow}
        text={REEL_COPY.scene2.truthTitle}
        slot="top"
        offsetY={16}
        startFrame={xrayOpen + 4}
        staggerFrames={4}
        reveal="rise"
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 4}
        exitDuration={14}
        fontSize={66}
        highlightColor={theme.secondary}
        showAccentLine
      />
    </AbsoluteFill>
  );
};
