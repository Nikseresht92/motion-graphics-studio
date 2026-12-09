import { OVERLAP_FRAMES, SAFE_ZONE } from './timings';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

/** Cubic ease-in-out matching Easing.inOut(Easing.cubic) */
export const easeInOutCubic = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Cubic ease-out */
export const easeOutCubic = (t: number): number => {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
};

/**
 * Deterministic hash-like pseudo-random in [0, 1) — NEVER uses Math.random()
 */
export const deterministicUnit = (seed: number): number => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

export interface DustParticle {
  readonly id: number;
  readonly baseX: number;
  readonly baseY: number;
  readonly radius: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly phase: number;
  readonly colorKind: 'cyan' | 'gold' | 'white';
}

export const createDustParticles = (count = 34): readonly DustParticle[] =>
  Array.from({ length: count }, (_, i) => {
    const kindVal = deterministicUnit(i * 19 + 7);
    const colorKind: DustParticle['colorKind'] =
      kindVal < 0.35 ? 'cyan' : kindVal < 0.62 ? 'gold' : 'white';
    return {
      id: i,
      baseX: 30 + deterministicUnit(i * 13 + 3) * 1020,
      baseY: deterministicUnit(i * 29 + 11) * 1920,
      radius: 1.6 + deterministicUnit(i * 37 + 5) * 3.8,
      speedY: 0.25 + deterministicUnit(i * 41 + 17) * 0.65,
      driftX: 12 + deterministicUnit(i * 53 + 23) * 26,
      phase: deterministicUnit(i * 61 + 31) * Math.PI * 2,
      colorKind,
    };
  });

export const evaluateParticleAtFrame = (
  p: DustParticle,
  frame: number
): { x: number; y: number; opacity: number } => {
  const x = p.baseX + Math.sin(frame * 0.015 + p.phase) * p.driftX;
  const rawY = p.baseY - frame * p.speedY;
  const y = ((rawY % 1920) + 1920) % 1920;
  const opacity = 0.12 + 0.28 * (0.5 + 0.5 * Math.sin(frame * 0.045 + p.phase));
  return { x, y, opacity };
};

/**
 * Computes smooth 0.4s (12-frame) cubic overlap opacity & slight depth shift
 */
export const computeSceneTransition = (
  localFrame: number,
  duration: number,
  hasFadeIn: boolean,
  hasFadeOut: boolean,
  overlapFrames: number = OVERLAP_FRAMES
): { opacity: number; enterProgress: number; exitProgress: number } => {
  const enterRaw = hasFadeIn ? clamp(localFrame / overlapFrames, 0, 1) : 1;
  const enterProgress = hasFadeIn ? easeInOutCubic(enterRaw) : 1;

  const exitStart = duration - overlapFrames;
  const exitRaw = hasFadeOut
    ? clamp((localFrame - exitStart) / overlapFrames, 0, 1)
    : 0;
  const exitProgress = hasFadeOut ? easeInOutCubic(exitRaw) : 0;

  const opacity = clamp(enterProgress * (1 - exitProgress), 0, 1);
  return { opacity, enterProgress, exitProgress };
};

/**
 * Scene 3: Voltage drops smoothly from 5.0V down to 4.1V across Beat 6 -> Beat 7
 */
export const computeVoltageDrop = (
  localFrame: number,
  dropStartLocal: number,
  dropDuration = 72
): number => {
  const t = easeInOutCubic((localFrame - dropStartLocal) / dropDuration);
  return Number(lerp(5.0, 4.1, t).toFixed(1));
};

/**
 * Scene 3: Battery percentage barely crawls from 18% to 21% during heat loss
 */
export const computeBatteryCrawl = (
  localFrame: number,
  heatStartLocal: number,
  crawlDuration = 120
): number => {
  const t = clamp((localFrame - heatStartLocal) / crawlDuration, 0, 1);
  return Math.round(lerp(18, 21, t));
};

/**
 * Scene 3: Deterministic struggling electron trajectory inside narrow tunnel
 */
export const computeElectronState = (
  index: number,
  localFrame: number,
  tunnelLeft: number,
  tunnelWidth: number,
  centerY: number,
  halfHeight: number,
  heatFactor: number
): { x: number; y: number; colliding: boolean; speed: number } => {
  const baseSpeed = 2.6 + (index % 4) * 0.45;
  const slowdown = lerp(1, 0.52, heatFactor);
  const offset = deterministicUnit(index * 17 + 9) * tunnelWidth;
  const rawX = offset + localFrame * baseSpeed * slowdown;
  const x = tunnelLeft + (((rawX % tunnelWidth) + tunnelWidth) % tunnelWidth);

  const jitterFreq = 0.28 + (index % 5) * 0.07;
  const jitterAmp = halfHeight * (0.62 + heatFactor * 0.24);
  const yJitter =
    Math.sin(localFrame * jitterFreq + index * 2.13) * jitterAmp +
    Math.cos(localFrame * 0.51 + index * 3.7) * (4 + heatFactor * 5);
  const y = centerY + clamp(yJitter, -halfHeight + 6, halfHeight - 6);
  const colliding = Math.abs(y - centerY) > halfHeight * 0.72;

  return { x, y, colliding, speed: baseSpeed * slowdown };
};

/**
 * Scene 4: Millisecond handshake counter ticking from 0.0 ms to 4.2 ms
 */
export const computeHandshakeMs = (
  localFrame: number,
  handshakeStartLocal: number,
  duration = 140
): number => {
  const t = easeOutCubic((localFrame - handshakeStartLocal) / duration);
  return Number(lerp(0, 4.2, t).toFixed(1));
};

/**
 * Scene 6: Cheap USB-C plug wobble inside phone port (±5.5 degrees deterministic)
 */
export const computePortWobbleDeg = (localFrame: number): number => {
  const ramp = easeOutCubic(localFrame / 20);
  const primary = Math.sin(localFrame * 0.24) * 4.7;
  const secondary = Math.sin(localFrame * 0.61 + 0.8) * 0.8;
  return clamp((primary + secondary) * ramp, -5.5, 5.5);
};

/**
 * Scene 6: Balance scale beam tilt (tilts heavily left to -15.5 deg)
 */
export const computeScaleTiltDeg = (
  localFrame: number,
  scaleStartLocal: number
): number => {
  const elapsed = localFrame - scaleStartLocal;
  if (elapsed <= 0) {
    return 0;
  }
  const baseTilt = easeInOutCubic(elapsed / 36) * -15.5;
  const settleOsc =
    elapsed > 24
      ? Math.sin((elapsed - 24) * 0.22) * Math.exp(-(elapsed - 24) * 0.045) * 2.8
      : 0;
  return baseTilt + settleOsc;
};

/**
 * Validates that a bounding box stays strictly inside Instagram Reels safe zone
 */
export const isInsideSafeZone = (box: {
  left: number;
  right: number;
  top: number;
  bottom: number;
}): boolean => {
  return (
    box.left >= SAFE_ZONE.left &&
    box.right <= SAFE_ZONE.right &&
    box.top >= SAFE_ZONE.top &&
    box.bottom <= SAFE_ZONE.bottom
  );
};
