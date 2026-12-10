import { CUES, TOTAL_DURATION_FRAMES } from './cues';

/**
 * Pure deterministic math & storytelling state helpers for ReelBluetooth.
 * Decoupled from Remotion/React so every invariant can be verified with node:test.
 */

export interface FrequencyLane {
  index: number;
  channelMhz: number;
  y: number;
  jammedBy?: 'wifi' | 'microwave' | 'neighbor';
}

/**
 * 7 stylized lanes representing Bluetooth's 79 channels across the 2.402–2.480 GHz ISM band.
 * Jammed lanes represent competing household 2.4 GHz interferers.
 */
export const SPECTRUM_LANES: readonly FrequencyLane[] = [
  { index: 0, channelMhz: 2404, y: 690 },
  { index: 1, channelMhz: 2412, y: 785, jammedBy: 'wifi' },
  { index: 2, channelMhz: 2426, y: 880 },
  { index: 3, channelMhz: 2440, y: 975, jammedBy: 'microwave' },
  { index: 4, channelMhz: 2454, y: 1070 },
  { index: 5, channelMhz: 2466, y: 1165, jammedBy: 'neighbor' },
  { index: 6, channelMhz: 2478, y: 1260 },
] as const;

/**
 * Adaptive Frequency Hopping (AFH) clean-channel hop sequence:
 * strictly avoids all jammed lanes (1, 3, 5) so Bluetooth communication stays clear.
 */
export const AFH_HOP_SEQUENCE: readonly number[] = [0, 4, 2, 6, 0, 2, 6, 4] as const;

export interface HopState {
  fromLane: FrequencyLane;
  toLane: FrequencyLane;
  /** 0..1 eased interpolation along the current hop */
  t: number;
  y: number;
  hopIndex: number;
  activeChannelMhz: number;
}

/**
 * Computes the synchronized adaptive frequency-hopping state for Phone & Earbud tokens.
 * Never lands on a jammed interference lane.
 */
