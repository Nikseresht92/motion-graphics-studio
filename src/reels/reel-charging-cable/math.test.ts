import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeBatteryCrawl,
  computeElectronState,
  computeHandshakeMs,
  computePortWobbleDeg,
  computeScaleTiltDeg,
  computeSceneTransition,
  computeVoltageDrop,
  createDustParticles,
  evaluateParticleAtFrame,
  isInsideSafeZone,
} from './math';
import {
  ALL_BEATS,
  OVERLAP_FRAMES,
  SAFE_ZONE,
  SCENE_LIST,
  SCENES,
  TOTAL_DURATION_FRAMES,
  VIDEO_CONFIG,
  VOICEOVER_DURATION_FRAMES,
} from './timings';

test('video config and 7 overlapping scene windows cover 0..2190 cleanly', () => {
  assert.equal(VIDEO_CONFIG.id, 'ReelChargingCable');
  assert.equal(VIDEO_CONFIG.width, 1080);
  assert.equal(VIDEO_CONFIG.height, 1920);
  assert.equal(VIDEO_CONFIG.fps, 30);
  assert.equal(VIDEO_CONFIG.durationInFrames, TOTAL_DURATION_FRAMES);
  assert.equal(TOTAL_DURATION_FRAMES, 2190);
  assert.equal(VOICEOVER_DURATION_FRAMES, 2160);
  assert.equal(SCENE_LIST.length, 7);

  assert.equal(SCENES.scene1.from, 0);
  assert.equal(SCENES.scene7.end, TOTAL_DURATION_FRAMES);

  for (let i = 0; i < SCENE_LIST.length - 1; i++) {
    const current = SCENE_LIST[i];
    const next = SCENE_LIST[i + 1];
    assert.equal(current.nominalEnd, next.from);
    assert.equal(current.end - next.from, OVERLAP_FRAMES);
  }
});

test('all 16 narration beats are monotonic and fall within their scene', () => {
  assert.equal(ALL_BEATS.length, 16);
  for (let i = 1; i < ALL_BEATS.length; i++) {
    assert.ok(ALL_BEATS[i].frame > ALL_BEATS[i - 1].frame);
  }
  for (const beat of ALL_BEATS) {
    const scene = SCENE_LIST[beat.scene - 1];
    assert.ok(scene, `missing scene ${beat.scene}`);
    assert.ok(beat.frame >= scene.from && beat.frame <= scene.end);
  }
});

test('scene transitions ease smoothly across overlap windows', () => {
  const start = computeSceneTransition(0, 300, true, true, 12);
  assert.equal(start.opacity, 0);

  const mid = computeSceneTransition(150, 300, true, true, 12);
  assert.equal(mid.opacity, 1);

  const end = computeSceneTransition(300, 300, true, true, 12);
  assert.equal(end.opacity, 0);

  const hold = computeSceneTransition(150, 150, true, false, 12);
  assert.equal(hold.opacity, 1);
});

test('physics and telemetry curves stay strictly within expected ranges', () => {
  assert.equal(computeVoltageDrop(0, 90, 75), 5.0);
  assert.equal(computeVoltageDrop(165, 90, 75), 4.1);

  assert.equal(computeBatteryCrawl(0, 180, 115), 18);
  assert.equal(computeBatteryCrawl(295, 180, 115), 21);

  assert.equal(computeHandshakeMs(0, 132, 130), 0);
  assert.equal(computeHandshakeMs(262, 132, 130), 4.2);

  for (let f = 0; f < 300; f += 7) {
    const wobble = computePortWobbleDeg(f);
    assert.ok(wobble >= -5.5 && wobble <= 5.5);
  }

  assert.equal(computeScaleTiltDeg(100, 220), 0);
  const settledTilt = computeScaleTiltDeg(380, 220);
  assert.ok(settledTilt < -14 && settledTilt > -17);
});

test('deterministic dust and electron simulation produce repeatable bounded coordinates', () => {
  const pA = createDustParticles(20);
  const pB = createDustParticles(20);
  assert.deepEqual(pA, pB);

  const pos = evaluateParticleAtFrame(pA[0], 420);
  assert.ok(pos.y >= 0 && pos.y < 1920);
  assert.ok(pos.opacity > 0 && pos.opacity <= 1);

  const electron = computeElectronState(3, 120, 96, 610, 890, 48, 0.8);
  assert.ok(electron.x >= 96 && electron.x <= 706);
  assert.ok(electron.y >= 842 && electron.y <= 938);

  assert.equal(
    isInsideSafeZone({
      left: SAFE_ZONE.left,
      right: SAFE_ZONE.right,
      top: SAFE_ZONE.top,
      bottom: SAFE_ZONE.bottom,
    }),
    true
  );
  assert.equal(
    isInsideSafeZone({ left: 10, right: 1050, top: 100, bottom: 1800 }),
    false
  );
});
