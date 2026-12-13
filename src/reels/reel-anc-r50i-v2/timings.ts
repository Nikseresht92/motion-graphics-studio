import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import {
  ANC_SAFE_ZONE,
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
  id: 'ReelAncR50iV2',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export {
  ANC_SAFE_ZONE,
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

export const V2_PALETTE = {
  bg: '#060911',
  bgDeep: '#04060B',
  surface: '#111827',
  surfaceLight: '#1E293B',
  noiseRed: '#FF3B5C',
  noiseRedGlow: 'rgba(255,59,92,0.45)',
  antiMint: '#1DF2A8',
  antiMintGlow: 'rgba(29,242,168,0.45)',
  spikeAmber: '#FFB830',
  spikeAmberGlow: 'rgba(255,184,48,0.45)',
  textPrimary: '#F8FAFC',
  textMuted: '#94A3B8',
  hairline: 'rgba(255,255,255,0.1)',
} as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.minimalTech,
} as const;

export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: 0, to: 148, level: 0.48, rampFrames: 8 },
  { from: 265, to: 385, level: 0.42, rampFrames: 8 },
  { from: 455, to: 540, level: 0.4, rampFrames: 8 },
  { from: 718, to: 805, level: 0.36, rampFrames: 6 },
  { from: 1010, to: 1170, level: 0.45, rampFrames: 10 },
  { from: 1320, to: 1470, level: 0.42, rampFrames: 10 },
];

export const SFX_CUES: SfxCue[] = [
  { id: 'v2-s1-highlight', src: SFX.pop, from: KEY_FRAMES.s1HighlightWord, volume: 0.2, playbackRate: 1.1 },
  { id: 'v2-s1-collide', src: SFX.ding, from: KEY_FRAMES.s1Collide, volume: 0.26, playbackRate: 1.05 },
  { id: 'v2-s2-enter', src: SFX.whoosh, from: TIMELINE.s2A.from - 3, volume: 0.2, playbackRate: 1.05 },
  { id: 'v2-s2-dsp', src: SFX.pop, from: KEY_FRAMES.s2DspPulse, volume: 0.26, playbackRate: 1.35 },
  { id: 'v2-s2-cancel', src: SFX.ding, from: KEY_FRAMES.s2CancelComplete, volume: 0.22, playbackRate: 1.15 },
  { id: 'v2-s3-zoom', src: SFX.whoosh, from: TIMELINE.s3A.from, volume: 0.22, playbackRate: 1.2 },
  { id: 'v2-s3-lock', src: SFX.ding, from: KEY_FRAMES.s3CounterLock, volume: 0.24, playbackRate: 1.25 },
  { id: 'v2-s3-shield', src: SFX.pop, from: 632, volume: 0.2, playbackRate: 0.95 },
  { id: 'v2-s4-spike', src: SFX.alert, from: KEY_FRAMES.s4SpikeJump, volume: 0.24, playbackRate: 1.15 },
  { id: 'v2-s4-tap', src: SFX.pop, from: KEY_FRAMES.s4TouchRipple, volume: 0.26, playbackRate: 1.25 },
  { id: 'v2-s5-reveal', src: SFX.whoosh, from: KEY_FRAMES.s5ProductReveal, volume: 0.24, playbackRate: 0.92 },
  { id: 'v2-s5-battery', src: SFX.ding, from: TIMELINE.s5B.from + 40, volume: 0.2, playbackRate: 1.18 },
  { id: 'v2-s6-warning', src: SFX.alert, from: TIMELINE.s6A.from + 10, volume: 0.2, playbackRate: 0.9 },
  { id: 'v2-s6-verified', src: SFX.ding, from: KEY_FRAMES.s6PhoneSlide + 34, volume: 0.26, playbackRate: 1.12 },
  { id: 'v2-s6-send', src: SFX.pop, from: KEY_FRAMES.s6SendPulse, volume: 0.28, playbackRate: 1.3 },
];
