import React, { useCallback } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from 'remotion';
import {
  CinemaEngine,
  EngineQuality,
  SfxTrack,
  createTheme,
  seededRandom,
} from '../../engine';
import { Part1_Beats1to5 } from './Part1_Beats1to5';
import { Part2_Beats6to10 } from './Part2_Beats6to10';
import { Part3_Beats11to15 } from './Part3_Beats11to15';
import { Part4_Beats16to20 } from './Part4_Beats16to20';
import { SubtitleOverlay } from './SubtitleOverlay';
import { TimelineHeader } from './TimelineHeader';
import {
  AUDIO_ASSETS,
  BGM_SETTINGS,
  BG_COLOR_INPUT_RANGE,
  BG_COLOR_OUTPUT_RANGE,
  BG_PHASE_COLORS,
  LAYOUT_ZONES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
} from './timings';

export interface ReelUnderseaCablesProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const UNDERSEA_THEME = createTheme('cosmicIndigo', {
  id: 'underseaKurzgesagt',
  name: 'Undersea Cables Kurzgesagt Flat',
  bgTop: BG_PHASE_COLORS.hook,
  bgMid: BG_PHASE_COLORS.hook,
  bgBottom: BG_PHASE_COLORS.abyss,
  bgDeepest: BG_PHASE_COLORS.abyss,
  primary: '#38BDF8',
  primarySoft: '#BAE6FD',
  secondary: '#FBBF24',
  secondarySoft: '#FDE68A',
  accent: '#C084FC',
  alert: '#EF4444',
  success: '#2DD4BF',
  textPrimary: '#FFFFFF',
  textSecondary: '#E2E8F0',
  textMuted: '#94A3B8',
  grainOpacity: 0,
});

const AMBIENT_DOTS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: 40 + seededRandom(41 + i * 17) * 1000,
  y: 80 + seededRandom(83 + i * 29) * 1760,
  r: 3 + seededRandom(127 + i * 13) * 7,
  speed: 0.35 + seededRandom(179 + i * 23) * 0.75,
  phase: seededRandom(233 + i * 19) * Math.PI * 2,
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
  opacity: 0.08,
  zIndex: 24,
};

/**
 * Computes subtle Kurzgesagt-style continuous camera scale & vertical whip
 * across major world transitions (Orbit -> Ocean Plunge -> Space -> Abyss -> Warm Cut)
 */
