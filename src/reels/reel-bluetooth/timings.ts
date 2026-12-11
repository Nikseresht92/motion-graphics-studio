import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import { CUES, S11_STEPS } from './cues';
import voiceover from './voiceover.wav';

export {
  AUDIO_END_FRAME,
  CAPTION_BEATS,
  CUES,
  FPS,
  RAW_VOICEOVER_SECONDS,
  S11_STEPS,
  TOTAL_DURATION_FRAMES,
  VIDEO_CONFIG,
  VOICEOVER_RATE,
} from './cues';
export type { CaptionBeat } from './cues';

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.curiousCircuits,
} as const;

export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: CUES.s2Start - 6, to: CUES.s2Start + 75, level: 0.5, rampFrames: 12 },
  { from: CUES.s5Start - 6, to: CUES.s5Start + 90, level: 0.48, rampFrames: 12 },
  { from: CUES.s8Start, to: CUES.s9Start, level: 0.52, rampFrames: 10 },
  { from: CUES.s10Start + 40, to: CUES.s11Start, level: 0.45, rampFrames: 12 },
];

/**
 * Tasteful, selective SFX cues locked directly to hero impacts and major world shifts.
 */
export const SFX_CUES: SfxCue[] = [
  { id: 'bt-s1-pop', src: SFX.pop, from: CUES.s1Start + 14, volume: 0.2, playbackRate: 1.08 },
  { id: 'bt-s2-cut', src: SFX.whoosh, from: CUES.s2Start - 4, volume: 0.24, playbackRate: 1.04 },
  { id: 'bt-s2-slash', src: SFX.alert, from: CUES.s2Start + 36, volume: 0.18, playbackRate: 1.15 },
  { id: 'bt-s3-beacon', src: SFX.pop, from: CUES.s3Start + 34, volume: 0.18, playbackRate: 1.24 },
  { id: 'bt-s4-tap', src: SFX.ding, from: CUES.s4Start + 72, volume: 0.24, playbackRate: 1.18 },

  { id: 'bt-s5-vault', src: SFX.whoosh, from: CUES.s5Start - 5, volume: 0.23, playbackRate: 0.96 },
  { id: 'bt-s5-lock', src: SFX.ding, from: CUES.s5Start + 64, volume: 0.25, playbackRate: 1.1 },
  { id: 'bt-s6-match', src: SFX.ding, from: CUES.s6Start + 46, volume: 0.22, playbackRate: 1.28 },
  { id: 'bt-s7-spectrum', src: SFX.whoosh, from: CUES.s7Start - 5, volume: 0.24, playbackRate: 1.08 },
  { id: 'bt-s8-1600', src: SFX.ding, from: CUES.s8Start + 112, volume: 0.25, playbackRate: 1.32 },

  { id: 'bt-s9-studio', src: SFX.whoosh, from: CUES.s9Start - 5, volume: 0.22, playbackRate: 1.02 },
  { id: 'bt-s10-wall', src: SFX.pop, from: CUES.s10Start + 58, volume: 0.26, playbackRate: 0.8 },
  { id: 'bt-s10-cutoff', src: SFX.alert, from: CUES.s10Start + 150, volume: 0.19, playbackRate: 0.9 },
  { id: 'bt-s11-step1', src: SFX.pop, from: S11_STEPS.step1, volume: 0.2, playbackRate: 1.06 },
  { id: 'bt-s11-step2', src: SFX.pop, from: S11_STEPS.step2, volume: 0.21, playbackRate: 1.18 },
  { id: 'bt-s11-step3', src: SFX.ding, from: S11_STEPS.step3, volume: 0.23, playbackRate: 1.3 },
  { id: 'bt-s12-cta', src: SFX.ding, from: CUES.s12Start + 26, volume: 0.22, playbackRate: 1.2 },
];
