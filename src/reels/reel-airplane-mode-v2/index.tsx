import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  ArchivalPaperGrain,
  BoardingProgressStrip,
  EditorialCaptionBar,
  PRINT,
  PrintTransitionWipe,
} from './props/Stage';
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

export interface ReelAirplaneModeV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const AIRPLANE_V2_THEME = createTheme('cosmicIndigo', {
  id: 'airplaneModeMidCenturyPrintV2',
  name: 'Airplane Mode V2 — Mid-Century Print',
  bgTop: PRINT.skyMid,
  bgMid: PRINT.cream,
  bgBottom: PRINT.paper,
  bgDeepest: PRINT.nightDeep,
  primary: PRINT.cobalt,
  primarySoft: PRINT.skyMid,
  secondary: PRINT.amber,
  secondarySoft: PRINT.amberSoft,
  accent: PRINT.mint,
  alert: PRINT.vermilion,
  success: PRINT.mint,
  textPrimary: PRINT.ink,
  textSecondary: PRINT.inkSoft,
  textMuted: PRINT.cobalt,
  grainOpacity: 0,
});

const AirplaneModeV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
    <AbsoluteFill style={{ backgroundColor: PRINT.cream, overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.88}
        muted={muted}
      />

      <Sequence from={CUES.s1Start} durationInFrames={CUES.s2Start - CUES.s1Start} name="V2-Act1-Hook">
        <Act1Hook />
      </Sequence>
      <Sequence from={CUES.s2Start} durationInFrames={CUES.s4Start - CUES.s2Start} name="V2-Act2-Cockpit">
        <Act2Cockpit />
      </Sequence>
      <Sequence from={CUES.s4Start} durationInFrames={CUES.s6Start - CUES.s4Start} name="V2-Act3-Ground">
        <Act3Ground />
      </Sequence>
      <Sequence from={CUES.s6Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s6Start} name="V2-Act4-BatteryAndFinale">
        <Act4BatteryAndFinale />
      </Sequence>

      <PrintTransitionWipe frame={frame} />
      <ArchivalPaperGrain />
      <BoardingProgressStrip frame={frame} />
      <EditorialCaptionBar />
    </AbsoluteFill>
  );
};

export const ReelAirplaneModeV2: React.FC<ReelAirplaneModeV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={AIRPLANE_V2_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AirplaneModeV2Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelAirplaneModeV2;
