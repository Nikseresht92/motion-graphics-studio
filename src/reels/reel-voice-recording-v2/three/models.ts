import * as THREE from 'three';
import type { VoiceTextureSuite } from './proceduralTextures';

export interface VoicePhoneRig {
  root: THREE.Group;
  audioRings: THREE.Mesh[];
}

export interface AcousticHeadRig {
  root: THREE.Group;
  outerShellMat: THREE.MeshPhysicalMaterial;
  rimOutlineMat: THREE.MeshBasicMaterial;
  boneArchMat: THREE.MeshStandardMaterial;
  cochleaMat: THREE.MeshStandardMaterial;
  eardrumMat: THREE.MeshStandardMaterial;
  vocalCoreMat: THREE.MeshStandardMaterial;
  vocalWaveRings: THREE.Mesh[];
  bonePulseRings: THREE.Mesh[];
  airEarRings: THREE.Mesh[];
  cochleaGroup: THREE.Group;
}

export interface StudioMicRig {
  root: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
  micWaveRings: THREE.Mesh[];
}

export interface Spectrum3DRig {
  root: THREE.Group;
  airBars: THREE.Mesh[];
  boneBars: THREE.Mesh[];
  boneBarMats: THREE.MeshStandardMaterial[];
}

export interface ChannelMixerRig {
  root: THREE.Group;
  boneFaderCap: THREE.Mesh;
  boneFaderMat: THREE.MeshStandardMaterial;
}

export interface ConversationRig {
  root: THREE.Group;
  speakerBust: THREE.Group;
  listenerBust: THREE.Group;
  flowWaves: THREE.Mesh[];
  ribbonDots: THREE.Mesh[];
  haloRing: THREE.Mesh;
}

export interface StudioDaisRig {
  root: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  outerRingMat: THREE.MeshBasicMaterial;
}

const createRoundedRectShape = (w: number, h: number, r: number): THREE.Shape => {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
};

/**
 * Precision sculpted classical-modern human side-profile Bezier silhouette (facing +X).
 * Produces an iconic, Apple Spatial Audio / museum-sculpture bust with ZERO creepy skull features!
 */
const createHumanProfileShape = (): THREE.Shape => {
  const s = new THREE.Shape();
  // Start at back-bottom of shoulder bust
  s.moveTo(-1.12, -2.28);
  // Smooth curve up back of shoulder into nape of neck
  s.bezierCurveTo(-1.05, -1.82, -0.78, -1.65, -0.66, -1.32);
  // Back of neck rising gracefully to occiput (back of head)
  s.bezierCurveTo(-0.56, -1.0, -0.78, -0.58, -1.04, -0.18);
  // Sweeping curve around back & crown of cranium
  s.bezierCurveTo(-1.38, 0.35, -1.32, 1.18, -0.72, 1.56);
  // Crown to high forehead
  s.bezierCurveTo(-0.18, 1.88, 0.56, 1.72, 0.88, 1.24);
  // Forehead down to gentle brow ridge
  s.bezierCurveTo(1.02, 1.0, 1.04, 0.78, 1.02, 0.6);
  // Subtle nasal bridge indentation to elegant sculpted nose tip
  s.bezierCurveTo(1.0, 0.46, 1.18, 0.24, 1.32, 0.04);
  // Soft rounded nose tip & philtrum
  s.bezierCurveTo(1.36, -0.05, 1.24, -0.14, 1.08, -0.16);
  // Subtle upper lip
  s.bezierCurveTo(1.16, -0.24, 1.16, -0.34, 1.05, -0.39);
  // Subtle lower lip & chin dip
  s.bezierCurveTo(1.14, -0.45, 1.12, -0.56, 1.01, -0.64);
  // Smooth sculpted chin contour
  s.bezierCurveTo(1.06, -0.76, 1.0, -0.94, 0.82, -0.99);
  // Clean jawline curving cleanly into front throat
  s.bezierCurveTo(0.56, -1.06, 0.34, -1.06, 0.26, -1.34);
  // Front neck curving down into sculpted collar/chest bust
  s.bezierCurveTo(0.22, -1.64, 0.58, -1.84, 0.96, -2.28);
  // Flat museum pedestal bottom cut
  s.lineTo(-1.12, -2.28);
  return s;
};

/**
 * Circular Architectural Floating Studio Dais (replaces harsh flat infinite grid horizon).
 */
