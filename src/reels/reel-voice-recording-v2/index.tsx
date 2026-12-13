import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  Acoustic3DProgressRibbon,
  ReelsProgressRail,
  VOICE_V2_PALETTE,
  Voice3DHudOverlay,
  Voice3DReelsCallouts,
  Voice3DSubtitleBar,
  Voice3DTransition,
} from './props/Voice3DStage';
import { Voice3DCanvas } from './three/Voice3DCanvas';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelVoiceRecordingV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const VOICE_V2_THEME = createTheme('cosmicIndigo', {
  id: 'voiceRecording3DV2',
  name: 'Why Your Voice Sounds Weird — 3D Documentary V2',
  bgTop: VOICE_V2_PALETTE.obsidian,
  bgMid: VOICE_V2_PALETTE.panelSolid,
  bgBottom: VOICE_V2_PALETTE.obsidian,
  bgDeepest: '#04070E',
  primary: VOICE_V2_PALETTE.airCyan,
  primarySoft: VOICE_V2_PALETTE.airCyanLight,
  secondary: VOICE_V2_PALETTE.boneAmber,
  secondarySoft: VOICE_V2_PALETTE.boneAmberLight,
  accent: VOICE_V2_PALETTE.emerald,
  alert: VOICE_V2_PALETTE.crimson,
  success: VOICE_V2_PALETTE.emerald,
  textPrimary: VOICE_V2_PALETTE.ivory,
  textSecondary: VOICE_V2_PALETTE.muted,
  textMuted: '#64748B',
  grainOpacity: 0,
});

const VoiceRecordingV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  const voiceoverConfig = useMemo(
    () =>
      AUDIO_ASSETS.voiceover
        ? {
            src: AUDIO_ASSETS.voiceover,
            playbackRate: VOICEOVER_RATE,
            volume: 1,
          }
        : undefined,
    []
  );

  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.085,
      fadeInFrames: 20,
      fadeOutFrames: 30,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: VOICE_V2_PALETTE.obsidian, overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      <Voice3DCanvas />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 78% at 50% 45%, rgba(0,0,0,0) 60%, rgba(4,8,18,0.42) 100%)',
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />

      <ReelsProgressRail frame={frame} />
      <Voice3DTransition frame={frame} />
      <Acoustic3DProgressRibbon frame={frame} />
      <Voice3DHudOverlay frame={frame} />
      <Voice3DReelsCallouts frame={frame} />
      <Voice3DSubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelVoiceRecordingV2: React.FC<ReelVoiceRecordingV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={VOICE_V2_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <VoiceRecordingV2Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelVoiceRecordingV2;
