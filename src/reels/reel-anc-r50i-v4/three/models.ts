import * as THREE from 'three';
import type { AncTextureSuite } from './proceduralTextures';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _mintLight = new THREE.Color(0xa7f3d0);
const _jadeMint = new THREE.Color(0x10d994);
const _amberBright = new THREE.Color(0xeab308);
const _crimsonHot = new THREE.Color(0xe84252);

export interface EarbudRig {
  root: THREE.Group;
  micGlowMat: THREE.MeshStandardMaterial;
  touchRingMat: THREE.MeshStandardMaterial;
  touchRippleMesh: THREE.Mesh;
  touchRippleMat: THREE.MeshBasicMaterial;
  ledGlowSprite: THREE.Sprite;
}

export interface ChargingCaseRig {
  root: THREE.Group;
  lidPivot: THREE.Group;
  standTray: THREE.Group;
  phoneStandSlot: THREE.Group;
  badgeMesh: THREE.Mesh;
  shellMat: THREE.MeshPhysicalMaterial;
  lidMat: THREE.MeshPhysicalMaterial;
  cradleMat: THREE.MeshStandardMaterial;
  trayMat: THREE.MeshStandardMaterial;
  ledMat: THREE.MeshStandardMaterial;
  cavityGlowMat: THREE.MeshBasicMaterial;
  fakeInterior: THREE.Group;
  originalInterior: THREE.Group;
  xrayPlane: THREE.Mesh;
  xrayPlaneMat: THREE.MeshBasicMaterial;
  readonly bottomY: number;
}

export interface DspChamberRig {
  root: THREE.Group;
  waferBase: THREE.Mesh;
  chipAssembly: THREE.Group;
  coreTraceMat: THREE.MeshStandardMaterial;
  outerRing: THREE.Mesh;
  flipWaveGroup: THREE.Group;
  flipWaveMesh: THREE.Mesh;
  flipWaveMat: THREE.ShaderMaterial;
  updateFlipWave: (phase: number, color: THREE.Color) => void;
  flashRing: THREE.Mesh;
  flashRingMat: THREE.MeshBasicMaterial;
}

export interface WaveRibbonsRig {
  root: THREE.Group;
  noiseRibbon: THREE.Mesh;
  antiRibbon: THREE.Mesh;
  sumRibbon: THREE.Mesh;
  zeroAxisLine: THREE.Mesh;
  cancelFlashLine: THREE.Mesh;
  cancelFlashMat: THREE.MeshBasicMaterial;
  update: (params: {
    phase: number;
    noiseAmp: number;
    antiAmp: number;
    antiVisible: number;
    sumVisible: number;
    cancelProgress: number;
    spikeIntensity: number;
    spikeX: number;
    ySpread: number;
    mode: 'dual' | 'collide' | 'spike';
  }) => void;
}

export interface ChronoRingsRig {
  root: THREE.Group;
  outerRing: THREE.Group;
  midRing: THREE.Group;
  innerRing: THREE.Group;
  sweepHand: THREE.Group;
  lockPulseRing: THREE.Mesh;
  lockPulseMat: THREE.MeshBasicMaterial;
  blinkGroup: THREE.Group;
  blinkTopLid: THREE.Group;
  blinkBottomLid: THREE.Group;
  blinkIrisCore: THREE.Mesh;
  ancTurbine: THREE.Group;
}

export interface EarSanctuaryRig {
  root: THREE.Group;
  shieldDome: THREE.Mesh;
  shieldMat: THREE.ShaderMaterial;
  shieldRim: THREE.Mesh;
  shieldRimMat: THREE.MeshBasicMaterial;
  coreOrb: THREE.Mesh;
  coreGlowMat: THREE.MeshStandardMaterial;
  incomingRings: THREE.Mesh[];
  louversGroup: THREE.Group;
  louvers: THREE.Mesh[];
  sunBeamsGroup: THREE.Group;
  sunBeamMat: THREE.ShaderMaterial;
}

export interface SmartphoneRig {
  root: THREE.Group;
  cinemaMesh: THREE.Mesh;
  appMesh: THREE.Mesh;
}

export interface PriceMonolithRig {
  root: THREE.Group;
  shards: {
    mesh: THREE.Group;
    basePos: THREE.Vector3;
    flyDir: THREE.Vector3;
    spinAxis: THREE.Vector3;
  }[];
}

export interface BatteryCoreRig {
  root: THREE.Group;
  budCellFill: THREE.Mesh;
  caseCellFill: THREE.Mesh;
  ringOrbit: THREE.Mesh;
  dayNightOrbit: THREE.Group;
}

export interface AcousticParticlesRig {
  mesh: THREE.InstancedMesh;
  count: number;
  seeds: Float32Array;
  update: (params: {
    frame: number;
    mode:
      | 'hookStorm'
      | 'micInflow'
      | 'dspStream'
      | 'annihilate'
      | 'chronoOrbit'
      | 'shieldDeflect'
      | 'spikeBurst'
      | 'goldenAmbient'
      | 'studioSubtle'
      | 'xraySpark';
    progress: number;
    freezeFactor: number;
    center: THREE.Vector3;
  }) => void;
}

/**
 * Helper to create a smooth rounded-rectangle 2D shape for beveled luxury enclosures.
 */
const makeRoundedRectShape = (w: number, h: number, r: number): THREE.Shape => {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
};

/**
 * Creates a continuous, uniform-thickness 3D optical light ribbon BufferGeometry
 * with per-vertex color support and custom GLSL core-to-halo falloff (zero equalizer bars).
 */
