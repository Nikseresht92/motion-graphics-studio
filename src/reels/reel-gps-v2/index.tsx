import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from 'remotion';
import {
  AudioMixer,
  CinemaEngine,
  EngineQuality,
  createTheme,
  seededRandom,
} from '../../engine';
import { CaptionOverlay } from './CaptionOverlay';
import { HeaderProgress } from './HeaderProgress';
import {
  KurzgesagtGpsForegroundParallax,
  KurzgesagtGpsTransition,
} from './kurzgesagtDefs';
import { Part1_Scenes1to5 } from './Part1_Scenes1to5';
import { Part2_Scenes6to11 } from './Part2_Scenes6to11';
import { Part3_Scenes12to15 } from './Part3_Scenes12to15';
import { Part4_Scenes16to20 } from './Part4_Scenes16to20';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  BG_COLOR_INPUT_RANGE,
  BG_COLOR_OUTPUT_RANGE,
  BG_PHASE_COLORS,
  CUES,
  LAYOUT_ZONES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelGPSV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const GPS_V2_THEME = createTheme('cosmicIndigo', {
  id: 'gpsV2Kurzgesagt',
  name: 'GPS V2 Kurzgesagt Flat',
  bgTop: BG_PHASE_COLORS.desert,
  bgMid: BG_PHASE_COLORS.orbit,
  bgBottom: BG_PHASE_COLORS.spaceLink,
  bgDeepest: '#0B0928',
  primary: '#38BDF8',
  primarySoft: '#BAE6FD',
  secondary: '#FACC15',
  secondarySoft: '#FEF08A',
  accent: '#2DD4BF',
  alert: '#FF4D6D',
  success: '#34D399',
  textPrimary: '#FFFFFF',
  textSecondary: '#E0F2FE',
  textMuted: '#A5B4FC',
  grainOpacity: 0,
});

const AMBIENT_DOTS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: 40 + seededRandom(81 + i * 17) * 1000,
  y: 80 + seededRandom(117 + i * 29) * 1760,
  r: 3 + seededRandom(159 + i * 13) * 7,
  speed: 0.35 + seededRandom(211 + i * 23) * 0.72,
  phase: seededRandom(261 + i * 19) * Math.PI * 2,
}));

const middleStageStyle: React.CSSProperties = {
  position: 'absolute',
  top: LAYOUT_ZONES.middleTop,
  left: 0,
  width: 1080,
  height: LAYOUT_ZONES.middleHeight,
  overflow: 'visible',
  zIndex: 10,
};

const ambientSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  zIndex: 1,
};

const grainOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.085,
  zIndex: 24,
};

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * Asymmetric cubic ease-in / ease-out whip-pan curve across scene cuts
 */
