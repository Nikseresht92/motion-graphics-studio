# Motion Graphics Project Rules (Remotion + Cinema Engine)

## 1. Project Context
- **Framework:** Remotion (React + TypeScript), vertical 9:16 format (`1080x1920`, `30fps`) for Instagram Reels.
- **Language & Direction:** Persian (`fa-IR`, `rtl`) with `@fontsource/vazirmatn` (weights 400–900), already loaded globally by `CinemaEngine`.
- **Goal:** Studio-grade, dark cinematic motion graphics with high visual polish—never flat educational slides, boxed diagrams, or cluttered tables.

## 2. Mandatory Engine Usage (`src/engine`)
- Always import engine modules from the single barrel entry point (`../../engine` or relative path to `src/engine`).
- Do **not** manually re-implement font imports, backdrop gradients, safe zones, camera math, or BGM fades.
- Use the built-in engine components:
  - **Core & Theme:** `CinemaEngine`, `THEMES`, `createTheme`, `useCinemaTheme`, `useSafeZone`
  - **Camera & Depth:** `CameraRig`, `DepthLayer`, `CameraFollow`
  - **Atmosphere:** `CinemaStage`, `DepthParticles`
  - **Lighting FX:** `VolumetricRays`, `AnamorphicFlare`, `LightShockwave`, `RimGlow`, `CutFlash`, `ChromaticImpact`
  - **Typography & CTA:** `KineticTitle`, `HeroCallout`, `MinimalCtaBar`
  - **Audio:** `AudioMixer`, `SfxTrack`, `shiftSfxCues`
  - **Timing & Motion:** `MOTION_SPRINGS`, `cueToFrame`, `buildSceneWindow`, `mapCuesToFrames`, `toPersianDigits`, `formatPersianNumber`, `withAlpha`

## 3. Modular File Architecture (Per Reel)
Never cram an entire Reel or complex SVG props into one huge file. Split every new Reel cleanly:
- `src/reels/<ReelName>/index.tsx`: Main composition wrapping `CinemaEngine`, `AudioMixer`, dynamic timing from `RAW_CUES` + `VOICEOVER_RATE`, and scene `<Sequence>` layout.
- `src/reels/<ReelName>/props/*.tsx`: One dedicated file per complex hero SVG object with multi-layer shading, specular highlights, rim lighting, and internal micro-animations.
- `src/reels/<ReelName>/scenes/*.tsx`: Lightweight director files combining props, `CameraRig`, `DepthLayer`, `LightingFX`, and `KineticTitle`.

## 4. Visual & Retention Standards
- **Cinematic First:** Dark ambient palettes, volumetric glow (`screen` blend mode), subtle rim lights, layered parallax, and continuous organic camera movement.
- **Safe Zone:** Keep all titles, callouts, and CTAs inside `INSTAGRAM_SAFE_ZONE` (handled automatically by `KineticTitle`, `HeroCallout`, and `MinimalCtaBar`).
- **Dynamic Audio Sync:** Calculate all scene windows and SFX triggers from raw voiceover timestamps (`RAW_CUES`) and `VOICEOVER_RATE` (default `1.15`). Keep BGM subtle (`maxVolume: 0.075` with fades and optional ducking).
- **Audio Assets:** Reference shared audio constants from `src/assets/audio` (e.g., `BGM`, `SFX`) rather than hardcoding paths.
- **Ending CTA:** Avoid slow "goodbye" phrasing. Right after the key takeaway, use `MinimalCtaBar` with a fast 2-choice numbered comment prompt and a short follow hook tied to the next episode.

## 5. Code Hygiene & Delivery
- Code must pass strict TypeScript checks (`npx tsc --noEmit`).
- Define complex `React.CSSProperties` objects and callbacks cleanly outside JSX tags to prevent `swc-loader` issues.
- Deliver complete, self-contained files (never truncated snippets with placeholders) one file or small batch at a time when building a new Reel.