export const createStudioDais3D = (): StudioDaisRig => {
  const root = new THREE.Group();

  const discMat = new THREE.MeshStandardMaterial({
    color: 0x060b16,
    roughness: 0.42,
    metalness: 0.65,
    envMapIntensity: 0.22,
  });
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.26, 64), discMat);
  baseDisc.position.set(0, -0.14, 0);
  root.add(baseDisc);

  const upperDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(3.55, 3.72, 0.08, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0b1424,
      roughness: 0.36,
      metalness: 0.7,
      envMapIntensity: 0.24,
    })
  );
  upperDeck.position.set(0, 0.03, 0);
  root.add(upperDeck);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.62, 0.025, 10, 72), ringMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.set(0, 0.06, 0);
  root.add(innerRing);

  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.32,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.022, 10, 72), outerRingMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.set(0, -0.01, 0);
  root.add(outerRing);

  return { root, ringMat, outerRingMat };
};

/**
 * 1. Brushed Titanium Smartphone playing animated Voice Message (glare-free OLED + metallic chassis).
 */
export const createVoicePhone3D = (textures: VoiceTextureSuite): VoicePhoneRig => {
  const root = new THREE.Group();

  const bodyShape = createRoundedRectShape(1.58, 3.14, 0.22);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  bodyGeo.translate(0, 0, -0.075);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.26,
    metalness: 0.88,
    envMapIntensity: 0.8,
  });
  const chassis = new THREE.Mesh(bodyGeo, titaniumMat);
  root.add(chassis);

  const bezelShape = createRoundedRectShape(1.48, 3.02, 0.17);
  const bezel = new THREE.Mesh(
    new THREE.ShapeGeometry(bezelShape),
    new THREE.MeshBasicMaterial({ color: 0x020617 })
  );
  bezel.position.set(0, 0, 0.112);
  root.add(bezel);

  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.08), titaniumMat);
  powerBtn.position.set(0.83, 0.42, 0);
  root.add(powerBtn);
  const volBtn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.08), titaniumMat);
  volBtn.position.set(-0.83, 0.46, 0);
  root.add(volBtn);

  // Glare-free, razor-sharp self-lit OLED Display
  const screenMat = new THREE.MeshBasicMaterial({
    map: textures.phoneScreen.texture,
    toneMapped: false,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.9), screenMat);
  screen.position.set(0, 0, 0.118);
  root.add(screen);

  const camIsland = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.6, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 })
  );
  camIsland.position.set(-0.36, 1.05, -0.12);
  root.add(camIsland);

  const audioRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.028, 10, 56), rMat);
    ring.position.set(0, 0.35, -0.16);
    root.add(ring);
    audioRings.push(ring);
  }

  return { root, audioRings };
};

/**
 * 2. Sleek Apple-Spatial-Audio Grade 3D Sculpted Crystal Acoustic Head Bust:
 *    - Smooth continuous sculpted human profile (NO creepy skull, NO hollow eye holes, NO skeleton!)
 *    - Luminous edge contour tube tracing the refined human profile
 *    - Clean futuristic golden cranial resonance dome & acoustic jaw bridge inside
 *    - Glowing throat vocal-cord harmonic emitter + jeweled 2.5-turn 3D spiral cochlea!
 */