const whipCurve = (frame: number, cutFrame: number, peak: number): number => {
  if (frame < cutFrame - 10 || frame > cutFrame + 13) {
    return 0;
  }
  if (frame <= cutFrame) {
    return interpolate(frame, [cutFrame - 10, cutFrame], [0, peak], {
      ...clampOpts,
      easing: Easing.in(Easing.cubic),
    });
  }
  return interpolate(frame, [cutFrame, cutFrame + 13], [peak, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
};

/**
 * Continuous breathing Kurzgesagt camera rig with tailored spatial whip-pans across the 20 GPS scenes
 */
const getCameraMotion = (
  frame: number
): { scale: number; translateX: number; translateY: number; rotate: number } => {
  let scale = 1 + Math.sin(frame * 0.016) * 0.008;
  let translateX = Math.sin(frame * 0.012) * 7;
  let translateY = Math.cos(frame * 0.018) * 5;
  let rotate = Math.sin(frame * 0.01) * 0.26;

  // Scene 1 -> 2: Zoom in onto phone screen's blue GPS dot
  scale *= 1 + whipCurve(frame, CUES.scene2Start, 0.14);
  translateY += whipCurve(frame, CUES.scene2Start, -32);

  // Scene 2 -> 3: Pull out dramatically to cosmic Earth curve
  scale *= 1 + whipCurve(frame, CUES.scene3Start, -0.12);
  translateY += whipCurve(frame, CUES.scene3Start, 44);

  // Scene 3 -> 4: Push into ruby myth world
  scale *= 1 + whipCurve(frame, CUES.scene4Start, 0.16);

  // Scene 5 -> 6: Vertical downward sweep following golden satellite cone
  translateY += whipCurve(frame, CUES.scene6Start, -88);
  scale *= 1 + whipCurve(frame, CUES.scene6Start, 0.12);

  // Scene 6 -> 7: Orbital pull-back to 20,000 km constellation
  scale *= 1 + whipCurve(frame, CUES.scene7Start, -0.14);
  rotate += whipCurve(frame, CUES.scene7Start, 1.4);

  // Scene 7 -> 8: Macro push-in into satellite's atomic clock chamber
  scale *= 1 + whipCurve(frame, CUES.scene8Start, 0.2);

  // Scene 8 -> 9: Diagonal whip along light-speed signal ray
  translateX += whipCurve(frame, CUES.scene9Start, -48);
  translateY += whipCurve(frame, CUES.scene9Start, -48);

  // Scene 9 -> 10: Swoop down to thundercloud storm hills
  translateY += whipCurve(frame, CUES.scene10Start, 82);
  scale *= 1 + whipCurve(frame, CUES.scene10Start, 0.12);

  // Scene 11 -> 12: Top-down radar lock onto trilateration map
  scale *= 1 + whipCurve(frame, CUES.scene12Start, 0.16);
  rotate += whipCurve(frame, CUES.scene12Start, -1.6);

  // Scene 15 -> 16: Isometric tilt sweep into raw GPS coordinates slab
  translateX += whipCurve(frame, CUES.scene16Start, 64);
  scale *= 1 + whipCurve(frame, CUES.scene16Start, -0.09);

  // Scene 18 -> 19: Grand cosmic zoom-out to space connection
  scale *= 1 + whipCurve(frame, CUES.scene19Start, -0.14);
  translateY += whipCurve(frame, CUES.scene19Start, 56);

  // Scene 19 -> 20: Friendly settle into CTA card
  scale *= 1 + whipCurve(frame, CUES.scene20Start, 0.1);

  return { scale, translateX, translateY, rotate };
};

const GPSV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  const backgroundColor = interpolateColors(
    frame,
    BG_COLOR_INPUT_RANGE,
    BG_COLOR_OUTPUT_RANGE
  );

  const camera = getCameraMotion(frame);
  const ambientRingRot = frame * 0.08;

  const voiceoverConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.voiceover,
      playbackRate: VOICEOVER_RATE,
      volume: 1,
    }),
    []
  );

  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.075,
      fadeInFrames: 24,
      fadeOutFrames: 42,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor, overflow: 'hidden' }}>
      {/* Layer 1: Atmospheric Flat Stepped Kurzgesagt Backdrop (0.36x Parallax) */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...ambientSvgStyle,
          transform: `translate(${camera.translateX * 0.36}px, ${camera.translateY * 0.36}px) scale(${1 + (camera.scale - 1) * 0.38})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <circle cx={540} cy={920} r={980} fill="#090524" opacity={0.2} />
        <circle cx={540} cy={920} r={680} fill="#FFFFFF" opacity={0.045} />
        <circle cx={540} cy={920} r={460} fill="#FFFFFF" opacity={0.05} />
        <circle cx={540} cy={920} r={270} fill="#FFFFFF" opacity={0.04} />

        {/* Slow Rotating Concentric Orbital Rings */}
        <g transform={`translate(540, 960) rotate(${ambientRingRot})`} opacity={0.09}>
          <circle cx={0} cy={0} r={340} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeDasharray="18 28" />
          <circle cx={0} cy={0} r={540} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeDasharray="8 24" />
          <circle cx={0} cy={0} r={760} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="24 44" />
        </g>

        {AMBIENT_DOTS.map((dot) => {
          const dy = (((dot.y - frame * dot.speed) % 1920) + 1920) % 1920;
          const op = 0.08 + 0.12 * Math.sin(frame * 0.05 + dot.phase);
          return (
            <circle key={dot.id} cx={dot.x} cy={dy} r={dot.r} fill="#FFFFFF" opacity={op} />
          );
        })}
      </svg>

      {/* Audio Layer: Existing ReelGPS voiceover.wav at exact 1.15x + BGM + 28 SFX Cues */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* Layer 2: Middle 56% Stage Anchor with Continuous Multiplane Camera Rig */}
      <div
        style={{
          ...middleStageStyle,
          transform: `translate(${camera.translateX}px, ${camera.translateY}px) rotate(${camera.rotate}deg) scale(${camera.scale})`,
          transformOrigin: '540px 537.5px',
        }}
      >
        <Sequence durationInFrames={CUES.scene6Start} name="Part1-Scenes1to5">
          <Part1_Scenes1to5 />
        </Sequence>
        <Sequence
          from={CUES.scene6Start}
          durationInFrames={CUES.scene12Start - CUES.scene6Start}
          name="Part2-Scenes6to11"
        >
          <Part2_Scenes6to11 />
        </Sequence>
        <Sequence
          from={CUES.scene12Start}
          durationInFrames={CUES.scene16Start - CUES.scene12Start}
          name="Part3-Scenes12to15"
        >
          <Part3_Scenes12to15 />
        </Sequence>
        <Sequence
          from={CUES.scene16Start}
          durationInFrames={TOTAL_DURATION_FRAMES - CUES.scene16Start}
          name="Part4-Scenes16to20"
        >
          <Part4_Scenes16to20 />
        </Sequence>
      </div>

      {/* Layer 3: Foreground Multiplane Edge Parallax (1.34x depth velocity) */}
      <KurzgesagtGpsForegroundParallax frame={frame} camera={camera} />

      {/* Signature Kurzgesagt Geometric Match-Cut Scene Transitions */}
      <KurzgesagtGpsTransition frame={frame} />

      {/* Tactile Static Paper Grain Finish (zero flicker) */}
      <svg viewBox="0 0 1080 1920" style={grainOverlayStyle} preserveAspectRatio="none">
        <defs>
          <filter id="gpsV2KurzgesagtGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="3"
              seed="17"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} filter="url(#gpsV2KurzgesagtGrain)" />
      </svg>

      {/* Top 22%: Flat Editorial Kurzgesagt Progress Ribbon + Chapter Tag */}
      <HeaderProgress />

      {/* Bottom 22%: Clean Pure-White Persian Captions */}
      <CaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelGPSV2: React.FC<ReelGPSV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={GPS_V2_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <GPSV2Timeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelGPSV2;
