import React, { createContext, useContext, useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useCinemaEngine } from './context';
import {
  CameraEasingPreset,
  CameraImpact,
  CameraKeyframe,
  CameraState,
} from './types';
import { clamp, resolveEasing, seededRandom } from './utils';

const DEFAULT_CAMERA_STATE: CameraState = {
  zoom: 1,
  panX: 0,
  panY: 0,
  rotate: 0,
  tiltX: 0,
  tiltY: 0,
  blur: 0,
  shakeX: 0,
  shakeY: 0,
  driftX: 0,
  driftY: 0,
};

const CameraContext = createContext<CameraState>(DEFAULT_CAMERA_STATE);

export const useCameraState = (): CameraState => {
  return useContext(CameraContext);
};

/* ============================================================================
   توابع محاسباتی داخلی دوربین (کی‌فریم‌ها، گیمبال ارگانیک و لرزش ضربه‌ای)
============================================================================ */

type CameraTrackKey =
  | 'zoom'
  | 'panX'
  | 'panY'
  | 'rotate'
  | 'tiltX'
  | 'tiltY'
  | 'blur';

const evaluateTrack = (
  sortedKeyframes: CameraKeyframe[],
  key: CameraTrackKey,
  frame: number,
  fallback: number,
  defaultEasing: CameraEasingPreset
): number => {
  const points: Array<{
    frame: number;
    value: number;
    easing?: CameraEasingPreset;
  }> = [];

  for (let i = 0; i < sortedKeyframes.length; i++) {
    const kf = sortedKeyframes[i];
    const value = kf[key];
    if (typeof value === 'number') {
      points.push({ frame: kf.frame, value, easing: kf.easing });
    }
  }

  if (points.length === 0) {
    return fallback;
  }
  if (points.length === 1 || frame <= points[0].frame) {
    return points[0].value;
  }

  const last = points[points.length - 1];
  if (frame >= last.frame) {
    return last.value;
  }

  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    if (frame >= curr.frame && frame <= next.frame) {
      const span = Math.max(1, next.frame - curr.frame);
      const rawT = (frame - curr.frame) / span;
      const easedT = resolveEasing(next.easing ?? defaultEasing)(rawT);
      return curr.value + (next.value - curr.value) * easedT;
    }
  }

  return last.value;
};

/**
 * حرکت نرم و زنده دوربین روی گیمبال با ترکیب سه فرکانس ناهماهنگ
 */
const computeHandheldDrift = (
  frame: number,
  intensity: number,
  seed: number
) => {
  if (intensity <= 0) {
    return { x: 0, y: 0, rotate: 0 };
  }

  const p1 = seededRandom(seed + 1.37) * Math.PI * 2;
  const p2 = seededRandom(seed + 7.91) * Math.PI * 2;
  const p3 = seededRandom(seed + 19.43) * Math.PI * 2;

  const x =
    (Math.sin(frame * 0.023 + p1) * 0.62 +
      Math.sin(frame * 0.047 + p2) * 0.28 +
      Math.cos(frame * 0.013 + p3) * 0.1) *
    14 *
    intensity;

  const y =
    (Math.cos(frame * 0.019 + p2) * 0.58 +
      Math.sin(frame * 0.039 + p3) * 0.3 +
      Math.sin(frame * 0.011 + p1) * 0.12) *
    11 *
    intensity;

  const rotate =
    (Math.sin(frame * 0.017 + p3) * 0.65 +
      Math.cos(frame * 0.031 + p1) * 0.35) *
    0.55 *
    intensity;

  return { x, y, rotate };
};

/**
 * محاسبه لرزش ضربه‌ای (Trauma Shake / Zoom Punch) با میرایی درجه‌دو
 */
