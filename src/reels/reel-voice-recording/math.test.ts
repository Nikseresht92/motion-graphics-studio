import assert from 'node:assert/strict';
import test from 'node:test';
import { CUES, TOTAL_DURATION_FRAMES } from './cues';
import {
  computeAcousticSpectrum,
  computeChannelMixAtScene4,
  computeVoiceNotePlayback,
  getActiveAcousticStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from './math';

test('splitCaptionHighlight cleanly isolates Persian highlight phrases and handles missing match', () => {
  const matched = splitCaptionHighlight(
    'مقصر اصلی، استخوان‌های جمجمه خودته!',
    'استخوان‌های جمجمه'
  );
  assert.equal(matched.before, 'مقصر اصلی، ');
  assert.equal(matched.match, 'استخوان‌های جمجمه');
  assert.equal(matched.after, ' خودته!');

  const unmatched = splitCaptionHighlight('صدای واقعی تو', 'ناموجود');
  assert.equal(unmatched.before, 'صدای واقعی تو');
  assert.equal(unmatched.match, '');
  assert.equal(unmatched.after, '');
});

test('getSceneIndexAtFrame and getActiveAcousticStage map all 5 scenes and 3 ribbon chapters accurately', () => {
  assert.equal(TOTAL_DURATION_FRAMES, 1350);
  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getActiveAcousticStage(0), 0);

  assert.equal(getSceneIndexAtFrame(CUES.s2Start), 2);
  assert.equal(getActiveAcousticStage(CUES.s2Start), 1);

  assert.equal(getSceneIndexAtFrame(CUES.s3Start), 3);
  assert.equal(getActiveAcousticStage(CUES.s3Start), 2);

  assert.equal(getSceneIndexAtFrame(CUES.s4Start), 4);
  assert.equal(getActiveAcousticStage(CUES.s4Start), 3);

  assert.equal(getSceneIndexAtFrame(CUES.s5Start), 5);
  assert.equal(getActiveAcousticStage(CUES.s5Start), 0);
});

test('computeAcousticSpectrum boosts low-frequency vocal bass when bone conduction is enabled', () => {
  const withBone = computeAcousticSpectrum(1, 10, 24);
  const airOnly = computeAcousticSpectrum(0, 10, 24);

  assert.equal(withBone.length, 24);
  assert.equal(airOnly.length, 24);

  // Low vocal fundamental (~150-220 Hz, index ~4) should have strong bone resonance boost
  const lowWithBone = withBone[4];
  const lowAirOnly = airOnly[4];
  assert.ok(lowWithBone.boneBoost > 0.3, `Expected strong bass boost, got ${lowWithBone.boneBoost}`);
  assert.ok(lowWithBone.combinedDb > lowAirOnly.combinedDb + 0.25);

  // High frequency (~3500 Hz, last sample) should receive minimal bone boost
  const highWithBone = withBone[withBone.length - 1];
  assert.ok(highWithBone.boneBoost < 0.05);
  assert.equal(lowAirOnly.boneBoost, 0);
});

test('computeVoiceNotePlayback and computeChannelMixAtScene4 stay bounded and monotonic', () => {
  const startState = computeVoiceNotePlayback(0, 240, 14);
  const midState = computeVoiceNotePlayback(120, 240, 14);
  const endState = computeVoiceNotePlayback(260, 240, 14);

  assert.equal(startState.progress, 0);
  assert.equal(midState.elapsedSec, 7);
  assert.equal(endState.progress, 1);
  assert.equal(endState.elapsedSec, 14);
  assert.equal(midState.bars.length, 24);

  const beforeCut = computeChannelMixAtScene4(20, 84);
  const afterCut = computeChannelMixAtScene4(120, 84);
  assert.equal(beforeCut.boneLevel, 1);
  assert.equal(beforeCut.isBoneCut, false);
  assert.equal(beforeCut.bassLossDb, 0);

  assert.equal(afterCut.boneLevel, 0);
  assert.equal(afterCut.isBoneCut, true);
  assert.equal(afterCut.bassLossDb, -6.4);
});
