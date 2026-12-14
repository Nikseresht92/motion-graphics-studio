import { BGM, SFX } from '../../assets/audio';
import type { BgmDuckWindow, SfxCue } from '../../engine';
import {
  ANC_THEME,
  FPS,
  HOLD_FRAMES,
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from '../reel-anc-r50i/cues';
import voiceover from './voiceover.wav';

export const VIDEO_CONFIG = {
  id: 'ReelAncR50iV3',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
} as const;

export {
  ANC_THEME,
  FPS,
  HOLD_FRAMES,
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
};

/**
 * True Instagram Reels Asymmetric Safe Zone for V3:
 * - Clears top Reels header (0..260)
 * - Clears bottom caption/audio stack (1480..1920)
 * - Clears right-hand Like/Comment/Share/More rail (928..1080 -> 152px margin)
 * - Optical safe stage spans X: 64..928 (width 864, centerX 496)
 */
export const V3_SAFE_ZONE = {
  top: 260,
  bottom: 440,
  left: 64,
  right: 152,
  width: 864,
  height: 1220,
  stageHeight: 1080,
  subtitleTop: 1356,
  subtitleHeight: 118,
  centerX: 496,
  centerY: 800,
} as const;

/**
 * V3 Visual Identity: Swiss Acoustic Lab & Braun / Teenage Engineering Daylight Editorial
 * + High-Contrast Obsidian Dark Interrupt Surface for Pattern Interrupts
 */
export const V3_PALETTE = {
  paper: '#F4F0E8',
  paperWarm: '#EAE4D7',
  paperCard: '#FCFBF8',
  paperInset: '#E7E0D2',
  ink: '#14161A',
  inkSoft: '#353942',
  inkMuted: '#656C7A',
  hardwareDark: '#161921',
  hardwareMid: '#282E3A',
  hardwareLight: '#49505E',
  hairline: 'rgba(20, 22, 26, 0.14)',
  hairlineStrong: 'rgba(20, 22, 26, 0.28)',
  gridLine: 'rgba(20, 22, 26, 0.055)',

  // Signal Inks (10% Accent Budget)
  vermilion: '#E23B2D',
  vermilionTint: 'rgba(226, 59, 45, 0.12)',
  vermilionSoft: '#FDE8E6',
  teal: '#0A875C',
  tealTint: 'rgba(10, 135, 92, 0.12)',
  tealSoft: '#E2F5ED',
  cobalt: '#1658D6',
  cobaltTint: 'rgba(22, 88, 214, 0.11)',
  cobaltSoft: '#E6EFFD',
  ochre: '#D97706',
  ochreTint: 'rgba(217, 119, 6, 0.13)',
  ochreSoft: '#FEF3E2',
} as const;

export const V3_CHAPTERS = [
  { id: '01', label: 'سکوت', from: TIMELINE.scene1.from, end: TIMELINE.scene1.end },
  { id: '02', label: 'موج معکوس', from: TIMELINE.scene2.from, end: TIMELINE.scene2.end },
  { id: '03', label: 'سرعت', from: TIMELINE.scene3.from, end: TIMELINE.scene3.end },
  { id: '04', label: 'شفافیت', from: TIMELINE.scene4.from, end: TIMELINE.scene4.end },
  { id: '05', label: 'انکر R50i NC', from: TIMELINE.scene5.from, end: TIMELINE.scene5.end },
  { id: '06', label: 'اصالت', from: TIMELINE.scene6.from, end: TIMELINE.scene6.end },
] as const;

export const AUDIO_ASSETS = {
  voiceover,
  bgm: BGM.minimalTech,
} as const;

/**
 * Viral Audio Vacuum Design:
 * - Drops BGM cleanly to DEAD SILENCE (level: 0, 2-frame hard cutoff) at the exact ANC collision frames
 *   (f=132 in Scene 1 & f=372 in Scene 2 & f=634 in Scene 3) so viewers physically FEEL noise cancellation!
 */
export const BGM_DUCK_WINDOWS: BgmDuckWindow[] = [
  // Dead-silence ANC vacuum drop in Scene 1!
  { from: 132, to: 149, level: 0, rampFrames: 2 },
  // Focused tension dip for dark DSP phase flip
  { from: 268, to: 298, level: 0.22, rampFrames: 4 },
  // Dead-silence ANC vacuum drop in Scene 2 wave annihilation!
  { from: 372, to: 389, level: 0, rampFrames: 2 },
  // Rapid speed countdown focus
  { from: 472, to: 536, level: 0.28, rampFrames: 5 },
  // Brief shield vacuum before sudden spike
  { from: 634, to: 658, level: 0.08, rampFrames: 3 },
  // Sudden noise spike focus
  { from: 722, to: 798, level: 0.2, rampFrames: 3 },
  // Product reveal & CTA clarity
  { from: 1012, to: 1110, level: 0.36, rampFrames: 8 },
  { from: 1410, to: 1475, level: 0.32, rampFrames: 8 },
];

export const SFX_CUES: SfxCue[] = [
  // Frame 0 punch-in energy
  { id: 'v3-s1-open', src: SFX.whoosh, from: 0, volume: 0.24, playbackRate: 1.28 },
  { id: 'v3-s1-mark', src: SFX.pop, from: KEY_FRAMES.s1HighlightWord, volume: 0.22, playbackRate: 1.08 },
  // Crisp crystalline lock right as audio vacuum hits at f=132
  { id: 'v3-s1-flat', src: SFX.ding, from: KEY_FRAMES.s1Collide, volume: 0.28, playbackRate: 1.12 },
  // Whip-pan into Scene 2
  { id: 'v3-s2-whip', src: SFX.whoosh, from: TIMELINE.s2A.from - 2, volume: 0.24, playbackRate: 1.18 },
  // Hard dark pattern-interrupt punch at 2B
  { id: 'v3-s2-flip', src: SFX.pop, from: KEY_FRAMES.s2DspPulse, volume: 0.32, playbackRate: 1.38 },
  { id: 'v3-s2-zero', src: SFX.ding, from: KEY_FRAMES.s2CancelComplete, volume: 0.26, playbackRate: 1.16 },
  // Whip-pan into Scene 3 Solari clock
  { id: 'v3-s3-flap', src: SFX.whoosh, from: TIMELINE.s3A.from - 2, volume: 0.24, playbackRate: 1.24 },
  { id: 'v3-s3-lock', src: SFX.ding, from: KEY_FRAMES.s3CounterLock, volume: 0.28, playbackRate: 1.26 },
  { id: 'v3-s3-split', src: SFX.pop, from: TIMELINE.s3B.from, volume: 0.22, playbackRate: 1.15 },
  { id: 'v3-s3-barrier', src: SFX.pop, from: 632, volume: 0.24, playbackRate: 0.96 },
  // Sudden 95dB shock jolt
  { id: 'v3-s4-spike', src: SFX.alert, from: KEY_FRAMES.s4SpikeJump, volume: 0.32, playbackRate: 1.18 },
  { id: 'v3-s4-switch', src: SFX.pop, from: KEY_FRAMES.s4TouchRipple, volume: 0.3, playbackRate: 1.24 },
  // Receipt tear & Anker product reveal
  { id: 'v3-s5-whip', src: SFX.whoosh, from: TIMELINE.s5A.from - 2, volume: 0.22, playbackRate: 1.12 },
  { id: 'v3-s5-tear', src: SFX.whoosh, from: KEY_FRAMES.s5ProductReveal - 14, volume: 0.28, playbackRate: 1.35 },
  { id: 'v3-s5-reveal', src: SFX.ding, from: KEY_FRAMES.s5ProductReveal + 4, volume: 0.24, playbackRate: 1.02 },
  { id: 'v3-s5-cell', src: SFX.ding, from: TIMELINE.s5B.from + 36, volume: 0.24, playbackRate: 1.2 },
  { id: 'v3-s5-stand', src: SFX.pop, from: TIMELINE.s5C.from + 26, volume: 0.22, playbackRate: 1.05 },
  // Fake warning & optical loupe scan
  { id: 'v3-s6-stamp', src: SFX.alert, from: TIMELINE.s6A.from + 10, volume: 0.24, playbackRate: 0.92 },
  { id: 'v3-s6-scan', src: SFX.whoosh, from: KEY_FRAMES.s6PhoneSlide, volume: 0.22, playbackRate: 1.1 },
  { id: 'v3-s6-verified', src: SFX.ding, from: KEY_FRAMES.s6PhoneSlide + 26, volume: 0.28, playbackRate: 1.14 },
  { id: 'v3-s6-send', src: SFX.pop, from: KEY_FRAMES.s6SendPulse, volume: 0.3, playbackRate: 1.32 },
];