const computeImpactOffset = (frame: number, impacts?: CameraImpact[]) => {
  if (!impacts || impacts.length === 0) {
    return { x: 0, y: 0, rotate: 0, zoomPunch: 0 };
  }

  let totalX = 0;
  let totalY = 0;
  let totalRot = 0;
  let totalZoom = 0;

  for (let i = 0; i < impacts.length; i++) {
    const imp = impacts[i];
    const dur = Math.max(1, imp.duration ?? 18);
    const elapsed = frame - imp.frame;

    if (elapsed < 0 || elapsed > dur) {
      continue;
    }

    const intensity = imp.intensity ?? 14;
    const freq = imp.frequency ?? 2.2;
    const mode = imp.mode ?? 'omni';
    const progress = elapsed / dur;
    const decay = (1 - progress) * (1 - progress);
    const phase = seededRandom(imp.frame * 0.37 + i * 11.7) * Math.PI * 2;

    if (mode === 'punch') {
      const punchCurve = Math.sin(progress * Math.PI) * (1 - progress * 0.4);
      totalZoom += punchCurve * (intensity * 0.0045);
      totalY += Math.sin(elapsed * freq + phase) * intensity * 0.25 * decay;
      continue;
    }

    const oscX = Math.sin(elapsed * freq + phase);
    const oscY = Math.cos(elapsed * (freq * 1.19) + phase * 1.4);

    if (mode === 'omni' || mode === 'horizontal') {
      totalX += oscX * intensity * decay;
    }
    if (mode === 'omni' || mode === 'vertical') {
      totalY += oscY * intensity * 0.82 * decay;
    }
    totalRot += oscX * (intensity * 0.045) * decay;
  }

  return {
    x: totalX,
    y: totalY,
    rotate: totalRot,
    zoomPunch: totalZoom,
  };
};

/* ============================================================================
   ۱. کامپوننت اصلی دوربین سینمایی (CameraRig)
============================================================================ */

