import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPTION_BEATS, CUES, TOTAL_DURATION_FRAMES } from './cues';
import {
  GROUND_TOWERS,
  computeBatteryDrainState,
  computeCabinInterference,
  computeHookJetPitch,
  computeTowerHandoffState,
  getActiveTroubleStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from './math';

test('scene cues partition the 75s timeline monotonically from 0 to TOTAL_DURATION_FRAMES', () => {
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
  assert.equal(ordered[0], 0);
  assert.equal(ordered[ordered.length - 1], TOTAL_DURATION_FRAMES);
  for (let i = 1; i < ordered.length; i += 1) {
    assert.ok(ordered[i] > ordered[i - 1], `Cue index ${i} must strictly increase`);
  }

  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getSceneIndexAtFrame(CUES.s3Start), 3);
  assert.equal(getSceneIndexAtFrame(CUES.s6Start), 6);
  assert.equal(getSceneIndexAtFrame(TOTAL_DURATION_FRAMES - 1), 8);
});

test('all rapid-fire Persian caption chunks cover the entire timeline continuously and match their highlights', () => {
  assert.equal(CAPTION_BEATS.length, 27);
  assert.equal(CAPTION_BEATS[0].start, 0);
  assert.equal(CAPTION_BEATS[CAPTION_BEATS.length - 1].end, TOTAL_DURATION_FRAMES);
  for (let i = 1; i < CAPTION_BEATS.length; i += 1) {
    assert.equal(CAPTION_BEATS[i].start, CAPTION_BEATS[i - 1].end);
  }
  for (const beat of CAPTION_BEATS) {
    if (beat.highlight) {
      const split = splitCaptionHighlight(beat.caption, beat.highlight);
      assert.equal(split.match, beat.highlight, `Highlight "${beat.highlight}" not found in "${beat.caption}"`);
      assert.equal(split.before + split.match + split.after, beat.caption);
    }
  }
  assert.ok(CAPTION_BEATS[0].caption.includes('حالت پرواز'));
  assert.ok(CAPTION_BEATS[CAPTION_BEATS.length - 1].caption.includes('کارت ایمنی'));
});

test('trouble stage progress maps hook/finale to 0 and troubles 1-3 accurately', () => {
  assert.equal(getActiveTroubleStage(0), 0);
  assert.equal(getActiveTroubleStage(CUES.s1Flip + 20), 0);
  assert.equal(getActiveTroubleStage(CUES.s2Start), 1);
  assert.equal(getActiveTroubleStage(CUES.s3Landing), 1);
  assert.equal(getActiveTroubleStage(CUES.s4Start), 2);
  assert.equal(getActiveTroubleStage(CUES.s5Congest), 2);
  assert.equal(getActiveTroubleStage(CUES.s6Start), 3);
  assert.equal(getActiveTroubleStage(CUES.s6Drain + 30), 3);
  assert.equal(getActiveTroubleStage(CUES.s7Start), 0);
  assert.equal(getActiveTroubleStage(CUES.s8Start + 50), 0);
});

test('low-altitude flyby sweeps left-to-right inside Instagram Reels safe zone and hits multiple towers', () => {
  for (const tower of GROUND_TOWERS) {
    assert.ok(tower.x >= 110 && tower.x <= 865, `Tower ${tower.id} x=${tower.x} must stay inside safe zone`);
  }
  const early = computeTowerHandoffState(20);
  const congested = computeTowerHandoffState(130);
  const late = computeTowerHandoffState(210);

  assert.ok(early.jetX < congested.jetX && congested.jetX < late.jetX);
  assert.ok(
    congested.activeTowerIds.length >= 3,
    `Expected >= 3 active towers during congestion, got ${congested.activeTowerIds.length}`
  );
  assert.ok(congested.congestionRatio > 0.7);
});

test('10km battery drain decreases monotonically across healthy -> warning -> critical -> dead', () => {
  const start = computeBatteryDrainState(10);
  const mid = computeBatteryDrainState(250);
  const critical = computeBatteryDrainState(315);
  const end = computeBatteryDrainState(350);

  assert.ok(start.percent > mid.percent);
  assert.ok(mid.percent > critical.percent);
  assert.ok(critical.percent > end.percent);
  assert.equal(start.phase, 'healthy');
  assert.equal(critical.phase, 'critical');
  assert.equal(end.phase, 'dead');
  assert.equal(end.mood, 'dizzy');
});

test('cabin interference generates bounded deterministic RF pulses and ramps up cleanly', () => {
  const f0 = computeCabinInterference(0, 6);
  const f90 = computeCabinInterference(90, 6);
  assert.equal(f0.bursts.length, 6);
  assert.equal(f0.staticLevel, 0);
  assert.ok(f90.staticLevel > 0.4 && f90.staticLevel <= 1);
  for (const b of f90.bursts) {
    assert.ok(b.progress >= 0 && b.progress <= 1);
    assert.ok(b.intensity >= 0 && b.intensity <= 1);
  }
});

test('hook jet starts diving immediately at frame 0 for scroll-stop impact and levels back to 0 degrees', () => {
  assert.ok(computeHookJetPitch(0) >= 24, 'Jet should already be diving at frame 0 for scroll-stop hook');
  assert.ok(computeHookJetPitch(120) > 30, 'Dive should intensify dramatically mid-hook');
  assert.ok(Math.abs(computeHookJetPitch(215)) < 0.01, 'Jet should level out cleanly');
});
