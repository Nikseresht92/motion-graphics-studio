import React, { useMemo } from 'react';
import {
  AbsoluteFill,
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
} from '../../../engine';
import {
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { CopperCoilProp } from '../props/CopperCoilProp';
import { MagneticFieldProp } from '../props/MagneticFieldProp';
import { WaterRippleProp } from '../props/WaterRippleProp';

const { acStart, fluxBloom, waterMorph } = SCENE_OFFSETS.scene3;
const SCENE_DURATION = SCENE_WINDOWS.scene3FieldRipple.duration;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, zoom: 1.12, panY: 54, tiltX: 4, easing: 'cinematic' },
  { frame: fluxBloom + 18, zoom: 1.24, panY: 16, tiltX: 6, rotate: -1.1, easing: 'dramatic' },
  { frame: waterMorph + 18, zoom: 1.02, panY: -22, tiltX: 2, rotate: 0.5, easing: 'cinematic' },
  { frame: SCENE_DURATION, zoom: 1.08, panY: -34, tiltX: 1, rotate: 0.9, easing: 'easeOut' },
];

const CAMERA_IMPACTS: CameraImpact[] = [
  {
    frame: fluxBloom,
    intensity: 10,
    duration: 16,
    mode: 'punch',
  },
];

const coilHolderBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 270,
  top: 1015,
  width: 540,
  height: 350,
};

const fieldHolderBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 410,
  top: 760,
  width: 820,
  height: 690,
};

const waterHolderBaseStyle: React.CSSProperties = {
  position: 'absolute',
  left: 540 - 500,
  top: 900,
  width: 1000,
  height: 540,
};

const polaritySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

