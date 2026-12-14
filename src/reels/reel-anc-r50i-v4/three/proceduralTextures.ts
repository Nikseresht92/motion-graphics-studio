import * as THREE from 'three';

export interface AncTextureSuite {
  matteBump: THREE.CanvasTexture;
  caseWordmark: THREE.CanvasTexture;
  dspCircuit: THREE.CanvasTexture;
  travertinePlinth: THREE.CanvasTexture;
  xrayGrid: THREE.CanvasTexture;
  cinemaScreen: THREE.CanvasTexture;
  soundcoreApp: THREE.CanvasTexture;
  updateCinemaScreen: (frame: number) => void;
  updateSoundcoreApp: (frame: number, verifiedProgress: number) => void;
  dispose: () => void;
}

const makeCanvas = (width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to create 2D canvas context for procedural texture');
  }
  return [canvas, ctx];
};

const configureTexture = (
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
};

/**
 * Deterministic pseudo-random generator (Mulberry32) so textures are 100% reproducible across frames/renders.
 */
const seededRand = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const createAncTextureSuite = (renderer: THREE.WebGLRenderer): AncTextureSuite => {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // 1. Matte polycarbonate micro-grain bump texture
  const [matteCanvas, matteCtx] = makeCanvas(256, 256);
  const randMatte = seededRand(4207);
  const imgData = matteCtx.createImageData(256, 256);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = 112 + Math.floor(randMatte() * 34);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  matteCtx.putImageData(imgData, 0, 0);
  const matteBump = configureTexture(matteCanvas, false, anisotropy, 3, 3);

  // 2. Brushed Soundcore wordmark plate on obsidian pebble surface
  const [wordCanvas, wordCtx] = makeCanvas(512, 256);
  wordCtx.fillStyle = '#141821';
  wordCtx.fillRect(0, 0, 512, 256);
  const gradWord = wordCtx.createLinearGradient(0, 0, 512, 256);
  gradWord.addColorStop(0, 'rgba(255,255,255,0.06)');
  gradWord.addColorStop(0.5, 'rgba(255,255,255,0.0)');
  gradWord.addColorStop(1, 'rgba(255,255,255,0.04)');
  wordCtx.fillStyle = gradWord;
  wordCtx.fillRect(0, 0, 512, 256);

  // Subtle recessed soundcore icon + wordmark
  wordCtx.textAlign = 'center';
  wordCtx.textBaseline = 'middle';
  wordCtx.fillStyle = '#B8C4D8';
  wordCtx.font = '700 50px system-ui, -apple-system, sans-serif';
  wordCtx.fillText('soundcore', 256, 118);

  wordCtx.fillStyle = '#6E7A90';
  wordCtx.font = '600 22px system-ui, -apple-system, sans-serif';
  wordCtx.fillText('BY ANKER  •  R50i NC', 256, 168);
  const caseWordmark = configureTexture(wordCanvas, true, anisotropy);

  // 3. Microscopic DSP Silicon PCB Circuit Texture (Gold & Emerald traces on Deep Silicon)
  const [dspCanvas, dspCtx] = makeCanvas(512, 512);
  dspCtx.fillStyle = '#070D14';
  dspCtx.fillRect(0, 0, 512, 512);

  // Subtle silicon wafer grid
  dspCtx.strokeStyle = 'rgba(16, 232, 159, 0.08)';
  dspCtx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    dspCtx.beginPath();
    dspCtx.moveTo(i, 0);
    dspCtx.lineTo(i, 512);
    dspCtx.stroke();
    dspCtx.beginPath();
    dspCtx.moveTo(0, i);
    dspCtx.lineTo(512, i);
    dspCtx.stroke();
  }

  // Radiating copper/gold bus traces from center die
  const randDsp = seededRand(9011);
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const isEmerald = i % 3 === 0;
    dspCtx.strokeStyle = isEmerald ? 'rgba(16, 232, 159, 0.45)' : 'rgba(231, 185, 90, 0.42)';
    dspCtx.lineWidth = isEmerald ? 2.5 : 1.8;
    const r0 = 76;
    const rMid = 132 + randDsp() * 54;
    const rEnd = 248;
    const x0 = 256 + Math.cos(angle) * r0;
    const y0 = 256 + Math.sin(angle) * r0;
    const x1 = 256 + Math.cos(angle) * rMid;
    const y1 = 256 + Math.sin(angle) * rMid;
    const bend = angle + (i % 2 === 0 ? 0.14 : -0.14);
    const x2 = 256 + Math.cos(bend) * rEnd;
    const y2 = 256 + Math.sin(bend) * rEnd;

    dspCtx.beginPath();
    dspCtx.moveTo(x0, y0);
    dspCtx.lineTo(x1, y1);
    dspCtx.lineTo(x2, y2);
    dspCtx.stroke();

    // Via pad
    dspCtx.fillStyle = isEmerald ? '#10E89F' : '#E7B95A';
    dspCtx.beginPath();
    dspCtx.arc(x1, y1, 3.2, 0, Math.PI * 2);
    dspCtx.fill();
  }
  const dspCircuit = configureTexture(dspCanvas, true, anisotropy);

  // 4. Warm architectural travertine studio plinth texture
  const [travCanvas, travCtx] = makeCanvas(512, 512);
  travCtx.fillStyle = '#E8E0D2';
  travCtx.fillRect(0, 0, 512, 512);
  const randTrav = seededRand(1337);
  for (let i = 0; i < 220; i++) {
    const y = randTrav() * 512;
    const h = 1.5 + randTrav() * 6;
    const alpha = 0.03 + randTrav() * 0.06;
    travCtx.fillStyle = i % 2 === 0 ? `rgba(145, 130, 110, ${alpha})` : `rgba(255, 252, 245, ${alpha})`;
    travCtx.fillRect(0, y, 512, h);
  }
  for (let i = 0; i < 500; i++) {
    const x = randTrav() * 512;
    const y = randTrav() * 512;
    const r = 0.6 + randTrav() * 2.2;
    travCtx.fillStyle = 'rgba(120, 108, 92, 0.08)';
    travCtx.beginPath();
    travCtx.arc(x, y, r, 0, Math.PI * 2);
    travCtx.fill();
  }
  const travertinePlinth = configureTexture(travCanvas, true, anisotropy);

  // 5. Cobalt X-Ray Scanner Plane Grid Texture
  const [xrayCanvas, xrayCtx] = makeCanvas(256, 256);
  xrayCtx.clearRect(0, 0, 256, 256);
  const xrayGrad = xrayCtx.createLinearGradient(0, 0, 0, 256);
  xrayGrad.addColorStop(0, 'rgba(46, 123, 255, 0.04)');
  xrayGrad.addColorStop(0.5, 'rgba(96, 165, 250, 0.42)');
  xrayGrad.addColorStop(1, 'rgba(46, 123, 255, 0.04)');
  xrayCtx.fillStyle = xrayGrad;
  xrayCtx.fillRect(0, 0, 256, 256);
  xrayCtx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  xrayCtx.lineWidth = 1.5;
  for (let y = 16; y < 256; y += 24) {
    xrayCtx.beginPath();
    xrayCtx.moveTo(0, y);
    xrayCtx.lineTo(256, y);
    xrayCtx.stroke();
  }
  xrayCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  xrayCtx.lineWidth = 3;
  xrayCtx.beginPath();
  xrayCtx.moveTo(0, 128);
  xrayCtx.lineTo(256, 128);
  xrayCtx.stroke();
  const xrayGrid = configureTexture(xrayCanvas, true, anisotropy);

  // 6. Dynamic Smartphone Cinema Screen Texture (Landscape Sunset Cinema Film for 5C)
  const [cinemaCanvas, cinemaCtx] = makeCanvas(512, 288);
  const cinemaScreen = configureTexture(cinemaCanvas, true, anisotropy);
  let lastCinemaFrame = -1;

  const updateCinemaScreen = (frame: number) => {
    if (frame === lastCinemaFrame) return;
    lastCinemaFrame = frame;
    const t = frame * 0.04;

    // Cinematic twilight sky gradient
    const sky = cinemaCtx.createLinearGradient(0, 0, 0, 288);
    sky.addColorStop(0, '#141B38');
    sky.addColorStop(0.45, '#7C2D52');
    sky.addColorStop(0.75, '#EB6B44');
    sky.addColorStop(1, '#191224');
    cinemaCtx.fillStyle = sky;
    cinemaCtx.fillRect(0, 0, 512, 288);

    // Setting cinema sun
    const sunX = 256 + Math.sin(t * 0.5) * 32;
    const sunY = 144 + Math.cos(t * 0.35) * 8;
    const sunGlow = cinemaCtx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 90);
    sunGlow.addColorStop(0, '#FFF4C8');
    sunGlow.addColorStop(0.35, 'rgba(255, 174, 82, 0.72)');
    sunGlow.addColorStop(1, 'rgba(235, 107, 68, 0)');
    cinemaCtx.fillStyle = sunGlow;
    cinemaCtx.beginPath();
    cinemaCtx.arc(sunX, sunY, 90, 0, Math.PI * 2);
    cinemaCtx.fill();

    // Parallax mountain silhouettes
    cinemaCtx.fillStyle = '#1B162C';
    cinemaCtx.beginPath();
    cinemaCtx.moveTo(0, 288);
    for (let x = 0; x <= 512; x += 32) {
      const h = 188 + Math.sin(x * 0.018 + t * 0.3) * 24 + Math.cos(x * 0.04) * 10;
      cinemaCtx.lineTo(x, h);
    }
    cinemaCtx.lineTo(512, 288);
    cinemaCtx.closePath();
    cinemaCtx.fill();

    // Widescreen letterbox bars & subtle play progress bar
    cinemaCtx.fillStyle = '#05070B';
    cinemaCtx.fillRect(0, 0, 512, 24);
    cinemaCtx.fillRect(0, 264, 512, 24);

    cinemaCtx.fillStyle = 'rgba(255,255,255,0.22)';
    cinemaCtx.fillRect(28, 273, 456, 4);
    const prog = ((frame - 1170 + 90) % 90) / 90;
    cinemaCtx.fillStyle = '#10E89F';
    cinemaCtx.fillRect(28, 273, 456 * Math.max(0.15, Math.min(0.95, prog)), 4);

    cinemaScreen.needsUpdate = true;
  };
  updateCinemaScreen(1200);

  // 7. Dynamic Smartphone Soundcore App UI Texture (Portrait for 6A Authenticity Proof)
  const [appCanvas, appCtx] = makeCanvas(384, 720);
  const soundcoreApp = configureTexture(appCanvas, true, anisotropy);
  let lastAppKey = '';

  const updateSoundcoreApp = (frame: number, verifiedProgress: number) => {
    const key = `${Math.floor(frame / 2)}_${Math.round(verifiedProgress * 20)}`;
    if (key === lastAppKey) return;
    lastAppKey = key;

    // Deep navy Soundcore app canvas
    const bg = appCtx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, '#0B1222');
    bg.addColorStop(1, '#101B33');
    appCtx.fillStyle = bg;
    appCtx.fillRect(0, 0, 384, 720);

    // Header
    appCtx.fillStyle = '#94A3B8';
    appCtx.font = '600 18px system-ui, sans-serif';
    appCtx.textAlign = 'center';
    appCtx.fillText('SOUNDCORE APP', 192, 54);

    appCtx.fillStyle = '#F8FAFC';
    appCtx.font = '800 32px system-ui, sans-serif';
    appCtx.fillText('R50i NC', 192, 98);

    // Connection / Verified status pill
    const isVerified = verifiedProgress > 0.4;
    appCtx.fillStyle = isVerified ? 'rgba(16, 232, 159, 0.16)' : 'rgba(46, 123, 255, 0.16)';
    appCtx.beginPath();
    appCtx.roundRect(62, 124, 260, 44, 22);
    appCtx.fill();
    appCtx.strokeStyle = isVerified ? '#10E89F' : '#60A5FA';
    appCtx.lineWidth = 2;
    appCtx.stroke();

    appCtx.fillStyle = isVerified ? '#10E89F' : '#93C5FD';
    appCtx.font = '700 19px system-ui, sans-serif';
    appCtx.fillText(isVerified ? '✓ ORIGINAL CONNECTED' : 'PAIRING...', 192, 152);

    // Central ANC −42dB dial ring
    const cx = 192;
    const cy = 300;
    appCtx.strokeStyle = 'rgba(255,255,255,0.1)';
    appCtx.lineWidth = 14;
    appCtx.beginPath();
    appCtx.arc(cx, cy, 88, 0, Math.PI * 2);
    appCtx.stroke();

    appCtx.strokeStyle = '#10E89F';
    appCtx.lineWidth = 14;
    appCtx.lineCap = 'round';
    appCtx.beginPath();
    appCtx.arc(cx, cy, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.35 + 0.65 * verifiedProgress));
    appCtx.stroke();

    appCtx.fillStyle = '#F8FAFC';
    appCtx.font = '800 40px system-ui, sans-serif';
    appCtx.fillText('−42 dB', cx, cy + 4);
    appCtx.fillStyle = '#10E89F';
    appCtx.font = '700 17px system-ui, sans-serif';
    appCtx.fillText('ADAPTIVE ANC', cx, cy + 36);

    // Live EQ bars
    const barCount = 9;
    for (let i = 0; i < barCount; i++) {
      const bx = 56 + i * 32;
      const bh = 24 + Math.abs(Math.sin(frame * 0.14 + i * 0.7)) * 68;
      appCtx.fillStyle = i % 2 === 0 ? '#2E7BFF' : '#10E89F';
      appCtx.beginPath();
      appCtx.roundRect(bx, 540 - bh, 18, bh, 6);
      appCtx.fill();
    }

    // Battery cards L / R / Case
    const labels = ['L 100%', 'CASE 100%', 'R 100%'];
    for (let i = 0; i < 3; i++) {
      const x = 30 + i * 114;
      appCtx.fillStyle = 'rgba(255,255,255,0.06)';
      appCtx.beginPath();
      appCtx.roundRect(x, 588, 100, 64, 14);
      appCtx.fill();
      appCtx.fillStyle = '#E2E8F0';
      appCtx.font = '700 17px system-ui, sans-serif';
      appCtx.fillText(labels[i], x + 50, 626);
    }

    soundcoreApp.needsUpdate = true;
  };
  updateSoundcoreApp(1350, 1);

  return {
    matteBump,
    caseWordmark,
    dspCircuit,
    travertinePlinth,
    xrayGrid,
    cinemaScreen,
    soundcoreApp,
    updateCinemaScreen,
    updateSoundcoreApp,
    dispose: () => {
      matteBump.dispose();
      caseWordmark.dispose();
      dspCircuit.dispose();
      travertinePlinth.dispose();
      xrayGrid.dispose();
      cinemaScreen.dispose();
      soundcoreApp.dispose();
    },
  };
};
