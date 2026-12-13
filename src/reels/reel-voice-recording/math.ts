import { CUES } from './cues';

export interface HighlightSplit {
  before: string;
  match: string;
  after: string;
}

/**
 * Splits a Persian subtitle around its highlighted phrase for accent styling.
 */
export const splitCaptionHighlight = (
  caption: string,
  highlight?: string
): HighlightSplit => {
  if (!highlight) {
    return { before: caption, match: '', after: '' };
  }
  const index = caption.indexOf(highlight);
  if (index === -1) {
    return { before: caption, match: '', after: '' };
  }
  return {
    before: caption.slice(0, index),
    match: highlight,
    after: caption.slice(index + highlight.length),
  };
};

/**
 * Returns 1-based scene index (1..5) for any frame along the 45-second timeline.
 */
export const getSceneIndexAtFrame = (frame: number): 1 | 2 | 3 | 4 | 5 => {
  if (frame < CUES.s2Start) {
    return 1;
  }
  if (frame < CUES.s3Start) {
    return 2;
  }
  if (frame < CUES.s4Start) {
    return 3;
  }
  if (frame < CUES.s5Start) {
    return 4;
  }
  return 5;
};

/**
 * Maps active explanation chapter for the top documentary progress ribbon:
 * 0 = hidden (Scene 1 hook & Scene 5 finale)
 * 1 = Air Path (Scene 2)
 * 2 = Bone Path (Scene 3)
 * 3 = Recording Drop (Scene 4)
 */
export const getActiveAcousticStage = (frame: number): 0 | 1 | 2 | 3 => {
  if (frame < CUES.s2Start || frame >= CUES.s5Start) {
    return 0;
  }
  if (frame < CUES.s3Start) {
    return 1;
  }
  if (frame < CUES.s4Start) {
    return 2;
  }
  return 3;
};

export interface SpectrumPoint {
  freqHz: number;
  xRatio: number; // 0..1 along log frequency axis (80 Hz -> 4000 Hz)
  airDb: number; // Relative amplitude 0..1 for air-only recording path
  combinedDb: number; // Relative amplitude 0..1 when bone conduction boosts low frequencies
  boneBoost: number; // Additional bone resonance gain (0..1)
}

/**
 * Computes deterministic frequency-response curves across 80 Hz – 4000 Hz.
 * Human skull & jawbone conduction acts as a natural low-pass resonator that boosts
 * low vocal fundamentals (100–350 Hz) by roughly +5 to +7 dB compared to air-only sound.
 */
export const computeAcousticSpectrum = (
  boneMix: number, // 0 = air-only voice note, 1 = full internal bone + air
  phase: number,
  sampleCount = 24
): SpectrumPoint[] => {
  const clampedBone = Math.max(0, Math.min(1, boneMix));
  const minLog = Math.log10(80);
  const maxLog = Math.log10(4000);
  const points: SpectrumPoint[] = [];

  for (let i = 0; i < sampleCount; i++) {
    const xRatio = sampleCount <= 1 ? 0 : i / (sampleCount - 1);
    const freqHz = Math.round(Math.pow(10, minLog + (maxLog - minLog) * xRatio));

    // Natural human vocal envelope (peaks around 180 Hz fundamental & 1.2 kHz formant)
    const fundamental = Math.exp(-Math.pow((xRatio - 0.22) / 0.24, 2)) * 0.44;
    const midFormant = Math.exp(-Math.pow((xRatio - 0.62) / 0.26, 2)) * 0.42;
    const ripple = Math.sin(phase * 0.14 + i * 0.7) * 0.035;
    const airDb = Math.max(0.12, Math.min(0.82, 0.18 + fundamental + midFormant + ripple));

    // Skull/bone resonance strongly amplifies 90 Hz – 350 Hz (xRatio 0.04..0.38)
    const lowResonance = Math.exp(-Math.pow((xRatio - 0.17) / 0.18, 2));
    const boneBoost = lowResonance * 0.42 * clampedBone;
    const combinedDb = Math.max(0.12, Math.min(0.98, airDb + boneBoost));

    points.push({
      freqHz,
      xRatio,
      airDb,
      combinedDb,
      boneBoost,
    });
  }

  return points;
};

export interface VoiceNotePlaybackState {
  progress: number; // 0..1 playback scrubber
  elapsedSec: number;
  totalSec: number;
  bars: number[]; // Normalized 0.15..1.0 waveform bar heights
}

const VOICE_NOTE_SEED = [
  0.28, 0.52, 0.84, 0.66, 0.35, 0.74, 0.96, 0.58,
  0.42, 0.88, 0.76, 0.32, 0.62, 0.92, 0.81, 0.48,
  0.38, 0.72, 0.94, 0.64, 0.44, 0.78, 0.54, 0.31,
];

/**
 * Computes deterministic smartphone voice-note playback state (scrubber, timer, reactive bars).
 */
export const computeVoiceNotePlayback = (
  localFrame: number,
  durationFrames: number,
  totalSec = 14
): VoiceNotePlaybackState => {
  const safeDuration = Math.max(1, durationFrames);
  const progress = Math.max(0, Math.min(1, localFrame / safeDuration));
  const elapsedSec = Math.min(totalSec, Math.floor(progress * totalSec));

  const bars = VOICE_NOTE_SEED.map((base, idx) => {
    const barPos = idx / VOICE_NOTE_SEED.length;
    const distFromHead = Math.abs(barPos - progress);
    const activePulse =
      distFromHead < 0.08 ? 0.16 * Math.abs(Math.sin(localFrame * 0.36 + idx)) : 0;
    return Math.max(0.18, Math.min(1, base + activePulse));
  });

  return {
    progress,
    elapsedSec,
    totalSec,
    bars,
  };
};

export interface ChannelMixState {
  boneLevel: number; // 1.0 -> 0.0 as bone path switches off in Scene 4
  airLevel: number; // Steady 1.0
  bassLossDb: number; // 0 -> -6.4 dB
  isBoneCut: boolean;
}

/**
 * Computes Scene 4's sudden bone-conduction shutoff curve when listening to a voice message.
 */
export const computeChannelMixAtScene4 = (
  localFrame: number,
  cutStartLocalFrame: number
): ChannelMixState => {
  const transitionFrames = 18;
  const rawT = (localFrame - cutStartLocalFrame) / transitionFrames;
  const clampedT = Math.max(0, Math.min(1, rawT));
  // Smooth ease-out cubic drop
  const eased = 1 - Math.pow(1 - clampedT, 3);
  const boneLevel = 1 - eased;
  const bassLossDb = Number((-6.4 * eased).toFixed(1));

  return {
    boneLevel,
    airLevel: 1,
    bassLossDb,
    isBoneCut: eased >= 0.5,
  };
};
