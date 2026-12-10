import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import {
  BluetoothTransitionOverlay,
  CaptionOverlay,
  StaticGrainOverlay,
} from './props/World';
import { Act1 } from './scenes/Act1';
import { Act2 } from './scenes/Act2';
import { Act3 } from './scenes/Act3';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SFX_CUES,
  TOTAL_DURATION_FRAMES,
  VOICEOVER_RATE,
} from './timings';

export interface ReelBluetoothProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const BLUETOOTH_THEME = createTheme('cosmicIndigo', {
  id: 'bluetoothKurzgesagtStudio',
  name: 'Bluetooth Studio Kurzgesagt',
  bgTop: '#0D133D',
  bgMid: '#1B2D7A',
  bgBottom: '#0E4878',
  bgDeepest: '#080D2C',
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

const BluetoothTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
    <AbsoluteFill style={{ backgroundColor: '#080D2C', overflow: 'hidden' }}>
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.88}
        muted={muted}
      />

      {/* Act 1: Twilight Spotlighting Hook -> Myth Slash & EM Dome -> Macro Beacon -> Clean Selection UI */}
      <Sequence from={CUES.s1Start} durationInFrames={CUES.s5Start - CUES.s1Start} name="Act1-Discovery">
        <Act1 />
      </Sequence>

      {/* Act 2: Royal Vault Key Forge -> Emerald Auto-Reconnect -> Blueprint AFH Spectrum -> 1600/s Overdrive */}
      <Sequence from={CUES.s5Start} durationInFrames={CUES.s9Start - CUES.s5Start} name="Act2-TrustAndHopping">
        <Act2 />
      </Sequence>

      {/* Act 3: Studio Packet Slicer -> Architectural Brick Wall -> 3-Tier Recap -> Safe-Zone Poll Finale */}
      <Sequence from={CUES.s9Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s9Start} name="Act3-MusicWallRecapCta">
        <Act3 />
      </Sequence>

      {/* Story-Matched Kurzgesagt Geometric Transitions across Color Worlds */}
      <BluetoothTransitionOverlay frame={frame} />

      {/* Subtle Fixed-Seed Print Grain unifying all cel-shaded vectors */}
      <StaticGrainOverlay />

      {/* Pure-White Safe-Zone Persian Captions (No Underlines, Auto-Hides on CTA) */}
      <CaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelBluetooth: React.FC<ReelBluetoothProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={BLUETOOTH_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <BluetoothTimeline muted={muted} />
  </CinemaEngine>
);

export default ReelBluetooth;