export const createAcousticHead3D = (): AcousticHeadRig => {
  const root = new THREE.Group();
  const profileShape = createHumanProfileShape();

  // Outer Smoked-Sapphire Frosted Crystal Sculpted Bust
  const bustGeo = new THREE.ExtrudeGeometry(profileShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.16,
    bevelSegments: 10,
    curveSegments: 28,
  });
  bustGeo.translate(0, 0, -0.21);

  const outerShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    emissive: 0x0c2448,
    emissiveIntensity: 0.38,
    roughness: 0.22,
    metalness: 0.15,
    envMapIntensity: 0.72,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const bustMesh = new THREE.Mesh(bustGeo, outerShellMat);
  root.add(bustMesh);

  // Crisp Luminous Rim Contour Ribbon tracing the sculpted human profile on front & back faces!
  const pts2D = profileShape.getPoints(96);
  const rimPts3D = pts2D.map((p) => new THREE.Vector3(p.x, p.y, 0.34));
  const rimCurve = new THREE.CatmullRomCurve3(rimPts3D, true);
  const rimOutlineMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.78,
  });
  const frontRim = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 110, 0.022, 8, true), rimOutlineMat);
  root.add(frontRim);

  // Sleek Brushed-Metal Sculptural Pedestal Plinth anchoring the bust
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.38, 0.14, 0.88),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.82,
      envMapIntensity: 0.7,
    })
  );
  plinth.position.set(-0.08, -2.42, 0);
  root.add(plinth);

  // INTERNAL FUTURISTIC BONE-RESONANCE ARCHITECTURE (Sleek golden acoustic dome & jawline conductor — ZERO horror!)
  const boneArchMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.26,
    metalness: 0.55,
    transparent: true,
    opacity: 0.92,
  });

  const internalResonanceGroup = new THREE.Group();

  // 1) Smooth Sweeping Cranial Acoustic Dome Arc (symbolizing skull vault resonance cleanly & beautifully!)
  const cranialArcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, 0.12, 0),
    new THREE.Vector3(-0.96, 0.88, 0),
    new THREE.Vector3(-0.32, 1.38, 0),
    new THREE.Vector3(0.45, 1.24, 0),
    new THREE.Vector3(0.76, 0.74, 0),
  ]);
  const cranialMainArc = new THREE.Mesh(
    new THREE.TubeGeometry(cranialArcCurve, 44, 0.078, 12, false),
    boneArchMat
  );
  internalResonanceGroup.add(cranialMainArc);

  // 2) Parallel Secondary Inner Cranial Harmonic Arc (gives architectural layered depth!)
  const cranialInnerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, 0.22, 0),
    new THREE.Vector3(-0.68, 0.76, 0),
    new THREE.Vector3(-0.2, 1.1, 0),
    new THREE.Vector3(0.36, 0.96, 0),
  ]);
  const cranialInnerArc = new THREE.Mesh(
    new THREE.TubeGeometry(cranialInnerCurve, 34, 0.042, 10, false),
    boneArchMat
  );
  internalResonanceGroup.add(cranialInnerArc);

  // 3) Graceful Curved Jaw-to-Ear Acoustic Conduction Bridge (vocal chamber -> jawbone -> temporal ear!)
  const jawBridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -1.28, 0),
    new THREE.Vector3(0.44, -0.86, 0),
    new THREE.Vector3(0.28, -0.46, 0.1),
    new THREE.Vector3(-0.22, -0.02, 0.24),
  ]);
  const jawBridge = new THREE.Mesh(
    new THREE.TubeGeometry(jawBridgeCurve, 36, 0.062, 10, false),
    boneArchMat
  );
  internalResonanceGroup.add(jawBridge);

  // 4) Direct Cranial-to-Cochlea Bridge Waveguide
  const templeBridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, 0.56, 0),
    new THREE.Vector3(-0.46, 0.28, 0.14),
    new THREE.Vector3(-0.22, -0.02, 0.24),
  ]);
  const templeBridge = new THREE.Mesh(
    new THREE.TubeGeometry(templeBridgeCurve, 22, 0.048, 10, false),
    boneArchMat
  );
  internalResonanceGroup.add(templeBridge);

  root.add(internalResonanceGroup);

  // LUMINOUS VOCAL-CORD HARMONIC EMITTER IN THROAT (Sleek glowing acoustic core + pulse bars!)
  const vocalCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.2,
  });
  const vocalCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 16), vocalCoreMat);
  vocalCore.position.set(-0.08, -1.32, 0.12);
  root.add(vocalCore);

  const vocalWaveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.18 + i * 0.1, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.65 - i * 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    r.position.set(-0.08, -1.32, 0.14);
    root.add(r);
    vocalWaveRings.push(r);
  }

  // JEWELED 3D 2.5-TURN SPIRAL COCHLEA & EARDRUM RING (Crisp focal point on front +Z face!)
  const cochleaGroup = new THREE.Group();
  cochleaGroup.position.set(-0.24, -0.02, 0.34);

  // Subtle recessed ear halo ring
  const earFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.018, 10, 36),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
    })
  );
  cochleaGroup.add(earFrame);

  const spiralPts: THREE.Vector3[] = [];
  const turns = 2.5;
  const steps = 54;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const radius = 0.32 * (1 - t * 0.78);
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, t * 0.1));
  }
  const cochleaCurve = new THREE.CatmullRomCurve3(spiralPts);
  const cochleaMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.25,
  });
  const cochleaSpiral = new THREE.Mesh(
    new THREE.TubeGeometry(cochleaCurve, 50, 0.044, 10, false),
    cochleaMat
  );
  cochleaGroup.add(cochleaSpiral);

  const eardrumMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.0,
    roughness: 0.2,
    transparent: true,
    opacity: 0.85,
  });
  const eardrum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), eardrumMat);
  eardrum.rotation.x = Math.PI / 2;
  eardrum.position.set(0.28, -0.04, 0.12);
  cochleaGroup.add(eardrum);
  root.add(cochleaGroup);

  // 5 Rising Warm-Gold Bone-Conduction Wave Rings traveling smoothly up from throat through cranial arch!
  const bonePulseRings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 8, 36), mat);
    ring.rotation.x = Math.PI / 2;
    root.add(ring);
    bonePulseRings.push(ring);
  }

  // 5 Graceful Cyan Air-Conduction Rings looping from mouth (+X) cleanly around the outside into the ear!
  const airEarRings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), mat);
    root.add(ring);
    airEarRings.push(ring);
  }

  return {
    root,
    outerShellMat,
    rimOutlineMat,
    boneArchMat,
    cochleaMat,
    eardrumMat,
    vocalCoreMat,
    vocalWaveRings,
    bonePulseRings,
    airEarRings,
    cochleaGroup,
  };
};

