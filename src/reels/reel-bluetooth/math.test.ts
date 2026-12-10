import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AFH_HOP_SEQUENCE,
  SPECTRUM_LANES,
  computeAfhHopState,
  computeAudioPackets,
  computeHopRateCounter,
  computeWallAttenuation,
  getSceneIndexAtFrame,
} from './math';
import { CAPTION_BEATS, CUES, TOTAL_DURATION_FRAMES } from './cues';

test('scene cues partition the entire timeline monotonically from 0 to TOTAL_DURATION_FRAMES', () => {
  const ordered = [
    CUES.s1Start,
    CUES.s2Start,
    CUES.s3Start,
    CUES.s4Start,
    CUES.s5Start,
    CUES.s6Start,
    CUES.s7Start,
    CUES.s8Start,
    CUES.s9Start,
    CUES.s10Start,
    CUES.s11Start,
    CUES.s12Start,
    CUES.end,
  ];
  assert.equal(ordered[0], 0);
  assert.equal(ordered[ordered.length - 1], TOTAL_DURATION_FRAMES);
  for (let i = 1; i < ordered.length; i += 1) {
    assert.ok(ordered[i] > ordered[i - 1], `Cue ${i} must strictly increase`);
  }
  assert.equal(getSceneIndexAtFrame(0), 1);
  assert.equal(getSceneIndexAtFrame(CUES.s6Start), 6);
  assert.equal(getSceneIndexAtFrame(TOTAL_DURATION_FRAMES - 1), 12);
});

test('caption beats cover every frame continuously without overlaps and hide on CTA', () => {
  assert.equal(CAPTION_BEATS[0].start, 0);
  assert.equal(CAPTION_BEATS[CAPTION_BEATS.length - 1].end, TOTAL_DURATION_FRAMES);
  for (let i = 1; i < CAPTION_BEATS.length; i += 1) {
    assert.equal(CAPTION_BEATS[i].start, CAPTION_BEATS[i - 1].end);
  }
  assert.equal(CAPTION_BEATS[CAPTION_BEATS.length - 1].hideCaption, true);
});

test('adaptive frequency hopping strictly avoids all jammed interference lanes', () => {
  for (const laneIdx of AFH_HOP_SEQUENCE) {
    const lane = SPECTRUM_LANES[laneIdx];
    assert.ok(lane, `Lane ${laneIdx} must exist`);
    assert.equal(lane.jammedBy, undefined, `Bluetooth AFH must never land on jammed lane ${laneIdx}`);
  }
  for (let f = 0; f < 220; f += 7) {
    const hop = computeAfhHopState(f, 26);
    assert.equal(hop.fromLane.jammedBy, undefined);
    assert.equal(hop.toLane.jammedBy, undefined);
    assert.ok(hop.t >= 0 && hop.t <= 1);
  }
});

test('hop rate counter ramps smoothly from 0 to 1600', () => {
  assert.equal(computeHopRateCounter(0), 0);
  assert.equal(computeHopRateCounter(22), 0);
  const mid = computeHopRateCounter(67);
  assert.ok(mid > 800 && mid < 1600);
  assert.equal(computeHopRateCounter(112), 1600);
  assert.equal(computeHopRateCounter(160), 1600);
});

test('wall attenuation degrades cleanly from 4 bars clear to 0 bars cutoff', () => {
  const clear = computeWallAttenuation(20);
  assert.equal(clear.phase, 'clear');
  assert.equal(clear.signalBars, 4);
  assert.equal(clear.wallProgress, 0);

  const stutter = computeWallAttenuation(120);
  assert.equal(stutter.phase, 'stutter');
  assert.ok(stutter.signalBars >= 1 && stutter.signalBars <= 2);
  assert.equal(stutter.wallProgress, 1);

  const cutoff = computeWallAttenuation(180);
  assert.equal(cutoff.phase, 'cutoff');
  assert.equal(cutoff.signalBars, 0);
  assert.equal(cutoff.signalStrength, 0);
});

test('audio packets stay within valid horizontal/vertical stage bounds and clear the slicer', () => {
  const packets = computeAudioPackets(45, 4);
  assert.equal(packets.length, 4);
  for (const p of packets) {
    assert.ok(p.x >= 390 && p.x <= 682, `Packet ${p.id} x=${p.x} must stay clear of slicer & receiver`);
    assert.ok(p.y >= 740 && p.y <= 905);
    assert.ok(p.opacity >= 0 && p.opacity <= 1);
    assert.equal(p.waveBars.length, 4);
  }
});
