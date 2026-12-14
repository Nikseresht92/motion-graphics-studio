import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import {
  ANC_THEME,
  FPS,
  HOLD_FRAMES,
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from '../reel-anc-r50i/cues';
import voiceover from './voiceover.wav';

export const VIDEO_CONFIG = {
  id: 'ReelAncR50iV4',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export {
  ANC_THEME,
  FPS,
  HOLD_FRAMES,
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
};

/**
 * True Instagram Reels Asymmetric Safe Zone for V4:
 * - Clears top Reels header (0..260)
 * - Clears bottom caption/audio stack (1480..1920)
 * - Clears right-hand Like/Comment/Share/More rail (928..1080 -> 152px margin)
 * - Optical safe stage spans X: 64..928 (width 864, centerX 496)
 */
export const V4_SAFE_ZONE = {
  top: 260,
  bottom: 440,
  left: 64,
  right: 152,
  width: 864,
  height: 1220,
  stageHeight: 1080,
  subtitleTop: 1356,
  subtitleHeight: 118,
  centerX: 496,
  centerY: 800,
} as const;

/**
 * V4 Visual Identity: Apple Keynote x Zack D. Films Real 3D Studio Palette
 * Smoothly shifts between Obsidian Acoustic Studio, Microscopic Silicon Gold,
 * Golden Daylight Transparency, and Warm Travertine Product Studio.
 */
export const V4_PALETTE = {
  obsidian: '#060911',
  obsidianSurface: '#0E1422',
  studioLight: '#EDE7DC',
  studioWarm: '#F5EFE4',
  inkLight: '#F8FAFC',
  inkDark: '#12161F',
  inkMutedLight: '#9BA6BC',
  inkMutedDark: '#525B6B',

  crimson: '#FF3B4E',
  crimsonGlow: '#FF6B79',
  emerald: '#10E89F',
  emeraldDeep: '#099666',
  amber: '#FFB020',
  amberWarm: '#F59E0B',
  cobalt: '#2E7BFF',
  cobaltLight: '#60A5FA',
  gold: '#E7B95A',
} as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.minimalTech,
} as const;

/**
 * Dead-Silence Audio Vacuum Windows:
 * Cuts BGM cleanly to 0 right as the 3D opposing waves annihilate (f=132 & f=372)
 * so the viewer physically FEELS active noise cancellation lock into vacuum stillness.
 */
export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  // Dead-silence ANC vacuum drop in Scene 1
  { from: 132, to: 149, level: 0, rampFrames: 2 },
  // Microscopic DSP chamber tension dip
  { from: 268, to: 299, level: 0.2, rampFrames: 4 },
  // Dead-silence ANC vacuum drop in Scene 2 wave annihilation
  { from: 372, to: 389, level: 0, rampFrames: 2 },
  // Chronograph 15us focus dip
  { from: 472, to: 536, level: 0.26, rampFrames: 5 },
  // Acoustic shield deflection hush
  { from: 632, to: 658, level: 0.08, rampFrames: 3 },
  // Sudden 95dB transient alert dip
  { from: 722, to: 798, level: 0.18, rampFrames: 3 },
  // Hero product reveal clarity
  { from: 1012, to: 1110, level: 0.34, rampFrames: 8 },
  // Final CTA clarity
  { from: 1410, to: 1475, level: 0.3, rampFrames: 8 },
];

export const SFX_CUES: SfxCue[] = [
  { id: 'v4-s1-open', src: SFX.whoosh, from: 0, volume: 0.26, playbackRate: 1.24 },
  { id: 'v4-s1-mark', src: SFX.pop, from: KEY_FRAMES.s1HighlightWord, volume: 0.22, playbackRate: 1.06 },
  { id: 'v4-s1-vacuum', src: SFX.ding, from: KEY_FRAMES.s1Collide, volume: 0.3, playbackRate: 1.14 },

  { id: 'v4-s2-dive', src: SFX.whoosh, from: TIMELINE.s2A.from - 2, volume: 0.25, playbackRate: 1.12 },
  { id: 'v4-s2-dsp', src: SFX.pop, from: KEY_FRAMES.s2DspPulse, volume: 0.34, playbackRate: 1.38 },
  { id: 'v4-s2-zero', src: SFX.ding, from: KEY_FRAMES.s2CancelComplete, volume: 0.28, playbackRate: 1.18 },

  { id: 'v4-s3-orbit', src: SFX.whoosh, from: TIMELINE.s3A.from - 2, volume: 0.24, playbackRate: 1.26 },
  { id: 'v4-s3-lock', src: SFX.ding, from: KEY_FRAMES.s3CounterLock, volume: 0.3, playbackRate: 1.28 },
  { id: 'v4-s3-clash', src: SFX.pop, from: TIMELINE.s3B.from, volume: 0.24, playbackRate: 1.18 },
  { id: 'v4-s3-shield', src: SFX.pop, from: 632, volume: 0.26, playbackRate: 0.94 },

  { id: 'v4-s4-spike', src: SFX.alert, from: KEY_FRAMES.s4SpikeJump, volume: 0.34, playbackRate: 1.16 },
  { id: 'v4-s4-touch', src: SFX.pop, from: KEY_FRAMES.s4TouchRipple, volume: 0.32, playbackRate: 1.25 },
  { id: 'v4-s4-louvers', src: SFX.whoosh, from: KEY_FRAMES.s4TouchRipple + 5, volume: 0.2, playbackRate: 1.04 },

  { id: 'v4-s5-monolith', src: SFX.whoosh, from: TIMELINE.s5A.from - 2, volume: 0.22, playbackRate: 0.92 },
  { id: 'v4-s5-shatter', src: SFX.alert, from: KEY_FRAMES.s5ProductReveal - 14, volume: 0.24, playbackRate: 1.42 },
  { id: 'v4-s5-reveal', src: SFX.ding, from: KEY_FRAMES.s5ProductReveal + 4, volume: 0.28, playbackRate: 1.04 },
  { id: 'v4-s5-battery', src: SFX.ding, from: TIMELINE.s5B.from + 34, volume: 0.25, playbackRate: 1.22 },
  { id: 'v4-s5-tray', src: SFX.pop, from: TIMELINE.s5C.from + 22, volume: 0.26, playbackRate: 1.06 },

  { id: 'v4-s6-xray', src: SFX.alert, from: TIMELINE.s6A.from + 8, volume: 0.24, playbackRate: 0.9 },
  { id: 'v4-s6-verify', src: SFX.whoosh, from: KEY_FRAMES.s6PhoneSlide, volume: 0.24, playbackRate: 1.12 },
  { id: 'v4-s6-verified', src: SFX.ding, from: KEY_FRAMES.s6PhoneSlide + 24, volume: 0.3, playbackRate: 1.16 },
  { id: 'v4-s6-cta', src: SFX.pop, from: KEY_FRAMES.s6SendPulse, volume: 0.3, playbackRate: 1.3 },
];
