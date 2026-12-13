import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  CinemaFilmGrain,
  CinematicTransition,
  DOC,
  DocChapterRibbon,
  DocSubtitleBar,
} from './props/DocStage';
import { Act1Hook } from './scenes/Act1Hook';
import { Act2Cockpit } from './scenes/Act2Cockpit';
import { Act3Ground } from './scenes/Act3Ground';
import { Act4BatteryAndFinale } from './scenes/Act4BatteryAndFinale';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelAirplaneModeV3Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const AIRPLANE_V3_THEME = createTheme('cosmicIndigo', {
  id: 'airplaneModeRealistic2DV3',
  name: 'Airplane Mode V3 — Realistic 2D Documentary',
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

      <Sequence from={CUES.s1Start} durationInFrames={CUES.s2Start - CUES.s1Start} name="V3-Act1-Hook">
        <Act1Hook />
      </Sequence>
      <Sequence from={CUES.s2Start} durationInFrames={CUES.s4Start - CUES.s2Start} name="V3-Act2-Cockpit">
        <Act2Cockpit />
      </Sequence>
      <Sequence from={CUES.s4Start} durationInFrames={CUES.s6Start - CUES.s4Start} name="V3-Act3-Ground">
        <Act3Ground />
      </Sequence>
      <Sequence from={CUES.s6Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s6Start} name="V3-Act4-BatteryAndFinale">
        <Act4BatteryAndFinale />
      </Sequence>

      <CinematicTransition frame={frame} />
      <CinemaFilmGrain />
      <DocChapterRibbon frame={frame} />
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
