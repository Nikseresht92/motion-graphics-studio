import * as THREE from 'three';
import { REALISTIC_TOWERS } from '../math';
import type { ProceduralTextureSuite } from './proceduralTextures';

export interface AirlinerRig {
  root: THREE.Group;
  landingGearGroup: THREE.Group;
  fanBlades: THREE.Mesh[];
  strobeSprites: THREE.Sprite[];
  contrailGroup: THREE.Group;
}

export interface SmartphoneRig {
  root: THREE.Group;
  rfRings: THREE.Mesh[];
  batteryGlowMesh: THREE.Mesh;
  batteryGlowMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
}

export interface CarDashboardRig {
  root: THREE.Group;
  leftWoofer: THREE.Mesh;
  rightWoofer: THREE.Mesh;
  buzzArcs: THREE.Mesh[];
}

export interface CockpitRig {
  root: THREE.Group;
  headsetGroup: THREE.Group;
  headsetStaticRings: THREE.Mesh[];
  atcRadarDish: THREE.Group;
  atcClearanceRings: THREE.Mesh[];
  cabinInterferencePackets: THREE.Mesh[];
}

export interface CityTowerNode {
  id: number;
  position: THREE.Vector3;
  tipWorldPos: THREE.Vector3;
  beaconMat: THREE.MeshStandardMaterial;
  overloadRing: THREE.Mesh;
  overloadRingMat: THREE.MeshBasicMaterial;
  beamMesh: THREE.Mesh;
  beamMat: THREE.MeshBasicMaterial;
}

export interface AirportAndCityRig {
  root: THREE.Group;
  runwayGroup: THREE.Group;
  cityBuildings: THREE.InstancedMesh;
  towers: CityTowerNode[];
}

export interface StratosphereEarthRig {
  root: THREE.Group;
  earthMesh: THREE.Mesh;
  atmosphereMesh: THREE.Mesh;
  starsPoints: THREE.Points;
}

export interface SeatbackFinaleRig {
  root: THREE.Group;
  safetyCardGroup: THREE.Group;
  pocketPhoneSlot: THREE.Group;
}

export interface CloudFieldRig {
  root: THREE.Group;
  clusters: { group: THREE.Group; baseX: number; baseY: number; baseZ: number; speed: number }[];
}

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0, 0).
 */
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
 * 1. Composite Commercial Airliner (12+ parts, Lathe fuselage, swept Extrude wings, turbofans,
 *    retractable landing gear, cockpit glass, nav strobes, contrails).
 *    Oriented with nose pointing along +X (tail at -X), +Y up, wings spanning +/-Z.
 */
