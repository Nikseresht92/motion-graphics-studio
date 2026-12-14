import * as THREE from 'three';
import type { AncTextureSuite } from './proceduralTextures';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _mintLight = new THREE.Color(0xd1fae5);

export interface EarbudRig {
  root: THREE.Group;
  micGlowMat: THREE.MeshStandardMaterial;
  touchRingMat: THREE.MeshStandardMaterial;
  touchRippleMesh: THREE.Mesh;
  touchRippleMat: THREE.MeshBasicMaterial;
}

export interface ChargingCaseRig {
  root: THREE.Group;
  lidPivot: THREE.Group;
  standTray: THREE.Group;
  shellMat: THREE.MeshPhysicalMaterial;
  lidMat: THREE.MeshPhysicalMaterial;
  ledMat: THREE.MeshStandardMaterial;
  cavityGlowMat: THREE.MeshBasicMaterial;
  fakeInterior: THREE.Group;
  originalInterior: THREE.Group;
  xrayPlane: THREE.Mesh;
  xrayPlaneMat: THREE.MeshBasicMaterial;
}

export interface DspChamberRig {
  root: THREE.Group;
  coreCrystal: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  inputPulse: THREE.Mesh;
  outputPulse: THREE.Mesh;
}

export interface WaveRibbonsRig {
  root: THREE.Group;
  noiseBars: THREE.InstancedMesh;
  antiBars: THREE.InstancedMesh;
  sumBars: THREE.InstancedMesh;
  barCount: number;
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
  blinkRing: THREE.Group;
  ancTurbine: THREE.Group;
}

export interface EarSanctuaryRig {
  root: THREE.Group;
  shieldDome: THREE.Mesh;
  shieldMat: THREE.MeshStandardMaterial;
  shieldRimMat: THREE.MeshBasicMaterial;
  louvers: THREE.Mesh[];
  coreGlowMat: THREE.MeshStandardMaterial;
}

export interface SmartphoneRig {
  root: THREE.Group;
  cinemaMesh: THREE.Mesh;
  appMesh: THREE.Mesh;
}

export interface PriceMonolithRig {
  root: THREE.Group;
  shards: {
    mesh: THREE.Mesh;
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
 * Multi-part PBR Anker Soundcore R50i NC Earbud (8+ subcomponents, varied roughness/metalness)
 */
export const createEarbud3D = (textures: AncTextureSuite, side: 'left' | 'right' = 'right'): EarbudRig => {
  const root = new THREE.Group();
  const flip = side === 'left' ? -1 : 1;

  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x161a24,
    roughness: 0.34,
    metalness: 0.14,
    bumpMap: textures.matteBump,
    bumpScale: 0.008,
    clearcoat: 0.28,
    clearcoatRoughness: 0.38,
  });

  const glossStemMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2432,
    roughness: 0.18,
    metalness: 0.35,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  const siliconeMat = new THREE.MeshStandardMaterial({
    color: 0x222733,
    roughness: 0.78,
    metalness: 0.02,
  });

  const chromeMeshMat = new THREE.MeshStandardMaterial({
    color: 0x8e99ad,
    roughness: 0.25,
    metalness: 0.88,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    roughness: 0.22,
    metalness: 0.94,
  });

  // 1. Acoustic chamber bulb (organic ovoid)
  const bulbGeo = new THREE.SphereGeometry(0.46, 32, 24);
  bulbGeo.scale(1.12, 0.96, 0.88);
  const bulb = new THREE.Mesh(bulbGeo, obsidianMat);
  bulb.position.set(0.12 * flip, 0.52, 0.06);
  bulb.castShadow = true;
  bulb.receiveShadow = true;
  root.add(bulb);

  // 2. Sculpted stem (tapered rounded shaft)
  const stemGeo = new THREE.CapsuleGeometry(0.145, 1.05, 12, 24);
  stemGeo.scale(0.86, 1, 1.18);
  const stem = new THREE.Mesh(stemGeo, glossStemMat);
  stem.position.set(-0.08 * flip, -0.18, 0.02);
  stem.rotation.z = -0.12 * flip;
  stem.castShadow = true;
  stem.receiveShadow = true;
  root.add(stem);

