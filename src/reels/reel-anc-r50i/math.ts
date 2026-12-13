import { KEY_FRAMES, TIMELINE } from './cues';

export interface SineWaveMathParams {
  width: number;
  centerY: number;
  amplitude: number;
  frequency: number; // cycles across width
  phase: number; // radians
  samples?: number;
  jaggedness?: number; // 0..1 harmonic roughness
  invertPhase?: boolean; // when true, adds exact Math.PI (180 deg)
  cancelProgress?: number; // 0 = full wave, 1 = flat line
  startRatio?: number; // 0..1 horizontal reveal start
  endRatio?: number; // 0..1 horizontal reveal end
  spikeCenterRatio?: number; // 0..1 optional transient spike position
  spikeWidthRatio?: number; // 0..1 transient spike width
  spikeAmplitude?: number; // px vertical spike boost
  envelopeTaper?: number; // 0..0.35 smooth fade at left/right edges
}

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * Evaluates a single wave Y coordinate with exact phase inversion support.
 * When `invertPhase` is true, phase shifts by exact `Math.PI`, so for identical
 * parameters: y(normal) + y(inverted) === 2 * centerY (perfect cancellation).
 */
export function evaluateWaveY(
  t: number,
  params: Pick<
    SineWaveMathParams,
    | 'centerY'
    | 'amplitude'
    | 'frequency'
    | 'phase'
    | 'jaggedness'
    | 'invertPhase'
    | 'cancelProgress'
    | 'spikeCenterRatio'
    | 'spikeWidthRatio'
    | 'spikeAmplitude'
    | 'envelopeTaper'
  >
): number {
  const cancel = clamp01(params.cancelProgress ?? 0);
  const effectiveAmp = params.amplitude * (1 - cancel);
  const jagged = clamp01(params.jaggedness ?? 0);

  const taper = params.envelopeTaper ?? 0.08;
  let edgeEnvelope = 1;
  if (taper > 0) {
    if (t < taper) {
      edgeEnvelope = Math.sin((t / taper) * (Math.PI / 2));
    } else if (t > 1 - taper) {
      edgeEnvelope = Math.sin(((1 - t) / taper) * (Math.PI / 2));
    }
  }

  const unshiftedAngle = t * params.frequency * Math.PI * 2 + params.phase;
  const phaseOffset = params.invertPhase ? Math.PI : 0;
  const primary = Math.sin(unshiftedAngle + phaseOffset);
  const harmonic2 = Math.sin(unshiftedAngle * 2.35 + phaseOffset) * 0.42;
  const harmonic3 = Math.sin(unshiftedAngle * 4.7 + phaseOffset) * 0.24;
  const composite = primary + jagged * (harmonic2 + harmonic3);

  let spike = 0;
  if (
    params.spikeAmplitude &&
    params.spikeCenterRatio !== undefined &&
    params.spikeWidthRatio &&
    params.spikeWidthRatio > 0
  ) {
    const dist = (t - params.spikeCenterRatio) / params.spikeWidthRatio;
    const gaussian = Math.exp(-dist * dist * 4.5);
    const sharpJagged = Math.sin(dist * 9.5) * 0.35 + Math.cos(dist * 4.2) * 0.65;
    const sign = params.invertPhase ? -1 : 1;
    spike = sign * params.spikeAmplitude * (1 - cancel) * gaussian * sharpJagged;
  }

  return params.centerY + (effectiveAmp * composite * edgeEnvelope + spike);
}

/**
 * Builds an SVG path string (`M x0 y0 L x1 y1 ...`) deterministically from math params.
 */
export function buildSineWavePath(params: SineWaveMathParams): string {
  const samples = Math.max(12, params.samples ?? 120);
  const startR = clamp01(params.startRatio ?? 0);
  const endR = clamp01(params.endRatio ?? 1);
  if (endR <= startR) {
    return '';
  }

  const parts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const frac = i / samples;
    const t = startR + (endR - startR) * frac;
    const x = t * params.width;
    const y = evaluateWaveY(t, params);
    const cmd = i === 0 ? 'M' : 'L';
    parts.push(`${cmd} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return parts.join(' ');
}

/**
 * Superposition amplitude of two equal-frequency sine waves with phase delta.
 * Returns 0 when noiseAmp === antiNoiseAmp and phaseDelta === Math.PI.
 */
export function computeSuperpositionAmplitude(
  noiseAmp: number,
  antiNoiseAmp: number,
  phaseDeltaRad: number
): number {
  const re = noiseAmp + antiNoiseAmp * Math.cos(phaseDeltaRad);
  const im = antiNoiseAmp * Math.sin(phaseDeltaRad);
  const mag = Math.hypot(re, im);
  return mag < 1e-9 ? 0 : mag;
}

/**
 * Digital microsecond counter for Scene 3A (rolls fast and locks onto `0.000015 s` at frame 480).
 */
export function formatMicrosecondCounter(globalFrame: number): string {
  const start = TIMELINE.s3A.from + 12;
  const lock = KEY_FRAMES.s3CounterLock;

  if (globalFrame >= lock) {
    return '0.000015 s';
  }
  if (globalFrame <= start) {
    return '0.001200 s';
  }

  const p = clamp01((globalFrame - start) / (lock - start));
  const eased = 1 - Math.pow(1 - p, 3.2);
  // Smoothly roll from 0.001200 down to 0.000015
  const micro = Math.max(15, Math.round(1200 - (1200 - 15) * eased));
  const seconds = (micro / 1_000_000).toFixed(6);
  return `${seconds} s`;
}

export const CTA_KEYWORD = 'انکر';

/**
 * Character-by-character typing helper for Scene 6B (`1420..1432`).
 */
export function computeTypedComment(globalFrame: number): {
  text: string;
  charCount: number;
  isTyping: boolean;
  isComplete: boolean;
} {
  const chars = Array.from(CTA_KEYWORD);
  if (globalFrame < KEY_FRAMES.s6TypeStart) {
    return { text: '', charCount: 0, isTyping: false, isComplete: false };
  }
  if (globalFrame >= KEY_FRAMES.s6TypeEnd) {
    return {
      text: CTA_KEYWORD,
      charCount: chars.length,
      isTyping: false,
      isComplete: true,
    };
  }
  const progress =
    (globalFrame - KEY_FRAMES.s6TypeStart) /
    (KEY_FRAMES.s6TypeEnd - KEY_FRAMES.s6TypeStart);
  const charCount = Math.min(chars.length, Math.max(1, Math.ceil(progress * chars.length)));
  return {
    text: chars.slice(0, charCount).join(''),
    charCount,
    isTyping: true,
    isComplete: charCount === chars.length,
  };
}

export function getActiveSubSceneId(globalFrame: number): string {
  const subScenes = [
    TIMELINE.s1A,
    TIMELINE.s1B,
    TIMELINE.s2A,
    TIMELINE.s2B,
    TIMELINE.s2C,
    TIMELINE.s3A,
    TIMELINE.s3B,
    TIMELINE.s3C,
    TIMELINE.s4A,
    TIMELINE.s4B,
    TIMELINE.s5A,
    TIMELINE.s5B,
    TIMELINE.s5C,
    TIMELINE.s6A,
    TIMELINE.s6B,
  ];
  for (const s of subScenes) {
    if (globalFrame >= s.from && globalFrame < s.end) {
      return s.id;
    }
  }
  return '6B';
}