export const createAirliner3D = (textures: ProceduralTextureSuite): AirlinerRig => {
  const root = new THREE.Group();

  // Sculpted fuselage via LatheGeometry (Y is axis before rotating -PI/2 around Z so nose is +X)
  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -4.4), // Tail cone tip
    new THREE.Vector2(0.24, -3.7),
    new THREE.Vector2(0.56, -2.5),
    new THREE.Vector2(0.68, -1.6),
    new THREE.Vector2(0.7, 2.2),
    new THREE.Vector2(0.64, 2.95),
    new THREE.Vector2(0.46, 3.55),
    new THREE.Vector2(0.22, 4.02),
    new THREE.Vector2(0.001, 4.22), // Nose radome tip
  ];
  const fuselageGeo = new THREE.LatheGeometry(lathePts, 32);
  fuselageGeo.rotateZ(-Math.PI / 2); // +Y lathe axis -> +X nose direction
  const fuselageMat = new THREE.MeshStandardMaterial({
    map: textures.fuselageMap,
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.22,
  });
  const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  root.add(fuselage);

  // Dark tinted cockpit windshield wrap
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0b1526,
    roughness: 0.08,
    metalness: 0.55,
    emissive: 0x0c2444,
    emissiveIntensity: 0.45,
  });
  const cockpitGeo = new THREE.CylinderGeometry(0.42, 0.56, 0.52, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9);
  cockpitGeo.rotateZ(-Math.PI / 2);
  cockpitGeo.rotateX(Math.PI / 2);
  const cockpitWindow = new THREE.Mesh(cockpitGeo, glassMat);
  cockpitWindow.position.set(3.26, 0.2, 0);
  cockpitWindow.scale.set(1, 0.72, 1.02);
  root.add(cockpitWindow);

  // Swept Main Wings (ExtrudeGeometry airfoil planform)
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.44,
    metalness: 0.28,
  });
  const navyTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.32,
    metalness: 0.35,
  });
  const amberTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.26,
    metalness: 0.25,
    emissive: 0x78350f,
    emissiveIntensity: 0.22,
  });

  const makeWingSide = (side: 1 | -1) => {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.85, 0.45 * side);
    wingShape.lineTo(-0.95, 0.45 * side);
    wingShape.lineTo(-2.15, 4.1 * side);
    wingShape.lineTo(-1.45, 4.18 * side);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    wingGeo.rotateX(Math.PI / 2);
    const wingMesh = new THREE.Mesh(wingGeo, wingMat);
    wingMesh.position.set(0.2, -0.05, 0);
    wingMesh.rotation.x = side * -0.06; // Authentic upward dihedral
    wingMesh.castShadow = true;
    root.add(wingMesh);

    // Blended Sharklet Winglet
    const wingletGeo = new THREE.BoxGeometry(0.68, 0.62, 0.08);
    const winglet = new THREE.Mesh(wingletGeo, navyTrimMat);
    winglet.position.set(-1.55, 0.44, 4.14 * side);
    winglet.rotation.x = side * 0.26;
    winglet.rotation.z = -0.3;
    root.add(winglet);

    // Amber stripe on winglet
    const wStripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.09), amberTrimMat);
    wStripe.position.set(-1.55, 0.26, 4.11 * side);
    wStripe.rotation.x = side * 0.26;
    wStripe.rotation.z = -0.3;
    root.add(wStripe);
  };
  makeWingSide(1);
  makeWingSide(-1);

  // Vertical Stabilizer Tail Fin
  const finShape = new THREE.Shape();
  finShape.moveTo(-2.3, 0.45);
  finShape.lineTo(-4.15, 0.35);
  finShape.lineTo(-4.65, 2.28);
  finShape.lineTo(-3.82, 2.28);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  finGeo.translate(0, 0, -0.07);
  const finMesh = new THREE.Mesh(finGeo, navyTrimMat);
  finMesh.castShadow = true;
  root.add(finMesh);

  // Amber & Sky tail emblem accents
  const tailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.22), amberTrimMat);
  tailStripe.position.set(-3.98, 1.52, 0);
  tailStripe.rotation.z = 0.65;
  root.add(tailStripe);

  // Horizontal Tailplanes
  const makeTailplane = (side: 1 | -1) => {
    const tShape = new THREE.Shape();
    tShape.moveTo(-3.1, 0.2 * side);
    tShape.lineTo(-4.15, 0.2 * side);
    tShape.lineTo(-4.58, 1.68 * side);
    tShape.lineTo(-4.08, 1.72 * side);
    tShape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1,
    });
    tGeo.rotateX(Math.PI / 2);
    const tMesh = new THREE.Mesh(tGeo, wingMat);
    tMesh.position.set(0, 0.22, 0);
    root.add(tMesh);
  };
  makeTailplane(1);
  makeTailplane(-1);

  // Twin Underwing Turbofan Engines + Spinning Fan Blades
  const nacelleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.45,
  });
  const intakeRingMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.18,
    metalness: 0.88,
  });
  const coreDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.78,
  });
  const exhaustGlowMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.4,
    metalness: 0.6,
  });

  const fanBlades: THREE.Mesh[] = [];
  for (const side of [1, -1] as const) {
    const engineGroup = new THREE.Group();
    engineGroup.position.set(0.32, -0.44, 1.56 * side);

    // Pylon connecting engine to wing
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.14), wingMat);
    pylon.position.set(-0.08, 0.32, 0);
    engineGroup.add(pylon);

    // Outer cowling cylinder
    const cowling = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 1.48, 20), nacelleMat);
    cowling.rotation.z = Math.PI / 2;
    cowling.castShadow = true;
    engineGroup.add(cowling);

    // Brushed titanium intake lip
    const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.045, 10, 20), intakeRingMat);
    intakeLip.rotation.y = Math.PI / 2;
    intakeLip.position.set(0.74, 0, 0);
    engineGroup.add(intakeLip);

    // Fan disk
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 12), coreDarkMat);
    fan.rotation.z = Math.PI / 2;
    fan.position.set(0.62, 0, 0);
    engineGroup.add(fan);
    fanBlades.push(fan);

    // Exhaust nozzle cone
    const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 16), exhaustGlowMat);
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(-0.92, 0, 0);
    engineGroup.add(exhaust);

    root.add(engineGroup);
  }

  // Retractable Tricycle Landing Gear (animated during takeoff/cruise)
  const landingGearGroup = new THREE.Group();
  const strutMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.3,
    metalness: 0.8,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    metalness: 0.05,
  });

  const gearPositions: [number, number, number][] = [
    [2.65, -0.68, 0], // Nose gear
    [-0.18, -0.68, 0.82], // Main right
    [-0.18, -0.68, -0.82], // Main left
  ];
  for (const [gx, gy, gz] of gearPositions) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 10), strutMat);
    strut.position.set(gx, gy - 0.16, gz);
    landingGearGroup.add(strut);

    for (const wOff of [-0.09, 0.09]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 14), tireMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(gx, gy - 0.44, gz + wOff);
      landingGearGroup.add(wheel);
    }
  }
  root.add(landingGearGroup);

  // Wingtip Navigation Lights & Strobe Glow Sprites
  const strobeSprites: THREE.Sprite[] = [];
  const navConfigs: { pos: [number, number, number]; color: number; scale: number }[] = [
    { pos: [-1.45, 0.34, -4.18], color: 0xef4444, scale: 0.85 }, // Port red
    { pos: [-1.45, 0.34, 4.18], color: 0x10b981, scale: 0.85 }, // Starboard green
    { pos: [-0.2, 0.78, 0], color: 0xef4444, scale: 0.95 }, // Top beacon
    { pos: [-4.55, 2.22, 0], color: 0xffffff, scale: 0.9 }, // Tail strobe
  ];
  for (const cfg of navConfigs) {
    const sMat = new THREE.SpriteMaterial({
      map: textures.glowSpriteMap,
      color: cfg.color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(sMat);
    sprite.position.set(...cfg.pos);
    sprite.scale.set(cfg.scale, cfg.scale, 1);
    root.add(sprite);
    strobeSprites.push(sprite);
  }

  // Twin Contrail Ribbons trailing behind engines
  const contrailGroup = new THREE.Group();
  const contrailMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const side of [1, -1] as const) {
    const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.56, 13, 10, 1, true), contrailMat);
    trail.rotation.z = -Math.PI / 2;
    trail.position.set(-7.6, -0.42, 1.56 * side);
    contrailGroup.add(trail);
  }
  root.add(contrailGroup);

  return { root, landingGearGroup, fanBlades, strobeSprites, contrailGroup };
};

