import assert from 'node:assert/strict';
import test from 'node:test';
import { CAPTION_BEATS, CUES, TOTAL_DURATION_FRAMES } from './cues';
import {
  POSTER_TOWERS,
  computeBatteryDrainState,
  computeCabinInterference,
  computeHookJetPitch,
  computeTowerHandoffState,
  getActiveTroubleStage,
  getSceneIndexAtFrame,
  getSceneTone,
  splitCaptionHighlight,
} from './math';

test('V2 scene cues partition the 75s+1s timeline monotonically', () => {
  const ordered = [
    CUES.s1Start,
    CUES.s1Flip,
    CUES.s2Start,
    CUES.s2Buzz,
    CUES.s3Start,
    CUES.s3Landing,
    CUES.s4Start,
    CUES.s4Takeoff,
    CUES.s5Start,
    CUES.s5Congest,
    CUES.s6Start,
    CUES.s6Drain,
    CUES.s7Start,
    CUES.s7Pilot,
    CUES.s7Phone,
    CUES.s8Start,
    CUES.end,
  ];
  for (let i = 1; i < ordered.length; i += 1) {
    assert.ok(ordered[i] > ordered[i - 1], `Cue index ${i} must strictly increase`);
  }
  assert.equal(CUES.s1Start, 0);
  assert.equal(CUES.end, TOTAL_DURATION_FRAMES);
  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getSceneIndexAtFrame(CUES.s4Start), 4);
  assert.equal(getSceneIndexAtFrame(CUES.s8Start + 10), 8);
});

test('V2 daylight-to-dark rhythm alternates tone cleanly for editorial contrast', () => {
  assert.equal(getSceneTone(CUES.s1Start), 'light');
  assert.equal(getSceneTone(CUES.s2Start), 'light');
  assert.equal(getSceneTone(CUES.s3Start), 'dark');
  assert.equal(getSceneTone(CUES.s4Start), 'light');
  assert.equal(getSceneTone(CUES.s5Start), 'light');
  assert.equal(getSceneTone(CUES.s6Start), 'dark');
  assert.equal(getSceneTone(CUES.s7Start), 'light');
  assert.equal(getSceneTone(CUES.s8Start), 'dark');
});

test('V2 Persian caption chunks cover the entire timeline continuously with matching highlights', () => {
  assert.equal(CAPTION_BEATS[0].start, 0);
  assert.equal(CAPTION_BEATS[CAPTION_BEATS.length - 1].end, TOTAL_DURATION_FRAMES);
  for (let i = 0; i < CAPTION_BEATS.length; i += 1) {
    const beat = CAPTION_BEATS[i];
    assert.ok(beat.end > beat.start);
    if (i > 0) {
      assert.equal(beat.start, CAPTION_BEATS[i - 1].end);
    }
    if (beat.highlight) {
      const split = splitCaptionHighlight(beat.caption, beat.highlight);
      assert.equal(split.match, beat.highlight);
      assert.equal(`${split.before}${split.match}${split.after}`, beat.caption);
    }
  }
});

test('V2 trouble stages and varied ground towers stay inside Reels safe zone', () => {
  assert.equal(getActiveTroubleStage(0), 0);
  assert.equal(getActiveTroubleStage(CUES.s2Start), 1);
  assert.equal(getActiveTroubleStage(CUES.s4Start), 2);
  assert.equal(getActiveTroubleStage(CUES.s6Start), 3);
  assert.equal(getActiveTroubleStage(CUES.s7Start), 0);

  for (const t of POSTER_TOWERS) {
    assert.ok(t.x >= 110 && t.x <= 870, `Tower ${t.id} x=${t.x} must stay inside safe zone`);
  }
  const late = computeTowerHandoffState(135);
  assert.ok(late.activeTowerIds.length >= 3);
  assert.ok(late.congestionRatio > 0.7);
});

test('V2 battery drain, cabin interference, and hook dive math remain bounded and monotonic', () => {
  const b0 = computeBatteryDrainState(0);
  const bMid = computeBatteryDrainState(260);
  const bEnd = computeBatteryDrainState(350);
  assert.ok(b0.percent > bMid.percent && bMid.percent > bEnd.percent);
  assert.equal(bEnd.phase, 'dead');

  const rf = computeCabinInterference(120, 6);
  assert.equal(rf.bursts.length, 6);
  assert.ok(rf.staticLevel > 0 && rf.staticLevel <= 1);

  assert.ok(computeHookJetPitch(0) >= 22);
  assert.ok(Math.abs(computeHookJetPitch(220)) < 1);
});
