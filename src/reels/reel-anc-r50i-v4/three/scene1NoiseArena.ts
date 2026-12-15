import * as THREE from 'three';
import type { AncTextureSuite } from './proceduralTextures';

export interface Scene1NoiseArenaRig {
  root: THREE.Group;
  surfaceY: number;

  // Actor 1: High-Resolution Custom GLSL Acoustic Liquid-Mercury Surface
  liquidMesh: THREE.Mesh;
  liquidMat: THREE.ShaderMaterial;

  // Subtle Studio Backlight Halo behind the earbud silhouette
  backdropGlow: THREE.Sprite;

  // Actor 2: Sculpted Luxury Obsidian Anker R50i NC Earbud + Real 3D Mirror Reflection
  heroEarbudGroup: THREE.Group;
  mirrorEarbudGroup: THREE.Group;
  mirrorMats: THREE.MeshPhysicalMaterial[];
  mirrorLedMat: THREE.MeshStandardMaterial;
  mirrorGlowSprite: THREE.Sprite;
  earbudLedMat: THREE.MeshStandardMaterial;
  earbudGlowSprite: THREE.Sprite;

  // Counter-Wave Vertical Emission Rings (f=55..75: earbud shoots sound straight into the storm)
  emitterGroup: THREE.Group;
  emitterRings: THREE.Mesh[];
  emitterBeam: THREE.Mesh;
  emitterBeamMat: THREE.ShaderMaterial;

  // Final Whisper-Thin Mirror Echo Ring on Dead-Silence Snap (f=132..150)
  mirrorEchoRing: THREE.Mesh;
  mirrorEchoMat: THREE.MeshBasicMaterial;
}

/**
 * Builds a precision sculpted Anker Soundcore R50i NC earbud using smooth LatheGeometry,
 * beveled ExtrudeGeometry, and physical clearcoat PBR materials (zero blocky primitives).
 */
