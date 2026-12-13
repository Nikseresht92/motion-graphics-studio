import { CUES } from './cues';

export interface SplitCaption {
  before: string;
  match: string;
  after: string;
}

export const splitCaptionHighlight = (
  caption: string,
  highlight?: string
): SplitCaption => {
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

export type RealisticTowerType = 'lattice' | 'monopole' | 'rooftop';

export interface RealisticTowerSpec {
  id: number;
  x: number;
  baseY: number;
  height: number;
  kind: RealisticTowerType;
  sectorId: string;
}

/**
 * 5 realistic cell towers positioned strictly inside Instagram Reels safe zone (x <= 858).
 */
export const REALISTIC_TOWERS: readonly RealisticTowerSpec[] = [
  { id: 0, x: 112, baseY: 1320, height: 225, kind: 'lattice', sectorId: 'CELL-01' },
  { id: 1, x: 292, baseY: 1300, height: 190, kind: 'rooftop', sectorId: 'CELL-02' },
  { id: 2, x: 482, baseY: 1318, height: 245, kind: 'lattice', sectorId: 'CELL-03' },
  { id: 3, x: 672, baseY: 1305, height: 210, kind: 'monopole', sectorId: 'CELL-04' },
  { id: 4, x: 846, baseY: 1315, height: 195, kind: 'rooftop', sectorId: 'CELL-05' },
];

export interface TowerHandoffState {
  planeX: number;
  activeTowerIds: number[];
  congested: boolean;
  overloadRatio: number;
}

export const computeTowerHandoffState = (
  localFrame: number,
  totalFrames: number
): TowerHandoffState => {
  const safeTotal = Math.max(1, totalFrames);
  const progress = Math.max(0, Math.min(1, localFrame / safeTotal));
  const planeX = 190 + progress * 675;
  const congested = localFrame >= CUES.s5Congest - CUES.s5Start;
  const maxReach = congested ? 360 : 210;

  const scored = REALISTIC_TOWERS.map((t) => ({
    id: t.id,
    dist: Math.abs(t.x - planeX),
  }))
    .filter((item) => item.dist <= maxReach)
    .sort((a, b) => a.dist - b.dist);

  const activeTowerIds = scored.slice(0, congested ? 3 : 2).map((s) => s.id);
  const overloadRatio = congested
    ? Math.min(1, (localFrame - (CUES.s5Congest - CUES.s5Start)) / 42)
    : 0;

  return { planeX, activeTowerIds, congested, overloadRatio };
};

export interface BatteryDrainV3State {
  percent: number;
  txPowerDbm: number;
  thermalRatio: number;
  phase: 'searching' | 'warning' | 'critical' | 'dead';
  searchIntensity: number;
}

export const computeBatteryDrainState = (
  localFrame: number
): BatteryDrainV3State => {
  const drainStart = CUES.s6Drain - CUES.s6Start; // 210f
  if (localFrame < drainStart) {
    const t = Math.max(0, localFrame / Math.max(1, drainStart));
    const percent = Math.round(86 - t * 14);
    return {
      percent,
      txPowerDbm: Math.round(14 + t * 9), // climbs to +23 dBm max LTE/GSM
      thermalRatio: t * 0.25,
      phase: 'searching',
      searchIntensity: 0.65 + 0.35 * Math.sin(localFrame * 0.2),
    };
  }

  const drainLocal = localFrame - drainStart;
  const drainProgress = Math.max(0, Math.min(1, drainLocal / 108));
  const curved = Math.pow(drainProgress, 0.84);
  const percent = Math.max(0, Math.round(72 * (1 - curved)));

  if (percent === 0) {
    return {
      percent: 0,
      txPowerDbm: 0,
      thermalRatio: 0.92,
      phase: 'dead',
      searchIntensity: 0,
    };
  }
  if (percent <= 20) {
    return {
      percent,
      txPowerDbm: 23,
      thermalRatio: 0.72 + (1 - percent / 20) * 0.28,
      phase: 'critical',
      searchIntensity: 1,
    };
  }
  return {
    percent,
    txPowerDbm: 23,
    thermalRatio: 0.35 + drainProgress * 0.45,
    phase: 'warning',
    searchIntensity: 0.9,
  };
};

export interface RfPulsePacket {
  id: number;
  sourceX: number;
  sourceY: number;
  progress: number;
  intensity: number;
}

export const computeCabinInterference = (
  localFrame: number,
  passengerCount: number
): { bursts: RfPulsePacket[]; staticLevel: number } => {
  const landingLocal = CUES.s3Landing - CUES.s3Start; // 210f
  const ramp = Math.max(0, Math.min(1, localFrame / 95));
  const landingBoost = localFrame >= landingLocal ? 0.35 : 0;
  const staticLevel = Math.min(1, 0.2 + ramp * 0.45 + landingBoost);

  const count = Math.max(1, passengerCount);
  const bursts: RfPulsePacket[] = [];
  for (let i = 0; i < count; i++) {
    const cycle = 30 + (i % 3) * 7;
    const progress = ((localFrame + i * 11) % cycle) / cycle;
    bursts.push({
      id: i,
      sourceX: 162 + i * 150,
      sourceY: 1260,
      progress,
      intensity: staticLevel,
    });
  }
  return { bursts, staticLevel };
};

export const computeHookJetPitch = (localFrame: number): number => {
  const flipLocal = CUES.s1Flip - CUES.s1Start; // 180f
  if (localFrame < flipLocal) {
    const t = Math.max(0, Math.min(1, localFrame / Math.max(1, flipLocal)));
    return 14 + t * 14 + Math.sin(localFrame * 0.24) * 1.4;
  }
  const recoverT = Math.max(0, Math.min(1, (localFrame - flipLocal) / 26));
  const eased = 1 - Math.pow(1 - recoverT, 3);
  return 28 * (1 - eased) - Math.sin(recoverT * Math.PI) * 5;
};

export interface TakeoffClimbState {
  altitude: number;
  pitchRad: number;
  gearDeploy: number; // 1 = down, 0 = retracted
  txBoostRatio: number;
}

export const computeTakeoffClimbState = (localFrame: number): TakeoffClimbState => {
  const takeoffOffset = CUES.s4Takeoff - CUES.s4Start; // 60f
  if (localFrame < takeoffOffset) {
    const roll = Math.max(0, Math.min(1, localFrame / Math.max(1, takeoffOffset)));
    return {
      altitude: 0.72,
      pitchRad: roll * 0.05,
      gearDeploy: 1,
      txBoostRatio: 0.25 + roll * 0.25,
    };
  }
  const climbLocal = localFrame - takeoffOffset;
  const climbT = Math.max(0, Math.min(1, climbLocal / 140));
  const eased = 1 - Math.pow(1 - climbT, 2.2);
  const gearDeploy = Math.max(0, Math.min(1, 1 - (climbLocal - 24) / 48));
  return {
    altitude: 0.72 + eased * 8.4,
    pitchRad: 0.05 + Math.sin(Math.min(1, climbT * 1.35) * (Math.PI / 2)) * 0.34,
    gearDeploy,
    txBoostRatio: Math.min(1, 0.5 + climbT * 0.65),
  };
};

export interface FinaleCardState {
  liftProgress: number; // 0 in pocket -> 1 presented to viewer
  tiltAngleRad: number;
}

export const computeFinaleCardLift = (localFrame: number): FinaleCardState => {
  const t = Math.max(0, Math.min(1, (localFrame - 14) / 56));
  const eased = 1 - Math.pow(1 - t, 3);
  const gentleInspect = Math.sin(Math.max(0, localFrame - 70) * 0.045) * 0.14;
  return {
    liftProgress: eased,
    tiltAngleRad: -0.22 * (1 - eased) + gentleInspect,
  };
};

