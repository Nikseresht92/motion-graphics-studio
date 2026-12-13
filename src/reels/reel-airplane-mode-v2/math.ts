import { CUES } from './cues';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export type SceneTone = 'light' | 'dark';

/**
 * Pure deterministic animation, scene-tone, and physics math for ReelAirplaneModeV2
 * (Mid-Century Aviation Poster × Ligne-Claire Risograph Print Edition).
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

/**
 * Returns light/dark surface polarity per scene so editorial captions and top boarding-pass
 * chapter strip maintain crisp high-contrast ink legibility across daylight & night scenes.
 * Scenes 1, 2, 4, 5, 7 = luminous daylight / warm vintage paper; Scenes 3, 6, 8 = deep night / space / cabin.
 */
export const getSceneTone = (frame: number): SceneTone => {
  const scene = getSceneIndexAtFrame(frame);
  if (scene === 3 || scene === 6 || scene === 8) {
    return 'dark';
  }
  return 'light';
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

export interface PosterTowerSpec {
  id: number;
  x: number;
  groundY: number;
  height: number;
  variant: 'lattice' | 'monopole' | 'rooftop';
}

// 5 architecturally varied ground towers kept cleanly inside Instagram Reels safe zone (x <= 865)
export const POSTER_TOWERS: readonly PosterTowerSpec[] = [
  { id: 0, x: 132, groundY: 1218, height: 186, variant: 'lattice' },
  { id: 1, x: 312, groundY: 1192, height: 168, variant: 'rooftop' },
  { id: 2, x: 495, groundY: 1208, height: 212, variant: 'lattice' },
  { id: 3, x: 678, groundY: 1188, height: 196, variant: 'monopole' },
  { id: 4, x: 858, groundY: 1214, height: 178, variant: 'rooftop' },
];

export interface TowerHandoffState {
  jetX: number;
  jetY: number;
  coneHalfWidth: number;
  activeTowerIds: number[];
  congestionRatio: number;
}

export const computeTowerHandoffState = (localFrame: number): TowerHandoffState => {
  const f = Math.max(0, localFrame);
  const sweepT = clamp(f / 220, 0, 1);
  const jetX = 205 + sweepT * 655;
  const jetY = 588 + Math.sin(f * 0.08) * 11;

  const widen = clamp((f - 65) / 36, 0, 1);
  const coneHalfWidth = 155 + widen * 218;

  const activeTowerIds: number[] = [];
  for (const tower of POSTER_TOWERS) {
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
  percent: number;
  levelRatio: number;
  phase: BatteryPhase;
  mood: PhoneMood;
  searchIntensity: number;
}

export const computeBatteryDrainState = (localFrame: number): BatteryDrainState => {
  const f = Math.max(0, localFrame);
  let rawPct: number;
  if (f <= 205) {
    const t = clamp(f / 205, 0, 1);
    rawPct = 88 - t * 16;
  } else {
    const t = clamp((f - 205) / 140, 0, 1);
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
  progress: number;
  intensity: number;
}

const PASSENGER_SOURCES: ReadonlyArray<readonly [number, number]> = [
  [162, 1188],
  [314, 1182],
  [466, 1190],
  [618, 1182],
  [770, 1188],
  [920, 1186],
];

export const computeCabinInterference = (
  localFrame: number,
  count = 6
): { bursts: InterferenceBurst[]; staticLevel: number } => {
  const f = Math.max(0, localFrame);
  const ramp = clamp(f / 40, 0, 1);
  const bursts: InterferenceBurst[] = [];

  for (let i = 0; i < count; i += 1) {
    const src = PASSENGER_SOURCES[i % PASSENGER_SOURCES.length];
    const cycle = ((f * 0.028 + i * 0.18) % 1 + 1) % 1;
    bursts.push({
      id: i,
      sourceX: src[0],
      sourceY: src[1],
      progress: cycle,
      intensity: ramp * (0.65 + 0.35 * Math.sin(f * 0.32 + i * 1.3)),
    });
  }

  const pulse = 0.5 + 0.5 * Math.sin(f * 0.48) * Math.cos(f * 0.23);
  const staticLevel = clamp(ramp * (0.45 + pulse * 0.55), 0, 1);

  return { bursts, staticLevel };
};

export const computeHookJetPitch = (localFrame: number): number => {
  if (localFrame < 176) {
    const intensify = clamp(localFrame / 90, 0, 1);
    const wobble = Math.sin(localFrame * 0.36) * (2.0 + intensify * 2.2);
    return 24 + intensify * 11 + wobble;
  }
  const recoverT = clamp((localFrame - 176) / 20, 0, 1);
  const easeOut = 1 - Math.pow(1 - recoverT, 3);
  return 35 * (1 - easeOut) - Math.sin(recoverT * Math.PI) * 5.5;
};