/**
 * 3. Luxury Studio Condenser Microphone + Shock Mount + Pop Filter + Cyan Air Wave Rings (Scene 2).
 */
export const createStudioMic3D = (textures: VoiceTextureSuite): StudioMicRig => {
  const root = new THREE.Group();

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.45,
    envMapIntensity: 0.65,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.24,
    metalness: 0.88,
    envMapIntensity: 0.85,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.9,
    envMapIntensity: 0.85,
  });
  const meshGrilleMat = new THREE.MeshStandardMaterial({
    map: textures.micMeshMap,
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.8,
    envMapIntensity: 0.75,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.88, 0.18, 28), matteBlackMat);
  base.position.set(0, -2.35, 0);
  root.add(base);

  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.088, 2.0, 16), chromeMat);
  standPole.position.set(0, -1.3, 0);
  root.add(standPole);

  const shockOuter = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.044, 10, 28), matteBlackMat);
  shockOuter.rotation.x = Math.PI / 2;
  shockOuter.position.set(0, -0.22, 0);
  root.add(shockOuter);

  const shockUpper = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 10, 28), matteBlackMat);
  shockUpper.rotation.x = Math.PI / 2;
  shockUpper.position.set(0, 0.28, 0);
  root.add(shockUpper);

  const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 1.32, 24), matteBlackMat);
  micBody.position.set(0, 0.08, 0);
  root.add(micBody);

  const brassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 24), brassMat);
  brassRing.position.set(0, 0.72, 0);
  root.add(brassRing);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 28), ledMat);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.set(0, 0.54, 0);
  root.add(ledRing);

  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.4, 12, 22), meshGrilleMat);
  capsule.position.set(0, 1.12, 0);
  root.add(capsule);

  const popFrame = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.034, 10, 28), matteBlackMat);
  popFrame.rotation.y = Math.PI / 2;
  popFrame.position.set(-0.72, 1.08, 0);
  root.add(popFrame);

  const popMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 24),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.9,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
    })
  );
  popMesh.rotation.y = Math.PI / 2;
  popMesh.position.set(-0.72, 1.08, 0);
  root.add(popMesh);

  const micWaveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const wMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 28), wMat);
    ring.rotation.y = Math.PI / 2;
    root.add(ring);
    micWaveRings.push(ring);
  }

  return { root, ledMat, micWaveRings };
};

/**
 * 4. Portrait-Fitted 24-Band 3D Dual-Layer Acoustic Equalizer Stage.
 */
export const createSpectrum3D = (): Spectrum3DRig => {
  const root = new THREE.Group();

  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.22, 1.2),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.38,
      metalness: 0.72,
      envMapIntensity: 0.55,
    })
  );
  basePlate.position.set(0, -0.13, 0);
  root.add(basePlate);

  const trimStrip = new THREE.Mesh(
    new THREE.BoxGeometry(5.06, 0.036, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  trimStrip.position.set(0, -0.04, 0.61);
  root.add(trimStrip);

  const airMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.72,
    roughness: 0.26,
    metalness: 0.28,
    envMapIntensity: 0.4,
  });

  const barGeo = new THREE.BoxGeometry(0.135, 1.0, 0.24);
  barGeo.translate(0, 0.5, 0);

  const airBars: THREE.Mesh[] = [];
  const boneBars: THREE.Mesh[] = [];
  const boneBarMats: THREE.MeshStandardMaterial[] = [];

  const count = 24;
  for (let i = 0; i < count; i++) {
    const ratio = i / (count - 1);
    const x = -2.28 + ratio * 4.56;
    const zCurve = Math.pow(ratio - 0.5, 2) * 0.8;

    const airBar = new THREE.Mesh(barGeo, airMat);
    airBar.position.set(x, 0, zCurve);
    root.add(airBar);
    airBars.push(airBar);

    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.92,
      roughness: 0.26,
      metalness: 0.22,
      envMapIntensity: 0.35,
      transparent: true,
      opacity: 0.96,
    });
    const boneBar = new THREE.Mesh(barGeo, boneMat);
    boneBar.position.set(x, 0, zCurve + 0.03);
    root.add(boneBar);
    boneBars.push(boneBar);
    boneBarMats.push(boneMat);
  }

  return { root, airBars, boneBars, boneBarMats };
};