const createOpticalRibbon = (
  segments: number,
  initialColor: THREE.Color
): {
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  positions: Float32Array;
  colors: Float32Array;
  updateCurve: (
    evalY: (u: number, x: number) => number,
    evalColor: (u: number, x: number, y: number, out: THREE.Color) => void,
    widthSpan: number,
    halfThickness: number,
    yOffset: number,
    zOffset: number
  ) => void;
} => {
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    uvs[(i * 2 + 0) * 2 + 0] = u;
    uvs[(i * 2 + 0) * 2 + 1] = 0;
    uvs[(i * 2 + 1) * 2 + 0] = u;
    uvs[(i * 2 + 1) * 2 + 1] = 1;

    colors[(i * 2 + 0) * 3 + 0] = initialColor.r;
    colors[(i * 2 + 0) * 3 + 1] = initialColor.g;
    colors[(i * 2 + 0) * 3 + 2] = initialColor.b;
    colors[(i * 2 + 1) * 3 + 0] = initialColor.r;
    colors[(i * 2 + 1) * 3 + 1] = initialColor.g;
    colors[(i * 2 + 1) * 3 + 2] = initialColor.b;

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  colAttr.setUsage(THREE.DynamicDrawUsage);

  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('aColor', colAttr);
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 1.0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      varying vec2 vUv;
      varying vec3 vColor;
      void main() {
        vUv = uv;
        vColor = aColor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vColor;
      void main() {
        float distFromCenter = abs(vUv.y - 0.5) * 2.0;
        float core = exp(-distFromCenter * distFromCenter * 12.0);
        float halo = pow(clamp(1.0 - distFromCenter, 0.0, 1.0), 2.1);
        float endFade = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x);
        vec3 col = mix(vColor, vec3(0.97, 0.99, 1.0), core * 0.72);
        float alpha = clamp((core * 0.95 + halo * 0.52) * endFade * uOpacity, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;

  // Pre-allocated scratch arrays for curve samples (zero per-frame allocations)
  const sampleX = new Float32Array(segments + 1);
  const sampleY = new Float32Array(segments + 1);

  const updateCurve = (
    evalY: (u: number, x: number) => number,
    evalColor: (u: number, x: number, y: number, out: THREE.Color) => void,
    widthSpan: number,
    halfThickness: number,
    yOffset: number,
    zOffset: number
  ) => {
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const x = (u - 0.5) * widthSpan;
      sampleX[i] = x;
      sampleY[i] = evalY(u, x);
    }

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const x = sampleX[i];
      const y = sampleY[i];

      // Compute smooth curve tangent for uniform ribbon thickness even across steep transient spikes
      const prev = Math.max(0, i - 1);
      const next = Math.min(segments, i + 1);
      const dx = sampleX[next] - sampleX[prev];
      const dy = sampleY[next] - sampleY[prev];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const idx0 = (i * 2 + 0) * 3;
      const idx1 = (i * 2 + 1) * 3;

      positions[idx0 + 0] = x - nx * halfThickness;
      positions[idx0 + 1] = y + yOffset - ny * halfThickness;
      positions[idx0 + 2] = zOffset;

      positions[idx1 + 0] = x + nx * halfThickness;
      positions[idx1 + 1] = y + yOffset + ny * halfThickness;
      positions[idx1 + 2] = zOffset;

      evalColor(u, x, y, _color);
      colors[idx0 + 0] = _color.r;
      colors[idx0 + 1] = _color.g;
      colors[idx0 + 2] = _color.b;
      colors[idx1 + 0] = _color.r;
      colors[idx1 + 1] = _color.g;
      colors[idx1 + 2] = _color.b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  };

  return { mesh, geometry, material, positions, colors, updateCurve };
};

/**
 * LUXURY SCULPTED Anker Soundcore R50i NC Earbud (matches Scene 1 industrial design):
 * - Smooth LatheGeometry ergonomic acoustic chamber with glossy obsidian clearcoat
 * - Sculpted beveled ExtrudeGeometry stem with satin anodized Soundcore plate
 * - Machined brushed-chrome acoustic collar + gold charging pins
 * - Soft matte charcoal double-flange silicone ear-tip
 * - Precision CNC-machined MEMS mic grille + glowing status LED + touch ripple ring
 */
export const createEarbud3D = (textures: AncTextureSuite, side: 'left' | 'right' = 'right'): EarbudRig => {
  const root = new THREE.Group();
  const flip = side === 'left' ? -1 : 1;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b101d,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const stemPlateMat = new THREE.MeshPhysicalMaterial({
    color: 0x152033,
    map: textures.realisticEarbudPlate,
    roughness: 0.16,
    metalness: 0.36,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.96,
    clearcoat: 0.5,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4af37,
    roughness: 0.2,
    metalness: 0.94,
  });

  const siliconeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2532,
    roughness: 0.64,
    metalness: 0.02,
    clearcoat: 0.06,
  });

  // 1. Ergonomic Acoustic Head Chamber (smooth LatheGeometry contour)
  const headPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const angle = t * Math.PI;
    const r = Math.max(0.002, Math.sin(angle) * 0.42 * (1 + 0.14 * Math.sin(angle * 2)));
    const y = -Math.cos(angle) * 0.44;
    headPts.push(new THREE.Vector2(r, y));
  }
  const headMesh = new THREE.Mesh(new THREE.LatheGeometry(headPts, 36), bodyMat);
  headMesh.position.set(0.06 * flip, 0.54, 0);
  headMesh.scale.set(1.02, 0.96, 1.15);
  headMesh.rotation.z = -0.22 * flip;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  root.add(headMesh);

  // 2. Acoustic Nozzle + Double-Flange Silicone Ear Tip
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 24), bodyMat);
  nozzle.position.set(0.42 * flip, 0.52, 0.02);
  nozzle.rotation.z = (-Math.PI / 2 - 0.18) * flip;
  root.add(nozzle);

  const tipPts: THREE.Vector2[] = [
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.17, 0.03),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.32, 0.26),
    new THREE.Vector2(0.27, 0.36),
    new THREE.Vector2(0.15, 0.40),
    new THREE.Vector2(0.10, 0.34),
  ];
  const earTip = new THREE.Mesh(new THREE.LatheGeometry(tipPts, 32), siliconeMat);
  earTip.position.set(0.46 * flip, 0.51, 0.02);
  earTip.rotation.z = (-Math.PI / 2 - 0.18) * flip;
  earTip.castShadow = true;
  root.add(earTip);

  // 3. Sculpted Beveled Stem (ExtrudeGeometry)
  const stemShape = new THREE.Shape();
  const sw = 0.145;
  const sh = 0.62;
  stemShape.moveTo(-sw, -sh);
  stemShape.lineTo(sw, -sh);
  stemShape.quadraticCurveTo(sw + 0.03, 0, sw * 0.92, sh);
  stemShape.lineTo(-sw * 0.92, sh);
  stemShape.quadraticCurveTo(-sw - 0.03, 0, -sw, -sh);
  const stemGeo = new THREE.ExtrudeGeometry(stemShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.068,
    bevelSize: 0.056,
    bevelSegments: 8,
    curveSegments: 16,
  });
  stemGeo.center();
  const stemMesh = new THREE.Mesh(stemGeo, stemPlateMat);
  stemMesh.position.set(-0.08 * flip, -0.16, 0);
  stemMesh.rotation.z = 0.06 * flip;
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  root.add(stemMesh);

  // 4. Machined Chrome Collar & Bottom Charging Cap + Gold Pins
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 16, 36), chromeMat);
  collarRing.position.set(-0.02 * flip, 0.40, 0);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.rotation.y = 0.2 * flip;
  root.add(collarRing);

  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.065, 24), chromeMat);
  bottomCap.position.set(-0.115 * flip, -0.80, 0);
  bottomCap.rotation.z = 0.06 * flip;
  root.add(bottomCap);

  for (const px of [-0.045, 0.045]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 14), goldMat);
    pin.position.set(-0.115 * flip + px, -0.84, 0.01);
    root.add(pin);
  }

  // 5. CNC-Machined MEMS Feedforward Mic Aperture + Inner Glow
  const micBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.036, 24), chromeMat);
  micBezel.position.set(-0.24 * flip, 0.54, 0.24);
  micBezel.rotation.set(Math.PI / 2 - 0.18, 0, 0.34 * flip);
  root.add(micBezel);

  const micGlowMat = new THREE.MeshStandardMaterial({
    color: 0xe84252,
    emissive: 0xe84252,
    emissiveIntensity: 1.5,
    roughness: 0.22,
  });
  const micCore = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.044, 20), micGlowMat);
  micCore.position.set(-0.245 * flip, 0.54, 0.248);
  micCore.rotation.set(Math.PI / 2 - 0.18, 0, 0.34 * flip);
  root.add(micCore);

  // 6. Luminous Capacitive Touch Sensor Ring + Expanding Touch Ripple (4B)
  const touchRingMat = new THREE.MeshStandardMaterial({
    color: 0x10d994,
    emissive: 0x10d994,
    emissiveIntensity: 1.7,
    roughness: 0.18,
  });
  const touchRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.016, 16, 32), touchRingMat);
  touchRing.position.set(-0.075 * flip, 0.10, 0.146);
  touchRing.rotation.z = 0.06 * flip;
  root.add(touchRing);

  const ledGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSpriteMap,
      color: 0x10d994,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  ledGlowSprite.position.set(-0.075 * flip, 0.10, 0.19);
  ledGlowSprite.scale.set(0.54, 0.54, 1);
  root.add(ledGlowSprite);

  const touchRippleMat = new THREE.MeshBasicMaterial({
    color: 0xeab308,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const touchRippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.155, 48), touchRippleMat);
  touchRippleMesh.position.set(-0.075 * flip, 0.10, 0.18);
  root.add(touchRippleMesh);

  return {
    root,
    micGlowMat,
    touchRingMat,
    touchRippleMesh,
    touchRippleMat,
    ledGlowSprite,
  };
};