  // 3. Acoustic nozzle & angled silicone mushroom ear-tip (LatheGeometry)
  const tipGroup = new THREE.Group();
  tipGroup.position.set(0.52 * flip, 0.52, 0.16);
  tipGroup.rotation.z = -Math.PI / 2 * flip;
  tipGroup.rotation.x = 0.24;

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.24, 24), obsidianMat);
  nozzle.position.y = 0.04;
  tipGroup.add(nozzle);

  const tipPoints = [
    new THREE.Vector2(0.12, 0.06),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.36, 0.28),
    new THREE.Vector2(0.28, 0.42),
    new THREE.Vector2(0.16, 0.46),
    new THREE.Vector2(0.12, 0.36),
  ];
  const tipGeo = new THREE.LatheGeometry(tipPoints, 28);
  const tip = new THREE.Mesh(tipGeo, siliconeMat);
  tip.castShadow = true;
  tipGroup.add(tip);

  // Internal acoustic mesh inside nozzle
  const nozzleMesh = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), chromeMeshMat);
  nozzleMesh.position.y = 0.36;
  nozzleMesh.rotation.x = -Math.PI / 2;
  tipGroup.add(nozzleMesh);

  root.add(tipGroup);

  // 4. External Feedforward MEMS Microphone Grille + Glowing Scan Halo (Focal Point for Scene 2A)
  const micGroup = new THREE.Group();
  micGroup.position.set(-0.22 * flip, 0.56, 0.26);
  micGroup.rotation.y = -0.58 * flip;

  const micBezel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 12, 24), chromeMeshMat);
  micGroup.add(micBezel);

  const micMesh = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), chromeMeshMat);
  micMesh.position.z = -0.008;
  micGroup.add(micMesh);

  const micGlowMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.2,
    transparent: true,
    opacity: 0.65,
  });
  const micHalo = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 10, 28), micGlowMat);
  micGroup.add(micHalo);
  root.add(micGroup);

  // 5. Capacitive Touch Sensor Ring on Stem + Expanding Touch Ripple (Focal Point for Scene 4B)
  const touchRingMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x10e89f,
    emissiveIntensity: 0.2,
    roughness: 0.2,
    metalness: 0.85,
  });
  const touchRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 12, 24), touchRingMat);
  touchRing.position.set(-0.18 * flip, 0.12, 0.16);
  touchRing.rotation.y = -0.45 * flip;
  root.add(touchRing);

  const touchRippleMat = new THREE.MeshBasicMaterial({
    color: 0xffb020,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const touchRippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.23, 32), touchRippleMat);
  touchRippleMesh.position.set(-0.22 * flip, 0.12, 0.21);
  touchRippleMesh.rotation.y = -0.45 * flip;
  root.add(touchRippleMesh);

  // 6. Dual Gold-Plated Charging Contacts at Bottom of Stem
  for (const offset of [-0.045, 0.045]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 14), brassMat);
    pin.position.set((-0.02 + offset) * flip, -0.78, 0.04);
    root.add(pin);
  }

  return {
    root,
    micGlowMat,
    touchRingMat,
    touchRippleMesh,
    touchRippleMat,
  };
};

/**
 * Multi-part PBR Anker Soundcore R50i NC Charging Case:
 * - Hinged pivoting upper lid
 * - Recessed cavity with pogo pins
 * - Engraved "soundcore" front badge
 * - Functional 3D sliding bottom pull-out phone stand tray (Scene 5C!)
 * - Switchable X-Ray transparent shell with Fake vs Original internal PCBs & batteries (Scene 6A!)
 */