/**
 * 2. Brushed Titanium Smartphone (8+ parts: chamfered chassis, buttons, OLED glass, camera bump,
 *    glowing internal thermal battery core, 4 expanding 3D RF pulse rings).
 */
export const createSmartphone3D = (textures: ProceduralTextureSuite): SmartphoneRig => {
  const root = new THREE.Group();

  // Chamfered metallic titanium frame
  const bodyShape = createRoundedRectShape(1.56, 3.12, 0.22);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  bodyGeo.translate(0, 0, -0.075);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.3,
    metalness: 0.86,
  });
  const chassis = new THREE.Mesh(bodyGeo, titaniumMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  root.add(chassis);

  // Side metallic buttons
  const btnGeo = new THREE.BoxGeometry(0.05, 0.36, 0.08);
  const powerBtn = new THREE.Mesh(btnGeo, titaniumMat);
  powerBtn.position.set(0.82, 0.42, 0);
  root.add(powerBtn);
  const volUp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.08), titaniumMat);
  volUp.position.set(-0.82, 0.55, 0);
  root.add(volUp);
  const volDown = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.08), titaniumMat);
  volDown.position.set(-0.82, 0.22, 0);
  root.add(volDown);

  // Front OLED Glass Display (emissive dynamic CanvasTexture)
  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.phoneScreen.texture,
    emissiveMap: textures.phoneScreen.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.95,
    roughness: 0.06,
    metalness: 0.15,
  });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.94), screenMat);
  screenPlane.position.set(0, 0, 0.116);
  root.add(screenPlane);

  // Rear frosted glass + camera island (3 glossy sapphire lenses)
  const camIsland = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.62, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.65 })
  );
  camIsland.position.set(-0.36, 1.06, -0.12);
  root.add(camIsland);

  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x090e1a,
    roughness: 0.05,
    metalness: 0.9,
  });
  const lensOffsets: [number, number][] = [
    [-0.49, 1.2],
    [-0.49, 0.92],
    [-0.22, 1.06],
  ];
  for (const [lx, ly] of lensOffsets) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(lx, ly, -0.16);
    root.add(lens);
  }

  // Glowing 3D Thermal Li-Ion Battery Pack on back/side (lights up crimson/amber during Scene 6 drain)
  const batteryGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.0,
    roughness: 0.35,
    metalness: 0.2,
    transparent: true,
    opacity: 0.0,
  });
  const batteryGlowMesh = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.88, 0.24), batteryGlowMat);
  batteryGlowMesh.position.set(0, -0.25, 0);
  root.add(batteryGlowMesh);

  // 4 Concentric 3D RF Wave Pulse Torus Rings radiating from antenna band
  const rfRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xf59e0b : 0xef4444,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 10, 42), rMat);
    ring.position.set(0, 1.05, 0);
    root.add(ring);
    rfRings.push(ring);
  }

  return { root, rfRings, batteryGlowMesh, batteryGlowMat, screenMat };
};

/**
 * 3. Car Dashboard, Brushed Stereo Head Unit & Dual Vibrating Speakers (Scene 2).
 */
