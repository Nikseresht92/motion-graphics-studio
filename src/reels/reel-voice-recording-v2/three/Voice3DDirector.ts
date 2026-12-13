import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CUES } from '../cues';
import {
  computeAcousticSpectrum,
  computeBoneResonance3DState,
  computeChannelMixAtScene4,
  computeVoiceNotePlayback,
  getSceneIndexAtFrame,
} from '../math';
import {
  createAcousticHead3D,
  createChannelMixer3D,
  createConversation3D,
  createSpectrum3D,
  createStudioDais3D,
  createStudioMic3D,
  createVoicePhone3D,
  type AcousticHeadRig,
  type ChannelMixerRig,
  type ConversationRig,
  type Spectrum3DRig,
  type StudioDaisRig,
  type StudioMicRig,
  type VoicePhoneRig,
} from './models';
import { createVoiceTextureSuite, type VoiceTextureSuite } from './proceduralTextures';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

interface VoicePalette3D {
  top: number;
  mid: number;
  bottom: number;
  glowColor: number;
  fogColor: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  daisAccent: number;
}

const SCENE_PALETTES: Record<number, VoicePalette3D> = {
  1: {
    top: 0x071024,
    mid: 0x102348,
    bottom: 0x091326,
    glowColor: 0x38bdf8,
    fogColor: 0x0a162e,
    keyColor: 0xf8fafc,
    keyIntensity: 2.3,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x1e293b,
    hemiIntensity: 1.0,
    rimColor: 0x38bdf8,
    rimIntensity: 1.5,
    daisAccent: 0x38bdf8,
  },
  2: {
    top: 0x06152c,
    mid: 0x0e2f56,
    bottom: 0x08182e,
    glowColor: 0x38bdf8,
    fogColor: 0x0b213d,
    keyColor: 0xf0f9ff,
    keyIntensity: 2.4,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x172554,
    hemiIntensity: 1.05,
    rimColor: 0x38bdf8,
    rimIntensity: 1.65,
    daisAccent: 0x38bdf8,
  },
  3: {
    top: 0x0d0907,
    mid: 0x2b1909,
    bottom: 0x140d07,
    glowColor: 0xf59e0b,
    fogColor: 0x1c1209,
    keyColor: 0xffedd5,
    keyIntensity: 2.3,
    hemiSky: 0xfcd34d,
    hemiGround: 0x27170a,
    hemiIntensity: 0.95,
    rimColor: 0xf59e0b,
    rimIntensity: 1.85,
    daisAccent: 0xf59e0b,
  },
  4: {
    top: 0x10081c,
    mid: 0x28102c,
    bottom: 0x0e1326,
    glowColor: 0xef4444,
    fogColor: 0x190d22,
    keyColor: 0xf8fafc,
    keyIntensity: 2.25,
    hemiSky: 0xfca5a5,
    hemiGround: 0x1e1b4b,
    hemiIntensity: 0.92,
    rimColor: 0xef4444,
    rimIntensity: 1.65,
    daisAccent: 0xef4444,
  },
  5: {
    top: 0x071d26,
    mid: 0x123e47,
    bottom: 0x212f36,
    glowColor: 0x34d399,
    fogColor: 0x0f2f38,
    keyColor: 0xfff3d6,
    keyIntensity: 2.45,
    hemiSky: 0x6ee7b7,
    hemiGround: 0x1e293b,
    hemiIntensity: 1.05,
    rimColor: 0x34d399,
    rimIntensity: 1.55,
    daisAccent: 0x34d399,
  },
};

/**
 * Rich Radial + Vertical Studio Cyclorama Shader Dome (eliminates flat black void & harsh horizon seam!).
 */