export const createChargingCase3D = (textures: AncTextureSuite): ChargingCaseRig => {
  const root = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x151923,
    roughness: 0.36,
    metalness: 0.14,
    bumpMap: textures.matteBump,
    bumpScale: 0.01,
    clearcoat: 0.26,
    clearcoatRoughness: 0.42,
    transparent: true,
    opacity: 1,
  });

  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x181d29,
    roughness: 0.32,
    metalness: 0.16,
    bumpMap: textures.matteBump,
    bumpScale: 0.01,
    clearcoat: 0.32,
    clearcoatRoughness: 0.36,
    transparent: true,
    opacity: 1,
  });

  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x0c0f16,
    roughness: 0.55,
    metalness: 0.2,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe3b659,
    roughness: 0.2,
    metalness: 0.94,
  });

  // Helper rounded rect shape for extruded pebble case profile
  const makeRoundedRect = (w: number, h: number, r: number): THREE.Shape => {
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

  // Lower body shell (width 2.55, height 1.32, depth 1.2)
  const lowerShape = makeRoundedRect(2.38, 1.15, 0.38);
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 8,
  });
  lowerGeo.center();
  const lowerBody = new THREE.Mesh(lowerGeo, shellMat);
  lowerBody.position.set(0, -0.24, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  root.add(lowerBody);

  // Recessed interior cradle plate & twin bud wells
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.94), cavityMat);
  cradle.position.set(0, 0.42, 0);
  root.add(cradle);

  for (const xPos of [-0.54, 0.54]) {
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.12, 20), cavityMat);
    well.position.set(xPos, 0.43, 0);
    root.add(well);

    // Dual brass pogo pins inside each well
    for (const dx of [-0.07, 0.07]) {
      const pogo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 12), brassMat);
      pogo.position.set(xPos + dx, 0.47, 0.04);
      root.add(pogo);
    }
  }

  // Subtle emerald uplight strip inside the charging cradle
  const cavityGlowMat = new THREE.MeshBasicMaterial({
    color: 0x10e89f,
    transparent: true,
    opacity: 0.0,
  });
  const cavityGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.72), cavityGlowMat);
  cavityGlow.rotation.x = -Math.PI / 2;
  cavityGlow.position.set(0, 0.475, 0);
  root.add(cavityGlow);

  // Front Engraved Soundcore Wordmark Badge
  const badgeMat = new THREE.MeshStandardMaterial({
    map: textures.caseWordmark,
    roughness: 0.38,
    metalness: 0.24,
  });
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.74), badgeMat);
  badge.position.set(0, -0.18, 0.632);
  root.add(badge);

  // Front LED status indicator slit
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const ledSlit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.04), ledMat);
  ledSlit.position.set(0, 0.26, 0.625);
  root.add(ledSlit);

  // Hinged Upper Lid Group (pivot placed cleanly at rear hinge y=0.45, z=-0.58)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.45, -0.58);

  const lidShape = makeRoundedRect(2.38, 0.56, 0.26);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 8,
  });
  lidGeo.center();
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.set(0, 0.34, 0.58);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidPivot.add(lidMesh);

  // Brushed metallic hinge bar
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1.32, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b5568, roughness: 0.28, metalness: 0.85 })
  );
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0, -0.02);
  lidPivot.add(hinge);

  root.add(lidPivot);

  // FUNCTIONAL 3D PULL-OUT PHONE STAND TRAY (slides out forward from bottom-front of case in Scene 5C!)
  const standTray = new THREE.Group();
  standTray.position.set(0, -0.82, 0.04);

  const trayMat = new THREE.MeshStandardMaterial({
    color: 0x202736,
    roughness: 0.42,
    metalness: 0.28,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x0a5e42,
    emissiveIntensity: 0.4,
    roughness: 0.65,
    metalness: 0.05,
  });

  const trayPlate = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 1.02), trayMat);
  trayPlate.castShadow = true;
  standTray.add(trayPlate);

  // Raised rubberized catch-lip at the front edge of the stand tray that cradles the smartphone
  const catchLip = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.22, 0.12), trayMat);
  catchLip.position.set(0, 0.1, 0.48);
  standTray.add(catchLip);

  const gripAccent = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.07), rubberMat);
  gripAccent.position.set(0, 0.065, 0.34);
  standTray.add(gripAccent);

  root.add(standTray);

  // =========================================================================
  // X-RAY INTERNAL HARDWARE ASSEMBLIES (Visible during Scene 6A X-Ray scan)
  // =========================================================================

  // A. Counterfeit Sparse Interior (tiny cheap grey battery + hollow void + sloppy red wire)
  const fakeInterior = new THREE.Group();
  fakeInterior.position.set(0, -0.24, 0);
  fakeInterior.visible = false;

  const cheapCellMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0xff3b4e,
    emissiveIntensity: 0.32,
    roughness: 0.65,
    metalness: 0.3,
  });
  const fakeCell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.38), cheapCellMat);
  fakeCell.position.set(-0.56, -0.08, 0);
  fakeInterior.add(fakeCell);

  // Sloppy red warning wire across empty hollow void
  const fakeWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.04, 0.08),
    new THREE.Vector3(0.15, 0.22, -0.14),
    new THREE.Vector3(0.42, -0.18, 0.16),
    new THREE.Vector3(0.75, 0.1, 0),
  ]);
  const fakeWire = new THREE.Mesh(
    new THREE.TubeGeometry(fakeWireCurve, 20, 0.025, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xff3b4e, emissive: 0xff3b4e, emissiveIntensity: 0.8 })
  );
  fakeInterior.add(fakeWire);

  // Tiny generic green unbranded PCB scrap
  const fakePcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.06, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x3b483d, roughness: 0.7 })
  );
  fakePcb.position.set(0.68, 0.14, 0);
  fakeInterior.add(fakePcb);
  root.add(fakeInterior);

  // B. Authentic Dense Anker Interior (Full 45h dual battery pack + Gold ANC PCB + Copper shield)
  const originalInterior = new THREE.Group();
  originalInterior.position.set(0, -0.24, 0);
  originalInterior.visible = false;

  const origBatteryMat = new THREE.MeshStandardMaterial({
    color: 0x1658d6,
    emissive: 0x2e7bff,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.52,
  });
  const origBattery = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.72), origBatteryMat);
  origBattery.position.set(0, -0.14, 0);
  originalInterior.add(origBattery);

  const origPcbMat = new THREE.MeshStandardMaterial({
    map: textures.dspCircuit,
    emissive: 0x10e89f,
    emissiveIntensity: 0.45,
    roughness: 0.24,
    metalness: 0.65,
  });
  const origPcb = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 0.78), origPcbMat);
  origPcb.position.set(0, 0.26, 0);
  originalInterior.add(origPcb);

  // Central gold Anker authenticity silicon chip on top of PCB
  const ankerChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.1, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0xe7b95a,
      emissive: 0x10e89f,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.9,
    })
  );
  ankerChip.position.set(0, 0.34, 0);
  originalInterior.add(ankerChip);
  root.add(originalInterior);

  // C. Sweeping Cobalt X-Ray Scanner Curtain Plane
  const xrayPlaneMat = new THREE.MeshBasicMaterial({
    map: textures.xrayGrid,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const xrayPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.5), xrayPlaneMat);
  xrayPlane.rotation.y = Math.PI / 2;
  xrayPlane.visible = false;
  root.add(xrayPlane);

  return {
    root,
    lidPivot,
    standTray,
    shellMat,
    lidMat,
    ledMat,
    cavityGlowMat,
    fakeInterior,
    originalInterior,
    xrayPlane,
    xrayPlaneMat,
  };
};

