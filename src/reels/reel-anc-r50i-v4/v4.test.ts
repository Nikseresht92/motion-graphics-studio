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
import {
  isV4LightBackdrop,
  projectWorldYToPixel,
  V4_OPTICAL_STAGE,
} from './layoutMath';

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

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

describe('ReelAncR50iV4 Real-3D WebGL Invariants & Bug Regression Suite', () => {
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

  it('enforces 100% deterministic Remotion rendering (zero rAF, timers, THREE.Clock, CSS transitions)', () => {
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

  it('projects 3D wave ribbons, travertine plinth, phone stand, and 6B hero strictly inside unobstructed safe window', () => {
    const { fov, opticalLookY, plinthTopY, scene1WaveY, scene4WaveY, scene5CameraZ, scene6bHeroMinY, scene6bCameraZ } =
      V4_OPTICAL_STAGE;

    // Scene 1 wave ribbon must sit strictly above bottom HUD row (Y < 1210px)
    const s1WavePx = projectWorldYToPixel(scene1WaveY, opticalLookY, 5.5, fov);
    assert.ok(s1WavePx < 1210, `Scene 1 wave ribbon projected to Y=${s1WavePx.toFixed(0)}px (>= 1210px)`);

    // Scene 4A wave ribbon must sit strictly above bottom HUD row (Y < 1210px)
    const s4WavePx = projectWorldYToPixel(scene4WaveY, opticalLookY, 5.25, fov);
    assert.ok(s4WavePx < 1210, `Scene 4A wave ribbon projected to Y=${s4WavePx.toFixed(0)}px (>= 1210px)`);

    // Scene 5 plinth top & pull-out phone stand must sit strictly above bottom HUD row (Y < 1210px)
    const plinthPx = projectWorldYToPixel(plinthTopY, opticalLookY, scene5CameraZ, fov);
    assert.ok(plinthPx < 1210, `Scene 5 plinth projected to Y=${plinthPx.toFixed(0)}px (>= 1210px)`);

    // Scene 6B hero earbud must remain cleanly ABOVE the CTA card (Y < 760px)
    const s6bHeroPx = projectWorldYToPixel(scene6bHeroMinY, opticalLookY, scene6bCameraZ, fov);
    assert.ok(s6bHeroPx < 760, `Scene 6B hero earbud projected to Y=${s6bHeroPx.toFixed(0)}px (>= 760px)`);
  });

  it('releases probe WebGL context cleanly, guards mount with native div ref, and aligns HUD contrast crossovers', () => {
    const directorSrc = fs.readFileSync(path.join(V4_DIR, 'three/Anc3DDirector.ts'), 'utf8');
    assert.match(directorSrc, /WEBGL_lose_context/);
    assert.match(directorSrc, /loseContext\(\)/);

    const canvasSrc = fs.readFileSync(path.join(V4_DIR, 'three/Anc3DCanvas.tsx'), 'utf8');
    assert.match(canvasSrc, /<div[\s\S]*ref=\{mountRef\}/);
    assert.match(canvasSrc, /try\s*\{/);

    // Contrast alignment checks: dark at f=1019..1023, light at f=1024..1253, dark at f=1255+
    assert.equal(isV4LightBackdrop(1020), false);
    assert.equal(isV4LightBackdrop(1024), true);
    assert.equal(isV4LightBackdrop(1253), true);
    assert.equal(isV4LightBackdrop(1255), false);
    assert.equal(isV4LightBackdrop(923), true);
    assert.equal(isV4LightBackdrop(925), false);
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
