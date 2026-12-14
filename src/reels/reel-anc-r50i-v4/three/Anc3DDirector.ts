import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KEY_FRAMES, TIMELINE } from '../timings';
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
import { createAncTextureSuite, type AncTextureSuite } from './proceduralTextures';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp01((x - e0) / Math.max(1e-6, e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

// Reusable module-scope scratch objects (zero per-frame GC inside renderFrame)
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _center = new THREE.Vector3();
const _bgColor = new THREE.Color();
const _darkObsidian = new THREE.Color(0x060a14);
const _dspSilicon = new THREE.Color(0x040912);
const _goldenDay = new THREE.Color(0xeae0cc);
const _travertineDay = new THREE.Color(0xece6da);
const _xrayLab = new THREE.Color(0x050a16);
const _rimColor = new THREE.Color();
const _cCrimson = new THREE.Color(0xff3b4e);
const _cEmerald = new THREE.Color(0x10e89f);
const _cAmber = new THREE.Color(0xffb020);
const _cCobalt = new THREE.Color(0x2e7bff);
const _cWarmSun = new THREE.Color(0xfff1d6);

const detectSoftwareWebGL = (): boolean => {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    );
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
};

export class Anc3DDirector {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly envRT: THREE.WebGLRenderTarget;
  private readonly textures: AncTextureSuite;

  // Lights
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly accentPointLight: THREE.PointLight;

  // Architectural Studio Floor & Plinth
  private readonly studioPlinth: THREE.Mesh;
  private readonly studioFloor: THREE.Mesh;

  // Hero 3D Models
  private readonly heroBudRight: EarbudRig;
  private readonly heroBudLeft: EarbudRig;
  private readonly chargingCase: ChargingCaseRig;
  private readonly dspChamber: DspChamberRig;
  private readonly waveRibbons: WaveRibbonsRig;
  private readonly chronoRings: ChronoRingsRig;
  private readonly earSanctuary: EarSanctuaryRig;
  private readonly smartphone: SmartphoneRig;
  private readonly priceMonolith: PriceMonolithRig;
  private readonly batteryCore: BatteryCoreRig;
  private readonly particles: AcousticParticlesRig;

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
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.background = _darkObsidian.clone();
    this.scene.fog = new THREE.FogExp2(0x060a14, 0.045);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);

    // Physical studio IBL via RoomEnvironment so matte obsidian plastic & titanium catch real speculars
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.85;

    // 3-Point Studio Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff7eb, 2.35);
    this.keyLight.position.set(4.5, 6.8, 5.2);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 24;
    this.keyLight.shadow.camera.left = -5;
    this.keyLight.shadow.camera.right = 5;
    this.keyLight.shadow.camera.top = 5;
    this.keyLight.shadow.camera.bottom = -5;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x10e89f, 1.85);
    this.rimLight.position.set(-4.8, 2.5, -4.2);
    this.scene.add(this.rimLight);

    this.accentPointLight = new THREE.PointLight(0xff3b4e, 2.4, 14, 1.5);
    this.accentPointLight.position.set(0, 0.4, 2.2);
    this.scene.add(this.accentPointLight);

    // Procedural Textures
    this.textures = createAncTextureSuite(this.renderer);

    // Grounded Studio Plinth & Seamless Tabletop (for Scene 5 & 6 product showcases)
    const plinthMat = new THREE.MeshStandardMaterial({
      map: this.textures.travertinePlinth,
      roughness: 0.72,
      metalness: 0.05,
    });
    this.studioPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.46, 56), plinthMat);
    this.studioPlinth.position.set(0, -1.28, 0);
    this.studioPlinth.receiveShadow = true;
    this.studioPlinth.visible = false;
    this.scene.add(this.studioPlinth);

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xe4ddd0,
      roughness: 0.88,
      metalness: 0.02,
    });
    this.studioFloor = new THREE.Mesh(new THREE.CircleGeometry(18, 48), floorMat);
    this.studioFloor.rotation.x = -Math.PI / 2;
    this.studioFloor.position.set(0, -1.52, 0);
    this.studioFloor.receiveShadow = true;
    this.studioFloor.visible = false;
    this.scene.add(this.studioFloor);

    // Instantiate Hero 3D Hardware & Acoustic Assemblies
    this.heroBudRight = createEarbud3D(this.textures, 'right');
    this.heroBudLeft = createEarbud3D(this.textures, 'left');
    this.chargingCase = createChargingCase3D(this.textures);
    this.dspChamber = createDspChamber3D(this.textures);
    this.waveRibbons = createWaveRibbons3D();
    this.chronoRings = createChronoRings3D();
    this.earSanctuary = createEarSanctuary3D();
    this.smartphone = createSmartphone3D(this.textures);
    this.priceMonolith = createPriceMonolith3D();
    this.batteryCore = createBatteryCore3D();
    this.particles = createAcousticParticles3D();

    this.scene.add(
      this.heroBudRight.root,
      this.heroBudLeft.root,
      this.chargingCase.root,
      this.dspChamber.root,
      this.waveRibbons.root,
      this.chronoRings.root,
      this.earSanctuary.root,
      this.smartphone.root,
      this.priceMonolith.root,
      this.batteryCore.root,
      this.particles.mesh
    );

    this.renderFrame(0);
  }

  public renderFrame(frame: number): void {
    if (this.disposed) return;

    // Reset all stage assemblies before deterministic scene choreography
    this.heroBudRight.root.visible = false;
    this.heroBudLeft.root.visible = false;
    this.chargingCase.root.visible = false;
    this.dspChamber.root.visible = false;
    this.waveRibbons.root.visible = false;
    this.chronoRings.root.visible = false;
    this.earSanctuary.root.visible = false;
    this.smartphone.root.visible = false;
    this.priceMonolith.root.visible = false;
    this.batteryCore.root.visible = false;
    this.studioPlinth.visible = false;
    this.studioFloor.visible = false;

    // Reset case X-Ray defaults
    this.chargingCase.shellMat.opacity = 1;
    this.chargingCase.shellMat.wireframe = false;
    this.chargingCase.lidMat.opacity = 1;
    this.chargingCase.fakeInterior.visible = false;
    this.chargingCase.originalInterior.visible = false;
    this.chargingCase.xrayPlane.visible = false;
    this.chargingCase.cavityGlowMat.opacity = 0;
    this.chargingCase.standTray.position.set(0, -0.82, 0.04);
    this.chargingCase.lidPivot.rotation.x = 0;

    // Default optical-safe look target offset (slightly right on X so subject sits optically in safe zone X:64..928)
    const safeOffsetX = 0.14;
    _center.set(0, 0, 0);

    // =========================================================================
    // SCENE 1 (0..150): 3D EARBUD IN ACOUSTIC STORM -> DEAD-SILENCE VACUUM FREEZE
    // =========================================================================
    if (frame < TIMELINE.scene1.end) {
      const p = frame / TIMELINE.scene1.end;
      const collideT = smoothstep(KEY_FRAMES.s1Collide - 6, KEY_FRAMES.s1Collide + 4, frame);

      // Background & Lighting
      _bgColor.copy(_darkObsidian);
      this.scene.background = _bgColor;
      (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
      (this.scene.fog as THREE.FogExp2).density = 0.05;

      _rimColor.copy(_cCrimson).lerp(_cEmerald, collideT);
      this.rimLight.color.copy(_rimColor);
      this.rimLight.intensity = lerp(2.4, 2.9, collideT);
      this.accentPointLight.color.copy(_rimColor);
      this.accentPointLight.intensity = lerp(3.0, 2.2, collideT);
      this.keyLight.intensity = 2.2;
      this.hemiLight.intensity = 0.85;

      // Hero Right Earbud rotating dramatically right from Frame 0
      this.heroBudRight.root.visible = true;
      this.heroBudRight.root.scale.setScalar(1.68);
      this.heroBudRight.root.position.set(0, 0.05 + Math.sin(frame * 0.05) * 0.08 * (1 - collideT * 0.8), 0);
      this.heroBudRight.root.rotation.set(
        lerp(0.24, 0.08, p),
        lerp(-0.65, 0.55, easeOutCubic(p)),
        lerp(-0.18, 0.05, p)
      );
      this.heroBudRight.micGlowMat.color.copy(_rimColor);
      this.heroBudRight.micGlowMat.emissive.copy(_rimColor);
      this.heroBudRight.micGlowMat.emissiveIntensity = lerp(0.9, 2.2, collideT);
      this.heroBudRight.touchRingMat.emissive.copy(_rimColor);
      this.heroBudRight.touchRingMat.emissiveIntensity = lerp(0.4, 1.8, collideT);
      this.heroBudRight.touchRippleMat.opacity = 0;

      // 3D Acoustic Wave Ribbons orbiting horizontally behind the earbud
      this.waveRibbons.root.visible = true;
      this.waveRibbons.root.position.set(0, -1.55, -0.8);
      this.waveRibbons.root.rotation.set(0.22, 0, 0);
      this.waveRibbons.root.scale.setScalar(0.92);
      const antiIn = smoothstep(82, 128, frame);
      this.waveRibbons.update({
        phase: frame * 0.18 * (1 - collideT * 0.94),
        noiseAmp: 1.0,
        antiAmp: antiIn,
        antiVisible: antiIn,
        sumVisible: smoothstep(126, 134, frame),
        cancelProgress: collideT,
        spikeIntensity: 0,
        spikeX: 0.5,
        ySpread: 0.52,
        mode: 'collide',
      });

      // 280 volumetric acoustic particles swirling -> freezing into emerald crystalline stillness at f=132!
      this.particles.update({
        frame,
        mode: 'hookStorm',
        progress: p,
        freezeFactor: collideT,
        center: _center,
      });

      // Continuous One-Take Camera: sweeping orbit that smoothly begins diving toward mic near f=135..150
      const divePrep = smoothstep(134, 150, frame);
      const orbitAngle = lerp(-0.42, 0.28, easeOutCubic(p));
      const camR = lerp(5.4, 4.35, easeOutCubic(p));
      _camPos.set(
        Math.sin(orbitAngle) * camR + safeOffsetX,
        lerp(0.65, 0.15, p) + divePrep * 0.45,
        Math.cos(orbitAngle) * camR - divePrep * 0.95
      );
      _camLook.set(safeOffsetX - divePrep * 0.25, -0.15 + divePrep * 0.65, 0);
      this.camera.fov = lerp(42, 38, divePrep);
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 2 (150..390): FLY INTO MEMS MIC (2A) -> DSP SILICON CHAMBER (2B) -> WAVE ANNIHILATION (2C)
    // =========================================================================
    else if (frame < TIMELINE.scene2.end) {
      if (frame < TIMELINE.s2B.from) {
        // 2A (150..270): Macro Zoom into External Feedforward MEMS Microphone Grille
        const p = (frame - TIMELINE.s2A.from) / TIMELINE.s2A.durationInFrames;
        const dive = smoothstep(0.62, 1.0, p);

        _bgColor.copy(_darkObsidian);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.045;

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.scale.setScalar(1.75);
        this.heroBudRight.root.position.set(0, 0.02, 0);
        this.heroBudRight.root.rotation.set(0.08, lerp(0.55, 0.92, p), 0.04);
        this.heroBudRight.micGlowMat.color.copy(_cCrimson).lerp(_cEmerald, Math.sin(frame * 0.25) * 0.5 + 0.5);
        this.heroBudRight.micGlowMat.emissive.copy(_cCrimson);
        this.heroBudRight.micGlowMat.emissiveIntensity = 1.6 + Math.sin(frame * 0.3) * 0.6;

        this.rimLight.color.copy(_cCrimson);
        this.rimLight.intensity = 2.5;
        this.accentPointLight.color.copy(_cCrimson);
        this.accentPointLight.intensity = 2.8;

        this.particles.update({
          frame,
          mode: 'micInflow',
          progress: p,
          freezeFactor: 0,
          center: _center,
        });

        // Camera smoothly flies directly toward the MEMS mic grille at (-0.38, 0.98, 0.48)
        _camPos.set(
          lerp(1.1, -0.65, easeOutCubic(p)) + safeOffsetX,
          lerp(0.65, 1.05, easeOutCubic(p)),
          lerp(3.45, 1.32, easeOutCubic(p)) - dive * 0.45
        );
        _camLook.set(lerp(-0.15, -0.34, p) + safeOffsetX * 0.5, lerp(0.55, 0.98, p), lerp(0.1, 0.35, p));
        this.camera.fov = lerp(38, 32, dive);
        this.camera.updateProjectionMatrix();
      } else if (frame < TIMELINE.s2C.from) {
        // 2B (270..300): INSIDE THE MICROSCOPIC DSP SILICON PHASE-INVERTER CHAMBER!
        const p = (frame - TIMELINE.s2B.from) / TIMELINE.s2B.durationInFrames;
        const flipT = smoothstep(0.1, 0.55, p);

        _bgColor.copy(_dspSilicon);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.08;

        this.dspChamber.root.visible = true;
        this.dspChamber.root.position.set(0, -0.2, 0);
        this.dspChamber.root.rotation.y = lerp(-0.35, 0.35, p);

        // Crystal core rotates 180 degrees with blinding emerald surge
        this.dspChamber.coreCrystal.rotation.set(frame * 0.08, flipT * Math.PI, frame * 0.05);
        this.dspChamber.coreCrystal.scale.setScalar(1 + Math.sin(flipT * Math.PI) * 0.38);
        this.dspChamber.coreMat.emissiveIntensity = 1.6 + Math.sin(flipT * Math.PI) * 2.4;

        // Input crimson pulse enters core -> emerald inverted pulse shoots out
        this.dspChamber.inputPulse.position.set(lerp(-2.5, -0.1, clamp01(p * 2)), 0.28, 0);
        this.dspChamber.outputPulse.position.set(lerp(0.1, 2.5, clamp01((p - 0.35) * 1.8)), 0.28, 0);

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 3.2;
        this.accentPointLight.color.copy(_cEmerald);
        this.accentPointLight.intensity = 3.8;
        this.keyLight.intensity = 1.6;

        this.particles.update({
          frame,
          mode: 'dspStream',
          progress: p,
          freezeFactor: 0,
          center: _center,
        });

        _camPos.set(lerp(-1.2, 1.35, p) + safeOffsetX, lerp(1.9, 1.45, p), lerp(3.4, 2.85, p));
        _camLook.set(safeOffsetX * 0.4, 0.05, 0);
        this.camera.fov = 44;
        this.camera.updateProjectionMatrix();
      } else {
        // 2C (300..390): Emerge out of DSP -> Opposing 3D Waves Collide & Annihilate to Flat Zero at f=375!
        const p = (frame - TIMELINE.s2C.from) / TIMELINE.s2C.durationInFrames;
        const cancelT = smoothstep(KEY_FRAMES.s2CancelComplete - 18, KEY_FRAMES.s2CancelComplete + 2, frame);

        _bgColor.copy(_darkObsidian);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.04;

        this.waveRibbons.root.visible = true;
        this.waveRibbons.root.position.set(0, -0.05, 0);
        this.waveRibbons.root.rotation.set(0.18, lerp(-0.22, 0.14, p), 0);
        this.waveRibbons.root.scale.setScalar(1.06);
        this.waveRibbons.update({
          phase: frame * 0.22 * (1 - cancelT * 0.96),
          noiseAmp: 1.05,
          antiAmp: 1.05,
          antiVisible: 1,
          sumVisible: smoothstep(0.45, 0.85, p),
          cancelProgress: cancelT,
          spikeIntensity: 0,
          spikeX: 0.5,
          ySpread: 1.05,
          mode: 'collide',
        });

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = lerp(2.2, 3.2, cancelT);
        this.accentPointLight.color.copy(_cEmerald);
        this.accentPointLight.intensity = lerp(2.5, 3.4, cancelT);

        this.particles.update({
          frame,
          mode: 'annihilate',
          progress: p,
          freezeFactor: cancelT,
          center: _center,
        });

        _camPos.set(lerp(-0.6, 0.5, p) + safeOffsetX, lerp(0.95, 0.25, p), lerp(5.4, 4.75, easeOutCubic(p)));
        _camLook.set(safeOffsetX * 0.5, -0.1, 0);
        this.camera.fov = 42;
        this.camera.updateProjectionMatrix();
      }
    }

    // =========================================================================
    // SCENE 3 (390..690): 15 MICROSECOND CHRONOGRAPH (3A) -> 20,000x TURBINE (3B) -> EAR SHIELD (3C)
    // =========================================================================
    else if (frame < TIMELINE.scene3.end) {
      _bgColor.copy(_darkObsidian);
      this.scene.background = _bgColor;
      (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
      (this.scene.fog as THREE.FogExp2).density = 0.042;
      this.keyLight.intensity = 2.25;
      this.hemiLight.intensity = 0.85;

      if (frame < TIMELINE.s3B.from) {
        // 3A (390..540): Precision 3D Machined Titanium Microsecond Chronograph Rings
        const p = (frame - TIMELINE.s3A.from) / TIMELINE.s3A.durationInFrames;
        const lockT = smoothstep(KEY_FRAMES.s3CounterLock - 8, KEY_FRAMES.s3CounterLock + 4, frame);

        this.chronoRings.root.visible = true;
        this.chronoRings.outerRing.visible = true;
        this.chronoRings.midRing.visible = true;
        this.chronoRings.innerRing.visible = true;
        this.chronoRings.blinkRing.visible = false;
        this.chronoRings.ancTurbine.visible = false;

        this.chronoRings.root.position.set(0, 0.05, 0);
        const spinSpeed = lerp(0.18, 0.015, lockT);
        this.chronoRings.outerRing.rotation.set(0.24, Math.sin(frame * 0.025) * 0.2, frame * spinSpeed * 0.5);
        this.chronoRings.midRing.rotation.set(-0.35, frame * spinSpeed * 1.4, -frame * spinSpeed);
        this.chronoRings.innerRing.rotation.set(frame * spinSpeed * 2.2, 0.4, frame * spinSpeed * 1.8);

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.6 + lockT * 0.8;
        this.accentPointLight.color.copy(_cEmerald);
        this.accentPointLight.intensity = 2.8;

        this.particles.update({
          frame,
          mode: 'chronoOrbit',
          progress: p,
          freezeFactor: lockT,
          center: _center,
        });

        _camPos.set(Math.sin(p * 1.1 - 0.5) * 1.6 + safeOffsetX, 0.35, lerp(5.8, 4.95, easeOutCubic(p)));
        _camLook.set(safeOffsetX * 0.6, 0, 0);
      } else if (frame < TIMELINE.s3C.from) {
        // 3B (540..600): 3D Speed Clash — Slow Amber Blink Ring vs Blazing 20,000x Emerald Turbine
        const p = (frame - TIMELINE.s3B.from) / TIMELINE.s3B.durationInFrames;

        this.chronoRings.root.visible = true;
        this.chronoRings.outerRing.visible = false;
        this.chronoRings.midRing.visible = false;
        this.chronoRings.innerRing.visible = false;
        this.chronoRings.blinkRing.visible = true;
        this.chronoRings.ancTurbine.visible = true;

        // Left amber ring barely moves (1 slow blink cycle)
        const blinkScaleY = 1 - Math.sin(p * Math.PI) * 0.72;
        this.chronoRings.blinkRing.scale.set(1, Math.max(0.12, blinkScaleY), 1);
        this.chronoRings.blinkRing.rotation.y = p * 0.35;

        // Right emerald turbine blazes furiously!
        this.chronoRings.ancTurbine.rotation.set(frame * 0.42, frame * 0.65, frame * 0.32);

        this.rimLight.color.copy(_cEmerald);
        this.accentPointLight.color.copy(_cAmber);
        this.accentPointLight.intensity = 2.4;

        this.particles.update({
          frame,
          mode: 'chronoOrbit',
          progress: p,
          freezeFactor: 0,
          center: _center.set(1.18, 0.32, 0),
        });

        _camPos.set(safeOffsetX, 0.22, lerp(5.5, 4.9, p));
        _camLook.set(safeOffsetX * 0.5, 0.12, 0);
      } else {
        // 3C (600..690): 3D Architectural Ear Sanctuary & Curved Emerald Energy Shield Deflecting Noise
        const p = (frame - TIMELINE.s3C.from) / TIMELINE.s3C.durationInFrames;

        this.earSanctuary.root.visible = true;
        this.earSanctuary.root.position.set(0, -0.05, -0.2);
        this.earSanctuary.root.rotation.set(0.08, lerp(-0.48, -0.22, p), 0);
        this.earSanctuary.shieldDome.visible = true;
        const impactPulse = Math.exp(-Math.pow((frame - 634) * 0.14, 2));
        this.earSanctuary.shieldMat.color.copy(_cEmerald);
        this.earSanctuary.shieldMat.emissive.copy(_cEmerald);
        this.earSanctuary.shieldMat.opacity = 0.28 + impactPulse * 0.32;
        this.earSanctuary.shieldMat.emissiveIntensity = 0.65 + impactPulse * 1.8;
        this.earSanctuary.shieldRimMat.color.copy(_cEmerald);
        this.earSanctuary.shieldRimMat.opacity = 0.85;
        this.earSanctuary.coreGlowMat.color.copy(_cEmerald);
        this.earSanctuary.coreGlowMat.emissive.copy(_cEmerald);

        // Louvers sealed tightly in ANC mode
        for (let i = 0; i < this.earSanctuary.louvers.length; i++) {
          this.earSanctuary.louvers[i].rotation.x = 0;
        }

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.8;
        this.accentPointLight.color.copy(_cCrimson);
        this.accentPointLight.intensity = 2.2;

        this.particles.update({
          frame,
          mode: 'shieldDeflect',
          progress: p,
          freezeFactor: 0,
          center: _center.set(0, -0.05, -0.2),
        });

        _camPos.set(lerp(1.75, 1.05, easeOutCubic(p)) + safeOffsetX, 0.42, lerp(4.85, 4.35, p));
        _camLook.set(safeOffsetX * 0.5, -0.05, -0.1);
      }

      this.camera.fov = 42;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 4 (690..930): 95 dB TRANSIENT SHOCKWAVE (4A) -> TOUCH STEM & DAYLIGHT LOUVERS OPEN (4B)
    // =========================================================================
    else if (frame < TIMELINE.scene4.end) {
      if (frame < TIMELINE.s4B.from) {
        // 4A (690..810): Sudden 95dB Crimson Transient Burst Jolts the 3D Camera & Shield!
        const p = (frame - TIMELINE.s4A.from) / TIMELINE.s4A.durationInFrames;
        const spikeAge = frame - KEY_FRAMES.s4SpikeJump;
        const spikePulse = spikeAge >= 0 ? Math.exp(-spikeAge * 0.085) * Math.min(1, spikeAge * 0.5) : 0;
        const shake = spikeAge >= 0 && spikeAge < 18 ? Math.sin(spikeAge * 2.4) * Math.exp(-spikeAge * 0.16) * 0.16 : 0;

        _bgColor.copy(_darkObsidian).lerp(_cCrimson, spikePulse * 0.16);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.045;

        this.earSanctuary.root.visible = true;
        this.earSanctuary.root.position.set(0, 0.45, -0.5);
        this.earSanctuary.root.rotation.set(0.1, -0.25, 0);
        this.earSanctuary.shieldMat.color.copy(_cEmerald).lerp(_cAmber, spikePulse);
        this.earSanctuary.shieldMat.emissive.copy(_cEmerald).lerp(_cCrimson, spikePulse);
        this.earSanctuary.shieldMat.opacity = 0.25 + spikePulse * 0.45;
        this.earSanctuary.shieldRimMat.color.copy(_cEmerald).lerp(_cAmber, spikePulse);

        // Live 3D shockwave ribbon underneath showing the 8-frame catch-up gap!
        this.waveRibbons.root.visible = true;
        this.waveRibbons.root.position.set(0, -1.32, 0.35);
        this.waveRibbons.root.rotation.set(0.15, 0, 0);
        this.waveRibbons.root.scale.setScalar(0.86);
        const catchup = smoothstep(
          KEY_FRAMES.s4SpikeJump + KEY_FRAMES.s4MintDelayFrames,
          KEY_FRAMES.s4SpikeJump + 26,
          frame
        );
        this.waveRibbons.update({
          phase: frame * 0.2,
          noiseAmp: 0.72,
          antiAmp: 0.72 + catchup * 0.25,
          antiVisible: 1,
          sumVisible: 0,
          cancelProgress: 0.15,
          spikeIntensity: spikePulse * 1.4,
          spikeX: 0.52,
          ySpread: 0.48,
          mode: 'spike',
        });

        this.rimLight.color.copy(_cAmber);
        this.rimLight.intensity = 2.4 + spikePulse * 2.2;
        this.accentPointLight.color.copy(_cCrimson);
        this.accentPointLight.intensity = 2.5 + spikePulse * 3.0;

        this.particles.update({
          frame,
          mode: spikeAge >= 0 ? 'spikeBurst' : 'shieldDeflect',
          progress: clamp01(spikeAge / 42),
          freezeFactor: 0,
          center: _center.set(0, 0.45, -0.2),
        });

        _camPos.set(lerp(1.05, 0.72, p) + safeOffsetX + shake, 0.35 + shake * 0.6, 5.1 - spikePulse * 0.32);
        _camLook.set(safeOffsetX * 0.5, -0.1, 0);
      } else {
        // 4B (810..930): Capacitive Touch Ripple at f=860 -> Mechanical Louvers Physically Open & Flood Scene with Golden Daylight!
        const p = (frame - TIMELINE.s4B.from) / TIMELINE.s4B.durationInFrames;
        const touchT = smoothstep(KEY_FRAMES.s4TouchRipple, KEY_FRAMES.s4TouchRipple + 26, frame);
        const rippleAge = clamp01((frame - KEY_FRAMES.s4TouchRipple) / 28);

        _bgColor.copy(_darkObsidian).lerp(_goldenDay, touchT);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = lerp(0.045, 0.02, touchT);

        this.keyLight.color.copy(_cWarmSun);
        this.keyLight.intensity = lerp(2.2, 3.1, touchT);
        this.hemiLight.intensity = lerp(0.85, 1.35, touchT);
        this.rimLight.color.copy(_cAmber);
        this.rimLight.intensity = lerp(2.2, 1.6, touchT);
        this.accentPointLight.color.copy(_cAmber);
        this.accentPointLight.intensity = lerp(2.0, 2.8, touchT);

        // Earbud in foreground right + Ear Sanctuary with mechanical louvers opening behind it!
        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.scale.setScalar(1.48);
        this.heroBudRight.root.position.set(-0.78, -0.05, 1.15);
        this.heroBudRight.root.rotation.set(0.12, lerp(0.45, 0.85, p), -0.06);
        this.heroBudRight.touchRingMat.emissive.copy(_cEmerald).lerp(_cAmber, touchT);
        this.heroBudRight.touchRingMat.emissiveIntensity = 1.2 + Math.sin(rippleAge * Math.PI) * 2.5;
        this.heroBudRight.micGlowMat.emissive.copy(_cAmber);
        this.heroBudRight.micGlowMat.emissiveIntensity = lerp(0.5, 2.0, touchT);

        if (frame >= KEY_FRAMES.s4TouchRipple && rippleAge < 1) {
          this.heroBudRight.touchRippleMesh.scale.setScalar(1 + rippleAge * 4.2);
          this.heroBudRight.touchRippleMat.opacity = (1 - rippleAge) * 0.92;
        } else {
          this.heroBudRight.touchRippleMat.opacity = 0;
        }

        this.earSanctuary.root.visible = true;
        this.earSanctuary.root.position.set(0.68, 0.15, -0.85);
        this.earSanctuary.root.rotation.set(0.05, -0.35, 0);
        // Shield dissolves smoothly as Transparency Mode activates!
        this.earSanctuary.shieldMat.opacity = (1 - touchT) * 0.3;
        this.earSanctuary.shieldRimMat.opacity = (1 - touchT) * 0.8;
        this.earSanctuary.coreGlowMat.color.copy(_cEmerald).lerp(_cAmber, touchT);
        this.earSanctuary.coreGlowMat.emissive.copy(_cEmerald).lerp(_cAmber, touchT);
        this.earSanctuary.coreGlowMat.emissiveIntensity = lerp(0.8, 1.8, touchT);

        // 8 Mechanical titanium louver blades physically rotate open 78 degrees!
        for (let i = 0; i < this.earSanctuary.louvers.length; i++) {
          this.earSanctuary.louvers[i].rotation.x = touchT * 1.36;
        }

        this.particles.update({
          frame,
          mode: 'goldenAmbient',
          progress: touchT,
          freezeFactor: 0,
          center: _center.set(0.2, 0.1, 0),
        });

        _camPos.set(lerp(0.4, -0.35, p) + safeOffsetX, 0.25, lerp(4.85, 5.15, p));
        _camLook.set(safeOffsetX * 0.4, 0, 0);
      }

      this.camera.fov = 42;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 5 (930..1260): MONOLITH SHATTER -> HERO R50i NC CASE ON PLINTH -> 45h CORE -> PULL-OUT PHONE STAND
    // =========================================================================
    else if (frame < TIMELINE.scene5.end) {
      if (frame < TIMELINE.s5B.from) {
        // 5A (930..1110): Flagship Price Monolith (+18M) Fractures Away -> Sunlit Anker R50i NC Reveal!
        const shatterT = smoothstep(KEY_FRAMES.s5ProductReveal - 18, KEY_FRAMES.s5ProductReveal + 12, frame);
        const revealT = smoothstep(KEY_FRAMES.s5ProductReveal - 6, KEY_FRAMES.s5ProductReveal + 24, frame);
        const lidOpenT = smoothstep(KEY_FRAMES.s5ProductReveal + 14, KEY_FRAMES.s5ProductReveal + 52, frame);

        _bgColor.copy(_darkObsidian).lerp(_travertineDay, revealT);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = lerp(0.04, 0.015, revealT);

        this.keyLight.color.setHex(0xfffaf0);
        this.keyLight.intensity = lerp(2.1, 2.95, revealT);
        this.hemiLight.intensity = lerp(0.8, 1.25, revealT);
        this.rimLight.color.copy(_cCrimson).lerp(_cEmerald, revealT);
        this.rimLight.intensity = lerp(2.2, 1.45, revealT);
        this.accentPointLight.intensity = lerp(2.4, 0.8, revealT);

        // Fracturing crimson flagship price monolith (5A-1)
        if (shatterT < 0.99) {
          this.priceMonolith.root.visible = true;
          this.priceMonolith.root.position.set(0, 0.1, 1.25);
          const blast = easeOutCubic(shatterT);
          for (let i = 0; i < this.priceMonolith.shards.length; i++) {
            const s = this.priceMonolith.shards[i];
            s.mesh.position.copy(s.basePos).addScaledVector(s.flyDir, blast * 2.4);
            s.mesh.rotation.set(
              s.spinAxis.x * blast * 3.2,
              s.spinAxis.y * blast * 3.8,
              s.spinAxis.z * blast * 2.5
            );
            s.mesh.scale.setScalar(Math.max(0.01, 1 - blast * 0.85));
          }
        }

        // Sunlit Travertine Plinth + Hero Anker R50i NC Charging Case + Levitating Twin Earbuds!
        if (revealT > 0.02) {
          this.studioPlinth.visible = true;
          this.studioFloor.visible = true;
          this.studioPlinth.position.set(0, -1.24, 0);

          this.chargingCase.root.visible = true;
          const caseScale = lerp(0.78, 1.08, easeOutCubic(revealT));
          this.chargingCase.root.scale.setScalar(caseScale);
          this.chargingCase.root.position.set(0, -0.08, 0);
          this.chargingCase.root.rotation.set(0.1, lerp(-0.55, 0.32, (frame - 1010) / 100), 0);
          this.chargingCase.lidPivot.rotation.x = -easeOutCubic(lidOpenT) * 1.58;
          this.chargingCase.cavityGlowMat.opacity = lidOpenT * 0.62;
          this.chargingCase.ledMat.color.copy(_cEmerald);
          this.chargingCase.ledMat.emissive.copy(_cEmerald);

          // Twin earbuds levitate smoothly out of the open charging case!
          const budRise = easeOutCubic(smoothstep(KEY_FRAMES.s5ProductReveal + 24, KEY_FRAMES.s5ProductReveal + 68, frame));
          if (budRise > 0.01) {
            this.heroBudLeft.root.visible = true;
            this.heroBudRight.root.visible = true;
            this.heroBudLeft.root.scale.setScalar(0.86);
            this.heroBudRight.root.scale.setScalar(0.86);

            const hover = Math.sin(frame * 0.08) * 0.06;
            this.heroBudLeft.root.position.set(lerp(-0.52, -0.95, budRise), lerp(0.25, 1.48, budRise) + hover, 0.18);
            this.heroBudLeft.root.rotation.set(0.15, 0.45 + budRise * 0.25, 0.12);

            this.heroBudRight.root.position.set(lerp(0.52, 0.95, budRise), lerp(0.25, 1.48, budRise) - hover, 0.18);
            this.heroBudRight.root.rotation.set(0.15, -0.45 - budRise * 0.25, -0.12);
          }
        }

        this.particles.update({
          frame,
          mode: 'studioSubtle',
          progress: revealT,
          freezeFactor: 0,
          center: _center,
        });

        _camPos.set(lerp(0.2, 0.65, revealT) + safeOffsetX, lerp(0.35, 0.95, revealT), lerp(5.4, 5.85, revealT));
        _camLook.set(safeOffsetX * 0.5, 0.25 * revealT, 0);
      } else if (frame < TIMELINE.s5C.from) {
        // 5B (1110..1170): Glowing 3D Dual-Cell 45h Energy Core (10h Emerald Buds + 35h Cobalt Case)
        const p = (frame - TIMELINE.s5B.from) / TIMELINE.s5B.durationInFrames;
        const fillT = easeOutCubic(smoothstep(0.05, 0.72, p));

        _bgColor.copy(_travertineDay);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.015;
        this.keyLight.intensity = 2.85;
        this.hemiLight.intensity = 1.2;

        this.studioPlinth.visible = true;
        this.studioFloor.visible = true;

        this.batteryCore.root.visible = true;
        this.batteryCore.root.position.set(0, 0.12, 0);
        this.batteryCore.root.rotation.y = lerp(-0.32, 0.35, p);

        const budH = Math.max(0.05, fillT);
        this.batteryCore.budCellFill.scale.set(1, budH, 1);
        this.batteryCore.budCellFill.position.y = -0.6 + budH * 0.6;

        const caseH = Math.max(0.05, fillT);
        this.batteryCore.caseCellFill.scale.set(1, caseH, 1);
        this.batteryCore.caseCellFill.position.y = -0.82 + caseH * 0.94;

        this.batteryCore.ringOrbit.rotation.z = frame * 0.08;

        this.particles.update({
          frame,
          mode: 'studioSubtle',
          progress: p,
          freezeFactor: 0,
          center: _center,
        });

        _camPos.set(safeOffsetX, 0.72, 5.45);
        _camLook.set(safeOffsetX * 0.5, 0.15, 0);
      } else {
        // 5C (1170..1260): KILLER FEATURE — 3D Pull-Out Phone Stand Tray Slides Out & Titanium Smartphone Plays Cinema Sunset!
        const p = (frame - TIMELINE.s5C.from) / TIMELINE.s5C.durationInFrames;
        const trayOut = easeOutCubic(smoothstep(0.08, 0.42, p));
        const phoneLand = easeOutCubic(smoothstep(0.32, 0.72, p));

        _bgColor.copy(_travertineDay);
        this.scene.background = _bgColor;
        (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
        (this.scene.fog as THREE.FogExp2).density = 0.014;
        this.keyLight.intensity = 2.95;
        this.hemiLight.intensity = 1.25;
        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 1.4;

        this.studioPlinth.visible = true;
        this.studioFloor.visible = true;
        this.studioPlinth.position.set(0, -1.26, 0);

        // Case rests grounded on the travertine tabletop; its pull-out stand tray physically slides forward along +Z!
        this.chargingCase.root.visible = true;
        this.chargingCase.root.scale.setScalar(1.04);
        this.chargingCase.root.position.set(0, -0.14, -0.45);
        this.chargingCase.root.rotation.set(0, lerp(-0.55, -0.22, p), 0);
        this.chargingCase.standTray.position.set(0, -0.82, lerp(0.04, 1.02, trayOut));

        // 3D Titanium Smartphone glides down in landscape orientation right onto the rubberized catch-lip!
        this.textures.updateCinemaScreen(frame);
        this.smartphone.root.visible = phoneLand > 0.01;
        this.smartphone.cinemaMesh.visible = true;
        this.smartphone.appMesh.visible = false;

        // Parent-aligned resting angle leaning against the front of the R50i NC case
        this.smartphone.root.position.set(
          lerp(-0.1, 0.14, p),
          lerp(2.4, 0.02, phoneLand),
          lerp(0.5, 0.56, phoneLand)
        );
        // Landscape rotation (Z = -PI/2) + ergonomic 24-degree cinema tilt back (-0.42 on X)
        this.smartphone.root.rotation.set(-0.36, lerp(-0.55, -0.22, p), -Math.PI / 2);

        this.particles.update({
          frame,
          mode: 'studioSubtle',
          progress: p,
          freezeFactor: 0,
          center: _center,
        });

        _camPos.set(lerp(-1.4, 1.35, p) + safeOffsetX, lerp(0.95, 0.62, p), lerp(5.75, 5.25, p));
        _camLook.set(safeOffsetX * 0.45, -0.1, 0.15);
      }

      this.camera.fov = 42;
      this.camera.updateProjectionMatrix();
    }

    // =========================================================================
    // SCENE 6 (1260..1500): 3D X-RAY COUNTERFEIT vs ORIGINAL SCAN (6A) -> SEAMLESS LOOP HERO CTA (6B)
    // =========================================================================
    else {
      _bgColor.copy(_xrayLab);
      this.scene.background = _bgColor;
      (this.scene.fog as THREE.FogExp2).color.copy(_bgColor);
      (this.scene.fog as THREE.FogExp2).density = 0.042;
      this.keyLight.color.setHex(0xf8fafc);
      this.keyLight.intensity = 2.3;
      this.hemiLight.intensity = 0.9;

      if (frame < TIMELINE.s6B.from) {
        // 6A (1260..1410): 3D X-Ray Scanner Sweeps Through Case (Fake Sparse Interior -> Dense Original Anker + Soundcore App!)
        const isOriginalPhase = frame >= KEY_FRAMES.s6PhoneSlide;
        const scanProgress = (frame - TIMELINE.s6A.from) / TIMELINE.s6A.durationInFrames;
        const verifyT = smoothstep(KEY_FRAMES.s6PhoneSlide + 4, KEY_FRAMES.s6PhoneSlide + 38, frame);

        this.chargingCase.root.visible = true;
        this.chargingCase.root.scale.setScalar(1.06);
        this.chargingCase.root.position.set(isOriginalPhase ? lerp(0, -0.82, verifyT) : 0, -0.05, 0);
        this.chargingCase.root.rotation.set(0.14, lerp(-0.35, 0.25, scanProgress), 0);

        // X-Ray Ghost Shell reveals real 3D internals!
        this.chargingCase.shellMat.opacity = 0.22;
        this.chargingCase.lidMat.opacity = 0.26;
        this.chargingCase.fakeInterior.visible = !isOriginalPhase;
        this.chargingCase.originalInterior.visible = isOriginalPhase;

        // Sweeping Cobalt X-Ray Curtain Plane
        this.chargingCase.xrayPlane.visible = true;
        const sweepX = Math.sin(frame * 0.12) * 1.45;
        this.chargingCase.xrayPlane.position.set(sweepX, -0.15, 0);
        this.chargingCase.xrayPlaneMat.opacity = 0.78;
        this.chargingCase.ledMat.color.copy(isOriginalPhase ? _cEmerald : _cCrimson);
        this.chargingCase.ledMat.emissive.copy(isOriginalPhase ? _cEmerald : _cCrimson);

        // 3D Titanium Smartphone slides in beside the Original Case running live Soundcore App UI!
        if (isOriginalPhase) {
          this.textures.updateSoundcoreApp(frame, verifyT);
          this.smartphone.root.visible = true;
          this.smartphone.cinemaMesh.visible = false;
          this.smartphone.appMesh.visible = true;
          this.smartphone.root.scale.setScalar(0.86);
          this.smartphone.root.position.set(lerp(2.9, 1.05, easeOutCubic(verifyT)), 0.08, 0.35);
          this.smartphone.root.rotation.set(0.05, -0.24, 0);
        }

        this.rimLight.color.copy(isOriginalPhase ? _cEmerald : _cCrimson);
        this.rimLight.intensity = 2.8;
        this.accentPointLight.color.copy(isOriginalPhase ? _cCobalt : _cCrimson);
        this.accentPointLight.intensity = 3.0;

        this.particles.update({
          frame,
          mode: 'xraySpark',
          progress: isOriginalPhase ? 0.85 : 0.2,
          freezeFactor: 0,
          center: _center,
        });

        _camPos.set(safeOffsetX, 0.38, lerp(5.1, 5.75, verifyT));
        _camLook.set(safeOffsetX * 0.4, 0, 0);
      } else {
        // 6B (1410..1500): CLEAN HERO FINALE + SEAMLESS LOOP ALIGNMENT TOWARD FRAME 0!
        const p = (frame - TIMELINE.s6B.from) / TIMELINE.s6B.durationInFrames;

        // Hero R50i NC Case (upper showcase) + Floating Hero Earbud aligning toward Frame 0's silhouette
        this.chargingCase.root.visible = true;
        this.chargingCase.root.scale.setScalar(0.92);
        this.chargingCase.root.position.set(-0.65, 0.92, -0.45);
        this.chargingCase.root.rotation.set(0.16, lerp(0.18, 0.65, p), 0);
        this.chargingCase.lidPivot.rotation.x = -1.35;
        this.chargingCase.cavityGlowMat.opacity = 0.55;
        this.chargingCase.ledMat.color.copy(_cEmerald);
        this.chargingCase.ledMat.emissive.copy(_cEmerald);

        this.heroBudRight.root.visible = true;
        this.heroBudRight.root.scale.setScalar(1.32);
        this.heroBudRight.root.position.set(0.85, 1.05 + Math.sin(frame * 0.07) * 0.07, 0.35);
        this.heroBudRight.root.rotation.set(lerp(0.12, 0.24, p), lerp(0.25, -0.65, p), -0.14);
        this.heroBudRight.micGlowMat.color.copy(_cEmerald);
        this.heroBudRight.micGlowMat.emissive.copy(_cEmerald);
        this.heroBudRight.micGlowMat.emissiveIntensity = 1.6;
        this.heroBudRight.touchRingMat.emissive.copy(_cEmerald);
        this.heroBudRight.touchRingMat.emissiveIntensity = 1.4;
        this.heroBudRight.touchRippleMat.opacity = 0;

        this.rimLight.color.copy(_cEmerald);
        this.rimLight.intensity = 2.6;
        this.accentPointLight.color.copy(_cCobalt);
        this.accentPointLight.intensity = 2.4;

        this.particles.update({
          frame,
          mode: 'xraySpark',
          progress: 0.9,
          freezeFactor: 0,
          center: _center.set(0, 0.9, 0),
        });

        _camPos.set(safeOffsetX, 0.52, 5.65);
        _camLook.set(safeOffsetX * 0.45, 0.12, 0);
      }

      this.camera.fov = 42;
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