/**
 * Microscopic 3D Silicon DSP Phase-Inverter Chamber (Scene 2B Fly-Through)
 */
export const createDspChamber3D = (textures: AncTextureSuite): DspChamberRig => {
  const root = new THREE.Group();

  // Silicon substrate wafer floor
  const waferMat = new THREE.MeshStandardMaterial({
    map: textures.dspCircuit,
    roughness: 0.32,
    metalness: 0.62,
    emissive: 0x0a2e25,
    emissiveIntensity: 0.45,
  });
  const wafer = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 7.2), waferMat);
  wafer.position.y = -0.65;
  root.add(wafer);

  // Central DSP IC silicon housing
  const icBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.42, 1.75),
    new THREE.MeshStandardMaterial({
      color: 0x0f1520,
      roughness: 0.26,
      metalness: 0.5,
    })
  );
  icBody.position.y = -0.35;
  root.add(icBody);

  // Gold gull-wing IC pins along all 4 sides
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0xe7b95a,
    roughness: 0.18,
    metalness: 0.94,
  });
  for (let i = -3; i <= 3; i++) {
    const offset = i * 0.22;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.36), pinMat);
    p1.position.set(offset, -0.48, 1.02);
    root.add(p1);

    const p2 = p1.clone();
    p2.position.set(offset, -0.48, -1.02);
    root.add(p2);

    const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.08), pinMat);
    p3.position.set(1.02, -0.48, offset);
    root.add(p3);

    const p4 = p3.clone();
    p4.position.set(-1.02, -0.48, offset);
    root.add(p4);
  }

  // Central luminous Phase-Inverter Emerald Octahedron Core
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 1.8,
    roughness: 0.12,
    metalness: 0.2,
  });
  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), coreMat);
  coreCrystal.position.y = 0.28;
  root.add(coreCrystal);

  // Signal input pulse (crimson) & inverted output pulse (emerald)
  const inputPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0xff3b4e,
      emissive: 0xff3b4e,
      emissiveIntensity: 2.2,
    })
  );
  inputPulse.position.set(-2.4, 0.24, 0);
  root.add(inputPulse);

  const outputPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10e89f,
      emissive: 0x10e89f,
      emissiveIntensity: 2.2,
    })
  );
  outputPulse.position.set(2.4, 0.24, 0);
  root.add(outputPulse);

  return {
    root,
    coreCrystal,
    coreMat,
    inputPulse,
    outputPulse,
  };
};

/**
 * Volumetric 3D Acoustic Wave Ribbons (Instanced sculpted equalizer prisms forming crisp 3D sine waves)
 */
