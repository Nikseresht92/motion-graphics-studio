import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { AudioMixer, CinemaEngine } from '../../engine';
import {
  AncV5CaptionOverlay,
  AncV5TransitionOverlay,
  StaticGrainOverlay,
} from './props/World';
import { Act1HookAndFactory } from './scenes/Act1HookAndFactory';
import { Act2SpeedAndLimits } from './scenes/Act2SpeedAndLimits';
import { Act3ProductAndTrust } from './scenes/Act3ProductAndTrust';
import {
  ACT_WINDOWS,
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  SFX_CUES,
  VIDEO_CONFIG,
} from './timings';

/**
 * ReelAncR50iV5 — Kurzgesagt-Inspired Cel-Shaded Vector & 3D Isometric Explainer
 * Brand-new storyboard built from scratch strictly around the Persian ANC narration,
 * channeling ReelBluetooth's multiplane illustrated worlds, geometric transitions,
 * halftone print shading, and dead-silence audio vacuum beats.
 */
export const ReelAncR50iV5: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <CinemaEngine theme="cosmicIndigo" quality="final" safeZonePreset="instagram-reels" direction="rtl">
      <AbsoluteFill style={{ backgroundColor: '#161142', overflow: 'hidden' }}>
        <AudioMixer
          voiceover={{ src: AUDIO_ASSETS.voiceover, volume: 1 }}
          bgm={{
            src: AUDIO_ASSETS.bgm,
            maxVolume: 0.085,
            fadeInFrames: 18,
            fadeOutFrames: 30,
            loop: true,
            duckWindows: BGM_DUCK_WINDOWS,
          }}
          sfx={SFX_CUES}
          sfxMasterScale={0.88}
        />

        {/* Act 1 (0..390f): Street Café Chaos -> Sound Swallows Sound & Isometric Micro-Factory */}
        <Sequence from={ACT_WINDOWS.act1.from} durationInFrames={ACT_WINDOWS.act1.durationInFrames}>
          <Act1HookAndFactory />
        </Sequence>

        {/* Act 2 (390..930f): 15μs Relay, Giant Slow-Mo Blink, Ear Canal Cutaway, Friend Shout & Origami Tap */}
        <Sequence from={ACT_WINDOWS.act2.from} durationInFrames={ACT_WINDOWS.act2.durationInFrames}>
          <Act2SpeedAndLimits />
        </Sequence>

        {/* Act 3 (930..1500f): Luxury Scale, R50i NC Island, 45h Orbit, Travel Cinema, Fake Parade, Soundcore App & Sunrise CTA */}
        <Sequence from={ACT_WINDOWS.act3.from} durationInFrames={ACT_WINDOWS.act3.durationInFrames}>
          <Act3ProductAndTrust />
        </Sequence>

        {/* Story-matched Kurzgesagt geometric transitions */}
        <AncV5TransitionOverlay frame={frame} />

        {/* Subtle fixed-seed SVG paper grain unifying cel-shaded vector worlds */}
        <StaticGrainOverlay opacity={0.055} />

        {/* Clean pure-white Persian captions inside safe zone (auto-hidden on Scene 6B CTA) */}
        <AncV5CaptionOverlay frame={frame} />
      </AbsoluteFill>
    </CinemaEngine>
  );
};

export { VIDEO_CONFIG };