export const createCarDashboard3D = (textures: ProceduralTextureSuite): CarDashboardRig => {
  const root = new THREE.Group();

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    roughness: 0.84,
    metalness: 0.05,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.32,
    metalness: 0.72,
  });
  const speakerConeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
    metalness: 0.25,
  });
  const copperCapMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.28,
    metalness: 0.82,
  });

  // Main Sculpted Dashboard Deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2.2, 4.8), leatherMat);
  deck.position.set(0, -1.65, -0.6);
  deck.receiveShadow = true;
  root.add(deck);

  // Curved top dash cowl lip
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 12.6, 16, 1, false, 0, Math.PI), leatherMat);
  cowl.rotation.z = Math.PI / 2;
  cowl.position.set(0, -0.58, -1.55);
  root.add(cowl);

  // Center Stereo Console Housing (compact proportions for 9:16 vertical framing)
  const consoleHousing = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.0, 0.85), trimMat);
  consoleHousing.position.set(-0.2, 0.55, -0.85);
  consoleHousing.castShadow = true;
  root.add(consoleHousing);

  // Dynamic Stereo LCD Faceplate
  const stereoMat = new THREE.MeshStandardMaterial({
    map: textures.stereoDisplay.texture,
    emissiveMap: textures.stereoDisplay.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.9,
    roughness: 0.14,
    metalness: 0.2,
  });
  const stereoScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 1.56), stereoMat);
  stereoScreen.position.set(-0.2, 0.55, -0.41);
  root.add(stereoScreen);

  // Knurled Aluminum Rotary Knobs
  for (const kx of [-1.52, 1.12]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 20), trimMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, -0.18, -0.34);
    root.add(knob);
  }

  // Twin Round Dash Speakers (vibrating woofers on GSM interference!)
  const makeSpeaker = (sx: number, sy: number, sz: number): THREE.Mesh => {
    const spGroup = new THREE.Group();
    spGroup.position.set(sx, sy, sz);
    spGroup.rotation.y = sx < 0 ? 0.24 : -0.24;

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 12, 28), trimMat);
    spGroup.add(bezel);

    const backing = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.32, 24), leatherMat);
    backing.rotation.x = Math.PI / 2;
    backing.position.set(0, 0, -0.16);
    spGroup.add(backing);

    const woofer = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.3, 24), speakerConeMat);
    woofer.rotation.x = -Math.PI / 2;
    woofer.position.set(0, 0, -0.02);
    spGroup.add(woofer);

    const dustCap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), copperCapMat);
    dustCap.position.set(0, 0, 0.12);
    woofer.add(dustCap);

    root.add(spGroup);
    return woofer;
  };

  const leftWoofer = makeSpeaker(-2.78, 0.58, -0.38);
  const rightWoofer = makeSpeaker(2.38, 0.58, -0.38);

  // Expanding Crimson GSM Buzz Arcs radiating from speakers
  const buzzArcs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xef4444 : 0xf59e0b,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.04, 8, 32), mat);
    arc.position.set(i < 3 ? -2.78 : 2.38, 0.58, -0.14);
    arc.rotation.y = i < 3 ? 0.24 : -0.24;
    root.add(arc);
    buzzArcs.push(arc);
  }

  return { root, leftWoofer, rightWoofer, buzzArcs };
};

/**
 * 4. Night Cockpit Avionics, Pilot Aviation Headset, Runway Approach Lights & ATC Tower (Scene 3).
 */
