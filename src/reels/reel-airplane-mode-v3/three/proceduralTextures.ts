import * as THREE from 'three';

export interface PhoneScreenState {
  mode: 'airplaneOff' | 'searching' | 'battery' | 'dead';
  batteryPercent: number;
  txDbm: number;
  pulsePhase: number; // quantized 0..15
  warningText?: string;
}

export interface DynamicPhoneTexture {
  texture: THREE.CanvasTexture;
  update: (state: PhoneScreenState) => void;
  dispose: () => void;
}

export interface DynamicStereoTexture {
  texture: THREE.CanvasTexture;
  update: (buzzIntensity: number, phaseIndex: number) => void;
  dispose: () => void;
}

export interface DynamicAvionicsTexture {
  texture: THREE.CanvasTexture;
  update: (staticLevel: number, isLanding: boolean, phaseIndex: number) => void;
  dispose: () => void;
}

export interface ProceduralTextureSuite {
  fuselageMap: THREE.CanvasTexture;
  runwayMap: THREE.CanvasTexture;
  cityWindowMap: THREE.CanvasTexture;
  earthMap: THREE.CanvasTexture;
  safetyCardMap: THREE.CanvasTexture;
  glowSpriteMap: THREE.CanvasTexture;
  phoneScreen: DynamicPhoneTexture;
  stereoDisplay: DynamicStereoTexture;
  avionicsDisplay: DynamicAvionicsTexture;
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
 * Procedural airliner fuselage livery + cabin windows + subtle riveted panel seams.
 * NOTE: Three.js LatheGeometry maps U (canvas X) around the circumference (0..1)
 * and V (canvas Y) along the length (bottom=tail -> top=nose).
 * After rotateZ(-PI/2): u=0.25 & u=0.75 are the port/starboard sides, u=0.5 is top crown, u=0/1 is belly.
 */
const buildFuselageTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(1024, 1024);

  // Clean pearl-white upper hull + cool metallic-silver belly around circumference (X axis)
  const bellyGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  bellyGrad.addColorStop(0.0, '#94A3B8'); // Belly seam
  bellyGrad.addColorStop(0.18, '#CBD5E1');
  bellyGrad.addColorStop(0.28, '#F8FAFC'); // Side
  bellyGrad.addColorStop(0.5, '#FFFFFF'); // Top crown
  bellyGrad.addColorStop(0.72, '#F8FAFC'); // Opposite side
  bellyGrad.addColorStop(0.82, '#CBD5E1');
  bellyGrad.addColorStop(1.0, '#94A3B8'); // Belly seam
  ctx.fillStyle = bellyGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle horizontal circumferential fuselage frame seams along length (Y axis)
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 64; y < 1024; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Sleek longitudinal airline cheatlines (Navy + Amber + Sky) running nose-to-tail on BOTH sides
  const drawSideLivery = (centerX: number, sign: 1 | -1) => {
    // Cheatline runs vertically along canvas Y (from tail y=860 to nose y=120)
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(centerX - 18, 120, 20, 760);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(centerX + 2, 120, 9, 760);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(centerX + 11, 120, 7, 760);

    // Row of 22 crisp oval passenger cabin windows just above the cheatline (closer to top crown x=512)
    const winX = centerX + sign * 36;
    for (let i = 0; i < 22; i++) {
      const wy = 210 + i * 28;
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(winX - 10, wy - 7, 20, 14, 6);
      ctx.fill();
      ctx.fillStyle = '#0B1526';
      ctx.beginPath();
      ctx.roundRect(winX - 8, wy - 5, 16, 10, 5);
      ctx.fill();
    }

    // Forward & aft passenger doors
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    ctx.strokeRect(winX - 18, 162, 36, 26);
    ctx.strokeRect(winX - 18, 832, 36, 26);
  };

  drawSideLivery(230, 1);
  drawSideLivery(794, -1);

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
};

/**
 * Procedural airport runway asphalt with threshold piano keys, centerline dashes & skid marks.
 */
const buildRunwayTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(512, 1024);

  // Base dark asphalt
  ctx.fillStyle = '#1C222D';
  ctx.fillRect(0, 0, 512, 1024);

  // Deterministic asphalt grain specks (no Math.random so renders are 100% reproducible)
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 3600; i++) {
    const gx = nextRand() * 512;
    const gy = nextRand() * 1024;
    const shade = Math.floor(24 + nextRand() * 30);
    ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx.fillRect(gx, gy, 3, 3);
  }

  // Runway shoulder borders
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 28, 1024);
  ctx.fillRect(484, 0, 28, 1024);

  // Crisp side edge lines
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(42, 0, 10, 1024);
  ctx.fillRect(460, 0, 10, 1024);

  // Threshold piano-key markings
  ctx.fillStyle = '#F8FAFC';
  for (let i = 0; i < 6; i++) {
    const bx = 74 + i * 64;
    ctx.fillRect(bx, 860, 36, 128);
  }

  // Runway designation "29L"
  ctx.save();
  ctx.fillStyle = '#F1F5F9';
  ctx.font = '900 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('29L', 256, 810);
  ctx.restore();

  // Touchdown rubber tire skid streaks
  const skidGrad = ctx.createLinearGradient(0, 280, 0, 720);
  skidGrad.addColorStop(0, 'rgba(6, 9, 15, 0)');
  skidGrad.addColorStop(0.5, 'rgba(6, 9, 15, 0.62)');
  skidGrad.addColorStop(1, 'rgba(6, 9, 15, 0)');
  ctx.fillStyle = skidGrad;
  ctx.fillRect(156, 280, 72, 440);
  ctx.fillRect(284, 280, 72, 440);

  // Centerline dashed white stripes
  ctx.fillStyle = '#F8FAFC';
  for (let y = 32; y < 740; y += 92) {
    ctx.fillRect(247, y, 18, 54);
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
};

/**
 * Procedural architectural glass/concrete skyscraper curtain wall facade.
 */
const buildCityWindowTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#2B3A4E';
  ctx.fillRect(0, 0, 256, 512);

  let seed = 9187;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const cols = 8;
  const rows = 24;
  const cw = 256 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Structural spandrel floor slab
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, r * rh, 256, 4);
    for (let c = 0; c < cols; c++) {
      const rnd = nextRand();
      if (rnd > 0.78) {
        ctx.fillStyle = '#FDE68A'; // Warm sunlit reflection / lit office
      } else if (rnd > 0.45) {
        ctx.fillStyle = '#60A5FA'; // Sky-reflective glazing
      } else {
        ctx.fillStyle = '#334155'; // Shaded glass
      }
      ctx.fillRect(c * cw + 4, r * rh + 6, cw - 8, rh - 9);
    }
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

/**
 * Procedural Earth stratosphere texture (deep sapphire ocean, subtle continents & swirling clouds).
 */
const buildEarthTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(1024, 512);

  // Rich orbital ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#0B2447');
  ocean.addColorStop(0.25, '#0F3D75');
  ocean.addColorStop(0.55, '#15549A');
  ocean.addColorStop(0.85, '#0D3466');
  ocean.addColorStop(1, '#081D3B');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Stylized realistic continental landmasses (earthy ochre/emerald/sand tones)
  const landmasses = [
    { cx: 220, cy: 185, rx: 145, ry: 72, rot: -0.22, color: '#2F5D50' },
    { cx: 280, cy: 230, rx: 110, ry: 52, rot: 0.15, color: '#6E7F5B' },
    { cx: 580, cy: 175, rx: 170, ry: 80, rot: 0.18, color: '#3F6A58' },
    { cx: 645, cy: 235, rx: 120, ry: 55, rot: -0.1, color: '#9E8D6B' },
    { cx: 880, cy: 215, rx: 125, ry: 64, rot: 0.3, color: '#345E4F' },
  ];
  for (const m of landmasses) {
    ctx.save();
    ctx.translate(m.cx, m.cy);
    ctx.rotate(m.rot);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, m.rx);
    g.addColorStop(0, m.color);
    g.addColorStop(0.7, m.color);
    g.addColorStop(1, 'rgba(21, 84, 154, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, m.rx, m.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Atmospheric swirling cloud systems
  let seed = 31337;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 65; i++) {
    const cx = nextRand() * 1024;
    const cy = 65 + nextRand() * 380;
    const rx = 38 + nextRand() * 110;
    const ry = 10 + nextRand() * 26;
    const rot = (nextRand() - 0.5) * 0.55;
    const alpha = 0.25 + nextRand() * 0.52;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    cg.addColorStop(0, `rgba(248, 250, 252, ${alpha})`);
    cg.addColorStop(0.6, `rgba(226, 232, 240, ${alpha * 0.65})`);
    cg.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = configureTexture(canvas, maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
};

/**
 * Procedural laminated Airline Safety Card texture for Scene 8 punchline (ZERO external images).
 */
const buildSafetyCardTexture = (maxAnisotropy: number): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(512, 768);

  // Warm ivory laminated card paper
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 512, 768);

  // Outer trim border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 744);

  // Aviation Navy & Amber Header Banner
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(24, 24, 464, 108);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(24, 122, 464, 12);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '900 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAFETY INSTRUCTIONS', 256, 74);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px monospace';
  ctx.fillText('BOEING 737-800  •  EMERGENCY CARD', 256, 108);

  // Panel 1 (Top-Left): Seatbelt Fastening Diagram
  const drawPanelBox = (x: number, y: number, w: number, h: number, num: string, title: string) => {
    ctx.fillStyle = '#F1F5F9';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(x + 26, y + 26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCD34D';
    ctx.font = '900 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(num, x + 26, y + 32);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 50, y + 32);
  };

  // 1. SEATBELT
  drawPanelBox(30, 158, 218, 210, '1', 'FASTEN BELT');
  ctx.fillStyle = '#334155';
  ctx.fillRect(58, 250, 70, 32);
  ctx.fillRect(150, 250, 70, 32);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(114, 244, 48, 44);
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(138, 220);
  ctx.lineTo(154, 236);
  ctx.lineTo(122, 236);
  ctx.closePath();
  ctx.fill();

  // 2. OXYGEN MASK
  drawPanelBox(264, 158, 218, 210, '2', 'OXYGEN MASK');
  // Head silhouette + yellow cup mask
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(364, 268, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(390, 258);
  ctx.lineTo(426, 268);
  ctx.lineTo(418, 294);
  ctx.lineTo(384, 286);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(422, 276);
  ctx.quadraticCurveTo(445, 220, 412, 198);
  ctx.stroke();

  // 3. BRACE POSITION
  drawPanelBox(30, 386, 218, 210, '3', 'BRACE');
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(78, 560);
  ctx.lineTo(78, 488);
  ctx.lineTo(148, 488);
  ctx.stroke();
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.arc(166, 464, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(106, 514);
  ctx.lineTo(146, 482);
  ctx.lineTo(174, 514);
  ctx.lineTo(168, 564);
  ctx.stroke();

  // 4. EMERGENCY EXITS
  drawPanelBox(264, 386, 218, 210, '4', 'EXIT DOORS');
  // Fuselage top-down outline
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.roundRect(352, 434, 42, 146, 21);
  ctx.fill();
  ctx.fillStyle = '#EF4444';
  // Left & Right exit arrows
  const arrowYs = [456, 502, 550];
  for (const ay of arrowYs) {
    ctx.fillRect(306, ay - 4, 38, 8);
    ctx.fillRect(402, ay - 4, 38, 8);
  }

  // Bottom Highlighted Strip: AIRPLANE MODE REMINDER
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(30, 618, 452, 114, 16);
  ctx.fill();
  ctx.stroke();

  // Airplane icon circle
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(92, 675, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✈', 92, 688);

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AIRPLANE MODE', 148, 668);
  ctx.fillStyle = '#475569';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('PLEASE ENABLE BEFORE TAKEOFF', 148, 702);

  return configureTexture(canvas, maxAnisotropy, true);
};

/**
 * Soft radial glow sprite texture for volumetric sun, strobes, and RF energy nodes.
 */
const buildGlowSpriteTexture = (): THREE.CanvasTexture => {
  const [canvas, ctx] = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  g.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

/**
 * Dynamic Smartphone OLED Screen Texture — only redraws when quantized state changes.
 */
const createDynamicPhoneTexture = (maxAnisotropy: number): DynamicPhoneTexture => {
  const [canvas, ctx] = createCanvas(384, 768);
  const texture = configureTexture(canvas, maxAnisotropy, true);
  let lastKey = '';

  const update = (state: PhoneScreenState) => {
    const key = `${state.mode}|${Math.round(state.batteryPercent)}|${Math.round(state.txDbm)}|${state.pulsePhase}|${state.warningText ?? ''}`;
    if (key === lastKey) return;
    lastKey = key;

    // Deep OLED black canvas
    ctx.fillStyle = '#060A13';
    ctx.fillRect(0, 0, 384, 768);

    // Dynamic Island pill at top
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(128, 22, 128, 30, 15);
    ctx.fill();

    if (state.mode === 'dead') {
      // Low dead battery icon centered on black OLED
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(116, 310, 144, 80, 14);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(264, 334, 14, 32);
      ctx.fillRect(128, 322, 14, 56);

      ctx.fillStyle = '#FCA5A5';
      ctx.font = '800 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0% BATTERY', 192, 444);
      ctx.fillStyle = '#64748B';
      ctx.font = '700 20px sans-serif';
      ctx.fillText('POWER OFF', 192, 480);
      texture.needsUpdate = true;
      return;
    }

    // Status bar
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('14:28', 28, 46);
    ctx.textAlign = 'right';
    const battCol =
      state.batteryPercent <= 20 ? '#EF4444' : state.batteryPercent <= 45 ? '#F59E0B' : '#34D399';
    ctx.fillStyle = battCol;
    ctx.fillText(`${Math.round(state.batteryPercent)}%`, 356, 46);

    if (state.mode === 'airplaneOff') {
      // Control Center Wallpaper Gradient
      const bg = ctx.createLinearGradient(0, 70, 0, 768);
      bg.addColorStop(0, '#0F1B33');
      bg.addColorStop(1, '#080D19');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 70, 384, 698);

      // Connectivity tile box
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(36, 118, 312, 312, 36);
      ctx.fill();
      ctx.stroke();

      // Prominent Airplane Mode OFF Button (flashing red/slate ring)
      const pulse = 0.5 + 0.5 * Math.sin((state.pulsePhase / 16) * Math.PI * 2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + pulse * 0.55})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(124, 210, 58 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(124, 210, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '900 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✈', 124, 227);

      // Active Cellular Antenna Tile (Glowing Amber/Red)
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(260, 210, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 32px monospace';
      ctx.fillText('5G', 260, 222);

      // Wi-Fi & Bluetooth tiles
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.arc(124, 340, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px monospace';
      ctx.fillText('WiFi', 124, 348);

      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.arc(260, 340, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('BT', 260, 348);

      // Alert Banner
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(36, 476, 312, 118, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FCA5A5';
      ctx.font = '900 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AIRPLANE MODE: OFF', 192, 524);
      ctx.fillStyle = '#FCD34D';
      ctx.font = '800 22px monospace';
      ctx.fillText(`RF TX: +${Math.round(state.txDbm)} dBm`, 192, 566);

      // Signal searching bars
      for (let i = 0; i < 5; i++) {
        const activeBar = i <= (state.pulsePhase % 5);
        ctx.fillStyle = activeBar ? '#F59E0B' : '#1E293B';
        ctx.fillRect(102 + i * 38, 682 - i * 12, 24, 26 + i * 12);
      }
    } else if (state.mode === 'searching') {
      const bg = ctx.createRadialGradient(192, 340, 20, 192, 340, 320);
      bg.addColorStop(0, '#3B0D11');
      bg.addColorStop(1, '#070B14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 70, 384, 698);

      // Pulsing RF radar rings
      for (let r = 0; r < 4; r++) {
        const rr = ((state.pulsePhase / 16 + r * 0.25) % 1) * 145;
        ctx.strokeStyle = `rgba(245, 158, 11, ${1 - rr / 145})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(192, 310, 20 + rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(192, 310, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FCD34D';
      ctx.font = '900 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`+${Math.round(state.txDbm)} dBm`, 192, 520);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = '800 24px monospace';
      ctx.fillText(state.warningText ?? 'MAX TX SEARCH', 192, 566);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 20px monospace';
      ctx.fillText('CELLULAR HANDOFF', 192, 608);
    } else if (state.mode === 'battery') {
      const pct = Math.max(0, Math.min(100, Math.round(state.batteryPercent)));
      const bg = ctx.createLinearGradient(0, 70, 0, 768);
      bg.addColorStop(0, pct <= 20 ? '#2A0A10' : '#0E192E');
      bg.addColorStop(1, '#060A13');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 70, 384, 698);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '800 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NO SERVICE • 10 KM', 192, 146);

      // Vertical Large Battery Gauge
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(154, 184, 76, 22);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(102, 206, 180, 310, 24);
      ctx.stroke();

      const fillH = Math.round((pct / 100) * 282);
      const fillColor = pct <= 20 ? '#EF4444' : pct <= 45 ? '#F59E0B' : '#38BDF8';
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.roundRect(116, 220 + (282 - fillH), 152, Math.max(4, fillH), 14);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 62px monospace';
      ctx.fillText(`${pct}%`, 192, 604);

      ctx.fillStyle = '#FCD34D';
      ctx.font = '800 24px monospace';
      ctx.fillText(`TX BOOST +${Math.round(state.txDbm)} dBm`, 192, 658);
    }

    texture.needsUpdate = true;
  };

  update({ mode: 'airplaneOff', batteryPercent: 84, txDbm: 23, pulsePhase: 0 });
  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
};

/**
 * Dynamic Car Stereo Faceplate Texture for Scene 2 (GSM buzzing interference).
 */
const createDynamicStereoTexture = (maxAnisotropy: number): DynamicStereoTexture => {
  const [canvas, ctx] = createCanvas(512, 256);
  const texture = configureTexture(canvas, maxAnisotropy, true);
  let lastKey = '';

  const update = (buzzIntensity: number, phaseIndex: number) => {
    const qBuzz = Math.round(buzzIntensity * 10);
    const key = `${qBuzz}|${phaseIndex}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#070D14';
    ctx.fillRect(0, 0, 512, 256);

    // Outer metallic bevel
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 248);

    // Glowing LCD window
    ctx.fillStyle = buzzIntensity > 0.4 ? '#1E0A0E' : '#091B26';
    ctx.fillRect(28, 28, 456, 152);
    ctx.strokeStyle = buzzIntensity > 0.4 ? '#EF4444' : '#38BDF8';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 456, 152);

    // Frequency readout
    ctx.fillStyle = buzzIntensity > 0.4 ? '#FCA5A5' : '#7DD3FC';
    ctx.font = '900 44px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('FM 98.7 MHz', 48, 86);

    ctx.fillStyle = buzzIntensity > 0.4 ? '#EF4444' : '#F59E0B';
    ctx.font = '800 22px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(buzzIntensity > 0.4 ? 'RF BUZZ!' : 'AUX AUDIO', 464, 82);

    // Animated spectrum analyzer bars
    for (let i = 0; i < 18; i++) {
      const wave = Math.abs(Math.sin(phaseIndex * 0.7 + i * 0.62));
      const h = Math.round(14 + wave * (34 + buzzIntensity * 42));
      ctx.fillStyle =
        buzzIntensity > 0.4 && h > 54 ? '#EF4444' : buzzIntensity > 0.4 ? '#F59E0B' : '#38BDF8';
      ctx.fillRect(48 + i * 23, 166 - h, 16, h);
    }

    // Bottom preset buttons
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(36 + b * 75, 198, 62, 34);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CH${b + 1}`, 67 + b * 75, 221);
    }

    texture.needsUpdate = true;
  };

  update(0.1, 0);
  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
};

/**
 * Dynamic Cockpit Glass Avionics PFD/ND Display Texture for Scene 3.
 */
const createDynamicAvionicsTexture = (maxAnisotropy: number): DynamicAvionicsTexture => {
  const [canvas, ctx] = createCanvas(512, 256);
  const texture = configureTexture(canvas, maxAnisotropy, true);
  let lastKey = '';

  const update = (staticLevel: number, isLanding: boolean, phaseIndex: number) => {
    const qStatic = Math.round(staticLevel * 10);
    const key = `${qStatic}|${isLanding ? 1 : 0}|${phaseIndex}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#060A12';
    ctx.fillRect(0, 0, 512, 256);

    // Left PFD: Artificial Horizon
    ctx.save();
    ctx.beginPath();
    ctx.rect(18, 18, 224, 220);
    ctx.clip();
    ctx.fillStyle = '#0369A1';
    ctx.fillRect(18, 18, 224, 114);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(18, 132, 224, 106);
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 132);
    ctx.lineTo(242, 132);
    ctx.stroke();

    // Pitch ladder & yellow flight director bars
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(86, 132);
    ctx.lineTo(116, 132);
    ctx.moveTo(144, 132);
    ctx.lineTo(174, 132);
    ctx.stroke();
    ctx.restore();

    // PFD frame
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 224, 220);

    // Right ND / COM1 Frequency + Interference Oscilloscope
    ctx.fillStyle = '#09111E';
    ctx.fillRect(264, 18, 230, 220);
    ctx.strokeStyle = staticLevel > 0.55 ? '#EF4444' : '#10B981';
    ctx.lineWidth = 3;
    ctx.strokeRect(264, 18, 230, 220);

    ctx.fillStyle = '#10B981';
    ctx.font = '800 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ATC 118.100 MHz', 280, 52);

    ctx.fillStyle = isLanding ? '#FCD34D' : '#94A3B8';
    ctx.font = '700 18px monospace';
    ctx.fillText(isLanding ? 'ILS RWY 29L FINAL' : 'CRUISE COM1', 280, 82);

    // Audio waveform (clean emerald vs red static spikes)
    ctx.strokeStyle = staticLevel > 0.55 ? '#EF4444' : '#34D399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = 278 + i * 5;
      const noise = Math.sin(i * 1.9 + phaseIndex * 1.3) * (10 + staticLevel * 34);
      const py = 148 + noise;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (staticLevel > 0.45) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fillRect(276, 192, 206, 34);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = '900 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ RF STATIC INTERFERENCE', 379, 215);
    }

    texture.needsUpdate = true;
  };

  update(0.2, false, 0);
  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
};

export const createProceduralTextureSuite = (maxAnisotropy: number): ProceduralTextureSuite => {
  const fuselageMap = buildFuselageTexture(maxAnisotropy);
  const runwayMap = buildRunwayTexture(maxAnisotropy);
  const cityWindowMap = buildCityWindowTexture(maxAnisotropy);
  const earthMap = buildEarthTexture(maxAnisotropy);
  const safetyCardMap = buildSafetyCardTexture(maxAnisotropy);
  const glowSpriteMap = buildGlowSpriteTexture();
  const phoneScreen = createDynamicPhoneTexture(maxAnisotropy);
  const stereoDisplay = createDynamicStereoTexture(maxAnisotropy);
  const avionicsDisplay = createDynamicAvionicsTexture(maxAnisotropy);

  return {
    fuselageMap,
    runwayMap,
    cityWindowMap,
    earthMap,
    safetyCardMap,
    glowSpriteMap,
    phoneScreen,
    stereoDisplay,
    avionicsDisplay,
    disposeAll: () => {
      fuselageMap.dispose();
      runwayMap.dispose();
      cityWindowMap.dispose();
      earthMap.dispose();
      safetyCardMap.dispose();
      glowSpriteMap.dispose();
      phoneScreen.dispose();
      stereoDisplay.dispose();
      avionicsDisplay.dispose();
    },
  };
};