/**
 * LUXURY SCULPTED Anker Soundcore R50i NC Pebble Charging Case:
 * - Rounded beveled obsidian clamshell with clearcoat finish + brushed titanium hinge
 * - Hinged top lid with laser-etched `soundcore` emblem
 * - Integrated sliding bottom smartphone stand tray (5C)
 * - Authentic Fake vs Original teardown interiors + precision X-ray laser plane (6A)
 */
export const createChargingCase3D = (textures: AncTextureSuite): ChargingCaseRig => {
  const root = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d1320,
    roughness: 0.16,
    metalness: 0.16,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  });

  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x101828,
    roughness: 0.15,
    metalness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.07,
  });

  const cradleMat = new THREE.MeshStandardMaterial({
    color: 0x050810,
    roughness: 0.45,
    metalness: 0.12,
  });

  const trayMat = new THREE.MeshStandardMaterial({
    color: 0x1c2536,
    roughness: 0.28,
    metalness: 0.42,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.16,
    metalness: 0.92,
  });

  // Lower Rounded Pebble Body (bottom rests at y = -0.98)
  const lowerShape = makeRoundedRectShape(2.12, 1.06, 0.36);
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 0.94,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 8,
    curveSegments: 16,
  });
  lowerGeo.center();
  const lowerMesh = new THREE.Mesh(lowerGeo, shellMat);
  lowerMesh.position.set(0, -0.32, 0);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  root.add(lowerMesh);

  // Dark Sculpted Interior Cradle Recess
  const cradleMesh = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 0.86), cradleMat);
  cradleMesh.position.set(0, 0.28, 0);
  root.add(cradleMesh);

  for (const sx of [-0.46, 0.46]) {
    const dock = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.18, 24), cradleMat);
    dock.position.set(sx, 0.27, 0.02);
    root.add(dock);
  }

  // Subtle Ambient Cavity Glow inside open charging case
  const cavityGlowMat = new THREE.MeshBasicMaterial({
    color: 0x10d994,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cavityGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.78), cavityGlowMat);
  cavityGlow.rotation.x = -Math.PI / 2;
  cavityGlow.position.set(0, 0.36, 0);
  root.add(cavityGlow);

  // Front Precision Status LED Strip
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x10d994,
    emissive: 0x10d994,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const frontLed = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.22, 8, 16), ledMat);
  frontLed.rotation.z = Math.PI / 2;
  frontLed.position.set(0, 0.06, 0.635);
  root.add(frontLed);

  // Brushed-Titanium Rear Hinge Bar
  const hingeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.38, 20), chromeMat);
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, 0.34, -0.58);
  root.add(hingeMesh);

  // Hinged Rounded Top Lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.34, -0.56);

  const lidShape = makeRoundedRectShape(2.12, 0.42, 0.26);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.94,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.14,
    bevelSegments: 8,
    curveSegments: 16,
  });
  lidGeo.center();
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.set(0, 0.26, 0.56);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidPivot.add(lidMesh);

  // Laser-Etched Top Soundcore Wordmark Plaque
  const badgeMat = new THREE.MeshStandardMaterial({
    map: textures.caseWordmark,
    roughness: 0.26,
    metalness: 0.28,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const badgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.38), badgeMat);
  badgeMesh.rotation.x = -Math.PI / 2;
  badgeMesh.position.set(0, 0.625, 0.56);
  lidPivot.add(badgeMesh);
  root.add(lidPivot);

  // Integrated Sliding Built-In Smartphone Stand Tray (R50i NC signature feature in 5C)
  const standTray = new THREE.Group();
  standTray.position.set(0, -0.91, 0.02);

  const trayBaseShape = makeRoundedRectShape(1.56, 0.1, 0.04);
  const trayBaseGeo = new THREE.ExtrudeGeometry(trayBaseShape, {
    depth: 1.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  trayBaseGeo.center();
  const trayBase = new THREE.Mesh(trayBaseGeo, trayMat);
  trayBase.castShadow = true;
  standTray.add(trayBase);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.2, 0.08), trayMat);
  frontLip.position.set(0, 0.09, 0.50);
  standTray.add(frontLip);

  const phoneStandSlot = new THREE.Group();
  phoneStandSlot.position.set(0, 0.16, 0.34);
  standTray.add(phoneStandSlot);
  root.add(standTray);

  // =========================================================================
  // X-RAY AUTHENTIC TEARDOWN INTERIORS: CHEAP COUNTERFEIT vs ORIGINAL (6A)
  // =========================================================================
  const fakeInterior = new THREE.Group();
  fakeInterior.visible = false;

  // Tiny crooked silver-foil counterfeit pouch battery (no shielding, undersized capacity)
  const fakePouchMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0xe84252,
    emissiveIntensity: 0.26,
    roughness: 0.34,
    metalness: 0.72,
  });
  const fakePouchShape = makeRoundedRectShape(0.54, 0.22, 0.04);
  const fakePouchGeo = new THREE.ExtrudeGeometry(fakePouchShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  fakePouchGeo.center();
  const fakeCell = new THREE.Mesh(fakePouchGeo, fakePouchMat);
  fakeCell.position.set(-0.42, -0.44, 0.06);
  fakeCell.rotation.set(0.06, 0.14, -0.16);
  fakeInterior.add(fakeCell);

  // Tiny cheap generic red-tinted single-layer scrap PCB (missing DSP/protection ICs)
  const fakeScrapPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.06, 0.36),
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0xe84252,
      emissiveIntensity: 0.45,
      roughness: 0.5,
    })
  );
  fakeScrapPcb.position.set(-0.36, -0.06, -0.08);
  fakeScrapPcb.rotation.z = 0.08;
  fakeInterior.add(fakeScrapPcb);

  // Sloppy loose red & blue unshielded wire curves rattling across the empty hollow interior
  const redWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.34, 0.14),
    new THREE.Vector3(0.08, -0.18, 0.28),
    new THREE.Vector3(0.32, -0.48, 0.12),
    new THREE.Vector3(-0.18, -0.08, -0.04),
  ]);
  const redWire = new THREE.Mesh(
    new THREE.TubeGeometry(redWireCurve, 28, 0.022, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0xe84252,
      emissive: 0xe84252,
      emissiveIntensity: 0.65,
      roughness: 0.4,
    })
  );
  fakeInterior.add(redWire);

  const blueWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, -0.42, -0.04),
    new THREE.Vector3(0.14, -0.58, -0.18),
    new THREE.Vector3(0.44, -0.26, -0.08),
    new THREE.Vector3(-0.14, -0.04, -0.12),
  ]);
  const blueWire = new THREE.Mesh(
    new THREE.TubeGeometry(blueWireCurve, 28, 0.02, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.35,
      roughness: 0.45,
    })
  );
  fakeInterior.add(blueWire);

  // Cheap empty hollow molded plastic standoff ribs on the right half (no real cell)
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.72,
    metalness: 0.05,
  });
  for (const rx of [0.24, 0.54, 0.80]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.56), ribMat);
    rib.position.set(rx, -0.48, 0);
    fakeInterior.add(rib);
  }
  root.add(fakeInterior);

  // Precision Authentic Anker Soundcore Internal Assembly
  const originalInterior = new THREE.Group();
  originalInterior.visible = false;
  const origPcbMat = new THREE.MeshStandardMaterial({
    map: textures.dspCircuit,
    emissive: 0x10d994,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.45,
  });
  const origPcb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.78), origPcbMat);
  origPcb.position.set(0, -0.04, 0);
  originalInterior.add(origPcb);

  const origBatteryMat = new THREE.MeshStandardMaterial({
    color: 0x058c60,
    emissive: 0x10d994,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.55,
  });
  const origBattery = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.46, 0.72), origBatteryMat);
  origBattery.position.set(0, -0.44, 0);
  originalInterior.add(origBattery);

  const origCoilMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.92,
  });
  const origCoil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 14, 36), origCoilMat);
  origCoil.rotation.x = Math.PI / 2;
  origCoil.position.set(0, -0.72, 0);
  originalInterior.add(origCoil);
  root.add(originalInterior);

  // Precision X-Ray Laser Scan Plane
  const xrayPlaneMat = new THREE.MeshBasicMaterial({
    map: textures.xrayGrid,
    color: 0xe84252,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const xrayPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.55), xrayPlaneMat);
  xrayPlane.rotation.x = Math.PI / 2;
  xrayPlane.visible = false;
  root.add(xrayPlane);

  return {
    root,
    lidPivot,
    standTray,
    phoneStandSlot,
    badgeMesh,
    shellMat,
    lidMat,
    cradleMat,
    trayMat,
    ledMat,
    cavityGlowMat,
    fakeInterior,
    originalInterior,
    xrayPlane,
    xrayPlaneMat,
    bottomY: -0.98,
  };
};

