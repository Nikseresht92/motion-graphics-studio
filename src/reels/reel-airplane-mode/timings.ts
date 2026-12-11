import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import { CUES } from './cues';
import atcSquelchSfx from './sfx/atc-squelch.wav';
import cabinDingSfx from './sfx/cabin-ding.wav';
import gsmBuzzSfx from './sfx/gsm-buzz.wav';
import jetSpoolSfx from './sfx/jet-spool.wav';
import powerDownSfx from './sfx/power-down.wav';
import voiceover from './voiceover.wav';

export {
  AUDIO_END_FRAME,
  CAPTION_BEATS,
  CUES,
  FPS,
  RAW_BEAT_SEC,
  RAW_VOICEOVER_SECONDS,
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
  { from: CUES.s2Buzz - 6, to: CUES.s3Start + 18, level: 0.42, rampFrames: 10 },
  { from: CUES.s3Landing - 6, to: CUES.s4Start, level: 0.42, rampFrames: 10 },
  { from: CUES.s5Congest - 4, to: CUES.s6Start, level: 0.48, rampFrames: 10 },
  { from: CUES.s6Drain - 6, to: CUES.s7Start, level: 0.42, rampFrames: 12 },
];

/**
 * Custom synthesized aviation SFX (cabin seatbelt chime, nostalgic GSM TDMA speaker buzz,
 * VHF ATC radio squelch collision, jet turbofan spool-up, battery shutdown chime).
 */
export const SFX_CUES: SfxCue[] = [
  // Authentic commercial aircraft cabin seatbelt ding right at Hook opening
  { id: 'air-s1-cabin-ding', src: cabinDingSfx, from: CUES.s1Start + 2, volume: 0.28, durationInFrames: 42 },
  { id: 'air-s1-no', src: SFX.ding, from: CUES.s1Flip + 2, volume: 0.24, playbackRate: 1.18 },
  { id: 'air-s1-three', src: SFX.pop, from: CUES.s1Flip + 58, volume: 0.2, playbackRate: 1.1 },

  // Car dashboard & unmistakable GSM 217Hz TDMA speaker "taq-taq-bzzzz" interference
  { id: 'air-s2-dash', src: SFX.whoosh, from: CUES.s2Start - 4, volume: 0.2, playbackRate: 1.04 },
  { id: 'air-s2-gsm-buzz', src: gsmBuzzSfx, from: CUES.s2Buzz + 2, volume: 0.34, durationInFrames: 55 },

  // Cabin phones RF chorus -> VHF ATC radio squelch colliding with pilot headset static during landing
  { id: 'air-s3-cabin', src: SFX.whoosh, from: CUES.s3Start - 4, volume: 0.2, playbackRate: 0.96 },
  { id: 'air-s3-headset-buzz', src: gsmBuzzSfx, from: CUES.s3Start + 72, volume: 0.19, durationInFrames: 52 },
  { id: 'air-s3-atc-squelch', src: atcSquelchSfx, from: CUES.s3Landing + 8, volume: 0.3, durationInFrames: 48 },

  // Ground trouble -> turbofan takeoff spool-up -> tower overload
  { id: 'air-s4-ground', src: SFX.whoosh, from: CUES.s4Start - 4, volume: 0.22, playbackRate: 0.92 },
  { id: 'air-s4-jet-spool', src: jetSpoolSfx, from: CUES.s4Takeoff + 2, volume: 0.28, durationInFrames: 60 },
  { id: 'air-s5-overload', src: SFX.alert, from: CUES.s5Congest + 10, volume: 0.2, playbackRate: 1.1 },

  // Stratosphere -> liquid battery drain -> smartphone power-down chime
  { id: 'air-s6-strat', src: SFX.whoosh, from: CUES.s6Start - 4, volume: 0.22, playbackRate: 0.88 },
  { id: 'air-s6-powerdown', src: powerDownSfx, from: CUES.s6Drain + 108, volume: 0.3, durationInFrames: 36 },

  // Calm cruise recap & bored safety card finale
  { id: 'air-s7-calm', src: cabinDingSfx, from: CUES.s7Start + 4, volume: 0.22, durationInFrames: 40 },
  { id: 'air-s7-pilot', src: SFX.pop, from: CUES.s7Pilot + 6, volume: 0.2, playbackRate: 1.04 },
  { id: 'air-s7-phone-die', src: powerDownSfx, from: CUES.s7Phone + 8, volume: 0.26, durationInFrames: 34 },
  { id: 'air-s8-card', src: SFX.pop, from: CUES.s8Start + 16, volume: 0.24, playbackRate: 1.22 },
];