export function computeAfhHopState(localFrame: number, framesPerHop = 26): HopState {
  const safeFrame = Math.max(0, localFrame);
  const step = Math.floor(safeFrame / framesPerHop);
  const rawT = (safeFrame % framesPerHop) / framesPerHop;

  // Hold cleanly on channel for first 62% of slot, then execute a snappy cubic hop in final 38%
  const moveStart = 0.62;
  let t = 0;
  if (rawT > moveStart) {
    const u = (rawT - moveStart) / (1 - moveStart);
    t = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  const fromIdx = AFH_HOP_SEQUENCE[step % AFH_HOP_SEQUENCE.length];
  const toIdx = AFH_HOP_SEQUENCE[(step + 1) % AFH_HOP_SEQUENCE.length];
  const fromLane = SPECTRUM_LANES[fromIdx];
  const toLane = SPECTRUM_LANES[toIdx];

  return {
    fromLane,
    toLane,
    t,
    y: fromLane.y + (toLane.y - fromLane.y) * t,
    hopIndex: step,
    activeChannelMhz: t < 0.5 ? fromLane.channelMhz : toLane.channelMhz,
  };
}

/**
 * Computes the rapid 0 -> 1,600 hops/sec kinetic counter with ease-out cubic settling.
 */
export function computeHopRateCounter(localFrame: number, startOffset = 22, endOffset = 112): number {
  if (localFrame <= startOffset) {
    return 0;
  }
  if (localFrame >= endOffset) {
    return 1600;
  }
  const p = (localFrame - startOffset) / (endOffset - startOffset);
  return Math.round(1600 * (1 - Math.pow(1 - p, 3)));
}

export interface WallSignalState {
  /** 0..1 progress of wall dropping into place */
  wallProgress: number;
  /** 0..1 signal integrity (1 = clear, 0 = disconnected) */
  signalStrength: number;
  /** Discrete 0..4 signal bars for clean visual readout */
  signalBars: 0 | 1 | 2 | 3 | 4;
  /** Earbud narrative phase */
  phase: 'clear' | 'stutter' | 'cutoff';
}

/**
 * Computes physical wall attenuation & distance fade across Scene 10 (duration 225f).
 * - 0..55f: clear short-range connection (4 bars)
 * - 55..148f: architectural wall drops + earbud moves away -> stuttering audio (3 -> 2 -> 1 bar)
 * - 148..225f: complete cutoff (0 bars)
 */
export function computeWallAttenuation(localFrame: number): WallSignalState {
  const f = Math.max(0, localFrame);
  const wallProgress = f <= 52 ? 0 : f >= 86 ? 1 : (f - 52) / 34;

  let signalStrength: number;
  if (f < 52) {
    signalStrength = 1;
  } else if (f < 150) {
    const p = (f - 52) / (150 - 52);
    // Smooth drop from 1.0 to 0.14 with subtle stutter dip
    signalStrength = Math.max(0.12, 1 - p * 0.88);
  } else {
    const p = Math.min(1, (f - 150) / 18);
    signalStrength = Math.max(0, 0.12 * (1 - p));
  }

  let signalBars: 0 | 1 | 2 | 3 | 4;
  if (signalStrength > 0.78) {
    signalBars = 4;
  } else if (signalStrength > 0.52) {
    signalBars = 3;
  } else if (signalStrength > 0.28) {
    signalBars = 2;
  } else if (signalStrength > 0.06) {
    signalBars = 1;
  } else {
    signalBars = 0;
  }

  const phase = signalBars >= 3 ? 'clear' : signalBars >= 1 ? 'stutter' : 'cutoff';
  return { wallProgress, signalStrength, signalBars, phase };
}

export interface AudioPacketPoint {
  id: number;
  /** 0..1 normalized path progress from slicer gate to earbud receiver */
  progress: number;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  color: string;
  /** 4 stylized mini-equalizer bar heights (px) so each packet visibly holds a waveform slice */
  waveBars: readonly [number, number, number, number];
}

const PACKET_COLORS = ['#FACC15', '#38BDF8', '#FB7185', '#34D399', '#C084FC'] as const;
const PACKET_BAR_PATTERNS: readonly (readonly [number, number, number, number])[] = [
  [12, 24, 16, 20],
  [20, 14, 26, 12],
  [14, 26, 20, 16],
  [24, 18, 12, 22],
  [16, 22, 26, 14],
  [18, 12, 22, 24],
] as const;

/**
 * Computes smoothly flowing discrete audio waveform packets along an arc between phone slicer (x=315) & earbud cutaway (x=735).
 * Default count=4 keeps generous separation along x=[390..682] so no capsules ever overlap each other or the slicer!
 */
export function computeAudioPackets(localFrame: number, count = 4): AudioPacketPoint[] {
  const cycle = 120;
  return Array.from({ length: count }, (_, i) => {
    const p = (((localFrame * 1.35 + (i * cycle) / count) % cycle) + cycle) % cycle / cycle;
    const x = 390 + p * 292;
    const y = 900 - Math.sin(p * Math.PI) * 155;
    const edgeFade = p < 0.12 ? p / 0.12 : p > 0.88 ? (1 - p) / 0.12 : 1;
    return {
      id: i + 1,
      progress: p,
      x,
      y,
      opacity: Math.max(0, Math.min(1, edgeFade)),
      scale: 0.84 + Math.sin(p * Math.PI) * 0.2,
      color: PACKET_COLORS[i % PACKET_COLORS.length],
      waveBars: PACKET_BAR_PATTERNS[i % PACKET_BAR_PATTERNS.length],
    };
  });
}

/**
 * Returns the 1-indexed scene number (1..12) for any frame in ReelBluetooth.
 */
export function getSceneIndexAtFrame(frame: number): number {
  const starts = [
    CUES.s1Start,
    CUES.s2Start,
    CUES.s3Start,
    CUES.s4Start,
    CUES.s5Start,
    CUES.s6Start,
    CUES.s7Start,
    CUES.s8Start,
    CUES.s9Start,
    CUES.s10Start,
    CUES.s11Start,
    CUES.s12Start,
  ];
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_FRAMES - 1, frame));
  let active = 1;
  for (let i = 0; i < starts.length; i += 1) {
    if (clamped >= starts[i]) {
      active = i + 1;
    }
  }
  return active;
}