/**
 * SCENE 2B: Industrial Machined QFN Silicon DSP Package (Zero Sci-Fi Crystals!)
 * Precision beveled obsidian ceramic substrate + 24 brushed-gold perimeter leads +
 * laser-etched silicon die top + smooth continuous 3D glowing wave ribbon physically inverting 180°.
 */
export const createDspChamber3D = (textures: AncTextureSuite): DspChamberRig => {
  const root = new THREE.Group();

  const waferMat = new THREE.MeshPhysicalMaterial({
    map: textures.dspCircuit,
    roughness: 0.24,
    metalness: 0.65,
    clearcoat: 0.65,
  });
  const waferBase = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.84, 0.14, 48), waferMat);
  waferBase.position.set(0, -0.78, 0);
  root.add(waferBase);

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.18,
    metalness: 0.92,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.02, 16, 72), bezelMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.set(0, -0.68, 0);
  root.add(outerRing);

  // Real Industrial Machined QFN Silicon DSP Chip Assembly
  const chipAssembly = new THREE.Group();
  chipAssembly.position.set(0, -0.18, 0);

  const substrateMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b101d,
    roughness: 0.22,
    metalness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const chipShape = makeRoundedRectShape(1.36, 1.36, 0.12);
  const chipGeo = new THREE.ExtrudeGeometry(chipShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 5,
  });
  chipGeo.center();
  const chipBody = new THREE.Mesh(chipGeo, substrateMat);
  chipBody.rotation.x = -Math.PI / 2;
  chipBody.castShadow = true;
  chipAssembly.add(chipBody);

  // Laser-etched silicon die cap with crisp sapphire clearcoat
  const dieCapMat = new THREE.MeshPhysicalMaterial({
    map: textures.dspCircuit,
    roughness: 0.12,
    metalness: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dieCap = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), dieCapMat);
  dieCap.rotation.x = -Math.PI / 2;
  dieCap.position.y = 0.128;
  chipAssembly.add(dieCap);

  // Brushed-titanium square retention bezel around the etched die
  const bezelFrameMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe4ee,
    roughness: 0.16,
    metalness: 0.94,
  });
  const frameBarH = new THREE.BoxGeometry(1.2, 0.036, 0.036);
  const frameBarV = new THREE.BoxGeometry(0.036, 0.036, 1.2);
  for (const s of [-0.58, 0.58]) {
    const bh = new THREE.Mesh(frameBarH, bezelFrameMat);
    bh.position.set(0, 0.126, s);
    chipAssembly.add(bh);

    const bv = new THREE.Mesh(frameBarV, bezelFrameMat);
    bv.position.set(s, 0.126, 0);
    chipAssembly.add(bv);
  }

  // Luminous perimeter phase-trace rail (shifts coral-crimson -> jade-mint on 180° inversion)
  const coreTraceMat = new THREE.MeshStandardMaterial({
    color: 0xe84252,
    emissive: 0xe84252,
    emissiveIntensity: 1.8,
    roughness: 0.18,
  });
  const traceBarH = new THREE.BoxGeometry(1.06, 0.018, 0.018);
  const traceBarV = new THREE.BoxGeometry(0.018, 0.018, 1.06);
  for (const s of [-0.52, 0.52]) {
    const th = new THREE.Mesh(traceBarH, coreTraceMat);
    th.position.set(0, 0.132, s);
    chipAssembly.add(th);

    const tv = new THREE.Mesh(traceBarV, coreTraceMat);
    tv.position.set(s, 0.132, 0);
    chipAssembly.add(tv);
  }

  // 24 Brushed-Gold QFN Perimeter Gull-Wing Bond Leads (6 per side)
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.22,
    metalness: 0.94,
  });
  const pinGeoZ = new THREE.BoxGeometry(0.065, 0.045, 0.16);
  const pinGeoX = new THREE.BoxGeometry(0.16, 0.045, 0.065);
  for (let i = 0; i < 6; i++) {
    const offset = (i - 2.5) * 0.19;
    for (const side of [-1, 1]) {
      const pz = new THREE.Mesh(pinGeoZ, pinMat);
      pz.position.set(offset, -0.06, side * 0.74);
      chipAssembly.add(pz);

      const px = new THREE.Mesh(pinGeoX, pinMat);
      px.position.set(side * 0.74, -0.06, offset);
      chipAssembly.add(px);
    }
  }
  root.add(chipAssembly);

  // Continuous Smooth 3D Luminous Wave Ribbon that physically rotates 180° across the DSP die!
  const flipWaveGroup = new THREE.Group();
  flipWaveGroup.position.set(0, 0.42, 0.42);
  const flipRibbon = createOpticalRibbon(96, _crimsonHot);
  flipWaveGroup.add(flipRibbon.mesh);
  root.add(flipWaveGroup);

  const updateFlipWave: DspChamberRig['updateFlipWave'] = (phase, color) => {
    flipRibbon.updateCurve(
      (u) => Math.sin(u * Math.PI * 3.5 + phase) * 0.44 * Math.sin(u * Math.PI),
      (_u, _x, _y, out) => {
        out.copy(color);
      },
      3.15,
      0.062,
      0,
      0
    );
  };
  updateFlipWave(0, _crimsonHot);

  const flashRingMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const flashRing = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.86, 64), flashRingMat);
  flashRing.position.set(0, 0.25, 0.05);
  root.add(flashRing);

  return {
    root,
    waferBase,
    chipAssembly,
    coreTraceMat,
    outerRing,
    flipWaveGroup,
    flipWaveMesh: flipRibbon.mesh,
    flipWaveMat: flipRibbon.material,
    updateFlipWave,
    flashRing,
    flashRingMat,
  };
};

