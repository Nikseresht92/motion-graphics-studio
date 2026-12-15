import * as THREE from 'three';

export interface AncTextureSuite {
  glowSpriteMap: THREE.CanvasTexture;
  realisticEarbudPlate: THREE.CanvasTexture;
  caseWordmark: THREE.CanvasTexture;
  dspCircuit: THREE.CanvasTexture;
  travertinePlinth: THREE.CanvasTexture;
  baseplateFloor: THREE.CanvasTexture;
  priceMonolith: THREE.CanvasTexture;
  studioHalo: THREE.CanvasTexture;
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
 * Generates only the active, luxury industrial PBR & dynamic OLED CanvasTextures
 * used across Scenes 1..6 (zero dead/unused GPU textures, zero Roblox artifacts).
 */
export const createAncTextureSuite = (renderer: THREE.WebGLRenderer): AncTextureSuite => {
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

  // 1. Soft Radial Additive Glow Sprite (for LEDs, photon trails, subtle backlight)
  const [glowCanvas, glowCtx] = makeCanvas(128, 128);
  const glowGrad = glowCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  glowGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glowGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.55)');
  glowGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0.14)');
  glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  glowCtx.fillStyle = glowGrad;
  glowCtx.fillRect(0, 0, 128, 128);
  const glowSpriteMap = configureTexture(glowCanvas, true, anisotropy);

  // 2. Satin-Anodized Obsidian Earbud Stem Plate (subtle brushed finish + Soundcore mark)
  const [rStemCanvas, rStemCtx] = makeCanvas(128, 256);
  const stemGrad = rStemCtx.createLinearGradient(0, 0, 128, 0);
  stemGrad.addColorStop(0, '#101622');
  stemGrad.addColorStop(0.5, '#1B2536');
  stemGrad.addColorStop(1, '#0D131E');
  rStemCtx.fillStyle = stemGrad;
  rStemCtx.fillRect(0, 0, 128, 256);
  rStemCtx.fillStyle = 'rgba(226, 232, 240, 0.12)';
  rStemCtx.fillRect(22, 0, 3, 256);
  rStemCtx.fillStyle = 'rgba(241, 245, 249, 0.82)';
  rStemCtx.font = '700 40px system-ui, -apple-system, sans-serif';
  rStemCtx.textAlign = 'center';
  rStemCtx.textBaseline = 'middle';
  rStemCtx.fillText('d', 64, 124);
  rStemCtx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  rStemCtx.font = '600 12px monospace';
  rStemCtx.fillText('R50i NC', 64, 174);
  const realisticEarbudPlate = configureTexture(rStemCanvas, true, anisotropy);

  // 3. Luxury Laser-Etched Satin Wordmark for Charging Case Lid (Zero Neon Border!)
  const [wordCanvas, wordCtx] = makeCanvas(512, 256);
  const wordGrad = wordCtx.createLinearGradient(0, 0, 512, 256);
  wordGrad.addColorStop(0, '#0F1624');
  wordGrad.addColorStop(0.5, '#161F30');
  wordGrad.addColorStop(1, '#0C121D');
  wordCtx.fillStyle = wordGrad;
  wordCtx.fillRect(0, 0, 512, 256);

  // Delicate satin anodized sheen
  wordCtx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  wordCtx.fillRect(0, 0, 512, 120);

  wordCtx.textAlign = 'center';
  wordCtx.textBaseline = 'middle';
  wordCtx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  wordCtx.font = '600 50px system-ui, -apple-system, sans-serif';
  wordCtx.fillText('soundcore', 256, 114);

  wordCtx.fillStyle = 'rgba(148, 163, 184, 0.56)';
  wordCtx.font = '600 18px system-ui, -apple-system, sans-serif';
  wordCtx.fillText('BY ANKER  ·  R50i NC', 256, 166);
  const caseWordmark = configureTexture(wordCanvas, true, anisotropy);

  // 4. Precision Etched Silicon DSP Wafer Micro-Circuit Texture
  const [dspCanvas, dspCtx] = makeCanvas(512, 512);
  dspCtx.fillStyle = '#070B13';
  dspCtx.fillRect(0, 0, 512, 512);
  dspCtx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
  dspCtx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 24) {
    dspCtx.beginPath();
    dspCtx.moveTo(i, 0);
    dspCtx.lineTo(i, 512);
    dspCtx.stroke();
    dspCtx.beginPath();
    dspCtx.moveTo(0, i);
    dspCtx.lineTo(512, i);
    dspCtx.stroke();
  }
  const traces: [number, number, number, number, string][] = [
    [20, 96, 176, 96, 'rgba(16, 217, 148, 0.55)'],
    [176, 96, 224, 144, 'rgba(16, 217, 148, 0.55)'],
    [20, 416, 168, 416, 'rgba(212, 175, 55, 0.52)'],
    [168, 416, 216, 368, 'rgba(212, 175, 55, 0.52)'],
    [492, 128, 336, 128, 'rgba(56, 189, 248, 0.48)'],
    [336, 128, 288, 176, 'rgba(56, 189, 248, 0.48)'],
    [492, 384, 336, 384, 'rgba(16, 217, 148, 0.55)'],
    [336, 384, 288, 336, 'rgba(16, 217, 148, 0.55)'],
    [16, 256, 184, 256, 'rgba(232, 66, 82, 0.68)'],
    [328, 256, 496, 256, 'rgba(16, 217, 148, 0.72)'],
  ];
  for (const [x0, y0, x1, y1, col] of traces) {
    dspCtx.strokeStyle = col;
    dspCtx.lineWidth = 2.5;
    dspCtx.lineCap = 'round';
    dspCtx.beginPath();
    dspCtx.moveTo(x0, y0);
    dspCtx.lineTo(x1, y1);
    dspCtx.stroke();
  }
  // Etched QFN Silicon Die Package Markings
  dspCtx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
  dspCtx.lineWidth = 2;
  dspCtx.strokeRect(184, 184, 144, 144);
  dspCtx.fillStyle = 'rgba(226, 232, 240, 0.65)';
  dspCtx.font = '700 20px monospace';
  dspCtx.textAlign = 'center';
  dspCtx.textBaseline = 'middle';
  dspCtx.fillText('ANC DSP', 256, 244);
  dspCtx.fillStyle = 'rgba(16, 217, 148, 0.75)';
  dspCtx.font = '600 13px monospace';
  dspCtx.fillText('180° PHASE', 256, 274);
  const dspCircuit = configureTexture(dspCanvas, true, anisotropy);

  // 5. Architectural Italian Travertine Limestone Plinth Texture
  const [travCanvas, travCtx] = makeCanvas(512, 512);
  const travGrad = travCtx.createLinearGradient(0, 0, 512, 512);
  travGrad.addColorStop(0, '#F1EDE6');
  travGrad.addColorStop(0.5, '#E8E2D7');
  travGrad.addColorStop(1, '#DED7CA');
  travCtx.fillStyle = travGrad;
  travCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * 512 + Math.sin(i * 2.1) * 8;
    travCtx.strokeStyle = i % 3 === 0 ? 'rgba(168, 156, 138, 0.22)' : 'rgba(255, 252, 246, 0.34)';
    travCtx.lineWidth = 1.5 + (i % 4) * 0.9;
    travCtx.beginPath();
    travCtx.moveTo(0, y);
    travCtx.bezierCurveTo(
      160,
      y + Math.sin(i) * 14,
      340,
      y - Math.cos(i) * 12,
      512,
      y + Math.sin(i * 1.4) * 6
    );
    travCtx.stroke();
  }
  for (let i = 0; i < 550; i++) {
    const px = (i * 73.13) % 512;
    const py = (i * 191.7) % 512;
    travCtx.fillStyle = i % 2 === 0 ? 'rgba(120, 110, 96, 0.07)' : 'rgba(255, 255, 255, 0.14)';
    travCtx.fillRect(px, py, 2.5, 1.5);
  }
  const travertinePlinth = configureTexture(travCanvas, true, anisotropy, 1, 1);

  // 6. Matte Warm Architectural Limestone Studio Floor Texture
  const [baseCanvas, baseCtx] = makeCanvas(512, 512);
  baseCtx.fillStyle = '#ECE7DF';
  baseCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 360; i++) {
    const px = (i * 97.3) % 512;
    const py = (i * 151.7) % 512;
    baseCtx.fillStyle = i % 2 === 0 ? 'rgba(148, 138, 124, 0.05)' : 'rgba(255, 255, 255, 0.12)';
    baseCtx.fillRect(px, py, 3, 2);
  }
  const baseplateFloor = configureTexture(baseCanvas, true, anisotropy, 6, 6);

  // 7. Luxury Dark-Graphite Obsidian Price Monolith Texture (+18M TOMAN)
  const [monoCanvas, monoCtx] = makeCanvas(512, 512);
  const monoBg = monoCtx.createLinearGradient(0, 0, 0, 512);
  monoBg.addColorStop(0, '#121722');
  monoBg.addColorStop(0.5, '#090D15');
  monoBg.addColorStop(1, '#171018');
  monoCtx.fillStyle = monoBg;
  monoCtx.fillRect(0, 0, 512, 512);

  monoCtx.strokeStyle = 'rgba(232, 66, 82, 0.36)';
  monoCtx.lineWidth = 3;
  monoCtx.strokeRect(22, 22, 468, 468);

  monoCtx.textAlign = 'center';
  monoCtx.textBaseline = 'middle';
  monoCtx.fillStyle = 'rgba(148, 163, 184, 0.78)';
  monoCtx.font = '600 22px system-ui, sans-serif';
  monoCtx.fillText('FLAGSHIP PRICING', 256, 114);

  monoCtx.fillStyle = '#F8FAFC';
  monoCtx.font = '900 112px system-ui, sans-serif';
  monoCtx.fillText('+18M', 256, 248);

  monoCtx.fillStyle = '#E84252';
  monoCtx.font = '700 32px system-ui, sans-serif';
  monoCtx.fillText('TOMAN', 256, 344);

  monoCtx.strokeStyle = 'rgba(232, 66, 82, 0.22)';
  monoCtx.lineWidth = 1.5;
  monoCtx.beginPath();
  monoCtx.moveTo(256, 22);
  monoCtx.lineTo(256, 490);
  monoCtx.moveTo(22, 178);
  monoCtx.lineTo(490, 178);
  monoCtx.moveTo(22, 336);
  monoCtx.lineTo(490, 336);
  monoCtx.stroke();
  const priceMonolith = configureTexture(monoCanvas, true, anisotropy);

  // 8. Soft Radial Studio Backlight Halo
  const [haloCanvas, haloCtx] = makeCanvas(512, 512);
  haloCtx.clearRect(0, 0, 512, 512);
  const haloGrad = haloCtx.createRadialGradient(256, 256, 16, 256, 256, 250);
  haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  haloGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.34)');
  haloGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.08)');
  haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  haloCtx.fillStyle = haloGrad;
  haloCtx.fillRect(0, 0, 512, 512);
  const studioHalo = configureTexture(haloCanvas, true, anisotropy);

  // 9. Precision Laser X-Ray Scan Sheet
  const [xrayCanvas, xrayCtx] = makeCanvas(256, 256);
  xrayCtx.clearRect(0, 0, 256, 256);
  const xrayGrad = xrayCtx.createLinearGradient(0, 0, 0, 256);
  xrayGrad.addColorStop(0, 'rgba(16, 217, 148, 0.0)');
  xrayGrad.addColorStop(0.46, 'rgba(56, 189, 248, 0.20)');
  xrayGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.94)');
  xrayGrad.addColorStop(0.54, 'rgba(56, 189, 248, 0.20)');
  xrayGrad.addColorStop(1, 'rgba(16, 217, 148, 0.0)');
  xrayCtx.fillStyle = xrayGrad;
  xrayCtx.fillRect(0, 0, 256, 256);
  const xrayGrid = configureTexture(xrayCanvas, true, anisotropy);

  // 10. Widescreen Atmospheric Cinema Film Frame for Built-In Phone Stand (5C)
  const [cinemaCanvas, cinemaCtx] = makeCanvas(512, 288);
  const cinemaScreen = configureTexture(cinemaCanvas, true, anisotropy);
  let lastCinemaFrame = -1;

  const updateCinemaScreen = (frame: number) => {
    if (frame === lastCinemaFrame) return;
    lastCinemaFrame = frame;
    const t = frame * 0.04;

    const sky = cinemaCtx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#0B132B');
    sky.addColorStop(0.48, '#2B2D5C');
    sky.addColorStop(0.82, '#C86D51');
    sky.addColorStop(1, '#F6BD60');
    cinemaCtx.fillStyle = sky;
    cinemaCtx.fillRect(0, 0, 512, 288);

    const sunX = 330 + Math.sin(t * 0.35) * 28;
    const sunGrad = cinemaCtx.createRadialGradient(sunX, 148, 8, sunX, 148, 92);
    sunGrad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(251, 191, 36, 0.45)');
    sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    cinemaCtx.fillStyle = sunGrad;
    cinemaCtx.fillRect(0, 0, 512, 240);

    cinemaCtx.fillStyle = '#1B223C';
    cinemaCtx.beginPath();
    cinemaCtx.moveTo(0, 220);
    cinemaCtx.lineTo(95, 132);
    cinemaCtx.lineTo(192, 172);
    cinemaCtx.lineTo(306, 118);
    cinemaCtx.lineTo(428, 166);
    cinemaCtx.lineTo(512, 138);
    cinemaCtx.lineTo(512, 250);
    cinemaCtx.lineTo(0, 250);
    cinemaCtx.closePath();
    cinemaCtx.fill();

    cinemaCtx.fillStyle = '#0D1321';
    cinemaCtx.beginPath();
    cinemaCtx.moveTo(0, 236);
    cinemaCtx.lineTo(140, 176);
    cinemaCtx.lineTo(252, 206);
    cinemaCtx.lineTo(392, 168);
    cinemaCtx.lineTo(512, 202);
    cinemaCtx.lineTo(512, 288);
    cinemaCtx.lineTo(0, 288);
    cinemaCtx.closePath();
    cinemaCtx.fill();

    cinemaCtx.fillStyle = '#05070C';
    cinemaCtx.fillRect(0, 0, 512, 20);
    cinemaCtx.fillRect(0, 254, 512, 34);

    cinemaCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    cinemaCtx.fillRect(28, 269, 456, 4);
    const prog = Math.max(0.15, Math.min(0.95, ((frame - 1170 + 90) % 90) / 90));
    cinemaCtx.fillStyle = '#10D994';
    cinemaCtx.fillRect(28, 269, 456 * prog, 4);

    cinemaScreen.needsUpdate = true;
  };
  updateCinemaScreen(1200);

  // 11. Sleek Minimalist OLED Soundcore Verification App Screen (6A)
  const [appCanvas, appCtx] = makeCanvas(384, 720);
  const soundcoreApp = configureTexture(appCanvas, true, anisotropy);
  let lastAppKey = '';

  const updateSoundcoreApp = (frame: number, verifiedProgress: number) => {
    const key = `${Math.floor(frame / 2)}_${Math.round(verifiedProgress * 20)}`;
    if (key === lastAppKey) return;
    lastAppKey = key;

    const bg = appCtx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, '#060A13');
    bg.addColorStop(1, '#0C1422');
    appCtx.fillStyle = bg;
    appCtx.fillRect(0, 0, 384, 720);

    const topGlow = appCtx.createRadialGradient(192, 110, 10, 192, 110, 200);
    topGlow.addColorStop(
      0,
      verifiedProgress > 0.4 ? 'rgba(16, 217, 148, 0.20)' : 'rgba(56, 189, 248, 0.16)'
    );
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    appCtx.fillStyle = topGlow;
    appCtx.fillRect(0, 0, 384, 340);

    appCtx.textAlign = 'center';
    appCtx.fillStyle = '#94A3B8';
    appCtx.font = '600 16px system-ui, sans-serif';
    appCtx.fillText('SOUNDCORE', 192, 62);

    appCtx.fillStyle = '#F8FAFC';
    appCtx.font = '800 32px system-ui, sans-serif';
    appCtx.fillText('R50i NC', 192, 102);

    const isVerified = verifiedProgress > 0.4;
    appCtx.fillStyle = isVerified ? 'rgba(16, 217, 148, 0.15)' : 'rgba(56, 189, 248, 0.14)';
    appCtx.beginPath();
    appCtx.roundRect(56, 132, 272, 46, 23);
    appCtx.fill();
    appCtx.strokeStyle = isVerified ? '#10D994' : '#38BDF8';
    appCtx.lineWidth = 2;
    appCtx.stroke();

    appCtx.fillStyle = isVerified ? '#6EE7B7' : '#BAE6FD';
    appCtx.font = '700 18px system-ui, sans-serif';
    appCtx.fillText(isVerified ? '✓ ORIGINAL VERIFIED' : 'CONNECTING...', 192, 161);

    const cx = 192;
    const cy = 328;
    appCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    appCtx.lineWidth = 9;
    appCtx.beginPath();
    appCtx.arc(cx, cy, 94, 0, Math.PI * 2);
    appCtx.stroke();

    appCtx.strokeStyle = '#10D994';
    appCtx.lineWidth = 9;
    appCtx.lineCap = 'round';
    appCtx.beginPath();
    appCtx.arc(cx, cy, 94, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.72);
    appCtx.stroke();

    appCtx.fillStyle = '#FFFFFF';
    appCtx.font = '800 44px system-ui, sans-serif';
    appCtx.fillText('−42 dB', cx, cy + 6);
    appCtx.fillStyle = '#34D399';
    appCtx.font = '700 15px system-ui, sans-serif';
    appCtx.fillText('ADAPTIVE ANC', cx, cy + 40);

    for (let i = 0; i < 12; i++) {
      const bx = 48 + i * 25;
      const bh = 14 + Math.abs(Math.sin(frame * 0.14 + i * 0.65)) * 42;
      appCtx.fillStyle = i % 2 === 0 ? 'rgba(16, 217, 148, 0.72)' : 'rgba(56, 189, 248, 0.58)';
      appCtx.beginPath();
      appCtx.roundRect(bx, 536 - bh, 11, bh, 5.5);
      appCtx.fill();
    }

    const labels = ['L 100%', 'CASE 100%', 'R 100%'];
    for (let i = 0; i < 3; i++) {
      const x = 28 + i * 112;
      appCtx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      appCtx.beginPath();
      appCtx.roundRect(x, 594, 102, 54, 12);
      appCtx.fill();
      appCtx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      appCtx.lineWidth = 1.5;
      appCtx.stroke();
      appCtx.fillStyle = '#E2E8F0';
      appCtx.font = '700 15px system-ui, sans-serif';
      appCtx.fillText(labels[i], x + 51, 626);
    }

    soundcoreApp.needsUpdate = true;
  };
  updateSoundcoreApp(1350, 1);

  return {
    glowSpriteMap,
    realisticEarbudPlate,
    caseWordmark,
    dspCircuit,
    travertinePlinth,
    baseplateFloor,
    priceMonolith,
    studioHalo,
    xrayGrid,
    cinemaScreen,
    soundcoreApp,
    updateCinemaScreen,
    updateSoundcoreApp,
    dispose: () => {
      glowSpriteMap.dispose();
      realisticEarbudPlate.dispose();
      caseWordmark.dispose();
      dspCircuit.dispose();
      travertinePlinth.dispose();
      baseplateFloor.dispose();
      priceMonolith.dispose();
      studioHalo.dispose();
      xrayGrid.dispose();
      cinemaScreen.dispose();
      soundcoreApp.dispose();
    },
  };
};