export const Scene3FieldRipple: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useCinemaTheme();

  const envelope = sceneEnvelope(
    frame,
    SCENE_DURATION,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  // ۱. روشن شدن جریان متناوب AC داخل سیم‌پیچ فرستنده
  const acRamp = resolveEasing('easeOut')(
    progressInRange(frame, acStart - 6, acStart + 22)
  );

  // ۲. بازشدن حجمی میدان مغناطیسی توروئیدی از روی سیم‌پیچ
  const fluxSpring = spring({
    frame: Math.max(0, frame - fluxBloom),
    fps,
    config: MOTION_SPRINGS.cinematic,
  });
  const fluxStrength = clamp(fluxSpring, 0, 1);

  // ۳. مورف نرم به سطح آب استخر و موج‌های هم‌مرکز
  const waterT = resolveEasing('cinematic')(
    progressInRange(frame, waterMorph - 6, waterMorph + 28)
  );

  // در حالت استخر، سیم‌پیچ به‌آرامی زیر سطح آب آینه‌ای می‌رود و منبع ارتعاش باقی می‌ماند
  const coilOpacity = lerp(1, 0.34, waterT);
  const coilScale = lerp(1, 0.72, waterT);
  const fieldActive = fluxStrength * lerp(1, 0.32, waterT);

  // موج سینوسی تغییر قطبیت AC برای نشانگر موجی ظریف کنار سیم‌پیچ
  const acPolarity = Math.sin(frame * 0.14);
  const activeKeyColor = acPolarity >= 0 ? theme.primary : theme.secondary;
  const breath = breathingWave(frame, 0.055, 0.86, 1.05);

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({ opacity: envelope }),
    [envelope]
  );

  const coilStyle = useMemo<React.CSSProperties>(
    () => ({
      ...coilHolderBaseStyle,
      opacity: coilOpacity,
      transform: `scale(${coilScale.toFixed(4)})`,
    }),
    [coilOpacity, coilScale]
  );

  const waterStyle = useMemo<React.CSSProperties>(
    () => ({
      ...waterHolderBaseStyle,
      opacity: waterT,
      transform: `scale(${lerp(0.86, 1.02, waterT).toFixed(4)})`,
    }),
    [waterT]
  );

  // مسیر موج سینوسی زنده جریان AC در بالای سیم‌پیچ (فقط در فاز اول صحنه ۳)
  const acSinePath = useMemo(() => {
    const pts: string[] = [];
    const startX = 350;
    const width = 380;
    const baseY = 820;
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const x = startX + t * width;
      const env = Math.sin(t * Math.PI);
      const y = baseY + Math.sin(t * Math.PI * 4 - frame * 0.24) * 28 * env;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [frame]);

  return (
    <AbsoluteFill style={wrapperStyle}>
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        impacts={CAMERA_IMPACTS}
        handheld={0.24}
        handheldSeed={33}
      >
        {/* لایه عمق پس‌زمینه: پرتوهای نور حجمی هماهنگ با قطبیت میدان */}
        <DepthLayer depth={-0.34} overscanScale={1.08}>
          <VolumetricRays
            originX={540}
            originY={1260}
            angle={-90}
            spread={74}
            rayCount={7}
            length={1380}
            color={activeKeyColor}
            intensity={0.44 + fluxStrength * 0.36}
            seed={303}
          />
          <RimGlow
            x={540}
            y={1160}
            radiusX={460}
            radiusY={310}
            color={activeKeyColor}
            opacity={0.34 + acRamp * 0.32}
          />
        </DepthLayer>

        {/* لایه میانه: سیم‌پیچ فرستنده + میدان توروئیدی + سطح استخر آب */}
        <DepthLayer depth={0}>
          {/* سیم‌پیچ مسی فرستنده با جزئیات کامل */}
          <div style={coilStyle}>
            <CopperCoilProp
              width={540}
              height={350}
              tiltRatio={0.43}
              role="transmitter"
              currentIntensity={0.2 + acRamp * 0.8}
              alternatingAC
              showFerrite
              showLeads
            />
          </div>

          {/* میدان مغناطیسی توروئیدی سه‌بعدی در حال نوسان قطبیت */}
          <div style={fieldHolderBaseStyle}>
            <MagneticFieldProp
              width={820}
              height={690}
              strength={fieldActive}
              oscillatePolarity
              couplingReach={1.04}
            />
          </div>

          {/* موج سینوسی ظریف نشانگر جریان متناوب (AC) بالای میدان */}
          {acRamp > 0.05 && waterT < 0.85 ? (
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={polaritySvgStyle}
            >
              <g opacity={clamp(acRamp * (1 - waterT * 1.2) * 0.72 * breath, 0, 1)}>
                <path
                  d={acSinePath}
                  fill="none"
                  stroke={activeKeyColor}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle
                  cx={540}
                  cy={820 + Math.sin(Math.PI * 2 - frame * 0.24) * 28}
                  r="6"
                  fill={theme.glowCore}
                />
              </g>
            </svg>
          ) : null}

          {/* سطح آب آینه‌ای تیره با امواج هم‌مرکز (تشبیه استخر آب) */}
          <div style={waterStyle}>
            <WaterRippleProp
              width={1000}
              height={540}
              intensity={waterT}
              speed={1.12}
              showResonatorRing
            />
          </div>
        </DepthLayer>

        {/* لایه پیش‌زمینه نوری */}
        <DepthLayer depth={0.22}>
          <LightShockwave
            x={540}
            y={1168}
            triggerFrame={fluxBloom}
            durationInFrames={46}
            minRadius={44}
            maxRadius={470}
            aspectRatio={0.42}
            ringCount={3}
            color={theme.primary}
            intensity={0.92}
          />
          <LightShockwave
            x={540}
            y={1168}
            triggerFrame={waterMorph + 4}
            durationInFrames={52}
            minRadius={36}
            maxRadius={510}
            aspectRatio={0.41}
            ringCount={3}
            color={theme.secondary}
            intensity={0.85}
          />
          <AnamorphicFlare
            x={540}
            y={1165}
            width={880}
            thickness={5}
            triggerFrame={fluxBloom}
            durationInFrames={40}
            color={theme.primary}
            intensity={0.88}
          />
        </DepthLayer>
      </CameraRig>

      {/* تیتر فاز ۱: میدان مغناطیسی متغیر */}
      <KineticTitle
        eyebrow={REEL_COPY.scene3.eyebrow}
        text={REEL_COPY.scene3.title}
        slot="top"
        offsetY={16}
        startFrame={4}
        staggerFrames={4}
        reveal="rise"
        exitFrame={waterMorph - 8}
        exitDuration={12}
        fontSize={68}
        highlightColor={theme.primary}
        showAccentLine
      />

      {/* تیتر فاز ۲: تشبیه لرزش آب توی استخر */}
      <KineticTitle
        eyebrow="تشبیهِ فیزیکی"
        text={REEL_COPY.scene3.analogyTitle}
        slot="top"
        offsetY={16}
        startFrame={waterMorph + 2}
        staggerFrames={4}
        reveal="blur-in"
        exitFrame={SCENE_DURATION - SCENE_OVERLAP_FRAMES - 4}
        exitDuration={14}
        fontSize={66}
        highlightColor={theme.secondary}
        showAccentLine
      />
    </AbsoluteFill>
  );
};