/**
 * Smooth Continuous 3D Luminous Acoustic Wave Ribbons (Scenes 2A, 2C, 4A):
 * True uniform-thickness glowing optical light ribbons (zero vertical MP3 equalizer sticks!)
 * with real destructive interference math and transient spike color heat.
 */
export const createWaveRibbons3D = (): WaveRibbonsRig => {
  const root = new THREE.Group();
  const segments = 128;
  const widthSpan = 5.4;

  const noise = createOpticalRibbon(segments, _crimsonHot);
  const anti = createOpticalRibbon(segments, _jadeMint);
  const sum = createOpticalRibbon(segments, _mintLight);

  root.add(noise.mesh, anti.mesh, sum.mesh);

  // Razor-thin platinum zero-axis hairline
  const zeroAxisLine = new THREE.Mesh(
    new THREE.BoxGeometry(widthSpan + 0.4, 0.006, 0.006),
    new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.3,
    })
  );
  root.add(zeroAxisLine);

  // Luminous white-jade zero-cancellation flash line (Scene 2C snap at f=375)
  const cancelFlashMat = new THREE.MeshBasicMaterial({
    color: 0xa7f3d0,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cancelFlashLine = new THREE.Mesh(new THREE.BoxGeometry(widthSpan + 0.8, 0.045, 0.02), cancelFlashMat);
  root.add(cancelFlashLine);

  const update: WaveRibbonsRig['update'] = ({
    phase,
    noiseAmp,
    antiAmp,
    antiVisible,
    sumVisible,
    cancelProgress,
    spikeIntensity,
    spikeX,
    ySpread,
    mode,
  }) => {
    const damp = mode === 'collide' ? 1 - cancelProgress : 1;

    const evalBase = (u: number): number => {
      const env = Math.sin(u * Math.PI);
      return (
        (Math.sin(u * Math.PI * 4.5 + phase) * 0.72 + Math.sin(u * Math.PI * 9.0 - phase * 1.4) * 0.28) * env
      );
    };

    const evalSpike = (x: number): number => {
      if (mode !== 'spike' || spikeIntensity <= 0.01) return 0;
      const dist = Math.abs(x - spikeX);
      return Math.exp(-(dist * dist) / 0.048) * spikeIntensity * 1.48;
    };

    // 1. Incoming Noise Wave Ribbon (coral-crimson -> champagne-amber on 95 dB transient needle)
    noise.material.uniforms.uOpacity.value = 1.0 - (mode === 'collide' ? cancelProgress * 0.55 : 0);
    noise.updateCurve(
      (u, x) => evalBase(u) * noiseAmp * damp + evalSpike(x),
      (_u, x, _y, out) => {
        const sp = evalSpike(x);
        if (sp > 0.08) {
          out.copy(_crimsonHot).lerp(_amberBright, Math.min(1, sp * 1.15));
        } else {
          out.copy(_crimsonHot);
        }
      },
      widthSpan,
      0.068,
      ySpread,
      0
    );

    // 2. Opposing 180° Jade-Mint Anti-Wave Ribbon
    anti.mesh.visible = antiVisible > 0.01;
    if (anti.mesh.visible) {
      anti.material.uniforms.uOpacity.value = antiVisible * (1.0 - (mode === 'collide' ? cancelProgress * 0.55 : 0));
      anti.updateCurve(
        (u) => -evalBase(u) * antiAmp * damp,
        (_u, _x, _y, out) => {
          out.copy(_jadeMint);
        },
        widthSpan,
        0.068,
        -ySpread,
        0.02
      );
    }

    // 3. Resultant Zero-Line Ribbon (flattens mathematically into a laser-still hairline at f=375)
    sum.mesh.visible = sumVisible > 0.01;
    if (sum.mesh.visible) {
      sum.material.uniforms.uOpacity.value = sumVisible;
      sum.updateCurve(
        (u, x) => {
          const ny = evalBase(u) * noiseAmp * damp + evalSpike(x);
          const ay = -evalBase(u) * antiAmp * damp;
          return (ny + ay) * (1 - cancelProgress * 0.96);
        },
        (_u, _x, _y, out) => {
          out.copy(_mintLight);
        },
        widthSpan,
        0.044 + (1 - cancelProgress) * 0.02,
        0,
        0.05
      );
    }
  };

  return {
    root,
    noiseRibbon: noise.mesh,
    antiRibbon: anti.mesh,
    sumRibbon: sum.mesh,
    zeroAxisLine,
    cancelFlashLine,
    cancelFlashMat,
    update,
  };
};

/**
 * SCENE 3A & 3B: Luxury Swiss Precision Acoustic Chronograph (15 μs) +
 * Sculpted Curved Almond Golden Blink Aperture vs Blinding Jade-Mint Photon Orbit (20,000×)
 */
export const createChronoRings3D = (textures: AncTextureSuite): ChronoRingsRig => {
  const root = new THREE.Group();

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe4ee,
    roughness: 0.16,
    metalness: 0.94,
    clearcoat: 0.45,
  });

  const darkRingMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c1322,
    roughness: 0.22,
    metalness: 0.72,
    clearcoat: 0.8,
  });

  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x10d994,
    emissive: 0x10d994,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4af37,
    emissive: 0x926c15,
    emissiveIntensity: 0.28,
    roughness: 0.2,
    metalness: 0.94,
  });

  // Outer Machined Chronograph Dial Ring + 60 Etched Radial Tick Marks
  const outerRing = new THREE.Group();
  outerRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.032, 18, 96), titaniumMat));
  outerRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.045, 16, 96), darkRingMat));
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isMajor = i % 5 === 0;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.026 : 0.011, isMajor ? 0.14 : 0.065, 0.02),
      isMajor ? emeraldMat : titaniumMat
    );
    const r = isMajor ? 1.32 : 1.36;
    tick.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.03);
    tick.rotation.z = a - Math.PI / 2;
    outerRing.add(tick);
  }
  root.add(outerRing);

  // Mid Gimbal Sapphire Ring with machined cylindrical index pins (zero sci-fi octahedrons)
  const midRing = new THREE.Group();
  midRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.018, 16, 72), titaniumMat));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 16), emeraldMat);
    pin.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
    pin.rotation.z = a - Math.PI / 2;
    midRing.add(pin);
  }
  root.add(midRing);

  // Inner Precision Ring
  const innerRing = new THREE.Group();
  innerRing.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.016, 14, 64), emeraldMat));
  root.add(innerRing);

  // Razor-Thin Luminous Jade Sweep Hand
  const sweepHand = new THREE.Group();
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.32, 0.02), emeraldMat);
  needle.position.set(0, 0.56, 0.05);
  sweepHand.add(needle);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 24), titaniumMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.05;
  sweepHand.add(hub);
  root.add(sweepHand);

  // Lock Pulse Ring at f=480
  const lockPulseMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lockPulseRing = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.62, 72), lockPulseMat);
  root.add(lockPulseRing);

  // =========================================================================
  // Scene 3B: Sculpted Curved Almond Golden Blink Aperture (zero crude boxes!)
  // =========================================================================
  const blinkGroup = new THREE.Group();
  blinkGroup.visible = false;

  // Machined circular gold bezel frame
  const eyeOuter = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.026, 18, 72), goldMat);
  blinkGroup.add(eyeOuter);

  // Sculpted obsidian outer housing ring so eyelid edges sit seamlessly inside the circular bezel
  const eyeHousing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.04, 72), darkRingMat);
  eyeHousing.position.z = 0.09;
  blinkGroup.add(eyeHousing);

  // Luminous golden iris aperture rings
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    emissive: 0xd97706,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.68,
  });
  const blinkIrisCore = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.44, 56), irisMat);
  blinkGroup.add(blinkIrisCore);

  const irisThinRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.01, 12, 56), goldMat);
  irisThinRing.position.z = 0.01;
  blinkGroup.add(irisThinRing);

  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x070b14,
    roughness: 0.14,
    metalness: 0.32,
    clearcoat: 0.92,
  });

  // Helper to build a sculpted curved almond eyelid crescent (fits cleanly inside r = 0.96 circle)
  const buildCurvedEyelid = (isTop: boolean): THREE.Group => {
    const lidGrp = new THREE.Group();
    const sgn = isTop ? 1 : -1;
    const r = 0.95;

    // Curved semicircular obsidian shutter lid whose inner lip curves gently like an almond eyelid
    const lidShape = new THREE.Shape();
    lidShape.moveTo(-r, 0);
    // Inner curved eyelid margin
    lidShape.quadraticCurveTo(0, sgn * 0.24, r, 0);
    // Outer semicircular perimeter arc hugging the gold circular bezel
    lidShape.absarc(0, 0, r, 0, Math.PI, !isTop);
    lidShape.closePath();

    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 4,
      curveSegments: 32,
    });
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.position.z = 0.02;
    lidGrp.add(lidMesh);

    // Matching delicate curved brushed-gold lash rim tracing the inner almond arc
    const rimCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-r * 0.96, 0, 0.065),
      new THREE.Vector3(0, sgn * 0.24, 0.065),
      new THREE.Vector3(r * 0.96, 0, 0.065)
    );
    const rimMesh = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 36, 0.016, 10, false), goldMat);
    lidGrp.add(rimMesh);

    return lidGrp;
  };

  // Upper & lower curved almond eyelids sweep vertically toward y=0 while scaling curve flat on closure
  const blinkTopLid = buildCurvedEyelid(true);
  blinkTopLid.position.set(0, 0.62, 0);
  blinkGroup.add(blinkTopLid);

  const blinkBottomLid = buildCurvedEyelid(false);
  blinkBottomLid.position.set(0, -0.62, 0);
  blinkGroup.add(blinkBottomLid);
  root.add(blinkGroup);

  // Scene 3B: Blindingly Fast Luminous Jade-Mint Photon Orbit (20,000× speed contrast!)
  const ancTurbine = new THREE.Group();
  ancTurbine.visible = false;
  const orbitTrack = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.011, 12, 96),
    new THREE.MeshBasicMaterial({
      color: 0x10d994,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  ancTurbine.add(orbitTrack);
  for (let i = 0; i < 16; i++) {
    const a = -i * 0.16;
    const t = 1 - i / 16;
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.glowSpriteMap,
        color: i < 2 ? 0xd1fae5 : 0x10d994,
        transparent: true,
        opacity: t * 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.06);
    sp.scale.setScalar(0.14 + t * 0.34);
    ancTurbine.add(sp);
  }
  root.add(ancTurbine);

  return {
    root,
    outerRing,
    midRing,
    innerRing,
    sweepHand,
    lockPulseRing,
    lockPulseMat,
    blinkGroup,
    blinkTopLid,
    blinkBottomLid,
    blinkIrisCore,
    ancTurbine,
  };
};

