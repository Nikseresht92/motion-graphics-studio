import { CUES } from './cues';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Pure deterministic animation and simulation math for ReelAirplaneMode.
 * Decoupled from React/Remotion rendering for instant node:test verification.
 */

export const getSceneIndexAtFrame = (frame: number): number => {
  if (frame < CUES.s2Start) return 1;
  if (frame < CUES.s3Start) return 2;
  if (frame < CUES.s4Start) return 3;
  if (frame < CUES.s5Start) return 4;
  if (frame < CUES.s6Start) return 5;
  if (frame < CUES.s7Start) return 6;
  if (frame < CUES.s8Start) return 7;
  return 8;
};

export const getActiveTroubleStage = (frame: number): 0 | 1 | 2 | 3 => {
  if (frame < CUES.s2Start || frame >= CUES.s7Start) return 0;
  if (frame < CUES.s4Start) return 1;
  if (frame < CUES.s6Start) return 2;
  return 3;
};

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
  const idx = caption.indexOf(highlight);
  if (idx === -1) {
    return { before: caption, match: '', after: '' };
  }
  return {
    before: caption.slice(0, idx),
    match: highlight,
    after: caption.slice(idx + highlight.length),
  };
};

export interface TowerSpec {
  id: number;
  x: number;
  groundY: number;
  height: number;
  label: string;
}

// All 5 cell towers kept inside Instagram Reels safe zone (x <= 855)
export const GROUND_TOWERS: readonly TowerSpec[] = [
  { id: 0, x: 135, groundY: 1210, height: 185, label: 'دکل ۱' },
  { id: 1, x: 315, groundY: 1185, height: 205, label: 'دکل ۲' },
  { id: 2, x: 495, groundY: 1205, height: 195, label: 'دکل ۳' },
  { id: 3, x: 675, groundY: 1175, height: 210, label: 'دکل ۴' },
  { id: 4, x: 855, groundY: 1215, height: 182, label: 'دکل ۵' },
];

export interface TowerHandoffState {
  jetX: number;
  jetY: number;
  coneHalfWidth: number;
  activeTowerIds: number[];
  congestionRatio: number; // 0..1 overload intensity
}

/**
 * Computes jet horizontal sweep and simultaneous cell-tower beam hits in Scene 5
 * (localFrame 0..240; congestion intensifies after localFrame 90 = beat 10).
 */
export const computeTowerHandoffState = (localFrame: number): TowerHandoffState => {
  const f = Math.max(0, localFrame);
  // Sweep across sky from x=210 to x=860, lingering across the central cluster
  const sweepT = clamp(f / 220, 0, 1);
  const jetX = 210 + sweepT * 650;
  const jetY = 595 + Math.sin(f * 0.08) * 12;

  // Before beat 10 (localFrame < 75): narrow beam hits 1–2 towers; after beat 10: wide beam slams 3–4 towers
  const widen = clamp((f - 65) / 36, 0, 1);
  const coneHalfWidth = 155 + widen * 215;

  const activeTowerIds: number[] = [];
  for (const tower of GROUND_TOWERS) {
    if (Math.abs(tower.x - jetX) <= coneHalfWidth) {
      activeTowerIds.push(tower.id);
    }
  }

  const congestionRatio = clamp(
    widen * 0.65 + Math.max(0, activeTowerIds.length - 1) * 0.14,
    0,
    1
  );

  return {
    jetX,
    jetY,
    coneHalfWidth,
    activeTowerIds,
    congestionRatio,
  };
};

export type BatteryPhase = 'healthy' | 'warning' | 'critical' | 'dead';
export type PhoneMood = 'happy' | 'curious' | 'focused' | 'panicked' | 'dizzy';

export interface BatteryDrainState {
  percent: number; // 0..100 integer
  levelRatio: number; // 0..1
  phase: BatteryPhase;
  mood: PhoneMood;
  searchIntensity: number; // 0..1
}