export const createWaveRibbons3D = (): WaveRibbonsRig => {
  const root = new THREE.Group();
  const barCount = 52;
  const barGeo = new THREE.BoxGeometry(0.08, 1, 0.12);

  const noiseMat = new THREE.MeshStandardMaterial({
    color: 0xff3b4e,
    emissive: 0xff223a,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.3,
  });

  const antiMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x09c785,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.35,
  });

  const sumMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x10e89f,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.25,
  });

  const noiseBars = new THREE.InstancedMesh(barGeo, noiseMat, barCount);
  const antiBars = new THREE.InstancedMesh(barGeo, antiMat, barCount);
  const sumBars = new THREE.InstancedMesh(barGeo, sumMat, barCount);
  noiseBars.frustumCulled = false;
  antiBars.frustumCulled = false;
  sumBars.frustumCulled = false;

  root.add(noiseBars, antiBars, sumBars);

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
    const span = 5.4;
    for (let i = 0; i < barCount; i++) {
      const u = i / (barCount - 1);
      const x = (u - 0.5) * span;
      const envelope = Math.sin(u * Math.PI);
      const baseWave =
        Math.sin(u * Math.PI * 4.5 + phase) * 0.72 +
        Math.sin(u * Math.PI * 9.0 - phase * 1.4) * 0.28;

      let spike = 0;
      if (mode === 'spike' && spikeIntensity > 0.001) {
        const d = (u - spikeX) * 11;
        spike = Math.exp(-(d * d)) * spikeIntensity * 1.95;
      }

      const nVal = (baseWave * noiseAmp + spike) * envelope;
      const aVal = -baseWave * antiAmp * envelope;
      const sVal = (nVal + aVal) * (1 - cancelProgress * 0.94);

      // Noise wave bar
      const nScaleY = Math.max(0.04, Math.abs(nVal) * 1.35 + 0.05);
      _dummy.position.set(x, ySpread * (1 - cancelProgress) + nVal * 0.45, -0.35);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, nScaleY, 1);
      _dummy.updateMatrix();
      noiseBars.setMatrixAt(i, _dummy.matrix);

      // Anti-wave bar
      const aScaleY = Math.max(0.001, (Math.abs(aVal) * 1.35 + 0.05) * antiVisible);
      _dummy.position.set(x, -ySpread * (1 - cancelProgress) + aVal * 0.45, 0.35);
      _dummy.scale.set(antiVisible > 0.02 ? 1 : 0.001, aScaleY, 1);
      _dummy.updateMatrix();
      antiBars.setMatrixAt(i, _dummy.matrix);

      // Summed flatline bar
      const sScaleY = Math.max(0.001, (Math.abs(sVal) * 1.2 + 0.06) * sumVisible);
      _dummy.position.set(x, sVal * 0.35, 0);
      _dummy.scale.set(sumVisible > 0.02 ? 1.08 : 0.001, sScaleY, 1.15);
      _dummy.updateMatrix();
      sumBars.setMatrixAt(i, _dummy.matrix);
    }

    noiseBars.instanceMatrix.needsUpdate = true;
    antiBars.instanceMatrix.needsUpdate = true;
    sumBars.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    noiseBars,
    antiBars,
    sumBars,
    barCount,
    update,
  };
};

/**
 * 3D Precision Machined Chronograph & Speed Comparison Rings (Scene 3A & 3B)
 */
export const createChronoRings3D = (): ChronoRingsRig => {
  const root = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.24,
    metalness: 0.88,
  });

  const emeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.4,
  });

  const amberGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffb020,
    emissive: 0xff9500,
    emissiveIntensity: 1.2,
    roughness: 0.25,
    metalness: 0.4,
  });

  // Outer machined dial ring with 24 ticks
  const outerRing = new THREE.Group();
  outerRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.045, 16, 64), titaniumMat));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, i % 6 === 0 ? 0.22 : 0.11, 0.04),
      i % 6 === 0 ? emeraldGlowMat : titaniumMat
    );
    tick.position.set(Math.cos(a) * 1.58, Math.sin(a) * 1.58, 0);
    tick.rotation.z = a + Math.PI / 2;
    outerRing.add(tick);
  }
  root.add(outerRing);

  // Mid emerald orbital arc ring
  const midRing = new THREE.Group();
  midRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.032, 14, 48, Math.PI * 1.45), emeraldGlowMat));
  root.add(midRing);

  // Inner high-speed microsecond ring
  const innerRing = new THREE.Group();
  innerRing.add(new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 12, 40, Math.PI * 1.2), titaniumMat));
  root.add(innerRing);

  // Scene 3B Slow Amber Eye-Blink Ring (Top/Left comparison)
  const blinkRing = new THREE.Group();
  blinkRing.add(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 16, 40), amberGlowMat));
  blinkRing.position.set(-1.18, 0.32, 0);
  blinkRing.visible = false;
  root.add(blinkRing);

  // Scene 3B Blazing 20,000x ANC Multi-Ring Turbine (Right comparison)
  const ancTurbine = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(
      new THREE.TorusGeometry(0.42 + i * 0.22, 0.035, 12, 40, Math.PI * 1.55),
      emeraldGlowMat
    );
    t.rotation.x = i * 0.55;
    t.rotation.y = i * 0.7;
    ancTurbine.add(t);
  }
  ancTurbine.position.set(1.18, 0.32, 0);
  ancTurbine.visible = false;
  root.add(ancTurbine);

  return {
    root,
    outerRing,
    midRing,
    innerRing,
    blinkRing,
    ancTurbine,
  };
};

