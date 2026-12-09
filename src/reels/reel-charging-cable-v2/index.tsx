import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import { Act1_HookAndCutaway } from './scenes/Act1_HookAndCutaway';
import { Act2_ResistanceAndHeat } from './scenes/Act2_ResistanceAndHeat';
import { Act3_ConnectorAndEMarker } from './scenes/Act3_ConnectorAndEMarker';
import { Act4_PortWearAndOutro } from './scenes/Act4_PortWearAndOutro';
import {
  CleanCaptionOverlay,
  HybridTransitionOverlay,
  StaticGrainOverlay,
} from './shared';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelChargingCableV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const CHARGING_CABLE_V2_THEME = createTheme('cosmicIndigo', {
  id: 'chargingCableV2Hybrid',
  name: 'Charging Cable V2 Hybrid Kurzgesagt',
  bgDeepest: '#0A0826',
  primary: '#38BDF8',
  primarySoft: '#BAE6FD',
  secondary: '#FACC15',
  secondarySoft: '#FEF08A',
  accent: '#10B981',
  alert: '#FF4D6D',
  success: '#34D399',
  textPrimary: '#FFFFFF',
  textSecondary: '#E0F2FE',
  textMuted: '#A5B4FC',
  grainOpacity: 0,
});

const ChargingCableV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
      fadeOutFrames: 42,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0826', overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* Act 1: 10x Price Hook -> Wire+Plastic Illusion -> Laser Cutaway -> Impure Strands (0..570f) */}
      <Sequence from={CUES.s1Start} durationInFrames={CUES.s5Start - CUES.s1Start} name="Act1-HookAndCutaway">
        <Act1_HookAndCutaway />
      </Sequence>

      {/* Act 2: High Resistance Jam -> Voltage Drop -> Heat Waste (570..870f) */}
      <Sequence from={CUES.s5Start} durationInFrames={CUES.s8Start - CUES.s5Start} name="Act2-ResistanceAndHeat">
        <Act2_ResistanceAndHeat />
      </Sequence>

      {/* Act 3: Connector X-Ray -> Handshake -> E-Marker PCB -> Missing Chip -> Speed Throttle (870..1620f) */}
      <Sequence from={CUES.s8Start} durationInFrames={CUES.s13Start - CUES.s8Start} name="Act3-ConnectorAndEMarker">
        <Act3_ConnectorAndEMarker />
      </Sequence>

      {/* Act 4: Loose Port Wear -> Hidden Cost Scale -> Interactive Follow CTA (1620..2190f) */}
      <Sequence from={CUES.s13Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s13Start} name="Act4-PortWearAndOutro">
        <Act4_PortWearAndOutro />
      </Sequence>

      {/* Geometric Kurzgesagt Iris Wipe Transitions across World Shifts */}
      <HybridTransitionOverlay frame={frame} />

      {/* Subtle Fixed-Seed Paper Grain Unifying Plates & Vectors */}
      <StaticGrainOverlay />

      {/* Clean Pure-White Persian Captions (No Underlines, Auto-Hides on CTA) */}
      <CleanCaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelChargingCableV2: React.FC<ReelChargingCableV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={CHARGING_CABLE_V2_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <ChargingCableV2Timeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelChargingCableV2;