const buildSculptedEarbud = (
  textures: AncTextureSuite,
  isMirror: boolean
): {
  group: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
  glowSprite: THREE.Sprite;
  mirrorMats: THREE.MeshPhysicalMaterial[];
} => {
  const group = new THREE.Group();
  const mirrorMats: THREE.MeshPhysicalMaterial[] = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0x060a12 : 0x0b111e,
    roughness: isMirror ? 0.16 : 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: isMirror ? 0.12 : 0.04,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  const stemPlateMat = new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0x0d1526 : 0x162236,
    map: textures.realisticEarbudPlate,
    roughness: isMirror ? 0.24 : 0.16,
    metalness: 0.36,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0x64748b : 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.96,
    clearcoat: 0.5,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0x856318 : 0xfbbf24,
    roughness: 0.18,
    metalness: 0.94,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  const siliconeMat = new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0x0e141f : 0x1e293b,
    roughness: 0.62,
    metalness: 0.02,
    clearcoat: 0.08,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  const grillMat = new THREE.MeshPhysicalMaterial({
    color: 0x030712,
    roughness: 0.32,
    metalness: 0.88,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });

  if (isMirror) {
    mirrorMats.push(bodyMat, stemPlateMat, chromeMat, goldMat, siliconeMat, grillMat);
  }

  // 1. Ergonomic Acoustic Head Chamber (smooth LatheGeometry contour)
  const headPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const angle = t * Math.PI;
    const r = Math.max(0.002, Math.sin(angle) * 0.42 * (1 + 0.14 * Math.sin(angle * 2)));
    const y = -Math.cos(angle) * 0.44;
    headPts.push(new THREE.Vector2(r, y));
  }
  const headGeo = new THREE.LatheGeometry(headPts, 36);
  const headMesh = new THREE.Mesh(headGeo, bodyMat);
  headMesh.position.set(0.06, 0.56, 0);
  headMesh.scale.set(1.02, 0.96, 1.15);
  headMesh.rotation.z = -0.22;
  headMesh.castShadow = !isMirror;
  group.add(headMesh);

  // 2. Acoustic Nozzle Neck + Precision Mesh Grill
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.24, 24),
    bodyMat
  );
  nozzle.position.set(0.42, 0.54, 0.02);
  nozzle.rotation.z = -Math.PI / 2 - 0.18;
  group.add(nozzle);

  // 3. Soft Matte Silicone Double-Flange Ear Tip (LatheGeometry)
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
  earTip.position.set(0.46, 0.53, 0.02);
  earTip.rotation.z = -Math.PI / 2 - 0.18;
  earTip.castShadow = !isMirror;
  group.add(earTip);

  // 4. Sculpted Beveled Stem (smooth rounded pill profile via ExtrudeGeometry)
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
  stemMesh.position.set(-0.08, -0.14, 0);
  stemMesh.rotation.z = 0.06;
  stemMesh.castShadow = !isMirror;
  group.add(stemMesh);

  // 5. Machined Brushed-Chrome Trim Collar & Bottom Charging Ring
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 16, 36), chromeMat);
  collarRing.position.set(-0.02, 0.42, 0);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.rotation.y = 0.2;
  group.add(collarRing);

  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.065, 24), chromeMat);
  bottomCap.position.set(-0.115, -0.78, 0);
  bottomCap.rotation.z = 0.06;
  group.add(bottomCap);

  for (const px of [-0.045, 0.045]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 14), goldMat);
    pin.position.set(-0.115 + px, -0.82, 0.01);
    group.add(pin);
  }

  // 6. Precision MEMS Feedforward Mic Slot + Micro-Mesh Bezel
  const micBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.036, 22), chromeMat);
  micBezel.position.set(-0.24, 0.56, 0.24);
  micBezel.rotation.set(Math.PI / 2 - 0.18, 0, 0.34);
  group.add(micBezel);

  const micPort = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.044, 18), grillMat);
  micPort.position.set(-0.245, 0.56, 0.248);
  micPort.rotation.set(Math.PI / 2 - 0.18, 0, 0.34);
  group.add(micPort);

  // 7. Signature Luminous Status LED Ring on Stem Face
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xe84252,
    emissive: 0xe84252,
    emissiveIntensity: isMirror ? 1.2 : 2.5,
    roughness: 0.18,
    transparent: isMirror,
    opacity: isMirror ? 0.0 : 1.0,
    depthWrite: !isMirror,
  });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.016, 14, 28), ledMat);
  ledRing.position.set(-0.075, 0.12, 0.145);
  ledRing.rotation.z = 0.06;
  group.add(ledRing);

  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSpriteMap,
      color: 0xe84252,
      transparent: true,
      opacity: isMirror ? 0.0 : 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glowSprite.position.set(-0.075, 0.12, 0.19);
  glowSprite.scale.set(0.65, 0.65, 1);
  group.add(glowSprite);

  return { group, ledMat, glowSprite, mirrorMats };
};

/**
 * Creates the minimalist Scene 1 Acoustic Studio Stage:
 * ONLY two sculptural actors — an infinite dark liquid-mercury acoustic surface
 * driven by a custom GLSL destructive-interference shader, and a glossy obsidian
 * Anker R50i NC earbud hovering above its real 3D mirror reflection.
 */
