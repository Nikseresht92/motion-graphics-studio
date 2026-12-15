import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KEY_FRAMES, TIMELINE } from '../timings';
import { V4_OPTICAL_STAGE } from '../layoutMath';
export { V4_OPTICAL_STAGE };
import {
  createAcousticParticles3D,
  createBatteryCore3D,
  createChargingCase3D,
  createChronoRings3D,
  createDspChamber3D,
  createEarSanctuary3D,
  createEarbud3D,
  createPriceMonolith3D,
  createSmartphone3D,
  createWaveRibbons3D,
  type AcousticParticlesRig,
  type BatteryCoreRig,
  type ChargingCaseRig,
  type ChronoRingsRig,
  type DspChamberRig,
  type EarSanctuaryRig,
  type EarbudRig,
  type PriceMonolithRig,
  type SmartphoneRig,
  type WaveRibbonsRig,
} from './models';
import { createScene1NoiseArena3D, type Scene1NoiseArenaRig } from './scene1NoiseArena';
import { createAncTextureSuite, type AncTextureSuite } from './proceduralTextures';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp01((x - e0) / Math.max(1e-6, e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutBack = (t: number): number => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

// Reusable module-scope scratch objects (zero per-frame GC inside renderFrame)
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _center = new THREE.Vector3();
const _bgColor = new THREE.Color();
const _flipColor = new THREE.Color();

// Cohesive Luxury Architectural Studio Palette
const _obsidianBg = new THREE.Color(0x05070c);
const _s1MirrorBg = new THREE.Color(0x04060b);
const _dspLabBg = new THREE.Color(0x060912);
const _goldenDayBg = new THREE.Color(0xefe9df);
const _travertineBg = new THREE.Color(0xf3efe8);
const _xrayLabBg = new THREE.Color(0x050810);
const _cCrimson = new THREE.Color(0xe84252);
const _cEmerald = new THREE.Color(0x10d994);
const _cAmber = new THREE.Color(0xeab308);
const _cCobalt = new THREE.Color(0x38bdf8);

// Cached probe result + explicit WEBGL_lose_context release to prevent WebGL context leaks
let cachedSoftwareGl: boolean | null = null;
const detectSoftwareWebGL = (): boolean => {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    );
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
};

export class Anc3DDirector {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly bgColorInstance: THREE.Color;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly envRT: THREE.WebGLRenderTarget;
  private readonly textures: AncTextureSuite;

  // Studio Lights
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly accentPointLight: THREE.PointLight;

  // Architectural Studio Environment Props
  private readonly studioPlinth: THREE.Group;
  private readonly studioFloor: THREE.Mesh;
  private readonly studioHaloMesh: THREE.Mesh;
  private readonly studioHaloMat: THREE.MeshBasicMaterial;
  private readonly pairingBeamGroup: THREE.Group;
  private readonly pairingBeamDots: THREE.Mesh[];

  // Scene 1 Acoustic Liquid-Mercury Mirror Stage
  private readonly scene1Arena: Scene1NoiseArenaRig;

  // Scenes 2..6 Luxury Sculptural Stages & Hardware Models
  private readonly dspChamber: DspChamberRig;
  private readonly chronoRings: ChronoRingsRig;
  private readonly earSanctuary: EarSanctuaryRig;
  private readonly heroBudRight: EarbudRig;
  private readonly heroBudLeft: EarbudRig;
  private readonly chargingCase: ChargingCaseRig;
  private readonly waveRibbons: WaveRibbonsRig;
  private readonly smartphone: SmartphoneRig;
  private readonly priceMonolith: PriceMonolithRig;
  private readonly batteryCore: BatteryCoreRig;
  private readonly particles: AcousticParticlesRig;

  private isXrayTransparencyEnabled = false;
  private disposed = false;

  constructor(container: HTMLElement, width: number, height: number) {
    const isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.bgColorInstance = _obsidianBg.clone();
    this.scene.background = this.bgColorInstance;
    this.scene.fog = new THREE.FogExp2(0x05070c, 0.034);

    this.camera = new THREE.PerspectiveCamera(V4_OPTICAL_STAGE.fov, width / height, 0.1, 120);

    // Physical Studio IBL via RoomEnvironment (gives glossy obsidian clearcoat & chrome crisp softbox reflections)
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.94;

    // Sculpted 3-Point Luxury Commercial Studio Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x0b101d, 0.84);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfaf8f5, 2.55);
    this.keyLight.position.set(4.5, 6.8, 5.4);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 24;
    this.keyLight.shadow.camera.left = -6;
    this.keyLight.shadow.camera.right = 6;
    this.keyLight.shadow.camera.top = 6;
    this.keyLight.shadow.camera.bottom = -6;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x10d994, 2.3);
    this.rimLight.position.set(-4.8, 2.5, -4.2);
    this.scene.add(this.rimLight);

    this.accentPointLight = new THREE.PointLight(0xe84252, 2.4, 16, 1.4);
    this.accentPointLight.position.set(0, 0.6, 2.5);
    this.scene.add(this.accentPointLight);

    this.textures = createAncTextureSuite(this.renderer);

    // Restrained Studio Backlight Halo (sculpts silhouettes subtly without neon fog wash)
    this.studioHaloMat = new THREE.MeshBasicMaterial({
      map: this.textures.studioHalo,
      color: 0x10d994,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.studioHaloMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 7.8), this.studioHaloMat);
    this.studioHaloMesh.position.set(0, 0.2, -3.4);
    this.scene.add(this.studioHaloMesh);

    // Architectural Cylindrical Italian Travertine Stone Plinth
    // Top surface strictly calibrated to V4_OPTICAL_STAGE.plinthTopY = -0.76!
    this.studioPlinth = new THREE.Group();
    const travMat = new THREE.MeshPhysicalMaterial({
      map: this.textures.travertinePlinth,
      roughness: 0.58,
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.45,
    });
    const brassTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.24,
      metalness: 0.9,
    });
    const plinthCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.22, 0.46, 64), travMat);
    plinthCyl.position.set(0, V4_OPTICAL_STAGE.plinthTopY - 0.23, 0);
    plinthCyl.receiveShadow = true;
    plinthCyl.castShadow = true;
    this.studioPlinth.add(plinthCyl);

    const plinthLip = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.015, 14, 72), brassTrimMat);
    plinthLip.rotation.x = Math.PI / 2;
    plinthLip.position.set(0, V4_OPTICAL_STAGE.plinthTopY - 0.012, 0);
    this.studioPlinth.add(plinthLip);
    this.studioPlinth.visible = false;
    this.scene.add(this.studioPlinth);

    // Matte Warm Limestone Cyclorama Floor (Scenes 5A..5C Daylight)
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.baseplateFloor,
      roughness: 0.86,
      metalness: 0.0,
    });
    this.studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), floorMat);
    this.studioFloor.rotation.x = -Math.PI / 2;
    this.studioFloor.position.set(0, V4_OPTICAL_STAGE.plinthTopY - 0.46, 0);
    this.studioFloor.receiveShadow = true;
    this.studioFloor.visible = false;
    this.scene.add(this.studioFloor);

    // Luminous Jade-Mint Bluetooth Pairing Light Dots (Scene 6A Case -> Soundcore App)
    this.pairingBeamGroup = new THREE.Group();
    this.pairingBeamDots = [];
    const beamDotMat = new THREE.MeshBasicMaterial({
      color: 0x10d994,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamDotGeo = new THREE.SphereGeometry(0.032, 12, 10);
    for (let i = 0; i < 10; i++) {
      const dot = new THREE.Mesh(beamDotGeo, beamDotMat);
      this.pairingBeamDots.push(dot);
      this.pairingBeamGroup.add(dot);
    }
    this.pairingBeamGroup.visible = false;
    this.scene.add(this.pairingBeamGroup);

    // Scene 1 Acoustic Liquid-Mercury Mirror Stage
    this.scene1Arena = createScene1NoiseArena3D(this.textures);
    this.scene1Arena.root.visible = false;
    this.scene.add(this.scene1Arena.root);

    // Scenes 2..6 Luxury Sculptural Stages & Hardware Models
    this.dspChamber = createDspChamber3D(this.textures);
    this.dspChamber.root.visible = false;
    this.scene.add(this.dspChamber.root);

    this.chronoRings = createChronoRings3D(this.textures);
    this.chronoRings.root.visible = false;
    this.scene.add(this.chronoRings.root);

    this.earSanctuary = createEarSanctuary3D();
    this.earSanctuary.root.visible = false;
    this.scene.add(this.earSanctuary.root);

    this.heroBudRight = createEarbud3D(this.textures, 'right');
    this.heroBudLeft = createEarbud3D(this.textures, 'left');
    this.chargingCase = createChargingCase3D(this.textures);
    this.waveRibbons = createWaveRibbons3D();
    this.smartphone = createSmartphone3D(this.textures);
    this.priceMonolith = createPriceMonolith3D(this.textures);
    this.batteryCore = createBatteryCore3D();
    this.particles = createAcousticParticles3D();

    this.scene.add(
      this.heroBudRight.root,
      this.heroBudLeft.root,
      this.chargingCase.root,
      this.waveRibbons.root,
      this.smartphone.root,
      this.priceMonolith.root,
      this.batteryCore.root,
      this.particles.mesh
    );

    this.renderFrame(0);
  }

  private setBackground(target: THREE.Color, fogDensity: number): void {
    this.bgColorInstance.copy(target);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(target);
      this.scene.fog.density = fogDensity;
    }
  }

  private setCaseXrayMode(enabled: boolean): void {
    if (this.isXrayTransparencyEnabled !== enabled) {
      this.isXrayTransparencyEnabled = enabled;
      const mats = [
        this.chargingCase.shellMat,
        this.chargingCase.lidMat,
        this.chargingCase.cradleMat,
        this.chargingCase.trayMat,
      ];
      for (const m of mats) {
        m.transparent = enabled;
        m.depthWrite = !enabled;
        m.needsUpdate = true;
      }
    }

    if (enabled) {
      this.chargingCase.shellMat.opacity = 0.16;
      this.chargingCase.lidMat.opacity = 0.18;
      this.chargingCase.cradleMat.opacity = 0.10;
      this.chargingCase.trayMat.opacity = 0.10;
      this.chargingCase.badgeMesh.visible = false;
    } else {
      this.chargingCase.shellMat.opacity = 1;
      this.chargingCase.lidMat.opacity = 1;
      this.chargingCase.cradleMat.opacity = 1;
      this.chargingCase.trayMat.opacity = 1;
      this.chargingCase.badgeMesh.visible = true;
    }
  }

  public renderFrame(frame: number): void {
    if (this.disposed) return;

    // =========================================================================
    // FULL DETERMINISTIC STATE RESET (Zero Scrubbing Leaks Across All 1500f)
    // Particles default to OFF — enabled ONLY where physically motivated!
    // =========================================================================
    this.particles.mesh.visible = false;
    this.scene1Arena.root.visible = false;
    this.scene1Arena.heroEarbudGroup.visible = false;
    this.scene1Arena.heroEarbudGroup.scale.setScalar(1);
    this.scene1Arena.heroEarbudGroup.rotation.set(0, 0, 0);
    this.scene1Arena.mirrorEarbudGroup.visible = false;
    this.scene1Arena.emitterGroup.visible = false;
    this.scene1Arena.mirrorEchoRing.visible = false;
    this.scene1Arena.backdropGlow.visible = false;

    this.dspChamber.root.visible = false;
    this.chronoRings.root.visible = false;
    this.chronoRings.outerRing.visible = true;
    this.chronoRings.midRing.visible = true;
    this.chronoRings.innerRing.visible = true;
    this.chronoRings.sweepHand.visible = true;
    this.chronoRings.lockPulseRing.visible = false;
    this.chronoRings.blinkGroup.visible = false;
    this.chronoRings.ancTurbine.visible = false;

    this.earSanctuary.root.visible = false;
    this.earSanctuary.shieldDome.visible = true;
    this.earSanctuary.shieldRim.visible = true;
    this.earSanctuary.coreOrb.visible = true;
    this.earSanctuary.louversGroup.visible = false;
    this.earSanctuary.sunBeamMat.uniforms.uOpacity.value = 0;
    for (let i = 0; i < this.earSanctuary.incomingRings.length; i++) {
      this.earSanctuary.incomingRings[i].visible = false;
    }

    this.pairingBeamGroup.visible = false;
    this.heroBudRight.root.visible = false;
    this.heroBudLeft.root.visible = false;
    this.chargingCase.root.visible = false;
    this.waveRibbons.root.visible = false;
    this.waveRibbons.cancelFlashMat.opacity = 0;
    this.smartphone.root.visible = false;
    this.priceMonolith.root.visible = false;
    this.batteryCore.root.visible = false;
    this.studioPlinth.visible = false;
    this.studioFloor.visible = false;
    this.studioHaloMesh.visible = false;

    if (this.smartphone.root.parent !== this.scene) {
      this.scene.add(this.smartphone.root);
    }
    this.smartphone.root.scale.setScalar(1);
    this.smartphone.root.rotation.set(0, 0, 0);
    this.smartphone.root.position.set(0, 0, 0);

    this.setCaseXrayMode(false);
    this.chargingCase.fakeInterior.visible = false;
    this.chargingCase.originalInterior.visible = false;
    this.chargingCase.xrayPlane.visible = false;
    this.chargingCase.cavityGlowMat.opacity = 0;
    this.chargingCase.standTray.position.set(0, -0.91, 0.02);
    this.chargingCase.lidPivot.rotation.x = 0;
    this.chargingCase.root.scale.setScalar(1);
    this.chargingCase.root.rotation.set(0, 0, 0);

    this.heroBudRight.touchRippleMesh.scale.setScalar(1);
    this.heroBudRight.touchRippleMat.opacity = 0;
    this.heroBudLeft.touchRippleMesh.scale.setScalar(1);
    this.heroBudLeft.touchRippleMat.opacity = 0;
    this.heroBudRight.ledGlowSprite.material.opacity = 0.48;
    this.heroBudLeft.ledGlowSprite.material.opacity = 0.48;

    this.keyLight.color.setHex(0xfaf8f5);
    this.keyLight.intensity = 2.55;
    this.hemiLight.color.setHex(0xe2e8f0);
    this.hemiLight.groundColor.setHex(0x0b101d);
    this.hemiLight.intensity = 0.84;

    const safeOffsetX = 0.14;
    const lookY = V4_OPTICAL_STAGE.opticalLookY;
    _center.set(0, 0, 0);

    // =========================================================================
    // SCENE 1 (0..150): ACOUSTIC LIQUID-MERCURY STORM -> OBSIDIAN MIRROR SILENCE
    // =========================================================================
    if (frame < TIMELINE.scene1.end) {
      const fEmit = KEY_FRAMES.s1HighlightWord; // f = 55 ("صدا")
      const fMirrorLock = KEY_FRAMES.s1Collide; // f = 132 ("ساکت می‌کنه؟" + dead-silence vacuum drop)
      const surfaceY = this.scene1Arena.surfaceY;
      const tSec = frame / 30;

      this.scene1Arena.root.visible = true;
      this.scene1Arena.heroEarbudGroup.visible = true;
      this.scene1Arena.backdropGlow.visible = true;

      const calmPhase = smoothstep(fEmit, fMirrorLock, frame);
      const locked = frame >= fMirrorLock;
      const mirrorLockT = smoothstep(fMirrorLock - 4, fMirrorLock + 2, frame);
      _bgColor.setHex(0x06070c).lerp(_s1MirrorBg, calmPhase);
      this.setBackground(_bgColor, 0.042);

      const u = this.scene1Arena.liquidMat.uniforms;
      u.uTime.value = tSec;
      u.uFogColor.value.copy(_bgColor);
      u.uFogDensity.value = 0.072;

      const stormAmp = locked ? 0.0 : 1.0 - smoothstep(fMirrorLock - 10, fMirrorLock, frame);
      u.uStormAmp.value = stormAmp;
      u.uCalmLock.value = locked ? 1.0 : smoothstep(fMirrorLock - 3, fMirrorLock, frame);

      if (frame < fEmit + 3) {
        u.uSweepRadius.value = -2.0;
        u.uRingIntensity.value = 0.0;
      } else if (frame < fMirrorLock) {
        const sweepP = clamp01((frame - (fEmit + 3)) / (fMirrorLock - (fEmit + 3)));
        const sweepEase = Math.pow(sweepP, 1.18);
        u.uSweepRadius.value = lerp(0.05, 11.2, sweepEase);
        const fadeIn = smoothstep(0.0, 0.06, sweepP);
        const fadeOut = 1.0 - smoothstep(0.86, 1.0, sweepP);
        u.uRingIntensity.value = fadeIn * fadeOut;
      } else {
        u.uSweepRadius.value = 15.0;
        u.uRingIntensity.value = 0.0;
      }

      const mirrorReveal = smoothstep(fEmit + 7, fEmit + 28, frame);
      u.uMirrorHoleOpacity.value = mirrorReveal;

      this.keyLight.color.setHex(0xf8fafc);
      this.keyLight.intensity = lerp(2.55, 2.85, calmPhase);
      this.hemiLight.color.setHex(0xcbd5e1);
      this.hemiLight.groundColor.setHex(locked ? 0x06201a : 0x1f0a12);
      this.hemiLight.intensity = 0.78;

      this.rimLight.color.copy(_cCrimson).lerp(_cEmerald, smoothstep(fEmit - 2, fEmit + 14, frame));
      this.rimLight.intensity = lerp(2.7, 3.0, calmPhase);

      this.accentPointLight.color.copy(_cCrimson).lerp(_cEmerald, smoothstep(fEmit, fEmit + 12, frame));
      this.accentPointLight.position.set(0.0, surfaceY + 0.35, 0.85);
      this.accentPointLight.intensity = locked
        ? 1.85
        : lerp(3.2 + Math.sin(frame * 0.65) * 0.85, 2.2, calmPhase);

      const haloShift = smoothstep(fEmit - 2, fEmit + 16, frame);
      this.scene1Arena.backdropGlow.material.color.setHex(0xe84252).lerp(_cEmerald, haloShift);
      this.scene1Arena.backdropGlow.material.opacity = locked
        ? 0.2
        : lerp(0.2 + Math.sin(frame * 0.45) * 0.035, 0.22, haloShift);
      this.scene1Arena.backdropGlow.position.set(-0.04, 0.28, -2.9);
      this.scene1Arena.backdropGlow.scale.set(5.8, 5.8, 1);

      const budEnter = easeOutCubic(clamp01(frame / 42));
      const tremorAmt = (1.0 - smoothstep(fEmit, fEmit + 26, frame)) * (locked ? 0 : 1);
      const budJitterX = Math.sin(frame * 2.15) * 0.014 * tremorAmt;
      const budJitterY = Math.cos(frame * 2.55) * 0.011 * tremorAmt;
      const budFloatY = Math.sin(tSec * 2.1) * (locked ? 0.014 : 0.028);
      const budX = -0.05 + budJitterX;
      const budY = lerp(0.32, 0.16, budEnter) + budFloatY + budJitterY;
      const budScale = 0.82;
      const budRotX = 0.08;
      const budRotY = lerp(-0.34, 0.14, smoothstep(0, TIMELINE.scene1.end, frame));
      const budRotZ = -0.05 + Math.sin(frame * 1.9) * 0.012 * tremorAmt;

      this.scene1Arena.heroEarbudGroup.position.set(budX, budY, 0);
      this.scene1Arena.heroEarbudGroup.scale.setScalar(budScale);
      this.scene1Arena.heroEarbudGroup.rotation.set(budRotX, budRotY, budRotZ);

      const ledSwitch = smoothstep(fEmit - 3, fEmit + 4, frame);
      this.scene1Arena.earbudLedMat.color.copy(_cCrimson).lerp(_cEmerald, ledSwitch);
      this.scene1Arena.earbudLedMat.emissive.copy(_cCrimson).lerp(_cEmerald, ledSwitch);
      const emitBurst = Math.exp(-Math.pow((frame - (fEmit + 2)) / 5.0, 2));
      this.scene1Arena.earbudLedMat.emissiveIntensity = 2.2 + emitBurst * 2.4;
      this.scene1Arena.earbudGlowSprite.material.color.copy(_cCrimson).lerp(_cEmerald, ledSwitch);
      this.scene1Arena.earbudGlowSprite.material.opacity = 0.62 + emitBurst * 0.35;
      this.scene1Arena.earbudGlowSprite.scale.setScalar(0.62 + emitBurst * 0.45);

      if (mirrorReveal > 0.01) {
        this.scene1Arena.mirrorEarbudGroup.visible = true;
        const mirrorY = 2 * surfaceY - budY;
        this.scene1Arena.mirrorEarbudGroup.position.set(budX, mirrorY, 0);
        this.scene1Arena.mirrorEarbudGroup.scale.set(budScale, -budScale, budScale);
        this.scene1Arena.mirrorEarbudGroup.rotation.set(-budRotX, budRotY, -budRotZ);

        const reflOpacity = mirrorReveal * lerp(0.55, 0.72, mirrorLockT);
        for (let i = 0; i < this.scene1Arena.mirrorMats.length; i++) {
          this.scene1Arena.mirrorMats[i].opacity = reflOpacity;
        }
        this.scene1Arena.mirrorLedMat.color.copy(_cEmerald);
        this.scene1Arena.mirrorLedMat.emissive.copy(_cEmerald);
        this.scene1Arena.mirrorLedMat.opacity = reflOpacity;
        this.scene1Arena.mirrorGlowSprite.material.color.copy(_cEmerald);
        this.scene1Arena.mirrorGlowSprite.material.opacity = reflOpacity * 0.48;
      }

      if (frame >= fEmit && frame <= fEmit + 26) {
        this.scene1Arena.emitterGroup.visible = true;
        const emitLocal = frame - fEmit;
        const coneEnv = Math.sin(clamp01(emitLocal / 24) * Math.PI);
        this.scene1Arena.emitterBeam.position.set(budX, (budY - 0.36 + surfaceY) * 0.5, 0);
        this.scene1Arena.emitterBeamMat.uniforms.uOpacity.value = coneEnv * 0.34;

        for (let i = 0; i < this.scene1Arena.emitterRings.length; i++) {
          const ring = this.scene1Arena.emitterRings[i];
          const rMat = ring.material as THREE.MeshBasicMaterial;
          const delay = i * 4.5;
          const age = (emitLocal - delay) / 14;
          if (age >= 0 && age <= 1) {
            ring.visible = true;
            const dropY = lerp(budY - 0.42, surfaceY + 0.03, easeOutCubic(age));
            ring.position.set(budX, dropY, 0);
            ring.scale.setScalar(lerp(0.32, 1.85, age));
            rMat.opacity = Math.sin(age * Math.PI) * 0.92;
          } else {
            ring.visible = false;
          }
        }
      }

      if (locked) {
        const lockAge = clamp01((frame - fMirrorLock) / 18);
        this.scene1Arena.mirrorEchoRing.visible = true;
        this.scene1Arena.mirrorEchoRing.position.set(budX, surfaceY + 0.015, 0);
        this.scene1Arena.mirrorEchoRing.scale.setScalar(lerp(0.65, 4.4, easeOutCubic(lockAge)));
        this.scene1Arena.mirrorEchoMat.opacity = (1 - lockAge) * 0.58;
      }

      const p1 = smoothstep(0, fEmit, frame);
      const p2 = smoothstep(fEmit, fMirrorLock, frame);
      const p3 = smoothstep(fMirrorLock, TIMELINE.scene1.end, frame);

      const camShakeAmt = (1.0 - smoothstep(fEmit, fEmit + 34, frame)) * (locked ? 0 : 1);
      const camShakeX = Math.sin(frame * 2.1) * 0.022 * camShakeAmt;
      const camShakeY = Math.cos(frame * 2.6) * 0.016 * camShakeAmt;

      const camX = safeOffsetX * 0.7 + lerp(-0.18, 0.34, p2) + camShakeX;
      const camY = lerp(0.18, 0.42, p1) + lerp(0.0, 0.58, p2) - p3 * 0.06 + camShakeY;
      const camZ = lerp(4.75, 4.28, p1) + lerp(0.0, 0.62, p2) + p3 * 0.28;

      _camPos.set(camX, camY, camZ);
      _camLook.set(safeOffsetX * 0.25, lerp(-0.16, -0.26, p2), 0);
      this.camera.fov = 42;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 2 (150..390): HOW ANC WORKS — MACRO MEMS MIC -> QFN DSP -> ZERO LINE
    // =========================================================================
    else if (frame < TIMELINE.scene2.end) {
      if (frame < TIMELINE.s2B.from) {
        // 2A (150..270): Extreme Macro Orbital Arc — Ambient Noise Curves into Earbud MEMS Mic!
        const p = (frame - TIMELINE.s2A.from) / TIMELINE.s2A.durationInFrames;
        const dive = smoothstep(0.72, 1.0, p);

        this.setBackground(_obsidianBg, 0.034);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cCrimson);
        this.studioHaloMat.opacity = 0.16;

        this.rimLight.color.copy(_cCrimson);
        this.rimLight.intensity = 2.6;
        this.accentPointLight.color.copy(_cCrimson);
        this.accentPointLight.position.set(-1.2, 0.5, 1.8);
        this.accentPointLight.intensity = 2.8;

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.position.set(0.42, 0.06 + Math.sin(frame * 0.06) * 0.035, 0.12);
        this.heroBudRight.root.scale.setScalar(1.38);
        this.heroBudRight.root.rotation.set(0.08, lerp(-0.62, -0.28, easeOutCubic(p)), -0.06);
        this.heroBudRight.micGlowMat.color.copy(_cCrimson);
        this.heroBudRight.micGlowMat.emissive.copy(_cCrimson);
        this.heroBudRight.micGlowMat.emissiveIntensity = 2.2 + Math.sin(frame * 0.45) * 0.6;
        this.heroBudRight.touchRingMat.color.copy(_cEmerald);
        this.heroBudRight.touchRingMat.emissive.copy(_cEmerald);
        this.heroBudRight.ledGlowSprite.material.color.copy(_cEmerald);
        this.heroBudRight.ledGlowSprite.material.opacity = 0.55;

        // Smooth continuous optical crimson wave ribbon feeding into MEMS mic
        this.waveRibbons.root.visible = true;
        this.waveRibbons.root.position.set(-1.35, 0.34, -0.15);
        this.waveRibbons.root.scale.set(0.55, 0.85, 1);
        this.waveRibbons.zeroAxisLine.visible = false;
        this.waveRibbons.update({
          phase: frame * 0.22,
          noiseAmp: 0.42,
          antiAmp: 0,
          antiVisible: 0,
          sumVisible: 0,
          cancelProgress: 0,
          spikeIntensity: 0,
          spikeX: 0,
          ySpread: 0,
          mode: 'dual',
        });

        // Physically motivated acoustic droplets entering the MEMS mic aperture
        this.particles.mesh.visible = true;
        this.particles.update({
          frame,
          mode: 'micInflow',
          progress: p,
          freezeFactor: 0,
          center: _center.set(0.08, 0.68, 0.42),
        });

        // Parabolic macro orbital push-in so studio reflections sweep across obsidian clearcoat
        const orbitAngle = lerp(-0.18, 0.08, easeOutCubic(p));
        const radius = lerp(4.85, 3.6, easeOutCubic(p));
        _camPos.set(
          safeOffsetX * 0.7 + Math.sin(orbitAngle) * radius,
          lerp(0.18, 0.52, easeOutCubic(p)) + dive * 0.08,
          Math.cos(orbitAngle) * radius
        );
        _camLook.set(lerp(0.0, 0.16, dive), lerp(0.1, 0.42, dive), 0.1);
      } else if (frame < TIMELINE.s2C.from) {
        // 2B (270..300): Machined QFN Silicon DSP Package — Physical 180° Continuous Ribbon Inversion!
        const flipT = smoothstep(KEY_FRAMES.s2DspPulse, KEY_FRAMES.s2FlipEnd, frame);
        const pulseFlash = Math.exp(-Math.pow((frame - KEY_FRAMES.s2DspPulse) / 4.2, 2));

        this.setBackground(_dspLabBg, 0.032);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.studioHaloMat.opacity = 0.16 + pulseFlash * 0.2;

        this.rimLight.color.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.rimLight.intensity = 2.9;
        this.accentPointLight.color.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.accentPointLight.position.set(0, 0.7, 2.2);
        this.accentPointLight.intensity = 2.8 + pulseFlash * 2.0;

        this.dspChamber.root.visible = true;
        this.dspChamber.root.position.set(-0.04, 0.02, 0);
        // Angled hero product tilt showing gold QFN perimeter leads + etched silicon die
        this.dspChamber.chipAssembly.rotation.set(
          lerp(0.62, 0.46, flipT),
          lerp(-0.28, 0.24, flipT),
          0
        );
        this.dspChamber.coreTraceMat.color.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.dspChamber.coreTraceMat.emissive.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.dspChamber.coreTraceMat.emissiveIntensity = 1.6 + pulseFlash * 2.0;
        this.dspChamber.outerRing.rotation.z = frame * 0.025;

        // Smooth continuous 3D optical sine-wave ribbon physically inverting 180° across the DSP die!
        _flipColor.copy(_cCrimson).lerp(_cEmerald, flipT);
        this.dspChamber.flipWaveGroup.rotation.z = flipT * Math.PI;
        this.dspChamber.updateFlipWave(frame * 0.22, _flipColor);

        this.dspChamber.flashRing.scale.setScalar(0.6 + flipT * 2.6);
        this.dspChamber.flashRingMat.opacity = pulseFlash * 0.85;

        // Overhead-angled precision macro arc around the QFN silicon chip
        _camPos.set(
          safeOffsetX * 0.6 + lerp(-0.36, 0.38, flipT),
          lerp(0.95, 0.58, flipT),
          lerp(4.35, 3.88, flipT)
        );
        _camLook.set(safeOffsetX * 0.2, 0.08, 0);
      } else {
        // 2C (300..390): Pure Obsidian Acoustic Void — Continuous Crimson (+1) & Jade (-1) Ribbons Flatten to ZERO!
        const p = (frame - TIMELINE.s2C.from) / TIMELINE.s2C.durationInFrames;
        const mergeT = smoothstep(0.18, 0.82, p);
        const cancelT = smoothstep(KEY_FRAMES.s2CancelComplete - 12, KEY_FRAMES.s2CancelComplete, frame);
        const snapFlash = Math.exp(-Math.pow((frame - KEY_FRAMES.s2CancelComplete) / 4.5, 2));

        this.setBackground(_obsidianBg, 0.03);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cEmerald);
        this.studioHaloMat.opacity = 0.14 + snapFlash * 0.34;

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.4 + snapFlash * 1.8;
        this.accentPointLight.color.copy(_cEmerald);
        this.accentPointLight.position.set(0, 0.2, 2.2);
        this.accentPointLight.intensity = 2.1 + snapFlash * 2.6;

        this.waveRibbons.root.visible = true;
        this.waveRibbons.root.position.set(-0.04, 0.05, 0);
        this.waveRibbons.root.scale.setScalar(0.84);
        this.waveRibbons.zeroAxisLine.visible = true;
        this.waveRibbons.cancelFlashMat.opacity = snapFlash * 0.92;
        this.waveRibbons.cancelFlashLine.scale.set(1, 0.4 + snapFlash * 2.0, 1);

        this.waveRibbons.update({
          phase: frame * (0.2 * (1 - cancelT * 0.9)),
          noiseAmp: 0.64,
          antiAmp: 0.64,
          antiVisible: 1,
          sumVisible: smoothstep(0.55, 0.86, p),
          cancelProgress: cancelT,
          spikeIntensity: 0,
          spikeX: 0,
          ySpread: lerp(0.76, 0.0, easeOutCubic(mergeT)),
          mode: 'collide',
        });

        // Sweeping horizontal parallax dolly that locks dead-still right as cancellation snaps to zero
        const dollyT = easeOutCubic(smoothstep(0, 0.85, p));
        _camPos.set(
          safeOffsetX * 0.6 + lerp(-0.42, 0.28, dollyT),
          lerp(0.28, 0.08, dollyT),
          lerp(5.18, 4.68, dollyT)
        );
        _camLook.set(safeOffsetX * 0.2, -0.04, 0);
      }

      this.camera.fov = V4_OPTICAL_STAGE.fov;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 3 (390..690): 15 μs CHRONOGRAPH -> CURVED BLINK APERTURE -> GLSL SHIELD
    // =========================================================================
    else if (frame < TIMELINE.scene3.end) {
      if (frame < TIMELINE.s3B.from) {
        // 3A (390..540): Luxury Brushed-Titanium Precision Acoustic Chronograph (15 μs!)
        const p = (frame - TIMELINE.s3A.from) / TIMELINE.s3A.durationInFrames;
        const locked = frame >= KEY_FRAMES.s3CounterLock;
        const lockAge = locked ? clamp01((frame - KEY_FRAMES.s3CounterLock) / 16) : 0;

        this.setBackground(_obsidianBg, 0.03);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cEmerald);
        this.studioHaloMat.opacity = 0.16 + (locked ? (1 - lockAge) * 0.24 : 0);

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.6;
        this.accentPointLight.color.copy(_cEmerald);
        this.accentPointLight.position.set(0, 0.4, 2.5);
        this.accentPointLight.intensity = 2.4;

        this.chronoRings.root.visible = true;
        this.chronoRings.root.position.set(-0.04, 0.06, 0);
        this.chronoRings.root.scale.setScalar(0.92);

        const spinTime = locked ? KEY_FRAMES.s3CounterLock : frame;
        this.chronoRings.outerRing.rotation.z = -spinTime * 0.014;
        this.chronoRings.midRing.rotation.set(Math.sin(spinTime * 0.04) * 0.35, spinTime * 0.05, 0);
        this.chronoRings.innerRing.rotation.set(spinTime * 0.06, Math.cos(spinTime * 0.05) * 0.4, 0);
        this.chronoRings.sweepHand.rotation.z = locked
          ? -Math.PI * 0.15
          : -(frame - TIMELINE.s3A.from) * 0.22;

        if (locked) {
          this.chronoRings.lockPulseRing.visible = true;
          this.chronoRings.lockPulseRing.scale.setScalar(1 + easeOutCubic(lockAge) * 1.45);
          this.chronoRings.lockPulseMat.opacity = (1 - lockAge) * 0.82;
        }

        // Watchmaker orbital sweep that halts crisply at the 15 μs counter lock
        const orbitP = smoothstep(0, 0.62, p);
        _camPos.set(
          safeOffsetX * 0.65 + lerp(-0.54, 0.32, easeOutCubic(orbitP)),
          lerp(0.42, 0.14, easeOutCubic(orbitP)),
          lerp(5.45, 4.65, easeOutCubic(orbitP))
        );
        _camLook.set(safeOffsetX * 0.2, -0.04, 0);
      } else if (frame < TIMELINE.s3C.from) {
        // 3B (540..600): Sculpted Curved Almond Golden Blink Aperture vs Jade Photon Orbit (20,000×)
        const p = (frame - TIMELINE.s3B.from) / TIMELINE.s3B.durationInFrames;
        const blinkClose = Math.sin(p * Math.PI);

        this.setBackground(_obsidianBg, 0.03);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cAmber).lerp(_cEmerald, 0.5);
        this.studioHaloMat.opacity = 0.16;

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.8;
        this.accentPointLight.color.copy(_cAmber);
        this.accentPointLight.position.set(0, 0.2, 2.4);
        this.accentPointLight.intensity = 2.4;

        this.chronoRings.root.visible = true;
        this.chronoRings.root.position.set(-0.04, 0.06, 0);
        this.chronoRings.root.scale.setScalar(0.95);
        this.chronoRings.outerRing.visible = false;
        this.chronoRings.midRing.visible = false;
        this.chronoRings.innerRing.visible = false;
        this.chronoRings.sweepHand.visible = false;

        // Curved brushed-gold almond eyelids sweeping smoothly together inside the circular aperture
        this.chronoRings.blinkGroup.visible = true;
        this.chronoRings.blinkTopLid.position.y = lerp(0.56, 0.0, blinkClose);
        this.chronoRings.blinkTopLid.scale.y = lerp(1.0, 0.88, blinkClose);
        this.chronoRings.blinkBottomLid.position.y = lerp(-0.56, 0.0, blinkClose);
        this.chronoRings.blinkBottomLid.scale.y = lerp(1.0, 0.88, blinkClose);
        this.chronoRings.blinkIrisCore.scale.setScalar(1 - blinkClose * 0.18);

        // Blindingly fast jade-mint photon comet completing dozens of laps during 1 blink
        this.chronoRings.ancTurbine.visible = true;
        this.chronoRings.ancTurbine.rotation.z = -(frame - TIMELINE.s3B.from) * 0.72;

        _camPos.set(
          safeOffsetX * 0.65 + lerp(0.28, -0.22, p),
          lerp(0.06, 0.22, p),
          lerp(5.08, 4.66, p)
        );
        _camLook.set(safeOffsetX * 0.2, -0.04, 0);
      } else {
        // 3C (600..690): GLSL Fresnel Jade-Mint Sanctuary Shield Deflecting Incoming Coral-Crimson Noise!
        const p = (frame - TIMELINE.s3C.from) / TIMELINE.s3C.durationInFrames;

        this.setBackground(_obsidianBg, 0.03);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cEmerald);
        this.studioHaloMat.opacity = 0.18;

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.9;
        this.accentPointLight.color.copy(_cCrimson);
        this.accentPointLight.position.set(-2.4, 0.3, 1.5);
        this.accentPointLight.intensity = 2.4;

        this.earSanctuary.root.visible = true;
        this.earSanctuary.root.position.set(0.32, 0.06, 0);
        this.earSanctuary.shieldMat.uniforms.uOpacity.value = 0.9;
        this.earSanctuary.shieldRim.rotation.y = frame * 0.025;
        this.earSanctuary.coreOrb.scale.setScalar(1 + Math.sin(frame * 0.12) * 0.05);

        for (let i = 0; i < this.earSanctuary.incomingRings.length; i++) {
          const ring = this.earSanctuary.incomingRings[i];
          const rMat = ring.material as THREE.MeshBasicMaterial;
          const phase = ((frame * 0.038 + i * 0.25) % 1 + 1) % 1;
          ring.visible = true;
          ring.position.set(lerp(-3.4, -1.36, phase), 0, 0);
          ring.scale.setScalar(lerp(0.65, 1.45, phase));
          const hitFade = phase > 0.78 ? 1 - (phase - 0.78) / 0.22 : Math.min(1, phase * 4);
          rMat.color.copy(_cCrimson).lerp(_cEmerald, smoothstep(0.75, 0.98, phase));
          rMat.opacity = hitFade * 0.85;
        }

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.position.set(0.32, 0.04, 0.18);
        this.heroBudRight.root.scale.setScalar(0.84);
        this.heroBudRight.root.rotation.set(0.06, -0.35 + p * 0.34, -0.05);
        this.heroBudRight.micGlowMat.color.copy(_cEmerald);
        this.heroBudRight.micGlowMat.emissive.copy(_cEmerald);
        this.heroBudRight.touchRingMat.color.copy(_cEmerald);
        this.heroBudRight.touchRingMat.emissive.copy(_cEmerald);

        // Smooth three-quarter orbital sweep around the acoustic sanctuary dome
        _camPos.set(
          safeOffsetX * 0.65 + lerp(-0.38, 0.44, easeOutCubic(p)),
          lerp(0.28, 0.12, easeOutCubic(p)),
          lerp(5.38, 4.84, easeOutCubic(p))
        );
        _camLook.set(0.08, -0.04, 0);
      }

      this.camera.fov = V4_OPTICAL_STAGE.fov;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 4 (690..930): 95 dB TRANSIENT SPIKE (4A) -> ALABASTER DAYLIGHT LOUVERS (4B)
    // =========================================================================
    else if (frame < TIMELINE.scene4.end) {
      if (frame < TIMELINE.s4B.from) {
        // 4A (690..810): Sudden Champagne-Amber Transient Needle slipping past lagging jade wave!
        const p = (frame - TIMELINE.s4A.from) / TIMELINE.s4A.durationInFrames;
        const spikeAge = frame - KEY_FRAMES.s4SpikeJump;
        const spikeActive = spikeAge >= 0;
        const spikeIntensity = spikeActive
          ? Math.exp(-Math.pow((spikeAge - 10) / 22, 2))
          : 0;
        const delayedMintT = smoothstep(
          KEY_FRAMES.s4SpikeJump + KEY_FRAMES.s4MintDelayFrames,
          KEY_FRAMES.s4SpikeJump + 42,
          frame
        );

        this.setBackground(_obsidianBg, 0.032);
        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cAmber);
        this.studioHaloMat.opacity = 0.12 + spikeIntensity * 0.28;

        this.rimLight.color.copy(_cAmber);
        this.rimLight.intensity = 2.2 + spikeIntensity * 2.0;
        this.accentPointLight.color.copy(_cAmber);
        this.accentPointLight.position.set(0, 0.6, 2.2);
        this.accentPointLight.intensity = 2.0 + spikeIntensity * 3.0;

        // Continuous optical ribbon erupting cleanly into a sharp 95 dB transient needle at f=725
        this.waveRibbons.root.visible = true;
        this.waveRibbons.root.position.set(-0.04, -0.08, 0);
        this.waveRibbons.root.scale.setScalar(0.84);
        this.waveRibbons.zeroAxisLine.visible = true;
        this.waveRibbons.update({
          phase: frame * 0.18,
          noiseAmp: 0.24,
          antiAmp: lerp(0.24, 0.36, delayedMintT),
          antiVisible: 1,
          sumVisible: 0,
          cancelProgress: 0,
          spikeIntensity,
          spikeX: 0,
          ySpread: 0.18,
          mode: 'spike',
        });

        // Brief physically motivated shock burst strictly during the transient eruption
        if (spikeActive && spikeAge < 54) {
          this.particles.mesh.visible = true;
          this.particles.update({
            frame,
            mode: 'spikeBurst',
            progress: clamp01(spikeAge / 54),
            freezeFactor: 0,
            center: _center.set(0, 0.2, 0),
          });
        }

        const microShake = spikeActive ? Math.exp(-spikeAge / 14) * 0.042 : 0;
        _camPos.set(
          safeOffsetX * 0.65 + lerp(-0.22, 0.24, p) + Math.sin(frame * 2.8) * microShake,
          0.16 + Math.cos(frame * 3.1) * microShake,
          lerp(5.22, 4.78, p)
        );
        _camLook.set(safeOffsetX * 0.2, -0.06, 0);
      } else {
        // 4B (810..930): Macro Touch Sensor Ripple -> Warm Alabaster Daylight Louvers & Golden Sunbeams Open!
        // Background crosses 50% luminance at f=873 and dims back at f=924 (matching isV4LightBackdrop!)
        const p = (frame - TIMELINE.s4B.from) / TIMELINE.s4B.durationInFrames;
        const daylightRise = smoothstep(KEY_FRAMES.s4TouchRipple, KEY_FRAMES.s4TouchRipple + 26, frame);
        const daylightDim = 1 - smoothstep(TIMELINE.scene5.from - 12, TIMELINE.scene5.from, frame);
        const daylight = daylightRise * daylightDim;

        _bgColor.copy(_obsidianBg).lerp(_goldenDayBg, daylight);
        this.setBackground(_bgColor, lerp(0.032, 0.015, daylight));

        this.keyLight.color.setHex(0xfffaf0);
        this.keyLight.intensity = lerp(2.5, 3.05, daylight);
        this.hemiLight.color.setHex(0xfff7e6);
        this.hemiLight.groundColor.setHex(daylight > 0.5 ? 0xd6cfc2 : 0x0b101d);
        this.hemiLight.intensity = lerp(0.84, 1.38, daylight);
        this.rimLight.color.copy(_cAmber);
        this.rimLight.intensity = lerp(2.1, 2.7, daylight);
        this.accentPointLight.color.copy(_cAmber);
        this.accentPointLight.position.set(0, 0.8, 2.2);
        this.accentPointLight.intensity = lerp(2.0, 1.4, daylight);

        // Warm Brushed-Alabaster Architectural Louvers swinging open + volumetric golden sunlight shafts!
        this.earSanctuary.root.visible = true;
        this.earSanctuary.root.position.set(0, 0, 0);
        this.earSanctuary.shieldDome.visible = false;
        this.earSanctuary.shieldRim.visible = false;
        this.earSanctuary.coreOrb.visible = false;
        this.earSanctuary.louversGroup.visible = true;
        const openAngle = easeOutCubic(daylightRise) * 1.34;
        for (let i = 0; i < this.earSanctuary.louvers.length; i++) {
          this.earSanctuary.louvers[i].rotation.y = openAngle;
        }
        this.earSanctuary.sunBeamMat.uniforms.uOpacity.value = easeOutCubic(daylight) * 0.34;

        // Macro Hero R50i NC Earbud with champagne touch ripple blooming at f=860
        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.position.set(-0.04, 0.04 + Math.sin(frame * 0.06) * 0.025, 0.35);
        this.heroBudRight.root.scale.setScalar(1.36);
        this.heroBudRight.root.rotation.set(0.06, lerp(-0.32, 0.22, p), -0.04);
        this.heroBudRight.micGlowMat.color.copy(_cAmber);
        this.heroBudRight.micGlowMat.emissive.copy(_cAmber);
        this.heroBudRight.touchRingMat.color.copy(_cAmber);
        this.heroBudRight.touchRingMat.emissive.copy(_cAmber);
        this.heroBudRight.touchRingMat.emissiveIntensity = 1.8 + daylightRise * 1.5;
        this.heroBudRight.ledGlowSprite.material.color.copy(_cAmber);
        this.heroBudRight.ledGlowSprite.material.opacity = 0.62;

        if (frame >= KEY_FRAMES.s4TouchRipple) {
          const ripAge = clamp01((frame - KEY_FRAMES.s4TouchRipple) / 28);
          this.heroBudRight.touchRippleMesh.scale.setScalar(1 + easeOutCubic(ripAge) * 7.2);
          this.heroBudRight.touchRippleMat.opacity = (1 - ripAge) * 0.88;
        }

        // Gentle sunlit dust motes drifting strictly inside the open golden daylight!
        if (daylight > 0.08) {
          this.particles.mesh.visible = true;
          this.particles.update({
            frame,
            mode: 'goldenAmbient',
            progress: daylight,
            freezeFactor: 0,
            center: _center.set(0, 0.1, 0),
          });
        }

        // Intimate macro crane pull-back opening into sunlit architecture
        _camPos.set(
          safeOffsetX * 0.65 + lerp(-0.28, 0.32, easeOutCubic(daylightRise)),
          lerp(0.08, 0.36, easeOutCubic(daylightRise)),
          lerp(4.02, 4.78, easeOutCubic(daylightRise))
        );
        _camLook.set(safeOffsetX * 0.2, 0.02, 0.2);
      }

      this.camera.fov = V4_OPTICAL_STAGE.fov;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 5 (930..1260): +18M SHATTER -> ONE-TAKE TRAVERTINE CRANE ORBIT (5A -> 5B -> 5C)
    // =========================================================================
    else if (frame < TIMELINE.scene5.end) {
      // Exact travertine daylight window: rises f=1009..1039 (50% at 1024), dims f=1248..1260 (50% at 1254)
      const studioRise = smoothstep(KEY_FRAMES.s5ProductReveal - 6, KEY_FRAMES.s5ProductReveal + 24, frame);
      const studioDim = 1 - smoothstep(TIMELINE.scene6.from - 12, TIMELINE.scene6.from, frame);
      const brightStudio = studioRise * studioDim;

      _bgColor.copy(_obsidianBg).lerp(_travertineBg, brightStudio);
      this.setBackground(_bgColor, lerp(0.032, 0.014, brightStudio));

      this.keyLight.color.setHex(0xfffdf9);
      this.keyLight.intensity = lerp(2.4, 3.05, brightStudio);
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(brightStudio > 0.5 ? 0xd8d1c5 : 0x0b101d);
      this.hemiLight.intensity = lerp(0.8, 1.38, brightStudio);
      this.rimLight.color.copy(brightStudio > 0.5 ? _cEmerald : _cCrimson);
      this.rimLight.intensity = lerp(2.6, 1.85, brightStudio);
      this.accentPointLight.color.copy(brightStudio > 0.5 ? _cEmerald : _cCrimson);
      this.accentPointLight.intensity = lerp(2.4, 1.15, brightStudio);

      const caseOnPlinthY = V4_OPTICAL_STAGE.plinthTopY - this.chargingCase.bottomY * 0.86;

      // TRUE CONTINUOUS ONE-TAKE CRANE CAMERA ACROSS 5A -> 5B -> 5C (zero jump cuts at f=1110 / f=1170!)
      const preRevealT = smoothstep(TIMELINE.s5A.from, KEY_FRAMES.s5ProductReveal, frame);
      const oneTakeT = smoothstep(KEY_FRAMES.s5ProductReveal, TIMELINE.scene5.end, frame);
      const camX =
        frame < KEY_FRAMES.s5ProductReveal
          ? safeOffsetX * 0.7 + lerp(-0.18, -0.34, preRevealT)
          : safeOffsetX * 0.7 + lerp(-0.34, 0.52, oneTakeT);
      const camY =
        frame < KEY_FRAMES.s5ProductReveal
          ? lerp(0.22, 0.30, preRevealT)
          : 0.30 + Math.sin(oneTakeT * Math.PI * 0.85) * 0.22;
      const camZ =
        frame < KEY_FRAMES.s5ProductReveal
          ? lerp(5.52, V4_OPTICAL_STAGE.scene5CameraZ, preRevealT)
          : V4_OPTICAL_STAGE.scene5CameraZ - Math.sin(oneTakeT * Math.PI) * 0.14;

      _camPos.set(camX, camY, camZ);
      _camLook.set(safeOffsetX * 0.22, lookY + Math.sin(oneTakeT * Math.PI) * 0.06, 0);

      if (frame < TIMELINE.s5B.from) {
        // 5A (930..1110): +18M Obsidian Monolith Shatters -> Anker R50i NC Reveal on Travertine Plinth!
        const shatterT = smoothstep(KEY_FRAMES.s5ProductReveal - 18, KEY_FRAMES.s5ProductReveal + 12, frame);
        const revealT = easeOutBack(smoothstep(KEY_FRAMES.s5ProductReveal - 2, KEY_FRAMES.s5ProductReveal + 26, frame));

        if (frame < KEY_FRAMES.s5ProductReveal + 16) {
          this.priceMonolith.root.visible = true;
          this.priceMonolith.root.position.set(-0.04, 0.06, 0);
          this.priceMonolith.root.rotation.y = lerp(-0.16, 0.12, clamp01((frame - TIMELINE.s5A.from) / 85));
          for (let i = 0; i < this.priceMonolith.shards.length; i++) {
            const sh = this.priceMonolith.shards[i];
            const fly = Math.pow(shatterT, 1.35);
            sh.mesh.position.copy(sh.basePos).addScaledVector(sh.flyDir, fly * 2.35);
            sh.mesh.rotation.set(
              sh.spinAxis.x * fly * 4.5,
              sh.spinAxis.y * fly * 4.5,
              sh.spinAxis.z * fly * 4.5
            );
            sh.mesh.scale.setScalar(Math.max(0.001, 1 - fly * 0.85));
          }
        }

        if (frame >= KEY_FRAMES.s5ProductReveal - 4) {
          this.studioPlinth.visible = true;
          this.studioFloor.visible = true;

          const openT = smoothstep(KEY_FRAMES.s5ProductReveal + 14, KEY_FRAMES.s5ProductReveal + 52, frame);
          this.chargingCase.root.visible = true;
          this.chargingCase.root.position.set(-0.04, caseOnPlinthY, 0);
          this.chargingCase.root.scale.setScalar(0.86 * Math.max(0.01, revealT));
          this.chargingCase.root.rotation.set(0.06, lerp(-0.48, 0.24, openT), 0);
          this.chargingCase.lidPivot.rotation.x = -1.35 * openT;
          this.chargingCase.cavityGlowMat.opacity = openT * 0.48;
          this.chargingCase.ledMat.color.copy(_cEmerald);
          this.chargingCase.ledMat.emissive.copy(_cEmerald);

          const budRise = easeOutCubic(openT);
          this.heroBudLeft.root.visible = budRise > 0.05;
          this.heroBudLeft.root.position.set(-0.56, caseOnPlinthY + 0.52 + budRise * 0.68, 0.16);
          this.heroBudLeft.root.scale.setScalar(0.72 * Math.min(1, budRise * 1.4));
          this.heroBudLeft.root.rotation.set(0.08, 0.28 + openT * 0.25, 0.08);
          this.heroBudLeft.touchRingMat.color.copy(_cEmerald);
          this.heroBudLeft.touchRingMat.emissive.copy(_cEmerald);

          this.heroBudRight.root.visible = budRise > 0.05;
          this.heroBudRight.root.position.set(0.48, caseOnPlinthY + 0.52 + budRise * 0.68, 0.16);
          this.heroBudRight.root.scale.setScalar(0.72 * Math.min(1, budRise * 1.4));
          this.heroBudRight.root.rotation.set(0.08, -0.28 - openT * 0.25, -0.08);
          this.heroBudRight.touchRingMat.color.copy(_cEmerald);
          this.heroBudRight.touchRingMat.emissive.copy(_cEmerald);
        }
      } else if (frame < TIMELINE.s5C.from) {
        // 5B (1110..1170): 45-Hour Frosted-Glass Twin Energy Pillars (10h + 35h) on Travertine Plinth!
        const p = (frame - TIMELINE.s5B.from) / TIMELINE.s5B.durationInFrames;
        const fillT = easeOutCubic(smoothstep(0.05, 0.78, p));

        this.studioPlinth.visible = true;
        this.studioFloor.visible = true;

        this.batteryCore.root.visible = true;
        this.batteryCore.root.position.set(-0.04, V4_OPTICAL_STAGE.plinthTopY, 0.15);
        this.batteryCore.root.scale.setScalar(0.92);
        this.batteryCore.budCellFill.scale.y = Math.max(0.04, fillT);
        this.batteryCore.caseCellFill.scale.y = Math.max(0.04, fillT);
        this.batteryCore.ringOrbit.rotation.z = frame * 0.03;
        this.batteryCore.dayNightOrbit.rotation.set(1.15, 0, frame * 0.06);

        this.chargingCase.root.visible = true;
        this.chargingCase.root.position.set(-0.04, caseOnPlinthY, -0.92);
        this.chargingCase.root.scale.setScalar(0.72);
        this.chargingCase.root.rotation.set(0.04, 0.22, 0);
        this.chargingCase.lidPivot.rotation.x = -1.25;
        this.chargingCase.cavityGlowMat.opacity = 0.42;
      } else {
        // 5C (1170..1260): Integrated Built-In Smartphone Stand Tray Slides Out & Plays Cinema Film!
        const p = (frame - TIMELINE.s5C.from) / TIMELINE.s5C.durationInFrames;
        const trayOut = easeOutCubic(smoothstep(0.06, 0.36, p));
        const phoneDrop = easeOutCubic(smoothstep(0.28, 0.62, p));

        this.studioPlinth.visible = true;
        this.studioFloor.visible = true;

        this.chargingCase.root.visible = true;
        this.chargingCase.root.position.set(-0.08, caseOnPlinthY, -0.1);
        this.chargingCase.root.scale.setScalar(0.86);
        this.chargingCase.root.rotation.set(0.05, lerp(0.24, -0.32, smoothstep(0, 0.45, p)), 0);
        this.chargingCase.lidPivot.rotation.x = -1.18;
        this.chargingCase.standTray.position.set(0, -0.91, lerp(0.02, 0.78, trayOut));

        if (phoneDrop > 0.01) {
          this.textures.updateCinemaScreen(frame);
          this.chargingCase.phoneStandSlot.add(this.smartphone.root);
          this.smartphone.root.visible = true;
          this.smartphone.cinemaMesh.visible = true;
          this.smartphone.appMesh.visible = false;
          this.smartphone.root.scale.setScalar(0.92);
          this.smartphone.root.position.set(0, lerp(2.2, 0.66, phoneDrop), -0.02);
          this.smartphone.root.rotation.set(-0.22, 0, Math.PI / 2);
        }

        this.heroBudLeft.root.visible = true;
        this.heroBudLeft.root.position.set(-1.32, V4_OPTICAL_STAGE.plinthTopY + 0.48, 0.65);
        this.heroBudLeft.root.scale.setScalar(0.56);
        this.heroBudLeft.root.rotation.set(0.12, 0.48, 0.14);

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.position.set(1.26, V4_OPTICAL_STAGE.plinthTopY + 0.48, 0.65);
        this.heroBudRight.root.scale.setScalar(0.56);
        this.heroBudRight.root.rotation.set(0.12, -0.48, -0.14);
      }

      this.camera.fov = V4_OPTICAL_STAGE.fov;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 6 (1260..1500): PRECISION X-RAY FAKE vs ORIGINAL SCAN (6A) -> LUXURY CTA SHOWCASE (6B)
    // =========================================================================
    else {
      this.setBackground(_xrayLabBg, 0.03);

      if (frame < TIMELINE.s6B.from) {
        // 6A (1260..1410): Translucent Glass X-Ray Scan (Counterfeit Teardown -> Original PCB + Soundcore App!)
        const isOriginal = frame >= KEY_FRAMES.s6PhoneSlide;
        const verifyP = smoothstep(KEY_FRAMES.s6PhoneSlide, KEY_FRAMES.s6PhoneSlide + 36, frame);
        const scanY = Math.sin((frame - TIMELINE.s6A.from) * 0.11) * 0.78;

        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(isOriginal ? _cEmerald : _cCrimson);
        this.studioHaloMat.opacity = 0.18;

        this.rimLight.color.copy(isOriginal ? _cEmerald : _cCrimson);
        this.rimLight.intensity = 2.9;
        this.accentPointLight.color.copy(isOriginal ? _cEmerald : _cCrimson);
        this.accentPointLight.position.set(0, 0.4, 2.2);
        this.accentPointLight.intensity = 2.5;

        this.setCaseXrayMode(true);
        this.chargingCase.root.visible = true;
        this.chargingCase.root.position.set(lerp(-0.04, -0.78, easeOutCubic(verifyP)), 0.08, 0);
        this.chargingCase.root.scale.setScalar(lerp(0.95, 0.76, verifyP));
        this.chargingCase.root.rotation.set(0.14, (frame - TIMELINE.s6A.from) * 0.012 - 0.35, 0);
        this.chargingCase.fakeInterior.visible = !isOriginal;
        this.chargingCase.originalInterior.visible = isOriginal;

        this.chargingCase.xrayPlane.visible = true;
        this.chargingCase.xrayPlane.position.set(0, scanY, 0);
        this.chargingCase.xrayPlaneMat.color.copy(isOriginal ? _cEmerald : _cCrimson);

        if (verifyP > 0.01) {
          this.textures.updateSoundcoreApp(frame, verifyP);
          this.smartphone.root.visible = true;
          this.smartphone.appMesh.visible = true;
          this.smartphone.cinemaMesh.visible = false;
          this.smartphone.root.scale.setScalar(0.76);
          this.smartphone.root.position.set(lerp(3.2, 0.86, easeOutCubic(verifyP)), 0.06, 0.25);
          this.smartphone.root.rotation.set(0.04, -0.22, 0);

          this.pairingBeamGroup.visible = true;
          for (let i = 0; i < this.pairingBeamDots.length; i++) {
            const u = ((i / this.pairingBeamDots.length + frame * 0.025) % 1 + 1) % 1;
            const bx = lerp(-0.42, 0.48, u);
            const by = 0.14 + Math.sin(u * Math.PI) * 0.32;
            this.pairingBeamDots[i].position.set(bx, by, 0.35);
            this.pairingBeamDots[i].scale.setScalar(Math.sin(u * Math.PI) * 1.2);
          }
        }

        // Smooth forensic inspection orbit widening as the phone enters
        _camPos.set(
          safeOffsetX * 0.65 + lerp(-0.32, 0.24, easeOutCubic(verifyP)),
          lerp(0.32, 0.18, verifyP),
          lerp(4.95, 5.4, easeOutCubic(verifyP))
        );
        _camLook.set(safeOffsetX * 0.2, -0.05, 0);
      } else {
        // 6B (1410..1500): Clean Luxury Obsidian Hero Showcase strictly ABOVE CTA Card (y >= scene6bHeroMinY = 0.56!)
        const p = (frame - TIMELINE.s6B.from) / TIMELINE.s6B.durationInFrames;
        const loopAlign = smoothstep(0.84, 1.0, p);

        this.studioHaloMesh.visible = true;
        this.studioHaloMat.color.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.studioHaloMat.opacity = 0.2;

        this.rimLight.color.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.rimLight.intensity = 2.8;
        this.accentPointLight.color.copy(_cCobalt).lerp(_cCrimson, loopAlign);
        this.accentPointLight.position.set(0, 0.85, 2.2);
        this.accentPointLight.intensity = 2.3;

        this.chargingCase.root.visible = true;
        this.chargingCase.root.scale.setScalar(0.72);
        this.chargingCase.root.position.set(-0.42, 0.68, -0.25);
        this.chargingCase.root.rotation.set(0.14, lerp(0.18, 0.52, p), 0);
        this.chargingCase.lidPivot.rotation.x = -1.35;
        this.chargingCase.cavityGlowMat.opacity = 0.58;
        this.chargingCase.ledMat.color.copy(_cEmerald);
        this.chargingCase.ledMat.emissive.copy(_cEmerald);

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.scale.setScalar(1.06);
        this.heroBudRight.root.position.set(
          0.86,
          Math.max(V4_OPTICAL_STAGE.scene6bHeroMinY, 0.78 + Math.sin(frame * 0.08) * 0.045),
          0.28
        );
        this.heroBudRight.root.rotation.set(0.1, lerp(-0.12, -0.42, loopAlign), -0.06);
        this.heroBudRight.micGlowMat.color.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.heroBudRight.micGlowMat.emissive.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.heroBudRight.micGlowMat.emissiveIntensity = 1.8;
        this.heroBudRight.touchRingMat.color.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.heroBudRight.touchRingMat.emissive.copy(_cEmerald).lerp(_cCrimson, loopAlign);
        this.heroBudRight.ledGlowSprite.material.color.copy(_cEmerald).lerp(_cCrimson, loopAlign);

        // Subtle horizontal luxury showcase drift strictly honoring scene6bCameraZ
        _camPos.set(
          safeOffsetX + lerp(-0.18, 0.16, p),
          0.28,
          V4_OPTICAL_STAGE.scene6bCameraZ
        );
        _camLook.set(safeOffsetX * 0.45, lookY, 0);
      }

      this.camera.fov = V4_OPTICAL_STAGE.fov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(_camPos);
    this.camera.lookAt(_camLook);
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      } else if (obj instanceof THREE.Sprite) {
        obj.material?.dispose();
      }
    });

    this.textures.dispose();
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();

    const dom = this.renderer.domElement;
    if (dom.parentNode) {
      dom.parentNode.removeChild(dom);
    }
  }
}