export const createCockpitRig3D = (textures: ProceduralTextureSuite): CockpitRig => {
  const root = new THREE.Group();

  const panelDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.78,
    metalness: 0.18,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.28,
    metalness: 0.82,
  });
  const earpadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.88,
    metalness: 0.08,
  });

  // Cockpit Glare Shield & Lower Instrument Console (positioned cleanly above subtitle zone)
  const glareShield = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.36, 2.2), panelDarkMat);
  glareShield.position.set(0, -1.02, 2.45);
  root.add(glareShield);

  const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.4, 1.4), panelDarkMat);
  lowerPanel.position.set(0, -2.28, 2.65);
  lowerPanel.rotation.x = -0.14;
  root.add(lowerPanel);

  // Centered Wide Glowing PFD/ND Glass Avionics Display (clearly visible above subtitles!)
  const avionicsMat = new THREE.MeshStandardMaterial({
    map: textures.avionicsDisplay.texture,
    emissiveMap: textures.avionicsDisplay.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.05,
    roughness: 0.12,
    metalness: 0.15,
  });
  const mainAvionicsScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 1.72), avionicsMat);
  mainAvionicsScreen.position.set(0, -2.02, 3.4);
  mainAvionicsScreen.rotation.x = -0.14;
  root.add(mainAvionicsScreen);

  // Side Cockpit Windscreen Framing Pillars (unobstructed center view of runway & ATC tower!)
  for (const sx of [-2.85, 2.85]) {
    const sidePillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.4), panelDarkMat);
    sidePillar.position.set(sx, 1.9, 2.1);
    sidePillar.rotation.z = sx < 0 ? -0.12 : 0.12;
    root.add(sidePillar);
  }
  const overhead = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.1, 2.2), panelDarkMat);
  overhead.position.set(0, 4.7, 2.2);
  root.add(overhead);

  // Hero 3D Pilot Aviation Headset suspended cleanly in center-upper cockpit view
  const headsetGroup = new THREE.Group();
  headsetGroup.position.set(-0.35, 0.72, 3.3);

  // Arched padded carbon headband
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.11, 14, 32, Math.PI * 1.08),
    earpadMat
  );
  band.rotation.z = -0.04;
  band.position.set(0, 0.25, 0);
  headsetGroup.add(band);

  // Twin Articulated Earcups + Cushion Rings
  for (const side of [-1, 1] as const) {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 10), metalMat);
    yoke.position.set(1.1 * side, -0.04, 0);
    headsetGroup.add(yoke);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.34, 22), panelDarkMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(1.06 * side, -0.34, 0);
    headsetGroup.add(cup);

    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 24), earpadMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(0.88 * side, -0.34, 0);
    headsetGroup.add(cushion);

    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 24), metalMat);
    accentRing.rotation.y = Math.PI / 2;
    accentRing.position.set(1.24 * side, -0.34, 0);
    headsetGroup.add(accentRing);
  }

  // Flexible Boom Microphone curving toward center
  const boomCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.08, -0.52, 0.15),
    new THREE.Vector3(-0.82, -0.82, 0.78),
    new THREE.Vector3(-0.18, -0.86, 1.02),
  ]);
  const boomMic = new THREE.Mesh(new THREE.TubeGeometry(boomCurve, 18, 0.035, 8, false), metalMat);
  headsetGroup.add(boomMic);
  const micTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 8, 12), earpadMat);
  micTip.rotation.z = Math.PI / 2;
  micTip.position.set(-0.08, -0.86, 1.03);
  headsetGroup.add(micTip);

  // Crimson Static Interference Rings around the Pilot Headset
  const headsetStaticRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.04, 8, 36), rMat);
    ring.position.set(0, -0.25, 0.1);
    headsetGroup.add(ring);
    headsetStaticRings.push(ring);
  }
  root.add(headsetGroup);

  // Night Runway Strip outside Windscreen + Instanced Approach Lights
  const nightRunway = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 72),
    new THREE.MeshStandardMaterial({
      map: textures.runwayMap,
      roughness: 0.78,
      metalness: 0.08,
      color: 0x64748b,
    })
  );
  nightRunway.rotation.x = -Math.PI / 2;
  nightRunway.position.set(0, -2.9, -36);
  root.add(nightRunway);

  // Instanced glowing runway edge & centerline lights
  const lightBulbGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const lightBulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lightCount = 66;
  const lightsInst = new THREE.InstancedMesh(lightBulbGeo, lightBulbMat, lightCount);
  const dummy = new THREE.Object3D();
  const cWarm = new THREE.Color(0xfcd34d);
  const cGreen = new THREE.Color(0x34d399);
  const cWhite = new THREE.Color(0xf8fafc);
  let idx = 0;
  for (let row = 0; row < 22; row++) {
    const z = -6 - row * 2.9;
    // Left edge
    dummy.position.set(-3.4, -2.75, z);
    dummy.updateMatrix();
    lightsInst.setMatrixAt(idx, dummy.matrix);
    lightsInst.setColorAt(idx++, row < 2 ? cGreen : cWarm);
    // Right edge
    dummy.position.set(3.4, -2.75, z);
    dummy.updateMatrix();
    lightsInst.setMatrixAt(idx, dummy.matrix);
    lightsInst.setColorAt(idx++, row < 2 ? cGreen : cWarm);
    // Centerline
    dummy.position.set(0, -2.76, z);
    dummy.updateMatrix();
    lightsInst.setMatrixAt(idx, dummy.matrix);
    lightsInst.setColorAt(idx++, cWhite);
  }
  lightsInst.instanceMatrix.needsUpdate = true;
  if (lightsInst.instanceColor) lightsInst.instanceColor.needsUpdate = true;
  root.add(lightsInst);

  // Air Traffic Control (ATC) Tower on the right edge of the night runway
  const atcGroup = new THREE.Group();
  atcGroup.position.set(6.2, -2.9, -22);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.78,
    metalness: 0.1,
  });
  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 7.6, 12), concreteMat);
  atcShaft.position.set(0, 3.8, 0);
  atcGroup.add(atcShaft);

  const atcCabGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.12, 1.5, 12),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.3,
    })
  );
  atcCabGlass.position.set(0, 8.2, 0);
  atcGroup.add(atcCabGlass);

  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.65, 0.35, 12), panelDarkMat);
  atcRoof.position.set(0, 9.05, 0);
  atcGroup.add(atcRoof);

  // Rotating Radar Dish on ATC roof
  const atcRadarDish = new THREE.Group();
  atcRadarDish.position.set(0, 9.65, 0);
  const dishBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 0.18), metalMat);
  atcRadarDish.add(dishBar);
  atcGroup.add(atcRadarDish);

  // Emerald Clearance Signal Rings emitted from ATC tower
  const atcClearanceRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 32), cMat);
    ring.position.set(0, 8.4, 0);
    atcGroup.add(ring);
    atcClearanceRings.push(ring);
  }
  root.add(atcGroup);

  // Cabin passenger RF interference pulses (sleek glowing energy orbs, not chunky cubes)
  const cabinInterferencePackets: THREE.Mesh[] = [];
  const packetGeo = new THREE.SphereGeometry(0.11, 14, 14);
  for (let i = 0; i < 6; i++) {
    const pMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xef4444 : 0xf59e0b,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pkt = new THREE.Mesh(packetGeo, pMat);
    root.add(pkt);
    cabinInterferencePackets.push(pkt);
  }

  return {
    root,
    headsetGroup,
    headsetStaticRings,
    atcRadarDish,
    atcClearanceRings,
    cabinInterferencePackets,
  };
};