/**
 * SCENE 3C & 4B: Custom GLSL Fresnel Jade-Mint Acoustic Shield Dome (3C) +
 * Architectural Warm Brushed-Alabaster Daylight Louvers & Volumetric Golden Sunlight Shafts (4B)
 */
export const createEarSanctuary3D = (): EarSanctuaryRig => {
  const root = new THREE.Group();

  // Custom GLSL Fresnel Translucent Jade-Mint Acoustic Shield Sphere (3C)
  const shieldMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x10d994) },
      uOpacity: { value: 0.88 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float ndotv = abs(dot(normalize(vNormal), normalize(vViewPos)));
        float fresnel = pow(1.0 - ndotv, 2.7);
        vec3 col = mix(uColor, vec3(0.88, 1.0, 0.96), fresnel * 0.7);
        float alpha = (0.04 + fresnel * 0.8) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 48, 36), shieldMat);
  root.add(shieldDome);

  const shieldRimMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.016, 16, 72), shieldRimMat);
  root.add(shieldRim);

  // Calm Champagne-Gold Inner Sanctuary Core (protected eardrum stillness)
  const coreGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 1.05,
    roughness: 0.14,
    metalness: 0.42,
  });
  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 24), coreGlowMat);
  root.add(coreOrb);

  // 4 Incoming Coral-Crimson Acoustic Threat Rings that dissolve upon hitting the shield!
  const incomingRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.02, 14, 48),
      new THREE.MeshBasicMaterial({
        color: 0xe84252,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    r.rotation.y = Math.PI / 2;
    incomingRings.push(r);
    root.add(r);
  }

  // Scene 4B: Warm Architectural Brushed-Alabaster & Champagne Daylight Louvers
  const louversGroup = new THREE.Group();
  louversGroup.visible = false;
  const louverMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5dfd5,
    roughness: 0.34,
    metalness: 0.16,
    clearcoat: 0.25,
    clearcoatRoughness: 0.32,
  });
  const louverTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.26,
    metalness: 0.88,
  });

  // Tapered aerodynamic architectural slat cross-section
  const slatShape = makeRoundedRectShape(0.54, 0.055, 0.024);
  const slatGeo = new THREE.ExtrudeGeometry(slatShape, {
    depth: 4.8,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  slatGeo.center();
  slatGeo.rotateX(Math.PI / 2);

  const louvers: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const blade = new THREE.Mesh(slatGeo, louverMat);
    blade.position.set((i - 3) * 0.62, 0.1, -1.65);
    // Delicate brushed-champagne accent edge along each architectural louver
    const edgeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 4.82, 0.062), louverTrimMat);
    edgeStrip.position.set(0.27, 0, 0);
    blade.add(edgeStrip);
    louvers.push(blade);
    louversGroup.add(blade);
  }

  // Soft Diagonal Volumetric Golden Sunlight Shafts streaming through open slats (4B)
  const sunBeamsGroup = new THREE.Group();
  const sunBeamMat = new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 0.0 },
      uColor: { value: new THREE.Color(0xfff3d1) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float across = sin(vUv.x * 3.14159265);
        float along = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float alpha = pow(across, 1.6) * along * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const beamGeo = new THREE.PlaneGeometry(0.78, 5.2);
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(beamGeo, sunBeamMat);
    beam.position.set(-1.35 + i * 0.92, 0.35, -1.15 + (i % 2) * 0.15);
    beam.rotation.z = -0.34;
    sunBeamsGroup.add(beam);
  }
  louversGroup.add(sunBeamsGroup);
  root.add(louversGroup);

  return {
    root,
    shieldDome,
    shieldMat,
    shieldRim,
    shieldRimMat,
    coreOrb,
    coreGlowMat,
    incomingRings,
    louversGroup,
    louvers,
    sunBeamsGroup,
    sunBeamMat,
  };
};