const getCameraMotion = (frame: number): { scale: number; translateY: number } => {
  let scale = 1;
  let translateY = 0;

  // Beat 3 -> 4: Energetic pan UP into orbit (322..342f)
  if (frame >= 322 && frame <= 344) {
    translateY += interpolate(frame, [322, 330, 344], [0, -34, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= interpolate(frame, [322, 330, 344], [1, 1.035, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Beat 4 -> 5: Dramatic plunge DOWN from orbit into ocean depths (382..406f)
  if (frame >= 382 && frame <= 406) {
    translateY += interpolate(frame, [382, 390, 406], [0, 44, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= interpolate(frame, [382, 390, 406], [1, 1.055, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Beat 5 -> 6: Rise back up toward overwhelmed satellite (562..584f)
  if (frame >= 562 && frame <= 584) {
    translateY += interpolate(frame, [562, 570, 584], [0, -32, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= interpolate(frame, [562, 570, 584], [1, 1.035, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Beat 12 -> 13: Plunge from global chaos to Day 1 abyssal sea (1582..1604f)
  if (frame >= 1582 && frame <= 1604) {
    translateY += interpolate(frame, [1582, 1590, 1604], [0, 36, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= interpolate(frame, [1582, 1590, 1604], [1, 1.04, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Beat 14 -> 15: Dive straight down into Everest-depth trench (1882..1906f)
  if (frame >= 1882 && frame <= 1906) {
    translateY += interpolate(frame, [1882, 1890, 1906], [0, 42, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= interpolate(frame, [1882, 1890, 1906], [1, 1.05, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Beat 18 -> 19: Crisp punchline pop-in (2548..2564f)
  if (frame >= 2548 && frame <= 2564) {
    scale *= interpolate(frame, [2548, 2551, 2564], [1, 0.965, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return { scale, translateY };
};

const UnderseaCablesTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  // Smooth Kurzgesagt background color transitions across all 6 phases
  const backgroundColor = interpolateColors(
    frame,
    BG_COLOR_INPUT_RANGE,
    BG_COLOR_OUTPUT_RANGE
  );

  const camera = getCameraMotion(frame);
  const ambientRingRot = frame * 0.08;

  // BGM volume curve: 0.14 main -> hard-cut at 2545f -> soft resume at 2565f at 0.1
  const getBgmVolume = useCallback((f: number): number => {
    if (f < BGM_SETTINGS.fadeInFrames) {
      return interpolate(
        f,
        [0, BGM_SETTINGS.fadeInFrames],
        [0, BGM_SETTINGS.mainVolume],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
    }

    // Hard cut right before the punchline (2545f - 2565f silent gap)
    if (f >= BGM_SETTINGS.hardCutFrame && f < BGM_SETTINGS.resumeFrame) {
      return 0;
    }

    // Soft resume after punchline pause (2565f -> 2835f at 0.1, gentle outro fade)
    if (f >= BGM_SETTINGS.resumeFrame) {
      const rampIn = interpolate(
        f,
        [BGM_SETTINGS.resumeFrame, BGM_SETTINGS.resumeFrame + 12],
        [0, BGM_SETTINGS.resumeVolume],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      const fadeOut = interpolate(
        f,
        [
          TOTAL_DURATION_FRAMES - BGM_SETTINGS.fadeOutFrames,
          TOTAL_DURATION_FRAMES,
        ],
        [BGM_SETTINGS.resumeVolume, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      return Math.min(rampIn, fadeOut);
    }

    return BGM_SETTINGS.mainVolume;
  }, []);

  return (
    <AbsoluteFill style={{ backgroundColor, overflow: 'hidden' }}>
      {/* Kurzgesagt Atmospheric Backdrop: Radial Depth, Subtle Geometric Orbit Rings & Parallax Dust */}
      <svg
        viewBox="0 0 1080 1920"
        style={ambientSvgStyle}
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="ucAmbientGlow" cx="50%" cy="46%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.17" />
            <stop offset="58%" stopColor="#000000" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.52" />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#ucAmbientGlow)" />

        {/* Subtle rotating Kurzgesagt concentric geometric rings */}
        <g
          transform={`translate(540, 960) rotate(${ambientRingRot})`}
          opacity={0.075}
        >
          <circle
            cx={0}
            cy={0}
            r={340}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeDasharray="18 28"
          />
          <circle
            cx={0}
            cy={0}
            r={540}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeDasharray="8 24"
          />
          <circle
            cx={0}
            cy={0}
            r={760}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.5}
            strokeDasharray="24 44"
          />
        </g>

        {AMBIENT_DOTS.map((dot) => {
          const dy = ((dot.y - frame * dot.speed) % 1920 + 1920) % 1920;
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

      {/* Audio Layer: Local Narration + BGM (with 2545f hard cut) + Mapped SFX */}
      {!muted ? (
        <>
          <Audio src={AUDIO_ASSETS.narration} volume={1} />
          <Audio src={AUDIO_ASSETS.bgm} loop volume={getBgmVolume} />
          <SfxTrack cues={SFX_CUES} volumeScale={1} namePrefix="SFX" />
        </>
      ) : null}

      {/* Middle 56% Coordinate Anchor with Full-Bleed Overflow + Smooth Camera Motion */}
      <div
        style={{
          ...middleStageStyle,
          transform: `translateY(${camera.translateY}px) scale(${camera.scale})`,
          transformOrigin: '540px 537.5px',
        }}
      >
        <Sequence durationInFrames={570} name="Part1-Beats1to5">
          <Part1_Beats1to5 />
        </Sequence>
        <Sequence from={570} durationInFrames={780} name="Part2-Beats6to10">
          <Part2_Beats6to10 />
        </Sequence>
        <Sequence from={1350} durationInFrames={720} name="Part3-Beats11to15">
          <Part3_Beats11to15 />
        </Sequence>
        <Sequence from={2070} durationInFrames={765} name="Part4-Beats16to20">
          <Part4_Beats16to20 />
        </Sequence>
      </div>

      {/* Signature Kurzgesagt Tactile Paper / Stipple Grain Finish (Static seed -> zero flicker) */}
      <svg
        viewBox="0 0 1080 1920"
        style={grainOverlayStyle}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="ucKurzgesagtGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="3"
              seed="7"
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
          filter="url(#ucKurzgesagtGrain)"
        />
      </svg>

      {/* Top 22%: Persistent 5-node Timeline Header + Contextual Pill Badges */}
      <TimelineHeader />

      {/* Bottom 22%: Bold High-Contrast Persian Subtitles */}
      <SubtitleOverlay />
    </AbsoluteFill>
  );
};

export const ReelUnderseaCables: React.FC<ReelUnderseaCablesProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={UNDERSEA_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <UnderseaCablesTimeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelUnderseaCables;
