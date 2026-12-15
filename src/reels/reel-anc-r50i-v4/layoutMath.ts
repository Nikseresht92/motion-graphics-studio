import { KEY_FRAMES, TIMELINE } from '../reel-anc-r50i/cues';

/**
 * Calibrated 3D-to-2D Optical Stage Constants (1080x1920 Portrait, FOV 42°):
 * Shifting camera lookAt.y to -0.34 elevates the entire 3D visual center into
 * the open window Y ∈ [420px .. 1210px] — strictly BELOW top HUD (260..410px)
 * and strictly ABOVE bottom telemetry (1230..1316px) & subtitles (1356..1474px).
 */
export const V4_OPTICAL_STAGE = {
  fov: 42,
  opticalLookY: -0.34,
  plinthTopY: -0.76, // cylinder height 0.46 at y=-0.99 -> top surface at -0.76
  scene1WaveY: -0.68,
  scene4WaveY: -0.72,
  scene5CameraZ: 6.25,
  scene6bHeroMinY: 0.56,
  scene6bCameraZ: 5.8,
} as const;

/**
 * Determine whether the 3D studio backdrop is currently bright (Daylight Transparency / Travertine Studio)
 * so DOM typography smoothly switches between ceramic light ink and crisp dark ink for maximum contrast.
 * Exact 50% luminance crossovers match Anc3DDirector smooth background transitions:
 * - 4B daylight rises f=860..886 (50% at 873) and dims smoothly f=918..930 (50% at 924)
 * - 5A travertine rises f=1009..1039 (50% at 1024) and dims smoothly f=1248..1260 (50% at 1254)
 */
export const isV4LightBackdrop = (frame: number): boolean => {
  const inGoldenDaylight = frame >= KEY_FRAMES.s4TouchRipple + 13 && frame < TIMELINE.scene5.from - 6;
  const inTravertineStudio = frame >= KEY_FRAMES.s5ProductReveal + 9 && frame < TIMELINE.scene6.from - 6;
  return inGoldenDaylight || inTravertineStudio;
};

/**
 * Exact perspective vertical pixel projection for 1080x1920 portrait canvas.
 */
export const projectWorldYToPixel = (
  worldY: number,
  lookY: number,
  distance: number,
  fovDeg: number
): number => {
  const halfH = distance * Math.tan((fovDeg * Math.PI) / 360);
  const pxPerUnit = 960 / halfH;
  return 960 - (worldY - lookY) * pxPerUnit;
};