/**
 * 5. Airport Runway + Metropolitan 3D City Skyline (InstancedMesh) + 5 Detailed 3D Cell Towers
 *    with Dynamic 3D RF Handoff Beams (Scenes 4 & 5).
 */
export const createAirportAndCity3D = (textures: ProceduralTextureSuite): AirportAndCityRig => {
  const root = new THREE.Group();

  // Wide Ground Plane extending into distance fog
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x2c3e35,
    roughness: 0.92,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 0);
  ground.receiveShadow = true;
  root.add(ground);

  // Urban Asphalt Concrete Pad
  const cityPad = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 75),
    new THREE.MeshStandardMaterial({ color: 0x242c37, roughness: 0.88, metalness: 0.05 })
  );
  cityPad.rotation.x = -Math.PI / 2;
  cityPad.position.set(0, 0.03, -8);
  cityPad.receiveShadow = true;
  root.add(cityPad);

  // Airport Runway Group (prominent in Scene 4 takeoff)
  const runwayGroup = new THREE.Group();
  const runwayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 62),
    new THREE.MeshStandardMaterial({
      map: textures.runwayMap,
      roughness: 0.8,
      metalness: 0.06,
    })
  );
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.rotation.z = Math.PI / 2; // Runway oriented along X axis for dramatic side/3-4 climb
  runwayMesh.position.set(-2, 0.08, 6);
  runwayMesh.receiveShadow = true;
  runwayGroup.add(runwayMesh);

  // Airport Terminal Building & Concourse alongside runway
  const terminalMat = new THREE.MeshStandardMaterial({
    map: textures.cityWindowMap,
    color: 0xe2e8f0,
    roughness: 0.42,
    metalness: 0.25,
  });
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 4.2), terminalMat);
  terminal.position.set(-4, 1.1, -1.5);
  terminal.castShadow = true;
  runwayGroup.add(terminal);

  const roofArch = new THREE.Mesh(
    new THREE.BoxGeometry(16.8, 0.35, 4.8),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.3 })
  );
  roofArch.position.set(-4, 2.35, -1.5);
  runwayGroup.add(roofArch);
  root.add(runwayGroup);

  // 180 Architectural Skyscrapers via InstancedMesh (procedural window facade + varied tints)
  const bldgCount = 180;
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  bldgGeo.translate(0, 0.5, 0); // Grounded pivot at bottom-center!
  const bldgMat = new THREE.MeshStandardMaterial({
    map: textures.cityWindowMap,
    roughness: 0.46,
    metalness: 0.32,
  });
  const cityBuildings = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgCount);
  cityBuildings.castShadow = true;
  cityBuildings.receiveShadow = true;

  let seed = 7723;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  const dummy = new THREE.Object3D();
  const tintPalette = [
    new THREE.Color(0xcbd5e1),
    new THREE.Color(0x94a3b8),
    new THREE.Color(0xb8c7d9),
    new THREE.Color(0xd6cfc2),
    new THREE.Color(0x7d92a8),
  ];

  let placed = 0;
  for (let i = 0; i < bldgCount * 3 && placed < bldgCount; i++) {
    const bx = (nextRand() - 0.5) * 68;
    const bz = -36 + nextRand() * 32;
    // Leave clean corridor for runway (z > 1) and immediate tower pads
    if (bz > 0.5 && Math.abs(bx) < 28) continue;

    const w = 1.4 + nextRand() * 2.2;
    const d = 1.4 + nextRand() * 2.2;
    const h = 1.8 + Math.pow(nextRand(), 1.6) * 9.5;
    dummy.position.set(bx, 0.04, bz);
    dummy.scale.set(w, h, d);
    dummy.rotation.y = 0;
    dummy.updateMatrix();
    cityBuildings.setMatrixAt(placed, dummy.matrix);
    cityBuildings.setColorAt(placed, tintPalette[placed % tintPalette.length]);
    placed++;
  }
  cityBuildings.count = placed;
  cityBuildings.instanceMatrix.needsUpdate = true;
  if (cityBuildings.instanceColor) cityBuildings.instanceColor.needsUpdate = true;
  root.add(cityBuildings);

  // 5 Detailed Multi-Part 3D Cell Towers matching REALISTIC_TOWERS
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.36,
    metalness: 0.68,
  });
  const redPaintMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    metalness: 0.18,
  });
  const antennaPanelMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
    metalness: 0.12,
  });
  const rooftopBaseMat = new THREE.MeshStandardMaterial({
    map: textures.cityWindowMap,
    color: 0x94a3b8,
    roughness: 0.55,
    metalness: 0.2,
  });

  const towers: CityTowerNode[] = [];
  const towerPositions: [number, number][] = [
    [-6.6, -5.6],
    [-3.3, -7.8],
    [0.0, -4.8],
    [3.3, -7.6],
    [6.6, -5.4],
  ];

  REALISTIC_TOWERS.forEach((spec, idx) => {
    const [tx, tz] = towerPositions[idx];
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0.04, tz);

    let tipY = 6.2;

    if (spec.kind === 'lattice') {
      // Tapered 4-leg red/white aviation telecom lattice tower
      const baseH = 6.6;
      tipY = baseH + 1.1;
      for (let seg = 0; seg < 4; seg++) {
        const y0 = seg * (baseH / 4);
        const rBottom = 0.72 * (1 - seg * 0.18);
        const rTop = 0.72 * (1 - (seg + 1) * 0.18);
        const segMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(rTop, rBottom, baseH / 4, 4, 1, true),
          seg % 2 === 0 ? redPaintMat : steelMat
        );
        segMesh.position.y = y0 + baseH / 8;
        segMesh.castShadow = true;
        tGroup.add(segMesh);
      }
    } else if (spec.kind === 'monopole') {
      const poleH = 6.2;
      tipY = poleH + 1.0;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, poleH, 14), steelMat);
      pole.position.y = poleH / 2;
      pole.castShadow = true;
      tGroup.add(pole);
    } else {
      // Rooftop telecom site mounted atop a dedicated building
      const roofH = 3.8;
      tipY = roofH + 3.1;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(2.6, roofH, 2.4), rooftopBaseMat);
      bldg.position.y = roofH / 2;
      bldg.castShadow = true;
      tGroup.add(bldg);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.6, 12), steelMat);
      mast.position.y = roofH + 1.3;
      tGroup.add(mast);
    }

    // 3 Sector Antenna Panels clustered near the apex
    const ringPlatform = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 12), steelMat);
    ringPlatform.position.y = tipY - 0.85;
    tGroup.add(ringPlatform);

    for (let s = 0; s < 3; s++) {
      const angle = (s * Math.PI * 2) / 3;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.12), antennaPanelMat);
      panel.position.set(Math.cos(angle) * 0.56, tipY - 0.55, Math.sin(angle) * 0.56);
      panel.rotation.y = -angle;
      tGroup.add(panel);
    }

    // Aviation Red Warning Beacon Orb at Apex
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), beaconMat);
    beacon.position.y = tipY;
    tGroup.add(beacon);

    // Expanding Overload RF Ring around tower apex
    const overloadRingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const overloadRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 8, 32), overloadRingMat);
    overloadRing.rotation.x = Math.PI / 2;
    overloadRing.position.y = tipY - 0.2;
    tGroup.add(overloadRing);

    root.add(tGroup);

    // Dynamic 3D RF Beam Cylinder connecting plane to this tower (unit length 1 along Y)
    const beamGeo = new THREE.CylinderGeometry(0.08, 0.22, 1, 10, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.visible = false;
    root.add(beamMesh);

    towers.push({
      id: spec.id,
      position: new THREE.Vector3(tx, 0.04, tz),
      tipWorldPos: new THREE.Vector3(tx, 0.04 + tipY, tz),
      beaconMat,
      overloadRing,
      overloadRingMat,
      beamMesh,
      beamMat,
    });
  });

  return { root, runwayGroup, cityBuildings, towers };
};

