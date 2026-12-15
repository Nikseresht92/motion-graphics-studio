import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  NARRATION_CAPTION_BEATS,
  NARRATION_END_FRAME,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from '../reel-anc-r50i/cues';

const V5_DIR = path.resolve(process.cwd(), 'src/reels/reel-anc-r50i-v5');
const ROOT_FILE = path.resolve(process.cwd(), 'src/Root.tsx');

const collectTsFiles = (dir: string): string[] => {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
};

test('V5 timeline and narration beats lock to 1500 frames (19 beats)', () => {
  assert.equal(TOTAL_DURATION_FRAMES, 1500);
  assert.equal(NARRATION_END_FRAME, 1470);
  assert.equal(NARRATION_CAPTION_BEATS.length, 19);
  assert.equal(TIMELINE.scene1.from, 0);
  assert.equal(TIMELINE.scene6.end, 1500);
});

test('V5 is 100% pure deterministic Kurzgesagt vector SVG (zero raster images, CSS transitions, or timers)', () => {
  const files = collectTsFiles(V5_DIR);
  assert.ok(files.length >= 6, 'Expected modular V5 source files');

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(!/<Img\b/.test(content), `Unexpected <Img> in ${file}`);
    assert.ok(!/\bstaticFile\s*\(/.test(content), `Unexpected staticFile() in ${file}`);
    assert.ok(!/\.(png|jpg|jpeg|webp)\b/i.test(content), `Unexpected raster asset in ${file}`);
    assert.ok(!/\bbackdropFilter\b|backdrop-filter/.test(content), `Unexpected backdrop-filter in ${file}`);
    assert.ok(!/@keyframes|\btransition\s*:/.test(content), `Unexpected CSS transition/@keyframes in ${file}`);
    assert.ok(!/\b(setTimeout|setInterval|requestAnimationFrame)\b/.test(content), `Unexpected non-deterministic timer in ${file}`);
  }
});

test('V5 captions auto-hide during Scene 6B Sunrise Horizon CTA', () => {
  const worldSrc = fs.readFileSync(path.join(V5_DIR, 'props/World.tsx'), 'utf8');
  assert.ok(worldSrc.includes('frame >= TIMELINE.s6B.from'), 'Caption overlay must hide on Scene 6B');
});

test('ReelAncR50iV5 is registered at the top of src/Root.tsx above V4', () => {
  const rootSrc = fs.readFileSync(ROOT_FILE, 'utf8');
  const idxV5 = rootSrc.indexOf('ANC_R50I_V5_VIDEO_CONFIG.id');
  const idxV4 = rootSrc.indexOf('ANC_R50I_V4_VIDEO_CONFIG.id');
  assert.ok(idxV5 > 0, 'ReelAncR50iV5 must be registered in Root.tsx');
  assert.ok(idxV4 > idxV5, 'ReelAncR50iV5 must appear above ReelAncR50iV4');
});
