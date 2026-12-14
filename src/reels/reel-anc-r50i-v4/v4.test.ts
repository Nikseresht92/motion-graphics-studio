import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  KEY_FRAMES,
  NARRATION_CAPTION_BEATS,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
} from '../reel-anc-r50i/cues';

const V4_DIR = path.resolve(process.cwd(), 'src/reels/reel-anc-r50i-v4');
const ROOT_FILE = path.resolve(process.cwd(), 'src/Root.tsx');

const collectFiles = (dir: string): string[] => {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      if (!entry.name.endsWith('.test.ts')) {
        out.push(full);
      }
    }
  }
  return out;
};

describe('ReelAncR50iV4 Real-3D WebGL Invariants', () => {
  const files = collectFiles(V4_DIR);

  it('locks exact 1500f 50s timeline and 19 narration caption beats', () => {
    assert.equal(TOTAL_DURATION_FRAMES, 1500);
    assert.equal(TIMELINE.scene1.from, 0);
    assert.equal(TIMELINE.scene6.end, 1500);
    assert.equal(NARRATION_CAPTION_BEATS.length, 19);
    assert.equal(KEY_FRAMES.s1Collide, 132);
    assert.equal(KEY_FRAMES.s2CancelComplete, 375);
    assert.equal(KEY_FRAMES.s3CounterLock, 480);
    assert.equal(KEY_FRAMES.s4TouchRipple, 860);
    assert.equal(KEY_FRAMES.s5ProductReveal, 1015);
    assert.equal(KEY_FRAMES.s6PhoneSlide, 1320);
  });

  it('uses standard voiceover.wav import and dead-silence BGM vacuum drops', () => {
    const timingsSource = fs.readFileSync(path.join(V4_DIR, 'timings.ts'), 'utf8');
    assert.match(timingsSource, /import voiceover from '\.\/voiceover\.wav';/);
    assert.match(timingsSource, /level:\s*0,\s*rampFrames:\s*2/);
    assert.match(timingsSource, /right:\s*152/);
  });

  it('contains zero external photo/video/raster imports or <Img> tags', () => {
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(content, /<Img\b/, `Found <Img> in ${file}`);
      assert.doesNotMatch(content, /\.(png|jpe?g|webp|mp4|webm|gif)['"]/i, `Found external media in ${file}`);
      assert.doesNotMatch(content, /staticFile\(/, `Found staticFile() in ${file}`);
    }
  });

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  it('enforces 100% deterministic Remotion rendering (zero requestAnimationFrame, setTimeout, THREE.Clock, CSS transitions)', () => {
    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, 'utf8'));
      assert.doesNotMatch(content, /\brequestAnimationFrame\b/, `Found rAF in ${file}`);
      assert.doesNotMatch(content, /\bsetTimeout\b/, `Found setTimeout in ${file}`);
      assert.doesNotMatch(content, /\bsetInterval\b/, `Found setInterval in ${file}`);
      assert.doesNotMatch(content, /new\s+THREE\.Clock\b/, `Found THREE.Clock in ${file}`);
      assert.doesNotMatch(content, /@keyframes\b/, `Found @keyframes in ${file}`);
      assert.doesNotMatch(content, /transition\s*:/, `Found CSS transition in ${file}`);
    }
  });

  it('avoids backdrop-filter over WebGL canvas and hides subtitles cleanly in Scene 6B CTA', () => {
    for (const file of files) {
      const content = stripComments(fs.readFileSync(file, 'utf8'));
      assert.doesNotMatch(content, /backdropFilter|backdrop-filter/i, `Found backdrop-filter in ${file}`);
    }
    const subSource = fs.readFileSync(path.join(V4_DIR, 'components/AncV4SubtitleBar.tsx'), 'utf8');
    assert.match(subSource, /frame\s*>=\s*TIMELINE\.s6B\.from/);
  });

  it('registers ReelAncR50iV4 as the top default composition in src/Root.tsx without removing V3/V2/V1', () => {
    const rootSource = fs.readFileSync(ROOT_FILE, 'utf8');
    assert.match(rootSource, /ReelAncR50iV4/);
    assert.match(rootSource, /ANC_R50I_V4_VIDEO_CONFIG/);
    assert.match(rootSource, /ReelAncR50iV3/);
    assert.match(rootSource, /ReelAncR50iV2/);
    assert.match(rootSource, /ReelAncR50i\b/);

    const idxV4 = rootSource.indexOf('ANC_R50I_V4_VIDEO_CONFIG.id');
    const idxV3 = rootSource.indexOf('ANC_R50I_V3_VIDEO_CONFIG.id');
    assert.ok(idxV4 > 0 && idxV3 > idxV4, 'ReelAncR50iV4 should appear above ReelAncR50iV3 in src/Root.tsx');
  });
});
