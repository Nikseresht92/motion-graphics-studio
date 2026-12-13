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

const V2_DIR = path.resolve(process.cwd(), 'src/reels/reel-anc-r50i-v2');

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      !entry.name.endsWith('.test.ts')
    ) {
      results.push(fullPath);
    }
  }
  return results;
}

test('ReelAncR50iV2 contains zero photos, zero <Img>, and zero bitmap imports', () => {
  const files = collectTsFiles(V2_DIR);
  assert.ok(files.length >= 10, `Expected at least 10 V2 source files, found ${files.length}`);

  const forbiddenPatterns = [
    /<Img\b/,
    /<img\b/,
    /\.(jpg|jpeg|png|webp|gif)['"]/i,
    /staticFile\([^)]*\.(jpg|jpeg|png|webp|mp4)/i,
  ];

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Forbidden photo/bitmap pattern ${pattern} found in ${path.relative(process.cwd(), filePath)}`
      );
    }
  }
});

test('ReelAncR50iV2 contains zero CSS transitions, @keyframes, or JS timers', () => {
  const files = collectTsFiles(V2_DIR);
  const forbiddenMotionPatterns = [
    /@keyframes/,
    /\btransition\s*:/,
    /\bsetTimeout\s*\(/,
    /\bsetInterval\s*\(/,
  ];

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const pattern of forbiddenMotionPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Forbidden non-Remotion motion pattern ${pattern} found in ${path.relative(process.cwd(), filePath)}`
      );
    }
  }
});

test('ReelAncR50iV2 uses voiceover.wav standard and exact 1500f timeline + captions', () => {
  const timingsSrc = fs.readFileSync(path.join(V2_DIR, 'timings.ts'), 'utf8');
  assert.match(timingsSrc, /import voiceover from '\.\/voiceover\.wav';/);
  assert.match(timingsSrc, /id:\s*'ReelAncR50iV2'/);

  assert.equal(TOTAL_DURATION_FRAMES, 1500);
  assert.equal(NARRATION_END_FRAME, 1470);
  assert.equal(TIMELINE.scene1.from, 0);
  assert.equal(TIMELINE.scene6.end, 1500);

  // Verify contiguous 19-beat Persian narration covering 0..1470
  assert.equal(NARRATION_CAPTION_BEATS.length, 19);
  assert.equal(NARRATION_CAPTION_BEATS[0].start, 0);
  assert.equal(NARRATION_CAPTION_BEATS[NARRATION_CAPTION_BEATS.length - 1].end, 1470);
  for (let i = 1; i < NARRATION_CAPTION_BEATS.length; i++) {
    assert.equal(
      NARRATION_CAPTION_BEATS[i].start,
      NARRATION_CAPTION_BEATS[i - 1].end,
      `Caption gap detected between ${NARRATION_CAPTION_BEATS[i - 1].id} and ${NARRATION_CAPTION_BEATS[i].id}`
    );
  }
});
