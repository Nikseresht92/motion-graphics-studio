import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CUES } from '../cues';
import {
  computeBatteryDrainState,
  computeCabinInterference,
  computeFinaleCardLift,
  computeHookJetPitch,
  computeTakeoffClimbState,
  computeTowerHandoffState,
  getSceneIndexAtFrame,
} from '../math';
import {
  createAirliner3D,
  createAirportAndCity3D,
  createCarDashboard3D,
  createCloudField3D,
  createCockpitRig3D,
  createSeatbackFinale3D,
  createSmartphone3D,
  createStratosphereEarth3D,
  type AirlinerRig,
  type AirportAndCityRig,
  type CarDashboardRig,
  type CloudFieldRig,
  type CockpitRig,
  type SeatbackFinaleRig,
  type SmartphoneRig,
  type StratosphereEarthRig,
} from './models';
import { createProceduralTextureSuite, type ProceduralTextureSuite } from './proceduralTextures';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

interface SkyPalette {
  top: number;
  mid: number;
  bottom: number;
  sunDir: [number, number, number];
  sunIntensity: number;
  fogColor: number;
  fogDensity: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
}

const SCENE_PALETTES: Record<number, SkyPalette> = {
  1: {
    top: 0x0b3a7a,
    mid: 0x3b8fd4,
    bottom: 0xcbe8fb,
    sunDir: [0.55, 0.45, -0.7],
    sunIntensity: 0.72,
    fogColor: 0x99cef5,
    fogDensity: 0.008,
    keyColor: 0xfff3d6,
    keyIntensity: 2.35,
    hemiSky: 0x93c5fd,
    hemiGround: 0x475569,
    hemiIntensity: 1.05,
    rimColor: 0x38bdf8,
    rimIntensity: 0.9,
  },
  2: {
    top: 0x11182c,
    mid: 0x7c2d12,
    bottom: 0xf59e0b,
    sunDir: [-0.25, 0.14, -0.95],
    sunIntensity: 0.95,
    fogColor: 0x451a03,
    fogDensity: 0.015,
    keyColor: 0xffc87c,
    keyIntensity: 2.1,
    hemiSky: 0xfdba74,
    hemiGround: 0x1e293b,
    hemiIntensity: 0.78,
    rimColor: 0xef4444,
    rimIntensity: 1.15,
  },
  3: {
    top: 0x020612,
    mid: 0x0a162e,
    bottom: 0x172546,
    sunDir: [0.0, -0.3, -1.0],
    sunIntensity: 0.0,
    fogColor: 0x081124,
    fogDensity: 0.022,
    keyColor: 0xbae6fd,
    keyIntensity: 1.45,
    hemiSky: 0x38bdf8,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.75,
    rimColor: 0xef4444,
    rimIntensity: 1.35,
  },
  4: {
    top: 0x0c4a8c,
    mid: 0x5caae8,
    bottom: 0xd9eefc,
    sunDir: [0.6, 0.55, -0.58],
    sunIntensity: 0.75,
    fogColor: 0xaad4f5,
    fogDensity: 0.009,
    keyColor: 0xfff7e2,
    keyIntensity: 2.45,
    hemiSky: 0xbae6fd,
    hemiGround: 0x4b5563,
    hemiIntensity: 1.0,
    rimColor: 0xf59e0b,
    rimIntensity: 0.7,
  },
  5: {
    top: 0x104d8c,
    mid: 0x5da4de,
    bottom: 0xcbe2f5,
    sunDir: [0.45, 0.65, -0.6],
    sunIntensity: 0.65,
    fogColor: 0x8dbce0,
    fogDensity: 0.012,
    keyColor: 0xfff3d8,
    keyIntensity: 2.35,
    hemiSky: 0x93c5fd,
    hemiGround: 0x334155,
    hemiIntensity: 0.95,
    rimColor: 0xf59e0b,
    rimIntensity: 0.9,
  },
  6: {
    top: 0x010308,
    mid: 0x040b1d,
    bottom: 0x0b2550,
    sunDir: [0.72, 0.35, -0.58],
    sunIntensity: 0.38,
    fogColor: 0x020612,
    fogDensity: 0.0,
    keyColor: 0xf8fafc,
    keyIntensity: 2.5,
    hemiSky: 0x38bdf8,
    hemiGround: 0x09162e,
    hemiIntensity: 0.72,
    rimColor: 0x38bdf8,
    rimIntensity: 1.5,
  },
  7: {
    top: 0x132b54,
    mid: 0xc26d27,
    bottom: 0xfde68a,
    sunDir: [-0.45, 0.28, -0.85],
    sunIntensity: 0.9,
    fogColor: 0xd99b52,
    fogDensity: 0.0085,
    keyColor: 0xffd89c,
    keyIntensity: 2.35,
    hemiSky: 0xfde68a,
    hemiGround: 0x1e293b,
    hemiIntensity: 0.92,
    rimColor: 0x38bdf8,
    rimIntensity: 0.85,
  },
  8: {
    top: 0x172033,
    mid: 0x1f2b42,
    bottom: 0x0c1322,
    sunDir: [0.2, 0.9, 0.35],
    sunIntensity: 0.15,
    fogColor: 0x11192b,
    fogDensity: 0.014,
    keyColor: 0xffecd1,
    keyIntensity: 2.25,
    hemiSky: 0x94a3b8,
    hemiGround: 0x1e293b,
    hemiIntensity: 0.95,
    rimColor: 0xf59e0b,
    rimIntensity: 1.0,
  },
};

