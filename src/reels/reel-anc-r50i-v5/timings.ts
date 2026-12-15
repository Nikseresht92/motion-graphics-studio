import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import {
  FPS,
  HOLD_FRAMES,
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from '../reel-anc-r50i/cues';
import voiceover from '../reel-anc-r50i/voiceover.wav';

export const VIDEO_CONFIG = {
  id: 'ReelAncR50iV5',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export {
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
 * Instagram Reels Asymmetric Safe Zone:
 * - Clears top UI (0..260), bottom caption/audio stack (1480..1920),
 *   and right-hand Like/Comment/Share rail (928..1080 -> 152px margin).
 */
export const V5_SAFE_ZONE = {
  top: 260,
  bottom: 440,
  left: 64,
  right: 152,
  width: 864,
  height: 1220,
  centerX: 515,
  centerY: 850,
} as const;

export const ACT_WINDOWS = {
  act1: { from: 0, durationInFrames: 390, end: 390 }, // Scenes 1 & 2
  act2: { from: 390, durationInFrames: 540, end: 930 }, // Scenes 3 & 4
  act3: { from: 930, durationInFrames: 570, end: 1500 }, // Scenes 5 & 6
} as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

/**
 * Dead-Silence Audio Vacuum Windows:
 * Drops BGM cleanly to 0 right as opposing acoustic shapes annihilate (f=132 & f=372)
 * so the viewer physically feels the acoustic silence.
 */
export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: 132, to: 149, level: 0, rampFrames: 2 },
  { from: 268, to: 299, level: 0.22, rampFrames: 4 },
  { from: 372, to: 389, level: 0, rampFrames: 2 },
  { from: 474, to: 536, level: 0.28, rampFrames: 5 },
  { from: 642, to: 678, level: 0.1, rampFrames: 3 },
  { from: 722, to: 798, level: 0.2, rampFrames: 3 },
  { from: 1012, to: 1108, level: 0.34, rampFrames: 7 },
  { from: 1410, to: 1475, level: 0.32, rampFrames: 8 },
];

export const SFX_CUES: SfxCue[] = [
  { id: 'v5-s1-open', src: SFX.whoosh, from: 0, volume: 0.26, playbackRate: 1.18 },
  { id: 'v5-s1-bud', src: SFX.pop, from: KEY_FRAMES.s1HighlightWord, volume: 0.24, playbackRate: 1.08 },
  { id: 'v5-s1-quiet', src: SFX.ding, from: KEY_FRAMES.s1Collide, volume: 0.3, playbackRate: 1.16 },

  { id: 'v5-s2-iris', src: SFX.whoosh, from: TIMELINE.s2A.from - 2, volume: 0.26, playbackRate: 1.14 },
  { id: 'v5-s2-stamp', src: SFX.pop, from: KEY_FRAMES.s2DspPulse, volume: 0.34, playbackRate: 1.32 },
  { id: 'v5-s2-poof', src: SFX.ding, from: KEY_FRAMES.s2CancelComplete, volume: 0.3, playbackRate: 1.2 },

  { id: 'v5-s3-speed', src: SFX.whoosh, from: TIMELINE.s3A.from - 2, volume: 0.26, playbackRate: 1.28 },
  { id: 'v5-s3-lock', src: SFX.ding, from: KEY_FRAMES.s3CounterLock, volume: 0.32, playbackRate: 1.26 },
  { id: 'v5-s3-blink', src: SFX.pop, from: TIMELINE.s3B.from + 4, volume: 0.25, playbackRate: 1.1 },
  { id: 'v5-s3-intercept', src: SFX.ding, from: 652, volume: 0.28, playbackRate: 1.18 },

  { id: 'v5-s4-shout', src: SFX.alert, from: KEY_FRAMES.s4SpikeJump, volume: 0.32, playbackRate: 1.12 },
  { id: 'v5-s4-tap', src: SFX.pop, from: KEY_FRAMES.s4TouchRipple, volume: 0.34, playbackRate: 1.24 },
  { id: 'v5-s4-bloom', src: SFX.whoosh, from: KEY_FRAMES.s4TouchRipple + 6, volume: 0.22, playbackRate: 1.06 },

  { id: 'v5-s5-scale', src: SFX.whoosh, from: TIMELINE.s5A.from - 2, volume: 0.24, playbackRate: 0.96 },
  { id: 'v5-s5-swipe', src: SFX.whoosh, from: KEY_FRAMES.s5ProductReveal - 10, volume: 0.28, playbackRate: 1.38 },
  { id: 'v5-s5-reveal', src: SFX.ding, from: KEY_FRAMES.s5ProductReveal + 4, volume: 0.3, playbackRate: 1.08 },
  { id: 'v5-s5-orbit', src: SFX.ding, from: TIMELINE.s5B.from + 26, volume: 0.26, playbackRate: 1.2 },
  { id: 'v5-s5-cinema', src: SFX.pop, from: TIMELINE.s5C.from + 20, volume: 0.26, playbackRate: 1.06 },

  { id: 'v5-s6-fake', src: SFX.alert, from: TIMELINE.s6A.from + 10, volume: 0.25, playbackRate: 0.94 },
  { id: 'v5-s6-app', src: SFX.whoosh, from: KEY_FRAMES.s6PhoneSlide, volume: 0.26, playbackRate: 1.14 },
  { id: 'v5-s6-verified', src: SFX.ding, from: KEY_FRAMES.s6PhoneSlide + 26, volume: 0.32, playbackRate: 1.18 },
  { id: 'v5-s6-send', src: SFX.pop, from: KEY_FRAMES.s6SendPulse, volume: 0.32, playbackRate: 1.3 },
];