/**
 * Sleek Brushed-Titanium & Sapphire-Glass Smartphone (Scenes 5C & 6A)
 */
export const createSmartphone3D = (textures: AncTextureSuite): SmartphoneRig => {
  const root = new THREE.Group();

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2232,
    roughness: 0.2,
    metalness: 0.88,
    clearcoat: 0.65,
  });

  const phoneShape = makeRoundedRectShape(1.52, 2.94, 0.22);
  const bodyGeo = new THREE.ExtrudeGeometry(phoneShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 6,
    curveSegments: 14,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, frameMat);
  bodyMesh.castShadow = true;
  root.add(bodyMesh);

  // Landscape Cinema OLED Screen (Scene 5C) — exact native 2.76 x 1.38 geometry with scale = 1
  const cinemaMat = new THREE.MeshBasicMaterial({ map: textures.cinemaScreen });
  const cinemaMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.76, 1.38), cinemaMat);
  cinemaMesh.position.set(0, 0, 0.074);
  cinemaMesh.rotation.z = -Math.PI / 2;
  cinemaMesh.visible = false;
  root.add(cinemaMesh);

  // Portrait Soundcore App OLED Screen (Scene 6A)
  const appMat = new THREE.MeshBasicMaterial({ map: textures.soundcoreApp });
  const appMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 2.78), appMat);
  appMesh.position.set(0, 0, 0.074);
  appMesh.visible = true;
  root.add(appMesh);

  return { root, cinemaMesh, appMesh };
};

/**
 * SCENE 5A: Fractured Dark-Obsidian Glass Price Monolith (+18M TOMAN)
 * Shards hover seamlessly together as one cold luxury slab, then shatter gracefully at f=1002..1024!
 */
export const createPriceMonolith3D = (textures: AncTextureSuite): PriceMonolithRig => {
  const root = new THREE.Group();
  const shards: PriceMonolithRig['shards'] = [];

  const cols = 3;
  const rows = 4;
  const totalW = 2.4;
  const totalH = 2.8;
  const shardW = totalW / cols;
  const shardH = totalH / rows;

  const sideMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b101d,
    roughness: 0.14,
    metalness: 0.65,
    clearcoat: 0.9,
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellGroup = new THREE.Group();
      const bx = (c - (cols - 1) / 2) * shardW;
      const by = (r - (rows - 1) / 2) * shardH;

      const geo = new THREE.BoxGeometry(shardW - 0.018, shardH - 0.018, 0.24);
      const uv = geo.attributes.uv;
      const u0 = c / cols;
      const u1 = (c + 1) / cols;
      const v0 = r / rows;
      const v1 = (r + 1) / rows;
      uv.setXY(16, u0, v1);
      uv.setXY(17, u1, v1);
      uv.setXY(18, u0, v0);
      uv.setXY(19, u1, v0);
      uv.needsUpdate = true;

      const frontMat = new THREE.MeshPhysicalMaterial({
        map: textures.priceMonolith,
        roughness: 0.18,
        metalness: 0.35,
        clearcoat: 0.85,
      });

      const mesh = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
      mesh.castShadow = true;
      cellGroup.add(mesh);
      cellGroup.position.set(bx, by, 0);
      root.add(cellGroup);

      const angle = Math.atan2(by + 0.15, bx + (c === 1 ? 0.22 : 0));
      const speed = 2.4 + ((r * 3 + c) % 4) * 0.55;
      shards.push({
        mesh: cellGroup,
        basePos: new THREE.Vector3(bx, by, 0),
        flyDir: new THREE.Vector3(Math.cos(angle) * speed, Math.sin(angle) * speed + 0.4, 1.4 + (r % 2) * 0.9),
        spinAxis: new THREE.Vector3(
          Math.sin(r * 1.7 + c),
          Math.cos(c * 2.1 + r),
          Math.sin((r + c) * 1.3)
        ).normalize(),
      });
    }
  }

  return { root, shards };
};

