# Kurzgesagt Visual & Motion Style Guide (Studio Bible)

> **Purpose:** Deliver authentic **Kurzgesagt – In a Nutshell** craft from the very first pass across any topic—without rigid templates, without restricting creative composition, and without requiring repeated style-check iterations.
>
> **Scope:** Inspired by the *entire* breadth of Kurzgesagt's catalog (space & cosmos, immune system & biology, nature & ecosystems, physics & engineering, cities & society, climate & deep time, dark existential episodes, and bright playful explainers)—never locked to any single video or single color palette.

---

## 1. Non-Negotiable Preferences & Exclusions
- **No Bird Mascot (for now):** Do **not** include the Kurzgesagt bird mascot unless the user explicitly asks for it in that specific project. Bring the *subject itself* to life instead (cells, atoms, planets, clouds, machines, stylized geometric humans).
- **No Top Progress Bar / HUD Chrome (for now):** Do **not** add a top progress bar, dot stepper, or persistent chapter ribbon unless explicitly requested. Let the vertical 9:16 illustration breathe cleanly full-bleed.
- **No Rigid Templates:** Never force every scene into boxed cards, dashboards, or repetitive layouts. Each beat should be staged like an original animated film shot.
- **Clean Pure-White Captions:** Use crisp, uniform pure-white Persian captions (`#FFFFFF`) with a hard hue-shifted offset drop shadow (`0 5px 0 ...`)—**no colored keyword underlines**, no translucent frosted-glass pill boxes, and auto-fade cleanly during ending CTA cards.

---

## 2. Core Kurzgesagt Visual Language (Across All Genres)

### A. Geometric Flat Vector Craft (Zero Airbrush, Zero Muddy Blur)
- Build every object, landscape, organism, and machine from **confident pure geometry**: circles, capsules, rounded rectangles, clean arcs, crisp diagonals, and orthographic/isometric silhouettes.
- **Flat Stepped Cel-Shading:** Create volume and depth exclusively through:
  1. **Hard-edged crescent shadows** (shifted in hue, never grey/black)
  2. **Stepped concentric light halos** (3–4 razor-sharp flat translucent rings—never soft airbrushed radial spotlight gradients)
  3. **Crisp specular highlight bars** along top/sun-facing edges
- **No White Sticker Outlines:** Never wrap characters or objects in thick white sticker strokes. Separate foreground from background via figure-ground value contrast, hue-shifted cast shadows, and stepped atmospheric bands.
- **Directional Stipple / Halftone Grain:** Use fine stipple dot patterns *masked directionally* so dots concentrate only along shadow edges and terminators—never pasted flatly across an entire shape like wallpaper.
- **Subtle Static Print Grain:** Apply a very light, static (`seed` fixed, opacity `~0.07–0.09`, `mixBlendMode: 'overlay'`) paper grain layer for tactile print warmth without frame-to-frame flicker.

### B. Hue-Shifted Color Worlds (Match the Subject, Don't Repeat One Palette)
Choose a distinct atmospheric color world tailored to the episode's topic and emotional arc—and shift palettes deliberately across acts:

| World / Genre | Backdrop & Atmosphere | Signature Accents | Typical Kurzgesagt Mood |
| :--- | :--- | :--- | :--- |
| **Cosmos & Space** | Deep midnight indigo, Prussian navy, twilight violet | Solar gold, coral nebula ribbons, icy cyan starlight | Black holes, orbits, satellites, time |
| **Biology & Microscopic** | Rich berry-plum, warm crimson-magenta, deep arterial burgundy | Bioluminescent teal, mint green, creamy lemon-yellow | Immune system, cells, viruses, brains |
| **Earth, Ocean & Nature** | Layered teal ocean bands, sunlit sky cerulean, emerald forest silhouettes | Warm ochre sand, terracotta mesas, crisp white cloud pills | Ants, rainforests, oceans, climate |
| **Physics & Engineering** | Cobalt/slate blueprint blue, deep petrol teal, dark cutaway steel | Electric cyan, copper-amber, luminous lime, gold foil | Quantum, electricity, microchips, energy |
| **Myth / Danger / Existential** | Dramatic ruby-crimson, volcanic plum, stark deep obsidian-violet | Hazard marigold, coral alert, stark white beam | Myth-busting, extinction, paradoxes |
| **Human Society & Hope** | Warm twilight sky, soft lavender-indigo, sunlit coral horizon | Warm amber, turquoise, pastel geometric city blocks | Loneliness, optimism, future cities |

**Universal Hue-Shift Rule:** Shadows ALWAYS shift toward a cooler or richer neighboring hue (never `#000000` or neutral grey):
- Yellow → warm amber / burnt orange
- Orange / Coral → deep berry / plum
- Cyan / Sky Blue → cobalt / deep indigo
- Emerald / Mint → deep ocean teal
- White / Cream → soft periwinkle / pale sky-blue

---

