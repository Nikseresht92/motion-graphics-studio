import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  CinematicTransition,
  DOC,
  DocChapterRibbon,
  DocSubtitleBar,
  Scene3DHudOverlay,
} from './props/DocStage';
import { Airplane3DCanvas } from './three/Airplane3DCanvas';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelAirplaneModeV3Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const AIRPLANE_V3_THEME = createTheme('cosmicIndigo', {
  id: 'airplaneMode3DV3',
  name: 'Airplane Mode V3 — Procedural 3D Documentary',
  bgTop: DOC.obsidian,
  bgMid: DOC.panelSolid,
  bgBottom: DOC.obsidian,
  bgDeepest: '#04070E',
  primary: DOC.sky,
  primarySoft: DOC.skyLight,
  secondary: DOC.amber,
  secondarySoft: DOC.amberLight,
  accent: DOC.emerald,
  alert: DOC.crimson,
  success: DOC.emerald,
  textPrimary: DOC.ivory,
  textSecondary: DOC.muted,
  textMuted: '#64748B',
  grainOpacity: 0,
});

const AirplaneModeV3Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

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
      fadeOutFrames: 36,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: DOC.obsidian, overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.88}
        muted={muted}
      />

      {/* 100% Procedural Three.js 3D World (Zero .jpg / .png raster images) */}
      <Airplane3DCanvas />

      {/* Subtle cinema edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 78% at 50% 45%, rgba(0,0,0,0) 60%, rgba(4,8,18,0.4) 100%)',
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />

      <CinematicTransition frame={frame} />
      <DocChapterRibbon frame={frame} />
      <Scene3DHudOverlay frame={frame} />
      <DocSubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelAirplaneModeV3: React.FC<ReelAirplaneModeV3Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={AIRPLANE_V3_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AirplaneModeV3Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelAirplaneModeV3;
