import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import { AncV2SubtitleBar } from './components/AncV2SubtitleBar';
import { PureMotionBackdrop } from './components/PureMotionKit';
import { Scene1HookV2 } from './scenes/Scene1HookV2';
import { Scene2MechanismV2 } from './scenes/Scene2MechanismV2';
import { Scene3SpeedV2 } from './scenes/Scene3SpeedV2';
import { Scene4SuddenV2 } from './scenes/Scene4SuddenV2';
import { Scene5ProductV2 } from './scenes/Scene5ProductV2';
import { Scene6CtaV2 } from './scenes/Scene6CtaV2';
import {
  ANC_THEME,
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  TIMELINE,
  V2_PALETTE,
} from './timings';

export interface ReelAncR50iV2Props {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const ANC_V2_CINEMA_THEME = createTheme('cosmicIndigo', {
  id: 'ancR50iPureMotionV2',
  name: 'Active Noise Cancellation V2 — Pure Motion Graphics',
  bgTop: V2_PALETTE.bg,
  bgMid: V2_PALETTE.surface,
  bgBottom: V2_PALETTE.bgDeep,
  bgDeepest: '#03050A',
  primary: V2_PALETTE.antiMint,
  primarySoft: '#6EE7B7',
  secondary: V2_PALETTE.spikeAmber,
  secondarySoft: '#FDE68A',
  accent: V2_PALETTE.antiMint,
  alert: V2_PALETTE.noiseRed,
  success: V2_PALETTE.antiMint,
  textPrimary: V2_PALETTE.textPrimary,
  textSecondary: V2_PALETTE.textMuted,
  textMuted: '#64748B',
  grainOpacity: 0,
});

const AncR50iV2Timeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
        backgroundColor: V2_PALETTE.bg,
        overflow: 'hidden',
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
      }}
    >
      {/* Audio Track: Drop recorded narration at src/reels/reel-anc-r50i-v2/voiceover.wav */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.85}
        muted={muted}
      />

      {/* 100% Procedural Obsidian Acoustic Studio Backdrop */}
      <PureMotionBackdrop />

      {/* Scene 1 (Hook): 0..150 */}
      <Sequence
        name="V2 Scene 1 - Hook (1A-1B)"
        from={TIMELINE.scene1.from}
        durationInFrames={TIMELINE.scene1.durationInFrames}
      >
        <Scene1HookV2 />
      </Sequence>

      {/* Scene 2 (Mechanism): 150..390 */}
      <Sequence
        name="V2 Scene 2 - Mechanism (2A-2C)"
        from={TIMELINE.scene2.from}
        durationInFrames={TIMELINE.scene2.durationInFrames}
      >
        <Scene2MechanismV2 />
      </Sequence>

      {/* Scene 3 (Speed — 15 Microseconds): 390..690 */}
      <Sequence
        name="V2 Scene 3 - 15 Microseconds (3A-3C)"
        from={TIMELINE.scene3.from}
        durationInFrames={TIMELINE.scene3.durationInFrames}
      >
        <Scene3SpeedV2 />
      </Sequence>

      {/* Scene 4 (Sudden Noise & Transparency): 690..930 */}
      <Sequence
        name="V2 Scene 4 - Sudden Noise & Transparency (4A-4B)"
        from={TIMELINE.scene4.from}
        durationInFrames={TIMELINE.scene4.durationInFrames}
      >
        <Scene4SuddenV2 />
      </Sequence>

      {/* Scene 5 (Product Showcase — Anker R50i NC): 930..1260 */}
      <Sequence
        name="V2 Scene 5 - Anker R50i NC Showcase (5A-5C)"
        from={TIMELINE.scene5.from}
        durationInFrames={TIMELINE.scene5.durationInFrames}
      >
        <Scene5ProductV2 />
      </Sequence>

      {/* Scene 6 (Authenticity & CTA): 1260..1500 */}
      <Sequence
        name="V2 Scene 6 - Authenticity & CTA (6A-6B)"
        from={TIMELINE.scene6.from}
        durationInFrames={TIMELINE.scene6.durationInFrames}
      >
        <Scene6CtaV2 />
      </Sequence>

      {/* Dedicated Unboxed Kinetic Persian Subtitles (Safe Zone Y: 1352..1476) */}
      <AncV2SubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelAncR50iV2: React.FC<ReelAncR50iV2Props> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={ANC_V2_CINEMA_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AncR50iV2Timeline muted={muted} />
  </CinemaEngine>
);

export default ReelAncR50iV2;
