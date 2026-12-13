import assert from 'node:assert/strict';
import test from 'node:test';
import { CAPTION_BEATS, CUES, TOTAL_DURATION_FRAMES, VIDEO_CONFIG } from './cues';
import {
  computeAcousticSpectrum,
  computeBoneResonance3DState,
  computeChannelMixAtScene4,
  computeVoiceNotePlayback,
  getActiveAcousticStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from './math';

test('ReelVoiceRecordingV2 timeline cues and captions are monotonic and valid', () => {
  assert.equal(VIDEO_CONFIG.id, 'ReelVoiceRecordingV2');
  assert.equal(VIDEO_CONFIG.fps, 30);
  assert.equal(TOTAL_DURATION_FRAMES, 1350);

  const ordered = [
    CUES.s1Start,
    CUES.s1Play,
    CUES.s1Wince,
    CUES.s1Twist,
    CUES.s2Start,
    CUES.s2EarHit,
    CUES.s2MicMatch,
    CUES.s3Start,
    CUES.s3SkullGlow,
    CUES.s3Spectrum,
    CUES.s4Start,
    CUES.s4CutOff,
    CUES.s4BrainShock,
    CUES.s5Start,
    CUES.s5Compare,
    CUES.s5Hold,
  ];
  for (let i = 1; i < ordered.length; i++) {
    assert.ok(ordered[i] > ordered[i - 1], `Cue ${i} must strictly increase`);
  }

  for (const beat of CAPTION_BEATS) {
    assert.ok(beat.end > beat.start);
    if (beat.highlight) {
      const split = splitCaptionHighlight(beat.caption, beat.highlight);
      assert.equal(split.match, beat.highlight);
      assert.equal(split.before + split.match + split.after, beat.caption);
    }
  }
});

test('Scene index and acoustic chapter ribbon map accurately', () => {
  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getSceneIndexAtFrame(CUES.s2Start + 5), 2);
  assert.equal(getSceneIndexAtFrame(CUES.s3Start + 5), 3);
  assert.equal(getSceneIndexAtFrame(CUES.s4Start + 5), 4);
  assert.equal(getSceneIndexAtFrame(CUES.s5Start + 5), 5);

  assert.equal(getActiveAcousticStage(10), 0);
  assert.equal(getActiveAcousticStage(CUES.s2Start + 10), 1);
  assert.equal(getActiveAcousticStage(CUES.s3Start + 10), 2);
  assert.equal(getActiveAcousticStage(CUES.s4Start + 10), 3);
  assert.equal(getActiveAcousticStage(CUES.s5Start + 10), 0);
});

test('Acoustic spectrum boosts bass frequencies with bone conduction and drops cleanly in Scene 4', () => {
  const airOnly = computeAcousticSpectrum(0, 10, 24);
  const fullBone = computeAcousticSpectrum(1, 10, 24);
  assert.equal(airOnly.length, 24);
  assert.ok(fullBone[3].combinedDb > airOnly[3].combinedDb + 0.25);

  const cutOffset = CUES.s4CutOff - CUES.s4Start;
  const beforeCut = computeChannelMixAtScene4(cutOffset - 5, cutOffset);
  const afterCut = computeChannelMixAtScene4(cutOffset + 24, cutOffset);
  assert.equal(beforeCut.boneLevel, 1);
  assert.equal(beforeCut.isBoneCut, false);
  assert.equal(afterCut.boneLevel, 0);
  assert.equal(afterCut.bassLossDb, -6.4);
  assert.equal(afterCut.isBoneCut, true);
});

test('Voice note playback and 3D bone resonance state curves stay bounded', () => {
  const pb = computeVoiceNotePlayback(60, 120, 14);
  assert.equal(pb.progress, 0.5);
  assert.equal(pb.elapsedSec, 7);
  assert.equal(pb.bars.length, 24);

  const earlyBone = computeBoneResonance3DState(0);
  const lateBone = computeBoneResonance3DState(220);
  assert.equal(earlyBone.xrayAlpha, 0);
  assert.equal(lateBone.xrayAlpha, 1);
  assert.equal(lateBone.spectrumReveal, 1);
  assert.equal(lateBone.bassGainDb, 6.4);
});