## 3. Cinematic Composition & Framing (9:16 Vertical Canvas)
- **Full-Bleed Living Canvas (`1080×1920`):** Environments, horizons, oceans, skies, cutaways, and skies should fill the entire vertical frame edge-to-edge—never trapped inside a small square box in the center.
- **Safe-Zone Discipline:** Keep primary focal heroes and any essential numbers comfortably clear of Instagram Reels UI overlays (top status bar, right-edge action icons, and the bottom caption zone).
- **Deliberate Shot-Type Variety:** Alternate camera framing across consecutive beats so the reel flows like an animated short film rather than a slideshow:
  1. **Wide Establishing Landscape / World** (horizon, layered aerial-perspective silhouettes, weather, orbit)
  2. **Hero Macro Close-Up** (a single expressive object, device, cell, or mechanism commanding the frame)
  3. **Mechanical / Anatomical Cutaway** (outer shell sliding/peeling open to expose working internals)
  4. **Side Cross-Section** (surface vs. underground, ocean depth layers, atmospheric strata, cover glass vs. sensors)
  5. **Top-Down / Isometric System Diagram** (maps, cities, grids, network flows, multi-layer exploded stacks)
  6. **Scale Jump / Split Comparison** (Myth vs. Truth, Before vs. After, Microscopic vs. Planetary)
  7. **High-Impact Negative Space Beat** (a single glowing icon, bold Persian question, or stark symbol on a clean color field)

---

## 4. Character & Object Life (Without Forced Mascots)
- Even without a recurring bird, Kurzgesagt worlds feel **alive, warm, and subtly witty**:
  - Give key subjects (cells, atoms, planets, clouds, microchips, devices) clean minimalist faces when narratively fitting: simple circular eyes with specular catchlights, deterministic blinking, subtle rosy cheeks, and expressive brows/mouths (`happy`, `curious`, `focused`, `panicked`, `proud`, `dizzy`).
  - For human figures, use Kurzgesagt's iconic geometric proportions: clean round head, smooth capsule torso/limbs, flat color-blocked clothing, clear silhouette separation of fingers/limbs when close-up.
  - **Zero Dead Frames:** Maintain subtle organic life at all times—gentle bobbing, orbiting particles, drifting cloud pills, twinkling 4-point diamond stars, pulsing rings, or subtle waveform movement.

---

## 5. Motion Design, Multiplane Depth & Story-Driven Transitions

### A. Expressive Motion Physics
- Favor **snappy spring physics** (subtle overshoot, squash-and-stretch) for entrances, reveals, and impacts—avoid flat linear robot motion.
- Use **anticipation & follow-through** on major actions (e.g., pulling back slightly before launching, subtle recoil on collision).
- Trigger crisp geometric **`PopBurst` action ticks** (radiating vector dashes + tiny sparks) on key narrative reveals and audio impacts.

### B. Multiplane Camera Depth (3 Parallax Layers)
- **Continuous Breathing Camera:** Maintain an organic, nearly imperceptible figure-eight camera drift (`translateX`, `translateY`, micro-scale, micro-tilt) so the lens feels alive.
- **3-Layer Parallax Separation:**
  - **Far Background (`~0.35x`):** Distant planets, moons, mountain ranges, nebula bands, orbital rings.
  - **Midground Hero Stage (`1.0x`):** Primary scene storytelling & interactions.
  - **Foreground Framing (`~1.30–1.35x`):** Subtle edge foliage, floating motes, sparkles, or environmental depth pieces kept strictly away from center hero & captions.
- **Bezier Whip Curves on Cuts:** Accelerate cleanly into a scene cut (`cubic ease-in`) and brake smoothly out (`cubic ease-out`) so transitions carry real kinetic momentum.

### C. Story-Matched Transitions (Never Random)
Every scene transition must match the **spatial or narrative direction** of the story:
- **Match-Cut Morph / Scale Dive:** Zooming *into* a dot/lens/surface to enter a microscopic or internal cutaway world (or pulling *out* from a dot to reveal Earth/space).
- **Directional Whip / Sweep:** Panning down from sky to ground, diving underground, or sweeping horizontally across time/seasons/states.
- **Geometric Iris / Radar Wipe:** Clean flat concentric rings opening or closing onto a focused reveal.
- **Persistent World Continuity:** When 2–4 consecutive beats build progressively on the *same* diagram or map (e.g., adding steps 1→2→3→4), keep them inside a **shared persistent stage** so elements evolve continuously without jarring resets.

---

