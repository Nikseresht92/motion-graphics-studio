import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence } from 'remotion';
import {
  AudioMixer,
  CinemaEngine,
  EngineQuality,
  createTheme,
} from '../../engine';
import { CosmicBackdrop } from './components/CosmicBackdrop';
import { Scene1Illusion } from './scenes/Scene1Illusion';
import { Scene2Dissection } from './scenes/Scene2Dissection';
import { Scene3ResistanceHeat } from './scenes/Scene3ResistanceHeat';
import { Scene4Negotiation } from './scenes/Scene4Negotiation';
import { Scene5EMarker } from './scenes/Scene5EMarker';
import { Scene6PortWear } from './scenes/Scene6PortWear';
import { Scene7Outro } from './scenes/Scene7Outro';
import { AUDIO_ASSETS, SFX_CUES } from './audio';
import {
  COLORS,
  FONT_FAMILY,
  SAFE_ZONE,
  SCENES,
  VOICEOVER_DURATION_FRAMES,
} from './timings';

export interface ReelChargingCableProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const CHARGING_CABLE_THEME = createTheme('cosmicIndigo', {
  id: 'chargingCableKurzgesagt',
  name: 'Charging Cable Kurzgesagt Cosmic',
  bgTop: COLORS.bgRadial,
  bgMid: COLORS.bgMid,
  bgBottom: COLORS.bgDeep,
  bgDeepest: COLORS.bgDeep,
  primary: COLORS.cyan,
  primarySoft: COLORS.cyanBright,
  secondary: COLORS.gold,
  secondarySoft: COLORS.goldBright,
  accent: COLORS.copper,
  alert: COLORS.coral,
  success: COLORS.emerald,
  textPrimary: COLORS.white,
  textSecondary: COLORS.textSoft,
  textMuted: COLORS.textMuted,
  grainOpacity: 0,
});

const ENGINE_SAFE_ZONE = {
  top: SAFE_ZONE.top,
  bottom: SAFE_ZONE.bottomMargin,
  left: SAFE_ZONE.left,
  right: SAFE_ZONE.rightMargin,
};

const ChargingCableTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.065,
      fadeInFrames: 24,
      fadeOutFrames: 60,
      loop: true,
    }),
    []
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgDeep,
        overflow: 'hidden',
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Layer 1: Deep Cosmic Radial Backdrop, Subtle Grid, Deterministic Dust, Vignette */}
      <CosmicBackdrop />

      {/* Layer 2: Voiceover spanning 00:00 -> 01:12 (frames 0..2160) + Subtle BGM & SFX */}
      {!muted ? (
        <>
          <Sequence
            durationInFrames={VOICEOVER_DURATION_FRAMES}
            name="Voiceover-00to72s"
          >
            <Audio src={AUDIO_ASSETS.voiceover} volume={1} />
          </Sequence>
          <AudioMixer
            bgm={bgmConfig}
            sfx={SFX_CUES}
            sfxMasterScale={0.85}
            muted={muted}
          />
        </>
      ) : null}

      {/* Layer 3: 7 Overlapping Kurzgesagt Scenes (0.4s = 12f cubic handoffs, hold 01:12 -> 01:13) */}
      <Sequence
        from={SCENES.scene1.from}
        durationInFrames={SCENES.scene1.duration}
        name={SCENES.scene1.id}
      >
        <Scene1Illusion />
      </Sequence>

      <Sequence
        from={SCENES.scene2.from}
        durationInFrames={SCENES.scene2.duration}
        name={SCENES.scene2.id}
      >
        <Scene2Dissection />
      </Sequence>

      <Sequence
        from={SCENES.scene3.from}
        durationInFrames={SCENES.scene3.duration}
        name={SCENES.scene3.id}
      >
        <Scene3ResistanceHeat />
      </Sequence>

      <Sequence
        from={SCENES.scene4.from}
        durationInFrames={SCENES.scene4.duration}
        name={SCENES.scene4.id}
      >
        <Scene4Negotiation />
      </Sequence>

      <Sequence
        from={SCENES.scene5.from}
        durationInFrames={SCENES.scene5.duration}
        name={SCENES.scene5.id}
      >
        <Scene5EMarker />
      </Sequence>

      <Sequence
        from={SCENES.scene6.from}
        durationInFrames={SCENES.scene6.duration}
        name={SCENES.scene6.id}
      >
        <Scene6PortWear />
      </Sequence>

      <Sequence
        from={SCENES.scene7.from}
        durationInFrames={SCENES.scene7.duration}
        name={SCENES.scene7.id}
      >
        <Scene7Outro />
      </Sequence>
    </AbsoluteFill>
  );
};

export const ReelChargingCable: React.FC<ReelChargingCableProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={CHARGING_CABLE_THEME}
      quality={quality}
      safeZone={ENGINE_SAFE_ZONE}
      fontFamily={FONT_FAMILY}
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <ChargingCableTimeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelChargingCable;