export interface CameraRigProps {
  /** آرایه کی‌فریم‌ها برای شات‌های چندمرحله‌ای دقیق */
  keyframes?: CameraKeyframe[];
  /** حالت ساده بدون نیاز به نوشتن کی‌فریم (حرکت پیوسته از شروع تا پایان بازه) */
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  rotateFrom?: number;
  rotateTo?: number;
  tiltXFrom?: number;
  tiltXTo?: number;
  tiltYFrom?: number;
  tiltYTo?: number;
  blurFrom?: number;
  blurTo?: number;
  /** طول بازه حرکت ساده به فریم (پیش‌فرض کل طول کامپوزیشن فعال) */
  durationInFrames?: number;
  /** منحنی شتاب پیش‌فرض */
  easing?: CameraEasingPreset;
  /** شدت حرکت ارگانیک روی دست (۰ = قفل، ۰.۲ = سینمایی لطیف، ۱ = پرتحرک) */
  handheld?: number;
  /** بذر تصادفی برای تفاوت حرکت دست بین صحنه‌ها */
  handheldSeed?: number;
  /** لحظه‌های ضربه و لرزش لنز همگام با افکت‌های صوتی */
  impacts?: CameraImpact[];
  /** عمق پرسپکتیو سه‌بعدی به پیکسل */
  perspective?: number;
  /** نقطه کانونی زوم و چرخش */
  originX?: string;
  originY?: string;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  keyframes,
  zoomFrom = 1,
  zoomTo = 1,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  rotateFrom = 0,
  rotateTo = 0,
  tiltXFrom = 0,
  tiltXTo = 0,
  tiltYFrom = 0,
  tiltYTo = 0,
  blurFrom = 0,
  blurTo = 0,
  durationInFrames,
  easing = 'cinematic',
  handheld = 0.2,
  handheldSeed = 1,
  impacts,
  perspective = 1200,
  originX = '50%',
  originY = '50%',
  children,
}) => {
  const frame = useCurrentFrame();
  const videoConfig = useVideoConfig();
  const { quality } = useCinemaEngine();

  const span = Math.max(1, durationInFrames ?? videoConfig.durationInFrames);

  const sortedKeyframes = useMemo(() => {
    if (!keyframes || keyframes.length === 0) {
      return null;
    }
    return [...keyframes].sort((a, b) => a.frame - b.frame);
  }, [keyframes]);

  const progress = interpolate(frame, [0, span], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: resolveEasing(easing),
  });

  const baseZoom = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'zoom', frame, zoomFrom, easing)
    : zoomFrom + (zoomTo - zoomFrom) * progress;

  const basePanX = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'panX', frame, panXFrom, easing)
    : panXFrom + (panXTo - panXFrom) * progress;

  const basePanY = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'panY', frame, panYFrom, easing)
    : panYFrom + (panYTo - panYFrom) * progress;

  const baseRotate = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'rotate', frame, rotateFrom, easing)
    : rotateFrom + (rotateTo - rotateFrom) * progress;

  const baseTiltX = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'tiltX', frame, tiltXFrom, easing)
    : tiltXFrom + (tiltXTo - tiltXFrom) * progress;

  const baseTiltY = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'tiltY', frame, tiltYFrom, easing)
    : tiltYFrom + (tiltYTo - tiltYFrom) * progress;

  const baseBlur = sortedKeyframes
    ? evaluateTrack(sortedKeyframes, 'blur', frame, blurFrom, easing)
    : blurFrom + (blurTo - blurFrom) * progress;

  const drift = computeHandheldDrift(frame, handheld, handheldSeed);
  const impact = computeImpactOffset(frame, impacts);

  const finalZoom = Math.max(0.1, baseZoom + impact.zoomPunch);
  const finalPanX = basePanX + drift.x + impact.x;
  const finalPanY = basePanY + drift.y + impact.y;
  const finalRotate = baseRotate + drift.rotate + impact.rotate;
  const finalBlur = Math.max(0, baseBlur);

  const cameraState = useMemo<CameraState>(
    () => ({
      zoom: finalZoom,
      panX: finalPanX,
      panY: finalPanY,
      rotate: finalRotate,
      tiltX: baseTiltX,
      tiltY: baseTiltY,
      blur: finalBlur,
      shakeX: impact.x,
      shakeY: impact.y,
      driftX: drift.x,
      driftY: drift.y,
    }),
    [
      finalZoom,
      finalPanX,
      finalPanY,
      finalRotate,
      baseTiltX,
      baseTiltY,
      finalBlur,
      impact.x,
      impact.y,
      drift.x,
      drift.y,
    ]
  );

  const has3DTilt = Math.abs(baseTiltX) > 0.01 || Math.abs(baseTiltY) > 0.01;
  const transformValue = [
    has3DTilt ? `perspective(${perspective}px)` : '',
    `translate3d(${finalPanX.toFixed(2)}px, ${finalPanY.toFixed(2)}px, 0px)`,
    `scale(${finalZoom.toFixed(4)})`,
    Math.abs(finalRotate) > 0.005 ? `rotate(${finalRotate.toFixed(3)}deg)` : '',
    Math.abs(baseTiltX) > 0.005 ? `rotateX(${baseTiltX.toFixed(3)}deg)` : '',
    Math.abs(baseTiltY) > 0.005 ? `rotateY(${baseTiltY.toFixed(3)}deg)` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveBlur =
    quality === 'preview' && finalBlur < 0.8 ? 0 : finalBlur;

  const rigStyle: React.CSSProperties = {
    transform: transformValue,
    transformOrigin: `${originX} ${originY}`,
    transformStyle: has3DTilt ? 'preserve-3d' : undefined,
    filter:
      effectiveBlur > 0.15 ? `blur(${effectiveBlur.toFixed(2)}px)` : undefined,
    willChange: 'transform',
  };

  return (
    <CameraContext.Provider value={cameraState}>
      <AbsoluteFill style={rigStyle}>{children}</AbsoluteFill>
    </CameraContext.Provider>
  );
};

/* ============================================================================
   ۲. لایه عمق و پارالاکس خودکار (DepthLayer)
============================================================================ */