## 6. Storytelling Rhythm, Persian RTL & Audio Sync
- **Visual Beat Density:** Aim for rich visual progression (typically a fresh visual beat or major scene shift every **3–6 seconds**, e.g., 14–20 distinct beats for a ~90–110s reel) so viewer retention stays high.
- **Show, Don't Dump Text:** Let the animation carry the explanation. Keep on-screen labels to short 1–3 word tags or punchy numeric callouts (`۲۰٬۰۰۰ کیلومتر`, `±۳ متر`)—never long paragraphs inside graphics.
- **Exact Audio-Visual Sync:** Anchor both scene cuts and **sub-scene action beats** (a lightning strike, a toggle flip, a red X slam, a lock-on) directly to narration timestamps (`RAW_CUES` + `VOICEOVER_RATE`).
- **Tasteful Selective Audio:** Place SFX purposefully on hero impacts and key transitions—never spam `whoosh` on every soft cut. Keep BGM subtle with gentle ducking under dense narration.
- **Strict Persian Bidi Hygiene:**
  - Persian strings: `direction="rtl"` with `Vazirmatn` font (`DEFAULT_FONT_FAMILY`) and Persian digits (`toPersianDigits`) where natural.
  - Embedded English terms, formulas, coordinates, timestamps, and handles (`GPS`, `27.18° N`, `14:30:12`, `@pixlod.ir`): always isolate with `direction="ltr"` and `unicodeBidi="isolate"`.

---

## 7. Modular Organization (Fast Builds & Surgical Edits)
- Keep each reel **self-contained** inside its own folder (`src/reels/<reel-name>/`) so editing or upgrading a new reel never breaks previously approved reels.
- Split scenes into **clean, readable files (~150–300 lines each)**: group only consecutive scenes that share a persistent world/diagram, and isolate standalone scenes so future single-scene edits are fast, low-context, and zero-risk.
- **Unique SVG `<defs>` Prefixes:** Always prefix SVG pattern/mask/filter IDs uniquely per part/scene so concurrent renders never suffer SVG ID collisions.

---

## 7B. Hybrid Empty-Stage Workflow & Image Quota Discipline (Recommended for Studio-Grade Quality)
When combining AI-generated Kurzgesagt artwork (`generate_image`) with live Remotion motion graphics:
- **Empty-Stage Background Plate Rule (CRITICAL):** NEVER bake moving hero objects (cars, satellites, characters, arrows, route lines, pins, or text) into static generated images! Generate **clean, empty worlds** (an empty desert highway, an empty Earth in space, an empty isometric city) and animate the car, satellites, beacons, routes, and interactive mechanics in Remotion SVG/React on top so every hero subject is genuinely alive!
- **Quota Discipline (4–6 Reusable Plates per Full 20-Scene Reel):** Never generate 15–20 images for a single reel. Generate only **4 to 6 rich multi-purpose world plates** (stored in `src/assets/images/` and reusable across future reels too!) and stage multiple scenes from each plate using different crops, camera pans/zooms, tint overlays, and animated SVG layers:
  - Example: 1 empty Earth plate powers 5–7 space/orbit/delay/outro scenes; 1 empty isometric city plate powers 3–4 map/navigation scenes; 1 empty desert plate powers road + sky-zoom scenes.
- **Seamless Blending:** Match foreground SVG gradients (`linearGradient`, warm rim lights, hue-shifted contact shadows, `mixBlendMode: 'screen'` light cones) and unify both layers under one subtle static print-grain overlay.

---

## 8. Mandatory Pre-Delivery 10/10 Self-Audit Checklist

Before finishing any new Kurzgesagt-style reel (or major visual revision), verify **every single item** below without waiting for the user to ask:

1. **Authentic Kurzgesagt Shading & Blending?** Rich grainy gradient shading / flat stepped cel-shading, zero muddy CSS drop-shadows, zero frosted-glass UI cards, and unified print grain.
2. **Empty-Stage Hybrid Discipline?** Moving subjects (cars, satellites, routes, characters) are genuinely animated in Remotion rather than frozen inside static images, using ≤ 4–6 reusable background plates per reel.
3. **Zero White Sticker Outlines?** All characters/objects separate cleanly via color contrast and hue-shifted shadows, not sticker borders.
4. **Rich Topic-Matched Palettes?** Colors fit the specific subject across acts (not blindly reusing one single purple palette), with strict hue-shifted shadows.
5. **Full-Bleed & Shot Variety?** Visuals fill the 9:16 frame edge-to-edge with varied shot types (wide, macro, cutaway, cross-section, isometric, scale jump) and safe-zone clearance.
6. **Zero Unwanted Chrome/Mascots?** No top progress bar and no bird mascot (unless explicitly requested for that reel).
7. **Clean Pure-White Captions + Bidi Safe?** Uniform white Persian text with hard hue-shifted shadow, zero colored keyword underlines, isolated LTR tokens, hidden cleanly on CTA endings.
8. **Living Motion & Multiplane Depth?** Continuous subtle idle motion on every scene, snappy spring physics, `PopBurst` on key impacts, and smooth camera motion.
9. **Story-Matched Transitions & Continuity?** Transitions follow narrative direction (dives, pulls, sweeps, match-cuts); multi-step explanations persist smoothly on a shared world.
10. **Exact Narration & Sub-Beat Sync?** Total duration and hero actions lock precisely to the voiceover timestamps and playback rate, with tasteful non-spammy SFX.
11. **Clean Modular Files & Unique SVG IDs?** Easy to edit individual scenes later, zero `<defs>` ID clashes.
12. **Clean Build & Lint?** Both TypeScript (`tsc`) and ESLint pass with zero warnings/errors.
