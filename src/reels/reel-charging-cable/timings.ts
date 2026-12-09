export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const VOICEOVER_END_SEC = 72;
export const TOTAL_DURATION_SEC = 73;
export const TOTAL_DURATION_FRAMES = TOTAL_DURATION_SEC * FPS; // 2190 frames
export const VOICEOVER_DURATION_FRAMES = VOICEOVER_END_SEC * FPS; // 2160 frames
export const OVERLAP_SEC = 0.4;
export const OVERLAP_FRAMES = Math.round(OVERLAP_SEC * FPS); // 12 frames

export const VIDEO_CONFIG = {
  id: 'ReelChargingCable',
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export const secToFrame = (seconds: number): number =>
  Math.round(seconds * FPS);

/**
 * Instagram Reels Safe Zone (1080x1920)
 * Critical text & focal art stay strictly within:
 * top >= 200, bottom <= 1560, left >= 64, right <= 960 (120px right clearance)
 */
export const SAFE_ZONE = {
  top: 200,
  bottom: 1560,
  bottomMargin: HEIGHT - 1560, // 360px
  left: 64,
  right: WIDTH - 120, // 960px
  rightMargin: 120,
  centerX: 512, // visual center inside [64, 960]
  width: WIDTH - 120 - 64, // 896px
  height: 1560 - 200, // 1360px
} as const;

/**
 * Kurzgesagt Cosmic Tech Palette
 */
export const COLORS = {
  // Deep cosmic space backdrop
  bgDeep: '#060A1B',
  bgMid: '#0A1028',
  bgRadial: '#0E1635',
  bgCard: '#0B132B',
  bgCardElevated: '#111C3D',

  // Signature thick Kurzgesagt ink outline
  ink: '#040714',
  inkSoft: '#162040',

  // Electric Cyan — fast flow, shielding, tech highlights
  cyan: '#00E5FF',
  cyanBright: '#67F3FF',
  cyanDeep: '#0097B2',
  cyanMuted: '#0C4A6E',

  // Warm Copper — pure copper strands & pins
  copper: '#F59E0B',
  copperBright: '#FBBF24',
  copperHighlight: '#FDE68A',
  copperShadow: '#B45309',

  // Gold — value, coins, E-Marker chip
  gold: '#FACC15',
  goldBright: '#FEF08A',
  goldDeep: '#CA8A04',

  // Coral / Hot Red — heat, resistance, cheap cable flaws
  coral: '#FF4D6D',
  hotRed: '#EF4444',
  heatGlow: '#DC2626',
  heatDeep: '#7F1D1D',
  heatOrange: '#FB923C',

  // Emerald — verification, PCB, safety
  emerald: '#10B981',
  emeraldBright: '#34D399',
  pcbDark: '#064E3B',
  pcbMid: '#065F46',
  pcbTrace: '#10B981',

  // Neutral cable / metal / impure alloy tones
  cableOuter: '#1E293B',
  cableOuterDark: '#0F172A',
  cableHighlight: '#334155',
  metalLight: '#CBD5E1',
  metalMid: '#94A3B8',
  metalDark: '#475569',
  impureWire: '#64748B',
  impureWireDark: '#334155',
  dullCoin: '#64748B',
  dullCoinEdge: '#475569',
  plasticCheap: '#2A334B',
  plasticCheapInner: '#1C2438',

  // Typography
  white: '#FFFFFF',
  textSoft: '#E2E8F0',
  textMuted: '#94A3B8',
} as const;

export const FONT_FAMILY =
  "'Vazirmatn', system-ui, -apple-system, 'Segoe UI', sans-serif";

export const MONO_FAMILY =
  "'Vazirmatn', 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";

/**
 * Exact 16-Point Narration & Animation Beat Sheet (seconds & frames @ 30fps)
 */
export interface BeatSpec {
  readonly id: number;
  readonly scene: number;
  readonly sec: number;
  readonly frame: number;
  readonly label: string;
}

export const BEATS = {
  b1_hookCables: {
    id: 1,
    scene: 1,
    sec: 0.0,
    frame: secToFrame(0.0), // 0
    label: 'پولِ چیشو میدی؟',
  },
  b2_wirePlasticPills: {
    id: 2,
    scene: 1,
    sec: 5.0,
    frame: secToFrame(5.0), // 150
    label: 'سیم + پلاستیک',
  },
  b3_laserCrossSection: {
    id: 3,
    scene: 2,
    sec: 8.0,
    frame: secToFrame(8.0), // 240
    label: '۸۰٪ پلاستیک خالی!',
  },
  b4_zoomThinImpure: {
    id: 4,
    scene: 2,
    sec: 14.0,
    frame: secToFrame(14.0), // 420
    label: 'رشته‌های نازک و ناخالص',
  },
  b5_narrowResistance: {
    id: 5,
    scene: 3,
    sec: 19.0,
    frame: secToFrame(19.0), // 570
    label: 'مقاومت بالا',
  },
  b6_voltageDrop: {
    id: 6,
    scene: 3,
    sec: 22.0,
    frame: secToFrame(22.0), // 660
    label: '5.0V → 4.1V ↓',
  },
  b7_heatBeforeBattery: {
    id: 7,
    scene: 3,
    sec: 25.0,
    frame: secToFrame(25.0), // 750
    label: 'اتلاف انرژی به شکل گرما قبل از باتری',
  },
  b8_connectorXray: {
    id: 8,
    scene: 4,
    sec: 29.0,
    frame: secToFrame(29.0), // 870
    label: 'رازِ اصلی: سرِ سوکت',
  },
  b9_digitalHandshake: {
    id: 9,
    scene: 4,
    sec: 33.0,
    frame: secToFrame(33.0), // 990
    label: '4.2 ms • Handshake',
  },
  b10_emarkerChip: {
    id: 10,
    scene: 5,
    sec: 41.0,
    frame: secToFrame(41.0), // 1230
    label: '✓ تایید جریان بالا',
  },
  b11_missingChip: {
    id: 11,
    scene: 5,
    sec: 49.0,
    frame: secToFrame(49.0), // 1470
    label: 'کابل ارزان: بدون تراشه',
  },
  b12_speedThrottle: {
    id: 12,
    scene: 5,
    sec: 51.0,
    frame: secToFrame(51.0), // 1530
    label: 'سرعت محدود',
  },
  b13_portWobbleHeat: {
    id: 13,
    scene: 6,
    sec: 54.0,
    frame: secToFrame(54.0), // 1620
    label: 'آسیب پنهان به پورت گوشی',
  },
  b14_hiddenCostScale: {
    id: 14,
    scene: 6,
    sec: 61.0,
    frame: secToFrame(61.0), // 1830
    label: 'وقتت + پول تعمیر',
  },
  b15_followOutro: {
    id: 15,
    scene: 7,
    sec: 68.0,
    frame: secToFrame(68.0), // 2040
    label: 'پشت‌پرده‌ی ساده‌ی تکنولوژی‌های روزمره',
  },
  b16_audioEndHold: {
    id: 16,
    scene: 7,
    sec: 72.0,
    frame: secToFrame(72.0), // 2160
    label: 'Visual Hold',
  },
} as const satisfies Record<string, BeatSpec>;

export const ALL_BEATS: readonly BeatSpec[] = Object.values(BEATS);

/** Sub-beat precision moments inside scenes */
export const SUB_BEATS = {
  s2DiveStart: secToFrame(18.5), // 555
  s7FollowTap: secToFrame(70.8), // 2124
} as const;

export interface SceneWindowSpec {
  readonly id: string;
  readonly index: number;
  readonly from: number;
  readonly nominalEnd: number;
  readonly end: number;
  readonly duration: number;
  readonly hasFadeIn: boolean;
  readonly hasFadeOut: boolean;
}

const makeScene = (
  id: string,
  index: number,
  fromSec: number,
  toSec: number,
  hasFadeIn: boolean,
  hasFadeOut: boolean
): SceneWindowSpec => {
  const from = secToFrame(fromSec);
  const nominalEnd = secToFrame(toSec);
  const end = hasFadeOut ? nominalEnd + OVERLAP_FRAMES : nominalEnd;
  return {
    id,
    index,
    from,
    nominalEnd,
    end,
    duration: end - from,
    hasFadeIn,
    hasFadeOut,
  };
};

export const SCENES = {
  scene1: makeScene('Scene1-Illusion', 1, 0, 8, false, true),
  scene2: makeScene('Scene2-Dissection', 2, 8, 19, true, true),
  scene3: makeScene('Scene3-ResistanceHeat', 3, 19, 29, true, true),
  scene4: makeScene('Scene4-Negotiation', 4, 29, 41, true, true),
  scene5: makeScene('Scene5-EMarker', 5, 41, 54, true, true),
  scene6: makeScene('Scene6-PortWear', 6, 54, 68, true, true),
  scene7: makeScene('Scene7-Outro', 7, 68, 73, true, false),
} as const;

export const SCENE_LIST: readonly SceneWindowSpec[] = [
  SCENES.scene1,
  SCENES.scene2,
  SCENES.scene3,
  SCENES.scene4,
  SCENES.scene5,
  SCENES.scene6,
  SCENES.scene7,
];