/**
 * 6. Deep Stratosphere: Massive Curved 3D Earth Sphere + Fresnel Atmosphere Halo + Starfield (Scene 6).
 */
export const createStratosphereEarth3D = (
  textures: ProceduralTextureSuite
): StratosphereEarthRig => {
  const root = new THREE.Group();

  // Giant curved Earth positioned below the viewport center so its bright blue limb arcs across lower frame
  const earthRadius = 42;
  const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 48);
  const earthMat = new THREE.MeshStandardMaterial({
    map: textures.earthMap,
    roughness: 0.72,
    metalness: 0.08,
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.position.set(0, -earthRadius - 2.6, -16);
  root.add(earthMesh);

  // Custom GLSL Atmospheric Rim Glow Shell (Sky-blue Fresnel scattering along Earth's curved horizon)
  const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.028, 64, 48);
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uGlowColor: { value: new THREE.Color(0x38bdf8) },
      uRimColor: { value: new THREE.Color(0x93c5fd) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uGlowColor;
      uniform vec3 uRimColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(dot(vNormal, vViewDir), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);
        vec3 col = mix(uGlowColor, uRimColor, fresnel);
        gl_FragColor = vec4(col, fresnel * 0.92);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const atmosphereMesh = new THREE.Mesh(atmoGeo, atmoMat);
  atmosphereMesh.position.copy(earthMesh.position);
  root.add(atmosphereMesh);

  // Crisp Deep-Space Starfield (deterministic positions)
  const starCount = 420;
  const positions = new Float32Array(starCount * 3);
  let seed = 8821;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (nextRand() - 0.5) * 70;
    positions[i * 3 + 1] = -6 + nextRand() * 44;
    positions[i * 3 + 2] = -36 - nextRand() * 28;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.24,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
  });
  const starsPoints = new THREE.Points(starGeo, starMat);
  root.add(starsPoints);

  return { root, earthMesh, atmosphereMesh, starsPoints };
};

/**
 * 7. Aircraft Cabin Seatback, Folded Tray Table, Seat Pocket & Laminated Safety Card (Scene 8 Finale).
 */