const createSkyDome = () => {
  const geo = new THREE.SphereGeometry(165, 32, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color(0x0b3a7a) },
      uMidColor: { value: new THREE.Color(0x3b8fd4) },
      uBottomColor: { value: new THREE.Color(0xcbe8fb) },
      uSunDir: { value: new THREE.Vector3(0.55, 0.45, -0.7).normalize() },
      uSunIntensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunDir;
      uniform float uSunIntensity;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, -1.0, 1.0);
        vec3 col = h >= 0.0
          ? mix(uMidColor, uTopColor, pow(h, 0.62))
          : mix(uMidColor, uBottomColor, pow(-h, 0.48));
        float sunDot = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
        float sunHalo = pow(sunDot, 14.0) * 0.42 + pow(sunDot, 120.0) * 0.95;
        col += vec3(1.0, 0.92, 0.76) * sunHalo * uSunIntensity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, mat };
};

/**
 * Pure Three.js Deterministic Director for ReelAirplaneModeV3 (2280 frames, 8 3D scenes, ZERO raster images).
 */
export class Airplane3DDirector {
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private textures!: ProceduralTextureSuite;

  private skyDome!: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };
  private fog!: THREE.FogExp2;
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private accentPointLight!: THREE.PointLight;

  // Composite 3D Rigs
  private airliner!: AirlinerRig;
  private phone!: SmartphoneRig;
  private carDashboard!: CarDashboardRig;
  private cockpit!: CockpitRig;
  private airportCity!: AirportAndCityRig;
  private stratosphere!: StratosphereEarthRig;
  private seatback!: SeatbackFinaleRig;
  private clouds!: CloudFieldRig;

  // Pre-allocated scratch math objects (zero allocations per frame)
  private readonly tmpStart = new THREE.Vector3();
  private readonly tmpMid = new THREE.Vector3();
  private readonly tmpDir = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3(0, 1, 0);
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpCamPos = new THREE.Vector3();
  private readonly tmpLookAt = new THREE.Vector3();
  private readonly tmpColorA = new THREE.Color();
  private readonly tmpColorB = new THREE.Color();

  private initialized = false;
  private disposed = false;

  public init(container: HTMLElement, width: number, height: number): void {
    if (this.initialized || this.disposed) return;

    // Detect software WebGL (SwiftShader / llvmpipe in headless Remotion still renders)
    let isSoftwareGl = false;
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (probeGl) {
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg
        ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
        : String(probeGl.getParameter(probeGl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // Required for deterministic Remotion still/video capture
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const dom = this.renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(dom);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x99cef5, 0.008);
    this.scene.fog = this.fog;

    // PMREM RoomEnvironment for physically realistic metallic & glass reflections on every frame
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.15, 260);
    this.camera.position.set(0, 1, 12);

    // Calibrated Warm/Cool 3-Point Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x475569, 1.0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff3d6, 2.35);
    this.keyLight.position.set(16, 24, 14);
    if (!isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 90;
      const d = 18;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
    }
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    this.rimLight.position.set(-14, 10, -16);
    this.scene.add(this.rimLight);

    this.accentPointLight = new THREE.PointLight(0xf59e0b, 0, 22, 1.8);
    this.scene.add(this.accentPointLight);

    // Sky Dome
    this.skyDome = createSkyDome();
    this.scene.add(this.skyDome.mesh);

    // Procedural Texture Suite & Composite 3D Rigs
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextureSuite(maxAniso);

    this.airliner = createAirliner3D(this.textures);
    this.phone = createSmartphone3D(this.textures);
    this.carDashboard = createCarDashboard3D(this.textures);
    this.cockpit = createCockpitRig3D(this.textures);
    this.airportCity = createAirportAndCity3D(this.textures);
    this.stratosphere = createStratosphereEarth3D(this.textures);
    this.seatback = createSeatbackFinale3D(this.textures);
    this.clouds = createCloudField3D();

    this.scene.add(
      this.airliner.root,
      this.phone.root,
      this.carDashboard.root,
      this.cockpit.root,
      this.airportCity.root,
      this.stratosphere.root,
      this.seatback.root,
      this.clouds.root
    );

    this.initialized = true;
  }

  private applyPalette(sceneIdx: number): void {
    const p = SCENE_PALETTES[sceneIdx] ?? SCENE_PALETTES[1];
    this.skyDome.mat.uniforms.uTopColor.value.setHex(p.top);
    this.skyDome.mat.uniforms.uMidColor.value.setHex(p.mid);
    this.skyDome.mat.uniforms.uBottomColor.value.setHex(p.bottom);
    this.skyDome.mat.uniforms.uSunDir.value.set(p.sunDir[0], p.sunDir[1], p.sunDir[2]).normalize();
    this.skyDome.mat.uniforms.uSunIntensity.value = p.sunIntensity;

    this.fog.color.setHex(p.fogColor);
    this.fog.density = p.fogDensity;

    this.keyLight.color.setHex(p.keyColor);
    this.keyLight.intensity = p.keyIntensity;
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimIntensity;
  }

  private hideAllRigs(): void {
    this.airliner.root.visible = false;
    this.phone.root.visible = false;
    this.carDashboard.root.visible = false;
    this.cockpit.root.visible = false;
    this.airportCity.root.visible = false;
    this.stratosphere.root.visible = false;
    this.seatback.root.visible = false;
    this.clouds.root.visible = false;
    this.accentPointLight.intensity = 0;

    // Ensure phone is attached to root scene (not seatback pocket) unless Scene 8 attaches it
    if (this.phone.root.parent !== this.scene) {
      this.scene.add(this.phone.root);
    }
    this.phone.batteryGlowMat.opacity = 0;
    this.phone.batteryGlowMat.emissiveIntensity = 0;
    for (const r of this.phone.rfRings) {
      r.visible = false;
    }
    for (const t of this.airportCity.towers) {
      t.beamMesh.visible = false;
      t.overloadRingMat.opacity = 0;
    }
  }

  private animateAirlinerDetails(frame: number, gearDeploy: number, showContrails: boolean): void {
    for (const fan of this.airliner.fanBlades) {
      fan.rotation.x = frame * 0.45;
    }
    this.airliner.landingGearGroup.visible = gearDeploy > 0.02;
    this.airliner.landingGearGroup.scale.set(1, Math.max(0.01, gearDeploy), 1);
    this.airliner.landingGearGroup.position.y = (1 - gearDeploy) * 0.45;

    this.airliner.contrailGroup.visible = showContrails;

    // Alternating strobe flashes
    const strobeFlash = Math.pow(Math.max(0, Math.sin(frame * 0.35)), 8);
    this.airliner.strobeSprites[2].material.opacity = 0.35 + strobeFlash * 0.65;
    this.airliner.strobeSprites[3].material.opacity = 0.25 + strobeFlash * 0.75;
  }

  private animatePhoneRfRings(frame: number, intensity: number, colorHex: number): void {
    for (let i = 0; i < this.phone.rfRings.length; i++) {
      const ring = this.phone.rfRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      if (intensity <= 0.01) {
        ring.visible = false;
        continue;
      }
      ring.visible = true;
      const phase = ((frame * 0.026 + i * 0.25) % 1 + 1) % 1;
      const s = 0.65 + phase * 3.1;
      ring.scale.set(s, s, 1);
      mat.color.setHex(colorHex);
      mat.opacity = (1 - phase) * 0.72 * intensity;
    }
  }

  private animateClouds(frame: number, speedMultiplier = 1): void {
    this.clouds.root.visible = true;
    for (const c of this.clouds.clusters) {
      const span = 44;
      const rawX = c.baseX - frame * c.speed * speedMultiplier;
      const wrappedX = ((((rawX + span / 2) % span) + span) % span) - span / 2;
      c.group.position.set(wrappedX, c.baseY, c.baseZ);
    }
  }

  private positionBeamBetween(
    mesh: THREE.Mesh,
    start: THREE.Vector3,
    end: THREE.Vector3
  ): void {
    this.tmpMid.addVectors(start, end).multiplyScalar(0.5);
    this.tmpDir.subVectors(end, start);
    const len = this.tmpDir.length();
    if (len < 0.01) {
      mesh.visible = false;
      return;
    }
    this.tmpDir.normalize();
    this.tmpQuat.setFromUnitVectors(this.tmpUp, this.tmpDir);
    mesh.position.copy(this.tmpMid);
    mesh.quaternion.copy(this.tmpQuat);
    mesh.scale.set(1, len, 1);
    mesh.visible = true;
  }

  public renderFrame(frame: number): void {
    if (!this.initialized || this.disposed) return;

    const sceneIdx = getSceneIndexAtFrame(frame);
    this.applyPalette(sceneIdx);
    this.hideAllRigs();

    // Update sky dome to always follow camera position
    switch (sceneIdx) {
      case 1:
        this.directScene1Hook(frame);
        break;
      case 2:
        this.directScene2CarBuzz(frame);
        break;
      case 3:
        this.directScene3CockpitLanding(frame);
        break;
      case 4:
        this.directScene4Takeoff(frame);
        break;
      case 5:
        this.directScene5CityTowers(frame);
        break;
      case 6:
        this.directScene6StratosphereBattery(frame);
        break;
      case 7:
        this.directScene7Recap(frame);
        break;
      case 8:
      default:
        this.directScene8SeatbackFinale(frame);
        break;
    }

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpLookAt);
    this.skyDome.mesh.position.copy(this.tmpCamPos);
    this.camera.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * SCENE 1 (0..359f): Hero Airliner in bright 3D clouds + Smartphone with Airplane Mode OFF.
   * Tension pitch until s1Flip (180f), then crisp confident leveling into smooth cruise.
   */
  private directScene1Hook(frame: number): void {
    const local = frame - CUES.s1Start;
    const isFlipped = frame >= CUES.s1Flip;
    const flipBlend = smoothstep(CUES.s1Flip, CUES.s1Flip + 28, frame);
    const pitchDeg = computeHookJetPitch(local);

    this.animateClouds(frame, isFlipped ? 1.0 : 1.7);

    // Airliner posed cleanly in upper-mid portrait frame (full silhouette inside safe bounds)
    this.airliner.root.visible = true;
    const jetScale = lerp(0.49, 0.54, flipBlend);
    this.airliner.root.scale.setScalar(jetScale);
    const bob = Math.sin(local * 0.08) * (isFlipped ? 0.12 : 0.2);
    this.airliner.root.position.set(
      lerp(0.18, 0.15, flipBlend),
      lerp(1.92, 1.62, flipBlend) + bob,
      -0.4
    );
    this.airliner.root.rotation.set(
      THREE.MathUtils.degToRad(lerp(-14, -5, flipBlend)),
      THREE.MathUtils.degToRad(lerp(-36, -28, flipBlend) + Math.sin(local * 0.015) * 6),
      THREE.MathUtils.degToRad(-pitchDeg * 0.62)
    );
    this.animateAirlinerDetails(frame, 0, true);

    // Smartphone hovering cleanly ABOVE the bottom Persian subtitle zone
    this.phone.root.visible = true;
    const phoneRetreat = smoothstep(CUES.s1Flip + 12, CUES.s1Flip + 60, frame);
    this.phone.root.scale.setScalar(lerp(0.56, 0.46, phoneRetreat));
    this.phone.root.position.set(
      lerp(0.05, -0.85, phoneRetreat),
      lerp(-0.22, -0.45, phoneRetreat) + Math.sin(local * 0.09) * 0.07,
      lerp(2.7, 2.0, phoneRetreat)
    );
    this.phone.root.rotation.set(
      -0.14,
      lerp(-0.2, 0.28, phoneRetreat) + Math.sin(local * 0.03) * 0.09,
      lerp(0.05, -0.05, phoneRetreat)
    );

    const pulsePhase = Math.floor(local / 3) % 16;
    this.textures.phoneScreen.update({
      mode: 'airplaneOff',
      batteryPercent: 86,
      txDbm: 23,
      pulsePhase,
    });
    this.animatePhoneRfRings(frame, isFlipped ? 0.35 : 0.95, isFlipped ? 0x38bdf8 : 0xef4444);

    // Dramatic subtle camera orbit
    const orbit = Math.sin(local * 0.014) * 0.9;
    this.tmpCamPos.set(orbit, 0.85 + lerp(0.15, 0.35, flipBlend), lerp(12.2, 12.8, flipBlend));
    this.tmpLookAt.set(0, 0.25, 0);
  }

  /**
   * SCENE 2 (360..629f): Car Dashboard & Stereo with Phone resting beside speaker -> GSM Buzz!
   */
  private directScene2CarBuzz(frame: number): void {
    const local = frame - CUES.s2Start;
    const buzzProgress = smoothstep(CUES.s2Buzz - 8, CUES.s2Buzz + 16, frame);
    const buzzOsc = Math.sin(frame * 1.7);

    this.carDashboard.root.visible = true;
    this.carDashboard.root.position.set(0, 0.65, 0);

    // Smartphone standing cleanly ON TOP of the car dashboard deck beside stereo & speaker
    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(0.56);
    this.phone.root.position.set(1.25, 0.92, 1.45);
    this.phone.root.rotation.set(-0.18, -0.26, 0.04);

    const pulsePhase = Math.floor(local / 2) % 16;
    this.textures.phoneScreen.update({
      mode: 'searching',
      batteryPercent: 84,
      txDbm: 23,
      pulsePhase,
      warningText: buzzProgress > 0.3 ? 'GSM BURST 217Hz' : 'CELLULAR TX',
    });
    this.animatePhoneRfRings(frame, 0.4 + buzzProgress * 0.75, 0xef4444);

    this.textures.stereoDisplay.update(0.15 + buzzProgress * 0.85, Math.floor(local / 2));

    // Vibrate both car speaker cones strongly during GSM buzz!
    const kick = buzzProgress * Math.abs(buzzOsc) * 0.18;
    this.carDashboard.leftWoofer.position.z = -0.02 + kick;
    this.carDashboard.rightWoofer.position.z = -0.02 + kick;

    for (let i = 0; i < this.carDashboard.buzzArcs.length; i++) {
      const arc = this.carDashboard.buzzArcs[i];
      const mat = arc.material as THREE.MeshBasicMaterial;
      if (buzzProgress <= 0.05) {
        mat.opacity = 0;
        continue;
      }
      const phase = ((frame * 0.055 + (i % 3) * 0.33) % 1 + 1) % 1;
      const sc = 0.85 + phase * 1.85;
      arc.scale.set(sc, sc, 1);
      mat.opacity = (1 - phase) * 0.85 * buzzProgress;
    }

    // Accent crimson glow inside car cabin during buzz
    this.accentPointLight.color.setHex(0xef4444);
    this.accentPointLight.position.set(1.4, 1.8, 2.5);
    this.accentPointLight.intensity = buzzProgress * (4.5 + Math.abs(buzzOsc) * 3.0);

    // Wide 9:16 portrait framing showing BOTH round speakers, full FM 98.7 stereo & smartphone!
    const pushZ = lerp(15.6, 13.6, smoothstep(0, 220, local));
    const shakeX = buzzProgress * Math.sin(frame * 2.9) * 0.06;
    const shakeY = buzzProgress * Math.cos(frame * 3.4) * 0.04;
    this.tmpCamPos.set(lerp(-0.35, 0.15, local / 270) + shakeX, 1.45 + shakeY, pushZ);
    this.tmpLookAt.set(-0.1, -0.35, -0.2);
  }

  /**
   * SCENE 3 (630..989f): Night Cockpit, Pilot Aviation Headset struck by cabin RF static
   * while approaching illuminated night runway & emerald ATC Control Tower.
   */
  private directScene3CockpitLanding(frame: number): void {
    const local = frame - CUES.s3Start;
    const isLanding = frame >= CUES.s3Landing;
    const { bursts, staticLevel } = computeCabinInterference(local, 6);

    this.cockpit.root.visible = true;
    this.cockpit.root.position.set(0, 0.4, 0);

    // Cleanly scaled Pilot Aviation Headset centered below top HUD ribbon
    const jolt = staticLevel * Math.sin(frame * 2.6) * 0.035;
    this.cockpit.headsetGroup.scale.setScalar(0.66);
    this.cockpit.headsetGroup.position.set(-0.35 + jolt, 1.05 + Math.sin(local * 0.05) * 0.06, 2.6);
    this.cockpit.headsetGroup.rotation.set(0.08, 0.24 + Math.sin(local * 0.025) * 0.12, jolt * 0.8);

    // Crimson static rings bursting around headset earcups
    for (let i = 0; i < this.cockpit.headsetStaticRings.length; i++) {
      const ring = this.cockpit.headsetStaticRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      const phase = ((frame * 0.042 + i * 0.25) % 1 + 1) % 1;
      const sc = 0.72 + phase * 1.35;
      ring.scale.set(sc, sc, 1);
      mat.opacity = (1 - phase) * 0.78 * staticLevel;
    }

    // Rotate ATC Tower radar dish & pulse emerald clearance rings
    this.cockpit.atcRadarDish.rotation.y = frame * 0.07;
    for (let i = 0; i < this.cockpit.atcClearanceRings.length; i++) {
      const ring = this.cockpit.atcClearanceRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      const phase = ((frame * 0.03 + i * 0.33) % 1 + 1) % 1;
      const sc = 0.7 + phase * 3.1;
      ring.scale.set(sc, sc, 1);
      mat.opacity = (1 - phase) * (isLanding ? 0.92 : 0.6);
    }

    // Sleek glowing RF interference sparks rising from cabin toward headset
    for (let i = 0; i < this.cockpit.cabinInterferencePackets.length; i++) {
      const pkt = this.cockpit.cabinInterferencePackets[i];
      const b = bursts[i];
      const startX = -1.9 + i * 0.76;
      const startY = -1.6;
      const t = b.progress;
      pkt.position.set(
        lerp(startX, this.cockpit.headsetGroup.position.x, t),
        lerp(startY, this.cockpit.headsetGroup.position.y - 0.15, t),
        lerp(4.0, 2.7, t)
      );
      const s = 0.55 + Math.sin(t * Math.PI) * 0.75;
      pkt.scale.setScalar(s);
    }

    // Update live Cockpit PFD/ND avionics display
    this.textures.avionicsDisplay.update(staticLevel, isLanding, Math.floor(local / 2));

    // Red cockpit warning glow pulsing with static
    this.accentPointLight.color.setHex(0xef4444);
    this.accentPointLight.position.set(-0.3, 1.4, 4.4);
    this.accentPointLight.intensity = 2.0 + staticLevel * 4.2;

    // Camera framed cleanly so Headset + Runway 29L + ATC Tower + Glowing PFD/ND all sit above subtitles!
    const landingT = smoothstep(CUES.s3Landing - 20, CUES.s4Start, frame);
    this.tmpCamPos.set(
      lerp(-0.15, 0.35, landingT),
      lerp(0.6, 0.45, landingT),
      lerp(10.8, 9.75, landingT)
    );
    this.tmpLookAt.set(lerp(0.15, 0.65, landingT), -0.45, -8.0);
  }

  /**
   * SCENE 4 (990..1229f): Airport Runway Takeoff — Airliner rotates, climbs, retracts landing gear
   * while Smartphone boosts to +23 dBm searching ground towers.
   */
  private directScene4Takeoff(frame: number): void {
    const local = frame - CUES.s4Start;
    const climb = computeTakeoffClimbState(local);

    this.airportCity.root.visible = true;
    this.airportCity.runwayGroup.visible = true;
    this.animateClouds(frame, 0.85);

    // Airliner rolling & climbing cleanly inside portrait viewport
    this.airliner.root.visible = true;
    const rollX = lerp(-6.2, 2.8, clamp01(local / 240));
    this.airliner.root.scale.setScalar(0.5);
    this.airliner.root.position.set(rollX, climb.altitude, 5.8);
    this.airliner.root.rotation.set(0, -0.1, climb.pitchRad);
    this.animateAirlinerDetails(frame, climb.gearDeploy, climb.altitude > 2.4);

    // Smartphone floating cleanly in middle-left above the bottom subtitle zone
    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(0.46);
    const camX = lerp(-3.6, 1.8, clamp01(local / 240));
    const camY = lerp(3.6, 7.6, clamp01((local - 40) / 195));
    const camZ = lerp(20.5, 22.0, clamp01(local / 240));

    this.phone.root.position.set(camX - 1.25, camY - 1.05, camZ - 7.6);
    this.phone.root.rotation.set(-0.08, 0.3, -0.04);

    this.textures.phoneScreen.update({
      mode: 'searching',
      batteryPercent: 80,
      txDbm: Math.round(14 + climb.txBoostRatio * 9),
      pulsePhase: Math.floor(local / 2) % 16,
      warningText: 'MAX POWER +23dBm',
    });
    this.animatePhoneRfRings(frame, climb.txBoostRatio, 0xf59e0b);

    // Emit downward RF search beam from airliner toward nearest ground tower once airborne
    if (climb.altitude > 1.8) {
      this.tmpStart.set(rollX, climb.altitude - 0.35, 5.8);
      const nearestTower = this.airportCity.towers[2];
      this.positionBeamBetween(nearestTower.beamMesh, this.tmpStart, nearestTower.tipWorldPos);
      nearestTower.beamMat.color.setHex(0xf59e0b);
      nearestTower.beamMat.opacity = 0.65 * climb.txBoostRatio;
    }

    this.tmpCamPos.set(camX, camY, camZ);
    this.tmpLookAt.set(rollX * 0.72, climb.altitude * 0.65 - 0.6, 3.0);
  }

  /**
   * SCENE 5 (1230..1469f): Low Altitude, High Speed over 3D Metropolis —
   * Airliner streaks across ALL 5 Multi-Part Cell Towers triggering simultaneous 3-tower overload!
   */
  private directScene5CityTowers(frame: number): void {
    const local = frame - CUES.s5Start;
    const total = CUES.s6Start - CUES.s5Start;
    const handoff = computeTowerHandoffState(local, total);

    this.airportCity.root.visible = true;
    this.airportCity.runwayGroup.visible = false;
    this.animateClouds(frame, 1.3);

    // Airliner positioned cleanly BELOW the top HUD badges while flying rapidly over all 5 towers
    const planeWorldX = lerp(-6.2, 6.2, clamp01(local / total));
    const planeWorldY = 10.9 + Math.sin(local * 0.08) * 0.22;
    const planeWorldZ = -5.6;

    this.airliner.root.visible = true;
    this.airliner.root.scale.setScalar(0.56);
    this.airliner.root.position.set(planeWorldX, planeWorldY, planeWorldZ);
    this.airliner.root.rotation.set(0.08, -0.08, -0.02);
    this.animateAirlinerDetails(frame, 0, true);

    // Animate 3D RF Handoff Beams & Tower Overload Rings!
    this.tmpStart.set(planeWorldX, planeWorldY - 0.4, planeWorldZ);
    const activeSet = new Set(handoff.activeTowerIds);

    for (const tower of this.airportCity.towers) {
      const isActive = activeSet.has(tower.id);
      if (isActive) {
        this.positionBeamBetween(tower.beamMesh, this.tmpStart, tower.tipWorldPos);
        const isCrimson = handoff.congested;
        tower.beamMat.color.setHex(isCrimson ? 0xef4444 : 0xf59e0b);
        tower.beamMat.opacity = isCrimson
          ? 0.7 + 0.28 * Math.sin(frame * 0.55 + tower.id)
          : 0.65;
        tower.beaconMat.emissiveIntensity = isCrimson ? 3.2 : 2.0;

        // Expanding congestion torus around tower apex
        const phase = ((frame * 0.055 + tower.id * 0.21) % 1 + 1) % 1;
        const sc = 0.8 + phase * (isCrimson ? 3.0 : 1.7);
        tower.overloadRing.scale.set(sc, sc, 1);
        tower.overloadRingMat.color.setHex(isCrimson ? 0xef4444 : 0xf59e0b);
        tower.overloadRingMat.opacity = (1 - phase) * (isCrimson ? 0.92 : 0.55);
      } else {
        tower.beamMesh.visible = false;
        tower.beaconMat.emissiveIntensity = 0.9;
        tower.overloadRingMat.opacity = 0;
      }
    }

    // Wide sweeping aerial drone camera showing 3-5 towers + beams + full airliner below top HUD!
    const camX = lerp(-2.4, 2.4, clamp01(local / total));
    this.tmpCamPos.set(camX, 14.5, 25.5);
    this.tmpLookAt.set(camX * 0.45, 5.8, -5.6);
  }

  /**
   * SCENE 6 (1470..1829f): 10 KM Stratosphere — Massive Curved 3D Earth + Blue Atmospheric Rim,
   * Cruising Airliner, and Large Rotating Smartphone Draining 86% -> 0% with Thermal Glow!
   */
  private directScene6StratosphereBattery(frame: number): void {
    const local = frame - CUES.s6Start;
    const batt = computeBatteryDrainState(local);

    this.stratosphere.root.visible = true;
    this.stratosphere.earthMesh.rotation.y = frame * 0.0012;
    this.stratosphere.earthMesh.rotation.z = 0.14;

    // Airliner cruising cleanly BELOW top HUD badges in stratosphere
    this.airliner.root.visible = true;
    this.airliner.root.scale.setScalar(0.35);
    this.airliner.root.position.set(lerp(-1.9, 1.5, clamp01(local / 360)), 2.48, -4.4);
    this.airliner.root.rotation.set(0.14, -0.25, 0.02);
    this.animateAirlinerDetails(frame, 0, true);

    // Hero Smartphone centered prominently above the glowing curved Earth limb
    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(0.86);
    const drainShake =
      batt.phase === 'critical' ? Math.sin(frame * 2.4) * 0.05 : 0;
    this.phone.root.position.set(0.05 + drainShake, 0.25 + Math.sin(local * 0.05) * 0.08, 2.1);
    this.phone.root.rotation.set(
      -0.08,
      Math.sin(local * 0.024) * 0.34,
      Math.cos(local * 0.02) * 0.05
    );

    // Update OLED battery gauge texture & thermal glow core
    this.textures.phoneScreen.update({
      mode: batt.phase === 'dead' ? 'dead' : 'battery',
      batteryPercent: batt.percent,
      txDbm: batt.txPowerDbm,
      pulsePhase: Math.floor(local / 3) % 16,
    });

    // Thermal battery heat glow pulsing around edges as charge drops
    this.tmpColorA.setHex(0xf59e0b);
    this.tmpColorB.setHex(0xef4444);
    this.phone.batteryGlowMat.emissive.copy(this.tmpColorA).lerp(this.tmpColorB, batt.thermalRatio);
    this.phone.batteryGlowMat.opacity = batt.phase === 'dead' ? 0.08 : batt.thermalRatio * 0.36;
    this.phone.batteryGlowMat.emissiveIntensity = batt.phase === 'dead' ? 0.2 : 0.8 + batt.thermalRatio * 1.8;

    // Desperate searching RF pulses (stop immediately once battery hits 0%!)
    const ringHex = batt.phase === 'critical' ? 0xef4444 : 0xf59e0b;
    this.animatePhoneRfRings(frame, batt.searchIntensity, ringHex);

    // Accent thermal point light on smartphone
    this.accentPointLight.color.setHex(batt.phase === 'critical' ? 0xef4444 : 0x38bdf8);
    this.accentPointLight.position.set(0, 0.5, 4.6);
    this.accentPointLight.intensity = batt.phase === 'dead' ? 0.4 : 2.2 + batt.thermalRatio * 2.8;

    this.tmpCamPos.set(Math.sin(local * 0.012) * 0.7, 0.7, 11.6);
    this.tmpLookAt.set(0, -0.35, 0);
  }

  /**
   * SCENE 7 (1830..2069f): Warm Golden-Hour Recap — Safe Flight -> Annoyed Pilot -> Dead Phone.
   */
  private directScene7Recap(frame: number): void {
    const local = frame - CUES.s7Start;
    this.animateClouds(frame, 0.9);

    // Stable golden-hour cruising airliner cleanly framed in upper-middle
    this.airliner.root.visible = true;
    this.airliner.root.scale.setScalar(0.52);
    this.airliner.root.position.set(
      lerp(-0.25, 0.3, clamp01(local / 240)),
      1.78 + Math.sin(local * 0.06) * 0.1,
      -0.8
    );
    this.airliner.root.rotation.set(-0.08, -0.42 + Math.sin(local * 0.018) * 0.14, 0.02);
    this.animateAirlinerDetails(frame, 0, true);

    // Beat 7b (s7Pilot: 1890..1979f): Smartphone pulsing crimson COM1 RF static cleanly above subtitles
    if (frame >= CUES.s7Pilot && frame < CUES.s7Phone) {
      const pLocal = frame - CUES.s7Pilot;
      const pop = smoothstep(0, 14, pLocal);

      this.phone.root.visible = true;
      this.phone.root.scale.setScalar(0.54 * pop);
      this.phone.root.position.set(0.05, -0.28, 2.8);
      this.phone.root.rotation.set(-0.1, -0.22 + Math.sin(pLocal * 0.15) * 0.14, 0.04);
      this.textures.phoneScreen.update({
        mode: 'searching',
        batteryPercent: 12,
        txDbm: 23,
        pulsePhase: Math.floor(pLocal / 2) % 16,
        warningText: 'COM1 RF STATIC',
      });
      this.animatePhoneRfRings(frame, 0.9, 0xef4444);
    } else if (frame >= CUES.s7Phone) {
      // Beat 7c (s7Phone: 1980..2069f): Dead 0% smartphone powering down cleanly above subtitles
      const dLocal = frame - CUES.s7Phone;
      const pop = smoothstep(0, 14, dLocal);
      this.phone.root.visible = true;
      this.phone.root.scale.setScalar(0.58 * pop);
      this.phone.root.position.set(0, -0.25 - smoothstep(45, 90, dLocal) * 0.2, 2.9);
      this.phone.root.rotation.set(0.12, 0.25 + dLocal * 0.008, -0.14);
      this.textures.phoneScreen.update({
        mode: 'dead',
        batteryPercent: 0,
        txDbm: 0,
        pulsePhase: 0,
      });
      this.animatePhoneRfRings(frame, 0, 0xef4444);
    }

    this.tmpCamPos.set(Math.sin(local * 0.015) * 0.85, 0.85, 12.2);
    this.tmpLookAt.set(0, 0.22, 0);
  }

  /**
   * SCENE 8 (2070..2279f): Aircraft Cabin Seatback — Dead Phone tucked in pocket while the
   * Laminated Airline Safety Card lifts smoothly into camera spotlight cleanly between HUD & subtitles!
   */
  private directScene8SeatbackFinale(frame: number): void {
    const local = frame - CUES.s8Start;
    const cardState = computeFinaleCardLift(local);

    this.seatback.root.visible = true;
    this.seatback.root.position.set(0, 0.45, 0);

    // Place dead 0% smartphone tucked neatly in the right side of the seatback pocket
    if (this.phone.root.parent !== this.seatback.pocketPhoneSlot) {
      this.seatback.pocketPhoneSlot.add(this.phone.root);
    }
    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(0.48);
    this.phone.root.position.set(0.15, 0.32, 0.12);
    this.phone.root.rotation.set(0, -0.12, -0.1);
    this.textures.phoneScreen.update({
      mode: 'dead',
      batteryPercent: 0,
      txDbm: 0,
      pulsePhase: 0,
    });
    this.animatePhoneRfRings(frame, 0, 0xef4444);

    // Animate Laminated Safety Card rising cleanly below top HUD & above bottom subtitle scrim
    const lift = cardState.liftProgress;
    this.seatback.safetyCardGroup.position.set(
      lerp(-0.62, -0.12, lift),
      lerp(-1.45, 0.12, lift),
      lerp(-0.82, 1.8, lift)
    );
    this.seatback.safetyCardGroup.rotation.set(
      lerp(-0.1, -0.04, lift),
      cardState.tiltAngleRad,
      lerp(0.12, 0.02, lift)
    );
    this.seatback.safetyCardGroup.scale.setScalar(lerp(0.68, 0.8, lift));

    // Warm overhead cabin reading lamp spotlight
    this.accentPointLight.color.setHex(0xffe4b5);
    this.accentPointLight.position.set(0.6, 3.8, 5.2);
    this.accentPointLight.intensity = 5.2;

    const dolly = smoothstep(0, 120, local);
    this.tmpCamPos.set(lerp(0.3, 0.0, dolly), lerp(0.5, 0.32, dolly), lerp(11.4, 10.2, dolly));
    this.tmpLookAt.set(0, -0.12, 0.2);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (!this.initialized) return;

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        const mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      } else if (obj instanceof THREE.Sprite) {
        obj.material?.dispose();
      }
    });

    this.textures.disposeAll();
    this.envRenderTarget?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
