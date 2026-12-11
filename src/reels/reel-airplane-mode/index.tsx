import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  AirplaneTransitionOverlay,
  CaptionOverlay,
  StaticGrainOverlay,
  TroubleProgressBar,
} from './props/World';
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

export interface ReelAirplaneModeProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const AIRPLANE_THEME = createTheme('cosmicIndigo', {
  id: 'airplaneKurzgesagtStudio',
  name: 'Airplane Mode Kurzgesagt',
  bgTop: '#0D1B4C',
  bgMid: '#1B4B8A',
  bgBottom: '#3D7EA6',
  bgDeepest: '#070924',
  primary: '#38BDF8',
  primarySoft: '#BAE6FD',
  secondary: '#FACC15',
  secondarySoft: '#FEF08A',
  accent: '#34D399',
  alert: '#FB7185',
  success: '#34D399',
  textPrimary: '#FFFFFF',
  textSecondary: '#E0F2FE',
  textMuted: '#BAE6FD',
  grainOpacity: 0,
});

const AirplaneModeTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
    <AbsoluteFill style={{ backgroundColor: '#070924', overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.88}
        muted={muted}
      />

      {/* Act 1 (00:00 - 00:12): Dive Myth vs Truth & 3 Real Troubles */}
      <Sequence from={CUES.s1Start} durationInFrames={CUES.s2Start - CUES.s1Start} name="Act1-Hook">
        <Act1Hook />
      </Sequence>

      {/* Act 2 (00:12 - 00:33): Car Stereo Buzz -> Cabin Phones & Pilot Headset Landing */}
      <Sequence from={CUES.s2Start} durationInFrames={CUES.s4Start - CUES.s2Start} name="Act2-Cockpit">
        <Act2Cockpit />
      </Sequence>

      {/* Act 3 (00:33 - 00:49): Takeoff Max-Power Boost -> Low-Altitude Multi-Tower Congestion */}
      <Sequence from={CUES.s4Start} durationInFrames={CUES.s6Start - CUES.s4Start} name="Act3-Ground">
        <Act3Ground />
      </Sequence>

      {/* Act 4 (00:49 - 01:15+1s): 10km Stratosphere Battery Drain -> Calm Recap -> Safety Card Punchline */}
      <Sequence from={CUES.s6Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s6Start} name="Act4-BatteryAndFinale">
        <Act4BatteryAndFinale />
      </Sequence>

      {/* Story-Matched Geometric Aviation Transitions */}
      <AirplaneTransitionOverlay frame={frame} />

      {/* Unified Fixed-Seed Tactile Paper Grain */}
      <StaticGrainOverlay />

      {/* Subtle 3-Step Trouble Progress Notch (Troubles 1 -> 2 -> 3) */}
      <TroubleProgressBar frame={frame} />

      {/* Crisp Highlighted Persian Safe-Zone Captions */}
      <CaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelAirplaneMode: React.FC<ReelAirplaneModeProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={AIRPLANE_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AirplaneModeTimeline muted={muted} />
  </CinemaEngine>
);

export default ReelAirplaneMode;
