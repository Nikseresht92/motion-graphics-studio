import { CUES } from './cues';

export interface HighlightSplit {
  before: string;
  match: string;
  after: string;
}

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

export const getSceneIndexAtFrame = (frame: number): 1 | 2 | 3 | 4 | 5 => {
  if (frame < CUES.s2Start) return 1;
  if (frame < CUES.s3Start) return 2;
  if (frame < CUES.s4Start) return 3;
  if (frame < CUES.s5Start) return 4;
  return 5;
};

export const getActiveAcousticStage = (frame: number): 0 | 1 | 2 | 3 => {
  if (frame < CUES.s2Start || frame >= CUES.s5Start) return 0;
  if (frame < CUES.s3Start) return 1;
  if (frame < CUES.s4Start) return 2;
  return 3;
};

export interface SpectrumPoint {
  freqHz: number;
  xRatio: number;
  airDb: number;
  combinedDb: number;
  boneBoost: number;
}

export const computeAcousticSpectrum = (
  boneMix: number,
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

    const fundamental = Math.exp(-Math.pow((xRatio - 0.22) / 0.24, 2)) * 0.44;
    const midFormant = Math.exp(-Math.pow((xRatio - 0.62) / 0.26, 2)) * 0.42;
    const ripple = Math.sin(phase * 0.14 + i * 0.7) * 0.035;
    const airDb = Math.max(0.12, Math.min(0.82, 0.18 + fundamental + midFormant + ripple));

    const lowResonance = Math.exp(-Math.pow((xRatio - 0.17) / 0.18, 2));
    const boneBoost = lowResonance * 0.42 * clampedBone;
    const combinedDb = Math.max(0.12, Math.min(0.98, airDb + boneBoost));

    points.push({ freqHz, xRatio, airDb, combinedDb, boneBoost });
  }

  return points;
};

export interface VoiceNotePlaybackState {
  progress: number;
  elapsedSec: number;
  totalSec: number;
  bars: number[];
}

const VOICE_NOTE_SEED = [
  0.28, 0.52, 0.84, 0.66, 0.35, 0.74, 0.96, 0.58,
  0.42, 0.88, 0.76, 0.32, 0.62, 0.92, 0.81, 0.48,
  0.38, 0.72, 0.94, 0.64, 0.44, 0.78, 0.54, 0.31,
];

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

  return { progress, elapsedSec, totalSec, bars };
};

export interface ChannelMixState {
  boneLevel: number;
  airLevel: number;
  bassLossDb: number;
  isBoneCut: boolean;
}

export const computeChannelMixAtScene4 = (
  localFrame: number,
  cutStartLocalFrame: number
): ChannelMixState => {
  const transitionFrames = 18;
  const rawT = (localFrame - cutStartLocalFrame) / transitionFrames;
  const clampedT = Math.max(0, Math.min(1, rawT));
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

export interface BoneResonance3DState {
  xrayAlpha: number; // 0 = opaque bust, 1 = full translucent X-ray cutaway
  skullGlow: number; // 0..1 warm amber skull luminescence
  spectrumReveal: number; // 0..1 3D equalizer stage emergence
  bassGainDb: number; // 0 -> +6.4 dB
}

export const computeBoneResonance3DState = (localFrame: number): BoneResonance3DState => {
  const glowOffset = CUES.s3SkullGlow - CUES.s3Start; // 78f
  const specOffset = CUES.s3Spectrum - CUES.s3Start; // 174f

  const xrayAlpha = Math.max(0, Math.min(1, localFrame / 28));
  const rawGlow = Math.max(0, Math.min(1, (localFrame - 12) / Math.max(1, glowOffset)));
  const skullGlow = 0.25 + 0.75 * (1 - Math.pow(1 - rawGlow, 2));
  const rawSpec = Math.max(0, Math.min(1, (localFrame - (specOffset - 16)) / 32));
  const spectrumReveal = rawSpec * rawSpec * (3 - 2 * rawSpec);
  const bassGainDb = Number((6.4 * skullGlow).toFixed(1));

  return { xrayAlpha, skullGlow, spectrumReveal, bassGainDb };
};
