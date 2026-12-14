import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import { AncV4HudOverlay } from './components/AncV4HudOverlay';
import { AncV4SubtitleBar } from './components/AncV4SubtitleBar';
import { Anc3DCanvas } from './three/Anc3DCanvas';
import {
  ANC_THEME,
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  V4_PALETTE,
} from './timings';

export interface ReelAncR50iV4Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const ANC_V4_CINEMA_THEME = createTheme('cosmicIndigo', {
  id: 'ancR50iThreeDKeynoteV4',
  name: 'Active Noise Cancellation V4 — Real 3D WebGL One-Take Keynote',
  bgTop: V4_PALETTE.obsidian,
  bgMid: V4_PALETTE.obsidianSurface,
  bgBottom: V4_PALETTE.obsidian,
  bgDeepest: V4_PALETTE.obsidian,
  primary: V4_PALETTE.emerald,
  primarySoft: V4_PALETTE.emeraldDeep,
  secondary: V4_PALETTE.amber,
  secondarySoft: V4_PALETTE.amberWarm,
  accent: V4_PALETTE.cobalt,
  alert: V4_PALETTE.crimson,
  success: V4_PALETTE.emerald,
  textPrimary: V4_PALETTE.inkLight,
  textSecondary: V4_PALETTE.inkMutedLight,
  textMuted: V4_PALETTE.inkMutedLight,
  grainOpacity: 0,
});

const AncR50iV4Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const voiceoverConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.voiceover,
      playbackRate: 1,
      volume: 1,
    }),
    []
  );

  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.08,
      fadeInFrames: 18,
      fadeOutFrames: 30,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: V4_PALETTE.obsidian,
        overflow: 'hidden',
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
      }}
    >
      {/* Audio Track: Drop recorded narration at src/reels/reel-anc-r50i-v4/voiceover.wav */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.86}
        muted={muted}
      />

      {/* Real 3D WebGL One-Take Continuous Cinema Stage (Three.js PBR + Instanced Particles) */}
      <Anc3DCanvas />

      {/* Minimal Apple Keynote Semantic HUD Overlay (strictly inside V4_SAFE_ZONE, zero backdrop-filter) */}
      <AncV4HudOverlay />

      {/* Unboxed Adaptive Persian Subtitles (honors right 152px rail, auto-hidden in Scene 6B CTA) */}
      <AncV4SubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelAncR50iV4: React.FC<ReelAncR50iV4Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={ANC_V4_CINEMA_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AncR50iV4Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelAncR50iV4;
