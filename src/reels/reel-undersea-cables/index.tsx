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
  overflow: 'hidden',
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

const UnderseaCablesTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  // Smooth Kurzgesagt background color transitions across all 6 phases
  const backgroundColor = interpolateColors(
    frame,
    BG_COLOR_INPUT_RANGE,
    BG_COLOR_OUTPUT_RANGE
  );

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
    <AbsoluteFill style={{ backgroundColor }}>
      {/* Subtle Kurzgesagt depth vignette + gentle floating ambient particles */}
      <svg
        viewBox="0 0 1080 1920"
        style={ambientSvgStyle}
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="ucAmbientGlow" cx="50%" cy="48%" r="58%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="65%" stopColor="#000000" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.46" />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#ucAmbientGlow)" />
        {AMBIENT_DOTS.map((dot) => {
          const dy = ((dot.y - frame * dot.speed) % 1920 + 1920) % 1920;
          const op = 0.08 + 0.1 * Math.sin(frame * 0.05 + dot.phase);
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

      {/* Top 22%: Persistent 5-node Timeline Header + Contextual Pill Badges */}
      <TimelineHeader />

      {/* Middle 56%: Main SVG Visual Stage */}
      <div style={middleStageStyle}>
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
