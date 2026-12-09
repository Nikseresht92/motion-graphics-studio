import { BGM, SFX } from '../../assets/audio';
import type { SfxCue } from '../../engine';
import voiceoverAudio from './voiceover.wav';
import { BEATS, SUB_BEATS } from './timings';

/**
 * Audio assets (resolved via remotion.config.ts audio-asset-resolver)
 */
export const AUDIO_ASSETS = {
  voiceover: voiceoverAudio,
  bgm: BGM.minimalTech,
} as const;

/**
 * Subtle, selective SFX cues aligned with key visual beats
 */
export const SFX_CUES: SfxCue[] = [
  {
    id: 'cc-s1-coins',
    src: SFX.ding,
    from: BEATS.b1_hookCables.frame + 18,
    volume: 0.16,
    playbackRate: 1.18,
    durationInFrames: 45,
  },
  {
    id: 'cc-s1-pills',
    src: SFX.pop,
    from: BEATS.b2_wirePlasticPills.frame,
    volume: 0.2,
    playbackRate: 1.05,
    durationInFrames: 36,
  },
  {
    id: 'cc-s2-laser',
    src: SFX.whoosh,
    from: BEATS.b3_laserCrossSection.frame,
    volume: 0.24,
    playbackRate: 1.35,
    durationInFrames: 45,
  },
  {
    id: 'cc-s2-zoom',
    src: SFX.whoosh,
    from: BEATS.b4_zoomThinImpure.frame,
    volume: 0.18,
    playbackRate: 0.92,
    durationInFrames: 50,
  },
  {
    id: 'cc-s3-voltage',
    src: SFX.alert,
    from: BEATS.b6_voltageDrop.frame,
    volume: 0.17,
    playbackRate: 0.88,
    durationInFrames: 48,
  },
  {
    id: 'cc-s3-heat',
    src: SFX.alert,
    from: BEATS.b7_heatBeforeBattery.frame,
    volume: 0.18,
    playbackRate: 0.72,
    durationInFrames: 52,
  },
  {
    id: 'cc-s4-xray',
    src: SFX.whoosh,
    from: BEATS.b8_connectorXray.frame + 6,
    volume: 0.2,
    playbackRate: 1.15,
    durationInFrames: 48,
  },
  {
    id: 'cc-s4-handshake',
    src: SFX.ding,
    from: BEATS.b9_digitalHandshake.frame + 65,
    volume: 0.18,
    playbackRate: 1.28,
    durationInFrames: 45,
  },
  {
    id: 'cc-s5-emarker',
    src: SFX.ding,
    from: BEATS.b10_emarkerChip.frame + 24,
    volume: 0.2,
    playbackRate: 1.15,
    durationInFrames: 48,
  },
  {
    id: 'cc-s5-missing',
    src: SFX.pop,
    from: BEATS.b11_missingChip.frame,
    volume: 0.2,
    playbackRate: 0.85,
    durationInFrames: 40,
  },
  {
    id: 'cc-s5-throttle',
    src: SFX.alert,
    from: BEATS.b12_speedThrottle.frame,
    volume: 0.22,
    playbackRate: 0.96,
    durationInFrames: 48,
  },
  {
    id: 'cc-s6-scale',
    src: SFX.whoosh,
    from: BEATS.b14_hiddenCostScale.frame,
    volume: 0.2,
    playbackRate: 0.86,
    durationInFrames: 50,
  },
  {
    id: 'cc-s7-tap',
    src: SFX.pop,
    from: SUB_BEATS.s7FollowTap,
    volume: 0.24,
    playbackRate: 1.18,
    durationInFrames: 36,
  },
];