const createBackdropDome = () => {
  const geo = new THREE.SphereGeometry(140, 36, 28);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color(0x071024) },
      uMidColor: { value: new THREE.Color(0x102348) },
      uBottomColor: { value: new THREE.Color(0x091326) },
      uGlowColor: { value: new THREE.Color(0x38bdf8) },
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
      uniform vec3 uGlowColor;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, -1.0, 1.0);
        vec3 col = h >= 0.0
          ? mix(uMidColor, uTopColor, pow(h, 0.58))
          : mix(uMidColor, uBottomColor, pow(-h, 0.45));
        // Soft studio cyclorama radial key halo centered behind the 3D subject (-Z)
        float centerFocus = max(0.0, dot(vWorldDir, normalize(vec3(0.0, 0.04, -1.0))));
        col += uGlowColor * pow(centerFocus, 5.5) * 0.24;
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

interface BokehOrb {
  sprite: THREE.Sprite;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
  scale: number;
}

/**
 * Pure Three.js Deterministic 3D Director for ReelVoiceRecordingV2 (1350 frames, 5 scenes, ZERO raster images).
 */
export class Voice3DDirector {
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private textures!: VoiceTextureSuite;

  private skyDome!: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };
  private studioDais!: StudioDaisRig;
  private bokehOrbs: BokehOrb[] = [];
  private fog!: THREE.FogExp2;
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private accentLight!: THREE.PointLight;

  // Composite 3D Rigs
  private phone!: VoicePhoneRig;
  private head!: AcousticHeadRig;
  private studioMic!: StudioMicRig;
  private spectrum!: Spectrum3DRig;
  private mixer!: ChannelMixerRig;
  private conversation!: ConversationRig;

  // Pre-allocated scratch math objects (zero per-frame allocations)
  private readonly tmpCamPos = new THREE.Vector3();
  private readonly tmpLookAt = new THREE.Vector3();
  private readonly tmpColorA = new THREE.Color();
  private readonly tmpColorB = new THREE.Color();

  private initialized = false;
  private disposed = false;

  public init(container: HTMLElement, width: number, height: number): void {
    if (this.initialized || this.disposed) return;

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
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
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
    this.fog = new THREE.FogExp2(0x0a162e, 0.016);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.15, 220);

    // Calibrated Warm/Cool 3-Point Studio Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e293b, 1.0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xf8fafc, 2.3);
    this.keyLight.position.set(10, 16, 16);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    this.rimLight.position.set(-14, 10, -10);
    this.scene.add(this.rimLight);

    this.accentLight = new THREE.PointLight(0xf59e0b, 0, 22, 1.7);
    this.scene.add(this.accentLight);

    // Rich Studio Cyclorama Dome
    this.skyDome = createBackdropDome();
    this.scene.add(this.skyDome.mesh);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createVoiceTextureSuite(maxAniso);

    // Floating Soft 3D Studio Bokeh Orbs in Deep Parallax Space
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.glowSpriteMap,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / 16) * Math.PI * 2;
      const baseX = Math.cos(angle) * (3.2 + (i % 3) * 2.1);
      const baseY = -3.8 + (i % 6) * 1.75;
      const baseZ = -6.5 - (i % 4) * 2.8;
      const scale = 1.6 + (i % 4) * 0.95;
      sprite.scale.set(scale, scale, 1);
      sprite.position.set(baseX, baseY, baseZ);
      this.scene.add(sprite);
      this.bokehOrbs.push({
        sprite,
        baseX,
        baseY,
        baseZ,
        speed: 0.008 + (i % 5) * 0.003,
        phase: i * 1.3,
        scale,
      });
    }

    // Floating Circular Studio Dais
    this.studioDais = createStudioDais3D();
    this.studioDais.root.position.set(0, -2.65, 0);
    this.scene.add(this.studioDais.root);

    // Build all 6 Multi-Part 3D Rigs
    this.phone = createVoicePhone3D(this.textures);
    this.head = createAcousticHead3D();
    this.studioMic = createStudioMic3D(this.textures);
    this.spectrum = createSpectrum3D();
    this.mixer = createChannelMixer3D(this.textures);
    this.conversation = createConversation3D();

    this.scene.add(
      this.phone.root,
      this.head.root,
      this.studioMic.root,
      this.spectrum.root,
      this.mixer.root,
      this.conversation.root
    );

    this.initialized = true;
  }

  private applyPalette(sceneIdx: number, frame: number): void {
    const p = SCENE_PALETTES[sceneIdx] ?? SCENE_PALETTES[1];
    this.skyDome.mat.uniforms.uTopColor.value.setHex(p.top);
    this.skyDome.mat.uniforms.uMidColor.value.setHex(p.mid);
    this.skyDome.mat.uniforms.uBottomColor.value.setHex(p.bottom);
    this.skyDome.mat.uniforms.uGlowColor.value.setHex(p.glowColor);

    this.fog.color.setHex(p.fogColor);

    this.keyLight.color.setHex(p.keyColor);
    this.keyLight.intensity = p.keyIntensity;
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimIntensity;

    this.studioDais.ringMat.color.setHex(p.daisAccent);
    this.studioDais.outerRingMat.color.setHex(p.daisAccent);

    // Animate ambient 3D bokeh depth orbs
    for (let i = 0; i < this.bokehOrbs.length; i++) {
      const orb = this.bokehOrbs[i];
      const mat = orb.sprite.material;
      mat.color.setHex(p.glowColor);
      mat.opacity = 0.14 + Math.sin(frame * 0.025 + orb.phase) * 0.07;
      orb.sprite.position.set(
        orb.baseX + Math.sin(frame * orb.speed + orb.phase) * 0.55,
        orb.baseY + Math.cos(frame * orb.speed * 0.8 + orb.phase) * 0.45,
        orb.baseZ
      );
    }
  }

  private hideAllRigs(): void {
    this.phone.root.visible = false;
    this.head.root.visible = false;
    this.studioMic.root.visible = false;
    this.spectrum.root.visible = false;
    this.mixer.root.visible = false;
    this.conversation.root.visible = false;
    this.studioDais.root.visible = true;
    this.studioDais.root.position.set(0, -2.55, 0);
    this.studioDais.root.scale.setScalar(1);
    this.accentLight.intensity = 0;

    for (const r of this.phone.audioRings) r.visible = false;
    for (const r of this.head.bonePulseRings) r.visible = false;
    for (const r of this.head.airEarRings) r.visible = false;
    for (const r of this.studioMic.micWaveRings) r.visible = false;
  }

  private animateSpectrumBars(boneMix: number, frame: number): void {
    const points = computeAcousticSpectrum(boneMix, frame, this.spectrum.airBars.length);
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const airH = Math.max(0.18, pt.airDb * 1.95);
      const boneH = Math.max(0.001, pt.boneBoost * 2.75);

      this.spectrum.airBars[i].scale.set(1, airH, 1);

      const boneBar = this.spectrum.boneBars[i];
      const boneMat = this.spectrum.boneBarMats[i];
      if (pt.boneBoost > 0.015) {
        boneBar.visible = true;
        boneBar.position.y = airH + 0.04;
        boneBar.scale.set(1, boneH, 1);
        boneMat.opacity = clamp01(boneMix * 1.15);
        boneMat.emissiveIntensity = 0.72 + boneMix * 0.95;
      } else {
        boneBar.visible = false;
      }
    }
  }

  private animateVocalEmitter(frame: number, intensity: number): void {
    this.head.vocalCoreMat.emissiveIntensity = 0.65 + intensity * 1.4;
    for (let i = 0; i < this.head.vocalWaveRings.length; i++) {
      const r = this.head.vocalWaveRings[i];
      const mat = r.material as THREE.MeshBasicMaterial;
      const phase = ((frame * 0.045 + i * 0.33) % 1 + 1) % 1;
      r.scale.setScalar(0.65 + phase * 1.45);
      mat.opacity = (1 - phase) * (0.25 + intensity * 0.65);
    }
  }

  public renderFrame(frame: number): void {
    if (!this.initialized || this.disposed) return;

    const sceneIdx = getSceneIndexAtFrame(frame);
    this.applyPalette(sceneIdx, frame);
    this.hideAllRigs();

    switch (sceneIdx) {
      case 1:
        this.directScene1Hook(frame);
        break;
      case 2:
        this.directScene2AirConduction(frame);
        break;
      case 3:
        this.directScene3BoneConduction(frame);
        break;
      case 4:
        this.directScene4VoiceShock(frame);
        break;
      case 5:
      default:
        this.directScene5ConversationOutro(frame);
        break;
    }

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpLookAt);
    this.skyDome.mesh.position.copy(this.tmpCamPos);
    this.camera.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * SCENE 1 (0..239f): Hook — Titanium Smartphone playing Voice Note -> Wince Alert ->
   * Sleek Frosted-Crystal 3D Sculpted Profile Bust reveals its glowing golden cranial resonance arch!
   */
  private directScene1Hook(frame: number): void {
    const local = frame - CUES.s1Start;
    const isWince = frame >= CUES.s1Wince && frame < CUES.s1Twist;
    const twistBlend = smoothstep(CUES.s1Twist - 8, CUES.s1Twist + 24, frame);
    const introSnap = smoothstep(0, 18, local);
    const wincePunch = isWince ? smoothstep(CUES.s1Wince, CUES.s1Wince + 10, frame) : 0;
    const pb = computeVoiceNotePlayback(local, CUES.s2Start - CUES.s1Start, 14);

    if (twistBlend > 0.35) {
      this.studioDais.ringMat.color.setHex(0xf59e0b);
      this.studioDais.outerRingMat.color.setHex(0xf59e0b);
      this.skyDome.mat.uniforms.uGlowColor.value.setHex(0xf59e0b);
    } else if (isWince) {
      this.studioDais.ringMat.color.setHex(0xef4444);
      this.skyDome.mat.uniforms.uGlowColor.value.setHex(0xef4444);
    }

    // Hero Smartphone centered cleanly BELOW upper kinetic hook headline & ABOVE bottom subtitles!
    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(lerp(0.78, 0.54, twistBlend));
    const winceShake = isWince ? Math.sin(frame * 3.0) * 0.065 : 0;
    this.phone.root.position.set(
      lerp(0, -1.0, twistBlend) + winceShake,
      lerp(-0.18, -0.58, twistBlend) + Math.sin(local * 0.07) * 0.06,
      lerp(2.15, 2.35, twistBlend)
    );
    this.phone.root.rotation.set(
      -0.06,
      lerp(-0.34, 0.2, twistBlend) * (1 - introSnap * 0.6) + Math.sin(local * 0.03) * 0.14,
      lerp(0.03, -0.04, twistBlend)
    );

    this.textures.phoneScreen.update({
      mode: isWince ? 'wince' : 'voicenote',
      progress: pb.progress,
      elapsedSec: pb.elapsedSec,
      totalSec: pb.totalSec,
      bars: pb.bars,
      pulsePhase: Math.floor(local / 2) % 16,
      boneLevel: 1,
    });

    for (let i = 0; i < this.phone.audioRings.length; i++) {
      const ring = this.phone.audioRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      ring.visible = true;
      const phase = ((frame * 0.036 + i * 0.25) % 1 + 1) % 1;
      const s = 0.72 + phase * 2.25;
      ring.scale.set(s, s, 1);
      mat.color.setHex(isWince ? 0xef4444 : twistBlend > 0.35 ? 0xf59e0b : 0x38bdf8);
      mat.opacity = (1 - phase) * (isWince ? 0.88 : 0.66);
    }

    // At s1Twist: Sleek Frosted-Crystal Sculpted Profile Bust punches cleanly into view below headline!
    if (twistBlend > 0.01) {
      this.head.root.visible = true;
      this.head.root.scale.setScalar(lerp(0.55, 0.88, twistBlend));
      this.head.root.position.set(0.42, lerp(0.15, 0.72, twistBlend), -0.45);
      this.head.root.rotation.set(0.04, lerp(-0.55, -0.18, twistBlend), 0);

      this.head.outerShellMat.opacity = 0.42;
      this.head.rimOutlineMat.color.setHex(0xfcd34d);
      this.head.boneArchMat.opacity = 0.95 * twistBlend;
      this.head.boneArchMat.emissiveIntensity = 1.15 * twistBlend;
      this.head.cochleaMat.color.setHex(0xfcd34d);
      this.head.cochleaMat.emissive.setHex(0xf59e0b);
      this.head.cochleaMat.emissiveIntensity = 1.85;
      this.animateVocalEmitter(frame, twistBlend);

      this.accentLight.color.setHex(0xf59e0b);
      this.accentLight.position.set(0.6, 2.2, 3.0);
      this.accentLight.intensity = twistBlend * 4.5;
    }

    // Energetic Reels opening zoom-in snap + wince punch-in
    const camZ = lerp(12.6, 10.6, introSnap) - wincePunch * 0.65 + twistBlend * 1.15;
    this.tmpCamPos.set(Math.sin(local * 0.02) * 0.7, 0.55, camZ);
    this.tmpLookAt.set(0, 0.05, 0);
  }

  /**
   * SCENE 2 (240..479f): Path 1 — Air Conduction!
   */
  private directScene2AirConduction(frame: number): void {
    const local = frame - CUES.s2Start;
    const earHit = smoothstep(CUES.s2EarHit - 10, CUES.s2EarHit + 16, frame);
    const micMatch = smoothstep(CUES.s2MicMatch - 10, CUES.s2MicMatch + 16, frame);

    this.head.root.visible = true;
    this.head.root.scale.setScalar(0.8);
    this.head.root.position.set(-1.38, 0.25, -0.2);
    this.head.root.rotation.set(0.04, 0.12 + Math.sin(local * 0.026) * 0.05, 0);

    this.head.outerShellMat.opacity = 0.62;
    this.head.rimOutlineMat.color.setHex(0x7dd3fc);
    this.head.boneArchMat.opacity = 0.14;
    this.head.boneArchMat.emissiveIntensity = 0.08;
    this.head.cochleaMat.color.setHex(0x38bdf8);
    this.head.cochleaMat.emissive.setHex(0x38bdf8);
    this.head.cochleaMat.emissiveIntensity = 1.0 + earHit * 1.65;
    this.head.eardrumMat.emissiveIntensity = 0.7 + earHit * 1.8;
    this.animateVocalEmitter(frame, 0.35);

    for (let i = 0; i < this.head.airEarRings.length; i++) {
      const ring = this.head.airEarRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      ring.visible = true;
      const t = ((frame * 0.022 + i * 0.2) % 1 + 1) % 1;
      const angle = t * Math.PI;
      const rx = lerp(1.06, -0.24, t) + Math.sin(angle) * 0.28;
      const ry = lerp(-0.38, -0.02, t) - Math.sin(angle) * 0.16;
      const rz = lerp(0.36, 0.48, t) + Math.sin(angle) * 0.85;
      ring.position.set(rx, ry, rz);
      ring.rotation.set(0.1, lerp(Math.PI * 0.32, -Math.PI * 0.12, t), 0);
      const sc = 0.42 + Math.sin(angle) * 0.45;
      ring.scale.setScalar(sc);
      mat.opacity = Math.sin(angle) * (0.64 + earHit * 0.34);
    }

    this.studioMic.root.visible = true;
    this.studioMic.root.scale.setScalar(0.82);
    this.studioMic.root.position.set(1.56, -0.42, 0.15);
    this.studioMic.root.rotation.set(0, -0.18, 0.02);
    this.studioMic.ledMat.emissiveIntensity = 1.2 + micMatch * 2.2;

    for (let i = 0; i < this.studioMic.micWaveRings.length; i++) {
      const ring = this.studioMic.micWaveRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      ring.visible = true;
      const t = ((frame * 0.026 + i * 0.2) % 1 + 1) % 1;
      ring.position.set(lerp(-2.22, -0.76, t), lerp(0.55, 1.08, t), 0);
      const sc = 0.44 + t * 1.1;
      ring.scale.setScalar(sc);
      mat.opacity = (1 - t) * (0.76 + micMatch * 0.22);
    }

    this.accentLight.color.setHex(0x38bdf8);
    this.accentLight.position.set(1.5, 1.4, 2.8);
    this.accentLight.intensity = 2.8 + micMatch * 2.4;

    // Beat-synced dynamic Reels orbit + punch-in on mic match
    const orbitX = lerp(-0.55, 0.65, clamp01(local / 240));
    const punchZ = 12.6 - earHit * 0.45 - micMatch * 0.45;
    this.tmpCamPos.set(orbitX, 0.62, punchZ);
    this.tmpLookAt.set(0.05, -0.1, 0);
  }

  /**
   * SCENE 3 (480..809f): Path 2 — Bone Conduction Resonance & 3D Bass Spectrum!
   */
  private directScene3BoneConduction(frame: number): void {
    const local = frame - CUES.s3Start;
    const bone = computeBoneResonance3DState(local);

    this.studioDais.root.position.set(0, lerp(-2.6, -2.95, bone.spectrumReveal), 0);

    // Hero Crystal Acoustic Head Bust cleanly below upper kinetic +6.4 dB stamp!
    this.head.root.visible = true;
    const headScale = lerp(0.96, 0.76, bone.spectrumReveal);
    this.head.root.scale.setScalar(headScale);
    this.head.root.position.set(0, lerp(0.24, 1.05, bone.spectrumReveal), 0);
    this.head.root.rotation.set(0.04, -0.16 + Math.sin(local * 0.02) * 0.2, 0);

    this.head.outerShellMat.opacity = lerp(0.54, 0.28, bone.xrayAlpha);
    this.head.rimOutlineMat.color.setHex(0xfcd34d);
    this.head.boneArchMat.opacity = 0.35 + bone.skullGlow * 0.65;
    this.head.boneArchMat.emissiveIntensity = 0.35 + bone.skullGlow * 1.5;
    this.head.cochleaMat.color.setHex(0xfcd34d);
    this.head.cochleaMat.emissive.setHex(0xf59e0b);
    this.head.cochleaMat.emissiveIntensity = 1.15 + bone.skullGlow * 1.85;
    this.head.eardrumMat.emissiveIntensity = 0.55;
    this.animateVocalEmitter(frame, 0.58 + bone.skullGlow * 0.42);

    for (let i = 0; i < this.head.bonePulseRings.length; i++) {
      const ring = this.head.bonePulseRings[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      ring.visible = true;
      const t = ((frame * 0.028 + i * 0.2) % 1 + 1) % 1;
      ring.position.set(lerp(-0.08, -0.15, t), lerp(-1.32, 0.96, t), 0.12);
      const sc = 0.45 + Math.sin(t * Math.PI) * 1.6;
      ring.scale.set(sc, sc, 1);
      mat.opacity = Math.sin(t * Math.PI) * (0.5 + bone.skullGlow * 0.48);
    }

    if (bone.spectrumReveal > 0.01) {
      this.spectrum.root.visible = true;
      this.spectrum.root.scale.setScalar(lerp(0.65, 0.88, bone.spectrumReveal));
      this.spectrum.root.position.set(0, lerp(-2.2, -1.6, bone.spectrumReveal), 0.8);
      this.spectrum.root.rotation.set(0.16, Math.sin(local * 0.016) * 0.08, 0);
      this.animateSpectrumBars(bone.skullGlow, frame);
    }

    this.accentLight.color.setHex(0xf59e0b);
    this.accentLight.position.set(0.2, 1.2, 3.0);
    this.accentLight.intensity = 2.8 + bone.skullGlow * 4.0;

    this.tmpCamPos.set(
      Math.sin(local * 0.016) * 0.8,
      lerp(0.55, 0.92, bone.spectrumReveal),
      lerp(11.4, 12.8, bone.spectrumReveal) - bone.skullGlow * 0.45
    );
    this.tmpLookAt.set(0, lerp(0.08, -0.1, bone.spectrumReveal), 0);
  }

  /**
   * SCENE 4 (810..1079f): The Voice Note Shock —
   * 3-tier vertical layout with snappy bass-drop camera jolt & clearance for top alert stamp!
   */
  private directScene4VoiceShock(frame: number): void {
    const local = frame - CUES.s4Start;
    const cutOffset = CUES.s4CutOff - CUES.s4Start;
    const mix = computeChannelMixAtScene4(local, cutOffset);
    const pb = computeVoiceNotePlayback(local, CUES.s5Start - CUES.s4Start, 14);

    this.studioDais.root.visible = false;

    this.head.root.visible = true;
    this.head.root.scale.setScalar(0.52);
    this.head.root.position.set(-1.05, 1.68, -0.4);
    this.head.root.rotation.set(0.04, 0.22, 0);
    this.head.outerShellMat.opacity = 0.44;
    this.tmpColorA.setHex(0x38bdf8);
    this.tmpColorB.setHex(0xf59e0b);
    this.head.rimOutlineMat.color.copy(this.tmpColorA).lerp(this.tmpColorB, mix.boneLevel);
    this.head.boneArchMat.opacity = 0.14 + mix.boneLevel * 0.8;
    this.head.boneArchMat.emissiveIntensity = mix.boneLevel * 1.35;
    this.head.cochleaMat.color.copy(this.tmpColorA).lerp(this.tmpColorB, mix.boneLevel);
    this.head.cochleaMat.emissive.copy(this.tmpColorA).lerp(this.tmpColorB, mix.boneLevel);
    this.head.cochleaMat.emissiveIntensity = 1.35;
    this.animateVocalEmitter(frame, mix.boneLevel * 0.7);

    this.phone.root.visible = true;
    this.phone.root.scale.setScalar(0.48);
    const shockJolt =
      frame >= CUES.s4CutOff && frame < CUES.s4CutOff + 22
        ? Math.sin(frame * 3.4) * 0.11 * (1 - (frame - CUES.s4CutOff) / 22)
        : 0;
    const cutSnapZoom = smoothstep(CUES.s4CutOff, CUES.s4CutOff + 14, frame) * 0.55;
    this.phone.root.position.set(1.12 + shockJolt, 1.58, 0.25);
    this.phone.root.rotation.set(-0.06, -0.22, 0.03);

    this.textures.phoneScreen.update({
      mode: 'boneCut',
      progress: pb.progress,
      elapsedSec: pb.elapsedSec,
      totalSec: pb.totalSec,
      bars: pb.bars,
      pulsePhase: Math.floor(local / 2) % 16,
      boneLevel: mix.boneLevel,
    });

    this.spectrum.root.visible = true;
    this.spectrum.root.scale.setScalar(0.78);
    this.spectrum.root.position.set(0, -0.15, 0.65);
    this.spectrum.root.rotation.set(0.14, 0, 0);
    this.animateSpectrumBars(mix.boneLevel, frame);

    this.mixer.root.visible = true;
    this.mixer.root.scale.setScalar(0.8);
    this.mixer.root.position.set(0, -1.28, 1.35);
    this.mixer.root.rotation.set(-0.14, 0, 0);
    this.textures.mixerFace.update(mix.boneLevel, mix.bassLossDb);

    this.mixer.boneFaderCap.position.x = lerp(-0.52, 1.04, mix.boneLevel);
    this.mixer.boneFaderMat.color.setHex(mix.isBoneCut ? 0xef4444 : 0xf59e0b);
    this.mixer.boneFaderMat.emissive.setHex(mix.isBoneCut ? 0xef4444 : 0xf59e0b);

    this.accentLight.color.setHex(mix.isBoneCut ? 0xef4444 : 0xf59e0b);
    this.accentLight.position.set(0, 1.5, 4.2);
    this.accentLight.intensity = mix.isBoneCut ? 4.0 : 2.5;

    this.tmpCamPos.set(shockJolt * 1.6, 0.45, lerp(13.0, 12.4, smoothstep(0, 160, local)) - cutSnapZoom);
    this.tmpLookAt.set(0, 0.02, 0);
  }

  /**
   * SCENE 5 (1080..1349f): Comforting Twist & Viral Share/Save CTA Outro!
   */
  private directScene5ConversationOutro(frame: number): void {
    const local = frame - CUES.s5Start;
    const compareBlend = smoothstep(CUES.s5Compare - 12, CUES.s5Compare + 22, frame);

    this.studioDais.root.visible = true;
    this.studioDais.root.position.set(0, -1.68, 0);
    this.studioDais.root.scale.setScalar(0.92);

    this.conversation.root.visible = true;
    this.conversation.root.position.set(0, 0.05, 0);

    this.conversation.speakerBust.rotation.z = Math.sin(local * 0.07) * 0.035;
    this.conversation.listenerBust.rotation.z = Math.sin(local * 0.065 + 1.2) * 0.032;

    for (let i = 0; i < this.conversation.flowWaves.length; i++) {
      const ring = this.conversation.flowWaves[i];
      const mat = ring.material as THREE.MeshBasicMaterial;
      const t = ((frame * 0.022 + i / this.conversation.flowWaves.length) % 1 + 1) % 1;
      ring.position.set(lerp(-0.88, 0.88, t), 0.38 + Math.sin(t * Math.PI) * 0.16, 0.08);
      const sc = 0.6 + Math.sin(t * Math.PI) * 0.7;
      ring.scale.setScalar(sc);
      mat.opacity = Math.sin(t * Math.PI) * 0.86;
    }

    const dotCount = this.conversation.ribbonDots.length;
    for (let i = 0; i < dotCount; i++) {
      const dot = this.conversation.ribbonDots[i];
      const u = i / (dotCount - 1);
      const x = lerp(-0.96, 0.96, u);
      const env = Math.sin(u * Math.PI);
      const y = 0.38 + Math.sin(u * Math.PI * 3.5 - frame * 0.14) * 0.42 * env;
      const z = 0.12 + Math.cos(u * Math.PI * 2.5 - frame * 0.1) * 0.22 * env;
      dot.position.set(x, y, z);
      dot.scale.setScalar(0.55 + env * 0.72);
    }

    const haloMat = this.conversation.haloRing.material as THREE.MeshBasicMaterial;
    const haloScale = 0.9 + compareBlend * 0.14 + Math.sin(local * 0.08) * 0.035;
    this.conversation.haloRing.scale.setScalar(haloScale);
    haloMat.opacity = 0.28 + compareBlend * 0.65;

    this.accentLight.color.setHex(0x6ee7b7);
    this.accentLight.position.set(0, 2.8, 4.2);
    this.accentLight.intensity = 4.2;

    const orbit = Math.sin(local * 0.015) * 0.85;
    this.tmpCamPos.set(orbit, 0.82, lerp(12.2, 13.0, smoothstep(0, 220, local)));
    this.tmpLookAt.set(0, -0.02, 0);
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
