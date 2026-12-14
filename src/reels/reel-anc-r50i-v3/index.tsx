import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import { AncV3SubtitleBar } from './components/AncV3SubtitleBar';
import { SwissEditorialBackdrop } from './components/SwissMotionKit';
import { Scene1HookV3 } from './scenes/Scene1HookV3';
import { Scene2MechanismV3 } from './scenes/Scene2MechanismV3';
import { Scene3SpeedV3 } from './scenes/Scene3SpeedV3';
import { Scene4SuddenV3 } from './scenes/Scene4SuddenV3';
import { Scene5ProductV3 } from './scenes/Scene5ProductV3';
import { Scene6CtaV3 } from './scenes/Scene6CtaV3';
import {
  ANC_THEME,
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  TIMELINE,
  V3_PALETTE,
} from './timings';

export interface ReelAncR50iV3Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const ANC_V3_CINEMA_THEME = createTheme('cosmicIndigo', {
  id: 'ancR50iSwissDaylightV3',
  name: 'Active Noise Cancellation V3 — Swiss Daylight Editorial Lab',
  bgTop: V3_PALETTE.paper,
  bgMid: V3_PALETTE.paperWarm,
  bgBottom: V3_PALETTE.paperInset,
  bgDeepest: V3_PALETTE.paperWarm,
  primary: V3_PALETTE.teal,
  primarySoft: V3_PALETTE.tealSoft,
  secondary: V3_PALETTE.ochre,
  secondarySoft: V3_PALETTE.ochreSoft,
  accent: V3_PALETTE.cobalt,
  alert: V3_PALETTE.vermilion,
  success: V3_PALETTE.teal,
  textPrimary: V3_PALETTE.ink,
  textSecondary: V3_PALETTE.inkSoft,
  textMuted: V3_PALETTE.inkMuted,
  grainOpacity: 0,
});

const AncR50iV3Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const voiceoverConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.voiceover,
      playbackRate: 1,
      volume: 1,
    }),
    []
  );

  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.08,
      fadeInFrames: 18,
      fadeOutFrames: 30,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: V3_PALETTE.paper,
        overflow: 'hidden',
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
      }}
    >
      {/* Audio Track: Drop recorded narration at src/reels/reel-anc-r50i-v3/voiceover.wav */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.85}
        muted={muted}
      />

      {/* 100% Procedural Swiss Daylight Editorial Backdrop + Chapter Rail */}
      <SwissEditorialBackdrop />

      {/* Scene 1 (Hook): 0..150 */}
      <Sequence
        name="V3 Scene 1 - Swiss Oscillograph Hook (1A-1B)"
        from={TIMELINE.scene1.from}
        durationInFrames={TIMELINE.scene1.durationInFrames}
      >
        <Scene1HookV3 />
      </Sequence>

      {/* Scene 2 (Mechanism): 150..390 */}
      <Sequence
        name="V3 Scene 2 - Acoustic Lab & Phase Inverter (2A-2C)"
        from={TIMELINE.scene2.from}
        durationInFrames={TIMELINE.scene2.durationInFrames}
      >
        <Scene2MechanismV3 />
      </Sequence>

      {/* Scene 3 (Speed — 15 Microseconds): 390..690 */}
      <Sequence
        name="V3 Scene 3 - Solari Chronograph & Shield (3A-3C)"
        from={TIMELINE.scene3.from}
        durationInFrames={TIMELINE.scene3.durationInFrames}
      >
        <Scene3SpeedV3 />
      </Sequence>

      {/* Scene 4 (Sudden Noise & Transparency): 690..930 */}
      <Sequence
        name="V3 Scene 4 - Seismograph & Louvers (4A-4B)"
        from={TIMELINE.scene4.from}
        durationInFrames={TIMELINE.scene4.durationInFrames}
      >
        <Scene4SuddenV3 />
      </Sequence>

      {/* Scene 5 (Product Showcase — Anker R50i NC): 930..1260 */}
      <Sequence
        name="V3 Scene 5 - Anker R50i NC Editorial Sheet (5A-5C)"
        from={TIMELINE.scene5.from}
        durationInFrames={TIMELINE.scene5.durationInFrames}
      >
        <Scene5ProductV3 />
      </Sequence>

      {/* Scene 6 (Authenticity & CTA): 1260..1500 */}
      <Sequence
        name="V3 Scene 6 - QC Inspection & Editorial CTA (6A-6B)"
        from={TIMELINE.scene6.from}
        durationInFrames={TIMELINE.scene6.durationInFrames}
      >
        <Scene6CtaV3 />
      </Sequence>

      {/* Dedicated Unboxed Swiss Daylight Persian Subtitles (auto-hidden in 6B) */}
      <AncV3SubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelAncR50iV3: React.FC<ReelAncR50iV3Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={ANC_V3_CINEMA_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AncR50iV3Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelAncR50iV3;