export const createSeatbackFinale3D = (textures: ProceduralTextureSuite): SeatbackFinaleRig => {
  const root = new THREE.Group();

  const fabricMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.88,
    metalness: 0.04,
  });
  const bolsterMat = new THREE.MeshStandardMaterial({
    color: 0x0f2342,
    roughness: 0.82,
    metalness: 0.05,
  });
  const shellPlasticMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.52,
    metalness: 0.1,
  });
  const latchMetalMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.28,
    metalness: 0.78,
  });

  // Main Sculpted Aircraft Seatback Shell
  const seatShape = createRoundedRectShape(4.8, 7.6, 0.52);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 3,
  });
  seatGeo.translate(0, 0, -0.31);
  const seatBack = new THREE.Mesh(seatGeo, shellPlasticMat);
  seatBack.position.set(0, -0.3, -1.35);
  seatBack.receiveShadow = true;
  root.add(seatBack);

  // Contoured Fabric Upper Cushion & Headrest Bolster
  const upperPad = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.25, 0.28), fabricMat);
  upperPad.position.set(0, 2.05, -0.92);
  root.add(upperPad);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 0.36), bolsterMat);
  headrest.position.set(0, 2.72, -0.82);
  root.add(headrest);

  // Folded Tray Table Recessed in Center Seatback + Turn Latch
  const trayShape = createRoundedRectShape(3.85, 2.35, 0.24);
  const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  const trayTable = new THREE.Mesh(trayGeo, shellPlasticMat);
  trayTable.position.set(0, -0.38, -0.96);
  root.add(trayTable);

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.14), latchMetalMat);
  latch.position.set(0, 0.92, -0.82);
  root.add(latch);

  // Lower Seatback Literature Pocket (dark woven leather/mesh lip)
  const pocketFront = new THREE.Mesh(new THREE.BoxGeometry(3.92, 1.75, 0.16), bolsterMat);
  pocketFront.position.set(0, -2.42, -0.68);
  root.add(pocketFront);

  // Slot for dead smartphone tucked neatly inside seat pocket
  const pocketPhoneSlot = new THREE.Group();
  pocketPhoneSlot.position.set(1.18, -1.8, -0.84);
  pocketPhoneSlot.rotation.z = -0.14;
  root.add(pocketPhoneSlot);

  // Hero 3D Laminated Airline Safety Card (double-sided glossy beveled card lifting into view!)
  const safetyCardGroup = new THREE.Group();
  const cardGeo = new THREE.BoxGeometry(2.35, 3.52, 0.055);
  const cardEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
    metalness: 0.05,
  });
  const cardFaceMat = new THREE.MeshStandardMaterial({
    map: textures.safetyCardMap,
    roughness: 0.22,
    metalness: 0.06,
  });
  const safetyCard = new THREE.Mesh(cardGeo, [
    cardEdgeMat,
    cardEdgeMat,
    cardEdgeMat,
    cardEdgeMat,
    cardFaceMat,
    cardFaceMat,
  ]);
  safetyCard.castShadow = true;
  safetyCardGroup.add(safetyCard);
  root.add(safetyCardGroup);

  return { root, safetyCardGroup, pocketPhoneSlot };
};

/**
 * 8. Volumetric 3D Sculpted Cloud Field (multi-puff shaded clusters for aerial parallax depth).
 */
export const createCloudField3D = (): CloudFieldRig => {
  const root = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.92,
    metalness: 0.0,
  });
  const puffGeo = new THREE.IcosahedronGeometry(1, 2);

  const specs = [
    { x: -12, y: 4.5, z: -18, s: 2.8, speed: 0.055 },
    { x: 9, y: 6.2, z: -24, s: 3.6, speed: 0.042 },
    { x: -7, y: -3.8, z: -12, s: 2.4, speed: 0.075 },
    { x: 11, y: -4.4, z: -15, s: 2.9, speed: 0.064 },
    { x: 0, y: -6.2, z: -20, s: 4.1, speed: 0.05 },
    { x: -16, y: 0.8, z: -26, s: 3.4, speed: 0.038 },
    { x: 17, y: 2.4, z: -21, s: 3.1, speed: 0.048 },
    { x: 4, y: 9.2, z: -28, s: 3.8, speed: 0.036 },
  ];

  const clusters: CloudFieldRig['clusters'] = [];
  for (const sp of specs) {
    const g = new THREE.Group();
    const puffs: [number, number, number, number][] = [
      [0, 0, 0, 1.0],
      [-0.88, -0.18, 0.14, 0.74],
      [0.92, -0.14, -0.1, 0.78],
      [0.34, 0.42, 0.12, 0.68],
      [-0.4, 0.34, -0.18, 0.62],
    ];
    for (const [px, py, pz, ps] of puffs) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(ps * 1.25, ps * 0.68, ps * 0.9);
      g.add(m);
    }
    g.scale.setScalar(sp.s);
    g.position.set(sp.x, sp.y, sp.z);
    root.add(g);
    clusters.push({
      group: g,
      baseX: sp.x,
      baseY: sp.y,
      baseZ: sp.z,
      speed: sp.speed,
    });
  }

  return { root, clusters };
};
