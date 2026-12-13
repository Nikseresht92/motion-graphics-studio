import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  AcousticProgressRibbon,
  VOICE_PALETTE,
  VoiceFilmGrain,
  VoiceSceneTransition,
  VoiceSubtitleBar,
} from './props/VoiceStage';
import { Scene1Hook, Scene2AirPath } from './scenes/Act1HookAndAir';
import { Scene3BonePath } from './scenes/Act2BoneCutaway';
import { Scene4VoiceShock, Scene5SocialFinale } from './scenes/Act3ShockAndFinale';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelVoiceRecordingProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const VOICE_DOC_THEME = createTheme('cosmicIndigo', {
  id: 'voiceRecordingRealistic2D',
  name: 'Why Your Voice Sounds Weird — Realistic 2D Documentary',
  bgTop: VOICE_PALETTE.obsidian,
  bgMid: VOICE_PALETTE.panelSolid,
  bgBottom: VOICE_PALETTE.obsidian,
  bgDeepest: '#04070E',
  primary: VOICE_PALETTE.airCyan,
  primarySoft: VOICE_PALETTE.airCyanLight,
  secondary: VOICE_PALETTE.boneAmber,
  secondarySoft: VOICE_PALETTE.boneAmberLight,
  accent: VOICE_PALETTE.emerald,
  alert: VOICE_PALETTE.crimson,
  success: VOICE_PALETTE.emerald,
  textPrimary: VOICE_PALETTE.ivory,
  textSecondary: VOICE_PALETTE.muted,
  textMuted: '#64748B',
  grainOpacity: 0,
});

const VoiceRecordingTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
    <AbsoluteFill style={{ backgroundColor: VOICE_PALETTE.obsidian, overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      <Sequence
        from={CUES.s1Start}
        durationInFrames={CUES.s2Start - CUES.s1Start}
        name="VoiceRec-S1-Hook"
      >
        <Scene1Hook />
      </Sequence>
      <Sequence
        from={CUES.s2Start}
        durationInFrames={CUES.s3Start - CUES.s2Start}
        name="VoiceRec-S2-AirConduction"
      >
        <Scene2AirPath />
      </Sequence>
      <Sequence
        from={CUES.s3Start}
        durationInFrames={CUES.s4Start - CUES.s3Start}
        name="VoiceRec-S3-BoneConduction"
      >
        <Scene3BonePath />
      </Sequence>
      <Sequence
        from={CUES.s4Start}
        durationInFrames={CUES.s5Start - CUES.s4Start}
        name="VoiceRec-S4-VoiceNoteShock"
      >
        <Scene4VoiceShock />
      </Sequence>
      <Sequence
        from={CUES.s5Start}
        durationInFrames={TOTAL_DURATION_FRAMES - CUES.s5Start}
        name="VoiceRec-S5-SocialFinale"
      >
        <Scene5SocialFinale />
      </Sequence>

      <VoiceSceneTransition frame={frame} />
      <VoiceFilmGrain />
      <AcousticProgressRibbon frame={frame} />
      <VoiceSubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelVoiceRecording: React.FC<ReelVoiceRecordingProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={VOICE_DOC_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <VoiceRecordingTimeline muted={muted} />
  </CinemaEngine>
);

export default ReelVoiceRecording;