/**
 * 3D Bauhaus Architectural Ear Sanctuary + Curved Emerald Shield Dome + Mechanical Louvers (Scene 3C & 4A/4B)
 */
export const createEarSanctuary3D = (): EarSanctuaryRig => {
  const root = new THREE.Group();

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.34,
    metalness: 0.16,
  });

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1e2536,
    roughness: 0.36,
    metalness: 0.45,
  });

  // Concentric sculpted acoustic chamber rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.11, 18, 48), ceramicMat);
  ring1.position.z = -0.35;
  root.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.09, 16, 42), obsidianMat);
  ring2.position.z = -0.58;
  root.add(ring2);

  const coreGlowMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.2,
  });
  const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), coreGlowMat);
  innerCore.position.z = -0.72;
  root.add(innerCore);

  // Mechanical Transparency Louvers (8 radial titanium blades that physically open at f=860!)
  const louverMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.26,
    metalness: 0.84,
  });
  const louvers: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.05), louverMat);
    blade.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.18);
    blade.rotation.z = a;
    root.add(blade);
    louvers.push(blade);
  }

  // Curved Emerald Acoustic Energy Shield Dome in front of the chamber
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0x10e89f,
    emissive: 0x10e89f,
    emissiveIntensity: 0.55,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const shieldGeo = new THREE.SphereGeometry(1.42, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.44);
  const shieldDome = new THREE.Mesh(shieldGeo, shieldMat);
  shieldDome.rotation.x = Math.PI / 2;
  shieldDome.position.z = -0.18;
  root.add(shieldDome);

  const shieldRimMat = new THREE.MeshBasicMaterial({
    color: 0x10e89f,
    transparent: true,
    opacity: 0.82,
  });
  const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.025, 12, 56), shieldRimMat);
  shieldRim.position.z = 0.06;
  root.add(shieldRim);

  return {
    root,
    shieldDome,
    shieldMat,
    shieldRimMat,
    louvers,
    coreGlowMat,
  };
};

/**
 * Brushed Titanium 3D Smartphone (swaps between Cinema Sunset screen in 5C and Soundcore App in 6A)
 */
export const createSmartphone3D = (textures: AncTextureSuite): SmartphoneRig => {
  const root = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb4becf,
    roughness: 0.24,
    metalness: 0.9,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f18,
    roughness: 0.14,
    metalness: 0.2,
  });

  // Portrait default chassis: width 1.62, height 3.24, thickness 0.14
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.66, 3.28, 0.14), titaniumMat);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 3.16, 0.02), bezelMat);
  frontGlass.position.z = 0.072;
  root.add(frontGlass);

  // Rear camera bump
  const camIsland = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.06), bezelMat);
  camIsland.position.set(-0.42, 1.12, -0.09);
  root.add(camIsland);

  // Cinema screen (rotated so when phone is landscape Z=-PI/2 it plays upright!)
  const cinemaMat = new THREE.MeshBasicMaterial({ map: textures.cinemaScreen });
  const cinemaMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.46), cinemaMat);
  cinemaMesh.rotation.z = Math.PI / 2;
  cinemaMesh.position.z = 0.086;
  cinemaMesh.visible = false;
  root.add(cinemaMesh);

  // Soundcore App portrait screen
  const appMat = new THREE.MeshBasicMaterial({ map: textures.soundcoreApp });
  const appMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 3.04), appMat);
  appMesh.position.z = 0.087;
  appMesh.visible = false;
  root.add(appMesh);

  return {
    root,
    cinemaMesh,
    appMesh,
  };
};

/**
 * 3D Fracturing Flagship Price Monolith (10 pre-built obsidian-crimson shards that blast away at f=1002!)
 */
export const createPriceMonolith3D = (): PriceMonolithRig => {
  const root = new THREE.Group();
  const shards: PriceMonolithRig['shards'] = [];

  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x1b1118,
    emissive: 0x5c0c18,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.48,
  });

  const rows = 5;
  const cols = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.42), slabMat);
      const bx = (c - 0.5) * 1.24;
      const by = (r - 2) * 0.6;
      mesh.position.set(bx, by, 0);
      mesh.castShadow = true;
      root.add(mesh);

      shards.push({
        mesh,
        basePos: new THREE.Vector3(bx, by, 0),
        flyDir: new THREE.Vector3(
          (c === 0 ? -1 : 1) * (2.6 + (r % 3) * 0.75),
          (r - 2) * 1.15 + 0.4,
          1.2 + (r % 2) * 0.8
        ),
        spinAxis: new THREE.Vector3(0.4 + c * 0.5, 0.8 - r * 0.15, 0.6).normalize(),
      });
    }
  }

  return { root, shards };
};

