import * as THREE from 'three';

export interface VoicePhoneScreenState {
  mode: 'voicenote' | 'wince' | 'boneCut';
  progress: number; // 0..1
  elapsedSec: number;
  totalSec: number;
  bars: number[];
  pulsePhase: number;
  boneLevel: number; // 0..1
}

export interface DynamicVoicePhoneTexture {
  texture: THREE.CanvasTexture;
  update: (state: VoicePhoneScreenState) => void;
  dispose: () => void;
}

export interface DynamicMixerFaceTexture {
  texture: THREE.CanvasTexture;
  update: (boneLevel: number, bassLossDb: number) => void;
  dispose: () => void;
}

export interface VoiceTextureSuite {
  micMeshMap: THREE.CanvasTexture;
  studioGridMap: THREE.CanvasTexture;
  woodTableMap: THREE.CanvasTexture;
  glowSpriteMap: THREE.CanvasTexture;
  phoneScreen: DynamicVoicePhoneTexture;
  mixerFace: DynamicMixerFaceTexture;
  disposeAll: () => void;
}

const createCanvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural texture');
  }
  return [canvas, ctx];
};

const configureTexture = (
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  isColorMap = true
): THREE.CanvasTexture => {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColorMap) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
};

/**
 * Procedural metallic wire-mesh condenser microphone grille texture.
 */
const buildMicMeshTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  const step = 16;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  // Highlight wire intersections
  ctx.fillStyle = '#E2E8F0';
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
};

/**
 * Subtle studio acoustic lab floor grid texture.
 */
const buildStudioGridTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#060B16';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  return tex;
};

/**
 * Warm natural oak cafe table grain texture for Scene 5 conversation outro.
 */
const buildWoodTableTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#5C3A21');
  g.addColorStop(0.5, '#704728');
  g.addColorStop(1, '#4E301B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(38, 22, 11, 0.35)';
  ctx.lineWidth = 3;
  for (let y = 8; y < 512; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(y * 0.1) * 8, 340, y - Math.cos(y * 0.1) * 8, 512, y);
    ctx.stroke();
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

const buildGlowSpriteTexture = (): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.32, 'rgba(255, 255, 255, 0.65)');
  g.addColorStop(0.7, 'rgba(255, 255, 255, 0.14)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

/**
 * Dynamic Smartphone OLED Voice-Note Chat Player Texture.
 */
const createDynamicVoicePhoneTexture = (maxAnisotropy: number): DynamicVoicePhoneTexture => {
  const [canvas, ctx] = createCanvas(384, 768);
  const texture = configureTexture(canvas, maxAnisotropy, true);
  let lastKey = '';

  const update = (state: VoicePhoneScreenState) => {
    const qProg = Math.round(state.progress * 40);
    const qBone = Math.round(state.boneLevel * 20);
    const key = `${state.mode}|${qProg}|${state.elapsedSec}|${state.pulsePhase}|${qBone}`;
    if (key === lastKey) return;
    lastKey = key;

    // Deep OLED midnight chat background
    const bg = ctx.createLinearGradient(0, 0, 0, 768);
    bg.addColorStop(0, state.mode === 'wince' ? '#1E0D16' : '#09111E');
    bg.addColorStop(1, '#050811');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 768);

    // Dynamic Island + Status Bar
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(128, 22, 128, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('21:14', 26, 44);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('94%', 358, 44);

    // Chat Header Bar
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.fillRect(0, 74, 384, 86);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(54, 117, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ME', 54, 125);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Voice Message', 96, 112);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 18px monospace';
    ctx.fillText('48 kHz • MONO AIR', 96, 140);

    // Prominent Voice Note Bubble Card
    const isAlert = state.mode === 'wince' || (state.mode === 'boneCut' && state.boneLevel < 0.5);
    const bubbleStroke = isAlert ? '#EF4444' : '#38BDF8';
    ctx.fillStyle = isAlert ? 'rgba(69, 10, 18, 0.85)' : 'rgba(15, 29, 52, 0.92)';
    ctx.strokeStyle = bubbleStroke;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(24, 210, 336, 210, 28);
    ctx.fill();
    ctx.stroke();

    // Play / Pause Circular Button
    ctx.fillStyle = isAlert ? '#EF4444' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(76, 294, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#060A13';
    // Pause bars (actively playing!)
    ctx.fillRect(65, 278, 8, 32);
    ctx.fillRect(79, 278, 8, 32);

    // Live 24-Bar Waveform inside bubble
    const barCount = Math.min(20, state.bars.length);
    const barStartX = 124;
    const barSpan = 216;
    const step = barSpan / barCount;
    for (let i = 0; i < barCount; i++) {
      const ratio = i / barCount;
      const h = Math.round(14 + state.bars[i] * 72);
      const played = ratio <= state.progress;
      ctx.fillStyle = played
        ? isAlert
          ? '#FCA5A5'
          : '#7DD3FC'
        : 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.roundRect(barStartX + i * step, 294 - h / 2, Math.max(4, step - 4), h, 3);
      ctx.fill();
    }

    // Timecode & Playback Rate
    const secStr = String(state.elapsedSec).padStart(2, '0');
    const totStr = String(state.totalSec).padStart(2, '0');
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '800 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`0:${secStr} / 0:${totStr}`, 124, 386);
    ctx.fillStyle = isAlert ? '#FCA5A5' : '#38BDF8';
    ctx.textAlign = 'right';
    ctx.fillText('1.0x', 338, 386);

    // Lower Acoustic Diagnostic Card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, 464, 336, 214, 24);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    if (state.mode === 'boneCut') {
      const bonePct = Math.round(state.boneLevel * 100);
      ctx.fillStyle = bonePct < 50 ? '#EF4444' : '#F59E0B';
      ctx.font = '900 28px monospace';
      ctx.fillText(`BONE BASS: ${bonePct}%`, 192, 524);

      // Meter bar
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(52, 548, 280, 26, 13);
      ctx.fill();
      if (bonePct > 0) {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.roundRect(52, 548, Math.max(16, Math.round(280 * state.boneLevel)), 26, 13);
        ctx.fill();
      }

      ctx.fillStyle = '#7DD3FC';
      ctx.font = '800 24px monospace';
      ctx.fillText('AIR PATH: 100%', 192, 622);
      ctx.fillStyle = bonePct < 50 ? '#FCA5A5' : '#94A3B8';
      ctx.font = '700 20px monospace';
      ctx.fillText(bonePct < 50 ? 'LOW-END DROP -6.4 dB' : 'DUAL PATH ACTIVE', 192, 656);
    } else {
      ctx.fillStyle = isAlert ? '#FCA5A5' : '#7DD3FC';
      ctx.font = '900 28px monospace';
      ctx.fillText(isAlert ? 'WAIT... MY VOICE?!' : 'PLAYING AUDIO...', 192, 532);

      // Animated audio level bars
      for (let i = 0; i < 9; i++) {
        const lvl = Math.abs(Math.sin(state.pulsePhase * 0.5 + i * 0.7));
        const bh = 18 + Math.round(lvl * 52);
        ctx.fillStyle = isAlert ? '#EF4444' : '#38BDF8';
        ctx.fillRect(72 + i * 28, 646 - bh, 18, bh);
      }
    }

    texture.needsUpdate = true;
  };

  update({
    mode: 'voicenote',
    progress: 0.1,
    elapsedSec: 1,
    totalSec: 14,
    bars: new Array(24).fill(0.5),
    pulsePhase: 0,
    boneLevel: 1,
  });

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
};

/**
 * Dynamic Dual-Channel Acoustic Mixer Faceplate for Scene 4.
 */
const createDynamicMixerFaceTexture = (maxAnisotropy: number): DynamicMixerFaceTexture => {
  const [canvas, ctx] = createCanvas(512, 256);
  const texture = configureTexture(canvas, maxAnisotropy, true);
  let lastKey = '';

  const update = (boneLevel: number, bassLossDb: number) => {
    const qBone = Math.round(boneLevel * 25);
    const key = `${qBone}|${bassLossDb.toFixed(1)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#0A101E';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 248);

    // Header strip
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(16, 16, 480, 50);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '900 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ACOUSTIC PATH MIXER', 32, 49);

    ctx.textAlign = 'right';
    ctx.fillStyle = boneLevel < 0.5 ? '#EF4444' : '#F59E0B';
    ctx.fillText(`${bassLossDb >= 0 ? '+' : ''}${bassLossDb.toFixed(1)} dB`, 480, 49);

    // Air Channel Row
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '800 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('AIR PATH', 32, 122);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(175, 100, 230, 30);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(175, 100, 230, 30);
    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'right';
    ctx.fillText('100%', 480, 122);

    // Bone Channel Row
    const bonePct = Math.round(boneLevel * 100);
    ctx.fillStyle = bonePct < 50 ? '#EF4444' : '#FCD34D';
    ctx.textAlign = 'left';
    ctx.fillText('BONE BASS', 32, 198);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(175, 176, 230, 30);
    if (bonePct > 0) {
      ctx.fillStyle = bonePct < 50 ? '#EF4444' : '#F59E0B';
      ctx.fillRect(175, 176, Math.round(230 * boneLevel), 30);
    }
    ctx.fillStyle = bonePct === 0 ? '#EF4444' : '#FDE68A';
    ctx.textAlign = 'right';
    ctx.fillText(bonePct === 0 ? 'OFF' : `${bonePct}%`, 480, 198);

    texture.needsUpdate = true;
  };

  update(1, 0);
  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
};

export const createVoiceTextureSuite = (maxAnisotropy: number): VoiceTextureSuite => {
  const micMeshMap = buildMicMeshTexture(maxAnisotropy);
  const studioGridMap = buildStudioGridTexture(maxAnisotropy);
  const woodTableMap = buildWoodTableTexture(maxAnisotropy);
  const glowSpriteMap = buildGlowSpriteTexture();
  const phoneScreen = createDynamicVoicePhoneTexture(maxAnisotropy);
  const mixerFace = createDynamicMixerFaceTexture(maxAnisotropy);

  return {
    micMeshMap,
    studioGridMap,
    woodTableMap,
    glowSpriteMap,
    phoneScreen,
    mixerFace,
    disposeAll: () => {
      micMeshMap.dispose();
      studioGridMap.dispose();
      woodTableMap.dispose();
      glowSpriteMap.dispose();
      phoneScreen.dispose();
      mixerFace.dispose();
    },
  };
};
