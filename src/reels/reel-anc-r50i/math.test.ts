import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSineWavePath,
  computeSuperpositionAmplitude,
  computeTypedComment,
  evaluateWaveY,
  formatMicrosecondCounter,
  getActiveSubSceneId,
} from './math';
import {
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from './cues';

test('Narration caption beats cover 0..1470 continuously with zero gaps or overlaps', () => {
  assert.ok(NARRATION_CAPTION_BEATS.length >= 15);
  assert.equal(NARRATION_CAPTION_BEATS[0].start, 0);
  assert.equal(
    NARRATION_CAPTION_BEATS[NARRATION_CAPTION_BEATS.length - 1].end,
    NARRATION_END_FRAME
  );
  for (let i = 0; i < NARRATION_CAPTION_BEATS.length; i++) {
    const beat = NARRATION_CAPTION_BEATS[i];
    assert.ok(beat.end > beat.start);
    assert.ok(beat.text.trim().length > 0);
    if (i > 0) {
      assert.equal(beat.start, NARRATION_CAPTION_BEATS[i - 1].end);
    }
  }
});

test('Locked frame timeline covers 0..1500 continuously with zero gaps or overlaps', () => {
  const ordered = [
    TIMELINE.s1A,
    TIMELINE.s1B,
    TIMELINE.s2A,
    TIMELINE.s2B,
    TIMELINE.s2C,
    TIMELINE.s3A,
    TIMELINE.s3B,
    TIMELINE.s3C,
    TIMELINE.s4A,
    TIMELINE.s4B,
    TIMELINE.s5A,
    TIMELINE.s5B,
    TIMELINE.s5C,
    TIMELINE.s6A,
    TIMELINE.s6B,
  ];

  assert.equal(ordered[0].from, 0);
  assert.equal(ordered[ordered.length - 1].end, TOTAL_DURATION_FRAMES);
  assert.equal(TOTAL_DURATION_FRAMES, 1500);

  for (let i = 0; i < ordered.length; i++) {
    assert.equal(ordered[i].durationInFrames, ordered[i].end - ordered[i].from);
    assert.ok(ordered[i].durationInFrames > 0);
    if (i > 0) {
      assert.equal(ordered[i].from, ordered[i - 1].end, `Gap/overlap before ${ordered[i].id}`);
    }
  }

  assert.equal(getActiveSubSceneId(55), '1A');
  assert.equal(getActiveSubSceneId(132), '1B');
  assert.equal(getActiveSubSceneId(273), '2B');
  assert.equal(getActiveSubSceneId(480), '3A');
  assert.equal(getActiveSubSceneId(725), '4A');
  assert.equal(getActiveSubSceneId(1140), '5B');
  assert.equal(getActiveSubSceneId(1436), '6B');
});

test('Anti-noise wave uses exact Math.PI phase inversion and cancels noise cleanly to zero', () => {
  const centerY = 120;
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const noiseY = evaluateWaveY(t, {
      centerY,
      amplitude: 56,
      frequency: 3.5,
      phase: 1.25,
      jaggedness: 0.4,
      invertPhase: false,
      cancelProgress: 0,
    });
    const antiY = evaluateWaveY(t, {
      centerY,
      amplitude: 56,
      frequency: 3.5,
      phase: 1.25,
      jaggedness: 0.4,
      invertPhase: true,
      cancelProgress: 0,
    });
    assert.ok(
      Math.abs(noiseY + antiY - 2 * centerY) < 1e-9,
      `Expected exact cancellation at t=${t}, got sum=${noiseY + antiY}`
    );
  }

  assert.equal(computeSuperpositionAmplitude(50, 50, Math.PI), 0);
  assert.equal(computeSuperpositionAmplitude(50, 50, 0), 100);

  const flatPath = buildSineWavePath({
    width: 800,
    centerY: 100,
    amplitude: 60,
    frequency: 4,
    phase: 2,
    samples: 12,
    cancelProgress: 1,
  });
  assert.ok(flatPath.startsWith('M 0.00 100.00'));
  assert.ok(flatPath.endsWith('L 800.00 100.00'));
});

test('Microsecond counter rolls smoothly and locks onto 0.000015 s at frame 480', () => {
  assert.equal(formatMicrosecondCounter(395), '0.001200 s');
  assert.notEqual(formatMicrosecondCounter(440), '0.000015 s');
  assert.equal(formatMicrosecondCounter(KEY_FRAMES.s3CounterLock), '0.000015 s');
  assert.equal(formatMicrosecondCounter(530), '0.000015 s');
});

test('Scene 6B comment bar types انکر character-by-character across frames 1420..1432', () => {
  assert.equal(computeTypedComment(1418).text, '');
  assert.equal(computeTypedComment(1421).text, 'ا');
  assert.equal(computeTypedComment(1425).text, 'ان');
  assert.equal(computeTypedComment(1428).text, 'انک');
  assert.equal(computeTypedComment(1432).text, 'انکر');
  assert.equal(computeTypedComment(1432).isComplete, true);
});
