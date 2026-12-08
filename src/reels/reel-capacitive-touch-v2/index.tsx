import React, { useMemo } from 'react';
import {
  AbsoluteFill,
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
import { KurzgesagtSceneTransition } from './kurzgesagtDefs';
import { Part1_Scenes1to3 } from './Part1_Scenes1to3';
import { Part2_Scenes4to6 } from './Part2_Scenes4to6';
import { Part3_Scenes7to8 } from './Part3_Scenes7to8';
import { Part4_Scenes9to10 } from './Part4_Scenes9to10';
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

export interface ReelCapacitiveTouchV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const CAPACITIVE_V2_THEME = createTheme('cosmicIndigo', {
  id: 'capacitiveTouchV2Kurzgesagt',
  name: 'Capacitive Touch V2 Kurzgesagt Flat',
  bgTop: BG_PHASE_COLORS.hook,
  bgMid: BG_PHASE_COLORS.grid,
  bgBottom: BG_PHASE_COLORS.glove,
  bgDeepest: '#120A38',
  primary: '#38BDF8',
  primarySoft: '#BAE6FD',
  secondary: '#FACC15',
  secondarySoft: '#FEF08A',
  accent: '#C084FC',
  alert: '#FF4D6D',
  success: '#34D399',
  textPrimary: '#FFFFFF',
  textSecondary: '#E0E7FF',
  textMuted: '#A5B4FC',
  grainOpacity: 0,
});

const AMBIENT_DOTS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: 40 + seededRandom(61 + i * 17) * 1000,
  y: 80 + seededRandom(97 + i * 29) * 1760,
  r: 3 + seededRandom(139 + i * 13) * 7,
  speed: 0.35 + seededRandom(191 + i * 23) * 0.72,
  phase: seededRandom(241 + i * 19) * Math.PI * 2,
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
 * Continuous breathing Kurzgesagt cinematic camera rig with Match-Cut momentum across all 9 cuts:
 * - Organic subtle figure-eight camera float throughout every scene
 * - True spatial push-ins, circuit whip-downs, upward water whips, and winter sweeps
 */
const getCameraMotion = (
  frame: number
): { scale: number; translateX: number; translateY: number; rotate: number } => {
  // Subtle continuous alive camera float (authentic Kurzgesagt motion warmth)
  let scale = 1 + Math.sin(frame * 0.017) * 0.008;
  let translateX = Math.sin(frame * 0.013) * 7;
  let translateY = Math.cos(frame * 0.019) * 5;
  let rotate = Math.sin(frame * 0.011) * 0.28;

  // Scene 1 -> 2: Push-in dive toward phone glass into mechanical cutaway
  if (frame >= CUES.scene2Start - 11 && frame <= CUES.scene2Start + 14) {
    scale *= interpolate(
      frame,
      [CUES.scene2Start - 11, CUES.scene2Start, CUES.scene2Start + 14],
      [1, 1.15, 1],
      clampOpts
    );
    translateY += interpolate(
      frame,
      [CUES.scene2Start - 11, CUES.scene2Start, CUES.scene2Start + 14],
      [0, -34, 0],
      clampOpts
    );
  }

  // Scene 2 -> 3: Plunge downward beneath cover glass into exploded capacitive grid
  if (frame >= CUES.scene3Start - 11 && frame <= CUES.scene3Start + 14) {
    translateY += interpolate(
      frame,
      [CUES.scene3Start - 11, CUES.scene3Start, CUES.scene3Start + 14],
      [0, 88, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene3Start - 11, CUES.scene3Start, CUES.scene3Start + 14],
      [1, 1.16, 1],
      clampOpts
    );
  }

  // Scene 3 -> 4: Match-Cut microscopic plunge into biological fingertip molecules
  if (frame >= CUES.scene4Start - 11 && frame <= CUES.scene4Start + 14) {
    scale *= interpolate(
      frame,
      [CUES.scene4Start - 11, CUES.scene4Start, CUES.scene4Start + 14],
      [1, 1.22, 1],
      clampOpts
    );
    rotate += interpolate(
      frame,
      [CUES.scene4Start - 11, CUES.scene4Start, CUES.scene4Start + 14],
      [0, -1.8, 0],
      clampOpts
    );
  }

  // Scene 4 -> 5: Pull-back & diagonal sweep to dry finger cross-section
  if (frame >= CUES.scene5Start - 11 && frame <= CUES.scene5Start + 14) {
    translateX += interpolate(
      frame,
      [CUES.scene5Start - 11, CUES.scene5Start, CUES.scene5Start + 14],
      [0, -42, 0],
      clampOpts
    );
    translateY += interpolate(
      frame,
      [CUES.scene5Start - 11, CUES.scene5Start, CUES.scene5Start + 14],
      [0, -56, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene5Start - 11, CUES.scene5Start, CUES.scene5Start + 14],
      [1, 0.91, 1],
      clampOpts
    );
  }

  // Scene 5 -> 6: Match-Cut vertical whip-down following electric signal into microchip!
  if (frame >= CUES.scene6Start - 11 && frame <= CUES.scene6Start + 14) {
    translateY += interpolate(
      frame,
      [CUES.scene6Start - 11, CUES.scene6Start, CUES.scene6Start + 14],
      [0, -104, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene6Start - 11, CUES.scene6Start, CUES.scene6Start + 14],
      [1, 1.12, 1],
      clampOpts
    );
  }

  // Scene 6 -> 7: Smooth upward whip back to glass surface for water drop impact!
  if (frame >= CUES.scene7Start - 11 && frame <= CUES.scene7Start + 14) {
    translateY += interpolate(
      frame,
      [CUES.scene7Start - 11, CUES.scene7Start, CUES.scene7Start + 14],
      [0, 84, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene7Start - 11, CUES.scene7Start, CUES.scene7Start + 14],
      [1, 1.09, 1],
      clampOpts
    );
  }

  // Scene 7 -> 8: Match-Cut high-speed dive from flooded cells into panicking microchip!
  if (frame >= CUES.scene8Start - 11 && frame <= CUES.scene8Start + 14) {
    translateY += interpolate(
      frame,
      [CUES.scene8Start - 11, CUES.scene8Start, CUES.scene8Start + 14],
      [0, -96, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene8Start - 11, CUES.scene8Start, CUES.scene8Start + 14],
      [1, 1.15, 1],
      clampOpts
    );
  }

  // Scene 8 -> 9: Sweeping horizontal winter curtain clearing crimson chaos!
  if (frame >= CUES.scene9Start - 11 && frame <= CUES.scene9Start + 14) {
    translateX += interpolate(
      frame,
      [CUES.scene9Start - 11, CUES.scene9Start, CUES.scene9Start + 14],
      [0, -76, 0],
      clampOpts
    );
    scale *= interpolate(
      frame,
      [CUES.scene9Start - 11, CUES.scene9Start, CUES.scene9Start + 14],
      [1, 0.93, 1],
      clampOpts
    );
  }

  // Scene 9 -> 10: Celebratory pull-back burst into finale verdict duel
  if (frame >= CUES.scene10Start - 11 && frame <= CUES.scene10Start + 14) {
    scale *= interpolate(
      frame,
      [CUES.scene10Start - 11, CUES.scene10Start, CUES.scene10Start + 14],
      [1, 0.89, 1],
      clampOpts
    );
    rotate += interpolate(
      frame,
      [CUES.scene10Start - 11, CUES.scene10Start, CUES.scene10Start + 14],
      [0, 1.4, 0],
      clampOpts
    );
  }

  return { scale, translateX, translateY, rotate };
};

const CapacitiveTouchV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
      {/* Atmospheric Kurzgesagt Backdrop with 0.36x Multi-Depth Parallax Separation */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          ...ambientSvgStyle,
          transform: `translate(${camera.translateX * 0.36}px, ${camera.translateY * 0.36}px) scale(${1 + (camera.scale - 1) * 0.38})`,
          transformOrigin: '540px 960px',
        }}
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="ctv2AmbientGlow" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="56%" stopColor="#1E1052" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0D062E" stopOpacity="0.46" />
          </radialGradient>
        </defs>
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          fill="url(#ctv2AmbientGlow)"
        />

        {/* Rotating Kurzgesagt concentric dashed geometric rings */}
        <g
          transform={`translate(540, 960) rotate(${ambientRingRot})`}
          opacity={0.09}
        >
          <circle
            cx={0}
            cy={0}
            r={340}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeDasharray="18 28"
          />
          <circle
            cx={0}
            cy={0}
            r={540}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeDasharray="8 24"
          />
          <circle
            cx={0}
            cy={0}
            r={760}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeDasharray="24 44"
          />
        </g>

        {AMBIENT_DOTS.map((dot) => {
          const dy = (((dot.y - frame * dot.speed) % 1920) + 1920) % 1920;
          const op = 0.08 + 0.12 * Math.sin(frame * 0.05 + dot.phase);
          return (
            <circle
              key={dot.id}
              cx={dot.x}
              cy={dy}
              r={dot.r}
              fill="#FFFFFF"
              opacity={op}
            />
          );
        })}
      </svg>

      {/* Audio Layer: Existing Voiceover + Curious Circuits BGM (Ducking) + All 26 SFX Cues */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* Middle 56% Stage Anchor with Full-Bleed Overflow + Continuous Spatial Camera Rig */}
      <div
        style={{
          ...middleStageStyle,
          transform: `translate(${camera.translateX}px, ${camera.translateY}px) rotate(${camera.rotate}deg) scale(${camera.scale})`,
          transformOrigin: '540px 537.5px',
        }}
      >
        <Sequence
          durationInFrames={CUES.scene4Start}
          name="Part1-Scenes1to3"
        >
          <Part1_Scenes1to3 />
        </Sequence>
        <Sequence
          from={CUES.scene4Start}
          durationInFrames={CUES.scene7Start - CUES.scene4Start}
          name="Part2-Scenes4to6"
        >
          <Part2_Scenes4to6 />
        </Sequence>
        <Sequence
          from={CUES.scene7Start}
          durationInFrames={CUES.scene9Start - CUES.scene7Start}
          name="Part3-Scenes7to8"
        >
          <Part3_Scenes7to8 />
        </Sequence>
        <Sequence
          from={CUES.scene9Start}
          durationInFrames={TOTAL_DURATION_FRAMES - CUES.scene9Start}
          name="Part4-Scenes9to10"
        >
          <Part4_Scenes9to10 />
        </Sequence>
      </div>

      {/* Signature Kurzgesagt Geometric Iris / Dive / Sweep Transitions */}
      <KurzgesagtSceneTransition frame={frame} />

      {/* Signature Kurzgesagt Tactile Paper Grain Finish (Static seed -> zero flicker) */}
      <svg
        viewBox="0 0 1080 1920"
        style={grainOverlayStyle}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="ctv2KurzgesagtGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="3"
              seed="11"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          filter="url(#ctv2KurzgesagtGrain)"
        />
      </svg>

      {/* Top 22%: Flat Editorial Kurzgesagt Progress Ribbon + Chapter Tag */}
      <HeaderProgress />

      {/* Bottom 22%: Editorial High-Contrast Persian Captions (auto-fades before CTA) */}
      <CaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelCapacitiveTouchV2: React.FC<ReelCapacitiveTouchV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={CAPACITIVE_V2_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <CapacitiveTouchV2Timeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelCapacitiveTouchV2;