/**
 * Glowing 3D Dual-Cell 45h Energy Core (Scene 5B: 10h emerald buds + 35h cobalt case)
 */
export const createBatteryCore3D = (): BatteryCoreRig => {
  const root = new THREE.Group();

  const glassShellMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.16,
    metalness: 0.25,
    transparent: true,
    opacity: 0.24,
  });

  // Left cell (10h Emerald Earbuds)
  const leftShell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 24), glassShellMat);
  leftShell.position.set(-0.92, 0, 0);
  root.add(leftShell);

  const budCellFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 1.2, 24),
    new THREE.MeshStandardMaterial({
      color: 0x10e89f,
      emissive: 0x10e89f,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
  );
  budCellFill.position.set(-0.92, -0.58, 0);
  root.add(budCellFill);

  // Right larger cell (35h Cobalt Case)
  const rightShell = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 2.05, 24), glassShellMat);
  rightShell.position.set(0.82, 0.12, 0);
  root.add(rightShell);

  const caseCellFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.49, 1.88, 24),
    new THREE.MeshStandardMaterial({
      color: 0x2e7bff,
      emissive: 0x2e7bff,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
  );
  caseCellFill.position.set(0.82, -0.82, 0);
  root.add(caseCellFill);

  // Connecting energy orbit ring
  const ringOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.032, 12, 56),
    new THREE.MeshStandardMaterial({
      color: 0x10e89f,
      emissive: 0x10e89f,
      emissiveIntensity: 1.1,
    })
  );
  ringOrbit.rotation.x = Math.PI * 0.42;
  root.add(ringOrbit);

  return {
    root,
    budCellFill,
    caseCellFill,
    ringOrbit,
  };
};

/**
 * 280-Particle Volumetric 3D Acoustic Particle Field (InstancedMesh, zero per-frame allocations)
 */
