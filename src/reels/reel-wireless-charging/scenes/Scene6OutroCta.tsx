import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  AnamorphicFlare,
  CameraKeyframe,
  CameraRig,
  CtaChoice,
  DepthLayer,
  KineticTitle,
  LightShockwave,
  MinimalCtaBar,
  RimGlow,
  VolumetricRays,
  breathingWave,
  sceneEnvelope,
  useCinemaTheme,
} from '../../../engine';
import {
  PAGE_HANDLE,
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { CopperCoilProp } from '../props/CopperCoilProp';
import { MagSafeRingProp } from '../props/MagSafeRingProp';
import { MagneticFieldProp } from '../props/MagneticFieldProp';

const { choice1, choice2, follow } = SCENE_OFFSETS.scene6;
const SCENE_DURATION = SCENE_WINDOWS.scene6OutroCta.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 1.06, panY: 22, rotate: -0.6, easing: 'cinematic' },
  { frame: Math.round(SCENE_DURATION * 0.45), zoom: 1.0, panY: 0, rotate: 0, easing: 'cinematic' },
  { frame: SCENE_DURATION, zoom: 1.04, panY: -10, rotate: 0.5, easing: 'easeOut' },
];

const heroUnitBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 250,
  top: 525,
  width: 500,
  height: 500,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const heroFieldStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 330,
  top: 495,
  width: 660,
  height: 540,
};

const heroCoilStyle: React.CSSProperties = {
  position: 'absolute',
  left: 500 / 2 - 205,
  top: 500 / 2 - 150,
  width: 410,
  height: 266,
};

const heroMagSafeStyle: React.CSSProperties = {
  position: 'absolute',
  left: 500 / 2 - 235,
  top: 500 / 2 - 216,
  width: 470,
  height: 470,
};

export const Scene6OutroCta: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(frame, SCENE_DURATION, SCENE_OVERLAP_FRAMES, 18);
  const breath = breathingWave(frame, 0.045, 0.92, 1.04);
  const floatY = Math.sin(frame * 0.04) * 7;

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const heroGroupStyle = useMemo<React.CSSProperties>(
    () => ({
      ...heroUnitBaseStyle,
      transform: `translate3d(0, ${floatY.toFixed(2)}px, 0) scale(${(
        0.92 * breath
      ).toFixed(4)})`,
    }),
    [floatY, breath]
  );

  const ctaChoices = useMemo<CtaChoice[]>(
    () => [
      {
        badge: '1',
        label: REEL_COPY.scene6.choice1Label,
        accentColor: theme.primary,
      },
      {
        badge: '2',
        label: REEL_COPY.scene6.choice2Label,
        accentColor: theme.secondary,
      },
    ],
    [theme.primary, theme.secondary]
  );

  return (
    <AbsoluteFill style={wrapperStyle}>
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        handheld={0.18}
        handheldSeed={66}
      >
        {/* لایه عمق پس‌زمینه: پرتوهای استودیویی و هاله پشت ماژول قهرمان */}
        <DepthLayer depth={-0.3} overscanScale={1.08}>
          <VolumetricRays
            originX={540}
            originY={-40}
            angle={90}
            spread={56}
            rayCount={7}
            length={1480}
            color={theme.primary}
            intensity={0.62}
            seed={606}
          />
          <RimGlow
            x={540}
            y={760}
            radiusX={390}
            radiusY={340}
            color={theme.primary}
            opacity={0.48}
          />
          <RimGlow
            x={540}
            y={780}
            radiusX={240}
            radiusY={210}
            color={theme.secondary}
            opacity={0.32}
          />
        </DepthLayer>

        {/* لایه میانه: مجسمه سینمایی ماژول قفل‌شده مگ‌سیف + سیم‌پیچ مسی در نیمه بالایی */}
        <DepthLayer depth={0}>
          <div style={heroFieldStyle}>
            <MagneticFieldProp
              width={660}
              height={540}
              strength={0.62}
              oscillatePolarity
              couplingReach={0.78}
            />
          </div>

          <div style={heroGroupStyle}>
            <div style={heroMagSafeStyle}>
              <MagSafeRingProp
                width={470}
                height={470}
                tiltRatio={0.88}
                reveal={1}
                lockProgress={1}
                pullOffsetX={0}
              />
            </div>
            <div style={heroCoilStyle}>
              <CopperCoilProp
                width={410}
                height={266}
                tiltRatio={0.88}
                role="transmitter"
                currentIntensity={0.88}
                alternatingAC
                showFerrite
                showLeads={false}
              />
            </div>
          </div>
        </DepthLayer>

        {/* لایه پیش‌زمینه افکت‌های نوری هماهنگ با بیان گزینه‌های ۱، ۲ و دعوت به فالو */}
        <DepthLayer depth={0.2}>
          <LightShockwave
            x={540}
            y={758}
            triggerFrame={choice1}
            durationInFrames={40}
            minRadius={44}
            maxRadius={390}
            aspectRatio={0.88}
            ringCount={2}
            color={theme.primary}
            intensity={0.84}
          />
          <LightShockwave
            x={540}
            y={758}
            triggerFrame={choice2}
            durationInFrames={40}
            minRadius={44}
            maxRadius={410}
            aspectRatio={0.88}
            ringCount={2}
            color={theme.secondary}
            intensity={0.84}
          />
          <AnamorphicFlare
            x={540}
            y={758}
            width={820}
            thickness={4.5}
            triggerFrame={follow}
            durationInFrames={44}
            color={theme.primary}
            intensity={0.78}
          />
        </DepthLayer>
      </CameraRig>

      {/* تیتر جمع‌بندی کوتاه در بالای Safe Zone */}
      <KineticTitle
        eyebrow={REEL_COPY.scene6.heroEyebrow}
        text={REEL_COPY.scene6.heroTitle}
        slot="top"
        offsetY={-4}
        startFrame={4}
        staggerFrames={4}
        reveal="rise"
        fontSize={56}
        highlightColor={theme.primary}
        showAccentLine
      />

      {/* نوار تعامل سریع دوگزینه‌ای + دعوت به فالو داخل Safe Zone پایین */}
      <MinimalCtaBar
        prompt={REEL_COPY.scene6.ctaPrompt}
        choices={ctaChoices}
        followText={REEL_COPY.scene6.followText}
        handle={PAGE_HANDLE}
        startFrame={Math.max(12, choice1 - 24)}
        bottomOffset={12}
      />
    </AbsoluteFill>
  );
};
