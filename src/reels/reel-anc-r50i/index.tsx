import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { AudioMixer, CinemaEngine, EngineQuality, createTheme } from '../../engine';
import { AncBackground } from './components/AncBackground';
import { AncSubtitleBar } from './components/AncSubtitleBar';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Mechanism } from './scenes/Scene2Mechanism';
import { Scene3Speed } from './scenes/Scene3Speed';
import { Scene4SuddenAndTransparency } from './scenes/Scene4SuddenAndTransparency';
import { Scene5ProductShowcase } from './scenes/Scene5ProductShowcase';
import { Scene6AuthenticityCta } from './scenes/Scene6AuthenticityCta';
import {
  ANC_THEME,
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  TIMELINE,
} from './timings';

export interface ReelAncR50iProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

const ANC_CINEMA_THEME = createTheme('cosmicIndigo', {
  id: 'ancR50iDarkTech',
  name: 'Active Noise Cancellation — Anker R50i NC',
  bgTop: ANC_THEME.bg,
  bgMid: ANC_THEME.cardSurface,
  bgBottom: ANC_THEME.bgDeep,
  bgDeepest: '#05080F',
  primary: ANC_THEME.antiMint,
  primarySoft: '#6EE7B7',
  secondary: ANC_THEME.spikeYellow,
  secondarySoft: '#FDE68A',
  accent: ANC_THEME.antiMint,
  alert: ANC_THEME.noiseRed,
  success: ANC_THEME.antiMint,
  textPrimary: ANC_THEME.textPrimary,
  textSecondary: ANC_THEME.textMuted,
  textMuted: '#64748B',
  grainOpacity: 0,
});

const AncR50iTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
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
        backgroundColor: ANC_THEME.bg,
        overflow: 'hidden',
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
      }}
    >
      {/* Audio Track: Drop your recorded narration at src/reels/reel-anc-r50i/voiceover.wav */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.85}
        muted={muted}
      />

      {/* Minimalist Verge / Zack D. Films Dark Grid & Ambient Radial Glow */}
      <AncBackground />

      {/* Scene 1 (Hook): 0..150 */}
      <Sequence
        name="Scene 1 - Hook (1A-1B)"
        from={TIMELINE.scene1.from}
        durationInFrames={TIMELINE.scene1.durationInFrames}
      >
        <Scene1Hook />
      </Sequence>

      {/* Scene 2 (Mechanism): 150..390 */}
      <Sequence
        name="Scene 2 - Mechanism (2A-2C)"
        from={TIMELINE.scene2.from}
        durationInFrames={TIMELINE.scene2.durationInFrames}
      >
        <Scene2Mechanism />
      </Sequence>

      {/* Scene 3 (Speed — 15 Microseconds): 390..690 */}
      <Sequence
        name="Scene 3 - 15 Microseconds (3A-3C)"
        from={TIMELINE.scene3.from}
        durationInFrames={TIMELINE.scene3.durationInFrames}
      >
        <Scene3Speed />
      </Sequence>

      {/* Scene 4 (Sudden Noise & Transparency): 690..930 */}
      <Sequence
        name="Scene 4 - Sudden Noise & Transparency (4A-4B)"
        from={TIMELINE.scene4.from}
        durationInFrames={TIMELINE.scene4.durationInFrames}
      >
        <Scene4SuddenAndTransparency />
      </Sequence>

      {/* Scene 5 (Product Showcase — Anker R50i NC): 930..1260 */}
      <Sequence
        name="Scene 5 - Anker R50i NC Showcase (5A-5C)"
        from={TIMELINE.scene5.from}
        durationInFrames={TIMELINE.scene5.durationInFrames}
      >
        <Scene5ProductShowcase />
      </Sequence>

      {/* Scene 6 (Authenticity & CTA): 1260..1500 */}
      <Sequence
        name="Scene 6 - Authenticity & CTA (6A-6B)"
        from={TIMELINE.scene6.from}
        durationInFrames={TIMELINE.scene6.durationInFrames}
      >
        <Scene6AuthenticityCta />
      </Sequence>

      {/* Dedicated Persian Broadcast Subtitle Bar (Safe Zone Y: 1352..1476) */}
      <AncSubtitleBar />
    </AbsoluteFill>
  );
};

export const ReelAncR50i: React.FC<ReelAncR50iProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => (
  <CinemaEngine
    theme={ANC_CINEMA_THEME}
    quality={quality}
    safeZonePreset="instagram-reels"
    direction="rtl"
    showSafeZoneGuide={showSafeZoneGuide}
  >
    <AncR50iTimeline muted={muted} />
  </CinemaEngine>
);

export default ReelAncR50i;
