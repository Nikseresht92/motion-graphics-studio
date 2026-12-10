import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import {
  AudioMixer,
  CameraRig,
  CinemaEngine,
  DepthParticles,
  EngineQuality,
  createTheme,
} from '../../engine';
import { BrightWorld, CaptionOverlay, ForegroundLeaves } from './props/World';
import { Act1 } from './scenes/Act1';
import { Act2 } from './scenes/Act2';
import { Act3 } from './scenes/Act3';
import { AUDIO_ASSETS, CUES, TOTAL_DURATION_FRAMES, VOICEOVER_RATE } from './timings';

export interface ReelBluetoothProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const BLUETOOTH_THEME = createTheme('obsidianCyan', {
  id: 'bluetoothBrightCheerful',
  name: 'Bluetooth Bright Cheerful Kurzgesagt',
  bgTop: '#7DD3FC',
  bgMid: '#38BDF8',
  bgBottom: '#075985',
  bgDeepest: '#075985',
  primary: '#06B6D4',
  primarySoft: '#A5F3FC',
  secondary: '#FACC15',
  secondarySoft: '#FEF08A',
  accent: '#34D399',
  alert: '#F43F5E',
  success: '#34D399',
  textPrimary: '#FFFFFF',
  textSecondary: '#E0F2FE',
  textMuted: '#BAE6FD',
  mistPrimary: 'rgba(186, 230, 253, 0.35)',
  mistSecondary: 'rgba(250, 204, 21, 0.18)',
  glowCore: '#FFFBEB',
  silhouette: '#0C4A6E',
  silhouetteEdge: '#38BDF8',
  vignetteColor: 'rgba(7, 89, 133, 0.18)',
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

  return (
    <AbsoluteFill style={{ backgroundColor: '#7DD3FC', overflow: 'hidden' }}>
      <AudioMixer voiceover={voiceoverConfig} muted={muted} />
      <CameraRig
        zoomFrom={1}
        zoomTo={1.045}
        panXFrom={-8}
        panXTo={8}
        panYFrom={6}
        panYTo={-8}
        durationInFrames={TOTAL_DURATION_FRAMES}
        handheld={0.22}
      >
        <BrightWorld frame={frame} />
        <DepthParticles
          tiers={[0, 1]}
          starCount={26}
          dustCount={18}
          warmColor="#FDE68A"
          coolColor="#FFFFFF"
          opacity={0.5}
          speed={0.55}
          seed={42}
        />
        <Sequence from={CUES.s1Start} durationInFrames={CUES.s5Start - CUES.s1Start} name="Act1-Discovery">
          <Act1 />
        </Sequence>
        <Sequence from={CUES.s5Start} durationInFrames={CUES.s9Start - CUES.s5Start} name="Act2-TrustAndHopping">
          <Act2 />
        </Sequence>
        <Sequence from={CUES.s9Start} durationInFrames={TOTAL_DURATION_FRAMES - CUES.s9Start} name="Act3-MusicWallRecapCta">
          <Act3 />
        </Sequence>
        <ForegroundLeaves frame={frame} />
      </CameraRig>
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