/**
 * SCENE 5B: Luxury Frosted-Glass Twin Energy Pillars (10h Earbuds + 35h Case = 45h)
 * + Brushed-Gold Orbital Sun/Moon Cycle Arc
 */
export const createBatteryCore3D = (): BatteryCoreRig => {
  const root = new THREE.Group();

  const glassShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.65,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
  });

  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2232,
    roughness: 0.2,
    metalness: 0.88,
  });

  const buildPillar = (x: number, height: number, fillHex: number): THREE.Mesh => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);

    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, height, 32), glassShellMat);
    shell.position.y = height / 2;
    g.add(shell);

    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 32), capMat);
    botCap.position.y = 0.04;
    g.add(botCap);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 32), capMat);
    topCap.position.y = height - 0.04;
    g.add(topCap);

    const fillGeo = new THREE.CylinderGeometry(0.185, 0.185, height - 0.16, 28);
    fillGeo.translate(0, (height - 0.16) / 2, 0);
    const fillMat = new THREE.MeshStandardMaterial({
      color: fillHex,
      emissive: fillHex,
      emissiveIntensity: 0.72,
      roughness: 0.16,
      metalness: 0.15,
    });
    const fillMesh = new THREE.Mesh(fillGeo, fillMat);
    fillMesh.position.y = 0.08;
    g.add(fillMesh);

    root.add(g);
    return fillMesh;
  };

  // Left: 10h Earbuds pillar (jade-mint), Right: 35h Case pillar (deep cobalt)
  const budCellFill = buildPillar(-0.46, 1.15, 0x058c60);
  const caseCellFill = buildPillar(0.46, 1.92, 0x0284c7);

  const ringOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.015, 14, 72),
    new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.2,
      metalness: 0.92,
    })
  );
  ringOrbit.position.set(0, 0.95, -0.1);
  ringOrbit.rotation.x = 1.15;
  root.add(ringOrbit);

  const dayNightOrbit = new THREE.Group();
  dayNightOrbit.position.set(0, 0.95, -0.1);
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xd97706, emissiveIntensity: 1.25 })
  );
  sunOrb.position.set(1.38, 0, 0);
  dayNightOrbit.add(sunOrb);

  const moonOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.1 })
  );
  moonOrb.position.set(-1.38, 0, 0);
  dayNightOrbit.add(moonOrb);
  root.add(dayNightOrbit);

  return { root, budCellFill, caseCellFill, ringOrbit, dayNightOrbit };
};

/**
 * Physically-Motivated Acoustic Micro-Particles (used ONLY in 2A mic inflow, 4A transient burst, 4B sunlit motes)
 */
export const createAcousticParticles3D = (): AcousticParticlesRig => {
  const count = 72;
  const geo = new THREE.IcosahedronGeometry(0.026, 1);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seeds[i * 4 + 0] = Math.sin(i * 12.9898) * 0.5 + 0.5;
    seeds[i * 4 + 1] = Math.sin(i * 78.233 + 1.3) * 0.5 + 0.5;
    seeds[i * 4 + 2] = Math.sin(i * 37.719 + 2.7) * 0.5 + 0.5;
    seeds[i * 4 + 3] = Math.sin(i * 93.173 + 0.5) * 0.5 + 0.5;
  }

  const update: AcousticParticlesRig['update'] = ({ frame, mode, progress, freezeFactor, center }) => {
    const t = frame * 0.03 * (1 - freezeFactor * 0.94);

    for (let i = 0; i < count; i++) {
      const s0 = seeds[i * 4 + 0];
      const s1 = seeds[i * 4 + 1];
      const s2 = seeds[i * 4 + 2];
      const s3 = seeds[i * 4 + 3];

      let x = center.x;
      let y = center.y;
      let z = center.z;
      let sc = 0.45 + s3 * 0.65;

      if (mode === 'micInflow') {
        // Coral-amber sound droplets curving magnetically into the earbud MEMS mic!
        const u = ((s0 + frame * 0.022) % 1 + 1) % 1;
        const startX = -3.4 - s1 * 1.2;
        const startY = (s2 - 0.5) * 2.4 + center.y;
        const startZ = (s3 - 0.5) * 1.4;
        const easeU = u * u;
        x = startX + (center.x - startX) * easeU;
        y = startY + (center.y - startY) * easeU + Math.sin(u * Math.PI * 3 + s1 * 6) * (1 - u) * 0.24;
        z = startZ + (center.z - startZ) * easeU;
        sc = (1 - easeU * 0.55) * (0.55 + s3 * 0.5);
        _color.setHex(i % 3 === 0 ? 0xeab308 : 0xe84252);
      } else if (mode === 'spikeBurst') {
        // Brief champagne-amber transient shock spray radiating from the 95 dB spike
        const a = s0 * Math.PI * 2;
        const r = 0.2 + progress * (1.1 + s2 * 2.2);
        x = center.x + Math.cos(a) * r;
        y = center.y + Math.sin(a) * r;
        z = center.z + (s3 - 0.5) * 0.8;
        sc = Math.max(0.01, (1 - progress * 0.8) * (0.45 + s1 * 0.65));
        _color.setHex(i % 2 === 0 ? 0xeab308 : 0xf46a78);
      } else if (mode === 'goldenAmbient') {
        // Gentle warm sunlit dust motes floating through open alabaster louvers
        x = center.x + (s0 - 0.5) * 5.0 + Math.sin(t + s1 * 6) * 0.28;
        y = center.y + (s1 - 0.5) * 4.2 + Math.cos(t * 0.8 + s2 * 6) * 0.22;
        z = center.z + (s2 - 0.5) * 2.4;
        sc = (0.35 + s3 * 0.55) * progress;
        _color.setHex(0xfef3c7);
      } else {
        sc = 0.0001;
        _color.setHex(0x10d994);
      }

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
      mesh.setColorAt(i, _color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return { mesh, count, seeds, update };
};