export const createAcousticParticles3D = (): AcousticParticlesRig => {
  const count = 280;
  const geo = new THREE.OctahedronGeometry(0.055, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.2,
    emissive: 0x222222,
    emissiveIntensity: 0.55,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  // Deterministic seed table (4 floats per particle: angle, radius, yBias, speed)
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
    const h3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
    const h4 = Math.sin(i * 93.117 + 2.34) * 43758.5453;
    seeds[i * 4] = (h1 - Math.floor(h1)) * Math.PI * 2;
    seeds[i * 4 + 1] = 0.65 + (h2 - Math.floor(h2)) * 2.75;
    seeds[i * 4 + 2] = (h3 - Math.floor(h3) - 0.5) * 3.4;
    seeds[i * 4 + 3] = 0.55 + (h4 - Math.floor(h4)) * 1.15;
  }

  const update: AcousticParticlesRig['update'] = ({
    frame,
    mode,
    progress,
    freezeFactor,
    center,
  }) => {
    const t = frame * 0.045;
    for (let i = 0; i < count; i++) {
      const a0 = seeds[i * 4];
      const r0 = seeds[i * 4 + 1];
      const y0 = seeds[i * 4 + 2];
      const sp = seeds[i * 4 + 3];

      let x = center.x;
      let y = center.y;
      let z = center.z;
      let sc = 1;

      if (mode === 'hookStorm') {
        const activeT = t * (1 - freezeFactor * 0.96);
        const angle = a0 + activeT * sp * 1.35;
        const rad = r0 * (1 + freezeFactor * 0.45) + Math.sin(activeT * 2 + i) * 0.22 * (1 - freezeFactor);
        x += Math.cos(angle) * rad;
        y += y0 * (1 - freezeFactor * 0.55) + Math.sin(activeT * 3 + a0) * 0.35 * (1 - freezeFactor);
        z += Math.sin(angle) * rad;
        sc = 0.72 + (1 - freezeFactor) * 0.65;
        if (freezeFactor > 0.25) {
          _color.setHex(0x10e89f).lerp(_mintLight, freezeFactor * 0.5);
        } else {
          _color.setHex(i % 5 === 0 ? 0xff9f43 : 0xff3b4e);
        }
      } else if (mode === 'micInflow') {
        // Particles spiral inward toward the earbud's MEMS microphone
        const cycle = (progress * 1.8 + sp * 0.7) % 1;
        const rad = (1 - cycle) * (r0 + 1.1);
        const angle = a0 + cycle * 4.5;
        x += Math.cos(angle) * rad - 0.22;
        y += Math.sin(angle) * rad * 0.72 + 0.52;
        z += (1 - cycle) * 1.6 + 0.26;
        sc = 0.45 + (1 - cycle) * 0.7;
        _color.setHex(cycle > 0.65 ? 0x10e89f : 0xff3b4e);
      } else if (mode === 'dspStream') {
        const sideSign = i % 2 === 0 ? -1 : 1;
        const lane = ((t * sp * 0.5 + (i % 20) * 0.05) % 1);
        const px = sideSign < 0 ? -3.4 + lane * 3.2 : 0.2 + lane * 3.2;
        x += px;
        y += 0.25 + Math.sin(px * 2.4 + t * 2) * (sideSign < 0 ? 0.52 : -0.52);
        z += ((i % 7) - 3) * 0.34;
        sc = 0.72;
        _color.setHex(sideSign < 0 ? 0xff3b4e : 0x10e89f);
      } else if (mode === 'annihilate') {
        const isAnti = i % 2 === 0;
        const spread = (1 - freezeFactor) * 1.45;
        const px = ((i / count) - 0.5) * 6.2;
        const amp = Math.sin(px * 2.1 + t * 2.2) * (1 - freezeFactor * 0.96);
        x += px;
        y += (isAnti ? -spread : spread) + (isAnti ? -amp : amp) * 0.72;
        z += Math.cos(a0) * 0.55 * (1 - freezeFactor * 0.8);
        sc = 0.55 + (1 - freezeFactor) * 0.45;
        _color.setHex(freezeFactor > 0.7 ? 0x10e89f : isAnti ? 0x10e89f : 0xff3b4e);
      } else if (mode === 'chronoOrbit') {
        const angle = a0 + t * sp * 3.6;
        const rad = 1.05 + (i % 5) * 0.36;
        x += Math.cos(angle) * rad;
        y += Math.sin(angle) * rad;
        z += Math.sin(angle * 2 + a0) * 0.48;
        sc = 0.58;
        _color.setHex(i % 6 === 0 ? 0x60a5fa : 0x10e89f);
      } else if (mode === 'shieldDeflect') {
        // Crimson particles approach from +Z and bounce radially off the dome at z~1.15
        const cycle = (t * 0.42 * sp + (i % 19) * 0.052) % 1;
        const hit = cycle > 0.5;
        if (!hit) {
          const k = cycle * 2;
          x += Math.cos(a0) * (r0 * 0.45);
          y += Math.sin(a0) * (r0 * 0.45);
          z += 3.2 - k * 2.05;
          _color.setHex(0xff3b4e);
          sc = 0.78;
        } else {
          const k = (cycle - 0.5) * 2;
          const deflectR = r0 * 0.45 + k * 2.4;
          x += Math.cos(a0) * deflectR;
          y += Math.sin(a0) * deflectR;
          z += 1.15 + k * 0.8;
          _color.setHex(0x10e89f);
          sc = 0.75 * (1 - k * 0.7);
        }
      } else if (mode === 'spikeBurst') {
        const burst = Math.max(0, Math.min(1, progress));
        const rad = 0.3 + burst * (r0 + 1.8);
        x += Math.cos(a0) * rad;
        y += Math.sin(a0) * rad * 0.85;
        z += 2.2 - burst * 3.2;
        sc = 0.95 * (1 - burst * 0.4);
        _color.setHex(i % 3 === 0 ? 0xffb020 : 0xff3b4e);
      } else if (mode === 'goldenAmbient') {
        const angle = a0 + t * 0.45 * sp;
        x += Math.cos(angle) * (r0 * 1.1);
        y += y0 * 0.85 + Math.sin(t + a0) * 0.35;
        z += Math.sin(angle) * (r0 * 0.95);
        sc = 0.62;
        _color.setHex(i % 3 === 0 ? 0xffe08a : 0xffb020);
      } else if (mode === 'xraySpark') {
        const angle = a0 + t * 0.75 * sp;
        x += Math.cos(angle) * (r0 * 1.05);
        y += y0 * 0.75;
        z += Math.sin(angle) * (r0 * 0.85);
        sc = 0.48;
        _color.setHex(progress > 0.5 ? 0x10e89f : 0x2e7bff);
      } else {
        // studioSubtle
        const angle = a0 + t * 0.28 * sp;
        x += Math.cos(angle) * (r0 * 1.45);
        y += y0 * 0.9 + Math.sin(t * 0.6 + a0) * 0.25;
        z += Math.sin(angle) * (r0 * 1.35) - 1.2;
        sc = 0.36;
        _color.setHex(i % 4 === 0 ? 0x10e89f : 0xd6cfc2);
      }

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(t * sp, a0, 0);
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