/**
 * 5. Dual-Channel Studio Acoustic Mixer Console with Glare-Free OLED Faceplate & Motorized Fader.
 */
export const createChannelMixer3D = (textures: VoiceTextureSuite): ChannelMixerRig => {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.74,
    envMapIntensity: 0.55,
  });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.88, 0.36), bodyMat);
  root.add(chassis);

  const faceMat = new THREE.MeshBasicMaterial({
    map: textures.mixerFace.texture,
    toneMapped: false,
  });
  const faceplate = new THREE.Mesh(new THREE.PlaneGeometry(3.78, 1.72), faceMat);
  faceplate.position.set(0, 0, 0.188);
  root.add(faceplate);

  const boneFaderMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.95,
    roughness: 0.28,
    metalness: 0.35,
    envMapIntensity: 0.4,
  });
  const boneFaderCap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.2), boneFaderMat);
  boneFaderCap.position.set(1.05, -0.39, 0.28);
  root.add(boneFaderCap);

  return { root, boneFaderCap, boneFaderMat };
};

/**
 * 6. Iconic Sleek 3D Sculpted Conversation Outro (Scene 5) —
 *    Two graceful sculpted pearl-glass human profile busts facing each other across
 *    a luminous acoustic harmonic wave ribbon + emerald natural-voice halo (ZERO egg-dolls!).
 */
export const createConversation3D = (): ConversationRig => {
  const root = new THREE.Group();
  const profileShape = createHumanProfileShape();
  const bustGeo = new THREE.ExtrudeGeometry(profileShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.13,
    bevelSegments: 8,
    curveSegments: 24,
  });
  bustGeo.translate(0, 0, -0.18);

  const pts2D = profileShape.getPoints(80);
  const rimPts = pts2D.map((p) => new THREE.Vector3(p.x, p.y, 0.29));
  const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 96, 0.022, 8, true);

  const makeSculptedProfileBust = (
    bodyHex: number,
    emissiveHex: number,
    rimHex: number,
    facing: 1 | -1
  ): THREE.Group => {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      color: bodyHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.18,
      envMapIntensity: 0.72,
    });
    const mesh = new THREE.Mesh(bustGeo, mat);
    g.add(mesh);

    const rim = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({ color: rimHex, transparent: true, opacity: 0.82 })
    );
    g.add(rim);

    // Subtle ear resonance accent circle on outer cheek
    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.022, 8, 28),
      new THREE.MeshBasicMaterial({ color: rimHex, transparent: true, opacity: 0.78 })
    );
    earRing.position.set(-0.22, -0.02, 0.31);
    g.add(earRing);

    g.scale.set(facing * 0.68, 0.68, 0.68);
    return g;
  };

  // Left Speaker Bust (Sleek Frosted Pearl-Cobalt facing right)
  const speakerBust = makeSculptedProfileBust(0x1e4e79, 0x0c2d52, 0x7dd3fc, 1);
  speakerBust.position.set(-1.56, 0.38, 0);
  root.add(speakerBust);

  // Right Listener Bust (Serene Frosted Emerald-Jade facing left)
  const listenerBust = makeSculptedProfileBust(0x134e4a, 0x08332f, 0x6ee7b7, -1);
  listenerBust.position.set(1.56, 0.38, 0);
  root.add(listenerBust);

  // Flowing 3D Emerald-Cyan Acoustic Wave Rings gliding seamlessly from Speaker to Listener!
  const flowWaves: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x34d399 : 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 8, 32), mat);
    ring.rotation.y = Math.PI / 2;
    root.add(ring);
    flowWaves.push(ring);
  }

  // Luminous 3D Harmonic Sine-Wave Ribbon Dots connecting both speakers cleanly
  const ribbonDots: THREE.Mesh[] = [];
  const dotGeo = new THREE.SphereGeometry(0.055, 12, 10);
  for (let i = 0; i < 18; i++) {
    const dotMat = new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xfcd34d : 0x34d399,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    root.add(dot);
    ribbonDots.push(dot);
  }

  // Delicate Glowing Emerald Natural-Voice Halo around Listener Bust
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.032, 10, 56),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloRing.position.set(1.56, 0.62, -0.35);
  root.add(haloRing);

  return { root, speakerBust, listenerBust, flowWaves, ribbonDots, haloRing };
};
