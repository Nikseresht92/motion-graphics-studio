import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import { CUES } from './cues';

export {
  ACTIVE_NARRATION_SECONDS,
  AUDIO_END_FRAME,
  CAPTION_BEATS,
  CUES,
  FPS,
  RAW_BEAT_SEC,
  TOTAL_DURATION_FRAMES,
  VIDEO_CONFIG,
  VOICEOVER_RATE,
} from './cues';
export type { VoiceCaptionAccent, VoiceCaptionBeat } from './cues';

/**
 * Audio assets configuration.
 * Drop a recorded Persian narration WAV/MP3 into this folder and set `voiceover`
 * below to render with your own voiceover locked 1:1 to `RAW_BEAT_SEC`.
 */
export const AUDIO_ASSETS: {
  voiceover?: string;
  bgm: string;
} = {
  voiceover: undefined,
  bgm: BGM.minimalTech,
};

export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  { from: CUES.s1Play, to: CUES.s1Twist + 18, level: 0.45, rampFrames: 8 },
  { from: CUES.s3SkullGlow - 6, to: CUES.s3Spectrum + 42, level: 0.42, rampFrames: 10 },
  { from: CUES.s4CutOff - 6, to: CUES.s4BrainShock + 24, level: 0.36, rampFrames: 8 },
  { from: CUES.s5Compare - 6, to: CUES.s5Hold, level: 0.48, rampFrames: 10 },
];

export const SFX_CUES: SfxCue[] = [
  // Scene 1: Voice note tap, wince alert, skull reveal pop
  { id: 'vrec-s1-play-tap', src: SFX.pop, from: CUES.s1Play, volume: 0.24, playbackRate: 1.25 },
  { id: 'vrec-s1-cringe', src: SFX.alert, from: CUES.s1Wince, volume: 0.16, playbackRate: 0.92 },
  { id: 'vrec-s1-skull-clue', src: SFX.ding, from: CUES.s1Twist, volume: 0.22, playbackRate: 1.06 },

  // Scene 2: Air Conduction whoosh + cochlea arrival ping
  { id: 'vrec-s2-transition', src: SFX.whoosh, from: CUES.s2Start - 4, volume: 0.22, playbackRate: 1.08 },
  { id: 'vrec-s2-ear-hit', src: SFX.pop, from: CUES.s2EarHit, volume: 0.2, playbackRate: 1.15 },
  { id: 'vrec-s2-mic-match', src: SFX.ding, from: CUES.s2MicMatch, volume: 0.18, playbackRate: 1.2 },

  // Scene 3: Deep anechoic lab transition + skull bass pulse + spectrum sweep
  { id: 'vrec-s3-transition', src: SFX.whoosh, from: CUES.s3Start - 4, volume: 0.24, playbackRate: 0.86 },
  { id: 'vrec-s3-bone-pulse', src: SFX.ding, from: CUES.s3SkullGlow, volume: 0.22, playbackRate: 0.72 },
  { id: 'vrec-s3-spectrum-in', src: SFX.pop, from: CUES.s3Spectrum, volume: 0.2, playbackRate: 0.95 },

  // Scene 4: Twilight split + sudden bone-channel shutoff
  { id: 'vrec-s4-transition', src: SFX.whoosh, from: CUES.s4Start - 4, volume: 0.22, playbackRate: 1.02 },
  { id: 'vrec-s4-bone-drop', src: SFX.alert, from: CUES.s4CutOff, volume: 0.24, playbackRate: 1.18 },

  // Scene 5: Warm comforting twist + final card resolve
  { id: 'vrec-s5-transition', src: SFX.whoosh, from: CUES.s5Start - 4, volume: 0.2, playbackRate: 0.96 },
  { id: 'vrec-s5-resolve', src: SFX.ding, from: CUES.s5Compare, volume: 0.24, playbackRate: 1.12 },
];