export const createScene1NoiseArena3D = (textures: AncTextureSuite): Scene1NoiseArenaRig => {
  const root = new THREE.Group();
  const surfaceY = -0.58;

  // ===========================================================================
  // 1. CUSTOM GLSL ACOUSTIC LIQUID-MERCURY SURFACE (180x180 High-Density Mesh)
  //    Visualizes chaotic ambient noise as violent jagged metallic waves that
  //    physically flatten into a dead-still black mirror behind the earbud's
  //    expanding green counter-wave pulse.
  // ===========================================================================
  const liquidGeo = new THREE.PlaneGeometry(26, 26, 176, 176);
  liquidGeo.rotateX(-Math.PI / 2);

  const liquidMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStormAmp: { value: 1.0 },
      uSweepRadius: { value: -2.0 },
      uRingIntensity: { value: 0.0 },
      uCalmLock: { value: 0.0 },
      uMirrorHoleOpacity: { value: 0.0 },
      uFogColor: { value: new THREE.Color(0x05070c) },
      uFogDensity: { value: 0.078 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uStormAmp;
      uniform float uSweepRadius;
      uniform float uRingIntensity;
      uniform float uCalmLock;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vStormEnergy;
      varying float vCalmMask;
      varying float vRingMask;
      varying float vRadialDist;

      // Multi-directional sharp acoustic turbulence (non-repeating cymatic noise storm)
      float computeStorm(vec2 p, float t) {
        float w1 = sin(dot(p, vec2(1.45, 0.92)) + t * 3.8);
        float w2 = sin(dot(p, vec2(-1.85, 1.35)) - t * 4.5);
        float w3 = cos(dot(p, vec2(0.62, -2.45)) + t * 5.2);
        float w4 = sin(dot(p, vec2(-2.9, -1.65)) - t * 6.1);
        float w5 = sin(length(p - vec2(3.8, -2.4)) * 3.1 - t * 6.4);
        float w6 = cos(length(p - vec2(-4.2, -1.6)) * 2.8 - t * 5.6);

        // Combine smooth base swell + sharp acoustic spikes (ridged wave peaks)
        float baseWave = (w1 * 0.30 + w2 * 0.25 + w3 * 0.20 + w4 * 0.14 + w5 * 0.18 + w6 * 0.16);
        float spikeA = pow(max(0.0, sin(dot(p, vec2(2.35, -1.8)) + t * 5.4)), 3.0) * 0.38;
        float spikeB = pow(max(0.0, sin(dot(p, vec2(-1.75, -2.65)) - t * 4.9)), 3.0) * 0.34;
        float spikeC = pow(max(0.0, cos(dot(p, vec2(3.4, 2.1)) + t * 6.8)), 4.0) * 0.24;

        // Softly taper at far horizon so edges dissolve invisibly into obsidian fog
        float edgeFade = smoothstep(12.5, 4.2, length(p));
        return (baseWave * 0.36 + spikeA + spikeB + spikeC - 0.18) * edgeFade;
      }

      // Destructive interference height field:
      // Outside uSweepRadius -> raging chaotic storm
      // On uSweepRadius      -> crisp smooth counter-wave pulse cancelling the spikes
      // Inside uSweepRadius  -> mathematically flat obsidian mirror (y = 0.0)
      float evaluateHeight(vec2 p, out float outCalm, out float outRing, out float outStorm) {
        float r = length(p);
        float activeSweep = step(-0.5, uSweepRadius);
        float calm = activeSweep * (1.0 - smoothstep(uSweepRadius - 0.85, uSweepRadius + 0.35, r));
        calm = max(calm, uCalmLock);

        float stormRaw = computeStorm(p, uTime) * uStormAmp;
        float stormFiltered = stormRaw * (1.0 - calm);

        // Clean counter-wave crest riding right along the expanding radius
        float dr = r - uSweepRadius;
        float ringEnv = activeSweep * exp(-(dr * dr) / 0.22) * uRingIntensity;
        float counterCrest = ringEnv * (0.24 * cos(dr * 5.2) + 0.14);

        // Subtle secondary harmonic ripple immediately behind the wavefront that quickly damps to 0
        float trailEnv = activeSweep * exp(-pow((dr + 0.65) / 0.35, 2.0)) * uRingIntensity * (1.0 - uCalmLock);
        float trailWave = trailEnv * 0.055 * sin(dr * 10.5);

        outCalm = calm;
        outRing = ringEnv;
        outStorm = abs(stormFiltered);
        return stormFiltered + counterCrest + trailWave;
      }

      void main() {
        vec2 p = position.xz;
        float calm = 0.0;
        float ring = 0.0;
        float stormE = 0.0;
        float h = evaluateHeight(p, calm, ring, stormE);

        // Analytical finite-difference normal for razor-sharp specular reflections
        float eps = 0.065;
        float dummyA, dummyB, dummyC;
        float hx = evaluateHeight(p + vec2(eps, 0.0), dummyA, dummyB, dummyC);
        float hz = evaluateHeight(p + vec2(0.0, eps), dummyA, dummyB, dummyC);
        vec3 localNormal = normalize(vec3(h - hx, eps, h - hz));

        vec3 displaced = vec3(position.x, position.y + h, position.z);
        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);

        vWorldPos = worldPos.xyz;
        vNormal = normalize(mat3(modelMatrix) * localNormal);
        vStormEnergy = stormE;
        vCalmMask = calm;
        vRingMask = ring;
        vRadialDist = length(p);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uStormAmp;
      uniform float uCalmLock;
      uniform float uMirrorHoleOpacity;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vStormEnergy;
      varying float vCalmMask;
      varying float vRingMask;
      varying float vRadialDist;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);

        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 4.0);

        // Deep obsidian liquid-mercury base
        vec3 baseColor = mix(vec3(0.012, 0.016, 0.026), vec3(0.018, 0.026, 0.042), vCalmMask);

        // Overhead studio softbox specular ribbons reflected in the dark liquid
        float skyGrad = smoothstep(-0.05, 0.72, R.y);
        float softboxMain = smoothstep(0.68, 0.94, R.y) * smoothstep(0.55, 0.08, abs(R.x + 0.12));
        float softboxRim = smoothstep(0.18, 0.58, R.y) * smoothstep(0.32, 0.02, abs(R.x - 0.52));
        vec3 envRefl = vec3(0.09, 0.13, 0.21) * skyGrad
          + vec3(0.76, 0.85, 0.96) * softboxMain * 0.72
          + vec3(0.45, 0.62, 0.82) * softboxRim * 0.34;

        // Sharp directional specular key highlights on the liquid facets
        vec3 keyDir = normalize(vec3(0.35, 0.78, 0.52));
        vec3 Hkey = normalize(keyDir + V);
        float specSharp = pow(max(dot(N, Hkey), 0.0), 110.0);
        float specBroad = pow(max(dot(N, Hkey), 0.0), 18.0);
        vec3 specCol = vec3(0.95, 0.97, 1.0) * specSharp * 1.15
          + vec3(0.38, 0.48, 0.65) * specBroad * 0.22;

        // Visceral crimson-amber acoustic rim glow strictly on turbulent wave crests
        float slopeTilt = clamp(1.0 - N.y, 0.0, 1.0);
        float crestHeat = smoothstep(0.06, 0.42, vStormEnergy + slopeTilt * 0.58) * (1.0 - vCalmMask) * uStormAmp;
        vec3 crimsonLightDir = normalize(vec3(-0.6, 0.35, -0.7));
        vec3 Hcrim = normalize(crimsonLightDir + V);
        float crimSpec = pow(max(dot(N, Hcrim), 0.0), 28.0) * (1.0 - vCalmMask) * uStormAmp;
        vec3 stormColor = mix(vec3(0.92, 0.14, 0.24), vec3(1.0, 0.52, 0.18), smoothstep(0.28, 0.85, crestHeat));
        vec3 stormGlow = stormColor * (crestHeat * 1.18 + crimSpec * 1.45);

        // Luminous emerald-mint counter-wave front cancelling the spikes
        float ringCore = pow(clamp(vRingMask, 0.0, 1.0), 1.45);
        float ringSharp = pow(clamp(vRingMask, 0.0, 1.0), 4.2);
        vec3 emeraldWave = vec3(0.0, 0.94, 0.62) * ringCore * 1.75
          + vec3(0.86, 1.0, 0.95) * ringSharp * 1.65;

        // Subtle emerald reflection sheen in the newly calmed obsidian mirror directly under the earbud
        float centerMirrorPool = exp(-(vRadialDist * vRadialDist) * 0.26) * vCalmMask;
        vec3 calmAura = vec3(0.04, 0.48, 0.36) * centerMirrorPool * (0.28 + 0.14 * uCalmLock);

        // Compose dark chrome liquid surface
        vec3 color = baseColor
          + envRefl * (0.34 + 0.66 * fresnel)
          + specCol
          + stormGlow
          + emeraldWave
          + calmAura;

        // Exponential obsidian fog dissolving distant horizon seamlessly into studio darkness
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

        // Tinted black-mirror transparency strictly under the earbud ONCE calmed,
        // revealing the crisp inverted 3D earbud reflection underneath the glass!
        float mirrorWindow = exp(-(vRadialDist * vRadialDist) * 0.22) * vCalmMask * uMirrorHoleOpacity;
        float alpha = clamp(1.0 - mirrorWindow * 0.46, 0.52, 1.0);

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: true,
  });

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.set(0, surfaceY, 0);
  liquidMesh.renderOrder = 2;
  root.add(liquidMesh);

  // ===========================================================================
  // 2. SUBTLE STUDIO BACKLIGHT HALO (Sculpts the obsidian earbud silhouette)
  // ===========================================================================
  const backdropGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSpriteMap,
      color: 0xe84252,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  backdropGlow.position.set(0, 0.45, -2.8);
  backdropGlow.scale.set(6.5, 6.5, 1);
  root.add(backdropGlow);

  // ===========================================================================
  // 3. HERO SCULPTED ANKER R50i NC EARBUD + REAL 3D INVERTED MIRROR TWIN
  // ===========================================================================
  const heroBuilt = buildSculptedEarbud(textures, false);
  const heroEarbudGroup = heroBuilt.group;
  heroEarbudGroup.renderOrder = 3;
  root.add(heroEarbudGroup);

  const mirrorBuilt = buildSculptedEarbud(textures, true);
  const mirrorEarbudGroup = mirrorBuilt.group;
  // Inverted vertically to form a physically accurate reflection beneath the black mirror
  mirrorEarbudGroup.renderOrder = 1;
  mirrorEarbudGroup.visible = false;
  root.add(mirrorEarbudGroup);

  // ===========================================================================
  // 4. COUNTER-WAVE VERTICAL EMISSION RINGS & ACOUSTIC PULSE COLUMN (f=55..76)
  //    Visibly shoots crisp sound rings straight down from the earbud into the storm
  // ===========================================================================
  const emitterGroup = new THREE.Group();
  emitterGroup.visible = false;

  const emitterRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.018, 16, 64),
      new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xd1fae5 : 0x10d994,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.renderOrder = 4;
    emitterRings.push(ring);
    emitterGroup.add(ring);
  }

  const emitterBeamMat = new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 0.0 },
      uColor: { value: new THREE.Color(0x10d994) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float verticalFade = sin(vUv.y * 3.14159265);
        float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.35);
        float alpha = verticalFade * edgeSoft * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const emitterBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.62, 1.55, 32, 1, true),
    emitterBeamMat
  );
  emitterBeam.renderOrder = 4;
  emitterGroup.add(emitterBeam);
  root.add(emitterGroup);

  // ===========================================================================
  // 5. FINAL WHISPER-THIN MIRROR ECHO RING ON DEAD-SILENCE SNAP (f=132..150)
  // ===========================================================================
  const mirrorEchoMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mirrorEchoRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.0, 96), mirrorEchoMat);
  mirrorEchoRing.rotation.x = -Math.PI / 2;
  mirrorEchoRing.position.set(0, surfaceY + 0.015, 0);
  mirrorEchoRing.renderOrder = 4;
  mirrorEchoRing.visible = false;
  root.add(mirrorEchoRing);

  return {
    root,
    surfaceY,
    liquidMesh,
    liquidMat,
    backdropGlow,
    heroEarbudGroup,
    mirrorEarbudGroup,
    mirrorMats: mirrorBuilt.mirrorMats,
    mirrorLedMat: mirrorBuilt.ledMat,
    mirrorGlowSprite: mirrorBuilt.glowSprite,
    earbudLedMat: heroBuilt.ledMat,
    earbudGlowSprite: heroBuilt.glowSprite,
    emitterGroup,
    emitterRings,
    emitterBeam,
    emitterBeamMat,
    mirrorEchoRing,
    mirrorEchoMat,
  };
};