/**
 * Computes battery percentage, phase color bucket, and expressive cartoon phone mood
 * during Scene 6 (localFrame 0..360; beat 12 battery cutaway begins at localFrame 210).
 */
export const computeBatteryDrainState = (localFrame: number): BatteryDrainState => {
  const f = Math.max(0, localFrame);
  // Slow trickle during beat 11 (88% -> 72%), rapid plunge during beat 12 (72% -> 2%)
  let rawPct: number;
  if (f <= 205) {
    const t = clamp(f / 205, 0, 1);
    rawPct = 88 - t * 16;
  } else {
    const t = clamp((f - 205) / 140, 0, 1);
    // Accelerating ease-out-in drain so viewer sees liquid drop visibly
    const eased = 1 - Math.pow(1 - t, 1.35);
    rawPct = 72 - eased * 70;
  }

  const percent = Math.round(clamp(rawPct, 0, 100));
  const levelRatio = percent / 100;

  let phase: BatteryPhase = 'healthy';
  let mood: PhoneMood = 'focused';
  if (percent <= 5) {
    phase = 'dead';
    mood = 'dizzy';
  } else if (percent <= 24) {
    phase = 'critical';
    mood = 'panicked';
  } else if (percent <= 52) {
    phase = 'warning';
    mood = 'panicked';
  } else {
    phase = 'healthy';
    mood = 'focused';
  }

  const searchIntensity = percent <= 2 ? 0.15 : clamp(0.45 + (f / 260) * 0.55, 0.45, 1);

  return {
    percent,
    levelRatio,
    phase,
    mood,
    searchIntensity,
  };
};

export interface InterferenceBurst {
  id: number;
  sourceX: number;
  sourceY: number;
  progress: number; // 0..1 travel from passenger cabin up to pilot headset
  intensity: number;
}

const PASSENGER_SEAT_SOURCES: ReadonlyArray<readonly [number, number]> = [
  [165, 1175],
  [330, 1150],
  [495, 1185],
  [660, 1150],
  [825, 1175],
  [245, 1275],
  [412, 1265],
  [578, 1265],
  [745, 1275],
];

/**
 * Generates deterministic RF static bursts traveling from passenger phones to pilot headset.
 */
export const computeCabinInterference = (
  localFrame: number,
  count = 6
): { bursts: InterferenceBurst[]; staticLevel: number } => {
  const f = Math.max(0, localFrame);
  const ramp = clamp(f / 42, 0, 1);
  const bursts: InterferenceBurst[] = [];

  for (let i = 0; i < count; i += 1) {
    const src = PASSENGER_SEAT_SOURCES[i % PASSENGER_SEAT_SOURCES.length];
    const cycle = ((f * 0.026 + i * 0.19) % 1 + 1) % 1;
    bursts.push({
      id: i,
      sourceX: src[0],
      sourceY: src[1],
      progress: cycle,
      intensity: ramp * (0.65 + 0.35 * Math.sin(f * 0.3 + i * 1.4)),
    });
  }

  // Pulsing TDMA static spike rhythm at pilot headset
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.48) * Math.cos(f * 0.23);
  const staticLevel = clamp(ramp * (0.45 + pulse * 0.55), 0, 1);

  return { bursts, staticLevel };
};

/**
 * Computes jet dive angle (degrees) in Scene 1:
 * Immediate scroll-stop panic dive from frame 0 (26° -> 36° exaggerated comedy dive),
 * then snappy whip-back recovery to 0° level flight after beat 2 (180f+).
 */
export const computeHookJetPitch = (localFrame: number): number => {
  if (localFrame < 176) {
    const intensify = clamp(localFrame / 90, 0, 1);
    const wobble = Math.sin(localFrame * 0.36) * (2.2 + intensify * 2.2);
    return 25 + intensify * 11 + wobble;
  }
  const recoverT = clamp((localFrame - 176) / 20, 0, 1);
  const easeOut = 1 - Math.pow(1 - recoverT, 3);
  return 36 * (1 - easeOut) - Math.sin(recoverT * Math.PI) * 6;
};