export interface DepthLayerProps {
  /**
   * عمق لایه نسبت به صفحه فوکوس اصلی:
   * -1 تا -0.1: پس‌زمینه دور (آهسته‌تر از دوربین حرکت می‌کند)
   * 0: سوژه اصلی (کاملاً هم‌حرکت با دوربین)
   * +0.1 تا +1: پیش‌زمینه نزدیک (سریع‌تر از دوربین حرکت می‌کند)
   */
  depth?: number;
  /** ضریب شدت پارالاکس نسبت به حرکت افقی/عمودی دوربین */
  parallaxMultiplier?: number;
  /** تاری عمق میدان (پیکسل) */
  blur?: number;
  /** شفافیت لایه */
  opacity?: number;
  /** بزرگ‌نمایی ایمن برای جلوگیری از خالی شدن لبه‌ها هنگام پارالاکس */
  overscanScale?: number;
  /** واکنش عمقی به زوم دوربین (لایه‌های نزدیک‌تر هنگام زوم بیشتر بزرگ می‌شوند) */
  zoomParallax?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const DepthLayer: React.FC<DepthLayerProps> = ({
  depth = 0,
  parallaxMultiplier = 1,
  blur = 0,
  opacity = 1,
  overscanScale = 1,
  zoomParallax = 0.18,
  style,
  children,
}) => {
  const cam = useCameraState();
  const { quality } = useCinemaEngine();

  const offsetX = cam.panX * depth * parallaxMultiplier;
  const offsetY = cam.panY * depth * parallaxMultiplier;

  const zoomDelta = cam.zoom - 1;
  const layerScale = Math.max(
    0.2,
    overscanScale * (1 + zoomDelta * depth * zoomParallax)
  );

  const effectiveBlur =
    quality === 'preview' ? Math.min(Math.max(0, blur), 4) : Math.max(0, blur);

  const layerStyle: React.CSSProperties = {
    transform: `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(
      2
    )}px, 0px) scale(${layerScale.toFixed(4)})`,
    filter:
      effectiveBlur > 0.15 ? `blur(${effectiveBlur.toFixed(2)}px)` : undefined,
    opacity,
    pointerEvents: 'none',
    ...style,
  };

  return <AbsoluteFill style={layerStyle}>{children}</AbsoluteFill>;
};

/* ============================================================================
   ۳. دوربین قفل‌شده روی سوژه متحرک (CameraFollow)
============================================================================ */

export interface CameraFollowProps {
  /** مختصات افقی سوژه در بوم (مثلاً 0 تا 1080) */
  targetX: number;
  /** مختصات عمودی سوژه در بوم (مثلاً 0 تا 1920) */
  targetY: number;
  /** محل دلخواه قرارگیری سوژه روی صفحه (پیش‌فرض مرکز کادر) */
  anchorX?: number;
  anchorY?: number;
  /** میزان زوم روی سوژه */
  zoom?: number;
  /** شدت قفل شدن دوربین روی سوژه (0 = ثابت در مرکز، 1 = قفل کامل روی سوژه) */
  followStrength?: number;
  /** چرخش صفحه‌ای و زوایای سه‌بعدی اختیاری */
  rotate?: number;
  tiltX?: number;
  tiltY?: number;
  blur?: number;
  /** حرکت زنده گیمبال روی شات تعقیبی */
  handheld?: number;
  handheldSeed?: number;
  impacts?: CameraImpact[];
  perspective?: number;
  children: React.ReactNode;
}

export const CameraFollow: React.FC<CameraFollowProps> = ({
  targetX,
  targetY,
  anchorX,
  anchorY,
  zoom = 1.2,
  followStrength = 1,
  rotate = 0,
  tiltX = 0,
  tiltY = 0,
  blur = 0,
  handheld = 0.22,
  handheldSeed = 3,
  impacts,
  perspective = 1200,
  children,
}) => {
  const { width, height } = useVideoConfig();

  const cx = width / 2;
  const cy = height / 2;
  const desiredX = anchorX ?? cx;
  const desiredY = anchorY ?? cy;
  const strength = clamp(followStrength, 0, 1);

  // محاسبه دقیق جابه‌جایی لازم تا نقطه (targetX, targetY) پس از اعمال zoom دقیقاً روی (desiredX, desiredY) بیفتد
  const panX = ((desiredX - cx) - (targetX - cx) * zoom) * strength;
  const panY = ((desiredY - cy) - (targetY - cy) * zoom) * strength;

  return (
    <CameraRig
      zoomFrom={zoom}
      zoomTo={zoom}
      panXFrom={panX}
      panXTo={panX}
      panYFrom={panY}
      panYTo={panY}
      rotateFrom={rotate}
      rotateTo={rotate}
      tiltXFrom={tiltX}
      tiltXTo={tiltX}
      tiltYFrom={tiltY}
      tiltYTo={tiltY}
      blurFrom={blur}
      blurTo={blur}
      handheld={handheld}
      handheldSeed={handheldSeed}
      impacts={impacts}
      perspective={perspective}
      originX="50%"
      originY="50%"
    >
      {children}
    </CameraRig>
  );
};