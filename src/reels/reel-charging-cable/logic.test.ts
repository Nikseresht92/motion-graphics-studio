import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_BEATS,
  BEATS,
  FPS,
  HEIGHT,
  OVERLAP_FRAMES,
  SAFE_ZONE,
  SCENES,
  SCENE_LIST,
  SUB_BEATS,
  TOTAL_DURATION_FRAMES,
  VIDEO_CONFIG,
  VOICEOVER_DURATION_FRAMES,
  WIDTH,
  secToFrame,
} from './timings';
import {
  computeBatteryCrawl,
  computeElectronState,
  computeHandshakeMs,
  computePortWobbleDeg,
  computeScaleTiltDeg,
  computeSceneTransition,
  computeVoltageDrop,
  createDustParticles,
  deterministicUnit,
  evaluateParticleAtFrame,
  isInsideSafeZone,
} from './math';

test('composition config matches 73s 1080x1920 @ 30fps spec', () => {
  assert.equal(VIDEO_CONFIG.width, 1080);
  assert.equal(VIDEO_CONFIG.height, 1920);
  assert.equal(VIDEO_CONFIG.fps, 30);
  assert.equal(VIDEO_CONFIG.durationInFrames, 2190);
  assert.equal(TOTAL_DURATION_FRAMES, 2190);
  assert.equal(VOICEOVER_DURATION_FRAMES, 2160);
  assert.equal(OVERLAP_FRAMES, 12);
  assert.equal(FPS, 30);
  assert.equal(WIDTH, 1080);
  assert.equal(HEIGHT, 1920);
});

test('all 16 beats map to exact timestamps in ascending order', () => {
  assert.equal(ALL_BEATS.length, 16);
  const expectedSecs = [0, 5, 8, 14, 19, 22, 25, 29, 33, 41, 49, 51, 54, 61, 68, 72];
  ALL_BEATS.forEach((beat, idx) => {
    assert.equal(beat.id, idx + 1);
    assert.equal(beat.sec, expectedSecs[idx]);
    assert.equal(beat.frame, secToFrame(expectedSecs[idx]));
  });
  assert.equal(SUB_BEATS.s2DiveStart, 555);
  assert.equal(SUB_BEATS.s7FollowTap, 2124);
});

test('7 scenes cover 0..2190 with 0.4s (12f) overlaps between consecutive scenes', () => {
  assert.equal(SCENE_LIST.length, 7);
  assert.equal(SCENES.scene1.from, 0);
  assert.equal(SCENES.scene7.end, 2190);

  for (let i = 0; i < SCENE_LIST.length - 1; i++) {
    const curr = SCENE_LIST[i];
    const next = SCENE_LIST[i + 1];
    assert.equal(curr.nominalEnd, next.from);
    assert.equal(curr.end - next.from, OVERLAP_FRAMES);
    assert.equal(curr.hasFadeOut, true);
    assert.equal(next.hasFadeIn, true);
  }
  assert.equal(SCENES.scene1.hasFadeIn, false);
  assert.equal(SCENES.scene7.hasFadeOut, false);
});

test('deterministic particles never vary across calls and remain in canvas', () => {
  const pA = createDustParticles(30);
  const pB = createDustParticles(30);
  assert.deepEqual(pA, pB);
  assert.equal(deterministicUnit(42), deterministicUnit(42));

  for (const p of pA) {
    const pos = evaluateParticleAtFrame(p, 500);
    assert.ok(pos.y >= 0 && pos.y < HEIGHT);
    assert.ok(pos.opacity > 0 && pos.opacity <= 1);
  }
});

test('scene transition envelope fades smoothly in/out across 12 frames', () => {
  const start = computeSceneTransition(0, 300, true, true);
  const mid = computeSceneTransition(150, 300, true, true);
  const end = computeSceneTransition(300, 300, true, true);
  assert.equal(start.opacity, 0);
  assert.equal(mid.opacity, 1);
  assert.equal(end.opacity, 0);

  const outroHold = computeSceneTransition(150, 150, true, false);
  assert.equal(outroHold.opacity, 1);
});

test('physics curves: voltage drop, battery crawl, handshake ms, wobble, scale tilt', () => {
  assert.equal(computeVoltageDrop(0, 90), 5.0);
  assert.equal(computeVoltageDrop(162, 90), 4.1);

  assert.equal(computeBatteryCrawl(0, 180), 18);
  assert.equal(computeBatteryCrawl(300, 180), 21);

  assert.equal(computeHandshakeMs(0, 120), 0);
  assert.equal(computeHandshakeMs(260, 120), 4.2);

  for (let f = 0; f <= 300; f += 5) {
    const deg = computePortWobbleDeg(f);
    assert.ok(deg >= -5.5 && deg <= 5.5, `wobble out of range: ${deg}`);
  }

  assert.equal(computeScaleTiltDeg(10, 210), 0);
  assert.ok(computeScaleTiltDeg(280, 210) < -13);

  const e = computeElectronState(3, 120, 120, 700, 900, 52, 0.8);
  assert.ok(e.x >= 120 && e.x < 820);
  assert.ok(e.y >= 848 && e.y <= 952);
});

test('Instagram safe zone constraints match >=200 top, <=1560 bottom, >=120 right', () => {
  assert.equal(SAFE_ZONE.top, 200);
  assert.equal(SAFE_ZONE.bottom, 1560);
  assert.equal(SAFE_ZONE.rightMargin, 120);
  assert.equal(
    isInsideSafeZone({ left: 80, right: 940, top: 210, bottom: 1540 }),
    true
  );
  assert.equal(
    isInsideSafeZone({ left: 80, right: 1000, top: 210, bottom: 1540 }),
    false
  );
});

test('beat 16 marks audio end cleanly at frame 2160 with 30-frame hold to 2190', () => {
  assert.equal(BEATS.b16_audioEndHold.frame, 2160);
  assert.equal(TOTAL_DURATION_FRAMES - BEATS.b16_audioEndHold.frame, 30);
});
