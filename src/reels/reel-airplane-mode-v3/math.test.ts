import assert from 'node:assert/strict';
import test from 'node:test';
import { CAPTION_BEATS, CUES, VIDEO_CONFIG } from './cues';
import {
  REALISTIC_TOWERS,
  computeBatteryDrainState,
  computeCabinInterference,
  computeFinaleCardLift,
  computeHookJetPitch,
  computeTakeoffClimbState,
  computeTowerHandoffState,
  getActiveTroubleStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from './math';

test('V3 scene cues partition the 75s+1s timeline monotonically', () => {
  assert.equal(VIDEO_CONFIG.id, 'ReelAirplaneModeV3');
  assert.equal(VIDEO_CONFIG.fps, 30);
  assert.equal(VIDEO_CONFIG.durationInFrames, 2280);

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
  for (let i = 1; i < ordered.length; i++) {
    assert.ok(ordered[i] > ordered[i - 1], `Cue ${i} must strictly increase`);
  }
  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getSceneIndexAtFrame(CUES.s5Congest), 5);
  assert.equal(getSceneIndexAtFrame(CUES.s8Start + 10), 8);
});

test('V3 Persian captions span continuously with valid highlights', () => {
  assert.equal(CAPTION_BEATS[0].start, 0);
  assert.equal(CAPTION_BEATS[CAPTION_BEATS.length - 1].end, CUES.end);

  for (let i = 0; i < CAPTION_BEATS.length; i++) {
    const beat = CAPTION_BEATS[i];
    assert.ok(beat.end > beat.start);
    if (i > 0) {
      assert.equal(beat.start, CAPTION_BEATS[i - 1].end);
    }
    if (beat.highlight) {
      const split = splitCaptionHighlight(beat.caption, beat.highlight);
      assert.equal(split.match, beat.highlight);
      assert.equal(split.before + split.match + split.after, beat.caption);
    }
  }
});

test('V3 realistic telecom towers stay inside safe zone and escalate handoffs', () => {
  assert.equal(REALISTIC_TOWERS.length, 5);
  const kinds = new Set(REALISTIC_TOWERS.map((t) => t.kind));
  assert.equal(kinds.size, 3);
  for (const t of REALISTIC_TOWERS) {
    assert.ok(t.x >= 80 && t.x <= 858, `Tower ${t.id} x=${t.x} outside safe zone`);
  }

  const early = computeTowerHandoffState(20, 240);
  const late = computeTowerHandoffState(145, 240);
  assert.equal(early.congested, false);
  assert.equal(late.congested, true);
  assert.ok(late.activeTowerIds.length >= 2);
});

test('V3 battery drain, RF TX power, cabin interference, and pitch curves remain bounded', () => {
  const start = computeBatteryDrainState(0);
  const mid = computeBatteryDrainState(CUES.s6Drain - CUES.s6Start + 45);
  const end = computeBatteryDrainState(CUES.s6Drain - CUES.s6Start + 130);

  assert.ok(start.percent > mid.percent);
  assert.equal(end.percent, 0);
  assert.equal(end.phase, 'dead');
  assert.equal(mid.txPowerDbm, 23);

  const calm = computeCabinInterference(10, 6);
  const landing = computeCabinInterference(CUES.s3Landing - CUES.s3Start + 20, 6);
  assert.ok(landing.staticLevel > calm.staticLevel);
  assert.equal(landing.bursts.length, 6);

  assert.equal(getActiveTroubleStage(10), 0);
  assert.equal(getActiveTroubleStage(CUES.s2Start + 10), 1);
  assert.equal(getActiveTroubleStage(CUES.s4Start + 10), 2);
  assert.equal(getActiveTroubleStage(CUES.s6Start + 10), 3);
  assert.equal(getActiveTroubleStage(CUES.s7Start + 10), 0);

  assert.ok(computeHookJetPitch(10) > 10);
  assert.ok(Math.abs(computeHookJetPitch(CUES.s1Flip + 40)) < 1);
});

test('V3 3D takeoff climb retracts landing gear and finale safety card lifts cleanly', () => {
  const groundRoll = computeTakeoffClimbState(10);
  const climbing = computeTakeoffClimbState(160);
  assert.equal(groundRoll.gearDeploy, 1);
  assert.ok(climbing.altitude > groundRoll.altitude + 4);
  assert.equal(climbing.gearDeploy, 0);
  assert.ok(climbing.txBoostRatio > groundRoll.txBoostRatio);

  const tucked = computeFinaleCardLift(0);
  const lifted = computeFinaleCardLift(90);
  assert.equal(tucked.liftProgress, 0);
  assert.equal(lifted.liftProgress, 1);
});

